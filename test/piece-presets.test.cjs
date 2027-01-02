"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { validate, parseCode, readList, cleanName, LIMIT } = require("../js/piece-presets.js");
const pieces = Object.fromEntries([..."pnbrqk"].flatMap(piece => [["w" + piece, "site-gothic"], ["b" + piece, "site-deco"]]));
const preset = name => ({ version: 1, name, pieces: { ...pieces } });

test("les compositions complètes se transfèrent sans perdre les couleurs", () => {
  const value = validate(preset("  Mon   jeu  "));
  assert.equal(value.name, "Mon jeu");
  assert.deepEqual(parseCode(JSON.stringify(value)), value);
  assert.equal(value.pieces.wq, "site-gothic");
  assert.equal(value.pieces.bq, "site-deco");
});

test("les noms et codes invalides sont refusés", () => {
  assert.equal(cleanName("a\nb"), "");
  assert.equal(cleanName("x".repeat(41)), "");
  assert.equal(parseCode("{"), null);
  assert.equal(parseCode(" ".repeat(4097)), null);
  assert.equal(validate({ ...preset("Test"), version: 2 }), null);
  assert.equal(validate({ ...preset("Test"), pieces: { ...pieces, wk: "unknown" } }), null);
  const incomplete = { ...pieces }; delete incomplete.bk;
  assert.equal(validate({ ...preset("Test"), pieces: incomplete }), null);
});

test("la liste ignore les doublons et respecte sa limite", () => {
  const list = readList([null, preset("Alpha"), preset("ALPHA"), ...Array.from({ length: 20 }, (_, i) => preset("Jeu " + i))]);
  assert.equal(list.length, LIMIT);
  assert.equal(list[0].name, "Alpha");
  assert.deepEqual(readList({}), []);
});
