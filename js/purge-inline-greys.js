/* Filet de sécurité : convertit les fonds gris inline / calculés en dégradé bleu nuit. */
"use strict";
(() => {
  function isGreyRgb(r, g, b) {
    return Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r > 18 && r < 235;
  }

  function purgeInlineGreys(root) {
    const scope = root && root.querySelectorAll ? root : document;
    const nodes = scope.querySelectorAll ? scope.querySelectorAll("*") : [];
    nodes.forEach((el) => {
      if (!el || el.nodeType !== 1) return;
      if (el.closest(".position-editor-board, .position-editor-palette, .review-pv-board")) return;
      let bg = "";
      try { bg = getComputedStyle(el).backgroundColor; } catch (_) { return; }
      const match = String(bg || "").match(/^rgba?\((\d+),\s*(\d+),\s*(\d+)/);
      if (!match) return;
      const r = Number(match[1]);
      const g = Number(match[2]);
      const b = Number(match[3]);
      if (!isGreyRgb(r, g, b)) return;
      el.style.background = "linear-gradient(135deg, #050a1f 0%, #1d4ed8 100%)";
      el.style.color = "#ffffff";
    });
  }

  window.SupaChessPurgeGreys = purgeInlineGreys;
  window.addEventListener("DOMContentLoaded", () => purgeInlineGreys(document));
  // Re-passe après rendu dynamique (thèmes, bulles, etc.)
  window.addEventListener("supachess:appearance-change", () => purgeInlineGreys(document));
})();
