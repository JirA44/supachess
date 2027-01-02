"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");
const { mateDescription, buildPositions, checkAttempt, practiceKey, restorePositions, createPracticeStore, selectLibraryEntries } = require("../js/review-pv.js");
const source = fs.readFileSync(path.join(__dirname, "../vendor/chess.js"), "utf8");
const Chess = vm.runInNewContext(source + "\nChess");

test("describes mate from the side to move for either color", () => {
  assert.equal(mateDescription({ mate: 1 }, false), "Mat annoncé pour les Noirs en 1 coup");
  assert.equal(mateDescription({ mate: -3 }, false), "Mat annoncé pour les Blancs en 3 coups");
  assert.equal(mateDescription({ mate: 2 }, true), "Mat annoncé pour les Blancs en 2 coups");
  assert.equal(mateDescription({ mate: -1 }, true), "Mat annoncé pour les Noirs en 1 coup");
  assert.equal(mateDescription({ mate: 0 }, true), "Échec et mat");
  assert.equal(mateDescription({ mate: null, scoreCp: 20 }, true), "");
});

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

test("stores independent progress and results for each exact variation", () => {
  const data = new Map();
  const storage = { getItem: key => data.get(key) || null, setItem: (key, value) => data.set(key, value) };
  const store = createPracticeStore(() => storage, () => 100);
  const fen = new Chess().fen();
  const key = practiceKey(buildPositions(fen, ["e2e4", "e7e5"], Chess));
  const other = practiceKey(buildPositions(fen, ["d2d4"], Chess));
  const progress = { index: 1, correct: 1, differences: 2, hints: 1, assisted: true, hinted: true, missed: [1] };
  store.save(key, 2, { completed: 1, best: { correct: 1, total: 2 },
    last: { correct: 1, total: 2, differences: 1, hints: 0, at: 123 }, progress });
  const reloaded = createPracticeStore(() => storage);
  assert.deepEqual(reloaded.read(key, 2).progress, progress);
  assert.equal(reloaded.read(key, 2).last.at, 123);
  assert.equal(reloaded.read(other, 1).completed, 0);
  assert.equal(reloaded.isPersistent(), true);
});

test("keeps a session usable when storage is blocked or full", () => {
  const store = createPracticeStore(() => ({ getItem: () => null, setItem: () => { throw Error("quota"); } }));
  store.save("line", 3, { completed: 0, progress: { index: 1, correct: 1, hints: 0 } });
  assert.equal(store.read("line", 3).progress.index, 1);
  assert.equal(store.isPersistent(), false);
  const blocked = createPracticeStore(() => { throw Error("blocked"); });
  assert.equal(blocked.read("line", 3).progress, null);
  blocked.save("line", 3, { completed: 2 });
  assert.equal(blocked.read("line", 3).completed, 2);
});

test("rejects malformed saved progress and limits retained variations", () => {
  let raw = "{broken";
  const store = createPracticeStore(() => ({ getItem: () => raw, setItem: (_, value) => { raw = value; } }));
  assert.equal(store.read("bad", 2).progress, null);
  store.save("bad", 2, { progress: { index: 9, correct: -1 }, best: { correct: 9, total: 2 } });
  assert.equal(store.read("bad", 2).progress, null);
  assert.equal(store.read("bad", 2).best, null);
  for (let i = 0; i < 35; i++) store.save("line" + i, 2, { completed: 1 });
  assert.equal(JSON.parse(raw).length, 30);
  assert.equal(store.read("line0", 2).completed, 0);
});

test("restores only complete legal saved lines", () => {
  const positions = buildPositions(new Chess().fen(), ["e2e4", "e7e5"], Chess);
  const key = practiceKey(positions);
  assert.equal(restorePositions(key, Chess)[2].fen, positions[2].fen);
  assert.equal(restorePositions("not json", Chess).length, 0);
  assert.equal(restorePositions(JSON.stringify([positions[0].fen, "e2e5"]), Chess).length, 0);
  assert.equal(restorePositions(JSON.stringify([positions[0].fen, ...Array(13).fill("e2e4")]), Chess).length, 0);
});

test("removes and restores a saved entry without overwriting existing entries", () => {
  let raw = null;
  const store = createPracticeStore(() => ({ getItem: () => raw, setItem: (_, value) => { raw = value; } }), () => 123);
  store.save("first", 2, { completed: 1, best: { correct: 2, total: 2 } });
  store.save("second", 2, { progress: { index: 1, correct: 1 } });
  const removed = store.remove("first");
  assert.equal(store.read("first", 2).completed, 0);
  assert.equal(store.restore(removed), true);
  assert.equal(store.read("first", 2).best.correct, 2);
  assert.equal(store.updatedAt("first"), 123);
  assert.equal(store.restore(removed), false);
  assert.equal(store.read("second", 2).progress.index, 1);
});

test("filters and sorts all saved lines by progress and last score", () => {
  const entries = [
    { key: "a", updatedAt: 3, saved: { completed: 1, last: { correct: 2, total: 2 } } },
    { key: "b", updatedAt: 2, saved: { completed: 1, last: { correct: 0, total: 2 } } },
    { key: "c", updatedAt: 4, saved: { completed: 0, progress: { index: 1 }, last: null } }
  ];
  assert.deepEqual(selectLibraryEntries(entries, "all", "recent").map(e => e.key), ["c", "a", "b"]);
  assert.deepEqual(selectLibraryEntries(entries, "all", "score").map(e => e.key), ["b", "a", "c"]);
  assert.deepEqual(selectLibraryEntries(entries, "review").map(e => e.key), ["b"]);
  assert.deepEqual(selectLibraryEntries(entries, "progress").map(e => e.key), ["c"]);
  assert.deepEqual(selectLibraryEntries(entries, "completed").map(e => e.key), ["a", "b"]);
});

test("keeps targeted results separate and validates difficult move indices", () => {
  let raw = null;
  const store = createPracticeStore(() => ({ getItem: () => raw, setItem: (_, value) => { raw = value; } }));
  store.save("line", 4, {
    completed: 2, last: { correct: 2, total: 4, differences: 1, hints: 1 },
    reviewPending: [3, 1, 1, -1, 4, "2"], reviewLast: { correct: 1, total: 2, at: 123 },
    progress: { index: 2, correct: 1, missed: [0, 2, 99] }
  });
  const saved = store.read("line", 4);
  assert.deepEqual(saved.reviewPending, [1, 3]);
  assert.deepEqual(saved.progress.missed, [0, 2]);
  assert.equal(saved.last.correct, 2);
  assert.equal(saved.reviewLast.correct, 1);
  assert.equal(selectLibraryEntries([{ saved }], "review").length, 1);
  saved.reviewPending = [];
  assert.equal(selectLibraryEntries([{ saved }], "review").length, 0);
});
