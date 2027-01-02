/* Transfert local à usage unique vers la fenêtre d’analyse. */
(() => {
  "use strict";
  const url = new URL(window.location.href);
  if (url.searchParams.get("external-pgn") !== "1") return;
  url.searchParams.delete("external-pgn");
  window.history.replaceState(null, "", url);
  let pgn = "";
  try {
    pgn = window.sessionStorage.getItem(window.SupaExternalAccounts.HANDOFF_KEY) || "";
    window.sessionStorage.removeItem(window.SupaExternalAccounts.HANDOFF_KEY);
  } catch (_) {}
  document.getElementById("sc-tab-analysis-btn")?.click();
  if (typeof reviewStart === "function") reviewStart(pgn.length <= 262144 ? pgn : "");
  if (!pgn) {
    const status = document.getElementById("pgn-file-status");
    if (status) status.textContent = "Aucun PGN à transmettre. Retourne aux comptes externes pour choisir une partie.";
  }
})();
