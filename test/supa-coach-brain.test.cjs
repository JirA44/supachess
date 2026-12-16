"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
require("../js/supaCoachBrain.js");

test("SupaCoachBrain exposes a deterministic local analysis API", () => {
  const result = global.SupaCoachBrain.analyze(new Chess().fen());
  assert.equal(result.color, "w");
  assert.ok(Array.isArray(result.findings));
  assert.equal(typeof result.summary, "string");
});

test("detects a bishop restricted by its own same-colour pawns", () => {
  const fen = "4k3/8/8/8/8/4P3/1P1P1P2/2B1K3 w - - 0 15";
  const result = global.SupaCoachBrain.analyze(fen, { color: "w" });
  assert.ok(result.findings.some(item => item.id === "bad-bishop" && item.square === "c1"));
});

test("detects open files for undeveloped home-rank rooks and a king still in the centre", () => {
  const fen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 12";
  const result = global.SupaCoachBrain.analyze(fen, { color: "w", fullmoveNumber: 12 });
  assert.ok(result.findings.some(item => item.id === "rook-open-file" && item.square === "a1"));
  assert.ok(result.findings.some(item => item.id === "king-in-center" && item.square === "e1"));
});

test("does not flag a central king before the configured move threshold", () => {
  const fen = "r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 8";
  const result = global.SupaCoachBrain.analyze(fen, { color: "w", fullmoveNumber: 8 });
  assert.ok(!result.findings.some(item => item.id === "king-in-center"));
});
