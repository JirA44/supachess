const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function loadBrowserModule(path, extra = {}) {
  const values = new Map();
  const elements = new Map();
  const listeners = {};
  const select = { value: "1600", options: ["1320","1400","1500","1600","1700","1800","1900","2000","2500","3190"].map(value => ({ value })) };
  elements.set("sel-elo", select);
  const document = {
    readyState: "loading",
    addEventListener(type, fn) { listeners["document:"+type] = fn; },
    getElementById(id) { return elements.get(id) || null; },
    createElement() { return { click() {}, remove() {}, set href(v) {}, set download(v) {} }; },
    body: { appendChild() {} }
  };
  const window = {
    localStorage: {
      getItem(key) { return values.has(key) ? values.get(key) : null; },
      setItem(key, value) { values.set(key, String(value)); },
      removeItem(key) { values.delete(key); }
    },
    document,
    addEventListener(type, fn) { listeners[type] = fn; },
    dispatchEvent(event) { (listeners[event.type] || (()=>{}))(event); },
    CustomEvent: class { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
    ...extra
  };
  const context = { window, document, CustomEvent: window.CustomEvent, Blob, URL, Date, Math, Number, Array, Object, String, JSON, Promise, Map, Set, console };
  vm.runInNewContext(fs.readFileSync(path, "utf8"), context, { filename: path });
  return { window, document, elements, listeners, values, select };
}

test("adaptive Elo adjusts only in configured range and applies next-game selector", () => {
  const env = loadBrowserModule("js/adaptiveEloManager.js");
  const manager = env.window.SupaChessAdaptiveElo;
  let result;
  for (let i = 0; i < 3; i++) result = manager.recordGameOutcome({ result: "win", accuracyPct: 90, blundersCount: 0 });
  assert.equal(result.recommendedElo, 1850);
  assert.ok(Number(env.select.value) >= 1800 && Number(env.select.value) <= 1900);
  const state = manager.getState();
  assert.equal(state.history.length, 3);
  assert.equal(state.streak, 3);
  manager.state.currentElo = 3180;
  result = manager.recordGameOutcome({ result: "win", accuracyPct: 95, blundersCount: 0 });
  assert.equal(result.recommendedElo, 3190);
  manager.setAutoAdjust(false);
  const before = manager.getState().currentElo;
  manager.recordGameOutcome({ result: "loss", accuracyPct: 40, blundersCount: 4 });
  assert.equal(manager.getState().currentElo, before);
});

test("profile radar validates metrics, stores history and unlocks badges", () => {
  const env = loadBrowserModule("js/profileRadarStorage.js");
  const box = { innerHTML: "" }, badges = { innerHTML: "" };
  env.elements.set("supa-skill-radar-box", box);
  env.elements.set("supa-unlocked-badges", badges);
  env.listeners["document:DOMContentLoaded"]?.();
  const tracker = env.window.SupaChessPlayerProfile;
  for (let i = 0; i < 12; i++) tracker.updateAfterGame({ safety: 100, tactics: 100, structure: 100, initiative: 100, endgame: 100 });
  assert.equal(tracker.profile.gamesAnalyzed, 12);
  assert.ok(tracker.profile.radar.safety >= 85);
  assert.ok(tracker.profile.unlockedBadges.length >= 5);
  assert.match(box.innerHTML, /Radar/);
  assert.match(badges.innerHTML, /Bouclier/);
});

test("profile radar rejects malformed imported profile data", async () => {
  const env = loadBrowserModule("js/profileRadarStorage.js");
  const tracker = env.window.SupaChessPlayerProfile;
  await assert.rejects(() => tracker.importProfileJson({ text: async () => JSON.stringify({ gamesAnalyzed: -1 }) }), /invalide/i);
});
