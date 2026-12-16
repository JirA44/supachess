(function (global) {
  "use strict";
  const NS = global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  const $ = (id) => global.document && global.document.getElementById(id);
  let turnStartedAt = 0, hints = null, hintStep = 0;
  const moveDurations = new Map();
  const escapeHtml = (s) => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function ensurePanel() {
    const coach = $("coach-panel");
    if (!coach) return;
    if ($("supa-brain-panel")) {
      const existingButton = $("btn-next-hint");
      if (existingButton && !existingButton.dataset.supaBound) { existingButton.dataset.supaBound = "1"; existingButton.addEventListener("click", revealNextHint); }
      return;
    }
    const panel = global.document.createElement("section");
    panel.id = "supa-brain-panel";
    panel.className = "supa-brain-panel";
    panel.innerHTML = '<strong id="supa-brain-summary">Coach stratégique Supa</strong><div id="supa-brain-insights" class="supa-brain-insights" aria-live="polite"></div><div id="supa-progressive-hints" hidden><p id="supa-hint-display" aria-live="polite"></p><button id="btn-next-hint" class="btn" type="button">💡 Demander un indice progressif (1/3)</button></div>';
    const anchor = $("supa-learning-profile");
    (anchor || coach.querySelector(".coach-actions") || coach).insertAdjacentElement("afterend", panel);
    const button = $("btn-next-hint"); if (button && !button.dataset.supaBound) { button.dataset.supaBound = "1"; button.addEventListener("click", revealNextHint); }
  }
  function revealNextHint() {
    if (!hints || hintStep >= 3) return;
    hintStep++;
    const display = $("supa-hint-display"), button = $("btn-next-hint");
    const text = hints[hintStep - 1] || "";
    const line = global.document.createElement("p");
    line.textContent = text;
    display?.appendChild(line);
    if (button) {
      button.textContent = hintStep === 1 ? "💡 Demander un indice progressif (2/3)" : hintStep === 2 ? "💡 Révéler le coup exact (3/3)" : "✅ Tous les indices affichés";
      button.disabled = hintStep === 3;
    }
  }
  function startPlayerTurnTimer(detail) {
    if (detail && detail.color && detail.color !== "w" && detail.color !== "b") return;
    turnStartedAt = global.performance && performance.now ? performance.now() : Date.now();
  }
  function onPlayerMoveEvaluated(detail) {
    if (!detail || !detail.fenBefore || !NS || !global.SupaCoachBrain) return null;
    const now = global.performance && performance.now ? performance.now() : Date.now();
    let durationSec = Number.isFinite(Number(detail.moveDurationSec)) ? Number(detail.moveDurationSec) : null;
    if (durationSec === null && detail.ply != null && moveDurations.has(detail.ply)) durationSec = moveDurations.get(detail.ply);
    if (durationSec === null) durationSec = turnStartedAt ? Math.max(0, (now - turnStartedAt) / 1000) : null;
    if (detail.ply != null && durationSec !== null) moveDurations.set(detail.ply, durationSec);
    while (moveDurations.size > 12) moveDurations.delete(moveDurations.keys().next().value);
    let analysis;
    try { analysis = global.SupaChessBrain.analyze(detail.fenBefore, { color: detail.color || "w" }); }
    catch (_) { return null; }
    ensurePanel();
    const summary = $("supa-brain-summary"), host = $("supa-brain-insights");
    if (summary) summary.textContent = analysis.summary + (durationSec !== null ? " Temps de réflexion : " + durationSec.toFixed(1) + " s." : "");
    if (host) {
      host.replaceChildren();
      analysis.findings.forEach(item => {
        const badge = global.document.createElement("div");
        badge.className = "supa-brain-insight";
        const title = global.document.createElement("strong");
        title.textContent = item.principle + " · " + item.square;
        const body = global.document.createElement("span");
        body.textContent = item.message;
        badge.append(title, body);
        host.appendChild(badge);
      });
      if (durationSec !== null && durationSec < 3) {
        const badge = global.document.createElement("div");
        badge.className = "supa-brain-insight impulse";
        badge.textContent = "Coup très rapide : prends un instant pour vérifier les menaces adverses avant de jouer.";
        host.appendChild(badge);
      }
    }
    const wrapper = $("supa-progressive-hints"), button = $("btn-next-hint"), display = $("supa-hint-display");
    const loss = Number(detail.lossCp);
    if (Number.isFinite(loss) && loss >= 30 && wrapper && button && display) {
      const first = analysis.findings[0];
      hints = [
        first ? "Indice 1/3 — " + first.explanation : "Indice 1/3 — repère la pièce adverse qui menace une case ou une pièce importante.",
        "Indice 2/3 — examine " + (first && first.square ? "la pièce située en " + first.square : "les pièces non défendues") + " et les cases qu'elle doit protéger.",
        "Indice 3/3 — le meilleur coup trouvé par Stockfish était : " + (detail.bestMoveSan || "non disponible") + "."
      ];
      hintStep = 0; display.replaceChildren(); wrapper.hidden = false; button.disabled = false;
      button.textContent = "💡 Demander un indice progressif (1/3)";
    } else if (wrapper) { wrapper.hidden = true; hints = null; }
    turnStartedAt = now;
    return { analysis, durationSec };
  }
  function connect() {
    if (!global.addEventListener || connect.bound) return connect.api;
    connect.bound = true;
    global.addEventListener("supachess:player-turn-start", e => startPlayerTurnTimer(e.detail));
    global.addEventListener("supachess:player-move-evaluated", e => onPlayerMoveEvaluated(e.detail));
    global.document?.addEventListener("DOMContentLoaded", ensurePanel, { once: true });
    if (global.document?.readyState !== "loading") ensurePanel();
    connect.api = { startPlayerTurnTimer, onPlayerMoveEvaluated };
    return connect.api;
  }
  NS.connectSupaCoachBrain = connect;
  global.SupaCoachBrainConnector = { connect, startPlayerTurnTimer, onPlayerMoveEvaluated };
  if (global.document) {
    if (global.document.readyState === "loading") global.document.addEventListener("DOMContentLoaded", connect, { once: true });
    else connect();
  }
})(window);
