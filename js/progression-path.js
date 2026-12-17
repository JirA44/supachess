/* progression-path.js — prochaines étapes + checkpoint « Reprendre » depuis le profil.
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
    tacticsProgress: "chessnova_training_tactics",
    tacticsSolved: "supachess_tactics_v2",
    checkpoint: "supachess-progression-checkpoint-v1",
  };

  const PRIORITY = {
    diagnostic: 10,
    routine: 20,
    tactics_resume: 25,
    redemption: 30,
    tactics_weak: 35,
    radar_weak: 40,
    pending_analysis: 50,
    curriculum: 60,
    slow_game: 70,
  };

  const TACTICS_PAGE = "https://jira44.github.io/supachess-web/TRAINING_TACTICS.html";
  const THEME_IDS = ["fork", "pin", "skewer", "discovered", "backrank", "smothered", "doublecheck", "xray", "master"];
  const THEME_LABELS = {
    fork: "Fourchettes",
    pin: "Clouages",
    skewer: "Enfilades",
    discovered: "Attaques découvertes",
    backrank: "Dernière rangée",
    smothered: "Mat étouffé",
    doublecheck: "Double échec",
    xray: "Rayon X",
    master: "Puzzles avancés",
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

  function writeJson(storage, key, value) {
    try {
      if (!storage || typeof storage.setItem !== "function") return false;
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_error) {
      return false;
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

  function resolveIdentityKey(options) {
    const settings = options || {};
    if (settings.identityKey) return String(settings.identityKey);
    try {
      const auth = typeof window !== "undefined" && window.firebase && window.firebase.auth
        ? window.firebase.auth()
        : null;
      const user = auth && auth.currentUser;
      if (user && user.uid) return "uid:" + String(user.uid);
    } catch (_error) {
      /* guest */
    }
    return "guest";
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

  function countIssueGrades(games) {
    const ISSUE = new Set(["error", "mistake", "blunder"]);
    let count = 0;
    for (const grade of collectRatedEntries(games)) {
      if (ISSUE.has(grade.category)) count += 1;
    }
    return count;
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

  function normalizeThemeProgress(raw) {
    const out = {};
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
    Object.keys(raw).forEach((themeId) => {
      if (!THEME_IDS.includes(themeId)) return;
      const entry = raw[themeId];
      if (!entry || typeof entry !== "object") return;
      const solved = Number(entry.solved);
      const total = Number(entry.total);
      if (!Number.isFinite(solved) || solved < 0) return;
      const item = { solved: Math.floor(solved) };
      if (Number.isFinite(total) && total > 0) item.total = Math.floor(total);
      if (entry.nextPuzzleId) item.nextPuzzleId = String(entry.nextPuzzleId);
      out[themeId] = item;
    });
    return out;
  }

  function readTacticsProgress(storage) {
    const progress = readJson(storage, KEYS.tacticsProgress, {});
    const solvedRaw = readJson(storage, KEYS.tacticsSolved, []);
    const solvedIds = Array.isArray(solvedRaw)
      ? solvedRaw.map(String)
      : (progress && Array.isArray(progress.solvedPuzzleIds) ? progress.solvedPuzzleIds.map(String) : []);
    const completedCategories = progress && Array.isArray(progress.completedCategories)
      ? progress.completedCategories.map(String).filter((id) => THEME_IDS.includes(id))
      : [];
    const lastTheme = progress && THEME_IDS.includes(progress.lastTheme) ? progress.lastTheme : null;
    const lastPuzzleId = progress && progress.lastPuzzleId ? String(progress.lastPuzzleId) : null;
    const themeProgress = normalizeThemeProgress(progress && progress.themeProgress);
    return {
      progress: progress && typeof progress === "object" && !Array.isArray(progress) ? progress : {},
      solvedIds,
      completedCategories,
      lastTheme,
      lastPuzzleId,
      themeProgress,
      lastActivityAt: progress && progress.lastActivityAt ? String(progress.lastActivityAt) : null,
    };
  }

  function resumePuzzleForTheme(tactics, theme) {
    if (!theme || !tactics) return null;
    const solved = new Set((tactics.solvedIds || []).map(String));
    const themeEntry = tactics.themeProgress && tactics.themeProgress[theme];
    const candidates = [
      themeEntry && themeEntry.nextPuzzleId,
      tactics.lastTheme === theme ? tactics.lastPuzzleId : null,
    ];
    for (const id of candidates) {
      if (id && !solved.has(String(id))) return String(id);
    }
    return null;
  }

  function themeProgressEvidence(tactics, theme) {
    const entry = tactics && tactics.themeProgress && theme ? tactics.themeProgress[theme] : null;
    if (!entry) return "";
    if (Number.isFinite(entry.total) && entry.total > 0) {
      return entry.solved + "/" + entry.total + " puzzle(s) validé(s) sur ce motif";
    }
    return entry.solved + " puzzle(s) validé(s) sur ce motif (total pack non enregistré)";
  }

  function tacticsHref(theme, puzzleId, options) {
    const params = new URLSearchParams();
    const settings = options || {};
    if (theme && theme !== "all") params.set("theme", theme);
    else if (theme === "all") params.set("theme", "all");
    if (puzzleId) params.set("puzzle", puzzleId);
    if (settings.resume || puzzleId) params.set("resume", "1");
    const query = params.toString();
    return TACTICS_PAGE + (query ? "?" + query : "");
  }

  function firstIncompleteTheme(completedCategories) {
    const done = new Set(completedCategories || []);
    return THEME_IDS.find((id) => !done.has(id)) || null;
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
        resumable: false,
        detail: {},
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
        resumable: true,
        detail: { completedGames: done, targetGames: 10 },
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
        resumable: true,
        detail: {},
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
        resumable: false,
        detail: {},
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
    const lessonId = steps.lesson && steps.lesson.lessonId ? String(steps.lesson.lessonId) : null;
    return {
      id: "routine",
      priority: PRIORITY.routine,
      title: "Continuer la routine du jour",
      evidence: "Étape en cours : " + (labels[current] || current) + " · " + doneCount + "/3 étape(s) faite(s).",
      href: "index.html?open-routine=1&routine-step=" + encodeURIComponent(current) + "#daily-routine-panel",
      cta: "Reprendre la routine",
      kind: "routine",
      resumable: true,
      detail: { stepId: current, doneCount: doneCount, lessonId: lessonId },
    };
  }

  function tacticsSignals(storage, weakAxes, issueCount) {
    const tactics = readTacticsProgress(storage);
    const out = [];
    const incomplete = firstIncompleteTheme(tactics.completedCategories);

    if (tactics.lastTheme && !tactics.completedCategories.includes(tactics.lastTheme)) {
      const label = THEME_LABELS[tactics.lastTheme] || tactics.lastTheme;
      const puzzleId = resumePuzzleForTheme(tactics, tactics.lastTheme);
      const progressLine = themeProgressEvidence(tactics, tactics.lastTheme);
      out.push({
        id: "tactics_resume",
        priority: PRIORITY.tactics_resume,
        title: "Reprendre l’étude « " + label + " »",
        evidence: "Pack motif non terminé"
          + (progressLine ? " · " + progressLine : "")
          + (puzzleId ? " · reprise puzzle " + puzzleId : " · reprise au pack")
          + ".",
        href: tacticsHref(tactics.lastTheme, puzzleId, { resume: true }),
        cta: "Reprendre le thème tactique",
        kind: "tactics",
        resumable: true,
        detail: { theme: tactics.lastTheme, puzzleId: puzzleId },
      });
    } else if (tactics.solvedIds.length > 0 && incomplete) {
      const label = THEME_LABELS[incomplete] || incomplete;
      const puzzleId = resumePuzzleForTheme(tactics, incomplete);
      const progressLine = themeProgressEvidence(tactics, incomplete);
      out.push({
        id: "tactics_resume",
        priority: PRIORITY.tactics_resume,
        title: "Continuer les thèmes tactiques",
        evidence: tactics.solvedIds.length + " puzzle(s) résolu(s) · prochain pack incomplet : " + label
          + (progressLine ? " · " + progressLine : "") + ".",
        href: tacticsHref(incomplete, puzzleId, { resume: true }),
        cta: "Ouvrir le pack motif",
        kind: "tactics",
        resumable: true,
        detail: { theme: incomplete, puzzleId: puzzleId },
      });
    }

    const tacticsAxis = (weakAxes || []).find((axis) => axis.key === "tactics");
    if (tacticsAxis) {
      const theme = tactics.lastTheme && !tactics.completedCategories.includes(tactics.lastTheme)
        ? tactics.lastTheme
        : (incomplete || "all");
      const puzzleId = theme && theme !== "all" ? resumePuzzleForTheme(tactics, theme) : null;
      const progressLine = theme && theme !== "all" ? themeProgressEvidence(tactics, theme) : "";
      out.push({
        id: "tactics_weak",
        priority: PRIORITY.tactics_weak,
        title: "Étudier un thème tactique faible",
        evidence: "Radar Tactique = " + tacticsAxis.value + "/100"
          + (tacticsAxis.detail ? " · " + tacticsAxis.detail : "")
          + (progressLine ? " · " + progressLine : "")
          + (issueCount > 0 ? " · " + issueCount + " erreur(s)/gaffe(s) notée(s) dans l’historique." : "."),
        href: tacticsHref(theme, puzzleId, { resume: Boolean(puzzleId || (theme && theme !== "all")) }),
        cta: "Ouvrir TRAINING_TACTICS",
        kind: "tactics",
        resumable: Boolean(theme && theme !== "all"),
        detail: { theme: theme, puzzleId: puzzleId, radarValue: tacticsAxis.value, issueCount: issueCount },
      });
    } else if (issueCount >= 5 && !out.some((step) => step.kind === "tactics")) {
      const theme = incomplete || "all";
      const puzzleId = theme && theme !== "all" ? resumePuzzleForTheme(tactics, theme) : null;
      out.push({
        id: "tactics_weak",
        priority: PRIORITY.tactics_weak,
        title: "Travailler les thèmes tactiques",
        evidence: issueCount + " erreur(s)/gaffe(s) notée(s) dans les parties analysées (pas de score inventé).",
        href: tacticsHref(theme, puzzleId, { resume: Boolean(puzzleId || (theme && theme !== "all")) }),
        cta: "Ouvrir les études de motifs",
        kind: "tactics",
        resumable: false,
        detail: { theme: theme, puzzleId: puzzleId, issueCount: issueCount },
      });
    }

    return out;
  }

  function buildThemeStudyBlocks(tactics) {
    const data = tactics || {};
    const progress = data.themeProgress || {};
    const completed = new Set(data.completedCategories || []);
    const blocks = [];
    for (const themeId of THEME_IDS) {
      const entry = progress[themeId];
      const hasProgress = entry && (entry.solved > 0 || (Number.isFinite(entry.total) && entry.total > 0));
      const isLast = data.lastTheme === themeId;
      const isDone = completed.has(themeId);
      if (!hasProgress && !isLast && !isDone) continue;
      const puzzleId = resumePuzzleForTheme(data, themeId);
      const label = THEME_LABELS[themeId] || themeId;
      let evidence = "";
      if (entry && Number.isFinite(entry.total) && entry.total > 0) {
        evidence = entry.solved + "/" + entry.total + " validé(s)";
      } else if (entry) {
        evidence = entry.solved + " validé(s)";
      } else if (isDone) {
        evidence = "Pack marqué terminé";
      } else {
        evidence = "Pack ouvert, progression non encore synchronisée";
      }
      blocks.push({
        theme: themeId,
        label: label,
        solved: entry ? entry.solved : (isDone ? null : 0),
        total: entry && Number.isFinite(entry.total) ? entry.total : null,
        done: isDone,
        active: isLast && !isDone,
        href: tacticsHref(themeId, isDone ? null : puzzleId, { resume: !isDone }),
        evidence: evidence,
      });
    }
    return blocks;
  }

  function normalizeCheckpoint(raw, identityKey) {
    if (!raw || typeof raw !== "object") return null;
    if (!raw.href || !raw.kind) return null;
    return {
      v: 1,
      identityKey: identityKey || raw.identityKey || "guest",
      kind: String(raw.kind),
      id: raw.id ? String(raw.id) : String(raw.kind),
      title: String(raw.title || "Reprendre"),
      evidence: String(raw.evidence || ""),
      href: String(raw.href),
      cta: String(raw.cta || "Reprendre"),
      detail: raw.detail && typeof raw.detail === "object" ? raw.detail : {},
      updatedAt: raw.updatedAt || new Date().toISOString(),
      source: raw.source || "signal",
    };
  }

  function readCheckpointStore(storage) {
    const data = readJson(storage, KEYS.checkpoint, {});
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  }

  function getCheckpoint(storage, options) {
    const identityKey = resolveIdentityKey(options);
    const store = readCheckpointStore(storage);
    return normalizeCheckpoint(store[identityKey], identityKey);
  }

  function writeCheckpoint(storage, checkpoint, options) {
    const identityKey = resolveIdentityKey(options);
    const normalized = normalizeCheckpoint(Object.assign({}, checkpoint, { identityKey: identityKey }), identityKey);
    if (!normalized) return null;
    const store = readCheckpointStore(storage);
    store[identityKey] = normalized;
    writeJson(storage, KEYS.checkpoint, store);
    return normalized;
  }

  function clearCheckpoint(storage, options) {
    const identityKey = resolveIdentityKey(options);
    const store = readCheckpointStore(storage);
    if (!store[identityKey]) return false;
    delete store[identityKey];
    writeJson(storage, KEYS.checkpoint, store);
    return true;
  }

  function pickResumeCandidate(steps) {
    const list = Array.isArray(steps) ? steps : [];
    const resumable = list.filter((step) => step && step.resumable && step.href);
    if (!resumable.length) return null;
    resumable.sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title, "fr"));
    return resumable[0];
  }

  function stepToCheckpoint(step, identityKey, now) {
    if (!step || !step.href) return null;
    return normalizeCheckpoint({
      kind: step.kind,
      id: step.id,
      title: step.title,
      evidence: step.evidence,
      href: step.href,
      cta: step.cta || "Reprendre",
      detail: step.detail || {},
      updatedAt: (now instanceof Date ? now : new Date()).toISOString(),
      source: "signal",
      identityKey: identityKey,
    }, identityKey);
  }

  /**
   * Construit la liste priorisée des prochaines étapes + checkpoint reprise.
   */
  function recommendNextSteps(options) {
    const settings = options || {};
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const now = settings.now instanceof Date ? settings.now : new Date(Number(settings.now) || Date.now());
    const todayKey = localDayKey(now);
    const limit = Number.isFinite(Number(settings.limit)) ? Math.max(1, Number(settings.limit)) : 3;
    const identityKey = resolveIdentityKey(settings);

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
        resumable: true,
        detail: { gameId: top.gameId || null, ply: top.ply || null, lossCp: top.lossCp || null },
      });
    }

    const weak = weakRadarAxes(Array.isArray(games) ? games : [], radarApi);
    const issueCount = countIssueGrades(Array.isArray(games) ? games : []);
    for (const tacticStep of tacticsSignals(storage, weak, issueCount)) {
      candidates.push(tacticStep);
    }

    if (weak.length) {
      const axis = weak[0];
      const isTactics = axis.key === "tactics";
      const alreadyTactics = candidates.some((step) => step.kind === "tactics");
      if (!(isTactics && alreadyTactics)) {
        const incomplete = firstIncompleteTheme(readTacticsProgress(storage).completedCategories);
        candidates.push({
          id: "radar_weak",
          priority: PRIORITY.radar_weak,
          title: "Travailler l’axe « " + axis.label + " »",
          evidence: "Radar calculé sur tes demi-coups notés : " + axis.label + " = " + axis.value + "/100" + (axis.detail ? " · " + axis.detail : "") + ".",
          href: isTactics
            ? tacticsHref(incomplete || "all", incomplete ? resumePuzzleForTheme(readTacticsProgress(storage), incomplete) : null, { resume: Boolean(incomplete) })
            : "book-lessons.html?next=1",
          cta: isTactics ? "Ouvrir un pack motif" : "Ouvrir une leçon ciblée",
          kind: "radar",
          resumable: Boolean(isTactics && incomplete),
          detail: { axis: axis.key, value: axis.value },
        });
      }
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
        resumable: false,
        detail: { pending: pending },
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
        resumable: true,
        detail: { lessonId: unfinished[0] },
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
        resumable: false,
        detail: {},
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
        resumable: false,
        detail: {},
      });
    }

    candidates.sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title, "fr"));
    const steps = candidates.slice(0, limit);

    const derived = pickResumeCandidate(candidates);
    let resume = getCheckpoint(storage, { identityKey: identityKey });
    const derivedCp = stepToCheckpoint(derived, identityKey, now);
    if (derivedCp) {
      const shouldWrite = !resume
        || resume.kind !== derivedCp.kind
        || resume.href !== derivedCp.href
        || resume.title !== derivedCp.title
        || JSON.stringify(resume.detail || {}) !== JSON.stringify(derivedCp.detail || {});
      if (shouldWrite && settings.persistCheckpoint !== false) {
        resume = writeCheckpoint(storage, derivedCp, { identityKey: identityKey }) || derivedCp;
      } else if (!resume) {
        resume = derivedCp;
      }
    } else if (resume && settings.persistCheckpoint !== false) {
      /* Keep stored checkpoint if still has href; do not invent a new one. */
    }

    const tacticsSnapshot = readTacticsProgress(storage);
    return {
      generatedAt: now.toISOString(),
      todayKey,
      identityKey,
      count: steps.length,
      steps,
      resume: resume,
      tactics: tacticsSnapshot,
      themeStudies: buildThemeStudyBlocks(tacticsSnapshot),
      emptyReason: steps.length
        ? null
        : "Aucune action prioritaire détectée à partir des données locales (diagnostic terminé, routine du jour faite, pas d’axe radar faible mesurable, pas de leçon/thème tactique en cours).",
    };
  }

  function syncCheckpoint(options) {
    const settings = Object.assign({}, options || {}, { persistCheckpoint: true, limit: 8 });
    const report = recommendNextSteps(settings);
    return report.resume || null;
  }

  function notifyProgressionUpdated(options) {
    const resume = syncCheckpoint(options);
    refreshTopbarResume(options);
    try {
      if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
        window.dispatchEvent(new CustomEvent("supachess:progression-updated", { detail: { resume: resume } }));
      }
    } catch (_error) {
      /* ignore */
    }
    return resume;
  }

  function touchCheckpoint(partial, options) {
    const settings = options || {};
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const identityKey = resolveIdentityKey(settings);
    const current = getCheckpoint(storage, { identityKey: identityKey }) || {};
    const written = writeCheckpoint(storage, Object.assign({}, current, partial || {}, {
      updatedAt: new Date().toISOString(),
      source: (partial && partial.source) || "explicit",
    }), { identityKey: identityKey });
    refreshTopbarResume(settings);
    return written;
  }

  function refreshTopbarResume(options) {
    if (typeof document === "undefined") return null;
    const settings = options || {};
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const profileBtn = document.getElementById("topbar-profile-btn");
    if (!profileBtn || !profileBtn.parentNode) return null;
    let link = document.getElementById("topbar-resume-btn");
    let resume = getCheckpoint(storage, settings);
    if (!resume || !resume.href) {
      const report = recommendNextSteps(Object.assign({}, settings, { persistCheckpoint: true, limit: 8 }));
      resume = report.resume;
    }
    if (!resume || !resume.href) {
      if (link) link.remove();
      return null;
    }
    if (!link) {
      link = document.createElement("a");
      link.id = "topbar-resume-btn";
      link.className = "topbar-resume-btn";
      profileBtn.parentNode.insertBefore(link, profileBtn);
    }
    link.href = resume.href;
    link.dataset.resumeKind = resume.kind || "";
    link.textContent = "↩ Reprendre";
    link.title = resume.title || "Reprendre où tu t’étais arrêté";
    link.setAttribute("aria-label", (resume.cta || "Reprendre") + " : " + (resume.title || ""));
    return link;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderResumeBanner(resume) {
    if (!resume || !resume.href) return "";
    const cta = resume.cta || "Reprendre";
    return '<section class="profile-resume-banner" aria-labelledby="profile-resume-title" data-resume-banner="1">' +
      '<div class="profile-resume-heading">' +
      '<h3 id="profile-resume-title">Reprendre</h3>' +
      '<p class="profile-progression-lead">Point de reprise exact enregistré sur cet appareil'
      + (resume.identityKey && resume.identityKey.indexOf("uid:") === 0 ? " (compte connecté)." : " (profil local).") +
      "</p></div>" +
      '<div class="profile-resume-card-main">' +
      "<strong>" + escapeHtml(resume.title) + "</strong>" +
      '<p class="profile-progression-evidence">' + escapeHtml(resume.evidence || "") + "</p>" +
      '<a class="profile-progression-cta profile-resume-primary" href="' + escapeHtml(resume.href) + '" data-resume-kind="' + escapeHtml(resume.kind || "") + '">' +
      escapeHtml(cta) +
      "</a></div></section>";
  }

  function renderTacticsThemesPanel(tactics) {
    const blocks = buildThemeStudyBlocks(tactics);
    if (!blocks.length) return "";
    const items = blocks.map((block) => {
      const percent = block.total && block.total > 0 && Number.isFinite(block.solved)
        ? Math.max(0, Math.min(100, Math.round((block.solved / block.total) * 100)))
        : null;
      const meter = percent === null
        ? ""
        : '<span class="profile-motif-meter" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'
          + percent + '" aria-label="Progression ' + escapeHtml(block.label) + '">'
          + '<span style="width:' + percent + '%"></span></span>';
      const status = block.done ? "terminé" : (block.active ? "en cours" : "ouvert");
      return '<li class="profile-motif-card' + (block.active ? " is-active" : "") + (block.done ? " is-done" : "")
        + '" data-motif-theme="' + escapeHtml(block.theme) + '">'
        + '<div class="profile-motif-body"><strong>' + escapeHtml(block.label) + "</strong>"
        + '<p class="profile-progression-evidence">' + escapeHtml(block.evidence) + " · " + status + "</p>"
        + meter + "</div>"
        + '<a class="profile-progression-cta" href="' + escapeHtml(block.href) + '">'
        + (block.done ? "Revoir le pack" : (block.active ? "Reprendre le pack" : "Ouvrir le pack"))
        + "</a></li>";
    }).join("");
    return '<section class="profile-motif-studies" aria-labelledby="profile-motif-title">'
      + '<div class="profile-progression-heading">'
      + '<h3 id="profile-motif-title">Études de motifs tactiques</h3>'
      + '<p class="profile-progression-lead">Progression par thème à partir des packs réellement ouverts ou validés sur cet appareil (aucun total inventé).</p>'
      + "</div><ul class=\"profile-motif-list\">" + items + "</ul></section>";
  }

  function renderProgressionPanel(report, options) {
    const settings = options || {};
    const limit = Number.isFinite(Number(settings.limit)) ? Number(settings.limit) : 3;
    const data = report || { steps: [], emptyReason: "Données indisponibles.", resume: null };
    const steps = Array.isArray(data.steps) ? data.steps.slice(0, limit) : [];
    const resumeHtml = renderResumeBanner(data.resume);
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const tactics = data.tactics || (storage ? readTacticsProgress(storage) : null);
    const motifsHtml = settings.includeMotifs === false ? "" : renderTacticsThemesPanel(tactics);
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
    return resumeHtml +
      '<section class="profile-progression" aria-labelledby="profile-progression-title">' +
      '<div class="profile-progression-heading">' +
      '<h3 id="profile-progression-title">Prochaines étapes</h3>' +
      '<p class="profile-progression-lead">Priorisées à partir de tes données locales uniquement (diagnostic, routine, thèmes tactiques, radar, erreurs, leçons, analyses).</p>' +
      "</div>" + cards + "</section>" + motifsHtml;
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

  if (typeof window !== "undefined" && typeof document !== "undefined") {
    const bootTopbar = () => {
      try { refreshTopbarResume({}); } catch (_error) { /* ignore */ }
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootTopbar);
    else bootTopbar();
  }

  return {
    KEYS,
    PRIORITY,
    THEME_IDS,
    THEME_LABELS,
    TACTICS_PAGE,
    localDayKey,
    resolveIdentityKey,
    recommendNextSteps,
    syncCheckpoint,
    notifyProgressionUpdated,
    touchCheckpoint,
    getCheckpoint,
    writeCheckpoint,
    clearCheckpoint,
    refreshTopbarResume,
    renderProgressionPanel,
    renderResumeBanner,
    renderTacticsThemesPanel,
    renderProfileRadarSection,
    mountInProfile,
    weakRadarAxes,
    pendingAnalysisCount,
    unfinishedLessons,
    readTacticsProgress,
    buildThemeStudyBlocks,
    resumePuzzleForTheme,
    tacticsHref,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = SupaChessProgressionPath;
if (typeof window !== "undefined") {
  window.SupaChessProgressionPath = SupaChessProgressionPath;
  window.refreshSupaChessTopbarResume = function (options) {
    return SupaChessProgressionPath.refreshTopbarResume(options || {});
  };
}
