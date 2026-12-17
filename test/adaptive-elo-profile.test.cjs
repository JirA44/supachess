const test = require("node:test");
const assert = require("node:assert/strict");
const { AdaptiveEloManager } = require("../js/adaptiveEloManager.js");
const { PlayerProfileTracker } = require("../js/profileRadarStorage.js");
const { SupaCoachBrain } = require("../js/supaCoachBrain.js");

test("AdaptiveElo monte après une victoire précise", () => {
  const store = new Map();
  global.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  const manager = new AdaptiveEloManager(1600);
  const out = manager.recordGameOutcome({ result: "win", accuracyPct: 90, blundersCount: 0 });
  assert.equal(out.previousElo, 1600);
  assert.ok(out.recommendedElo > 1600);
  assert.ok(out.uciCommands.some((cmd) => cmd.includes("UCI_Elo")));
});

test("PlayerProfileTracker lisse le radar et exporte", () => {
  const store = new Map();
  global.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };
  const tracker = new PlayerProfileTracker();
  const before = tracker.profile.radar.tactics;
  tracker.updateAfterGame({ safety: 90, tactics: 92, structure: 88, initiative: 80, endgame: 70 });
  assert.notEqual(tracker.profile.radar.tactics, before);
  assert.equal(tracker.profile.gamesAnalyzed, 1);
  const metrics = tracker.metricsFromMoveGrades([
    { category: "best", lossCp: 0 },
    { category: "blunder", lossCp: 250 },
    { category: "good", lossCp: 12 },
  ]);
  assert.ok(metrics.safety >= 5 && metrics.safety <= 100);
});

test("SupaCoachBrain produit résumé et indices sur perte", () => {
  const brain = new SupaCoachBrain();
  const result = brain.analyzePositionAndMove({
    fenBefore: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
    userMoveSan: "a3",
    bestMoveSan: "e4",
    evalBefore: 20,
    evalAfter: -80,
    moveDurationSec: 0.4,
  });
  assert.match(result.coachSummary, /Imprécision|Erreur|Gaffe|Coup/);
  assert.ok(result.progressiveHints);
  assert.ok(result.insights.some((i) => i.tag === "Impulsivité"));
});
