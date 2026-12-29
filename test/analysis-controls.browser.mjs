import assert from "node:assert/strict";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const server = http.createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  const file = path.resolve(root, "." + (pathname === "/" ? "/index.html" : pathname));
  if (!file.startsWith(root + path.sep)) return res.writeHead(403).end();
  try {
    const data = await fs.readFile(file);
    const type = file.endsWith(".js") ? "text/javascript" : file.endsWith(".css") ? "text/css" : "text/html";
    res.writeHead(200, { "Content-Type": type + "; charset=utf-8" }).end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, "127.0.0.1", resolve));
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  browser = await chromium.launch({ headless: true, args: [
    "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1", "--no-proxy-server"
  ] });
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  const engineSource = await fs.readFile(path.join(root, "js", "engine.js"), "utf8");
  const engineHelpers = engineSource.slice(engineSource.indexOf("function parseInfoLine("));
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("dialog", async dialog => { errors.push(dialog.message()); await dialog.dismiss(); });
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin) return route.abort();
    if (url.pathname === "/js/engine.js") return route.fulfill({
      contentType: "text/javascript",
      body: `${engineHelpers}\nclass StockfishEngine {
        constructor() { this.engineName = "Test Engine"; this.ready = Promise.resolve(); }
        async analyze({ fen }) {
          const move = new Chess(fen).moves({ verbose: true })[0];
          const uci = move && move.from + move.to + (move.promotion || "");
          return { bestmove: uci || null, lines: uci ? [{ pv: [uci], scoreCp: 15, mate: null, depth: 12 }] : [] };
        }
      }`
    });
    return route.continue();
  });
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.body.dataset.engineReady === "1");
  await page.evaluate(() => { state.unassistedGame = true; });
  await page.click("#sc-tab-analysis-btn");
  await page.click("#btn-analyze-pgn");
  await page.setInputFiles("#pgn-file", {
    name: "partie.pgn", mimeType: "application/x-chess-pgn",
    buffer: Buffer.from('[Event "Test"]\n[White "Alice"]\n[Black "Bob"]\n\n1. e4 e5 *')
  });
  await page.waitForFunction(() => document.getElementById("pgn-file-status").textContent.includes("chargé"));
  assert.match(await page.inputValue("#pgn-input"), /1\. e4 e5/);
  assert.match(await page.locator("#pgn-file-status").innerText(), /chargé/);
  await page.click("#btn-run-review");
  try {
    await page.waitForFunction(() => Boolean(reviewState.returnState), null, { timeout: 15000 });
  } catch (error) {
    throw new Error(`Relecture indisponible : ${await page.locator("#review-progress").textContent()} ; ${errors.join(" | ")} ; ${error.message}`);
  }
  assert.equal(await page.evaluate(() => window.SupaChessGameTypeAids.resolveCurrentGameType()), "review");
  await page.click("#btn-replay-start");
  await page.click("#btn-replay-next");
  await page.waitForFunction(() => state.replayIdx === 1);
  await page.click("#btn-best-move");
  await page.waitForFunction(() => Boolean(reviewState.variation?.moves.length));
  assert.equal(await page.evaluate(() => reviewState.variation.moves.length), 1);
  assert.match(await page.locator("#btn-best-move").innerText(), /Jouer le meilleur demi-coup/);
  assert.ok(await page.evaluate(() => parseFloat(getComputedStyle(document.body).webkitTextStrokeWidth) > 0));
  console.log("Import PGN, relecture, meilleur demi-coup et contours vérifiés.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  // Keep the test bounded even if the browser driver leaves connections open.
  let timer;
  try {
    await Promise.race([
      browser?.close(),
      new Promise(resolve => { timer = setTimeout(resolve, 5000); })
    ]);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    clearTimeout(timer);
    server.close();
    server.closeAllConnections();
  }
}
process.exit(process.exitCode || 0);
