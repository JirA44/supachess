const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

const themes = fs.readFileSync(path.join(__dirname, "../js/site-themes.js"), "utf8");
const css = fs.readFileSync(path.join(__dirname, "../css/site-themes.css"), "utf8");
const nogrey = fs.readFileSync(path.join(__dirname, "../css/supachess-no-grey.css"), "utf8");

test("hover/actif SITE restent assez sombres pour un texte clair", () => {
  const hoverActive = [...themes.matchAll(/--grad-btn-(?:hover|active)": "([^"]+)"/g)].map((m) => m[1]).join("\n");
  assert.doesNotMatch(hoverActive, /#facc15|#fde047|#67e8f9|#a3e635/);
});

test("onglets et aides utilisent les tokens de thème", () => {
  assert.match(css, /\[role="tab"\]/);
  assert.match(css, /var\(--texte-secondaire/);
  assert.match(nogrey, /color: var\(--texte-secondaire\) !important;/);
});

test("la barre coach n'utilise plus des libellés sous 16 px", () => {
  const topbar = require("node:fs").readFileSync(require("node:path").join(__dirname, "../css/chesscom-pro-theme.css"), "utf8");
  assert.match(topbar, /\.sc-topbar \.topbar-lessons-btn \{[\s\S]*font-size: 1rem;/);
  assert.match(css, /font-size: 16px/);
});
