"use strict";
/* Pendant le diagnostic : 1 missclick (annulation) autorisé par partie.
   Ne bloque plus l’undo à 0 — laisse syncUndoButton appliquer la limite UNDO_LIMIT_PER_GAME.
   Les parties « sans aide » restent sans annulation. */
(() => {
  const key = "supachess-level-diagnostic";
  const unassistedOnly = () => {
    if (window.SupaChessIsCorrectionExercise?.()) return false;
    try { return Boolean(window.SupaChessIsUnassistedGame?.()); }
    catch (_) { return false; }
  };
  const sync = () => {
    const button = document.getElementById("btn-undo");
    if (!button) return;
    if (unassistedOnly()) {
      button.disabled = true;
      button.title = "Indisponible pendant une partie sans aide";
      return;
    }
    if (typeof window.SupaChessSyncUndoButton === "function") {
      window.SupaChessSyncUndoButton();
    }
  };
  sync();
  window.addEventListener("storage", e => { if (e.key === key) sync(); });
  window.addEventListener("supachess:level-diagnostic-change", sync);
  window.addEventListener("supachess:unassisted-mode-change", sync);
  window.addEventListener("supachess:correction-mode-change", sync);
  document.addEventListener("supachess:level-diagnostic-change", sync);
  document.addEventListener("supachess:unassisted-mode-change", sync);
  document.addEventListener("supachess:correction-mode-change", sync);
  const banner = document.getElementById("level-diagnostic-banner");
  if (banner && typeof MutationObserver === "function")
    new MutationObserver(sync).observe(banner, { childList: true, characterData: true, subtree: true });
  document.addEventListener("click", e => {
    if (!e.target.closest?.("#btn-undo")) return;
    if (unassistedOnly()) {
      e.preventDefault();
      e.stopImmediatePropagation();
      sync();
    }
  }, true);
})();
