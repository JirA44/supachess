import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const targetUrl = process.argv.find((argument) => argument.startsWith("--url="))?.slice("--url=".length) || null;
const LESSON_ID = "phase-opening-01-center";
const DESKTOP = [{ width: 1920, height: 1080 }, { width: 1440, height: 900 }, { width: 1280, height: 720 }, { width: 1024, height: 768 }];
const VIEWPORTS = [...DESKTOP, { width: 768, height: 1024 }, { width: 375, height: 812 }];
const CONTROLS = ["hint", "actions", "evalToggle", "anticipate", "flip", "hintButton", "restart"];

function createServer() {
  return http.createServer((req, res) => {
    let requestPath;
    try { requestPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { res.writeHead(400).end("Bad request"); return; }
    if (requestPath === "/favicon.ico") { res.writeHead(204).end(); return; }
    const file = path.resolve(root, `.${requestPath}`);
    if (file !== root && !file.startsWith(root + path.sep)) { res.writeHead(403).end("Forbidden"); return; }
    fs.readFile(file, (error, contents) => {
      if (error) { res.writeHead(404).end("Not found"); return; }
      const type = file.endsWith(".js") || file.endsWith(".mjs") ? "text/javascript"
        : file.endsWith(".css") ? "text/css"
          : file.endsWith(".json") ? "application/json"
            : file.endsWith(".wasm") ? "application/wasm"
              : file.endsWith(".data") ? "application/octet-stream"
                : "text/html";
      const contentType = type === "application/wasm" ? type : `${type}; charset=utf-8`;
      res.writeHead(200, { "Content-Type": contentType }).end(contents);
    });
  });
}

function intersectionArea(first, second) {
  if (!first || !second) return 0;
  const width = Math.min(first.right, second.right) - Math.max(first.left, second.left);
  const height = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
  return (width > 0 && height > 0) ? Math.round(width * height * 100) / 100 : 0;
}

function spread(values) {
  return Math.round((Math.max(...values) - Math.min(...values)) * 1000) / 1000;
}

async function measure(page) {
  return page.evaluate(() => {
    const box = (selector) => {
      const element = document.querySelector(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return {
        left: Math.round(rect.left * 100) / 100, top: Math.round(rect.top * 100) / 100,
        right: Math.round(rect.right * 100) / 100, bottom: Math.round(rect.bottom * 100) / 100,
        width: Math.round(rect.width * 100) / 100, height: Math.round(rect.height * 100) / 100,
      };
    };
    const stage = document.querySelector(".lesson-board-stage");
    const card = document.querySelector(".lesson-card");
    const column = document.querySelector(".lesson-board-column");
    const hint = document.querySelector("#lesson-board-hint");
    const squares = [...document.querySelectorAll("#lesson-board .sq")].map((square) => {
      const rect = square.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    });
    return {
      viewport: { width: window.innerWidth, height: window.innerHeight },
      scrollWidth: document.documentElement.scrollWidth,
      board: box("#lesson-board"),
      hint: box("#lesson-board-hint"),
      hintVisible: Boolean(hint) && !hint.hidden && getComputedStyle(hint).display !== "none",
      actions: box(".lesson-board-actions"),
      evalToggle: box("#lesson-eval-toggle"),
      anticipate: box("#lesson-anticipate"),
      flip: box("#lesson-flip"),
      hintButton: box("#lesson-hint"),
      restart: box("#lesson-restart"),
      status: box(".lesson-status"),
      turn: box(".lesson-turn-indicator"),
      column: box(".lesson-board-column"),
      card: box(".lesson-card"),
      workspace: box(".lesson-workspace"),
      principle: box(".lesson-principle"),
      question: box("#lesson-question"),
      questionText: (document.querySelector("#lesson-question") || {}).textContent || "",
      stageAfterContent: stage ? getComputedStyle(stage, "::after").content : "none",
      cardPosition: card ? getComputedStyle(card).position : null,
      cardOverflowY: card ? getComputedStyle(card).overflowY : null,
      columnPosition: column ? getComputedStyle(column).position : null,
      principlePosition: document.querySelector(".lesson-principle") ? getComputedStyle(document.querySelector(".lesson-principle")).position : null,
      squareCount: squares.length,
      squareWidthSpread: squares.length ? Math.round((Math.max(...squares.map((square) => square.width)) - Math.min(...squares.map((square) => square.width))) * 1000) / 1000 : null,
      squareHeightSpread: squares.length ? Math.round((Math.max(...squares.map((square) => square.height)) - Math.min(...squares.map((square) => square.height))) * 1000) / 1000 : null,
    };
  });
}

function assertNoOverlap(sample, label) {
  assert.equal(sample.squareCount, 64, `${label} : les 64 cases de la leçon doivent être présentes`);
  assert.ok(sample.board, `${label} : le plateau de la leçon doit être mesurable`);
  assert.ok(Math.abs(sample.board.width - sample.board.height) <= 1,
    `${label} : le plateau doit rester carré (${sample.board.width}×${sample.board.height})`);
  assert.ok(sample.squareWidthSpread <= 0.5, `${label} : les 64 largeurs de case doivent rester identiques (écart ${sample.squareWidthSpread} px)`);
  assert.ok(sample.squareHeightSpread <= 0.5, `${label} : les 64 hauteurs de case doivent rester identiques (écart ${sample.squareHeightSpread} px)`);
  assert.equal(sample.stageAfterContent, "none",
    `${label} : aucun pseudo-élément ne doit peindre le rappel sur le plateau (::after = ${sample.stageAfterContent})`);
  assert.ok(sample.hintVisible, `${label} : le rappel « Réponds d’abord à la question » doit être visible`);
  assert.ok(sample.hint && sample.board && sample.hint.top >= sample.board.bottom - 0.5,
    `${label} : le rappel doit être sous le plateau (rappel top ${sample.hint && sample.hint.top}, plateau bottom ${sample.board && sample.board.bottom})`);
  for (const control of CONTROLS) {
    const area = intersectionArea(sample.board, sample[control]);
    assert.equal(area, 0,
      `${label} : le plateau et « ${control} » ne doivent jamais se recouvrir (intersection ${area} px²)`);
  }
  for (const control of CONTROLS) {
    const box = sample[control];
    assert.ok(box, `${label} : le bloc « ${control} » doit être mesurable`);
    assert.ok(box.bottom <= sample.column.bottom + 0.5,
      `${label} : « ${control} » doit rester dans la colonne gauche (bottom ${box.bottom}, colonne bottom ${sample.column.bottom})`);
    assert.ok(box.top >= sample.column.top - 0.5,
      `${label} : « ${control} » doit rester dans la colonne gauche (top ${box.top}, colonne top ${sample.column.top})`);
  }
  assert.ok(sample.actions.bottom <= sample.column.bottom + 0.5,
    `${label} : la barre d'actions doit être entièrement contenue dans la colonne gauche`);
  assert.ok(sample.scrollWidth <= sample.viewport.width + 1,
    `${label} : pas de débordement horizontal (${sample.scrollWidth} px pour ${sample.viewport.width} px)`);
  const visiblePanelTop = Math.max(0, sample.card.top);
  assert.ok(sample.question.top >= visiblePanelTop - 0.5,
    `${label} : la question du quiz ne doit pas être coupée par le bord visible du panneau (question top ${sample.question.top}, panneau visible top ${visiblePanelTop})`);
  assert.ok(sample.question.top >= -0.5,
    `${label} : la question du quiz ne doit jamais passer sous le bord supérieur de la fenêtre (question top ${sample.question.top})`);
  assert.ok(sample.question.bottom <= sample.card.bottom + 0.5,
    `${label} : la question du quiz doit rester dans le panneau droit (question bottom ${sample.question.bottom}, panneau bottom ${sample.card.bottom})`);
  assert.ok(sample.questionText.includes("périphérique"),
    `${label} : la leçon visée doit afficher la question attendue`);
  return {
    board: sample.board,
    hint: sample.hint,
    actions: sample.actions,
    intersections: Object.fromEntries(CONTROLS.map((control) => [control, intersectionArea(sample.board, sample[control])])),
  };
}

const server = targetUrl ? null : createServer();
if (server) {
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
}
const baseUrl = targetUrl || `http://127.0.0.1:${server.address().port}/book-lessons.html?lesson=${LESSON_ID}`;
const browser = await chromium.launch({ headless: true });
const report = { url: baseUrl, viewports: [], scrolled: null, consoleErrors: [] };

try {
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on("pageerror", (error) => report.consoleErrors.push({ text: error.message, url: "pageerror" }));
  page.on("console", (message) => { if (message.type() === "error") report.consoleErrors.push({ text: message.text(), url: message.location().url || "" }); });
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => document.querySelectorAll("#lesson-board .sq").length === 64, { timeout: 30000 });
  await page.waitForFunction(() => {
    const question = document.querySelector("#lesson-question");
    return Boolean(question && question.textContent.includes("périphérique"));
  }, { timeout: 30000 });
  await page.waitForTimeout(400);

  const landing = await measure(page);
  assert.ok(landing.workspace && landing.workspace.top < landing.viewport.height && landing.workspace.bottom > 0,
    `l'ouverture directe d'une leçon doit amener l'atelier dans la fenêtre (workspace top ${landing.workspace && landing.workspace.top}, hauteur ${landing.viewport.height})`);
  assert.ok(landing.question.top >= -0.5,
    `à l'ouverture, la question du quiz ne doit pas être coupée par le bord supérieur de la fenêtre (question top ${landing.question && landing.question.top})`);

  for (const viewport of VIEWPORTS) {
    await page.setViewportSize(viewport);
    await page.waitForTimeout(350);
    await page.evaluate(() => {
      const workspace = document.querySelector(".lesson-workspace");
      if (!workspace) return;
      const top = window.scrollY + workspace.getBoundingClientRect().top - 8;
      window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
    });
    await page.waitForTimeout(350);
    const sample = await measure(page);
    const summary = assertNoOverlap(sample, `${viewport.width}×${viewport.height}`);
    const isDesktop = viewport.width >= 861;
    if (isDesktop) {
      assert.equal(sample.principlePosition, "sticky", `${viewport.width}×${viewport.height} : le bloc question + choix doit rester collant`);
      assert.equal(sample.columnPosition, "sticky", `${viewport.width}×${viewport.height} : la colonne gauche doit rester collante`);
      assert.ok(sample.actions.bottom <= viewport.height,
        `${viewport.width}×${viewport.height} : la barre d'actions doit être entièrement visible (bottom ${sample.actions.bottom}, hauteur ${viewport.height})`);
      assert.ok(sample.column.bottom <= viewport.height,
        `${viewport.width}×${viewport.height} : la colonne gauche doit tenir dans la fenêtre (bottom ${sample.column.bottom}, hauteur ${viewport.height})`);
    }
    report.viewports.push({ viewport, board: sample.board, hint: sample.hint, actions: sample.actions, summary, cardPosition: sample.cardPosition, columnPosition: sample.columnPosition });
    console.log("[no-overlap] " + JSON.stringify({
      viewport: `${viewport.width}×${viewport.height}`,
      board: sample.board ? `${sample.board.width}×${sample.board.height}` : null,
      hintTop: sample.hint ? sample.hint.top : null,
      actionsBottom: sample.actions ? sample.actions.bottom : null,
      actionsVisible: sample.actions ? sample.actions.bottom <= viewport.height : null,
      questionTop: sample.question ? sample.question.top : null,
      cardTop: sample.card ? sample.card.top : null,
      intersections: summary.intersections,
    }));
  }

  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(350);
  await page.evaluate(() => {
    const workspace = document.querySelector(".lesson-workspace");
    window.scrollTo({ top: workspace.getBoundingClientRect().bottom + window.scrollY - window.innerHeight, behavior: "instant" });
  });
  await page.waitForTimeout(400);
  const scrolled = await measure(page);
  assert.ok(scrolled.question.top >= -0.5,
    `en bas de page, la question du quiz ne doit pas être coupée par le bord supérieur de la fenêtre (question top ${scrolled.question.top})`);
  assert.ok(scrolled.question.bottom <= 900 + 0.5,
    `en bas de page, la question du quiz doit rester visible (question bottom ${scrolled.question.bottom})`);
  assert.ok(scrolled.question.top >= Math.max(0, scrolled.card.top) - 0.5,
    `en bas de page, la question du quiz ne doit pas être coupée par le bord visible du panneau (question top ${scrolled.question.top}, panneau visible top ${Math.max(0, scrolled.card.top)})`);
  for (const control of CONTROLS) {
    const area = intersectionArea(scrolled.board, scrolled[control]);
    assert.equal(area, 0, `après défilement, le plateau et « ${control} » ne doivent pas se recouvrir (${area} px²)`);
  }
  report.scrolled = {
    cardTop: scrolled.card.top, questionTop: scrolled.question.top,
    board: scrolled.board, actionsBottom: scrolled.actions.bottom,
    intersections: Object.fromEntries(CONTROLS.map((control) => [control, intersectionArea(scrolled.board, scrolled[control])])),
  };
  console.log("[no-overlap-scrolled] " + JSON.stringify(report.scrolled));

  const knownExternalErrors = /vendor\/stockfish\.wasm|\/supachess-web\//;
  const unexpectedErrors = report.consoleErrors.filter((error) => !knownExternalErrors.test(error.url));
  assert.deepEqual(unexpectedErrors.map((error) => `${error.url} :: ${error.text}`), [],
    `la page ne doit produire aucune erreur console inattendue (${unexpectedErrors.map((error) => `${error.url || "url-inconnue"} :: ${error.text}`).join(" | ")})`);

  console.log(JSON.stringify({ url: report.url, viewports: report.viewports, scrolled: report.scrolled, consoleErrors: report.consoleErrors }, null, 2));
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
}
