"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const { buildPositions, checkAttempt } = require("../js/review-pv.js");
const source = fs.readFileSync(path.join(__dirname, "../vendor/chess.js"), "utf8");
const Chess = vm.runInNewContext(source + "\nChess");

test("replays legal UCI moves with correct notation and independent FENs", () => {
  const start = new Chess().fen();
  const positions = buildPositions(start, ["e2e4", "e7e5", "g1f3"], Chess);
  assert.equal(positions.length, 4);
  assert.deepEqual(positions.slice(1).map(p => p.label), ["1. e4", "1... e5", "2. Nf3"]);
  assert.equal(positions[0].fen, start);
  assert.equal(new Chess(positions[3].fen).get("f3").type, "n");
});

test("stops at illegal or malformed moves and respects the limit", () => {
  const start = new Chess().fen();
  assert.equal(buildPositions(start, ["e2e4", "e2e3", "e7e5"], Chess).length, 2);
  assert.equal(buildPositions(start, ["bad"], Chess).length, 1);
  assert.equal(buildPositions(start, ["e2e4", "e7e5"], Chess, 1).length, 2);
  assert.equal(buildPositions(start, null, Chess).length, 0);
});

test("uses FEN move numbers and handles promotion", () => {
  const fen = "8/P6k/8/8/8/8/7K/8 w - - 0 42";
  const positions = buildPositions(fen, ["a7a8q"], Chess);
  assert.equal(positions[1].label, "42. a8=Q");
  assert.equal(new Chess(positions[1].fen).get("a8").type, "q");
});

test("classifies legal alternatives without treating them as illegal", () => {
  const fen = new Chess().fen();
  assert.equal(checkAttempt(fen, "e2e4", "e2e4", Chess), "match");
  assert.equal(checkAttempt(fen, "d2d4", "e2e4", Chess), "different");
  assert.equal(checkAttempt(fen, "e2e5", "e2e4", Chess), "illegal");
  assert.equal(checkAttempt(fen, "e7e5", "e2e4", Chess), "illegal");
  assert.equal(checkAttempt(fen, "bad", "e2e4", Chess), "illegal");
});

test("requires an explicit promotion and distinguishes underpromotion", () => {
  const fen = "8/P6k/8/8/8/8/7K/8 w - - 0 42";
  assert.equal(checkAttempt(fen, "a7a8", "a7a8q", Chess), "illegal");
  assert.equal(checkAttempt(fen, "a7a8n", "a7a8q", Chess), "different");
  assert.equal(checkAttempt(fen, "a7a8n", "a7a8n", Chess), "match");
});
