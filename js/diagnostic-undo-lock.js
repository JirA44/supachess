"use strict";
/* Sync du bouton Annuler selon la matrice des types de partie
   (diag = 1 missclick ; modes fair sans aide = 0 ; loisir = 1). */
(() => {
  const key = "supachess-level-diagnostic";
  const sync = () => {
    if (typeof window.SupaChessSyncUndoButton === "function") {
      window.SupaChessSyncUndoButton();
      return;
    }
    const button = document.getElementById("btn-undo");
    if (!button) return;
    const limit = typeof window.SupaChessGetUndoLimit === "function" ? window.SupaChessGetUndoLimit() : 1;
    if (limit <= 0) {
      button.disabled = true;
      button.title = window.SupaChessGameTypeAids?.lockReasonFr?.() || "Aucune annulation pour ce type de partie";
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
})();
