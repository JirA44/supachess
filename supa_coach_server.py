#!/usr/bin/env python3
"""supa_coach_server.py — Serveur coach IA pour SupaChess (port 8778).

POST /coach  {fen, played_move, candidates:[{move, eval, pv, rank}]}
          -> {comments:{<move>:{pour:[...],contre:[...],resume}}, source:"supa/<modele>"}
GET  /health -> {ok:true, model:"..."}

Modèle: OpenRouter (config résolue via SUPA_COACH_MODELS_CONFIG ou candidates,
clé OPENROUTER_API_KEY de l'environnement ou D:/Code/supa/.env). Fallback: Ollama local.
Cache mémoire par FEN. Aucune dépendance hors stdlib.
"""

import json
import logging
import os
import re
import sys
import threading
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from logging.handlers import RotatingFileHandler
from pathlib import Path

PORT = 8778
SUPA_DIR = Path(r"D:\Code\supa")
MODELS_CONFIG = SUPA_DIR / "models_config.json"
MODELS_CONFIG_ENV = "SUPA_COACH_MODELS_CONFIG"
MODELS_CONFIG_CANDIDATES = (
    Path(r"D:\Temp\mammouth\config\models_config.json"),
    MODELS_CONFIG,
    Path(__file__).with_name("models_config.json"),
)
FALLBACK_MODELS_CONFIG = Path(r"D:\Temp\mammouth\config\models_config.json")
ENV_FILE = SUPA_DIR / ".env"
ERROR_LOG_PATH = Path(r"D:\Temp\mammouth\logs\supa-coach-errors.log")
STATE_FILE = Path(r"D:\Temp\mammouth\logs\supa-coach-state.json")
STATE_LOG_INTERVAL_SECONDS = 600
MAX_ERROR_BYTES = 1_000_000
ERROR_BACKUP_COUNT = 2
MAX_MODEL_NAME_LENGTH = 36
VERIFIED_FALLBACK_MODELS = ("z-ai/glm-5.3:free",)
DEFAULT_OLLAMA_MODEL = "qwen3.5:4b"
OLLAMA_MODEL_CANDIDATES = ("qwen3:4b", "qwen3.5:4b", "supa-local-fast:qwen35")
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
OLLAMA_URL = "http://localhost:11434/api/chat"
OLLAMA_TAGS_URL = "http://localhost:11434/api/tags"
OPENROUTER_TIMEOUT = 60
OLLAMA_TIMEOUT = 120
OLLAMA_TAGS_TIMEOUT = 12

_cache = {}
_cache_lock = threading.Lock()
_last_model_used = {"name": None}
_state_times = {}
_state_lock = threading.Lock()
_error_logger = None
_error_logger_lock = threading.Lock()
_ollama_model_cache = {"value": None, "checked_at": 0.0}
_ollama_refresh_lock = threading.Lock()
_ollama_refresh_running = False


def _state_key_text(state_key):
    return json.dumps(state_key, ensure_ascii=False, sort_keys=True, default=str)


def _load_state_times():
    global _state_times
    if _state_times:
        return
    try:
        payload = json.loads(STATE_FILE.read_text(encoding="utf-8"))
    except (OSError, ValueError, TypeError):
        return
    if isinstance(payload, dict):
        _state_times = {str(key): float(value) for key, value in payload.items()}


def _save_state_times():
    try:
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        temporary = STATE_FILE.with_name(f"{STATE_FILE.name}.tmp")
        temporary.write_text(
            json.dumps(_state_times, ensure_ascii=False, sort_keys=True),
            encoding="utf-8",
        )
        os.replace(temporary, STATE_FILE)
    except OSError:
        pass


def _get_error_logger():
    global _error_logger
    if _error_logger is None:
        with _error_logger_lock:
            if _error_logger is None:
                ERROR_LOG_PATH.parent.mkdir(parents=True, exist_ok=True)
                logger = logging.getLogger("supa-coach.errors")
                logger.setLevel(logging.ERROR)
                logger.propagate = False
                handler = RotatingFileHandler(
                    ERROR_LOG_PATH,
                    maxBytes=MAX_ERROR_BYTES,
                    backupCount=ERROR_BACKUP_COUNT,
                    encoding="utf-8",
                )
                handler.setFormatter(
                    logging.Formatter("%(asctime)s %(levelname)s %(message)s")
                )
                logger.addHandler(handler)
                _error_logger = logger
    return _error_logger


def log_state(message, state_key, now=None, error=False):
    timestamp = time.time() if now is None else float(now)
    key = _state_key_text(state_key)
    with _state_lock:
        _load_state_times()
        previous = _state_times.get(key)
        visible = previous is None or timestamp - previous >= STATE_LOG_INTERVAL_SECONDS
        if visible:
            _state_times[key] = timestamp
            _save_state_times()
    if error:
        try:
            _get_error_logger().error(message)
        except OSError:
            pass
    if visible:
        print(message, flush=True)
    return visible


def log_error(message, error_key, now=None):
    return log_state(message, ("error", error_key), now=now, error=True)


def _write_minimal_models_config(path):
    model = VERIFIED_FALLBACK_MODELS[0]
    payload = {
        "updated_at": time.strftime("%Y-%m-%d %H:%M:%S"),
        "source": "supa-coach fallback operationnel",
        "openrouter": {"trading": model, "fast": model},
    }
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f"{path.name}.tmp")
    temporary.write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    os.replace(temporary, path)


def resolve_models_config_path():
    explicit = os.getenv(MODELS_CONFIG_ENV, "").strip()
    if explicit:
        path = Path(explicit).expanduser()
        return path, "OK" if path.is_file() else "MANQUANT"
    for candidate in MODELS_CONFIG_CANDIDATES:
        path = Path(candidate)
        if path.is_file():
            return path, "OK"
    fallback = Path(FALLBACK_MODELS_CONFIG)
    try:
        _write_minimal_models_config(fallback)
    except OSError:
        return fallback, "MANQUANT"
    return fallback, "OK"


def _truncate_model_name(model):
    name = str(model)
    if len(name) <= MAX_MODEL_NAME_LENGTH:
        return name
    return f"{name[: MAX_MODEL_NAME_LENGTH - 1]}…"


def _format_models_summary(models):
    if not models:
        return "N/A"
    names = ", ".join(_truncate_model_name(model) for model in models)
    return f"{len(models)} [{names}]"


def select_ollama_model(available_models):
    explicit = os.getenv("SUPA_COACH_OLLAMA_MODEL", "").strip()
    if explicit:
        return explicit
    names = {str(name) for name in available_models or []}
    for candidate in OLLAMA_MODEL_CANDIDATES:
        if candidate in names:
            return candidate
    return None


def _fetch_ollama_models():
    request = urllib.request.Request(
        OLLAMA_TAGS_URL, headers={"Accept": "application/json"}
    )
    with urllib.request.urlopen(request, timeout=OLLAMA_TAGS_TIMEOUT) as response:
        payload = json.loads(response.read().decode("utf-8", "replace"))
    return [
        str(item.get("name")) for item in payload.get("models", []) if item.get("name")
    ]


def _refresh_ollama_model():
    global _ollama_refresh_running
    try:
        available = _fetch_ollama_models()
        selected = select_ollama_model(available)
        _ollama_model_cache.update({"value": selected, "checked_at": time.monotonic()})
    except (urllib.error.URLError, OSError, TimeoutError, ValueError):
        _ollama_model_cache["checked_at"] = time.monotonic()
    finally:
        with _ollama_refresh_lock:
            _ollama_refresh_running = False


def get_ollama_model():
    global _ollama_refresh_running
    explicit = os.getenv("SUPA_COACH_OLLAMA_MODEL", "").strip()
    if explicit:
        return explicit
    now = time.monotonic()
    cached = _ollama_model_cache["value"]
    if now - _ollama_model_cache["checked_at"] < 300:
        return cached or DEFAULT_OLLAMA_MODEL
    with _ollama_refresh_lock:
        if not _ollama_refresh_running:
            _ollama_refresh_running = True
            threading.Thread(target=_refresh_ollama_model, daemon=True).start()
    return cached or DEFAULT_OLLAMA_MODEL


def _load_openrouter_api_key():
    key = os.getenv("OPENROUTER_API_KEY", "").strip()
    if key:
        return key
    try:
        with open(ENV_FILE, encoding="utf-8") as handle:
            for line in handle:
                line = line.strip()
                if line.startswith("OPENROUTER_API_KEY="):
                    return (
                        line.split("=", 1)[1]
                        .split("#")[0]
                        .strip()
                        .strip('"')
                        .strip("'")
                    )
    except OSError:
        return None
    return None


def load_openrouter_config():
    """Retourne (models[], api_key, metadonnées)."""
    config_path, status = resolve_models_config_path()
    models = []
    detail = ""
    if status == "OK":
        try:
            payload = json.loads(config_path.read_text(encoding="utf-8"))
            openrouter = payload.get("openrouter") or {}
            for role in ("trading", "fast"):
                model = openrouter.get(role)
                if (
                    isinstance(model, str)
                    and model.endswith(":free")
                    and model not in models
                ):
                    models.append(model)
            if not models:
                status = "ILLISIBLE"
                detail = "aucun modèle OpenRouter :free valide"
        except (OSError, ValueError, TypeError) as exc:
            status = "ILLISIBLE"
            detail = f"{exc.__class__.__name__}: {exc}"
    elif status == "MANQUANT":
        detail = "fichier absent"
    key = _load_openrouter_api_key()
    fallback_model = get_ollama_model()
    mode = "OpenRouter" if models and key else "Ollama"
    summary = (
        f"[supa-coach] port {PORT} — OpenRouter modèles={_format_models_summary(models)} "
        f"clé={'OK' if key else 'MANQUANTE'} — fallback Ollama {fallback_model or 'INDISPONIBLE'} "
        f"— config {status}"
    )
    if detail:
        summary = f"{summary} — {detail}"
    log_state(summary, ("config", status, mode), error=status != "OK")
    meta = {
        "path": str(config_path),
        "status": status,
        "mode": mode,
        "fallback_model": fallback_model,
    }
    return models, key, meta


def build_prompt(payload):
    fen = payload.get("fen", "")
    played = payload.get("played_move", "")
    cands = payload.get("candidates", [])
    lines = []
    for c in cands:
        pv = c.get("pv", "")
        if isinstance(pv, list):
            pv = " ".join(pv[:10])
        lines.append(
            f"- {c.get('move')} (rang {c.get('rank')}, éval {c.get('eval')}, variante: {pv})"
        )
    moves = [str(c.get("move")) for c in cands]
    return (
        "Tu es Supa, coach d'échecs français, pédagogue et concis.\n"
        f"Position FEN: {fen}\n"
        f"Coup que l'élève voulait jouer: {played}\n"
        "Coups candidats analysés par Stockfish (éval côté joueur au trait):\n"
        + "\n".join(lines)
        + "\n\nPour CHAQUE coup candidat, donne 1 à 3 arguments POUR, 1 à 3 arguments CONTRE "
        "(courts, concrets, en français, basés sur les variantes et évals fournies), et un résumé d'une phrase.\n"
        "Réponds UNIQUEMENT avec un objet JSON strict de la forme:\n"
        '{"comments": {'
        + ", ".join(
            f'"{m}": {{"pour": ["..."], "contre": ["..."], "resume": "..."}}'
            for m in moves
        )
        + "}}\n"
        "Pas de texte hors du JSON. Clés = exactement les coups listés."
    )


def build_review_prompt(payload):
    """Prompt pour le bilan pédagogique d'une partie complète (POST /review)."""
    moves = payload.get("moves", [])
    lines = []
    for m in moves:
        tag = m.get("tag") or ""
        prefix = f"{m.get('n')}{'...' if m.get('color') == 'b' else '.'}"
        lines.append(f"{prefix} {m.get('san')} {tag} (perte {m.get('delta')})")
    return (
        "Tu es Supa, coach d'échecs français, pédagogue et concret.\n"
        "Voici une partie analysée par Stockfish. Pour chaque coup: perte d'éval en pions "
        "vs le meilleur coup (?! = imprécision >=0.3, ? = erreur >=0.6, ?? = gaffe >=2.0).\n"
        f"Blancs: {payload.get('white', '?')} — précision {payload.get('accuracy_w')}%\n"
        f"Noirs: {payload.get('black', '?')} — précision {payload.get('accuracy_b')}%\n"
        f"Résultat: {payload.get('result', '*')}\n"
        "Coups:\n"
        + "\n".join(lines)
        + "\n\nDonne un bilan pédagogique en français pour le joueur: exactement 3 points forts, "
        "3 erreurs récurrentes et 3 conseils de progression (courts, concrets, cite des coups précis).\n"
        'Réponds UNIQUEMENT en JSON strict de la forme: {"report": {"points_forts": ["...", "...", "..."], '
        '"erreurs": ["...", "...", "..."], "conseils": ["...", "...", "..."]}}\n'
        "Pas de texte hors du JSON."
    )


def extract_json(text, key="comments"):
    """Extrait le premier objet JSON équilibré contenant `key` (tolérant au raisonnement)."""
    if not text:
        return None
    # retirer un éventuel bloc <think>
    text = re.sub(r"<think>.*?</think>", "", text, flags=re.DOTALL)
    for start in range(len(text)):
        if text[start] != "{":
            continue
        depth = 0
        in_str = False
        esc = False
        for i in range(start, len(text)):
            ch = text[i]
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == '"':
                    in_str = False
            elif ch == '"':
                in_str = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    try:
                        obj = json.loads(text[start : i + 1])
                        if isinstance(obj, dict) and key in obj:
                            return obj
                        break
                    except json.JSONDecodeError:
                        break
        # continuer à chercher l'objet suivant
    return None


def call_openrouter(prompt, model, key):
    body = json.dumps(
        {
            "model": model,
            "max_tokens": 16000,  # modèle raisonnant: large budget
            "messages": [{"role": "user", "content": prompt}],
        }
    ).encode()
    req = urllib.request.Request(
        OPENROUTER_URL,
        data=body,
        headers={
            "Authorization": f"Bearer {key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:8777",
            "X-Title": "SupaChess Coach",
        },
    )
    with urllib.request.urlopen(req, timeout=OPENROUTER_TIMEOUT) as r:
        data = json.loads(r.read().decode("utf-8", "replace"))
    if "choices" not in data:
        raise RuntimeError(f"OpenRouter erreur: {json.dumps(data)[:200]}")
    msg = data["choices"][0]["message"]
    content = msg.get("content") or ""
    if not content.strip() and msg.get("reasoning"):
        content = msg["reasoning"]
    return content


def call_ollama(prompt, model=None):
    model = model or get_ollama_model()
    if not model:
        raise RuntimeError("aucun modèle Ollama local disponible")
    body = json.dumps(
        {
            "model": model,
            "stream": False,
            "think": False,
            "messages": [{"role": "user", "content": prompt}],
            "options": {"num_predict": 4000},
        }
    ).encode()
    req = urllib.request.Request(
        OLLAMA_URL, data=body, headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req, timeout=OLLAMA_TIMEOUT) as r:
        data = json.loads(r.read().decode("utf-8", "replace"))
    msg = data.get("message") or {}
    return msg.get("content") or msg.get("thinking") or ""


def llm_json(prompt, json_key):
    """Routage LLM commun (/coach et /review): OpenRouter puis fallback Ollama.
    Retourne (valeur_de_json_key | None, source)."""
    models, key, meta = load_openrouter_config()
    fallback_model = meta["fallback_model"]
    if models and key:
        for model in models:
            log_state(
                f"[supa-coach] route OpenRouter — modèle {_truncate_model_name(model)}",
                ("route", "OpenRouter", model),
            )
            try:
                text = call_openrouter(prompt, model, key)
                obj = extract_json(text, json_key)
                if obj:
                    _last_model_used["name"] = model
                    return obj[json_key], f"supa/{model}"
                log_error(
                    f"[supa-coach] OpenRouter {model}: pas de JSON exploitable",
                    ("openrouter-json", model),
                )
            except (
                urllib.error.URLError,
                TimeoutError,
                KeyError,
                OSError,
                RuntimeError,
            ) as exc:
                log_error(
                    f"[supa-coach] OpenRouter {model} échec: {exc}",
                    ("openrouter-error", model, exc.__class__.__name__),
                )
    else:
        log_state(
            f"[supa-coach] route OpenRouter indisponible — fallback Ollama {fallback_model or 'INDISPONIBLE'}",
            ("route", "Ollama", fallback_model),
        )
    try:
        text = call_ollama(prompt, fallback_model)
        obj = extract_json(text, json_key)
        if obj:
            _last_model_used["name"] = f"ollama/{fallback_model}"
            return obj[json_key], f"supa/ollama-{fallback_model}"
        log_error(
            "[supa-coach] Ollama: pas de JSON exploitable",
            ("ollama-json", fallback_model),
        )
    except (urllib.error.URLError, TimeoutError, OSError, RuntimeError) as exc:
        log_error(
            f"[supa-coach] Ollama échec: {exc}",
            ("ollama-error", fallback_model, exc.__class__.__name__),
        )
    return None, "none"


def generate_comments(payload):
    """Retourne (comments|None, source)."""
    return llm_json(build_prompt(payload), "comments")


def generate_review(payload):
    """Retourne (report|None, source)."""
    return llm_json(build_review_prompt(payload), "report")


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode()
        try:
            self.send_response(code)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Access-Control-Allow-Origin", "*")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)
        except (BrokenPipeError, ConnectionAbortedError, ConnectionResetError) as exc:
            log_error(
                f"[supa-coach] client HTTP déconnecté: {exc}",
                ("client-disconnect", exc.__class__.__name__),
            )

    def do_OPTIONS(self):
        self._send(200, {"ok": True})

    def do_GET(self):
        if self.path.startswith("/health"):
            models, key, meta = load_openrouter_config()
            fallback_model = meta["fallback_model"] or "indisponible"
            self._send(
                200,
                {
                    "ok": True,
                    "model": _last_model_used["name"]
                    or (models[0] if models else f"ollama/{fallback_model}"),
                    "openrouter_configured": bool(models and key),
                    "mode": meta["mode"],
                    "openrouter_models_count": len(models),
                    "openrouter_models": [
                        _truncate_model_name(model) for model in models
                    ],
                    "models_config_status": meta["status"],
                    "models_config_path": meta["path"],
                    "ollama_fallback": fallback_model,
                },
            )
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self):
        if self.path not in ("/coach", "/review"):
            self._send(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            payload = json.loads(self.rfile.read(length).decode("utf-8"))
        except (ValueError, json.JSONDecodeError) as e:
            self._send(400, {"error": f"JSON invalide: {e}"})
            return
        if self.path == "/review":
            self._handle_review(payload)
            return
        fen = payload.get("fen")
        if not fen or not isinstance(payload.get("candidates"), list):
            self._send(400, {"error": "champs requis: fen, candidates[]"})
            return
        cache_key = fen
        with _cache_lock:
            if cache_key in _cache:
                self._send(200, _cache[cache_key])
                return
        comments, source = generate_comments(payload)
        resp = {"comments": comments, "source": source}
        if comments is not None:
            with _cache_lock:
                _cache[cache_key] = resp
        self._send(200, resp)

    def _handle_review(self, payload):
        """POST /review {white, black, result, accuracy_w, accuracy_b, moves:[{n,color,san,delta,tag}]}
        -> {report:{points_forts,erreurs,conseils}|None, source}"""
        moves = payload.get("moves")
        if not isinstance(moves, list) or not moves:
            self._send(400, {"error": "champs requis: moves[] (liste non vide)"})
            return
        cache_key = "review:" + json.dumps(moves, sort_keys=True, ensure_ascii=False)
        with _cache_lock:
            if cache_key in _cache:
                self._send(200, _cache[cache_key])
                return
        report, source = generate_review(payload)
        resp = {"report": report, "source": source}
        if report is not None:
            with _cache_lock:
                _cache[cache_key] = resp
        self._send(200, resp)

    def log_message(self, fmt, *args):
        message = f"[supa-coach] {self.address_string()} {fmt % args}"
        status = str(args[1]) if len(args) > 1 else "?"
        request_path = self.path.split("?", 1)[0]
        log_state(
            message,
            ("request", self.command, request_path, status),
        )


def main():
    load_openrouter_config()
    ThreadingHTTPServer(("127.0.0.1", PORT), Handler).serve_forever()


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        sys.exit(0)
