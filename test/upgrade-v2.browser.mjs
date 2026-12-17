/* Preuve navigateur : 7 types, feed historique, PGN enrichi, façade. */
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
const errors = [];
page.on("pageerror", (err) => errors.push(String(err)));

try {
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(
    () => Boolean(window.SupaChessMovePedagogy && window.SupaChessUpgrade && window.SupaEnrichedHistory),
    null,
    { timeout: 25000 }
  );

  const smoke = await page.evaluate(() => {
    const ped = window.SupaChessMovePedagogy;
    const ids = ped.TYPE_IDS || [];
    const legendChips = [...document.querySelectorAll("#experimental-move-legend [data-move-type]")].map((el) => el.getAttribute("data-move-type"));
    const feed = document.getElementById("supa-history-feed");
    const deep = document.getElementById("supa-history-deep");
    const pgnBtn = document.getElementById("btn-pgn");
    const enrichedBtn = document.getElementById("btn-export-enriched-pgn");

    // Mutate live app state (classic script lexical `state`)
    const appState = typeof state !== "undefined" ? state : window.state;
    const chess = appState.chess;
    chess.reset();
    const m1 = chess.move("e4");
    const m2 = chess.move("e5");
    appState.userColor = "w";
    appState.moveGradeHistory = [
      { ply: 1, color: "w", category: "best", lossCp: 0, bestSan: "e4", bestUci: "e2e4" },
      { ply: 2, color: "b", category: "inaccuracy", lossCp: 45, bestSan: "c5", bestUci: "c7c5" },
    ];
    appState.evalHistory = [{ cp: 25 }, { cp: -5 }];
    appState.positionFenHistory = [
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
      chess.fen(),
    ];
    window.state = appState;
    if (window.SupaChessExperimentalMoves) {
      window.SupaChessExperimentalMoves.resetForNewGame?.();
      window.SupaChessExperimentalMoves.recordPlayedTag(1, "w", appState.positionFenHistory[0], "e2e4", "e4", { lossCp: 0 });
      window.SupaChessExperimentalMoves.recordPlayedTag(2, "b", appState.positionFenHistory[1], "e7e5", "e5", {
        lossCp: 45, bestUci: "c7c5", bestSan: "c5",
      });
    }
    window.SupaChessUpgrade.renderEnrichedHistory();
    var moveOk = Boolean(m1 && m2);

    const rows = [...document.querySelectorAll("#supa-history-feed [data-history-ply]")];
    const feedHtml = feed ? feed.innerHTML.slice(0, 200) : "";
    const histLen = chess.history().length;
    const pgn = window.SupaChessUpgrade.buildEnrichedPgnString({ state: appState });
    return {
      typeIds: ids.slice(),
      legendCount: legendChips.length,
      legendHasForced: legendChips.includes("forced"),
      legendHasMissed: legendChips.includes("missed"),
      hasFeed: Boolean(feed),
      hasDeep: Boolean(deep),
      hasPgn: Boolean(pgnBtn),
      hasEnrichedBtn: Boolean(enrichedBtn),
      facadeVersion: window.SupaChessUpgrade.version || null,
      rowCount: rows.length,
      histLen,
      moveOk,
      feedHtml,
      pgnPreview: typeof pgn === "string" ? pgn.slice(0, 280) : String(pgn),
      pgnHasSite: typeof pgn === "string" && pgn.includes("https://jira44.github.io/supachess/"),
      pgnHasEvalOrNag: typeof pgn === "string" && (pgn.includes("[%eval") || pgn.includes("$")),
      cssHref: [...document.querySelectorAll('link[rel="stylesheet"]')].some((l) => (l.href || "").includes("enriched-history")),
    };
  });

  assert.equal(smoke.typeIds.length, 7, JSON.stringify(smoke.typeIds));
  assert.ok(smoke.legendHasForced, "légende forced");
  assert.ok(smoke.legendHasMissed, "légende missed");
  assert.ok(smoke.legendCount >= 7, "légende ≥ 7");
  assert.equal(smoke.hasFeed, true);
  assert.equal(smoke.hasDeep, true);
  assert.equal(smoke.hasPgn, true);
  assert.equal(smoke.hasEnrichedBtn, true);
  assert.equal(smoke.facadeVersion, "2.0.0-facade");
  assert.equal(smoke.rowCount, 2, "2 demi-coups dans le feed");
  assert.equal(smoke.pgnHasSite, true);
  assert.equal(smoke.pgnHasEvalOrNag, true);
  assert.equal(smoke.cssHref, true);
  assert.equal(errors.filter((e) => !/ResizeObserver|favicon/i.test(e)).length, 0, "erreurs page: " + errors.join(" | "));
  assert.equal(smoke.moveOk, true);
  assert.equal(smoke.histLen, 2);

  // Click via DOM (onglet Historique peut être hors viewport Playwright)
  const deepVisible = await page.evaluate(() => {
    const btn = document.querySelector('#supa-history-feed [data-history-ply="1"]');
    if (!btn) return false;
    btn.click();
    const deep = document.getElementById("supa-history-deep");
    return Boolean(deep && !deep.hidden && (deep.textContent || "").length > 10);
  });
  assert.equal(deepVisible, true, "explication profonde après clic");

  console.log("OK upgrade-v2 browser", {
    types: smoke.typeIds.length,
    rows: smoke.rowCount,
    facade: smoke.facadeVersion,
    pgnSite: smoke.pgnHasSite,
  });
} finally {
  await browser.close();
  server.close();
}
