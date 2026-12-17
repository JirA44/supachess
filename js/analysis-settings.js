/* Préférences d’analyse SupaChess — stockées localement. */
"use strict";
(() => {
  const STORAGE_KEY = "supachess-analysis-preferences-v1";
  const MULTIPV_STORAGE_KEY = "supachess-analysis-multipv-v1";
  /* Surface d'usage (B8) : en jeu on limite le moteur à 1 ligne MultiPV,
     en analyse (leçons, relecture) on garde les 4 lignes. */
  const surface = (() => {
    const declared = document.body?.dataset?.analysisSurface || document.documentElement?.dataset?.analysisSurface || "";
    if (declared === "game" || declared === "analysis") return declared;
    return document.getElementById("board") ? "game" : "analysis";
  })();
  const defaults = { showAcpl:true, detailedMetrics:true, showArrows:true, showMoveTypes:true, multiPv: 4 };
  function loadMultiPv() {
    try {
      const scoped = localStorage.getItem(MULTIPV_STORAGE_KEY + ":" + surface);
      if (scoped !== null) {
        const value = Number(scoped);
        // L’ancien défaut en jeu était 1 : le traiter comme un ancien défaut,
        // pas comme une préférence explicite, afin de passer au Top 4.
        if (Number.isFinite(value) && value >= 2) return Math.max(2, Math.min(4, Math.round(value)));
      }
      // Migration : un choix explicite fait avant le réglage par surface est conservé,
      // l'ancienne valeur par défaut (4) est remplacée par le nouveau défaut de surface.
      const legacy = Number(JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}").multiPv);
      if (Number.isFinite(legacy) && legacy >= 2 && legacy <= 4 && legacy !== 4) return legacy;
    } catch (_) {}
    return defaults.multiPv;
  }
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        showAcpl: typeof saved.showAcpl === "boolean" ? saved.showAcpl : defaults.showAcpl,
        detailedMetrics: typeof saved.detailedMetrics === "boolean" ? saved.detailedMetrics : defaults.detailedMetrics,
        showArrows: typeof saved.showArrows === "boolean" ? saved.showArrows : defaults.showArrows,
        showMoveTypes: typeof saved.showMoveTypes === "boolean" ? saved.showMoveTypes : defaults.showMoveTypes,
        multiPv: loadMultiPv()
      };
    } catch (_) { return { ...defaults }; }
  }
  let preferences = load();
  function save() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      saved.showAcpl = preferences.showAcpl;
      saved.detailedMetrics = preferences.detailedMetrics;
      saved.showArrows = preferences.showArrows;
      saved.showMoveTypes = preferences.showMoveTypes;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (_) {}
    try { localStorage.setItem(MULTIPV_STORAGE_KEY + ":" + surface, String(preferences.multiPv)); } catch (_) {}
  }
  function trainingAidsLocked() {
    if (window.SupaChessIsCorrectionExercise?.()) return false;
    if (typeof window.SupaChessPreMoveAidsAllowed === "function") return !window.SupaChessPreMoveAidsAllowed();
    let diagnosticActive = false;
    try { diagnosticActive = Boolean(JSON.parse(localStorage.getItem("supachess-level-diagnostic") || "null")?.active); } catch (_) {}
    try {
      return diagnosticActive || Boolean(window.SupaChessIsUnassistedGame?.()) || sessionStorage.getItem("supachess-unassisted-game-active-v1") === "true";
    } catch (_) { return diagnosticActive || Boolean(window.SupaChessIsUnassistedGame?.()); }
  }
  function isCorrectionExercise() { return Boolean(window.SupaChessIsCorrectionExercise?.()); }
  function sync() { render(); window.SupaChessRenderBoard?.(); }
  function postMoveTypesAllowed() {
    if (typeof window.SupaChessPostMoveAnalysisAllowed === "function") {
      try { return Boolean(window.SupaChessPostMoveAnalysisAllowed()); } catch (_) { return true; }
    }
    return true;
  }
  function render() {
    const root = document.documentElement;
    root.dataset.showAcpl = String(preferences.showAcpl);
    root.dataset.detailedMetrics = String(preferences.detailedMetrics);
    root.dataset.engineArrows = String(preferences.showArrows && !trainingAidsLocked());
    root.dataset.showMoveTypes = String(preferences.showMoveTypes && postMoveTypesAllowed());
    document.querySelectorAll(".analysis-toggle[data-setting]").forEach(button => {
      const value = Boolean(preferences[button.dataset.setting]);
      let effectiveValue = value;
      let locked = false;
      if (button.dataset.setting === "showArrows" && trainingAidsLocked()) {
        effectiveValue = false;
        locked = true;
      }
      // showMoveTypes = affichage POST-coup : pas verrouillé par le fair pré-coup ;
      // seulement masqué si la matrice interdit toute analyse post-coup.
      if (button.dataset.setting === "showMoveTypes" && !postMoveTypesAllowed()) {
        effectiveValue = false;
        locked = true;
      }
      button.setAttribute("aria-checked", String(effectiveValue));
      button.setAttribute("aria-pressed", String(effectiveValue));
      button.disabled = locked;
      if (locked && button.dataset.setting === "showArrows") {
        button.title = window.SupaChessGameTypeAids?.lockReasonFr?.() || "Flèches désactivées pour ce type de partie";
      } else if (locked && button.dataset.setting === "showMoveTypes") {
        button.title = "Types de coups masqués : ce type de partie n’autorise pas l’analyse après coup.";
      } else if (button.dataset.setting === "showArrows" || button.dataset.setting === "showMoveTypes") {
        button.removeAttribute("title");
      }
    });
    const slider = document.getElementById("analysis-multipv");
    const output = document.getElementById("analysis-multipv-value");
    if (slider) slider.value = String(preferences.multiPv);
    if (output) output.textContent = String(preferences.multiPv);
  }
  function update(key, value) {
    if (key === "showArrows" && trainingAidsLocked() && Boolean(value)) return;
    if (key === "showMoveTypes" && !postMoveTypesAllowed() && Boolean(value)) return;
    if (key === "multiPv") preferences.multiPv = Math.max(1, Math.min(4, Number(value) || defaults.multiPv));
    else if (Object.prototype.hasOwnProperty.call(defaults, key) && key !== "multiPv") preferences[key] = Boolean(value);
    else return;
    save(); render();
    window.dispatchEvent(new CustomEvent("supachess-analysis-preferences-change", { detail: { ...preferences } }));
    if (key === "showArrows") {
      if (preferences.showArrows && !isCorrectionExercise()) window.gamesMarkTrainingAidUsed?.();
      window.SupaChessRenderBoard?.();
    }
    if (key === "multiPv") window.SupaChessReanalyze?.();
  }
  const api = {
    get: () => ({ ...preferences }),
    getMultiPv: () => preferences.multiPv,
    showArrows: () => preferences.showArrows && !trainingAidsLocked(),
    showAcpl: () => preferences.showAcpl,
    detailedMetrics: () => preferences.detailedMetrics,
    showMoveTypes: () => preferences.showMoveTypes && postMoveTypesAllowed(),
    set: update
  };
  window.SupaAnalysisSettings = api;
  document.getElementById("analysis-preferences")?.addEventListener("click", event => {
    const button = event.target.closest(".analysis-toggle[data-setting]");
    if (!button) return;
    const key = button.dataset.setting;
    if (key === "showArrows" && trainingAidsLocked()) return;
    update(key, !preferences[key]);
    if (key === "showArrows") {
      if (preferences.showArrows && !isCorrectionExercise()) window.gamesMarkTrainingAidUsed?.();
      window.SupaChessRenderBoard?.();
    }
  });
  const multipvSlider = document.getElementById("analysis-multipv");
  multipvSlider?.addEventListener("input", event => {
    preferences.multiPv = Math.max(1, Math.min(4, Number(event.target.value) || 1));
    save(); render();
  });
  multipvSlider?.addEventListener("change", () => window.SupaChessReanalyze?.());
  document.addEventListener("supachess:correction-mode-change", sync);
  document.addEventListener("supachess:level-diagnostic-change", sync);
  document.addEventListener("supachess:unassisted-mode-change", sync);
  window.addEventListener("supachess:correction-mode-change", sync);
  window.addEventListener("supachess:level-diagnostic-change", sync);
  window.addEventListener("supachess:unassisted-mode-change", sync);
  render();
})();
