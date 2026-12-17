"use strict";

const { test, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const { Chess } = require("chess.js");
const api = require("../js/premove-queue.js");

beforeEach(() => {
  api.clear();
});

test("cap file = 3", () => {
  assert.equal(api.CAP, 3);
});

test("modes couverts : vs-engine et vs-human", () => {
  assert.equal(api.isPremoveGameMode("vs-engine"), true);
  assert.equal(api.isPremoveGameMode("vs-human"), true);
  assert.equal(api.isPremoveGameMode("self-play"), false);
  assert.equal(api.isPremoveGameMode("supa-vs-supa"), false);
});

test("waitingColor vs-engine pendant engineThinking", () => {
  assert.equal(api.waitingColor({
    gameMode: "vs-engine",
    phase: "engineThinking",
    userColor: "w",
    turn: "b",
    paused: false,
  }), "w");
  assert.equal(api.waitingColor({
    gameMode: "vs-engine",
    phase: "userTurn",
    userColor: "w",
    turn: "w",
    paused: false,
  }), null);
});

test("waitingColor vs-human = camp qui n’est pas au trait", () => {
  assert.equal(api.waitingColor({
    gameMode: "vs-human",
    phase: "userTurn",
    userColor: "w",
    turn: "w",
    paused: false,
  }), "b");
  assert.equal(api.waitingColor({
    gameMode: "vs-human",
    phase: "userTurn",
    userColor: "w",
    turn: "b",
    paused: false,
  }), "w");
});

test("enqueue jusqu’à 3 puis refus full", () => {
  // Position : Noirs au trait (après 1.e4) — les Blancs enfilent des prémoves.
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  const a = api.enqueue("w", { from: "g1", to: "f3" }, Chess, fen);
  assert.equal(a.ok, true);
  assert.equal(a.size, 1);
  const b = api.enqueue("w", { from: "f1", to: "c4" }, Chess, fen);
  assert.equal(b.ok, true);
  assert.equal(b.size, 2);
  const c = api.enqueue("w", { from: "b1", to: "c3" }, Chess, fen);
  assert.equal(c.ok, true);
  assert.equal(c.size, 3);
  const d = api.enqueue("w", { from: "d2", to: "d3" }, Chess, fen);
  assert.equal(d.ok, false);
  assert.equal(d.reason, "full");
  assert.equal(api.size("w"), 3);
});

test("prémove illégal sur fantôme refusé", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  const bad = api.enqueue("w", { from: "g1", to: "g3" }, Chess, fen);
  assert.equal(bad.ok, false);
  assert.equal(bad.reason, "illegal");
  assert.equal(api.size("w"), 0);
});

test("peek / shift / clear", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  api.enqueue("w", { from: "g1", to: "f3" }, Chess, fen);
  api.enqueue("w", { from: "f1", to: "c4" }, Chess, fen);
  assert.deepEqual(api.peek("w"), { from: "g1", to: "f3" });
  assert.deepEqual(api.shift("w"), { from: "g1", to: "f3" });
  assert.equal(api.size("w"), 1);
  api.clear("w");
  assert.equal(api.size("w"), 0);
});

test("files w et b indépendantes", () => {
  const fen = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1";
  api.enqueue("w", { from: "g1", to: "f3" }, Chess, fen);
  // Après 1.e4 e5 — Blancs au trait : les Noirs peuvent enfiler Nf6.
  const blackFen = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq e6 0 2";
  const nb = api.enqueue("b", { from: "g8", to: "f6" }, Chess, blackFen);
  assert.equal(nb.ok, true);
  assert.equal(api.size("w"), 1);
  assert.equal(api.size("b"), 1);
  assert.equal(api.size(), 2);
});
