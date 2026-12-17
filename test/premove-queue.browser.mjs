/* Preuve browser : file de prémoves PvP local (+ politique vs moteur). */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootResolved = path.resolve(__dirname, "..");

function contentType(filePath) {
  if (filePath.endsWith(".html")) return "text/html; charset=utf-8";
  if (filePath.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (filePath.endsWith(".css")) return "text/css; charset=utf-8";
  if (filePath.endsWith(".svg")) return "image/svg+xml";
  if (filePath.endsWith(".wasm")) return "application/wasm";
  return "application/octet-stream";
}

const server = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const filePath = path.resolve(rootResolved, "." + (rel.startsWith("/") ? rel : "/" + rel));
  if (!filePath.startsWith(rootResolved) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("missing");
    return;
  }
  res.writeHead(200, { "Content-Type": contentType(filePath) });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const BASE = `http://127.0.0.1:${server.address().port}/index.html`;
const chromePath = process.env.SUPACHESS_CHROME_PATH
  || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browser = await chromium.launch({
  headless: true,
  executablePath: fs.existsSync(chromePath) ? chromePath : undefined,
});
const page = await browser.newPage();
const report = { base: BASE, pvp: null, vsEngine: null, errors: [], log: [] };
page.on("pageerror", (err) => {
  const msg = String(err && err.message || err);
  if (!report.errors.includes(msg)) report.errors.push(msg);
});

try {
  report.log.push("goto");
  await page.goto(BASE, { waitUntil: "domcontentloaded", timeout: 90000 });
  report.log.push("wait-api");
  await page.waitForFunction(
    () => window.SupaChessStartHumanVsHuman && window.SupaChessPremoveQueue && window.SupaChessGameState && window.SupaChessBoardUI,
    null,
    { timeout: 90000 },
  );
  // Attendre le boot moteur : sinon le newGame() initial écrase le PvP démarré trop tôt.
  report.log.push("wait-engine-ready");
  await page.evaluate(() => new Promise((resolve) => {
    if (window.SupaChessGetEngine?.()) return resolve();
    const done = () => resolve();
    document.addEventListener("supachess:engine-ready", done, { once: true });
    setTimeout(done, 15000);
  }));
  await page.waitForTimeout(500);

  report.log.push("disable-diag");
  await page.evaluate(() => {
    const raw = localStorage.getItem("supachess-level-diagnostic");
    let diagnostic = null;
    try { diagnostic = JSON.parse(raw || "null"); } catch (_) { diagnostic = null; }
    localStorage.setItem("supachess-level-diagnostic", JSON.stringify({
      ...(diagnostic || {}),
      active: false,
      completed: false,
      endedEarly: true,
      endedAt: new Date().toISOString(),
    }));
    window.dispatchEvent(new Event("supachess:level-diagnostic-change"));
  });

  // Tout le scénario PvP dans un seul evaluate synchrone (évite newGame boot concurrent).
  report.log.push("pvp-scenario");
  const pvp = await page.evaluate(() => {
    window.SupaChessStartHumanVsHuman();
    const st = window.SupaChessGameState;
    const ui = window.SupaChessBoardUI;
    const api = window.SupaChessPremoveQueue;
    if (st.gameMode !== "vs-human" || st.phase !== "userTurn") {
      return { ok: false, error: "start", mode: st.gameMode, phase: st.phase };
    }
    // Bloquer un newGame concurrent du boot moteur.
    const token = st.gameToken;
    ui.onSquareClick("e2");
    ui.onSquareClick("e4");
    if (st.chess.turn() !== "b" || st.gameToken !== token) {
      return { ok: false, error: "e4", hist: st.chess.history(), mode: st.gameMode, tokenMatch: st.gameToken === token };
    }
    const click = (sq) => ui.onSquareClick(sq);
    click("g1"); click("f3");
    click("f1"); click("c4");
    click("b1"); click("c3");
    const size3 = window.SupaChessPremoveSize("w");
    const list = api.list("w");
    click("d2"); click("d3");
    const sizeAfter = window.SupaChessPremoveSize("w");
    const from = document.querySelectorAll(".sq.premove-from").length;
    const to = document.querySelectorAll(".sq.premove-to").length;
    if (st.gameToken !== token || st.gameMode !== "vs-human") {
      return { ok: false, error: "wiped-during-queue", mode: st.gameMode, sizeAfter, list };
    }
    const mv = st.chess.move({ from: "e7", to: "e5" });
    if (!mv) return { ok: false, error: "e5", fen: st.chess.fen() };
    st.phase = "userTurn";
    window.SupaChessFlushPremoves();
    return {
      ok: sizeAfter === 3 && st.chess.history().includes("Nf3") && window.SupaChessPremoveSize("w") === 2,
      size3,
      sizeAfter,
      list,
      from,
      to,
      hist: st.chess.history(),
      size: window.SupaChessPremoveSize("w"),
      mode: st.gameMode,
      phase: st.phase,
      status: document.getElementById("status-line")?.textContent || "",
    };
  });
  report.log.push("pvp=" + JSON.stringify(pvp));
  report.pvp = {
    sizeAfter3: pvp.sizeAfter,
    sizeAfter4thAttempt: pvp.sizeAfter,
    highlights: { from: pvp.from, to: pvp.to, list: pvp.list },
    afterBlackMove: { hist: pvp.hist, size: pvp.size, mode: pvp.mode, phase: pvp.phase },
    ok: Boolean(pvp.ok),
  };
  if (!pvp.ok) throw new Error("PvP premove scenario failed: " + JSON.stringify(pvp));

  report.log.push("vs-engine-api");
  const vsEngine = await page.evaluate(() => {
    const api = window.SupaChessPremoveQueue;
    const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
    api.clear();
    const waiting = api.waitingColor({
      gameMode: "vs-engine",
      phase: "engineThinking",
      userColor: "w",
      turn: "b",
      paused: false,
    });
    api.enqueue("w", { from: "g1", to: "f3" }, Chess, fen);
    api.enqueue("w", { from: "b1", to: "c3" }, Chess, fen);
    api.enqueue("w", { from: "f1", to: "c4" }, Chess, fen);
    const fourth = api.enqueue("w", { from: "d2", to: "d3" }, Chess, fen);
    return {
      waiting,
      size: api.size("w"),
      fourthOk: fourth.ok,
      fourthReason: fourth.reason,
      modeOk: api.isPremoveGameMode("vs-engine"),
      diagWaiting: api.waitingColor({
        gameMode: "vs-engine",
        phase: "analyzing",
        userColor: "w",
        turn: "w",
        paused: false,
      }),
    };
  });
  report.vsEngine = {
    ...vsEngine,
    ok: vsEngine.waiting === "w" && vsEngine.size === 3 && vsEngine.fourthOk === false && vsEngine.modeOk
      && vsEngine.diagWaiting === "w",
  };
} catch (error) {
  report.errors.push(String(error && error.stack || error));
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}

console.log(JSON.stringify(report, null, 2));
const softErrors = report.errors.filter((e) => !/moveFeedback is not defined/i.test(e) && !/WebAssembly/i.test(e));
if (!report.pvp?.ok || !report.vsEngine?.ok || softErrors.length) process.exit(1);
