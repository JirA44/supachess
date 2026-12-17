const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const INDEX = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const STYLE = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8");
const APP = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
const LOCK = fs.readFileSync(path.join(ROOT, "js", "live-analysis-lock.js"), "utf8");

function makeEl(id, tag = "div") {
  const classes = new Set();
  const attrs = new Map();
  const el = {
    id,
    tagName: tag.toUpperCase(),
    textContent: "",
    disabled: false,
    hidden: false,
    dataset: {},
    classList: {
      add: (n) => classes.add(n),
      remove: (n) => classes.delete(n),
      contains: (n) => classes.has(n),
      toggle: (n, force) => {
        const next = force === undefined ? !classes.has(n) : Boolean(force);
        if (next) classes.add(n); else classes.delete(n);
        return next;
      },
    },
    setAttribute: (k, v) => attrs.set(k, String(v)),
    getAttribute: (k) => (attrs.has(k) ? attrs.get(k) : null),
    removeAttribute: (k) => attrs.delete(k),
    addEventListener: (type, fn) => { el._listeners = el._listeners || {}; (el._listeners[type] = el._listeners[type] || []).push(fn); },
    click: () => { (el._listeners?.click || []).forEach((fn) => fn()); },
    replaceChildren: () => {},
  };
  return el;
}

test("HTML expose le réglage d’analyse live sous Aides visuelles", () => {
  assert.match(INDEX, /id="supa-live-analysis-box"/);
  assert.match(INDEX, /id="btn-toggle-live-analysis"/);
  assert.match(INDEX, /id="live-analysis-status-text"/);
  assert.match(INDEX, /live-analysis-lock\.js\?v=live-analysis-lock-20261217-v1/);
  const aides = INDEX.indexOf("Aides visuelles");
  const box = INDEX.indexOf('id="supa-live-analysis-box"');
  assert.ok(aides > -1 && box > aides, "le bouton doit être sous Aides visuelles");
});

test("CSS verrouille le bouton sans gris plat", () => {
  assert.match(STYLE, /\.supa-live-analysis-setting\s*\{/);
  assert.match(STYLE, /#btn-toggle-live-analysis\.is-locked/);
  assert.match(STYLE, /linear-gradient\(145deg,\s*#04081a/);
  assert.match(STYLE, /#move-grade-panel\.live-analysis-deferred/);
});

test("app.js branche le verrou et l’UI live", () => {
  assert.match(APP, /function isLiveMoveAnalysisUiVisible/);
  assert.match(APP, /function syncLiveAnalysisLockFromGame/);
  assert.match(APP, /SupaLiveAnalysis\?\.unlockForNewGame/);
  assert.match(APP, /isLiveMoveAnalysisUiVisible\(\)/);
});

test("contrôleur : bascule libre à ply 0, verrouillage à ply ≥ 1, silence OFF", () => {
  const btn = makeEl("btn-toggle-live-analysis", "button");
  const status = makeEl("live-analysis-status-text", "p");
  const box = makeEl("supa-live-analysis-box");
  const gradePanel = makeEl("move-grade-panel");
  const feedback = makeEl("move-feedback");
  feedback.classList.add("hidden");
  const store = new Map();
  const documentElement = { dataset: {} };
  const docs = {
    "btn-toggle-live-analysis": btn,
    "live-analysis-status-text": status,
    "supa-live-analysis-box": box,
    "move-grade-panel": gradePanel,
    "move-feedback": feedback,
  };

  const sandbox = {
    window: { dispatchEvent: () => {} },
    document: {
      documentElement,
      getElementById: (id) => docs[id] || null,
    },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init?.detail; }
    },
  };
  sandbox.window.SupaChessUpgrade = {};
  sandbox.global = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(LOCK, sandbox);

  const api = sandbox.window.SupaLiveAnalysis;
  assert.ok(api, "SupaLiveAnalysis doit être exposé");
  assert.equal(api.isEnabled, true);
  assert.equal(api.isLocked, false);
  assert.equal(api.shouldAnalyzeCurrentMove(), true);
  assert.equal(api.shouldShowLiveUi(), true);

  btn.click();
  assert.equal(api.isEnabled, false);
  assert.equal(api.shouldShowLiveUi(), false);
  assert.equal(api.shouldAnalyzeCurrentMove(), false);
  assert.match(btn.textContent, /Désactivée \(OFF\)/);

  api.syncFromPly(1, { gameOver: false });
  assert.equal(api.isLocked, true);
  assert.equal(btn.disabled, true);
  assert.ok(btn.classList.contains("is-locked"));
  assert.equal(gradePanel.hidden, true);
  assert.ok(gradePanel.classList.contains("live-analysis-deferred"));

  // Pendant la partie OFF : plus de bascule
  const before = api.isEnabled;
  btn.click();
  assert.equal(api.isEnabled, before);

  // Fin de partie : panneau révélé, notes déjà calculées en silence
  api.syncFromPly(12, { gameOver: true });
  assert.equal(api.isLocked, true);
  assert.equal(gradePanel.hidden, false);
  assert.equal(api.shouldShowLiveUi({ gameOver: true }), true);

  api.unlockForNewGame();
  assert.equal(api.isLocked, false);
  assert.equal(btn.disabled, false);
  assert.match(btn.textContent, /Désactivée \(OFF\)/);
});
