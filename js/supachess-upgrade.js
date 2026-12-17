/* supachess-upgrade.js — façade V2 : réutilise les modules existants, comble les gaps.
   Ne rebind PAS clavier / sons / workers. Attache renderEnrichedHistory + PGN enrichi. */
"use strict";

(() => {
  const root = typeof window !== "undefined" ? window : globalThis;
  root.SupaChessUpgrade = root.SupaChessUpgrade || {};
  const U = root.SupaChessUpgrade;
  U.version = "2.0.0-facade";
  U.SITE = "https://jira44.github.io/supachess/";

  /** Délègue sans écraser si déjà défini par enriched-history.js / enriched-pgn.js */
  function ensure(fnName, fallback) {
    if (typeof U[fnName] !== "function" && typeof fallback === "function") {
      U[fnName] = fallback;
    }
  }

  ensure("renderEnrichedHistory", () => {
    if (root.SupaEnrichedHistory?.renderEnrichedHistory) {
      return root.SupaEnrichedHistory.renderEnrichedHistory();
    }
  });
  ensure("buildEnrichedPgnString", (opts) => root.SupaEnrichedPgn?.buildEnrichedPgnString?.(opts) || "");
  ensure("downloadEnrichedPgn", (opts) => root.SupaEnrichedPgn?.downloadEnrichedPgn?.(opts) || null);

  U.pedagogy = () => root.SupaChessMovePedagogy || null;
  U.experimental = () => root.SupaChessExperimentalMoves || null;
  U.typeIds = () => (root.SupaChessMovePedagogy && root.SupaChessMovePedagogy.TYPE_IDS) || [
    "ghost", "probe", "anchored", "dual", "forced", "tactical", "missed",
  ];

  U.classifyMoveAllTags = (input) => {
    const ped = root.SupaChessMovePedagogy;
    if (ped && typeof ped.classifyMoveAllTags === "function") return ped.classifyMoveAllTags(input);
    if (ped && typeof ped.classifyMove === "function") {
      const one = ped.classifyMove(input);
      return {
        tags: one.type ? [one] : [],
        primary: one.type ? one : null,
        type: one.type,
        status: one.status,
        allTypes: one.type ? [one.type] : [],
      };
    }
    return { tags: [], primary: null, type: null, status: "ENGINE_UNAVAILABLE", allTypes: [] };
  };

  // Hook soft : après rendu historique app, rafraîchir le feed enrichi
  U.afterRenderHistory = function afterRenderHistory() {
    try {
      if (typeof U.renderEnrichedHistory === "function") U.renderEnrichedHistory();
    } catch (err) {
      console.warn("SupaChessUpgrade.renderEnrichedHistory failed", err);
    }
  };

  root.dispatchEvent?.(new CustomEvent("supachess:upgrade-ready", { detail: { version: U.version } }));
})();
