"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const THEME = fs.readFileSync(path.join(ROOT, "css/chesscom-pro-theme.css"), "utf8");
const STYLE = fs.readFileSync(path.join(ROOT, "css/style.css"), "utf8");
const APPEARANCE = fs.readFileSync(path.join(ROOT, "js/appearance.js"), "utf8");
const INDEX = fs.readFileSync(path.join(ROOT, "index.html"), "utf8");

test("CSS : défaut large + 4 tailles data-board-size", () => {
  assert.match(THEME, /--sc-board-max:\s*900px/);
  assert.match(THEME, /--sc-board-vh-chrome:\s*160px/);
  for (const size of ["compact", "normal", "large", "max"]) {
    assert.match(THEME, new RegExp(`:root\\[data-board-size="${size}"\\]`));
  }
  assert.match(THEME, /:root\[data-board-size="compact"\][^}]*--sc-board-max:\s*560px/s);
  assert.match(THEME, /:root\[data-board-size="normal"\][^}]*--sc-board-max:\s*700px/s);
  assert.match(THEME, /:root\[data-board-size="max"\][^}]*--sc-board-max:\s*1120px/s);
  assert.match(THEME, /\.sc-board-wrapper\s*\{[^}]*100vh\s*-\s*var\(--sc-board-vh-chrome\)/s);
  assert.match(STYLE, /\.board\s*\{[^}]*max-width:\s*var\(--sc-board-max,\s*900px\)/s);
});

test("Apparence : contrôle + défaut large + persistance boardSize", () => {
  assert.match(INDEX, /id="sel-board-size"/);
  assert.match(INDEX, /<option value="large" selected>Grande<\/option>/);
  assert.match(APPEARANCE, /boardSize:\s*"large"/);
  assert.match(APPEARANCE, /setBoardSize:/);
  assert.match(APPEARANCE, /dataset\.boardSize\s*=\s*current\.boardSize/);
  assert.match(APPEARANCE, /sanitizeBoardSize/);
});
