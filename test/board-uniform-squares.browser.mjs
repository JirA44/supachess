import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targetUrl = process.argv.find((argument) => argument.startsWith("--url="))?.slice("--url=".length) || null;
const VIEWPORTS = [{ width: 1440, height: 900 }, { width: 375, height: 812 }];

function createServer() {
  return http.createServer((req, res) => {
    let requestPath;
    try { requestPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { res.writeHead(400).end("Bad request"); return; }
    if (requestPath === "/favicon.ico") { res.writeHead(204).end(); return; }
    const file = path.resolve(root, `.${requestPath === "/" ? "/index.html" : requestPath}`);
    if (file !== path.join(root, "index.html") && !file.startsWith(root + path.sep)) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    fs.readFile(file, (error, contents) => {
      if (error) { res.writeHead(404).end("Not found"); return; }
      const type = file.endsWith(".js") || file.endsWith(".mjs") ? "text/javascript"
        : file.endsWith(".css") ? "text/css"
          : file.endsWith(".json") ? "application/json" : "text/html";
      res.writeHead(200, { "Content-Type": `${type}; charset=utf-8` }).end(contents);
    });
  });
}

function engineStub() {
  return `class StockfishEngine {
    constructor() { this.engineName = "Stockfish test isolé"; this.ready = Promise.resolve(); }
    async analyze() { return { bestmove: null, lines: [] }; }
  }
  function parseInfoLine() { return null; }`;
}

function stats(values) {
  const min = Math.min(...values);
  const max = Math.max(...values);
  return { min: Math.round(min * 100) / 100, max: Math.round(max * 100) / 100, spread: Math.round((max - min) * 100) / 100 };
}

async function measure(page) {
  return page.evaluate(() => {
    const board = document.querySelector("#board");
    const boardBox = board ? board.getBoundingClientRect() : null;
    const squares = [...document.querySelectorAll("#board .sq")];
    const boxes = squares.map((square) => {
      const rect = square.getBoundingClientRect();
      return {
        square: square.dataset.square || "",
        width: Math.round(rect.width * 1000) / 1000,
        height: Math.round(rect.height * 1000) / 1000,
        left: Math.round(rect.left * 100) / 100,
        top: Math.round(rect.top * 100) / 100,
      };
    });
    const coordinates = [...document.querySelectorAll(".coord")];
    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      documentScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      board: boardBox ? { width: Math.round(boardBox.width * 100) / 100, height: Math.round(boardBox.height * 100) / 100 } : null,
      squareCount: boxes.length,
      boxes,
      coordTotal: coordinates.length,
      coordInsideSquares: coordinates.filter((label) => label.closest(".sq")).length,
      rankLabels: [...document.querySelectorAll(".sc-rank-rail .coord")].map((label) => label.textContent),
      fileLabels: [...document.querySelectorAll(".sc-file-rail .coord")].map((label) => label.textContent),
    };
  });
}

function assertUniform(sample, label) {
  assert.equal(sample.squareCount, 64, `${label} : les 64 cases doivent être présentes`);
  const widths = sample.boxes.map((box) => box.width);
  const heights = sample.boxes.map((box) => box.height);
  const widthStats = stats(widths);
  const heightStats = stats(heights);
  const worstSquare = sample.boxes
    .map((box) => ({ square: box.square, delta: Math.round(Math.abs(box.width - box.height) * 1000) / 1000 }))
    .sort((left, right) => right.delta - left.delta)[0];
  assert.ok(widthStats.spread <= 0.5,
    `${label} : les 64 largeurs doivent être identiques à ±0,5 px (écart ${widthStats.spread} px, min ${widthStats.min}, max ${widthStats.max})`);
  assert.ok(heightStats.spread <= 0.5,
    `${label} : les 64 hauteurs doivent être identiques à ±0,5 px (écart ${heightStats.spread} px, min ${heightStats.min}, max ${heightStats.max})`);
  assert.ok(worstSquare.delta <= 1,
    `${label} : chaque case doit être carrée à ±1 px (pire : ${worstSquare.square} → ${worstSquare.delta} px)`);
  assert.ok(sample.board, `${label} : le plateau doit être mesurable`);
  assert.ok(Math.abs(sample.board.width - sample.board.height) <= 1,
    `${label} : le plateau doit être carré (${sample.board.width}×${sample.board.height})`);
  assert.equal(sample.coordInsideSquares, 0, `${label} : aucune coordonnée ne doit être peinte dans les cases`);
  assert.ok(sample.documentScrollWidth <= sample.viewport.width + 1,
    `${label} : pas de débordement horizontal (${sample.documentScrollWidth} px pour ${sample.viewport.width} px)`);
  return { widthStats, heightStats, worstSquare };
}

const server = targetUrl ? null : createServer();
if (server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
}
const baseUrl = targetUrl || `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch({ headless: true });
const report = { url: baseUrl, viewports: [], stress: [], drag: null, consoleErrors: [] };

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => report.consoleErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  if (!targetUrl) {
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(baseUrl).origin) return route.continue();
      if (/\.(js|mjs)(\?|$)/i.test(url.href)) return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
      return route.abort();
    });
    await page.route("**/js/engine.js*", (route) => route.fulfill({
      status: 200, contentType: "application/javascript", body: engineStub(),
    }));
  }
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("#board .sq").length === 64, { timeout: 20000 });

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(300);
    const sample = await measure(page);
    const summary = assertUniform(sample, `${viewport.width}×${viewport.height}`);
    report.viewports.push({ ...viewport, ...sample, summary });
    console.log("[uniform] " + JSON.stringify({
      viewport: `${viewport.width}×${viewport.height}`,
      board: sample.board,
      squareCount: sample.squareCount,
      width: summary.widthStats,
      height: summary.heightStats,
      worstSquare: summary.worstSquare,
      coordTotal: sample.coordTotal,
      coordInsideSquares: sample.coordInsideSquares,
      documentScrollWidth: sample.documentScrollWidth,
    }));
  }

  for (const width of [375, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.waitForTimeout(250);
    const overflow = await page.evaluate(() => {
      const boardBox = document.querySelector("#board").getBoundingClientRect();
      return {
        viewport: window.innerWidth,
        documentScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        board: { width: Math.round(boardBox.width * 100) / 100, height: Math.round(boardBox.height * 100) / 100 },
      };
    });
    report.overflow = report.overflow || [];
    report.overflow.push(overflow);
    console.log("[overflow] " + JSON.stringify(overflow));
    assert.ok(overflow.documentScrollWidth <= overflow.viewport,
      `pas de débordement horizontal à ${width} px (scrollWidth ${overflow.documentScrollWidth} px, innerWidth ${overflow.viewport} px)`);
    assert.ok(overflow.bodyScrollWidth <= overflow.viewport,
      `pas de débordement horizontal du body à ${width} px (${overflow.bodyScrollWidth} px)`);
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  const flip = await page.evaluate(() => {
    const button = document.getElementById("btn-flip-board");
    if (!button) return { skipped: true };
    button.click();
    return { skipped: false };
  });
  if (!flip.skipped) {
    await page.waitForTimeout(250);
    const flipped = await measure(page);
    report.flip = {
      rankLabels: flipped.rankLabels,
      fileLabels: flipped.fileLabels,
      coordInsideSquares: flipped.coordInsideSquares,
      width: stats(flipped.boxes.map((box) => box.width)),
      height: stats(flipped.boxes.map((box) => box.height)),
    };
    console.log("[flip] " + JSON.stringify(report.flip));
    assert.deepEqual(flipped.rankLabels, ["1", "2", "3", "4", "5", "6", "7", "8"], "le flip doit inverser les rangs 8→1");
    assert.deepEqual(flipped.fileLabels, ["h", "g", "f", "e", "d", "c", "b", "a"], "le flip doit inverser les colonnes a→h");
    assert.equal(flipped.coordInsideSquares, 0, "aucune coordonnée dans les cases après flip");
    assert.ok(stats(flipped.boxes.map((box) => box.width)).spread <= 0.5, "les cases restent identiques après flip");
    assert.ok(stats(flipped.boxes.map((box) => box.height)).spread <= 0.5, "les cases restent identiques après flip");
  }

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      const cell = document.querySelector('#board .sq[data-square="e4"]');
      const blob = document.createElement("div");
      blob.setAttribute("data-uniform-stress", "1");
      blob.style.width = "1200px";
      blob.style.height = "1200px";
      cell.appendChild(blob);
      const piece = cell.querySelector(".piece");
      if (piece) piece.style.fontSize = "600px";
    });
    await page.waitForTimeout(150);
    const sample = await measure(page);
    const summary = assertUniform(sample, `${viewport.width}×${viewport.height} (contenu surdimensionné)`);
    report.stress.push({ ...viewport, ...sample, summary });
    console.log("[uniform-stress] " + JSON.stringify({
      viewport: `${viewport.width}×${viewport.height}`,
      width: summary.widthStats,
      height: summary.heightStats,
      worstSquare: summary.worstSquare,
    }));
    await page.evaluate(() => {
      document.querySelectorAll("[data-uniform-stress]").forEach((node) => node.remove());
      document.querySelectorAll("#board .sq .piece").forEach((piece) => { piece.style.fontSize = ""; });
    });
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(200);
  const drag = await page.evaluate(() => {
    if (typeof state === "undefined" || typeof boardUI === "undefined") return { skipped: true };
    state.chess.reset();
    boardUI.flipped = false;
    boardUI.selected = null;
    boardUI.lastMove = null;
    boardUI.render(state.chess);
    return { skipped: false, from: "#board .sq[data-square=\"e2\"]", to: "#board .sq[data-square=\"e4\"]" };
  });
  if (!drag.skipped) {
    const from = await page.locator(drag.from).boundingBox();
    const to = await page.locator(drag.to).boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 12, { steps: 3 });
    const dragState = await page.evaluate(() => {
      const piece = document.querySelector("#board .sq .piece.is-drag-piece");
      if (!piece) return { started: false };
      const style = getComputedStyle(piece);
      return { started: true, position: style.position, zIndex: style.zIndex };
    });
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(250);
    const landing = await page.evaluate(() => ({
      destination: document.querySelectorAll('#board .sq[data-square="e4"] .piece').length,
      origin: document.querySelectorAll('#board .sq[data-square="e2"] .piece').length,
      floating: document.querySelectorAll("#board .sq .piece.is-drag-piece").length,
    }));
    report.drag = { ...dragState, ...landing };
    assert.equal(dragState.started, true, "le glisser-déposer doit démarrer (pièce en position fixed)");
    assert.equal(dragState.position, "fixed", "la pièce saisie doit passers en position fixed pendant le déplacement");
    assert.equal(landing.destination, 1, "la pièce doit atterrir sur la case cible");
    assert.equal(landing.origin, 0, "la case d'origine doit être libérée");
    assert.equal(landing.floating, 0, "aucune pièce ne doit rester en position flottante");
  }

  console.log(JSON.stringify({
    url: report.url,
    viewports: report.viewports.map((sample) => ({
      viewport: `${sample.viewport.width}×${sample.viewport.height}`,
      board: sample.board,
      squareCount: sample.squareCount,
      width: sample.summary.widthStats,
      height: sample.summary.heightStats,
      worstSquare: sample.summary.worstSquare,
      coordTotal: sample.coordTotal,
      coordInsideSquares: sample.coordInsideSquares,
      documentScrollWidth: sample.documentScrollWidth,
    })),
    stress: report.stress.map((sample) => ({
      viewport: `${sample.viewport.width}×${sample.viewport.height}`,
      width: sample.summary.widthStats,
      height: sample.summary.heightStats,
      worstSquare: sample.summary.worstSquare,
    })),
    drag: report.drag,
    consoleErrors: report.consoleErrors,
  }, null, 2));
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
}
