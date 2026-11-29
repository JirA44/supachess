const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.join(__dirname, "..");

function readFile(name) {
  return fs.readFileSync(path.join(ROOT, name), "utf8");
}

const INDEX = readFile("index.html");
const STYLE = readFile(path.join("css", "style.css"));
const THEME = readFile(path.join("css", "chesscom-pro-theme.css"));
const BOARD = readFile(path.join("js", "board.js"));

const HISTORICAL_IDS = [
  "accuracy-badge", "analysis-multipv", "analysis-multipv-value", "analysis-preferences", "anti-blunder-alert",
  "anti-blunder-alert-detail", "anti-blunder-alert-message", "anti-blunder-alert-title", "anti-blunder-play-anyway",
  "anti-blunder-replay", "appearance-panel", "appearance-reset", "board", "board-theme-options", "btn-abandon-diagnostic",
  "btn-abandon-game", "btn-analyze-pgn", "btn-anti-blunder-shield", "btn-best-move", "btn-cancel", "btn-close-pgn",
  "btn-daily-routine", "btn-dots", "btn-evalbar-toggle", "btn-export-all", "btn-fen", "btn-flip-board", "btn-force",
  "btn-move-dots", "btn-new", "btn-pause-game", "btn-pgn", "btn-replay-best-move", "btn-replay-game", "btn-replay-next",
  "btn-replay-prev", "btn-replay-quit", "btn-replay-start", "btn-review-exercise-flip", "btn-review-exercise-next",
  "btn-review-exercise-quit", "btn-review-exercise-retry", "btn-run-review", "btn-self-play", "btn-stop-game",
  "btn-supa-vs-supa", "btn-unassisted-game", "btn-undo", "candidates-list", "candidates-panel", "clock-black",
  "clock-control-status", "clock-white", "coach-message", "coach-panel", "coach-ranking", "coach-title",
  "daily-routine-panel", "daily-routine-status", "daily-routine-streak", "daily-routine-summary", "daily-routine-title",
  "engine-arrow-legend", "engine-choice-note", "engine-dot", "engine-label", "evalbar-label", "evalbar-white",
  "games-list", "legal-move-dot-legend", "level-diagnostic-banner", "move-feedback", "move-grade-legend",
  "move-grade-legend-panel", "move-grade-panel", "move-grade-summary", "move-history", "opponent-accuracy-estimate",
  "opponent-fide-estimate", "pgn-input", "pgn-modal", "pgn-modal-title", "piece-theme-options", "psychedelic-effect",
  "psychedelic-intensity", "psychedelic-intensity-value", "psychedelic-mode-toggle", "psychedelic-palette",
  "psychedelic-speed", "psychedelic-speed-value", "registered-members-count", "replay-bar", "replay-label",
  "review-exercise-analysis", "review-exercise-analysis-content", "review-exercise-feedback", "review-exercise-heading",
  "review-exercise-panel", "review-exercise-phase", "review-exercise-prompt", "review-history-list",
  "review-history-status", "review-panel", "review-progress", "review-report", "routine-slowgame-control",
  "sel-clock-black", "sel-clock-increment", "sel-clock-white", "sel-color", "sel-elo", "sel-engine",
  "self-play-learning-guide", "sel-movetime", "sel-threshold", "stat-accuracy", "stat-accuracy-60", "stat-accuracy-75",
  "stat-accuracy-90", "stat-forced", "stat-intercepts", "stat-moves", "stat-top1", "stat-top10", "stat-top25",
  "stat-top3", "stat-top5", "stat-top50", "status-line", "supa-dot", "supa-label", "tablebase-check", "tablebase-moves",
  "tablebase-panel", "tablebase-result", "tablebase-status", "tablebase-summary", "topbar-profile-btn",
  "unique-visitors-count",
];

function matchesClass(element, selector) {
  const name = selector.replace(/^\./, "");
  return String(element.className || "").split(/\s+/).includes(name);
}

function findByClass(root, selector) {
  for (const child of root.children) {
    if (matchesClass(child, selector)) return child;
    const nested = findByClass(child, selector);
    if (nested) return nested;
  }
  return null;
}

function createElement(tagName) {
  const element = {
    tagName: String(tagName).toUpperCase(),
    children: [],
    dataset: {},
    attributes: {},
    className: "",
    style: {},
    textContent: "",
    parentElement: null,
    append(...nodes) { nodes.forEach((node) => this.appendChild(node)); },
    appendChild(node) {
      if (node && node.parentElement && typeof node.parentElement.removeChild === "function") {
        node.parentElement.removeChild(node);
      }
      this.children.push(node);
      if (node) node.parentElement = this;
      return node;
    },
    removeChild(node) {
      const index = this.children.indexOf(node);
      if (index > -1) this.children.splice(index, 1);
      if (node) node.parentElement = null;
      return node;
    },
    addEventListener() {},
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return name in this.attributes ? this.attributes[name] : null; },
    removeAttribute(name) { delete this.attributes[name]; },
    contains(node) {
      if (node === this) return true;
      return this.children.some((child) => child.contains(node));
    },
    closest(selector) {
      let node = this;
      while (node) {
        if (matchesClass(node, selector)) return node;
        node = node.parentElement;
      }
      return null;
    },
    querySelector(selector) { return findByClass(this, selector); },
  };
  element.classList = {
    owner: element,
    add(name) {
      const classes = String(element.className || "").split(/\s+/).filter(Boolean);
      if (!classes.includes(name)) classes.push(name);
      element.className = classes.join(" ");
    },
    remove(name) {
      element.className = String(element.className || "").split(/\s+/).filter((entry) => entry && entry !== name).join(" ");
    },
    contains(name) { return String(element.className || "").split(/\s+/).includes(name); },
    toggle(name, force) {
      const shouldAdd = force === undefined ? !element.classList.contains(name) : Boolean(force);
      if (shouldAdd) element.classList.add(name);
      else element.classList.remove(name);
      return shouldAdd;
    },
  };
  return element;
}

function countCoords(root) {
  let total = 0;
  for (const child of root.children) {
    if (String(child.className || "").split(/\s+/).includes("coord")) total += 1;
    total += countCoords(child);
  }
  return total;
}

function collectCoords(root, output) {
  for (const child of root.children) {
    if (String(child.className || "").split(/\s+/).includes("coord")) output.push(child);
    collectCoords(child, output);
  }
  return output;
}

function buildBoard() {
  const frame = createElement("div");
  frame.className = "sc-board-frame";
  const rankRail = createElement("div");
  rankRail.className = "sc-rank-rail";
  const area = createElement("div");
  area.className = "sc-board-area";
  const boardElement = createElement("div");
  boardElement.className = "board";
  area.appendChild(boardElement);
  const fileRail = createElement("div");
  fileRail.className = "sc-file-rail";
  frame.append(rankRail, area, fileRail);

  const context = vm.createContext({ document: { createElement } });
  vm.runInContext(BOARD + "\nglobalThis.BoardUI = BoardUI;", context);
  const board = new context.BoardUI(boardElement, () => {});
  board.render({ board: () => Array.from({ length: 8 }, () => Array(8).fill(null)) });
  return { board, boardElement, rankRail, fileRail };
}

test("les coordonnées vivent dans les rails : 8 rangs + 8 colonnes, aucune sur les cases", () => {
  const { board, boardElement, rankRail, fileRail } = buildBoard();

  assert.equal(boardElement.children.length, 64, "les 64 cases doivent rester présentes");
  assert.equal(countCoords(boardElement), 0, "aucune coordonnée ne doit être dessinée dans les cases");
  assert.equal(rankRail.children.length, 8, "le rail des rangs doit contenir 8 libellés");
  assert.equal(fileRail.children.length, 8, "le rail des colonnes doit contenir 8 libellés");
  assert.deepEqual(rankRail.children.map((label) => label.textContent), ["8", "7", "6", "5", "4", "3", "2", "1"]);
  assert.deepEqual(fileRail.children.map((label) => label.textContent), ["a", "b", "c", "d", "e", "f", "g", "h"]);
});

test("le retournement de l'échiquier inverse les repères des rails", () => {
  const { board, rankRail, fileRail } = buildBoard();
  board.setFlipped(true);
  assert.deepEqual(rankRail.children.map((label) => label.textContent), ["1", "2", "3", "4", "5", "6", "7", "8"]);
  assert.deepEqual(fileRail.children.map((label) => label.textContent), ["h", "g", "f", "e", "d", "c", "b", "a"]);
});

test("sans rails, les repères restent limités aux cases de bordure", () => {
  const context = vm.createContext({ document: { createElement } });
  vm.runInContext(BOARD + "\nglobalThis.BoardUI = BoardUI;", context);
  const boardElement = createElement("div");
  const board = new context.BoardUI(boardElement, () => {});
  board.render({ board: () => Array.from({ length: 8 }, () => Array(8).fill(null)) });
  const coords = collectCoords(boardElement, []);
  assert.equal(coords.length, 16, "seules les cases de bordure portent un repère");
  const ranks = coords.filter((label) => label.className.includes("rank"));
  const files = coords.filter((label) => label.className.includes("file"));
  assert.equal(ranks.length, 8);
  assert.equal(files.length, 8);
});

test("la grille du plateau est un carré parfait de 8×8", () => {
  assert.match(STYLE, /\.board\s*\{[^}]*aspect-ratio:\s*1\s*\/\s*1/);
  assert.match(STYLE, /\.board\s*\{[^}]*grid-template-columns:\s*repeat\(8,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(STYLE, /\.board\s*\{[^}]*grid-template-rows:\s*repeat\(8,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(STYLE, /\.board\s*\{[^}]*min-width:\s*0/);
  assert.match(STYLE, /\.board\s*\{[^}]*min-height:\s*0/);
  assert.match(STYLE, /\.sq\s*\{[^}]*width:\s*100%/);
  assert.match(STYLE, /\.sq\s*\{[^}]*height:\s*100%/);
  assert.match(STYLE, /\.sq\s*\{[^}]*min-width:\s*0/);
  assert.match(STYLE, /\.sq\s*\{[^}]*min-height:\s*0/);
  assert.match(STYLE, /\.sq\s*\{[^}]*overflow:\s*hidden/);
  assert.match(STYLE, /\.sq\s*\{[^}]*box-sizing:\s*border-box/);
  assert.match(STYLE, /\.sq \.piece\s*\{[^}]*position:\s*absolute/);
  assert.match(STYLE, /\.sq \.piece\s*\{[^}]*width:\s*82%/);
  assert.match(STYLE, /\.sq \.piece\s*\{[^}]*height:\s*82%/);
  assert.match(STYLE, /\.sq \.preview-move-bubble\s*\{[^}]*position:\s*absolute/);
  assert.match(THEME, /\.sc-board-frame\s*\{[^}]*grid-template-columns:[^}]*var\(--sc-board-rail\)[^}]*minmax\(0,\s*1fr\)[^}]*auto/);
  assert.match(THEME, /\.sc-rank-rail\s*\{[^}]*grid-template-rows:\s*repeat\(8,\s*1fr\)/);
  assert.match(THEME, /\.sc-file-rail\s*\{[^}]*grid-template-columns:\s*repeat\(8,\s*1fr\)/);
  assert.match(THEME, /\.sc-board-wrapper\s*\{[^}]*width:\s*min\(/);
  assert.match(THEME, /@media\s*\(max-width:\s*960px\)\s*\{[^}]*--sc-board-rail:\s*12px/s);
});

test("chaque bloc historique reste atteignable : panneau d'onglet, scène ou zone permanente", () => {
  const asideStart = INDEX.indexOf("<aside");
  const mainStart = INDEX.indexOf("<main");
  assert.ok(mainStart > -1 && asideStart > mainStart);
  const boardStage = INDEX.slice(mainStart, asideStart);
  const header = INDEX.slice(INDEX.indexOf("<body"), mainStart);
  const panelIds = ["play", "routine", "analysis", "settings"];
  const panels = panelIds.map((name, index) => {
    const start = INDEX.indexOf('id="sc-panel-' + name + '"');
    const end = index + 1 < panelIds.length
      ? INDEX.indexOf('id="sc-panel-' + panelIds[index + 1] + '"')
      : INDEX.indexOf("</aside>");
    assert.ok(start > -1 && end > start, "panneau manquant : " + name);
    return INDEX.slice(start, end);
  });
  const permanent = INDEX.slice(INDEX.indexOf("</aside>"));

  const missing = [];
  const orphaned = [];
  for (const id of HISTORICAL_IDS) {
    const needle = 'id="' + id + '"';
    if (!INDEX.includes(needle)) { missing.push(id); continue; }
    const reachable = header.includes(needle)
      || boardStage.includes(needle)
      || panels.some((panel) => panel.includes(needle))
      || permanent.includes(needle);
    if (!reachable) orphaned.push(id);
  }
  assert.deepEqual(missing, [], "des blocs historiques ont disparu du DOM");
  assert.deepEqual(orphaned, [], "des blocs historiques sont orphelins (ni scène, ni onglet)");
});

test("chaque panneau d'onglet est piloté par un bouton et reste non vide", () => {
  ["play", "routine", "analysis", "settings"].forEach((name) => {
    assert.match(INDEX, new RegExp('id="sc-tab-' + name + '-btn"[^>]*aria-controls="sc-panel-' + name + '"'));
    assert.match(INDEX, new RegExp('id="sc-panel-' + name + '"[^>]*aria-labelledby="sc-tab-' + name + '-btn"'));
    const start = INDEX.indexOf('id="sc-panel-' + name + '"');
    assert.ok(start > -1);
    const nextPanel = INDEX.indexOf('id="sc-panel-', start + 10);
    const end = nextPanel > -1 ? nextPanel : INDEX.indexOf("</aside>");
    const block = INDEX.slice(start, end);
    const idCount = (block.match(/id="/g) || []).length;
    assert.ok(idCount > 1, "le panneau " + name + " ne contient aucun bloc fonctionnel");
  });
});

test("la liste d'onglets n'existe qu'une seule fois et reste dans la tablist", () => {
  const tablistMatch = INDEX.match(/<div class="sc-tabs"[\s\S]*?<\/div>/);
  assert.ok(tablistMatch, "la tablist .sc-tabs doit exister");
  const tablist = tablistMatch[0];
  const outside = INDEX.replace(tablist, "");
  ["Routine 45m", "Analyse & PGN", "Réglages & Effets"].forEach((label) => {
    const occurrences = (INDEX.match(new RegExp(label.replace(/[&]/g, "&"), "g")) || []).length;
    assert.equal(occurrences, 1, "l'onglet " + label + " ne doit apparaître qu'une fois");
    assert.ok(!outside.includes(label), "l'onglet " + label + " est dupliqué hors de la tablist");
  });
  assert.equal((INDEX.match(/role="tablist"/g) || []).length, 1, "une seule tablist sur la page");
  assert.equal((INDEX.match(/role="tab"/g) || []).length, 4, "quatre boutons d'onglet seulement");
  assert.match(tablist, /data-sc-tab="play"/);
  assert.match(tablist, /data-sc-tab="routine"/);
  assert.match(tablist, /data-sc-tab="analysis"/);
  assert.match(tablist, /data-sc-tab="settings"/);
});

test("le plateau est monté dans un cadre à rails et la barre d'évaluation reste branchée", () => {
  assert.match(INDEX, /<div class="sc-board-frame">/);
  assert.match(INDEX, /<div class="sc-rank-rail"><\/div>/);
  assert.match(INDEX, /<div class="sc-file-rail"><\/div>/);
  assert.match(INDEX, /<div class="sc-board-area">\s*<div id="board" class="board"/);
  assert.match(INDEX, /id="evalbar-white" class="evalbar-white sc-eval-fill"/);
  assert.match(INDEX, /id="evalbar-label" class="evalbar-label sc-eval-label"/);
  assert.match(THEME, /\.sc-eval-bar\s*\{[^}]*grid-column:\s*3/);
  assert.match(THEME, /\.sc-eval-bar\s*\{[^}]*grid-row:\s*1/);
});
