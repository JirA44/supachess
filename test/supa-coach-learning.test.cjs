"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { Chess } = require("chess.js");
global.Chess = Chess;
const store = new Map();
global.localStorage = { getItem: key => store.get(key) || null, setItem: (key, value) => store.set(key, value), removeItem: key => store.delete(key) };
require("../js/supaCoachLearning.js");

test("stores player move samples locally and adapts an impulsive profile", () => {
  global.SupaCoachLearning.clear();
  const fen = new Chess().fen();
  for (let i = 0; i < 12; i++) {
    global.SupaCoachLearning.recordMove({ fenBefore: fen, fenAfter: fen, san: "e4", color: "w", from: "e2", to: "e4", forced: i % 2 === 0, thinkSeconds: 1, deltaCp: 35 });
  }
  const profile = global.SupaCoachLearning.getProfile();
  assert.equal(profile.kind, "impulsif");
  assert.ok(global.SupaCoachLearning.getHistory().length === 12);
});

test("detects an abrupt switch from repeated king-side play to queen-side play", () => {
  global.SupaCoachLearning.clear();
  const fen = new Chess().fen();
  const samples = [
    ["g1","f3"],["g2","g3"],["f1","g2"],["b1","c3"]
  ];
  let result;
  for (const [from,to] of samples) result = global.SupaCoachLearning.recordMove({ fenBefore: fen, fenAfter: fen, san: "x", color: "w", from, to, thinkSeconds: 5 });
  assert.match(result.planAlert, /aile dame/i);
});

test("mini-lesson validates SAN against the best UCI move and offers three hints", () => {
  const fen = new Chess().fen();
  const lesson = global.SupaCoachLearning.buildLesson(fen, { id: "test", square: "e4", targets: ["e4"], principle: "centre" }, "e2e4");
  assert.equal(lesson.hints.length, 3);
  assert.equal(global.SupaCoachLearning.checkAnswer(fen, "e4", "e2e4").correct, true);
  assert.equal(global.SupaCoachLearning.checkAnswer(fen, "d4", "e2e4").correct, false);
});
