import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targetUrl = process.argv.find((argument) => argument.startsWith("--url="))?.slice("--url=".length) || null;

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

const server = targetUrl ? null : createServer();
if (server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
}
const baseUrl = targetUrl || `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch({ headless: true });
const report = { url: baseUrl, viewports: [], consoleErrors: [] };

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

  for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(250);
    const metrics = await page.evaluate(() => {
      const rect = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return { width: Math.round(box.width * 10) / 10, height: Math.round(box.height * 10) / 10, top: Math.round(box.top), left: Math.round(box.left) };
      };
      const coordLabels = [...document.querySelectorAll(".coord")];
      const insideSquares = coordLabels.filter((label) => label.closest(".sq"));
      const rankRail = [...document.querySelectorAll(".sc-rank-rail .coord")];
      const fileRail = [...document.querySelectorAll(".sc-file-rail .coord")];
      const footer = document.querySelector(".site-footer");
      const footerBox = footer ? footer.getBoundingClientRect() : null;
      return {
        viewport: { width: window.innerWidth, height: window.innerHeight },
        documentScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        board: rect("#board"),
        boardArea: rect(".sc-board-area"),
        rankRail: rect(".sc-rank-rail"),
        fileRail: rect(".sc-file-rail"),
        evalBar: rect(".sc-eval-bar"),
        coordTotal: coordLabels.length,
        coordInsideSquares: insideSquares.length,
        rankLabels: rankRail.map((label) => label.textContent),
        fileLabels: fileRail.map((label) => label.textContent),
        tabCount: document.querySelectorAll("[role=tab]").length,
        tabLabels: [...document.querySelectorAll("[role=tab]")].map((tab) => tab.textContent.trim()),
        visiblePanels: [...document.querySelectorAll("[data-sc-tab-panel]")].filter((panel) => !panel.hidden).map((panel) => panel.id),
        footerVisible: Boolean(footerBox) && footerBox.height > 0 && footerBox.top < window.innerHeight && footerBox.bottom > 0,
        footerScrollable: getComputedStyle(document.body).overflowY !== "hidden",
        footerRect: footerBox ? { top: Math.round(footerBox.top), bottom: Math.round(footerBox.bottom), height: Math.round(footerBox.height) } : null,
        bodyOverflow: getComputedStyle(document.body).overflow,
      };
    });
    report.viewports.push({ ...viewport, ...metrics });
  }

  const desktop = report.viewports[0];
  const mobile = report.viewports[1];

  console.log(JSON.stringify(report, null, 2));

  for (const sample of report.viewports) {
    assert.ok(sample.board, "l'échiquier doit être mesurable");
    const ratio = Math.abs(sample.board.width - sample.board.height) / sample.board.width;
    assert.ok(ratio <= 0.02, `l'échiquier doit être carré (±2 %) : ${sample.board.width}×${sample.board.height}`);
    assert.ok(sample.documentScrollWidth <= sample.viewport.width + 1,
      `pas de débordement horizontal à ${sample.viewport.width} px (${sample.documentScrollWidth} px)`);
    assert.equal(sample.coordInsideSquares, 0, "aucune coordonnée ne doit être peinte dans les cases");
    assert.equal(sample.coordTotal, 16, "16 repères au total (8 rangs + 8 colonnes)");
    assert.equal(sample.rankLabels.length, 8);
    assert.equal(sample.fileLabels.length, 8);
    assert.deepEqual(sample.rankLabels, ["8", "7", "6", "5", "4", "3", "2", "1"]);
    assert.deepEqual(sample.fileLabels, ["a", "b", "c", "d", "e", "f", "g", "h"]);
    assert.equal(sample.tabCount, 4, "les 4 onglets doivent être présents");
    assert.ok(sample.footerVisible || (sample.footerScrollable && sample.footerRect && sample.footerRect.height > 0),
      "le pied de page doit rester visible (contenu non perdu)");
  }

  assert.ok(mobile.board.width >= mobile.viewport.width * 0.90,
    `l'échiquier mobile doit occuper au moins 90 % de la largeur (${mobile.board.width} px pour ${mobile.viewport.width} px)`);
  assert.ok(desktop.board.width >= 480, `l'échiquier desktop doit rester large (${desktop.board.width} px)`);

  const evalContext = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const evalPage = await evalContext.newPage();
  if (!targetUrl) {
    await evalPage.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin === new URL(baseUrl).origin) return route.continue();
      if (/\.(js|mjs)(\?|$)/i.test(url.href)) return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
      return route.abort();
    });
    await evalPage.route("**/js/engine.js*", (route) => route.fulfill({
      status: 200, contentType: "application/javascript", body: engineStub(),
    }));
  }
  await evalPage.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await evalPage.waitForFunction(() => document.querySelectorAll("#board .sq").length === 64, { timeout: 20000 });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    await evalPage.setViewportSize(viewport);
    await evalPage.waitForTimeout(250);
    await evalPage.evaluate(() => {
      const bar = document.querySelector(".sc-eval-bar");
      const label = document.getElementById("evalbar-label");
      if (bar) bar.hidden = false;
      if (label) label.hidden = false;
    });
    await evalPage.waitForTimeout(100);
    const evalMetrics = await evalPage.evaluate(() => {
      const boardBox = document.querySelector("#board").getBoundingClientRect();
      const barBox = document.querySelector(".sc-eval-bar").getBoundingClientRect();
      const fillBox = document.querySelector(".sc-eval-fill").getBoundingClientRect();
      return {
        viewport: window.innerWidth,
        documentScrollWidth: document.documentElement.scrollWidth,
        board: { width: Math.round(boardBox.width), height: Math.round(boardBox.height) },
        bar: { width: Math.round(barBox.width), height: Math.round(barBox.height) },
        fill: { width: Math.round(fillBox.width), height: Math.round(fillBox.height) },
      };
    });
    report.evalBar = report.evalBar || [];
    report.evalBar.push({ ...viewport, ...evalMetrics });
    const ratio = Math.abs(evalMetrics.board.width - evalMetrics.board.height) / evalMetrics.board.width;
    assert.ok(ratio <= 0.02, `l'échiquier doit rester carré avec la barre d'évaluation (${evalMetrics.board.width}×${evalMetrics.board.height})`);
    assert.ok(evalMetrics.documentScrollWidth <= evalMetrics.viewport + 1,
      `pas de débordement horizontal avec la barre d'évaluation à ${evalMetrics.viewport} px`);
    assert.ok(evalMetrics.bar.width > 0 && evalMetrics.bar.height > 0, "la barre d'évaluation doit être visible");
    assert.ok(evalMetrics.fill.width <= evalMetrics.bar.width + 1, "le remplissage ne doit pas dépasser la barre");
  }
  await evalContext.close();
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
}
