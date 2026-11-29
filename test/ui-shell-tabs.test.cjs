const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function readFile(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

const INDEX = readFile("index.html");
const THEME = readFile(path.join("css", "chesscom-pro-theme.css"));
const SHELL = readFile(path.join("js", "ui-shell.js"));
const APP = readFile(path.join("js", "app.js"));
const VIP_MANAGER = readFile(path.join("js", "vip-manager.js"));
const VIP_CHECKOUT = readFile(path.join("js", "vip-checkout.js"));
const SUPACORE = readFile(path.join("js", "supacore-sdk.js"));

test("le thème pro est chargé après la feuille de base", () => {
  const base = INDEX.indexOf("css/style.css");
  const theme = INDEX.indexOf("css/chesscom-pro-theme.css");
  assert.ok(base > -1, "la feuille de base doit rester chargée");
  assert.ok(theme > base, "le thème pro doit être chargé après la feuille de base");
  assert.match(INDEX, /<body class="[^"]*supachess-pro-layout/);
});

test("le thème pro fixe les variables ardoise et émeraude", () => {
  ["--bg-app: #161512", "--bg-panel: #21201d", "--bg-card: #2a2926", "--border-subtle: #383632",
    "--text-main: #f3f3f2", "--text-muted: #9e9c98", "--accent-green: #81b64c",
    "--accent-green-hover: #95cc5c", "--accent-gold: #f59e0b", "--danger-red: #e04f4f"]
    .forEach((token) => assert.ok(THEME.includes(token), "variable manquante : " + token));
});

test("le thème pro impose la disposition échiquier + barre d'évaluation + sidebar", () => {
  assert.match(THEME, /\.sc-workspace\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s+410px/);
  assert.match(THEME, /\.sc-board-wrapper\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\)\s*;/);
  assert.match(THEME, /\.sc-board-frame\s*\{[^}]*grid-template-columns:[^}]*var\(--sc-board-rail\)[^}]*minmax\(0,\s*1fr\)[^}]*auto/);
  assert.match(THEME, /\.sc-topbar\s*\{[^}]*height:\s*52px/);
  assert.match(THEME, /@media\s*\(max-width:\s*960px\)/);
  assert.match(THEME, /body\.supachess-pro-layout\s*\{[^}]*height:\s*100vh[^}]*overflow:\s*hidden/);
});

test("la page expose une tablist ARIA complète", () => {
  assert.match(INDEX, /role="tablist"/);
  ["play", "routine", "analysis", "settings"].forEach((id) => {
    assert.match(INDEX, new RegExp("data-sc-tab=\"" + id + "\""));
    assert.match(INDEX, new RegExp("id=\"sc-panel-" + id + "\""));
    assert.match(INDEX, new RegExp("aria-controls=\"sc-panel-" + id + "\""));
    assert.match(INDEX, new RegExp("aria-labelledby=\"sc-tab-" + id + "-btn\""));
  });
  assert.match(INDEX, /id="sc-panel-play"[^>]*role="tabpanel"/);
  ["routine", "analysis", "settings"].forEach((id) => {
    assert.match(INDEX, new RegExp("id=\"sc-panel-" + id + "\"[^>]*hidden"));
  });
  assert.match(INDEX, /role="tab"[^>]*aria-selected="true"/);
});

test("le shell active un onglet à la fois et gère le clavier", () => {
  assert.match(SHELL, /setAttribute\("aria-selected"/);
  assert.match(SHELL, /setAttribute\("tabindex"/);
  assert.match(SHELL, /panel\.hidden = !active/);
  ["ArrowRight", "ArrowLeft", "Home", "End"].forEach((key) => {
    assert.ok(SHELL.includes(key), "touche clavier gérée manquante : " + key);
  });
  assert.match(SHELL, /closest\("#btn-daily-routine"\)/);
  assert.match(SHELL, /supachess:engine-ready/);
});

test("l'indicateur de progression moteur est exposé en progressbar", () => {
  assert.match(INDEX, /id="engine-progress"[^>]*role="progressbar"/);
  assert.match(INDEX, /aria-valuemin="0"/);
  assert.match(INDEX, /aria-valuemax="100"/);
  assert.match(INDEX, /aria-valuenow="\d+"/);
});

test("l'échiquier est rendu avant l'initialisation du moteur", () => {
  const tail = APP.slice(APP.lastIndexOf("renderBoard();"));
  assert.match(tail, /^renderBoard\(\);\s*\ninit\(\);/);
  assert.match(INDEX, /id="status-line"[^>]*>Échiquier prêt/);
});

test("le checkout VIP 5 ans passe par SupaCore et annonce l'indisponibilité", () => {
  assert.match(INDEX, /id="btn-vip-5years"/);
  assert.match(INDEX, /Pass VIP 5 Ans/);
  assert.match(VIP_CHECKOUT, /window\.SupaCore\.checkout\(PLAN, "stripe"\)/);
  assert.match(VIP_CHECKOUT, /const PLAN = "vip_5years"/);
  assert.match(VIP_CHECKOUT, /Paiement bientôt disponible/);
  assert.match(SUPACORE, /return "supachess";/);
  assert.match(VIP_MANAGER, /"Paiement bientôt disponible/);
});

test("les réglages psychédéliques et tablebase restent dans l'onglet réglages", () => {
  const settingsStart = INDEX.indexOf('id="sc-panel-settings"');
  const analysisStart = INDEX.indexOf('id="sc-panel-analysis"');
  assert.ok(settingsStart > -1 && analysisStart > -1);
  const analysisBlock = INDEX.slice(analysisStart, settingsStart);
  assert.doesNotMatch(analysisBlock, /id="appearance-panel"/);
  assert.match(INDEX.slice(settingsStart), /id="appearance-panel"/);
  assert.match(INDEX.slice(settingsStart), /id="analysis-preferences"/);
});
