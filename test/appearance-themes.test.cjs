"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..");
const appearance = fs.readFileSync(path.join(root, "js/appearance.js"), "utf8");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "css/supachess-no-grey.css"), "utf8");

test("Apparences exposes independent board and whole-page theme controls", () => {
  assert.match(html, /id="board-theme-options"/);
  assert.match(html, /id="page-theme-options"/);
  assert.match(appearance, /setBoard:\s*value/);
  assert.match(appearance, /setPage:\s*value/);
  assert.match(appearance, /dataset\.boardTheme\s*=\s*current\.board/);
  assert.match(appearance, /dataset\.pageTheme\s*=\s*current\.page/);
});

test("board theme colors override the global neon board backgrounds", () => {
  for (const id of ["green","blue","wood","slate","purple","gray","sand","midnight"]) {
    assert.ok(css.includes(':root[data-board-theme="' + id + '"] .sq.light'));
    assert.ok(css.includes(':root[data-board-theme="' + id + '"] .sq.dark'));
  }
  assert.match(css, /\.sq\.light[^}]*!important/s);
  assert.match(css, /\.sq\.dark[^}]*!important/s);
});

test("page themes persist and have distinct page-wide palettes", () => {
  assert.match(appearance, /page:\s*pageThemes\.some\(x => x\.id === saved\.page\) \? saved\.page : DEFAULTS\.page/);
  assert.match(appearance, /pageThemes\.forEach/);
  for (const id of ["abyss","midnight","light"]) assert.ok(css.includes('data-page-theme="' + id + '"'));
  assert.match(appearance, /page-theme-options[^\n]*addEventListener/);
});
