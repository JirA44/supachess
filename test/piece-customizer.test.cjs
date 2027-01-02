"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { normalize, pieces, themes } = require("../js/piece-customizer.js");
const root = path.join(__dirname, "..");

test("customization accepts only known piece types and sets", () => {
  assert.deepEqual(normalize({ p: "site-sky", n: "carved", k: "unknown", x: "classic" }), { p: "site-sky", n: "carved" });
  assert.deepEqual(normalize(null), {});
});

test("each selectable piece has both colors and original site sets have distinct silhouettes", () => {
  for (const [theme] of themes) for (const [piece] of pieces) for (const side of ["w", "b"]) {
    const file = path.join(root, "assets/pieces", theme === "classic" ? "" : theme, side + piece.toUpperCase() + ".svg");
    const svg = fs.readFileSync(file, "utf8");
    assert.match(svg, /viewBox="0 0 100 100"/);
    if (piece === "n" && theme.startsWith("site-")) assert.match(svg, /fill="[^"]+" stroke="none"/);
  }
  for (const [piece] of pieces) {
    const silhouettes = ["site-white", "site-sky", "site-night"].map(theme =>
      fs.readFileSync(path.join(root, "assets/pieces", theme, "w" + piece.toUpperCase() + ".svg"), "utf8").match(/<path d="([^"]+)"/)[1]);
    assert.equal(new Set(silhouettes).size, 3, piece);
  }
});
