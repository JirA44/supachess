const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const progression = require("../js/progression-path.js");
const radar = require("../js/competence-radar.js");

function memoryStorage(seed) {
  const map = new Map(Object.entries(seed || {}));
  return {
    getItem(key) {
      return map.has(key) ? map.get(key) : null;
    },
    setItem(key, value) {
      map.set(key, String(value));
    },
  };
}

function gradedGames(count, category, lossCp) {
  const games = [];
  for (let g = 0; g < count; g += 1) {
    const grades = [];
    for (let i = 0; i < 10; i += 1) {
      grades.push({ ply: i + 1, category: category || "blunder", lossCp: lossCp == null ? 250 : lossCp, color: "w" });
    }
    games.push({
      id: "g" + g,
      result: "0-1",
      pgn: "1. e4 e5 2. Nf3 Nc6 3. Bb5 a6 4. Ba4 Nf6 5. O-O Be7 6. Re1 b5 7. Bb3 d6 8. c3 O-O 9. h3 Nb8 10. d4",
      moveGrades: grades,
      date: "2026-12-16T12:00:00.000Z",
    });
  }
  return games;
}

test("sans données : recommande le diagnostic, sans inventer de métriques", () => {
  const storage = memoryStorage({});
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 3, radarApi: radar });
  assert.ok(report.steps.length >= 1);
  assert.equal(report.steps[0].id, "diagnostic");
  assert.match(report.steps[0].evidence, /Aucun diagnostic|diagnostic/i);
});

test("routine incomplete apparaît après diagnostic terminé", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({
      active: false,
      completed: true,
      finishedAt: "2026-12-16T10:00:00.000Z",
      startedAt: "2026-12-15T10:00:00.000Z",
    }),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 3, radarApi: radar });
  assert.ok(report.steps.some((step) => step.id === "routine"));
});

test("axes radar faibles seulement si données réelles suffisantes", () => {
  const games = gradedGames(2, "blunder", 300);
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({ active: false, completed: true, finishedAt: "2026-12-16T10:00:00.000Z" }),
    "supachess-daily-routine-v1": JSON.stringify({
      version: 1,
      dayKey: "2026-12-17",
      completed: true,
      steps: {
        lesson: { done: true },
        woodpecker: { done: true },
        slowgame: { done: true },
      },
      completedDays: ["2026-12-17"],
    }),
    supachess_games: JSON.stringify(games),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 5, radarApi: radar });
  const radarStep = report.steps.find((step) => step.id === "radar_weak");
  assert.ok(radarStep, "attendu un axe radar faible mesuré");
  assert.match(radarStep.evidence, /\/100/);
});

test("échantiillon radar insuffisant : pas de carte radar inventée", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({ active: false, completed: true, finishedAt: "2026-12-16T10:00:00.000Z" }),
    "supachess-daily-routine-v1": JSON.stringify({
      version: 1,
      dayKey: "2026-12-17",
      completed: true,
      steps: { lesson: { done: true }, woodpecker: { done: true }, slowgame: { done: true } },
      completedDays: ["2026-12-17"],
    }),
    supachess_games: JSON.stringify([{ id: "tiny", result: "1-0", moveGrades: [{ ply: 1, category: "good", lossCp: 10 }] }]),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 5, radarApi: radar });
  assert.equal(report.steps.some((step) => step.id === "radar_weak"), false);
});

test("renderProgressionPanel produit des CTA cliquables", () => {
  const html = progression.renderProgressionPanel({
    steps: [{ id: "diagnostic", kind: "diagnostic", title: "Passer le diagnostic", evidence: "Aucun diagnostic.", href: "index.html?start-diagnostic=1", cta: "Lancer" }],
  });
  assert.match(html, /profile-progression/);
  assert.match(html, /href="index\.html\?start-diagnostic=1"/);
  assert.match(html, /Passer le diagnostic/);
});

test("module chargeable depuis le chemin repo", () => {
  assert.equal(typeof progression.recommendNextSteps, "function");
  assert.ok(require.resolve(path.join(__dirname, "../js/progression-path.js")));
});
