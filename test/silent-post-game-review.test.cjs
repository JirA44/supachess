const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");
const INDEX = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
const STYLE = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8");
const APP = fs.readFileSync(path.join(ROOT, "js", "app.js"), "utf8");
const SRC = fs.readFileSync(path.join(ROOT, "js", "silent-post-game-review.js"), "utf8");

function makeEl(id, tag = "div") {
  const classes = new Set();
  const attrs = new Map();
  const children = [];
  const el = {
    id,
    tagName: tag.toUpperCase(),
    textContent: "",
    hidden: true,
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
    appendChild: (c) => { children.push(c); return c; },
    replaceChildren: (...nodes) => { children.length = 0; children.push(...nodes); },
    addEventListener: () => {},
    click: () => {},
    _children: children,
  };
  return el;
}

test("HTML expose #supa-deep-coach-output et charge silent-post-game-review.js", () => {
  assert.match(INDEX, /id="supa-deep-coach-output"/);
  assert.match(INDEX, /silent-post-game-review\.js\?v=silent-postgame-20261217-v1/);
  const panel = INDEX.indexOf('id="move-grade-panel"');
  const out = INDEX.indexOf('id="supa-deep-coach-output"');
  assert.ok(panel > -1 && out > panel, "le bilan silencieux doit être dans le panneau Analyse");
});

test("CSS bilan silencieux sans gris plat", () => {
  assert.match(STYLE, /\.supa-silent-postgame\s*\{/);
  assert.match(STYLE, /linear-gradient\(155deg,\s*#020617/);
  assert.match(STYLE, /\.supa-silent-postgame-item\.grade-blunder/);
  assert.doesNotMatch(STYLE.match(/\.supa-silent-postgame[\s\S]{0,800}/)[0], /#(?:[89a-fA-F][0-9a-fA-F]{2}|[0-9a-fA-F]{2}(?:[89a-fA-F][0-9a-fA-F]|[0-9a-fA-F][89a-fA-F]))\b/);
});

test("app.js reset recorder + gate coach live en OFF", () => {
  assert.match(APP, /SupaSilentPostGame\?\.resetForNewGame/);
  assert.match(APP, /SupaSilentPostGame\?\.lockChoiceFromLiveAnalysis/);
  assert.match(APP, /deltaCp > thresholdCp\(\) && isLiveMoveAnalysisUiVisible\(\)/);
});

test("SilentPostGameRecorder : top 3 + reveal seulement en OFF", () => {
  const output = makeEl("supa-deep-coach-output", "section");
  const gradePanel = makeEl("move-grade-panel");
  const docs = {
    "supa-deep-coach-output": output,
    "move-grade-panel": gradePanel,
    "sc-tab-analysis-btn": makeEl("sc-tab-analysis-btn", "button"),
  };
  const listeners = {};
  const sandbox = {
    console,
    setTimeout,
    Promise,
    window: {
      SupaLiveAnalysis: { isEnabled: false },
      state: {
        moveGradeHistory: [
          { ply: 2, color: "b", category: "best", lossCp: 0 },
          { ply: 5, color: "w", category: "blunder", lossCp: 320 },
          { ply: 8, color: "b", category: "inaccuracy", lossCp: 45 },
          { ply: 11, color: "w", category: "error", lossCp: 110 },
          { ply: 14, color: "b", category: "brilliant", lossCp: 5 },
          { ply: 16, color: "w", category: "ok", lossCp: 22 },
        ],
        chess: {
          history: () => ([
            { san: "e4" }, { san: "e5" }, { san: "Nf3" }, { san: "Nc6" }, { san: "Bb5" },
            { san: "a6" }, { san: "Ba4" }, { san: "Nf6" }, { san: "O-O" }, { san: "Be7" },
            { san: "Re1" }, { san: "b5" }, { san: "Bb3" }, { san: "d6" }, { san: "c3" },
            { san: "O-O" },
          ].map((m) => m)),
        },
      },
      prepareCurrentGameReplay: () => true,
      replayGoto: async () => {},
      dispatchEvent: () => true,
      addEventListener: (type, fn) => { (listeners[type] = listeners[type] || []).push(fn); },
      SupaChessUpgrade: {},
    },
    document: {
      getElementById: (id) => docs[id] || null,
      createElement: (tag) => makeEl("", tag),
      body: makeEl("body"),
    },
    CustomEvent: class CustomEvent {
      constructor(type, init) { this.type = type; this.detail = init && init.detail; }
    },
  };
  sandbox.window.window = sandbox.window;
  sandbox.window.document = sandbox.document;
  vm.runInNewContext(SRC, sandbox);

  const rec = sandbox.window.SupaSilentPostGame;
  assert.ok(rec);
  rec.lockChoiceFromLiveAnalysis();
  assert.equal(rec.isSilentMode(), true);

  const top = rec.collectTurningPoints(3);
  assert.equal(top.length, 3);
  assert.equal(top[0].category, "blunder");
  assert.equal(top[0].ply, 5);
  assert.deepEqual(Array.from(top, (m) => m.category), ["blunder", "error", "brilliant"]);

  const revealed = rec.reveal({ message: "fin test" });
  assert.equal(revealed.length, 3);
  assert.equal(output.hidden, false);
  assert.ok(output.classList.contains("is-revealed"));

  rec.resetForNewGame();
  sandbox.window.SupaLiveAnalysis.isEnabled = true;
  assert.equal(rec.isSilentMode(), false);
  assert.equal(rec.reveal(), null);
  assert.equal(output.hidden, true);
});
