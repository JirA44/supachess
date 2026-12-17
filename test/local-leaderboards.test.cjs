const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const SOURCE = fs.readFileSync(path.join(__dirname, "..", "js", "local-leaderboards.js"), "utf8");
const LEADERBOARDS = fs.readFileSync(path.join(__dirname, "..", "js", "leaderboards.js"), "utf8");
const PROFILE = fs.readFileSync(path.join(__dirname, "..", "js", "profile.js"), "utf8");

function loadApi(storage) {
  const map = new Map(Object.entries(storage || {}));
  const sandbox = {
    console,
    localStorage: {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v)),
      removeItem: (k) => map.delete(k),
    },
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(SOURCE, sandbox);
  return sandbox.SupaLocalLeaderboards;
}

test("local challenge ranking aggregates scores > 0 with device scope", () => {
  const api = loadApi({
    supachess_puzzle_challenge_records_v1: JSON.stringify({
      survival: [
        { name: "Alice", score: 7, date: "17/12/2026" },
        { name: "Alice", score: 3, date: "16/12/2026" },
        { name: "Bob", score: 0, date: "16/12/2026" },
        { name: "Bob", score: 5, date: "15/12/2026" },
      ],
    }),
  });
  const rows = api.getLocalChallengeRanking("survival", 10);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].displayName, "Alice");
  assert.equal(rows[0].bestScore, 7);
  assert.equal(rows[0].played, 2);
  assert.equal(rows[0].scope, "device");
  assert.equal(rows[0].scopeLabel, "sur cet appareil");
  assert.equal(rows[1].displayName, "Bob");
  assert.equal(rows[1].bestScore, 5);
});

test("merge keeps local when cloud empty", () => {
  const api = loadApi({});
  const merged = api.mergeChallengeRows([], [
    { displayName: "Local", bestScore: 4, played: 1, scope: "device", scopeLabel: "sur cet appareil" },
  ], 10);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].scope, "device");
});

test("merge dedupes device rows already included by profile merge", () => {
  const api = loadApi({});
  const device = {
    uid: "local:survival:Local",
    displayName: "Local",
    bestScore: 6,
    played: 1,
    scope: "device",
    scopeLabel: "sur cet appareil",
  };
  const merged = api.mergeChallengeRows([device], [device], 10);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].bestScore, 6);
  assert.equal(merged[0].scope, "device");
});

test("merge collapses same displayName across cloud and device", () => {
  const api = loadApi({});
  const merged = api.mergeChallengeRows([
    { uid: "u1", displayName: "Alex", bestScore: 5, lastScore: 5, played: 2, scope: "cloud", scopeLabel: "cloud" },
  ], [
    { uid: "local:sprint3:Alex", displayName: "Alex", bestScore: 4, lastScore: 4, played: 1, scope: "device", scopeLabel: "sur cet appareil" },
  ], 10);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].bestScore, 5);
  assert.equal(merged[0].scope, "mixed");
  assert.match(merged[0].scopeLabel, /appareil \+ cloud/);
});

test("leaderboards.js is offline-first for challenges", () => {
  assert.match(LEADERBOARDS, /getLocalChallengeRanking/);
  assert.match(LEADERBOARDS, /mergeChallengeRows/);
  assert.match(LEADERBOARDS, /sur cet appareil/);
  assert.match(LEADERBOARDS, /offline-first/i);
  assert.match(LEADERBOARDS, /resolveInitialType/);
  assert.match(LEADERBOARDS, /challenge-mode-survival/);
  assert.match(LEADERBOARDS, /bindLiveRefresh/);
  assert.doesNotMatch(LEADERBOARDS, /Connecte-toi puis termine un défi/);
  assert.doesNotMatch(LEADERBOARDS, /Chargement des scores de défis/);
});

test("profile falls back to local challenge board without db", () => {
  assert.match(PROFILE, /localChallengeFallback/);
  assert.match(PROFILE, /Offline-first/);
  assert.match(PROFILE, /Quota Firebase épuisé/);
  assert.match(PROFILE, /mergeChallengeRows/);
});
