/* Calibrateur adaptatif Stockfish — paliers UCI 1320→3190 selon résultats. */
"use strict";
(function (global) {
  const ELO_STORAGE_KEY = "supachess_adaptive_elo_v1";

  class AdaptiveEloManager {
    constructor(initialElo = 1600) {
      this.state = this.loadState() || {
        currentElo: initialElo,
        autoAdjust: true,
        streak: 0,
        history: [],
      };
    }

    recordGameOutcome({ result, accuracyPct, blundersCount }) {
      let delta = 0;
      const accuracy = Number(accuracyPct) || 0;
      const blunders = Number(blundersCount) || 0;

      if (result === "win") {
        this.state.streak = this.state.streak > 0 ? this.state.streak + 1 : 1;
        delta = accuracy >= 80 && blunders === 0 ? 75 : 50;
        if (this.state.streak >= 3) delta += 25;
      } else if (result === "loss") {
        this.state.streak = this.state.streak < 0 ? this.state.streak - 1 : -1;
        delta = blunders >= 3 ? -75 : -50;
      } else {
        this.state.streak = 0;
        delta = accuracy >= 75 ? 25 : 0;
      }

      const previousElo = this.state.currentElo;
      const nextElo = Math.max(1320, Math.min(3190, previousElo + delta));
      if (this.state.autoAdjust) this.state.currentElo = nextElo;

      this.state.history.push({
        date: Date.now(),
        elo: this.state.currentElo,
        result,
        accuracyPct: accuracy,
      });
      if (this.state.history.length > 50) this.state.history.shift();
      this.saveState();
      if (this.selectEl && this.state.autoAdjust) this.snapToSelectOptions(this.selectEl);

      return {
        previousElo,
        recommendedElo: nextElo,
        appliedElo: this.state.currentElo,
        delta: nextElo - previousElo,
        uciCommands: this.buildStockfishUciCommands(nextElo),
        coachAdvice: delta > 0
          ? `📈 Niveau en hausse ! Stockfish passe à ${nextElo} Elo pour continuer à te challenger.`
          : delta < 0
            ? `🛡️ Ajustement pédagogique : Stockfish passe à ${nextElo} Elo pour consolider tes automatismes.`
            : `⚖️ Niveau stabilisé à ${nextElo} Elo.`,
      };
    }

    buildStockfishUciCommands(targetElo) {
      if (targetElo >= 3190) return ["setoption name UCI_LimitStrength value false"];
      return [
        "setoption name UCI_LimitStrength value true",
        `setoption name UCI_Elo value ${targetElo}`,
      ];
    }

    getState() {
      return { ...this.state, history: this.state.history.map(entry => ({ ...entry })) };
    }

    setAutoAdjust(enabled) {
      this.state.autoAdjust = Boolean(enabled);
      this.saveState();
    }

    snapToSelectOptions(selectEl) {
      if (!selectEl) return this.state.currentElo;
      const options = Array.from(selectEl.options)
        .map((o) => Number(o.value))
        .filter((n) => Number.isFinite(n) && n > 0)
        .sort((a, b) => a - b);
      if (!options.length) return this.state.currentElo;
      let best = options[0];
      let bestDist = Math.abs(options[0] - this.state.currentElo);
      for (const value of options) {
        const dist = Math.abs(value - this.state.currentElo);
        if (dist < bestDist) { best = value; bestDist = dist; }
      }
      selectEl.value = String(best);
      this.state.currentElo = best;
      this.saveState();
      return best;
    }

    loadState() {
      try { return JSON.parse(global.localStorage.getItem(ELO_STORAGE_KEY)); }
      catch { return null; }
    }

    saveState() {
      try { global.localStorage.setItem(ELO_STORAGE_KEY, JSON.stringify(this.state)); }
      catch (_) {}
    }
  }

  global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  global.SupaChessUpgrade.AdaptiveEloManager = AdaptiveEloManager;
  if (typeof document !== "undefined") {
    const select = document.getElementById("sel-elo");
    const manager = new AdaptiveEloManager(Number(select?.value) || 1600);
    manager.selectEl = select;
    global.SupaChessAdaptiveElo = manager;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = { AdaptiveEloManager };
})(typeof window !== "undefined" ? window : globalThis);
