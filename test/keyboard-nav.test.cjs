const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");

const ROOT = path.join(__dirname, "..");

function element(extra = {}) {
  return Object.assign({
    disabled: false,
    textContent: "",
    dataset: {},
    classList: { contains: () => false },
    addEventListener() {},
    click() {},
    closest: () => null,
    parentElement: null,
  }, extra);
}

function createNav({ ply = 0, total = 0, replay = false, live = false } = {}) {
  const handlers = [];
  const positions = [];
  const buttons = {};
  for (const id of ["btn-nav-start", "btn-nav-prev", "btn-nav-next", "btn-nav-end"]) {
    const position = element();
    positions.push(position);
    buttons[id] = element({ parentElement: { querySelector: () => position } });
  }
  const flip = element();
  const hint = element();
  const help = element();

  const replayBar = element({ classList: { contains: (name) => name === "hidden" && !replay } });
  const navBar = element({ querySelector: (selector) => (selector === "[data-nav-help]" ? help : null) });

  const document = {
    readyState: "complete",
    addEventListener(type, fn) { handlers.push({ type, fn }); },
    querySelector(selector) { return selector === "[data-nav-help]" ? help : null; },
    getElementById(id) {
      if (id === "replay-bar") return replayBar;
      if (id === "nav-ply-bar") return navBar;
      if (id === "btn-flip-board") return flip;
      if (id === "btn-hint") return hint;
      return buttons[id] || null;
    },
  };

  const calls = { goto: [], prepared: 0 };
  const state = {
    replayIdx: ply,
    chess: { history: () => new Array(live ? total : 0) },
  };
  const reviewState = {
    returnState: replay ? { state: {} } : null,
    running: false,
    fens: new Array(total + 1),
    moves: new Array(total),
  };
  const replayGoto = (target) => { calls.goto.push(target); return Promise.resolve(); };
  const prepareCurrentGameReplay = () => {
    calls.prepared += 1;
    if (!live) return false;
    reviewState.returnState = { state: {} };
    return true;
  };
  const setStatus = () => {};

  const window = {
    document,
    addEventListener() {},
    MutationObserver: undefined,
  };

  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "js/keyboard-nav.js"), "utf8"), {
    window, document, state, reviewState, replayGoto, prepareCurrentGameReplay, setStatus,
    Promise, Set, Map, Object, Array, String, Number, Boolean, Math, RegExp, JSON,
  });

  const keydown = handlers.find((entry) => entry.type === "keydown");
  return { api: window.SupaNav, keydown, buttons, positions, flip, hint, help, calls, reviewState };
}

function touche(key, target = null) {
  return {
    key, target, altKey: false, ctrlKey: false, metaKey: false, shiftKey: false,
    preventDefault() { this.defaultPrevented = true; },
  };
}

test("index.html expose la barre de navigation et charge keyboard-nav.js après review.js", () => {
  const index = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");
  assert.match(index, /id="nav-ply-bar"/);
  for (const id of ["btn-nav-start", "btn-nav-prev", "btn-nav-next", "btn-nav-end"]) {
    assert.ok(index.includes(`id="${id}"`), `le bouton ${id} doit exister dans index.html`);
  }
  assert.match(index, /js\/keyboard-nav\.js/);
  const positionNav = index.indexOf("js/keyboard-nav.js");
  const positionReview = index.indexOf("js/review.js");
  const positionGrades = index.indexOf("js/move-grade-navigation.js");
  assert.ok(positionReview > 0 && positionGrades > 0, "review.js et move-grade-navigation.js doivent etre charges");
  assert.ok(positionNav > positionReview, "keyboard-nav.js doit etre charge apres review.js");
  assert.ok(positionNav > positionGrades, "keyboard-nav.js doit etre charge apres move-grade-navigation.js");
});

test("le module publie une API de navigation complète", () => {
  const { api } = createNav();
  for (const action of ["stepBackward", "stepForward", "goToStart", "goToEnd", "flipBoard", "showHint"]) {
    assert.equal(typeof api[action], "function", `SupaNav.${action} doit être une fonction`);
  }
});

test("en relecture Début et Fin pilotent le demi-coup courant", () => {
  const { keydown, calls } = createNav({ ply: 3, total: 10, replay: true });
  const eventDebut = touche("Home");
  keydown.fn(eventDebut);
  assert.equal(eventDebut.defaultPrevented, true);
  assert.equal(calls.goto.at(-1), 0, "Home doit revenir au début");

  const eventFin = touche("End");
  keydown.fn(eventFin);
  assert.equal(calls.goto.at(-1), 10, "End doit aller à la position finale");
});

test("la navigation est bornée aux positions extrêmes de la partie", () => {
  const { calls } = createNav({ ply: 0, total: 4, replay: true });
  const { api } = createNav({ ply: 0, total: 4, replay: true });
  api.stepBackward();
  assert.equal(calls.goto.length, 0);
  const { api: apiFin, calls: callsFin } = createNav({ ply: 4, total: 4, replay: true });
  apiFin.stepForward();
  assert.equal(callsFin.goto.at(-1), 4, "on ne dépasse pas la position finale");
});

test("hors relecture, revenir en arrière ouvre la relecture de la partie en cours", () => {
  const { api, calls, reviewState } = createNav({ ply: 6, total: 6, live: true });
  api.stepBackward();
  assert.equal(calls.prepared, 1, "la relecture de la partie doit etre preparee");
  assert.equal(calls.goto.at(-1), 5, "le demi-coup precedent doit etre demande");
  assert.equal(reviewState.returnState !== null, true, "le mode relecture doit etre actif");
});

test("F retourne l'échiquier et H demande un indice", () => {
  let flips = 0;
  let hints = 0;
  const { keydown, flip, hint } = createNav();
  flip.click = () => { flips += 1; };
  hint.click = () => { hints += 1; };
  keydown.fn(touche("f"));
  keydown.fn(touche("H"));
  assert.equal(flips, 1, "F doit retourner l'échiquier");
  assert.equal(hints, 1, "H doit demander un indice");
});

test("les champs de saisie ne sont jamais interceptés", () => {
  const { keydown, calls } = createNav({ ply: 3, total: 10, replay: true });
  keydown.fn(touche("ArrowLeft", element({ tagName: "INPUT" })));
  keydown.fn(touche("ArrowRight", element({ tagName: "TEXTAREA" })));
  keydown.fn(touche("Home", element({ tagName: "DIV", isContentEditable: true })));
  assert.deepEqual(calls.goto, [], "aucun deplacement ne doit etre declenche depuis un champ editable");
});

test("en relecture les fleches restent a la barre de relecture", () => {
  const { keydown, calls } = createNav({ ply: 3, total: 10, replay: true });
  const event = touche("ArrowLeft");
  keydown.fn(event);
  assert.equal(event.defaultPrevented, undefined, "la relecture existante ne doit pas etre doublee");
  assert.deepEqual(calls.goto, []);
  const eventHaut = touche("Home");
  keydown.fn(eventHaut);
  assert.equal(eventHaut.defaultPrevented, true, "Debut reste disponible en relecture");
  assert.equal(calls.goto.at(-1), 0);
});

test("une analyse en cours bloque les raccourcis de navigation", () => {
  const { keydown, calls, reviewState } = createNav({ ply: 3, total: 10, replay: true });
  reviewState.running = true;
  const event = touche("Home");
  keydown.fn(event);
  assert.equal(event.defaultPrevented, undefined);
  assert.deepEqual(calls.goto, []);
});

test("l'aide clavier est ecrite dans la barre de navigation", () => {
  const { help } = createNav();
  assert.match(help.textContent, /←/);
  assert.match(help.textContent, /→/);
  assert.match(help.textContent, /F retourner/);
  assert.match(help.textContent, /H indice/);
});
