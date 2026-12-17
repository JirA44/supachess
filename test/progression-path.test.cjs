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

test("checkpoint Reprendre pour diagnostic en cours", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({
      active: true,
      completed: false,
      completedGames: 4,
      startedAt: "2026-12-16T10:00:00.000Z",
    }),
  });
  const report = progression.recommendNextSteps({
    storage,
    now: new Date("2026-12-17T10:00:00"),
    limit: 4,
    radarApi: radar,
    persistCheckpoint: true,
  });
  assert.ok(report.resume);
  assert.equal(report.resume.kind, "diagnostic");
  assert.match(report.resume.href, /start-diagnostic=1/);
  assert.equal(report.resume.detail.completedGames, 4);
  const stored = JSON.parse(storage.getItem("supachess-progression-checkpoint-v1"));
  assert.ok(stored.guest);
  assert.equal(stored.guest.kind, "diagnostic");
});

test("routine incomplete deep-link avec routine-step", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({ active: false, completed: true, finishedAt: "2026-12-16T10:00:00.000Z" }),
    "supachess-daily-routine-v1": JSON.stringify({
      version: 1,
      dayKey: "2026-12-17",
      completed: false,
      steps: {
        lesson: { done: true },
        woodpecker: { done: false },
        slowgame: { done: false },
      },
      completedDays: [],
    }),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 4, radarApi: radar });
  const routine = report.steps.find((step) => step.id === "routine");
  assert.ok(routine);
  assert.match(routine.href, /routine-step=woodpecker/);
  assert.equal(report.resume.kind, "routine");
});

test("thème tactique en cours entre dans le chemin + checkpoint", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({ active: false, completed: true, finishedAt: "2026-12-16T10:00:00.000Z" }),
    "supachess-daily-routine-v1": JSON.stringify({
      version: 1,
      dayKey: "2026-12-17",
      completed: true,
      steps: { lesson: { done: true }, woodpecker: { done: true }, slowgame: { done: true } },
      completedDays: ["2026-12-17"],
    }),
    chessnova_training_tactics: JSON.stringify({
      completedCategories: [],
      solvedPuzzleIds: ["fork-1"],
      lastTheme: "fork",
      lastPuzzleId: "fork-2",
      lastActivityAt: "2026-12-17T09:00:00.000Z",
      themeProgress: {
        fork: { solved: 1, total: 12, nextPuzzleId: "fork-2" },
        pin: { solved: 0, total: 4, nextPuzzleId: "pin-1" },
      },
    }),
    supachess_tactics_v2: JSON.stringify(["fork-1"]),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 5, radarApi: radar });
  const tactics = report.steps.find((step) => step.kind === "tactics");
  assert.ok(tactics, "attendu une carte thèmes tactiques");
  assert.match(tactics.href, /TRAINING_TACTICS\.html/);
  assert.match(tactics.href, /theme=fork/);
  assert.match(tactics.href, /puzzle=fork-2/);
  assert.match(tactics.href, /resume=1/);
  assert.match(tactics.evidence, /1\/12/);
  assert.equal(report.resume.kind, "tactics");
  assert.ok(report.themeStudies.some((block) => block.theme === "fork" && block.solved === 1 && block.total === 12));
});

test("reprise mid-pack ignore un puzzle déjà résolu", () => {
  const storage = memoryStorage({
    "supachess-level-diagnostic": JSON.stringify({ active: false, completed: true, finishedAt: "2026-12-16T10:00:00.000Z" }),
    "supachess-daily-routine-v1": JSON.stringify({
      version: 1,
      dayKey: "2026-12-17",
      completed: true,
      steps: { lesson: { done: true }, woodpecker: { done: true }, slowgame: { done: true } },
      completedDays: ["2026-12-17"],
    }),
    chessnova_training_tactics: JSON.stringify({
      completedCategories: [],
      solvedPuzzleIds: ["fork-2"],
      lastTheme: "fork",
      lastPuzzleId: "fork-2",
      themeProgress: { fork: { solved: 1, total: 12, nextPuzzleId: "fork-3" } },
      lastActivityAt: "2026-12-17T09:00:00.000Z",
    }),
    supachess_tactics_v2: JSON.stringify(["fork-2"]),
  });
  const report = progression.recommendNextSteps({ storage, now: new Date("2026-12-17T10:00:00"), limit: 5, radarApi: radar });
  const tactics = report.steps.find((step) => step.id === "tactics_resume");
  assert.ok(tactics);
  assert.match(tactics.href, /puzzle=fork-3/);
  assert.equal(tactics.detail.puzzleId, "fork-3");
});

test("bannière Reprendre + blocs motifs dans le HTML profil", () => {
  const html = progression.renderProgressionPanel({
    resume: {
      kind: "tactics",
      title: "Reprendre l’étude « Fourchettes »",
      evidence: "Pack motif non terminé.",
      href: "https://jira44.github.io/supachess-web/TRAINING_TACTICS.html?theme=fork&resume=1",
      cta: "Reprendre le thème tactique",
      identityKey: "guest",
    },
    tactics: {
      lastTheme: "fork",
      completedCategories: [],
      solvedIds: ["fork-1"],
      themeProgress: { fork: { solved: 1, total: 12, nextPuzzleId: "fork-2" } },
    },
    steps: [],
    emptyReason: "ok",
  });
  assert.match(html, /profile-resume-banner/);
  assert.match(html, /Reprendre le thème tactique/);
  assert.match(html, /theme=fork/);
  assert.match(html, /profile-motif-studies/);
  assert.match(html, /Fourchettes/);
  assert.match(html, /1\/12/);
});

test("identité uid préférée pour la clé checkpoint", () => {
  assert.equal(progression.resolveIdentityKey({ identityKey: "uid:abc" }), "uid:abc");
  assert.equal(progression.resolveIdentityKey({}), "guest");
});

test("module chargeable depuis le chemin repo", () => {
  assert.equal(typeof progression.recommendNextSteps, "function");
  assert.equal(typeof progression.syncCheckpoint, "function");
  assert.ok(require.resolve(path.join(__dirname, "../js/progression-path.js")));
});
