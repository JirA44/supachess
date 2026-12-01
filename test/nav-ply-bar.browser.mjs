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
const report = { url: baseUrl, steps: [], consoleErrors: [] };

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

  const etat = () => page.evaluate(() => {
    const zone = document.getElementById("nav-ply-bar");
    const boutons = ["btn-nav-start", "btn-nav-prev", "btn-nav-next", "btn-nav-end"].map((id) => {
      const element = document.getElementById(id);
      if (!element) return { id, present: false };
      const box = element.getBoundingClientRect();
      return { id, present: true, visible: box.width > 0 && box.height > 0, disabled: element.disabled };
    });
    const aide = document.querySelector("[data-nav-help]");
    return {
      barrePresente: Boolean(zone),
      barreVisible: zone ? zone.getBoundingClientRect().height > 0 : false,
      boutons,
      aide: aide ? aide.textContent : "",
      api: typeof window.SupaNav === "object" && window.SupaNav !== null,
      position: zone ? zone.querySelector("[data-nav-ply]")?.textContent : null,
      enRelecture: typeof reviewState !== "undefined" && Boolean(reviewState.returnState),
    };
  });

  const initial = await etat();
  report.steps.push({ etape: "initial", ...initial });

  assert.ok(initial.barrePresente, "la barre de navigation doit exister");
  assert.ok(initial.barreVisible, "la barre de navigation doit etre visible");
  assert.equal(initial.boutons.length, 4);
  for (const bouton of initial.boutons) {
    assert.ok(bouton.present, `${bouton.id} doit exister`);
    assert.ok(bouton.visible, `${bouton.id} doit etre visible`);
  }
  assert.ok(initial.api, "window.SupaNav doit etre publie");
  assert.equal(initial.position, "—", "sans demi-coup, la position doit rester vide");
  assert.ok(initial.boutons.every((bouton) => bouton.disabled), "sans demi-coup, tous les boutons doivent etre desactives");
  assert.match(initial.aide, /Rejouer cette partie/, "hors relecture, l'aide doit indiquer comment lancer la relecture");

  const plateau = await page.evaluate(() => {
    const box = document.getElementById("board").getBoundingClientRect();
    const cases = [...document.querySelectorAll("#board .sq")].map((element) => element.getBoundingClientRect());
    const largeur = cases.map((element) => Math.round(element.width * 100) / 100);
    const hauteur = cases.map((element) => Math.round(element.height * 100) / 100);
    const pieces = [...document.querySelectorAll("#board .sq .piece")].map((piece) => {
      const boxCase = piece.closest(".sq").getBoundingClientRect();
      return Math.round((piece.getBoundingClientRect().width / boxCase.width) * 1000) / 10;
    });
    return {
      largeur: Math.round(box.width),
      hauteur: Math.round(box.height),
      casesUniformes: new Set(largeur).size === 1 && new Set(hauteur).size === 1,
      nbCases: cases.length,
      nbPieces: pieces.length,
      piecePct: pieces.length ? pieces[0] : 0,
      scrollWidth: document.documentElement.scrollWidth,
      viewport: window.innerWidth,
    };
  });
  report.steps.push({ etape: "plateau", ...plateau });

  assert.equal(plateau.nbCases, 64, "les 64 cases doivent etre presentes");
  assert.ok(plateau.casesUniformes, "les cases doivent etre de taille identique");
  assert.ok(Math.abs(plateau.largeur - plateau.hauteur) <= 2, `le plateau doit rester carre (${plateau.largeur}x${plateau.hauteur})`);
  assert.ok(plateau.largeur >= 600, `le plateau doit etre agrandi (${plateau.largeur} px)`);
  assert.ok(plateau.piecePct >= 68 && plateau.piecePct <= 80, `les pieces doivent occuper environ 74 % de la case (${plateau.piecePct} %)`);
  assert.ok(plateau.scrollWidth <= plateau.viewport + 1, "pas de debordement horizontal");

  // Parcours reel : jouer un coup avec la souris, puis naviguer.
  await page.click("[data-square='e2']");
  await page.click("[data-square='e4']");
  await page.waitForFunction(() => document.querySelectorAll("#move-history .mv").length >= 1, { timeout: 20000 });
  await page.waitForTimeout(400);

  const apresCoup = await etat();
  report.steps.push({ etape: "apres coup", ...apresCoup });
  assert.equal(apresCoup.position, "1 / 1", "la position doit suivre le demi-coup joue");
  assert.equal(apresCoup.boutons.find((bouton) => bouton.id === "btn-nav-prev").disabled, false, "Precédent doit être actif");
  assert.equal(apresCoup.boutons.find((bouton) => bouton.id === "btn-nav-next").disabled, true, "Suivant doit rester inactif hors relecture");

  await page.click("#btn-nav-prev");
  await page.waitForTimeout(900);
  const apresPrecedent = await etat();
  report.steps.push({ etape: "apres precedent", ...apresPrecedent });
  assert.equal(apresPrecedent.enRelecture, true, "revenir en arriere doit ouvrir la relecture");
  assert.equal(apresPrecedent.position, "0 / 1", "Precédent doit revenir au demi-coup 0");
  assert.equal(apresPrecedent.boutons.find((bouton) => bouton.id === "btn-nav-prev").disabled, true, "Precédent doit etre inactif au debut");
  assert.equal(apresPrecedent.boutons.find((bouton) => bouton.id === "btn-nav-next").disabled, false, "Suivant doit redevenir actif");

  await page.click("#btn-nav-next");
  await page.waitForTimeout(900);
  const apresSuivant = await etat();
  report.steps.push({ etape: "apres suivant", ...apresSuivant });
  assert.equal(apresSuivant.position, "1 / 1", "Suivant doit revenir au demi-coup joue");

  await page.keyboard.press("Home");
  await page.waitForTimeout(800);
  const apresHome = await etat();
  report.steps.push({ etape: "apres Home", ...apresHome });
  assert.equal(apresHome.position, "0 / 1", "la touche Debut doit revenir au debut");

  await page.keyboard.press("End");
  await page.waitForTimeout(800);
  const apresEnd = await etat();
  report.steps.push({ etape: "apres End", ...apresEnd });
  assert.equal(apresEnd.position, "1 / 1", "la touche Fin doit aller a la position finale");

  await page.keyboard.press("f");
  await page.waitForTimeout(200);
  const retourne = await page.getAttribute("#btn-flip-board", "aria-pressed");
  assert.equal(retourne, "true", "la touche F doit retourner l'échiquier");

  console.log(JSON.stringify(report, null, 2));
  // Les services de compte sont volontairement coupes par le stub de test :
  // seule cette erreur d'environnement est toleree.
  const erreursBloquantes = report.consoleErrors.filter((message) => !/profile initialization failed/i.test(message));
  assert.deepEqual(erreursBloquantes, [], "aucune erreur JavaScript bloquante ne doit etre levee");
  assert.equal(
    report.consoleErrors.filter((message) => /keyboard-nav/i.test(message)).length,
    0,
    "le module de navigation ne doit produire aucune erreur",
  );
} finally {
  await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
}
