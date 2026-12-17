/* Analyse IA après chaque coup — réglable avant le 1er demi-coup, verrouillée ensuite.
   Mode OFF : l’UI live est masquée, mais les notes/accuracy restent calculées
   en silence pour la review de fin de partie. */
"use strict";
(() => {
  const STORAGE_KEY = "supachess-live-move-analysis-v1";

  function loadEnabled() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return true;
      return raw === "true";
    } catch (_) {
      return true;
    }
  }

  function saveEnabled(value) {
    try { localStorage.setItem(STORAGE_KEY, String(Boolean(value))); } catch (_) {}
  }

  class LiveAnalysisController {
    constructor() {
      this.isEnabled = loadEnabled();
      this.isLocked = false;
      this.btn = document.getElementById("btn-toggle-live-analysis");
      this.statusText = document.getElementById("live-analysis-status-text");
      this.box = document.getElementById("supa-live-analysis-box");
      this.bindEvents();
      this.renderState();
      this.syncLivePanels();
    }

    bindEvents() {
      this.btn?.addEventListener("click", () => {
        if (this.isLocked) return;
        this.isEnabled = !this.isEnabled;
        saveEnabled(this.isEnabled);
        this.renderState();
        this.syncLivePanels();
        window.dispatchEvent(new CustomEvent("supachess:live-analysis-change", {
          detail: { enabled: this.isEnabled, locked: this.isLocked },
        }));
      });
    }

    /** Verrouille dès qu’au moins un demi-coup a été joué. */
    lockForOngoingGame() {
      if (this.isLocked) return;
      this.isLocked = true;
      this.renderState();
    }

    /** Déverrouille pour une nouvelle partie (ply === 0). */
    unlockForNewGame() {
      this.isLocked = false;
      this.renderState();
      this.syncLivePanels();
    }

    /**
     * Synchronise le verrou selon le ply courant.
     * @param {number} ply
     * @param {{ gameOver?: boolean }} [opts]
     */
    syncFromPly(ply, opts = {}) {
      const count = Number(ply) || 0;
      if (count >= 1) this.lockForOngoingGame();
      else this.unlockForNewGame();
      this.syncLivePanels(Boolean(opts.gameOver));
    }

    /** true si l’option choisie avant la partie est ON (calcul toujours actif). */
    shouldAnalyzeCurrentMove() {
      return this.isEnabled;
    }

    /** true si l’UI live (bulles, notes sur cases, compteurs) peut s’afficher. */
    shouldShowLiveUi(opts = {}) {
      if (opts.gameOver) return true;
      return this.isEnabled;
    }

    syncLivePanels(gameOver = false) {
      const show = this.shouldShowLiveUi({ gameOver });
      document.documentElement.dataset.liveMoveAnalysis = show ? "on" : "off";
      document.documentElement.dataset.liveMoveAnalysisLocked = this.isLocked ? "true" : "false";
      const gradePanel = document.getElementById("move-grade-panel");
      if (gradePanel) {
        // En OFF pendant la partie : panneau masqué ; révélé en fin de partie.
        gradePanel.hidden = !show && this.isLocked && !gameOver;
        gradePanel.classList.toggle("live-analysis-deferred", !show && this.isLocked && !gameOver);
      }
      const feedback = document.getElementById("move-feedback");
      if (feedback && !show) {
        feedback.classList.add("hidden");
        feedback.replaceChildren();
      }
    }

    renderState() {
      if (!this.btn) return;

      if (this.isLocked) {
        this.btn.disabled = true;
        this.btn.classList.add("is-locked");
        this.btn.classList.toggle("active", this.isEnabled);
        this.btn.setAttribute("aria-pressed", String(this.isEnabled));
        this.btn.title = "Option verrouillée pendant la partie (réglable avant le 1er coup)";
        this.btn.textContent = this.isEnabled
          ? "🔒 Activée (Verrouillée)"
          : "🔒 Désactivée (Verrouillée)";
        if (this.statusText) {
          this.statusText.textContent = this.isEnabled
            ? "Partie en cours : analyse live verrouillée (ON)."
            : "Partie en cours : UI live masquée ; notes enregistrées en silence pour la fin.";
        }
      } else {
        this.btn.disabled = false;
        this.btn.classList.remove("is-locked");
        this.btn.classList.toggle("active", this.isEnabled);
        this.btn.removeAttribute("title");
        this.btn.setAttribute("aria-pressed", String(this.isEnabled));
        this.btn.textContent = this.isEnabled ? "✅ Activée (ON)" : "⛔ Désactivée (OFF)";
        if (this.statusText) {
          this.statusText.textContent = this.isEnabled
            ? "Configurable avant le 1er coup uniquement. Notes après chaque coup."
            : "Configurable avant le 1er coup. OFF = pas d’aide live ; bilan à la fin.";
        }
      }
      if (this.box) this.box.dataset.enabled = String(this.isEnabled);
    }
  }

  const controller = new LiveAnalysisController();
  window.SupaLiveAnalysis = controller;
  window.SupaChessUpgrade = window.SupaChessUpgrade || {};
  window.SupaChessUpgrade.LiveAnalysisController = LiveAnalysisController;
})();
