"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { renderPiece } = require("../scripts/generate-piece-sets.cjs");
const { preview } = require("../scripts/generate-piece-preview.cjs");
const designs = require("../scripts/piece-designs.cjs");

test("les huit jeux correspondent aux dessins et chaque cavalier a un œil", () => {
  const knights = new Set();
  const css = fs.readFileSync(path.join(__dirname, "..", "css", "piece-sets.css"), "utf8");
  for (const set of Object.keys(designs)) for (const color of ["w", "b"]) for (const kind of "PNBRQK") {
    const folder = set === "classic" ? "" : set;
    const svg = fs.readFileSync(path.join(__dirname, "..", "assets", "pieces", folder, color + kind + ".svg"), "utf8");
    assert.equal(svg, renderPiece(set, color, kind));
    const url = `../assets/pieces/${folder ? folder + "/" : ""}${color}${kind}.svg?v=3`;
    assert.ok(css.includes(`:root[data-piece-theme=${set}] .board [data-figure=${(color + kind).toLowerCase()}] { --figure: url(${url}); }`));
    assert.match(svg, /viewBox="0 0 100 100"/);
    if (kind === "N") {
      assert.match(svg, /data-part="eye"/);
      assert.match(svg, /data-part="nostril"/);
      if (color === "w") knights.add(svg);
    }
  }
  assert.equal(knights.size, 8);
});

test("la galerie de comparaison est à jour", () => {
  const file = path.join(__dirname, "..", "assets", "pieces", "preview.svg");
  assert.equal(fs.readFileSync(file, "utf8"), preview());
});
