/* Contrôle pratique Edge/Playwright : pastilles, légende, stats, API modes. */
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const server = createServer(async (req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const filePath = path.join(root, urlPath === "/" ? "index.html" : urlPath.replace(/^\//, ""));
  try {
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": mime[path.extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end("missing");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage();
const report = { ok: false };

try {
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.SupaChessExperimentalMoves && window.SupaChessMovePedagogy), null, { timeout: 20000 });
  await page.evaluate(() => window.deactivateLevelDiagnosticForReview("test des aides"));

  const ui = await page.evaluate(() => {
    const pills = [...document.querySelectorAll("#experimental-mode-pills [data-exp-mode]")].map((el) => el.getAttribute("data-exp-mode"));
    const legend = document.getElementById("experimental-move-legend");
    const stats = document.getElementById("experimental-move-stats");
    const probe = document.getElementById("btn-probe-threat");
    const tooltipCss = getComputedStyle(document.createElement("div"));
    return {
      pills,
      hasLegend: Boolean(legend),
      hasStats: Boolean(stats),
      hasProbe: Boolean(probe),
      api: Boolean(window.SupaChessExperimentalMoves?.tagCandidates),
      modes: Object.keys(window.SupaChessExperimentalMoves.MODES || {}),
    };
  });

  assert.deepEqual(ui.pills.sort(), ["anchored", "dual", "ghost", "off", "probe"].sort());
  assert.equal(ui.hasLegend, true);
  assert.equal(ui.hasStats, true);
  assert.equal(ui.hasProbe, true);
  assert.equal(ui.api, true);

  await page.click('[data-exp-mode="ghost"]');
  const mode = await page.evaluate(() => window.SupaChessExperimentalMoves.getMode().id);
  assert.equal(mode, "ghost");

  await page.click('[data-exp-mode="anchored"]');
  const mode2 = await page.evaluate(() => window.SupaChessExperimentalMoves.getMode().id);
  assert.equal(mode2, "anchored");

  // Tagging smoke on starting fen candidates path
  const tagged = await page.evaluate(() => {
    const fen = "1r2k3/b7/8/8/3N4/8/8/4K3 w - - 0 1";
    const cands = [{ uci: "d4c6", san: "Nc6" }];
    window.SupaChessExperimentalMoves.tagCandidates(fen, cands);
    return cands[0].moveType;
  });
  assert.equal(tagged, "dual");

  // Legend chips carry data-move-type for tooltips
  const legendTypes = await page.evaluate(() =>
    [...document.querySelectorAll("#experimental-move-legend [data-move-type]")].map((el) => el.getAttribute("data-move-type"))
  );
  assert.deepEqual(legendTypes.sort(), ["anchored", "dual", "ghost", "probe"].sort());

  report.ok = true;
  report.ui = ui;
  report.tagged = tagged;
  console.log(JSON.stringify(report, null, 2));
} finally {
  await browser.close();
  server.close();
}

assert.equal(report.ok, true);
