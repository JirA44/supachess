/* progression-path.js — prochaines étapes de progression depuis le profil.
   Pure, déterministe, uniquement à partir de données stockées réelles.
   Aucune métrique inventée : sans signal → pas de carte (ou message honnête). */
"use strict";

const SupaChessProgressionPath = (() => {
  const KEYS = {
    diagnostic: "supachess-level-diagnostic",
    routine: "supachess-daily-routine-v1",
    games: "supachess_games",
    reviewed: "supachess_reviewed_pgns",
    lessons: "supachess-book-lessons-v1",
    corrections: "supachess-correction-progress-v1",
  };

  const PRIORITY = {
    diagnostic: 10,
    routine: 20,
    redemption: 30,
    radar_weak: 40,
    pending_analysis: 50,
    curriculum: 60,
    slow_game: 70,
  };

  function readJson(storage, key, fallback) {
    try {
      const raw = storage && typeof storage.getItem === "function" ? storage.getItem(key) : null;
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch (_error) {
      return fallback;
    }
  }

  function localDayKey(date) {
    const d = date instanceof Date ? date : new Date();
    if (!Number.isFinite(d.getTime())) return "";
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  }

  function isCompletedGame(game) {
    if (!game || game.stopped || game.abandoned || game.selfPlayMode || game.manualMode) return false;
    return ["1-0", "0-1", "1/2-1/2"].includes(String(game.result || ""));
  }

  function collectRatedEntries(games) {
    const entries = [];
    for (const game of Array.isArray(games) ? games : []) {
      if (!game) continue;
      for (const grade of Array.isArray(game.moveGrades) ? game.moveGrades : []) {
        if (!grade || !grade.category || grade.category === "unrated") continue;
        entries.push(grade);
      }
    }
    return entries;
  }

  function weakRadarAxes(games, radarApi) {
    if (!radarApi || typeof radarApi.computeRadar !== "function") return [];
    const entries = typeof radarApi.collectEntries === "function"
      ? radarApi.collectEntries(games)
      : collectRatedEntries(games);
    const result = radarApi.computeRadar(entries);
    if (!result || result.status !== "OK" || !Array.isArray(result.axes)) return [];
    return result.axes
      .filter((axis) => axis && Number.isFinite(Number(axis.value)))
      .map((axis) => ({ key: axis.key, label: axis.label, value: Number(axis.value), detail: axis.detail || "" }))
      .filter((axis) => axis.value < 55)
      .sort((a, b) => a.value - b.value);
  }

  function redemptionCandidates(games, redemptionApi) {
    if (redemptionApi && typeof redemptionApi.buildChallenges === "function") {
      const built = redemptionApi.buildChallenges(games, { limit: 3, minLossCp: 100 });
      return (built && Array.isArray(built.challenges)) ? built.challenges : [];
    }
    const ERROR = new Set(["error", "mistake", "blunder"]);
    const list = [];
    for (const game of Array.isArray(games) ? games : []) {
      if (!game || !Array.isArray(game.moveGrades)) continue;
      for (const grade of game.moveGrades) {
        if (!grade) continue;
        const loss = Number(grade.lossCp);
        if (!ERROR.has(grade.category) && !(Number.isFinite(loss) && loss >= 100)) continue;
        list.push({ gameId: game.id || null, ply: grade.ply, lossCp: Number.isFinite(loss) ? loss : null, category: grade.category });
      }
    }
    list.sort((a, b) => (b.lossCp || 0) - (a.lossCp || 0));
    return list.slice(0, 3);
  }

  function pendingAnalysisCount(games, reviewed) {
    const owned = (Array.isArray(games) ? games : []).filter(isCompletedGame);
    const analyzed = new Set();
    for (const item of Array.isArray(reviewed) ? reviewed : []) {
      if (item && item.sourceGameId) analyzed.add(String(item.sourceGameId));
    }
    return owned.filter((game) => game.id && !analyzed.has(String(game.id))).length;
  }

  function unfinishedLessons(lessons) {
    const records = lessons && typeof lessons === "object" && !Array.isArray(lessons) ? lessons : {};
    const unfinished = [];
    Object.keys(records).forEach((id) => {
      const progress = records[id];
      if (!progress || typeof progress !== "object") return;
      const attempted = Number(progress.attempts) > 0 || progress.started || progress.completed;
      if (attempted && !progress.completed) unfinished.push(id);
    });
    return unfinished;
  }

  function diagnosticSignal(diagnostic) {
    if (!diagnostic || typeof diagnostic !== "object") {
      return {
        id: "diagnostic",
        priority: PRIORITY.diagnostic,
        title: "Passer le diagnostic de niveau",
        evidence: "Aucun diagnostic enregistré sur cet appareil.",
        href: "index.html?start-diagnostic=1#level-diagnostic-banner",
        cta: "Lancer le diagnostic",
        kind: "diagnostic",
      };
    }
    if (diagnostic.active) {
      const done = Number(diagnostic.completedGames) || Number(diagnostic.analyzedGamesAtCompletion) || 0;
      return {
        id: "diagnostic",
        priority: PRIORITY.diagnostic,
        title: "Continuer le diagnostic",
        evidence: "Diagnostic en cours · " + done + "/10 partie(s) comptée(s).",
        href: "index.html?start-diagnostic=1#level-diagnostic-banner",
        cta: "Reprendre le diagnostic",
        kind: "diagnostic",
      };
    }
    if (diagnostic.completed !== true && !diagnostic.finishedAt) {
      return {
        id: "diagnostic",
        priority: PRIORITY.diagnostic,
        title: "Terminer le diagnostic de niveau",
        evidence: "Un diagnostic a été commencé mais n’est pas marqué comme terminé.",
        href: "index.html?start-diagnostic=1#level-diagnostic-banner",
        cta: "Compléter le diagnostic",
        kind: "diagnostic",
      };
    }
    return null;
  }

  function routineSignal(routineState, todayKey, stepLabels) {
    if (!routineState || typeof routineState !== "object") {
      return {
        id: "routine",
        priority: PRIORITY.routine,
        title: "Commencer la routine du jour",
        evidence: "Aucune routine enregistrée pour aujourd’hui (" + todayKey + ").",
        href: "index.html?open-routine=1#daily-routine-panel",
        cta: "Ouvrir la routine",
        kind: "routine",
      };
    }
    if (routineState.completed || (routineState.dayKey === todayKey && routineState.completed === true)) {
      return null;
    }
    const steps = routineState.steps || {};
    const order = ["lesson", "woodpecker", "slowgame"];
    let current = null;
    for (const id of order) {
      const step = steps[id];
      if (!step || !step.done) {
        current = id;
        break;
      }
    }
    if (!current) return null;
    const labels = stepLabels || { lesson: "Leçon", woodpecker: "Puzzles", slowgame: "Partie lente" };
    const doneCount = order.filter((id) => steps[id] && steps[id].done).length;
    return {
      id: "routine",
      priority: PRIORITY.routine,
      title: "Continuer la routine du jour",
      evidence: "Étape en cours : " + (labels[current] || current) + " · " + doneCount + "/3 étape(s) faite(s).",
      href: "index.html?open-routine=1#daily-routine-panel",
      cta: "Reprendre la routine",
      kind: "routine",
    };
  }

  /**
   * Construit la liste priorisée des prochaines étapes.
   * @param {object} options
   * @param {Storage} [options.storage]
   * @param {Date|number} [options.now]
   * @param {object} [options.radarApi] SupaChessCompetenceRadar
   * @param {object} [options.routineApi] SupaChessDailyRoutine
   * @param {object} [options.redemptionApi] SupaChessRedemptionChallenge
   * @param {number} [options.limit=3]
   */
  function recommendNextSteps(options) {
    const settings = options || {};
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const now = settings.now instanceof Date ? settings.now : new Date(Number(settings.now) || Date.now());
    const todayKey = localDayKey(now);
    const limit = Number.isFinite(Number(settings.limit)) ? Math.max(1, Number(settings.limit)) : 3;

    const diagnostic = readJson(storage, KEYS.diagnostic, null);
    const games = readJson(storage, KEYS.games, []);
    const reviewed = readJson(storage, KEYS.reviewed, []);
    const lessons = readJson(storage, KEYS.lessons, {});
    const routineApi = settings.routineApi || (typeof window !== "undefined" ? window.SupaChessDailyRoutine : null);
    const radarApi = settings.radarApi || (typeof window !== "undefined" ? window.SupaChessCompetenceRadar : null);
    const redemptionApi = settings.redemptionApi || (typeof window !== "undefined" ? window.SupaChessRedemptionChallenge : null);

    let routineState = null;
    if (routineApi && typeof routineApi.loadState === "function") {
      routineState = routineApi.loadState(storage, todayKey);
    } else {
      routineState = readJson(storage, KEYS.routine, null);
    }
    const stepLabels = (routineApi && routineApi.STEP_LABELS) || {
      lesson: "Leçon ciblée",
      woodpecker: "Puzzles Woodpecker",
      slowgame: "Partie lente analysée",
    };

    const candidates = [];
    const diag = diagnosticSignal(diagnostic);
    if (diag) candidates.push(diag);

    const routine = routineSignal(routineState, todayKey, stepLabels);
    if (routine) candidates.push(routine);

    const challenges = redemptionCandidates(Array.isArray(games) ? games : [], redemptionApi);
    if (challenges.length) {
      const top = challenges[0];
      const loss = Number.isFinite(Number(top.lossCp)) ? (Number(top.lossCp) / 100).toFixed(2) + " pion(s)" : null;
      candidates.push({
        id: "redemption",
        priority: PRIORITY.redemption,
        title: "Racheter une erreur notée",
        evidence: challenges.length + " défi(s) disponible(s)" + (loss ? " · pire perte " + loss : "") + " (données des parties enregistrées).",
        href: "index.html?open-redemption=1#redemption-challenge-panel",
        cta: "Ouvrir le défi de rédemption",
        kind: "redemption",
      });
    }

    const weak = weakRadarAxes(Array.isArray(games) ? games : [], radarApi);
    if (weak.length) {
      const axis = weak[0];
      candidates.push({
        id: "radar_weak",
        priority: PRIORITY.radar_weak,
        title: "Travailler l’axe « " + axis.label + " »",
        evidence: "Radar calculé sur tes demi-coups notés : " + axis.label + " = " + axis.value + "/100" + (axis.detail ? " · " + axis.detail : "") + ".",
        href: "book-lessons.html?next=1",
        cta: "Ouvrir une leçon ciblée",
        kind: "radar",
      });
    }

    const pending = pendingAnalysisCount(games, reviewed);
    if (pending > 0) {
      candidates.push({
        id: "pending_analysis",
        priority: PRIORITY.pending_analysis,
        title: "Analyser une partie terminée",
        evidence: pending + " partie(s) terminée(s) sans analyse enregistrée sur cet appareil.",
        href: "index.html?open-review=1",
        cta: "Ouvrir l’analyse",
        kind: "analysis",
      });
    }

    const unfinished = unfinishedLessons(lessons);
    const completedLessons = lessons && typeof lessons === "object"
      ? Object.keys(lessons).filter((id) => lessons[id] && lessons[id].completed).length
      : 0;
    if (unfinished.length) {
      candidates.push({
        id: "curriculum",
        priority: PRIORITY.curriculum,
        title: "Terminer une leçon commencée",
        evidence: unfinished.length + " leçon(s) commencée(s) non validée(s) · " + completedLessons + " déjà maîtrisée(s).",
        href: "book-lessons.html?lesson=" + encodeURIComponent(unfinished[0]),
        cta: "Reprendre la leçon",
        kind: "curriculum",
      });
    } else if (completedLessons === 0 && !(Array.isArray(games) && games.some((g) => Array.isArray(g.moveGrades) && g.moveGrades.length))) {
      candidates.push({
        id: "curriculum",
        priority: PRIORITY.curriculum,
        title: "Commencer une première leçon",
        evidence: "Aucune leçon validée et aucune note de coup enregistrée pour l’instant.",
        href: "book-lessons.html?next=1",
        cta: "Ouvrir l’Académie",
        kind: "curriculum",
      });
    }

    const slowDone = routineState && routineState.steps && routineState.steps.slowgame && routineState.steps.slowgame.done;
    const hasRecentSlow = Array.isArray(games) && games.some((game) => {
      if (!isCompletedGame(game)) return false;
      const minutes = Number(game.clockMinutes);
      return Number.isFinite(minutes) && minutes >= 10;
    });
    if (!slowDone && !hasRecentSlow && !candidates.some((c) => c.id === "routine")) {
      candidates.push({
        id: "slow_game",
        priority: PRIORITY.slow_game,
        title: "Jouer une partie lente à analyser",
        evidence: "Aucune partie ≥ 10 min terminée trouvée dans l’historique local.",
        href: "index.html?clock=10&open-routine=1#daily-routine-panel",
        cta: "Lancer 10 minutes",
        kind: "slow_game",
      });
    }

    candidates.sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title, "fr"));
    const steps = candidates.slice(0, limit);
    return {
      generatedAt: now.toISOString(),
      todayKey,
      count: steps.length,
      steps,
      emptyReason: steps.length
        ? null
        : "Aucune action prioritaire détectée à partir des données locales (diagnostic terminé, routine du jour faite, pas d’axe radar faible mesurable, pas de leçon en cours).",
    };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderProgressionPanel(report, options) {
    const settings = options || {};
    const limit = Number.isFinite(Number(settings.limit)) ? Number(settings.limit) : 3;
    const data = report || { steps: [], emptyReason: "Données indisponibles." };
    const steps = Array.isArray(data.steps) ? data.steps.slice(0, limit) : [];
    let cards = "";
    if (!steps.length) {
      cards = '<p class="profile-progression-empty">' + escapeHtml(data.emptyReason || "Pas encore assez de données locales pour recommander une étape.") + "</p>" +
        '<a class="profile-progression-cta" href="index.html?start-diagnostic=1#level-diagnostic-banner">Passer le diagnostic</a>';
    } else {
      cards = '<ol class="profile-progression-list">' + steps.map((step, index) => {
        return '<li class="profile-progression-card" data-progression-kind="' + escapeHtml(step.kind || "") + '">' +
          '<span class="profile-progression-rank" aria-hidden="true">' + (index + 1) + "</span>" +
          '<div class="profile-progression-body">' +
          "<strong>" + escapeHtml(step.title) + "</strong>" +
          '<p class="profile-progression-evidence">' + escapeHtml(step.evidence) + "</p>" +
          '<a class="profile-progression-cta" href="' + escapeHtml(step.href) + '">' + escapeHtml(step.cta || "Ouvrir") + "</a>" +
          "</div></li>";
      }).join("") + "</ol>";
    }
    return '<section class="profile-progression" aria-labelledby="profile-progression-title">' +
      '<div class="profile-progression-heading">' +
      '<h3 id="profile-progression-title">Prochaines étapes</h3>' +
      '<p class="profile-progression-lead">Priorisées à partir de tes données locales uniquement (diagnostic, routine, radar, erreurs, leçons, analyses).</p>' +
      "</div>" + cards + "</section>";
  }

  function renderProfileRadarSection(options) {
    const settings = options || {};
    const title = settings.title || "Radar de compétence";
    return '<section class="profile-radar-section" aria-labelledby="profile-radar-title">' +
      '<div class="profile-radar-heading"><h3 id="profile-radar-title">' + escapeHtml(title) + "</h3>" +
      '<p class="profile-radar-lead">Calculé sur tes demi-coups notés enregistrés. Sans historique suffisant, aucune note n’est inventée.</p></div>' +
      '<div id="competence-radar" class="profile-radar-panel">' +
      '<div id="competence-radar-content" class="competence-radar"></div>' +
      '<div id="supa-skill-radar-box" class="supa-skill-radar-box" aria-live="polite"></div>' +
      '<div id="supa-profile-actions" class="supa-profile-actions">' +
      '<div id="supa-unlocked-badges" class="supa-unlocked-badges"></div>' +
      '<button type="button" id="btn-competence-radar-refresh" class="btn">Actualiser le radar</button>' +
      '<button type="button" id="btn-export-profile" class="btn">Exporter mon profil &amp; radar (.json)</button>' +
      '<label class="supa-import-label" for="input-import-profile">Importer un profil JSON</label>' +
      '<input id="input-import-profile" type="file" accept="application/json,.json">' +
      '<p id="supa-profile-status" role="status" aria-live="polite"></p>' +
      "</div></div></section>";
  }

  function mountInProfile(container, options) {
    if (!container || typeof container.insertAdjacentHTML !== "function") return null;
    const report = recommendNextSteps(options);
    const html = renderProgressionPanel(report, options) + renderProfileRadarSection(options);
    const host = document.createElement("div");
    host.className = "profile-progression-host";
    host.innerHTML = html;
    container.insertBefore(host, container.firstChild);
    const radarApi = (options && options.radarApi) || (typeof window !== "undefined" ? window.SupaChessCompetenceRadar : null);
    if (radarApi && typeof radarApi.initCompetenceRadar === "function") {
      window.SupaChessCompetenceRadarPanel = radarApi.initCompetenceRadar({
        container: host.querySelector("#competence-radar-content"),
        panel: host.querySelector("#competence-radar"),
        button: host.querySelector("#btn-competence-radar-refresh"),
        storage: (options && options.storage) || null,
      });
    }
    const tracker = typeof window !== "undefined" && window.SupaChessUpgrade && window.SupaChessUpgrade.profileTracker;
    if (tracker) {
      const box = host.querySelector("#supa-skill-radar-box");
      if (box && typeof tracker.renderSimpleRadar === "function") tracker.renderSimpleRadar(box, tracker.profile.radar);
      if (typeof tracker.renderBadges === "function") tracker.renderBadges();
      const exportBtn = host.querySelector("#btn-export-profile");
      if (exportBtn) exportBtn.addEventListener("click", () => tracker.exportProfileJson());
    }
    return { host, report };
  }

  return {
    KEYS,
    PRIORITY,
    localDayKey,
    recommendNextSteps,
    renderProgressionPanel,
    renderProfileRadarSection,
    mountInProfile,
    weakRadarAxes,
    pendingAnalysisCount,
    unfinishedLessons,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = SupaChessProgressionPath;
if (typeof window !== "undefined") window.SupaChessProgressionPath = SupaChessProgressionPath;
