/* SupaChess — runtime anti-grey auditor. Recolore uniquement les gris neutres visibles. */
(function () {
  "use strict";
  const GRADIENT = "linear-gradient(135deg, #050a1f 0%, #075985 38%, #2563eb 72%, #5b21b6 100%)";
  const TEXT = "#c4e7ff";
  const BORDER = "rgba(56, 189, 248, .62)";
  const isNeutral = (value) => {
    const m = String(value || "").match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
    if (!m) return false;
    const r = Number(m[1]), g = Number(m[2]), b = Number(m[3]);
    const alpha = m[4] === undefined ? 1 : Number(m[4]);
    return alpha > 0.04 && Math.max(r, g, b) - Math.min(r, g, b) <= 50
      && (r + g + b) / 3 > 18 && (r + g + b) / 3 < 238;
  };
  function skipColorAudit(el) {
    return !!(el && el.closest && el.closest("#profile-domain-overview, .position-editor-board, .position-editor-palette, .review-pv-board"));
  }
  function auditElement(el) {
    if (!el || el.nodeType !== 1 || !el.style) return;
    if (skipColorAudit(el)) return;
    let cs;
    try { cs = getComputedStyle(el); } catch (_) { return; }
    if (isNeutral(cs.backgroundColor)) {
      el.style.setProperty("background", GRADIENT, "important");
    }
    if (isNeutral(cs.color)) {
      el.style.setProperty("color", TEXT, "important");
    }
    ["borderTopColor", "borderRightColor", "borderBottomColor", "borderLeftColor", "outlineColor"].forEach((key) => {
      if (isNeutral(cs[key])) {
        const prop = key.replace(/[A-Z]/g, (c) => "-" + c.toLowerCase());
        el.style.setProperty(prop, BORDER, "important");
      }
    });
  }
  function audit(root) {
    if (!root) return;
    if (root.nodeType === 1) auditElement(root);
    if (root.querySelectorAll) root.querySelectorAll("*").forEach(auditElement);
  }
  function start() {
    audit(document.documentElement);
    const observer = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === "childList") record.addedNodes.forEach((node) => audit(node));
        else if (record.target) auditElement(record.target);
      });
    });
    observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "style"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
