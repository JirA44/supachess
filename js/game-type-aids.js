/* Aides selon le type de partie — matrice produit SupaChess.
   Principe : les aides pré-coup faussent le résultat dans les modes fair / mesurés.
   Analyse après un demi-coup déjà joué = autorisée quand la politique le dit.
   Framing : « aides selon type de partie », jamais « anti-triche ». */
"use strict";

(() => {
  /**
   * Inventaire des types de partie connus (plateau principal + réservés).
   * preMoveAids     : bulles, points chauds/froids, flèches, coaching pré-coup, calques, sonde, barre d’éval (sauf evalBarOverride)
   * postMoveAnalysis: note / feedback APRÈS le demi-coup joué
   * missclickLimit  : annulations autorisées par partie (null = hors partie / revue)
   * fairPlay        : résultat doit rester mesurable / comparable
   * evalBarOverride : autorise la barre d’éval même si preMoveAids=false (ex. Supa vs Supa spectateur)
   */
  const MATRIX = Object.freeze({
    diagnostic: {
      id: "diagnostic",
      label: "Diagnostic de niveau",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: true,
      missclickLimit: 1,
      evalBarOverride: false,
    },
    vs_human: {
      id: "vs_human",
      label: "Contre un autre joueur (humain / PvP)",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: true, // OK seulement après le demi-coup joué ; rien avant le prochain
      missclickLimit: 0,
      evalBarOverride: false,
    },
    vs_engine_unassisted: {
      id: "vs_engine_unassisted",
      label: "Contre le moteur sans aide (classé / mesuré)",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: false,
      missclickLimit: 0,
      evalBarOverride: false,
    },
    self_play: {
      id: "self_play",
      label: "Contre soi-même",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: false,
      missclickLimit: 0,
      evalBarOverride: false,
    },
    supa_vs_supa: {
      id: "supa_vs_supa",
      label: "Supa contre Supa",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: true,
      missclickLimit: 0,
      evalBarOverride: true,
    },
    manual: {
      id: "manual",
      label: "Saisie manuelle des coups",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: false,
      missclickLimit: 0,
      evalBarOverride: false,
    },
    vs_engine_leisure: {
      id: "vs_engine_leisure",
      label: "Contre le moteur · loisir / entraînement",
      fairPlay: false,
      preMoveAids: true,
      postMoveAnalysis: true,
      missclickLimit: 1,
      evalBarOverride: false,
    },
    training: {
      id: "training",
      label: "Partie d’entraînement (routine)",
      fairPlay: false,
      preMoveAids: true,
      postMoveAnalysis: true,
      missclickLimit: 1,
      evalBarOverride: false,
    },
    review: {
      id: "review",
      label: "Revue / analyse libre",
      fairPlay: false,
      preMoveAids: true,
      postMoveAnalysis: true,
      missclickLimit: null,
      evalBarOverride: false,
    },
    correction: {
      id: "correction",
      label: "Exercice de correction",
      fairPlay: false,
      preMoveAids: true,
      postMoveAnalysis: true,
      missclickLimit: null,
      evalBarOverride: false,
    },
    puzzle: {
      id: "puzzle",
      label: "Puzzle / tactique classée",
      fairPlay: true,
      preMoveAids: false,
      postMoveAnalysis: false,
      missclickLimit: 0,
      evalBarOverride: false,
    },
    lesson: {
      id: "lesson",
      label: "Leçon / parcours pédagogique",
      fairPlay: false,
      preMoveAids: true,
      postMoveAnalysis: true,
      missclickLimit: null,
      evalBarOverride: false,
    },
  });

  function readDiagnosticActive() {
    try {
      const diagnostic = JSON.parse(localStorage.getItem("supachess-level-diagnostic") || "null");
      return Boolean(diagnostic && diagnostic.active);
    } catch (_) {
      return false;
    }
  }

  function readContext() {
    const game = (typeof window !== "undefined" && window.SupaChessGameState) || (typeof state !== "undefined" ? state : null);
    const correction = Boolean(typeof window !== "undefined" && window.SupaChessIsCorrectionExercise?.());
    let review = false;
    try {
      const reviewState = typeof window !== "undefined" ? window.reviewState : null;
      review = Boolean(reviewState && (reviewState.displayActive || reviewState.running || reviewState.returnState || reviewState.exercise));
    } catch (_) {}
    const gameMode = game && game.gameMode ? String(game.gameMode) : "vs-engine";
    const unassisted = Boolean(game && game.unassistedGame);
    let manual = false;
    try {
      manual = typeof window !== "undefined" && typeof window.SupaChessIsManualMode === "function"
        ? Boolean(window.SupaChessIsManualMode())
        : (typeof document !== "undefined" && document.getElementById("sel-elo")?.value === "manual");
    } catch (_) {}
    return {
      correction,
      review,
      diagnostic: readDiagnosticActive() && !correction,
      gameMode,
      unassisted,
      manual,
    };
  }

  function resolveCurrentGameType(extra) {
    const ctx = { ...readContext(), ...(extra || {}) };
    if (ctx.correction) return "correction";
    if (ctx.review) return "review";
    if (ctx.diagnostic) return "diagnostic";
    if (ctx.gameMode === "vs-human" || ctx.gameMode === "human" || ctx.gameMode === "pvp" || ctx.gameMode === "online") {
      return "vs_human";
    }
    if (ctx.gameMode === "self-play") return "self_play";
    if (ctx.gameMode === "supa-vs-supa") return "supa_vs_supa";
    if (ctx.manual) return "manual";
    if (ctx.unassisted) return "vs_engine_unassisted";
    if (ctx.gameMode === "training") return "training";
    return "vs_engine_leisure";
  }

  function aidsPolicyForGameType(type) {
    const policy = MATRIX[type] || MATRIX.vs_engine_leisure;
    return { ...policy };
  }

  function aidsAllowedForGameType(type) {
    return Boolean(aidsPolicyForGameType(type).preMoveAids);
  }

  function isFairPlayMode(type) {
    const id = type || resolveCurrentGameType();
    return Boolean(aidsPolicyForGameType(id).fairPlay);
  }

  function currentAidsPolicy(extra) {
    return aidsPolicyForGameType(resolveCurrentGameType(extra));
  }

  function preMoveAidsAllowed(extra) {
    return Boolean(currentAidsPolicy(extra).preMoveAids);
  }

  function postMoveAnalysisAllowed(extra) {
    return Boolean(currentAidsPolicy(extra).postMoveAnalysis);
  }

  function evalBarAllowed(extra) {
    const policy = currentAidsPolicy(extra);
    if (policy.evalBarOverride) return true;
    return Boolean(policy.preMoveAids);
  }

  function getMissclickLimit(extra) {
    const limit = currentAidsPolicy(extra).missclickLimit;
    return limit == null ? 1 : Number(limit);
  }

  function lockReasonFr(extra) {
    const policy = currentAidsPolicy(extra);
    if (policy.preMoveAids) return "";
    return "Aides pré-coup désactivées pour ce type de partie (« " + policy.label + " »).";
  }

  const api = {
    MATRIX,
    resolveCurrentGameType,
    aidsPolicyForGameType,
    aidsAllowedForGameType,
    isFairPlayMode,
    currentAidsPolicy,
    preMoveAidsAllowed,
    postMoveAnalysisAllowed,
    evalBarAllowed,
    getMissclickLimit,
    lockReasonFr,
  };

  if (typeof window !== "undefined") {
    window.SupaChessGameTypeAids = api;
    window.SupaChessAidsAllowedForGameType = aidsAllowedForGameType;
    window.SupaChessIsFairPlayMode = isFairPlayMode;
    window.SupaChessPreMoveAidsAllowed = preMoveAidsAllowed;
    window.SupaChessPostMoveAnalysisAllowed = postMoveAnalysisAllowed;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
