/* Bilan silencieux quand « Analyse IA après chaque coup » est OFF.
   Pendant la partie : aucun feedback live ; les notes restent dans moveGradeHistory.
   En fin de partie : révèle les 3 moments les plus marquants + saut au demi-coup. */
"use strict";
(() => {
  const CATEGORY_WEIGHT = Object.freeze({
    blunder: 1000,
    error: 700,
    inaccuracy: 400,
    brilliant: 350,
    best: 80,
    "very-good": 40,
    good: 20,
    ok: 10,
    unrated: 0,
  });

  const CATEGORY_LABEL = Object.freeze({
    blunder: "Gaffe",
    error: "Erreur",
    inaccuracy: "Imprécision",
    brilliant: "Brillant",
    best: "Meilleur coup",
    "very-good": "Très bon coup",
    good: "Bon coup",
    ok: "Coup OK",
    unrated: "Non évalué",
  });

  function normalizeCategory(category) {
    if (category === "mistake") return "error";
    return String(category || "unrated");
  }

  function momentScore(entry) {
    const cat = normalizeCategory(entry && entry.category);
    const loss = Number(entry && entry.lossCp);
    const lossPart = Number.isFinite(loss) ? Math.min(800, Math.max(0, loss)) : 0;
    return (CATEGORY_WEIGHT[cat] || 0) + lossPart;
  }

  function isTurningPoint(entry) {
    const cat = normalizeCategory(entry && entry.category);
    if (cat === "blunder" || cat === "error" || cat === "inaccuracy" || cat === "brilliant") return true;
    const loss = Number(entry && entry.lossCp);
    return Number.isFinite(loss) && loss >= 30;
  }

  function resolveSan(ply) {
    try {
      const moves = window.state?.chess?.history?.({ verbose: true }) || [];
      const move = moves[Number(ply) - 1];
      return move?.san || null;
    } catch (_) {
      return null;
    }
  }

  function ensureOutputEl() {
    let el = document.getElementById("supa-deep-coach-output");
    if (el) return el;
    el = document.getElementById("supa-silent-postgame-summary");
    if (el) return el;

    const host = document.getElementById("move-grade-panel")
      || document.getElementById("sc-panel-analysis")
      || document.getElementById("coach-panel")
      || document.body;
    el = document.createElement("section");
    el.id = "supa-deep-coach-output";
    el.className = "supa-silent-postgame panel";
    el.hidden = true;
    el.setAttribute("aria-live", "polite");
    host.appendChild(el);
    return el;
  }

  function jumpToPly(ply) {
    const target = Math.max(0, Math.floor(Number(ply) || 0));
    if (!target) return false;
    try {
      if (typeof window.prepareCurrentGameReplay === "function") {
        if (!window.prepareCurrentGameReplay()) return false;
      }
      if (typeof window.replayGoto === "function") {
        Promise.resolve(window.replayGoto(target)).catch((err) => {
          console.error("SilentPostGame: impossible d’ouvrir le demi-coup", err);
        });
        return true;
      }
    } catch (err) {
      console.error("SilentPostGame jump failed", err);
    }
    return false;
  }

  class SilentPostGameRecorder {
    constructor() {
      /** Préférence OFF figée au premier demi-coup (null = pas encore figée). */
      this.silentLockedChoice = null;
      this.revealed = false;
      this._output = null;
    }

    /** Appelé à chaque nouvelle partie : reset du bilan. */
    resetForNewGame() {
      this.revealed = false;
      this.silentLockedChoice = null;
      this.hide();
    }

    /** Figé la préférence OFF/ON une fois la partie engagée (ply >= 1). */
    lockChoiceFromLiveAnalysis() {
      if (this.silentLockedChoice !== null) return;
      this.silentLockedChoice = window.SupaLiveAnalysis?.isEnabled === false;
    }

    /** true si cette partie joue sans UI live (OFF verrouillé). */
    isSilentMode() {
      if (this.silentLockedChoice !== null) return this.silentLockedChoice;
      return window.SupaLiveAnalysis?.isEnabled === false;
    }

    /** Après évaluation d’un coup : fige le choix OFF et n’affiche rien (grades dans moveGradeHistory). */
    onMoveEvaluated(_detail) {
      this.lockChoiceFromLiveAnalysis();
      if (!this.isSilentMode()) return;
      // UI live déjà masquée par SupaLiveAnalysis ; rien à afficher ici.
    }

    collectTurningPoints(limit = 3) {
      const grades = Array.isArray(window.state?.moveGradeHistory)
        ? window.state.moveGradeHistory
        : [];
      const candidates = grades
        .filter((entry) => entry && Number.isFinite(Number(entry.ply)) && isTurningPoint(entry))
        .map((entry) => ({
          ply: Number(entry.ply),
          color: entry.color === "b" ? "b" : "w",
          category: normalizeCategory(entry.category),
          lossCp: Number.isFinite(Number(entry.lossCp)) ? Number(entry.lossCp) : null,
          san: resolveSan(entry.ply),
          score: momentScore(entry),
        }))
        .sort((a, b) => b.score - a.score || a.ply - b.ply);

      const seen = new Set();
      const top = [];
      for (const moment of candidates) {
        if (seen.has(moment.ply)) continue;
        seen.add(moment.ply);
        top.push(moment);
        if (top.length >= limit) break;
      }
      return top;
    }

    hide() {
      const el = this._output || document.getElementById("supa-deep-coach-output")
        || document.getElementById("supa-silent-postgame-summary");
      if (!el) return;
      el.hidden = true;
      el.classList.remove("is-revealed");
      el.replaceChildren();
    }

    /**
     * Révèle le bilan post-partie (uniquement si OFF était actif pour cette partie).
     * @param {{ reason?: string, message?: string }} [detail]
     */
    reveal(detail = {}) {
      if (!this.isSilentMode()) {
        this.hide();
        return null;
      }
      this.revealed = true;
      const moments = this.collectTurningPoints(3);
      const el = ensureOutputEl();
      this._output = el;
      el.hidden = false;
      el.classList.add("is-revealed");
      el.replaceChildren();

      const title = document.createElement("h2");
      title.className = "supa-silent-postgame-title";
      title.textContent = "Bilan silencieux · moments clés";
      el.appendChild(title);

      const intro = document.createElement("p");
      intro.className = "supa-silent-postgame-intro";
      intro.textContent = detail.message
        || "Analyse live était OFF : voici les 3 moments les plus marquants (notes calculées en silence).";
      el.appendChild(intro);

      if (!moments.length) {
        const empty = document.createElement("p");
        empty.className = "supa-silent-postgame-empty";
        empty.textContent = "Aucun moment critique détecté (pas encore de gaffe / erreur / imprécision / brillant noté).";
        el.appendChild(empty);
      } else {
        const list = document.createElement("ol");
        list.className = "supa-silent-postgame-list";
        for (const moment of moments) {
          const li = document.createElement("li");
          li.className = "supa-silent-postgame-item grade-" + moment.category;
          li.dataset.ply = String(moment.ply);

          const label = document.createElement("span");
          label.className = "supa-silent-postgame-label";
          const moveNo = Math.ceil(moment.ply / 2);
          const side = moment.color === "w" ? "Blancs" : "Noirs";
          const san = moment.san || ("demi-coup #" + moment.ply);
          const lossTxt = moment.lossCp != null
            ? (" · -" + (moment.lossCp / 100).toFixed(2) + " p")
            : "";
          label.textContent = String(moveNo)
            + (moment.color === "w" ? "." : "...")
            + " " + san + " (" + side + ") — "
            + (CATEGORY_LABEL[moment.category] || moment.category)
            + lossTxt;

          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "btn mini supa-silent-postgame-jump";
          btn.textContent = "Aller au coup";
          btn.setAttribute("aria-label", "Aller au demi-coup " + moment.ply);
          btn.addEventListener("click", () => jumpToPly(moment.ply));

          li.appendChild(label);
          li.appendChild(btn);
          list.appendChild(li);
        }
        el.appendChild(list);
      }

      // Ouvre l’onglet Analyse si présent pour rendre le bilan visible.
      try {
        const tabBtn = document.getElementById("sc-tab-analysis-btn");
        if (tabBtn && typeof tabBtn.click === "function") tabBtn.click();
      } catch (_) {}

      window.dispatchEvent(new CustomEvent("supachess:silent-postgame-revealed", {
        detail: { moments, reason: detail.reason || null },
      }));
      return moments;
    }
  }

  const recorder = new SilentPostGameRecorder();
  window.SupaSilentPostGame = recorder;
  window.SupaChessUpgrade = window.SupaChessUpgrade || {};
  window.SupaChessUpgrade.SilentPostGameRecorder = SilentPostGameRecorder;

  window.addEventListener("supachess:player-move-evaluated", (ev) => {
    recorder.onMoveEvaluated(ev.detail || {});
  });
  window.addEventListener("supachess:game-over", (ev) => {
    // Laisse le rendu move-grade / sync lock se faire, puis révèle.
    setTimeout(function () { recorder.reveal(ev.detail || {}); }, 0);
  });
})();
