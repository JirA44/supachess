(function (global) {
  "use strict";
  const KEY = "supachess_adaptive_elo_v1";
  const MIN = 1320, MAX = 3190, STEP = 50;
  function valid(s) {
    return s && Number.isFinite(Number(s.currentElo)) && Number(s.currentElo) >= MIN && Number(s.currentElo) <= MAX
      && Array.isArray(s.history) && typeof s.autoAdjust === "boolean";
  }
  class AdaptiveEloManager {
    constructor(initialElo) {
      let saved = null;
      try { saved = JSON.parse(global.localStorage.getItem(KEY) || "null"); } catch (_) {}
      this.state = valid(saved) ? saved : { currentElo: Math.max(MIN, Math.min(MAX, Number(initialElo) || 1600)), autoAdjust: true, streak: 0, history: [] };
    }
    recordGameOutcome({ result, accuracyPct, blundersCount = 0 }) {
      if (!["win", "draw", "loss"].includes(result)) throw new Error("Résultat invalide.");
      const accuracy = Number.isFinite(Number(accuracyPct)) ? Math.max(0, Math.min(100, Number(accuracyPct))) : null;
      const blunders = Math.max(0, Number(blundersCount) || 0);
      let delta = result === "win" ? (accuracy >= 80 && blunders === 0 ? 75 : 50)
        : result === "loss" ? (blunders >= 3 ? -75 : -50) : (accuracy !== null && accuracy >= 75 ? 25 : 0);
      this.state.streak = result === "draw" ? 0 : result === "win" ? Math.max(0, this.state.streak) + 1 : Math.min(0, this.state.streak) - 1;
      if (result === "win" && this.state.streak >= 3) delta += 25;
      const previousElo = this.state.currentElo;
      const recommendedElo = Math.max(MIN, Math.min(MAX, Math.round((previousElo + delta) / STEP) * STEP));
      if (this.state.autoAdjust) this.state.currentElo = recommendedElo;
      this.state.history.push({ date: Date.now(), elo: this.state.currentElo, recommendedElo, result, accuracyPct: accuracy, blundersCount: blunders });
      this.state.history = this.state.history.slice(-50);
      this.save();
      this.applyToNextGame();
      return { previousElo, recommendedElo, delta: recommendedElo - previousElo, applied: this.state.autoAdjust };
    }
    applyToNextGame() {
      const select = global.document?.getElementById("sel-elo");
      if (!this.state.autoAdjust || !select || !select.options?.length) return false;
      const options = Array.from(select.options).filter(o => /^\d+$/.test(o.value));
      if (!options.length) return false;
      const chosen = options.reduce((best, option) => Math.abs(Number(option.value) - this.state.currentElo) < Math.abs(Number(best.value) - this.state.currentElo) ? option : best, options[0]);
      select.value = chosen.value;
      global.dispatchEvent(new CustomEvent("supachess:adaptive-elo-updated", { detail: { target: Number(chosen.value), recommended: this.state.currentElo } }));
      return true;
    }
    setAutoAdjust(enabled) { this.state.autoAdjust = Boolean(enabled); this.save(); }
    save() { try { global.localStorage.setItem(KEY, JSON.stringify(this.state)); } catch (_) {} }
    getState() { return JSON.parse(JSON.stringify(this.state)); }
  }
  global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  global.SupaChessUpgrade.AdaptiveEloManager = AdaptiveEloManager;
  global.SupaChessAdaptiveElo = new AdaptiveEloManager();
  global.SupaChessAdaptiveElo.applyToNextGame();
  function renderStatus() {
    const status = global.document?.getElementById("supa-adaptive-elo-status");
    const toggle = global.document?.getElementById("supa-adaptive-elo-toggle");
    const state = global.SupaChessAdaptiveElo.getState();
    if (toggle) toggle.checked = state.autoAdjust;
    if (status) status.textContent = "Elo actuel / prochaine partie : " + state.currentElo + " · " + (state.autoAdjust ? "ajustement automatique activé" : "ajustement automatique désactivé") + " · " + state.history.length + " partie(s) prise(s) en compte.";
  }
  global.document?.addEventListener("DOMContentLoaded", () => {
    const toggle = global.document.getElementById("supa-adaptive-elo-toggle");
    toggle?.addEventListener("change", () => { global.SupaChessAdaptiveElo.setAutoAdjust(toggle.checked); renderStatus(); });
    renderStatus();
  }, { once: true });
  global.addEventListener("supachess:adaptive-elo-updated", renderStatus);
  global.addEventListener("supachess:game-over", () => {
    let games = [];
    try { games = JSON.parse(global.localStorage.getItem("supachess_games") || "[]"); } catch (_) {}
    const game = Array.isArray(games) ? games[games.length - 1] : null;
    if (!game || game.adaptiveEloProcessed || game.manualMode || game.selfPlayMode || game.engineName && !/Stockfish/i.test(game.engineName) || game.abandoned || game.stopped || game.termination) return;
    const color = game.userColor || "w";
    const accuracy = color === "w" ? game.accuracyW : game.accuracyB;
    const result = game.result === "1/2-1/2" ? "draw" : (game.result === (color === "w" ? "1-0" : "0-1") ? "win" : "loss");
    const grades = Array.isArray(game.moveGrades) ? game.moveGrades.filter(g => g.color === color) : [];
    const blunders = grades.filter(g => ["blunder", "error"].includes(g.category)).length;
    const manager = global.SupaChessAdaptiveElo;
    if (!manager || !["win","draw","loss"].includes(result)) return;
    manager.recordGameOutcome({ result, accuracyPct: accuracy, blundersCount: blunders });
    renderStatus();
    game.adaptiveEloProcessed = true;
    try { global.localStorage.setItem("supachess_games", JSON.stringify(games)); } catch (_) {}
  });
})(window);
