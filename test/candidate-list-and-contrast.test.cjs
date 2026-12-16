const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadSettings(storage = {}) {
  const values = new Map(Object.entries(storage));
  const listeners = {};
  const root = { dataset: {}, documentElement: null };
  const slider = { value: "", addEventListener(type, fn) { listeners["slider:"+type] = fn; } };
  const output = { textContent: "" };
  const document = {
    body: { dataset: {} }, documentElement: root,
    getElementById(id) { return id === "board" ? {} : id === "analysis-multipv" ? slider : id === "analysis-multipv-value" ? output : null; },
    querySelectorAll() { return []; }, addEventListener(type, fn) { listeners["document:"+type] = fn; }
  };
  root.dataset = {};
  const window = { addEventListener() {}, dispatchEvent() {}, SupaChessRenderBoard() {}, SupaChessReanalyze() {} };
  const context = {
    window, document, localStorage: { getItem(k) { return values.has(k) ? values.get(k) : null; }, setItem(k,v) { values.set(k,String(v)); } },
    sessionStorage: { getItem() { return null; } }, CustomEvent: class { constructor(type,init){this.type=type;this.detail=init?.detail;} },
    JSON, Number, Math, Boolean, String, Object, Array
  };
  vm.runInNewContext(fs.readFileSync("js/analysis-settings.js","utf8"),context);
  return { window, slider, output, values };
}

test("game analysis defaults to four MultiPV lines, including migration from old one-line default", () => {
  const env = loadSettings();
  assert.equal(env.window.SupaAnalysisSettings.getMultiPv(), 4);
  const old = loadSettings({ "supachess-analysis-multipv-v1:game": "1" });
  assert.equal(old.window.SupaAnalysisSettings.getMultiPv(), 4);
});

test("explicit MultiPV preferences from two to four are retained", () => {
  const env = loadSettings({ "supachess-analysis-multipv-v1:game": "3" });
  assert.equal(env.window.SupaAnalysisSettings.getMultiPv(), 3);
});

test("candidate list distinguishes legal moves from Stockfish-ranked lines", () => {
  const app = fs.readFileSync("js/app.js","utf8");
  assert.match(app, /state\.chess\.moves\(\{ verbose: true \}\)/);
  assert.match(app, /Tous les coups légaux/);
  assert.match(app, /pas encore classé par Stockfish/);
  assert.match(app, /Δ .*pion\(s\)/);
});

test("candidate rating chip has explicit dark text and a non-white gradient background", () => {
  const css = fs.readFileSync("css/supachess-no-grey.css","utf8");
  assert.match(css, /#candidates-list \.move-grade-rating[\s\S]*?#07142f !important/);
  assert.match(css, /#dbeafe 0%, #a5f3fc 52%, #c4b5fd 100%/);
});
