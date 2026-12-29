/* Preuve pratique : OFF → pas d’UI live → game-over révèle top moments. */
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".wasm": "application/wasm",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

const server = createServer(async (req, res) => {
  try {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath === "/") urlPath = "/index.html";
    const filePath = join(ROOT, urlPath.replace(/^\//, ""));
    if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
    const data = await readFile(filePath);
    res.writeHead(200, { "Content-Type": MIME[extname(filePath)] || "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404); res.end("missing");
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const { port } = server.address();
const base = `http://127.0.0.1:${port}/`;

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage();
const result = { ok: false, steps: [] };

try {
  await page.goto(base, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForFunction(() => window.SupaLiveAnalysis && window.SupaSilentPostGame && window.SupaChessGameState, null, { timeout: 30000 });

  await page.evaluate(() => {
    try { localStorage.setItem("supachess-live-move-analysis-v1", "false"); } catch (_) {}
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => window.SupaLiveAnalysis && window.SupaSilentPostGame, null, { timeout: 30000 });

  const before = await page.evaluate(() => ({
    enabled: window.SupaLiveAnalysis.isEnabled,
    locked: window.SupaLiveAnalysis.isLocked,
    btn: document.getElementById("btn-toggle-live-analysis")?.textContent || "",
    outputHidden: document.getElementById("supa-deep-coach-output")?.hidden !== false,
  }));
  result.steps.push({ before });
  if (before.enabled !== false) throw new Error("préférence OFF non chargée");

  await page.evaluate(() => {
    window.SupaSilentPostGame.resetForNewGame();
    window.SupaLiveAnalysis.unlockForNewGame();
    // Simule une mini-partie notée en silence
    window.SupaChessGameState.phase = "userTurn";
    window.SupaChessGameState.moveGradeHistory = [
      { ply: 1, color: "w", category: "best", lossCp: 0 },
      { ply: 3, color: "w", category: "blunder", lossCp: 280 },
      { ply: 5, color: "w", category: "error", lossCp: 90 },
      { ply: 7, color: "w", category: "inaccuracy", lossCp: 40 },
      { ply: 9, color: "w", category: "brilliant", lossCp: 0 },
    ];
    window.SupaChessGameState.chess = {
      history: (opts) => {
        const moves = [
          { san: "e4", color: "w" }, { san: "e5", color: "b" },
          { san: "Qh5", color: "w" }, { san: "Nc6", color: "b" },
          { san: "Bc4", color: "w" }, { san: "Nf6", color: "b" },
          { san: "Qxf7", color: "w" }, { san: "Ke7", color: "b" },
          { san: "Nc3", color: "w" },
        ];
        return opts && opts.verbose ? moves : moves.map((m) => m.san);
      },
    };
    window.SupaLiveAnalysis.lockForOngoingGame();
    window.SupaSilentPostGame.lockChoiceFromLiveAnalysis();
    window.SupaLiveAnalysis.syncLivePanels(false);
  });

  const mid = await page.evaluate(() => ({
    locked: window.SupaLiveAnalysis.isLocked,
    silent: window.SupaSilentPostGame.isSilentMode(),
    gradeDeferred: document.getElementById("move-grade-panel")?.classList.contains("live-analysis-deferred"),
    feedbackHidden: document.getElementById("move-feedback")?.classList.contains("hidden") !== false,
    liveAttr: document.documentElement.dataset.liveMoveAnalysis,
  }));
  result.steps.push({ mid });
  if (!mid.locked || !mid.silent) throw new Error("lock/silent non actifs en cours de partie");
  if (mid.liveAttr !== "off") throw new Error("dataset liveMoveAnalysis devrait être off");

  const revealed = await page.evaluate(() => {
    window.SupaChessGameState.phase = "gameover";
    window.SupaLiveAnalysis.syncLivePanels(true);
    const moments = window.SupaSilentPostGame.reveal({ reason: "finished", message: "Preuve browser OFF" });
    const el = document.getElementById("supa-deep-coach-output");
    return {
      moments: (moments || []).map((m) => ({ ply: m.ply, category: m.category })),
      hidden: el.hidden,
      revealedClass: el.classList.contains("is-revealed"),
      itemCount: el.querySelectorAll(".supa-silent-postgame-item").length,
      jumpCount: el.querySelectorAll(".supa-silent-postgame-jump").length,
      text: el.textContent.slice(0, 240),
    };
  });
  result.steps.push({ revealed });
  if (revealed.hidden) throw new Error("bilan toujours masqué après reveal");
  if (revealed.itemCount !== 3 || revealed.jumpCount !== 3) throw new Error("top 3 / jump boutons manquants");
  if (revealed.moments[0].category !== "blunder") throw new Error("premier moment devrait être blunder");

  // Nouvelle partie : unlock + reset
  const afterNew = await page.evaluate(() => {
    window.SupaSilentPostGame.resetForNewGame();
    window.SupaLiveAnalysis.unlockForNewGame();
    window.SupaLiveAnalysis.syncFromPly(0, { gameOver: false });
    return {
      locked: window.SupaLiveAnalysis.isLocked,
      silentChoice: window.SupaSilentPostGame.silentLockedChoice,
      outputHidden: document.getElementById("supa-deep-coach-output").hidden,
      btnDisabled: document.getElementById("btn-toggle-live-analysis").disabled,
    };
  });
  result.steps.push({ afterNew });
  if (afterNew.locked || afterNew.btnDisabled) throw new Error("bouton devrait être libre après nouvelle partie");
  if (!afterNew.outputHidden) throw new Error("bilan devrait être masqué après reset");

  result.ok = true;
  console.log(JSON.stringify(result, null, 2));
} catch (err) {
  result.error = String(err && err.stack || err);
  console.error(JSON.stringify(result, null, 2));
  process.exitCode = 1;
} finally {
  await browser.close();
  server.close();
}
