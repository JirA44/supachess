/* redemption-challenge.js — « Défi de Rédemption ».
   Le défi repart des erreurs RÉELLES du joueur (parties enregistrées avec
   notes de demi-coups) : on rejoue la position exacte avant la faute, le
   Bouclier Anti-Gaffe est activé, les menaces sont affichées et le joueur
   doit réussir 6 demi-coups de qualité. Exportable en CommonJS. */
"use strict";
const SupaChessRedemptionChallenge = (() => {
  const GAMES_KEY = "supachess_games";
  const REQUIRED_GOOD_MOVES = 6;
  const ERROR_CATEGORIES = new Set(["error", "mistake", "blunder"]);
  const GOOD_CATEGORIES = new Set(["brilliant", "best", "very-good", "good"]);

  function chessConstructor() {
    if (typeof Chess !== "undefined" && typeof Chess === "function") return Chess;
    if (typeof globalThis !== "undefined" && typeof globalThis.Chess === "function") return globalThis.Chess;
    return null;
  }

  /* Nettoie un PGN (entêtes, commentaires, variantes, NAG, numéros). */
  function stripPgn(pgn) {
    return String(pgn || "")
      .replace(/^\s*\[[^\]]*\]\s*$/gm, " ")
      .replace(/\{[^}]*\}/g, " ")
      .replace(/;[^\n]*/g, " ")
      .replace(/\([^()]*\)/g, " ")
      .replace(/\$\d+/g, " ")
      .replace(/\d+\.(\.\.)?/g, " ")
      .replace(/\be\.p\./gi, " ")
      .replace(/\b(1-0|0-1|1\/2-1\/2|\*)\b/g, " ");
  }

  /* Rejoue un PGN et renvoie les demi-coups avec la position AVANT chaque coup. */
  function parsePgnMoves(pgn) {
    const Ctor = chessConstructor();
    if (!Ctor) return [];
    const tokens = stripPgn(pgn).split(/\s+/).filter(Boolean);
    const moves = [];
    let chess;
    try { chess = new Ctor(); } catch (_error) { return []; }
    for (const token of tokens) {
      const fenBefore = chess.fen();
      let played = null;
      try { played = chess.move(token); } catch (_error) { played = null; }
      if (!played) continue;
      const uci = played.from + played.to + (played.promotion ? played.promotion : "");
      moves.push({
        san: played.san || token,
        token,
        from: played.from,
        to: played.to,
        uci,
        promotion: played.promotion || null,
        color: played.color,
        fenBefore,
        fenAfter: chess.fen(),
      });
    }
    return moves;
  }

  function loadSavedGames(storage) {
    try {
      const raw = (storage && storage.getItem(GAMES_KEY)) || "[]";
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_error) {
      return [];
    }
  }

  /* Construit les défis à partir des erreurs notées des parties enregistrées. */
  function buildChallenges(games, options) {
    const settings = options || {};
    const limit = Number(settings.limit) || 3;
    const minLoss = Number.isFinite(Number(settings.minLossCp)) ? Number(settings.minLossCp) : 100;
    const candidates = [];
    for (const game of Array.isArray(games) ? games : []) {
      if (!game) continue;
      const grades = Array.isArray(game.moveGrades) ? game.moveGrades : [];
      if (!grades.length) continue;
      const moves = parsePgnMoves(game.pgn);
      if (!moves.length) continue;
      for (const grade of grades) {
        if (!grade) continue;
        const ply = Number(grade.ply);
        if (!Number.isInteger(ply) || ply < 1 || ply > moves.length) continue;
        const move = moves[ply - 1];
        const loss = Number(grade.lossCp);
        const isError = ERROR_CATEGORIES.has(grade.category) || (Number.isFinite(loss) && loss >= minLoss);
        if (!isError) continue;
        candidates.push({
          gameId: game.id || null,
          date: game.date || null,
          ply,
          color: grade.color || move.color,
          san: move.san,
          uci: move.uci,
          fenBefore: move.fenBefore,
          lossCp: Number.isFinite(loss) ? loss : null,
          category: grade.category || "error",
          label: grade.category === "blunder" ? "Gaffe" : grade.category === "mistake" ? "Erreur" : "Erreur",
        });
      }
    }
    candidates.sort((a, b) => (b.lossCp === null ? -1 : b.lossCp) - (a.lossCp === null ? -1 : a.lossCp));
    const seen = new Set();
    const challenges = [];
    for (const candidate of candidates) {
      const key = candidate.fenBefore + "|" + candidate.ply;
      if (seen.has(key)) continue;
      seen.add(key);
      challenges.push(candidate);
      if (challenges.length >= limit) break;
    }
    return { challenges, considered: candidates.length, source: "saved-games" };
  }

  /* Progression : combien de demi-coups de qualité ont été réussis. */
  function evaluateProgress(entries, options) {
    const settings = options || {};
    const required = Number(settings.required) || REQUIRED_GOOD_MOVES;
    const list = Array.isArray(entries) ? entries : [];
    const good = list.filter((entry) => entry && GOOD_CATEGORIES.has(entry.category)).length;
    return {
      total: list.length,
      good,
      required,
      remaining: Math.max(0, required - good),
      success: good >= required,
    };
  }

  function describeChallenge(challenge) {
    if (!challenge) return "Défi indisponible.";
    const loss = challenge.lossCp === null ? null : `${(challenge.lossCp / 100).toFixed(2)} pion(s)`;
    const side = challenge.color === "w" ? "Blancs" : "Noirs";
    return `Défi ${challenge.label || "Erreur"} — ${side}, demi-coup ${challenge.ply} (${challenge.san})${loss ? ` · perte ${loss}` : ""}. Réussis ${REQUIRED_GOOD_MOVES} demi-coups de qualité.`;
  }

  /* ── Interface ─────────────────────────────────────────────────────── */

  function initRedemptionChallenge(options) {
    if (typeof document === "undefined") return null;
    const settings = options || {};
    const storage = settings.storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const button = document.getElementById("btn-redemption-challenge");
    const panel = document.getElementById("redemption-challenge-panel");
    const status = document.getElementById("redemption-challenge-status");
    const progress = document.getElementById("redemption-challenge-progress");
    const nextButton = document.getElementById("btn-redemption-next");
    const quitButton = document.getElementById("btn-redemption-quit");
    if (!button || !panel) return null;

    let challenges = [];
    let index = -1;
    let baseline = 0;
    let watcher = 0;

    function setStatus(text) {
      if (status) status.textContent = text;
    }

    function setProgress(text) {
      if (progress) progress.textContent = text;
    }

    function stopWatcher() {
      if (watcher) clearInterval(watcher);
      watcher = 0;
    }

    function gameState() {
      return typeof state !== "undefined" ? state : (typeof window !== "undefined" ? window.SupaChessGameState || null : null);
    }

    function currentChallenge() {
      return index >= 0 && index < challenges.length ? challenges[index] : null;
    }

    function applyPosition(challenge) {
      const game = gameState();
      if (!game || !game.chess || typeof game.chess.load !== "function") return false;
      game.chess.load(challenge.fenBefore);
      game.userColor = challenge.color;
      game.moveGradeHistory = [];
      if (typeof boardUI !== "undefined" && boardUI) {
        boardUI.setFlipped(challenge.color === "b");
        boardUI.lastMove = null;
        boardUI.engineArrows = [];
        boardUI.render(game.chess);
      }
      const shield = typeof window !== "undefined" ? window.SupaChessAntiBlunderShield : null;
      if (shield && typeof shield.setEnabled === "function") {
        shield.setEnabled(true);
        if (typeof shield.renderToggle === "function") shield.renderToggle();
      }
      if (typeof settings.onStart === "function") settings.onStart(challenge, game);
      return true;
    }

    function watchProgress() {
      stopWatcher();
      watcher = setInterval(() => {
        const game = gameState();
        if (!game || !Array.isArray(game.moveGradeHistory)) return;
        const entries = game.moveGradeHistory.slice(baseline);
        const report = evaluateProgress(entries, { required: settings.required || REQUIRED_GOOD_MOVES });
        setProgress(`Demi-coups de qualité réussis : ${report.good}/${report.required}.`);
        if (report.success) {
          setStatus("Défi réussi. Passe au défi suivant ou quitte le défi.");
          stopWatcher();
          if (typeof settings.onSuccess === "function") settings.onSuccess(currentChallenge(), report);
        }
      }, 500);
    }

    function startChallenge(indexToStart) {
      const challenge = challenges[indexToStart];
      if (!challenge) return false;
      index = indexToStart;
      panel.hidden = false;
      setStatus(describeChallenge(challenge));
      setProgress("Demi-coups de qualité réussis : 0/" + (settings.required || REQUIRED_GOOD_MOVES) + ".");
      if (!applyPosition(challenge)) {
        setStatus("Impossible de charger la position du défi.");
        return false;
      }
      const game = gameState();
      baseline = game && Array.isArray(game.moveGradeHistory) ? game.moveGradeHistory.length : 0;
      watchProgress();
      return true;
    }

    button.addEventListener("click", () => {
      const games = loadSavedGames(storage);
      const built = buildChallenges(games, { limit: settings.limit || 3 });
      challenges = built.challenges;
      if (!challenges.length) {
        panel.hidden = false;
        setStatus("Aucune erreur notée disponible : joue une partie analysée par Stockfish pour générer ton Défi de Rédemption.");
        setProgress("");
        return;
      }
      startChallenge(0);
    });

    nextButton?.addEventListener("click", () => {
      if (index + 1 < challenges.length) startChallenge(index + 1);
      else setStatus("Plus aucun défi disponible dans tes parties enregistrées.");
    });

    quitButton?.addEventListener("click", () => {
      stopWatcher();
      panel.hidden = true;
      index = -1;
      setStatus("");
      setProgress("");
    });

    return { startChallenge, buildChallenges: () => challenges, stopWatcher };
  }

  return {
    GAMES_KEY,
    REQUIRED_GOOD_MOVES,
    stripPgn,
    parsePgnMoves,
    loadSavedGames,
    buildChallenges,
    evaluateProgress,
    describeChallenge,
    initRedemptionChallenge,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessRedemptionChallenge;
if (typeof window !== "undefined") {
  window.SupaChessRedemptionChallenge = SupaChessRedemptionChallenge;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { window.SupaChessRedemptionPanel = SupaChessRedemptionChallenge.initRedemptionChallenge(); });
    else window.SupaChessRedemptionPanel = SupaChessRedemptionChallenge.initRedemptionChallenge();
  }
}
