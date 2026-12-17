import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

const server = createServer();
await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(0, "127.0.0.1", resolve);
});
const baseUrl = `http://127.0.0.1:${server.address().port}/index.html`;
const browser = await chromium.launch({ headless: true, channel: "msedge" });
const report = { url: baseUrl, consoleErrors: [] };

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => report.consoleErrors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") report.consoleErrors.push(message.text()); });
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === new URL(baseUrl).origin) return route.continue();
    if (/\.(js|mjs)(\?|$)/i.test(url.href)) return route.fulfill({ status: 200, contentType: "application/javascript", body: "" });
    return route.abort();
  });
  await page.route("**/js/engine.js*", (route) => route.fulfill({
    status: 200, contentType: "application/javascript", body: engineStub(),
  }));

  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("#board .sq").length === 64, { timeout: 20000 });
  await page.waitForTimeout(400);

  report.theme = await page.evaluate(() => {
    const rootElement = document.documentElement;
    const select = document.getElementById("sel-board-theme");
    const light = document.querySelector("#board .sq.light");
    return {
      boardTheme: rootElement.dataset.boardTheme,
      lightGradient: rootElement.style.getPropertyValue("--sq-light-gradient"),
      darkGradient: rootElement.style.getPropertyValue("--sq-dark-gradient"),
      selectOptions: select ? select.options.length : 0,
      selectValue: select ? select.value : null,
      lightBackgroundImage: light ? getComputedStyle(light).backgroundImage : null,
      stored: localStorage.getItem("supachess_board_theme"),
    };
  });

  report.themeSwitch = await page.evaluate(() => {
    const select = document.getElementById("sel-board-theme");
    select.value = "nebula";
    select.dispatchEvent(new Event("change", { bubbles: true }));
    const light = document.querySelector("#board .sq.light");
    return {
      boardTheme: document.documentElement.dataset.boardTheme,
      stored: localStorage.getItem("supachess_board_theme"),
      lightBackgroundImage: light ? getComputedStyle(light).backgroundImage : null,
    };
  });

  await page.click("#btn-pedagogy-overlays");
  await page.waitForTimeout(200);
  report.overlaysOn = await page.evaluate(() => {
    const svg = document.querySelector("#board .board-pedagogy-overlay");
    const button = document.getElementById("btn-pedagogy-overlays");
    return {
      pressed: button.getAttribute("aria-pressed"),
      label: button.textContent.trim(),
      svgPresent: Boolean(svg),
      drawnElements: svg ? svg.querySelectorAll("line, rect").length : 0,
      activeLayers: svg ? svg.getAttribute("data-active-layers") : null,
    };
  });

  await page.click("#btn-pedagogy-overlays");
  await page.waitForTimeout(200);
  report.overlaysOff = await page.evaluate(() => {
    const svg = document.querySelector("#board .board-pedagogy-overlay");
    const button = document.getElementById("btn-pedagogy-overlays");
    return {
      pressed: button.getAttribute("aria-pressed"),
      drawnElements: svg ? svg.querySelectorAll("line, rect").length : 0,
      activeLayers: svg ? svg.getAttribute("data-active-layers") : null,
    };
  });

  await page.click("#btn-competence-radar-refresh");
  await page.waitForTimeout(200);
  report.radar = await page.evaluate(() => {
    const panel = document.getElementById("competence-radar");
    const content = document.getElementById("competence-radar-content");
    return {
      panelHidden: panel ? panel.hidden : null,
      hasSvg: Boolean(content && content.querySelector("svg")),
      message: content ? content.textContent.trim().slice(0, 120) : "",
    };
  });

  await page.click("#btn-redemption-challenge");
  await page.waitForTimeout(200);
  report.redemption = await page.evaluate(() => {
    const panel = document.getElementById("redemption-challenge-panel");
    const status = document.getElementById("redemption-challenge-status");
    return {
      panelHidden: panel ? panel.hidden : null,
      status: status ? status.textContent.trim().slice(0, 160) : "",
    };
  });

  report.pedagogy = await page.evaluate(() => ({
    modules: [
      Boolean(window.SupaChessBoardThemes),
      Boolean(window.SupaChessBoardOverlays),
      Boolean(window.SupaChessMovePedagogy),
      Boolean(window.SupaChessCompetenceRadar),
      Boolean(window.SupaChessRedemptionChallenge),
    ],
    tooltipPresent: Boolean(document.querySelector(".move-type-tooltip")),
    badgePresent: Boolean(document.getElementById("move-type-badge")),
    overlayPanel: Boolean(window.SupaChessPedagogyOverlayPanel),
    radarPanel: Boolean(window.SupaChessCompetenceRadarPanel),
    redemptionPanel: Boolean(window.SupaChessRedemptionPanel),
  }));

  report.badge = await page.evaluate(() => {
    const fen = "3k1r1R/8/8/3N4/8/8/8/4K3 w - - 0 1";
    state.chess.load(fen);
    state.positionFenHistory = [fen];
    state.chess.move({ from: "d5", to: "f4" });
    window.recordMoveGrade(1, "w", "unrated", {});
    const badge = document.querySelector("#move-type-badge .move-type-chip");
    return {
      type: badge ? badge.getAttribute("data-move-type") : null,
      label: badge ? badge.textContent.trim() : null,
      detail: badge ? badge.getAttribute("data-move-type-detail") : null,
      containerHidden: document.getElementById("move-type-badge").hidden,
    };
  });

  await page.hover("#move-type-badge .move-type-chip");
  await page.waitForTimeout(150);
  report.tooltip = await page.evaluate(() => {
    const tooltip = document.getElementById("move-type-tooltip");
    return {
      hidden: tooltip ? tooltip.hidden : null,
      text: tooltip ? tooltip.textContent.trim().slice(0, 140) : "",
      describedBy: document.querySelector("#move-type-badge .move-type-chip")?.getAttribute("aria-describedby") || null,
    };
  });

  report.badgeAfterReply = await page.evaluate(() => {
    const reply = state.chess.move({ from: "d8", to: "e7" });
    state.positionFenHistory.push(state.chess.fen());
    window.recordMoveGrade(1, "w", "good", { lossCp: 30 });
    const badge = document.querySelector("#move-type-badge .move-type-chip");
    return {
      replyPlayed: Boolean(reply),
      historyLength: state.chess.history().length,
      type: badge ? badge.getAttribute("data-move-type") : null,
      label: badge ? badge.textContent.trim() : null,
    };
  });

  console.log(JSON.stringify(report, null, 2));

  const knownOfflineNoise = /SupaChess profile initialization failed/i;
  const blockingErrors = report.consoleErrors.filter((message) => !knownOfflineNoise.test(message));
  assert.deepEqual(blockingErrors, [], `aucune erreur console attendue : ${blockingErrors.join(" | ")}`);
  assert.equal(report.theme.boardTheme, "cyber", "le thème par défaut doit être cyber");
  assert.ok(report.theme.lightGradient.includes("linear-gradient"), "un dégradé doit être appliqué aux cases claires");
  assert.ok(report.theme.darkGradient.includes("linear-gradient"), "un dégradé doit être appliqué aux cases sombres");
  assert.equal(report.theme.selectOptions, 11, "le sélecteur doit exposer les 11 thèmes");
  assert.equal(report.theme.lightBackgroundImage.includes("gradient"), true, "les cases doivent afficher un dégradé");
  assert.equal(report.themeSwitch.boardTheme, "nebula", "le changement de thème doit s'appliquer");
  assert.equal(report.themeSwitch.stored, "nebula", "le thème doit être persisté");
  assert.equal(report.overlaysOn.pressed, "true", "le bouton des calques doit s'activer");
  assert.ok(report.overlaysOn.svgPresent, "la couche SVG doit être injectée dans l'échiquier");
  assert.ok(report.overlaysOn.drawnElements > 0, "des signaux doivent être dessinés quand les calques sont actifs");
  assert.equal(report.overlaysOff.pressed, "false", "le bouton des calques doit se désactiver");
  assert.equal(report.overlaysOff.drawnElements, 0, "les signaux doivent être effacés à la désactivation");
  assert.equal(report.overlaysOff.activeLayers, "", "aucun calque actif après désactivation");
  assert.equal(report.radar.panelHidden, false, "le panneau du radar doit s'ouvrir");
  assert.ok(report.radar.message.length > 0, "le radar doit afficher un résultat ou un message d'insuffisance");
  assert.equal(report.redemption.panelHidden, false, "le panneau du défi doit s'ouvrir");
  assert.ok(report.redemption.status.length > 0, "le défi doit expliquer son état");
  assert.deepEqual(report.pedagogy.modules, [true, true, true, true, true], "les 5 modules doivent être chargés");
  assert.equal(report.pedagogy.tooltipPresent, true, "l'infobulle de typologie doit exister");
  assert.equal(report.pedagogy.badgePresent, true, "le badge de typologie doit exister");
  assert.equal(report.pedagogy.overlayPanel, true, "le panneau des calques doit être initialisé");
  assert.equal(report.pedagogy.radarPanel, true, "le panneau du radar doit être initialisé");
  assert.equal(report.pedagogy.redemptionPanel, true, "le panneau du défi doit être initialisé");
  assert.equal(report.badge.containerHidden, false, "le badge de typologie doit être affiché");
  assert.equal(report.badge.type, "ghost", "le coup fantôme doit être détecté et typé");
  assert.ok(report.badge.detail.length > 0, "le badge doit porter une preuve mesurée");
  assert.equal(report.tooltip.hidden, false, "l'infobulle doit s'ouvrir au survol");
  assert.ok(report.tooltip.text.toLowerCase().includes("fantôme"), "l'infobulle doit nommer la typologie");
  assert.equal(report.tooltip.describedBy, "move-type-tooltip", "le badge doit être relié à l'infobulle");
  assert.equal(report.badgeAfterReply.type, "ghost", "la note tardive doit garder la typologie du demi-coup concerné, pas celui de la réponse adverse");
} finally {
  await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
