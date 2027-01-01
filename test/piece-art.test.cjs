"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("les pièces vectorielles ont un format commun et les cavaliers ont un œil", () => {
  for (const set of ["", "tournament"]) for (const color of ["w", "b"]) for (const kind of "PNBRQK") {
    const file = path.join(__dirname, "..", "assets", "pieces", set, color + kind + ".svg");
    const svg = fs.readFileSync(file, "utf8");
    assert.match(svg, /viewBox="0 0 100 100"/);
    assert.match(svg, /<\/svg>/);
    if (kind === "N") {
      assert.match(svg, /<ellipse cx="39" cy="34" rx="3\.1" ry="2\.6"/);
      assert.match(svg, /<circle cx="24" cy="47" r="2"/);
    }
  }
});
