import importlib.util
import io
import json
import os
import sys
import tempfile
import time
import unittest
from contextlib import redirect_stdout
from pathlib import Path
from unittest.mock import patch

SERVER_PATH = Path(__file__).resolve().parents[1] / "supa_coach_server.py"
TEMP_ROOT = Path(r"D:\Temp\user-temp\mammouth")


def load_server_module():
    spec = importlib.util.spec_from_file_location(
        "supa_coach_server_under_test", SERVER_PATH
    )
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module


class SupaCoachConfigTests(unittest.TestCase):
    def setUp(self):
        self.server = load_server_module()
        TEMP_ROOT.mkdir(parents=True, exist_ok=True)
        self.temp_dir = tempfile.TemporaryDirectory(dir=TEMP_ROOT)
        self.temp_path = Path(self.temp_dir.name)
        self.server.STATE_FILE = self.temp_path / "state.json"
        self.server.ERROR_LOG_PATH = self.temp_path / "errors.log"
        self.server._state_times = {}
        self.server._error_logger = None

    def tearDown(self):
        self._close_error_logger()
        self.temp_dir.cleanup()

    def _close_error_logger(self):
        logger = getattr(self.server, "_error_logger", None)
        if logger is not None:
            for handler in list(logger.handlers):
                handler.close()
                logger.removeHandler(handler)
        self.server._error_logger = None

    def test_explicit_models_config_path_has_priority(self):
        resolver = getattr(self.server, "resolve_models_config_path", None)
        self.assertIsNotNone(resolver)
        explicit = self.temp_path / "explicit.json"
        explicit.write_text("{}", encoding="utf-8")
        with (
            patch.dict(
                os.environ, {"SUPA_COACH_MODELS_CONFIG": str(explicit)}, clear=False
            ),
            patch.object(self.server, "MODELS_CONFIG_CANDIDATES", ()),
        ):
            path, status = resolver()
        self.assertEqual(path, explicit)
        self.assertEqual(status, "OK")

    def test_missing_explicit_path_is_not_silently_replaced(self):
        resolver = getattr(self.server, "resolve_models_config_path", None)
        self.assertIsNotNone(resolver)
        explicit = self.temp_path / "missing.json"
        with (
            patch.dict(
                os.environ, {"SUPA_COACH_MODELS_CONFIG": str(explicit)}, clear=False
            ),
            patch.object(self.server, "MODELS_CONFIG_CANDIDATES", ()),
        ):
            path, status = resolver()
        self.assertEqual(path, explicit)
        self.assertEqual(status, "MANQUANT")

    def test_minimal_fallback_is_created_outside_protected_repository(self):
        resolver = getattr(self.server, "resolve_models_config_path", None)
        self.assertIsNotNone(resolver)
        fallback = self.temp_path / "config" / "models_config.json"
        with (
            patch.dict(os.environ, {}, clear=True),
            patch.object(self.server, "MODELS_CONFIG_CANDIDATES", ()),
            patch.object(self.server, "FALLBACK_MODELS_CONFIG", fallback),
        ):
            path, status = resolver()
        self.assertEqual(path, fallback)
        self.assertEqual(status, "OK")
        payload = json.loads(fallback.read_text(encoding="utf-8"))
        models = payload["openrouter"]
        self.assertTrue(models["trading"].endswith(":free"))
        self.assertTrue(models["fast"].endswith(":free"))
        self.assertNotIn("OPENROUTER_API_KEY", payload)

    def test_paid_models_are_rejected(self):
        loader = getattr(self.server, "load_openrouter_config", None)
        self.assertIsNotNone(loader)
        config = self.temp_path / "models_config.json"
        config.write_text(
            json.dumps(
                {"openrouter": {"trading": "vendor/paid", "fast": "vendor/paid"}}
            ),
            encoding="utf-8",
        )
        with (
            patch.dict(os.environ, {"OPENROUTER_API_KEY": "test-only"}, clear=False),
            patch.object(
                self.server, "MODELS_CONFIG_CANDIDATES", (config,), create=True
            ),
            patch.object(
                self.server,
                "get_ollama_model",
                return_value="qwen3.5:4b",
                create=True,
            ),
        ):
            result = loader()
            self.assertEqual(len(result), 3)
            models, key, meta = result
        self.assertEqual(models, [])
        self.assertEqual(key, "test-only")
        self.assertEqual(meta["mode"], "Ollama")
        self.assertEqual(meta["status"], "ILLISIBLE")

    def test_ollama_fallback_uses_an_installed_model(self):
        selector = getattr(self.server, "select_ollama_model", None)
        self.assertIsNotNone(selector)
        with patch.dict(os.environ, {}, clear=True):
            selected = selector(["supa-local-fast:qwen35", "qwen3.5:4b"])
        self.assertEqual(selected, "qwen3.5:4b")

    def test_ollama_tags_probe_allows_slow_local_runtime(self):
        fetch = getattr(self.server, "_fetch_ollama_models", None)
        self.assertIsNotNone(fetch)
        observed = []

        def timeout_probe(request, timeout):
            observed.append(timeout)
            raise TimeoutError("slow runtime")

        with (
            patch.object(self.server.urllib.request, "urlopen", timeout_probe),
            self.assertRaises(TimeoutError),
        ):
            fetch()
        self.assertGreaterEqual(observed[0], 8)

    def test_ollama_probe_does_not_block_health_response(self):
        getter = getattr(self.server, "get_ollama_model", None)
        self.assertIsNotNone(getter)

        def slow_probe():
            time.sleep(0.5)
            return ["qwen3.5:4b"]

        started = time.monotonic()
        with (
            patch.dict(os.environ, {}, clear=True),
            patch.object(self.server, "_fetch_ollama_models", slow_probe),
        ):
            selected = getter()
        elapsed = time.monotonic() - started
        self.assertEqual(selected, "qwen3.5:4b")
        self.assertLess(elapsed, 0.2)
        time.sleep(0.6)


class SupaCoachLoggingTests(unittest.TestCase):
    def setUp(self):
        self.server = load_server_module()
        TEMP_ROOT.mkdir(parents=True, exist_ok=True)
        self.temp_dir = tempfile.TemporaryDirectory(dir=TEMP_ROOT)
        self.temp_path = Path(self.temp_dir.name)
        self.state_path = self.temp_path / "state.json"
        self.error_path = self.temp_path / "errors.log"
        self.server.STATE_FILE = self.state_path
        self.server.ERROR_LOG_PATH = self.error_path
        self.server._state_times = {}
        self.server._error_logger = None

    def tearDown(self):
        logger = self.server._error_logger
        if logger is not None:
            for handler in list(logger.handlers):
                handler.close()
                logger.removeHandler(handler)
        self.server._error_logger = None
        self.temp_dir.cleanup()

    def test_same_state_is_printed_once_and_reemits_after_ten_minutes(self):
        log_state = getattr(self.server, "log_state", None)
        self.assertIsNotNone(log_state)
        output = io.StringIO()
        state = ("config", "MANQUANT", "Ollama")
        with redirect_stdout(output):
            log_state("first", state, now=1000.0)
            for now in (1001.0, 1002.0, 1200.0):
                log_state("repeat", state, now=now)
            log_state("changed", ("config", "OK", "OpenRouter"), now=1201.0)
            log_state("periodic", state, now=1601.0)
        lines = [line for line in output.getvalue().splitlines() if line]
        self.assertEqual(lines, ["first", "changed", "periodic"])

    def test_repeated_identical_errors_go_to_rotating_file_after_first_console_line(
        self,
    ):
        log_error = getattr(self.server, "log_error", None)
        self.assertIsNotNone(log_error)
        output = io.StringIO()
        with redirect_stdout(output):
            for _ in range(5):
                log_error("identical failure", "identical", now=1000.0)
        lines = [line for line in output.getvalue().splitlines() if line]
        self.assertEqual(lines, ["identical failure"])
        self.assertEqual(
            len(self.error_path.read_text(encoding="utf-8").splitlines()), 5
        )

    def test_repeated_http_access_logs_are_throttled(self):
        handler = object.__new__(self.server.Handler)
        handler.address_string = lambda: "127.0.0.1"
        handler.command = "GET"
        handler.path = "/health"
        output = io.StringIO()
        with redirect_stdout(output):
            for _ in range(5):
                handler.log_message('"%s" %s %s', "GET /health HTTP/1.1", 200, "-")
        lines = [line for line in output.getvalue().splitlines() if line]
        self.assertEqual(len(lines), 1)

    def test_client_disconnect_does_not_emit_server_traceback(self):
        handler = object.__new__(self.server.Handler)
        handler.send_response = lambda code: None
        handler.send_header = lambda name, value: None

        def abort_headers():
            raise ConnectionAbortedError("client closed")

        handler.end_headers = abort_headers
        handler.wfile = io.BytesIO()
        with patch.object(self.server, "log_error") as logger:
            try:
                handler._send(200, {"ok": True})
            except ConnectionAbortedError:
                self.fail("client disconnect must be handled inside the handler")
        logger.assert_called_once()


if __name__ == "__main__":
    unittest.main()
