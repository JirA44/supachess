/* experimental-moves.js — modes pédagogiques interactifs (Ghost / Probe / Ancré / Double but).
   Réutilise SupaChessMovePedagogy.classifyMove pour le tagging ; s’accroche à l’analyse
   MultiPV existante (pas de second Worker). Export window.SupaChessExperimentalMoves. */
"use strict";

const SupaChessExperimentalMoves = (() => {
  const STORAGE_KEY = "supachess.experimentalMode.v1";
  const MODES = {
    off: {
      id: "off",
      label: "Modes OFF",
      short: "OFF",
      definition: "Aucun filtre pédagogique : tous les coups légaux restent jouables.",
      question: "Active un mode pour t’entraîner à un type de coup précis.",
    },
    ghost: {
      id: "ghost",
      label: "Coup fantôme",
      short: "Fantôme",
      definition: "Avant de valider ton coup, tu dois prédire la riposte adverse. La flèche bleue pointillée montre ta prédiction.",
      question: "Quelle réponse adverse es-tu en train d’anticiper ?",
      arrow: "ghost",
    },
    probe: {
      id: "probe",
      label: "Sonde / menace",
      short: "Sonde",
      definition: "Bouton une fois par partie : Stockfish joue comme si tu passais (null-move) et révèle la menace adverse en flèche rouge.",
      question: "Quelle menace forcée se cache si tu ne bouges pas ?",
      arrow: "probe",
    },
    anchored: {
      id: "anchored",
      label: "Coup ancré",
      short: "Ancré",
      definition: "Tu ne peux jouer que vers une case défendue par ton camp. Les avances de pion (sans prise) restent libres.",
      question: "Ta pièce sera-t-elle soutenue après le coup ?",
    },
    dual: {
      id: "dual",
      label: "Double but",
      short: "Double",
      definition: "Seuls les coups qui cumulent au moins deux fonctions stratégiques (échec, prise, attaque, défense, développement…) sont acceptés.",
      question: "Quelles sont les deux fonctions de ce coup ?",
    },
  };

  const state = {
    mode: "off",
    probeUsed: false,
    probeBusy: false,
    ghostPending: null, // { moveObj, uci, san, fenBefore, color }
    tagsByPly: {}, // ply -> { type, label, color, san, uci }
    arrows: [], // [{uci, style}]
    listenersBound: false,
  };

  function pedagogy() {
    if (typeof window !== "undefined" && window.SupaChessMovePedagogy) return window.SupaChessMovePedagogy;
    if (typeof globalThis !== "undefined" && globalThis.SupaChessMovePedagogy) return globalThis.SupaChessMovePedagogy;
    try {
      if (typeof require === "function") return require("./move-pedagogy.js");
    } catch (_e) {}
    return null;
  }

  function getMode() {
    return MODES[state.mode] || MODES.off;
  }

  function diagnosticAidsLocked() {
    try {
      if (typeof window !== "undefined" && window.SupaChessIsCorrectionExercise?.()) return false;
      if (typeof window !== "undefined" && typeof window.SupaChessPreMoveAidsAllowed === "function") {
        return !window.SupaChessPreMoveAidsAllowed();
      }
      const diagnostic = JSON.parse(localStorage.getItem("supachess-level-diagnostic") || "null");
      if (diagnostic && diagnostic.active) return true;
      if (typeof window !== "undefined" && window.SupaChessIsUnassistedGame?.()) return true;
    } catch (_e) {}
    return false;
  }

  function setMode(modeId) {
    let next = MODES[modeId] ? modeId : "off";
    if (diagnosticAidsLocked() && next !== "off") next = "off";
    state.mode = next;
    state.ghostPending = null;
    state.arrows = state.arrows.filter((a) => a.style !== "ghost");
    try {
      if (!diagnosticAidsLocked()) localStorage.setItem(STORAGE_KEY, next);
    } catch (_e) {}
    syncModeUi();
    clearStatusHint();
    if (typeof window !== "undefined" && typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
    return getMode();
  }

  function loadMode() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && MODES[saved]) state.mode = saved;
    } catch (_e) {}
  }

  function resetForNewGame() {
    state.probeUsed = false;
    state.probeBusy = false;
    state.ghostPending = null;
    state.tagsByPly = {};
    state.arrows = [];
    syncProbeButton();
    renderStats();
    if (typeof window !== "undefined" && typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
  }

  /* ── Tagging Stockfish / candidats (hook analyze pipeline) ─────────── */

  function strategicFunctions(fenBefore, uci) {
    const ped = pedagogy();
    if (!ped || !fenBefore || !uci) return { count: 0, functions: [], classification: null };
    const Ctor = typeof Chess !== "undefined" ? Chess : null;
    if (!Ctor) return { count: 0, functions: [], classification: null };
    let before;
    try { before = new Ctor(fenBefore); } catch (_e) { return { count: 0, functions: [], classification: null }; }
    const after = new Ctor(fenBefore);
    const played = after.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length === 5 ? uci[4] : undefined,
    });
    if (!played) return { count: 0, functions: [], classification: null };
    const functions = [];
    if (played.captured) functions.push("prise");
    if (after.in_check()) functions.push("échec");
    if (played.flags && (played.flags.includes("k") || played.flags.includes("q"))) functions.push("roque");
    if (played.promotion) functions.push("promotion");
    if (played.piece === "p" && Math.abs(Number(played.to[1]) - Number(played.from[1])) === 2) functions.push("rupture");
    const classification = ped.classifyMove({ fenBefore, uci, san: played.san });
    if (classification && classification.type === "dual") functions.push("double-menace");
    if (classification && classification.type === "anchored") functions.push("défense");
    if (classification && classification.type === "probe") functions.push("sonde");
    if (classification && classification.type === "ghost") functions.push("fantôme");
    // Développement : pièce mineure quitte la rangée de base
    if ((played.piece === "n" || played.piece === "b") &&
        ((played.color === "w" && played.from[1] === "1") || (played.color === "b" && played.from[1] === "8"))) {
      functions.push("développement");
    }
    // Contrôle du centre
    if ("defcde45".includes(played.to) || ["d4", "d5", "e4", "e5", "c4", "c5", "f4", "f5"].includes(played.to)) {
      if (!functions.includes("centre")) functions.push("centre");
    }
    const unique = [...new Set(functions)];
    return { count: unique.length, functions: unique, classification };
  }

  function tagMove(fenBefore, uci, extras) {
    const ped = pedagogy();
    const extra = extras || {};
    const classifyInput = {
      fenBefore,
      uci,
      san: extra.san || null,
      bestUci: extra.bestUci || null,
      bestSan: extra.bestSan || null,
      lossCp: Number.isFinite(extra.lossCp) ? extra.lossCp : null,
    };
    const pack = ped && typeof ped.classifyMoveAllTags === "function"
      ? ped.classifyMoveAllTags(classifyInput)
      : (ped && typeof ped.classifyMove === "function"
        ? (() => {
          const base = ped.classifyMove(classifyInput);
          return {
            type: base.type,
            label: base.label,
            status: base.status,
            confidence: base.confidence,
            san: base.san,
            tags: base.type ? [base] : [],
            allTypes: base.type ? [base.type] : [],
            signals: base.signals,
            caveat: base.caveat,
            primary: base.type ? base : null,
          };
        })()
        : { type: null, status: "ENGINE_UNAVAILABLE", tags: [], allTypes: [] });
    const funcs = strategicFunctions(fenBefore, uci);
    const primary = pack.primary || (pack.type ? pack : null);
    const tag = {
      type: pack.type || null,
      label: (primary && primary.label) || (pack.type && ped ? ped.describeType(pack.type)?.label : null),
      status: pack.status,
      confidence: (primary && primary.confidence) || pack.confidence || null,
      san: pack.san || extra.san || null,
      uci,
      detail: ped && primary ? ped.detailFor(primary) : "",
      functions: funcs.functions,
      functionCount: funcs.count,
      signals: (primary && primary.signals) || pack.signals || null,
      caveat: (primary && primary.caveat) || pack.caveat || null,
      tags: Array.isArray(pack.tags) ? pack.tags : [],
      allTypes: Array.isArray(pack.allTypes) ? pack.allTypes : (pack.type ? [pack.type] : []),
    };
    if (!tag.label && tag.type && ped) {
      const entry = ped.describeType(tag.type);
      if (entry) tag.label = entry.label;
    }
    return tag;
  }

  function tagCandidates(fen, candidates) {
    if (!Array.isArray(candidates) || !fen) return candidates;
    const bestUci = candidates[0] && candidates[0].uci ? candidates[0].uci : null;
    const bestSan = candidates[0] && candidates[0].san ? candidates[0].san : null;
    for (const cand of candidates) {
      if (!cand || !cand.uci) continue;
      const tag = tagMove(fen, cand.uci, {
        san: cand.san,
        bestUci,
        bestSan,
        lossCp: Number.isFinite(cand.deltaCp) ? cand.deltaCp : null,
      });
      cand.pedagogy = tag;
      cand.moveType = tag.type;
      cand.moveTypeLabel = tag.label;
      cand.moveTypes = tag.allTypes;
      cand.strategicFunctions = tag.functions;
      cand.strategicFunctionCount = tag.functionCount;
    }
    return candidates;
  }

  function recordPlayedTag(ply, color, fenBefore, uci, san, extras) {
    const extra = extras || {};
    const tag = tagMove(fenBefore, uci, {
      san,
      bestUci: extra.bestUci || null,
      bestSan: extra.bestSan || null,
      lossCp: Number.isFinite(extra.lossCp) ? extra.lossCp : null,
    });
    if (!tag.type && tag.functionCount < 2) {
      if (tag.functionCount > 0) {
        state.tagsByPly[ply] = { ...tag, color, ply: Number(ply) };
      }
      return tag;
    }
    state.tagsByPly[ply] = { ...tag, color, ply: Number(ply) };
    renderStats();
    return tag;
  }

  function getTagForPly(ply) {
    return state.tagsByPly[ply] || state.tagsByPly[String(ply)] || null;
  }

  function getAllTagsByPly() {
    return { ...state.tagsByPly };
  }

  /* ── Filtres de coups (ancré / double but) ─────────────────────────── */

  function isPawnAdvanceExempt(move) {
    if (!move || move.piece !== "p") return false;
    if (move.captured) return false;
    return true;
  }

  function destinationDefendedAfter(fen, move) {
    const Ctor = typeof Chess !== "undefined" ? Chess : null;
    if (!Ctor || !move) return false;
    const after = new Ctor(fen);
    const played = after.move({
      from: move.from,
      to: move.to,
      promotion: move.promotion,
    });
    if (!played) return false;
    const ped = pedagogy();
    if (!ped) return true;
    const defenders = ped.attackersOf(after, played.to, played.color);
    // La pièce elle-même ne compte pas : on veut un soutien allié
    return defenders.filter((sq) => sq !== played.to).length > 0;
  }

  function filterLegalMoves(fen, moves) {
    if (!Array.isArray(moves)) return moves;
    if (state.mode === "anchored") {
      return moves.filter((move) => {
        if (isPawnAdvanceExempt(move)) return true;
        return destinationDefendedAfter(fen, move);
      });
    }
    if (state.mode === "dual") {
      return moves.filter((move) => {
        const uci = move.from + move.to + (move.promotion || "");
        const funcs = strategicFunctions(fen, uci);
        return funcs.count >= 2 || (funcs.classification && funcs.classification.type === "dual");
      });
    }
    return moves;
  }

  function filterLegalTargets(fen, fromSquare, legalMoves) {
    const filtered = filterLegalMoves(fen, legalMoves);
    return {
      moves: filtered,
      targets: [...new Set(filtered.map((m) => m.to))],
    };
  }

  /* ── Ghost : prédire la riposte avant commit ───────────────────────── */

  function beginGhostCommit(moveObj, meta) {
    const fenBefore = meta.fenBefore;
    const uci = moveObj.from + moveObj.to + (moveObj.promotion || "");
    state.ghostPending = {
      moveObj: { ...moveObj },
      uci,
      san: meta.san || uci,
      fenBefore,
      color: meta.color,
    };
    state.arrows = state.arrows.filter((a) => a.style !== "ghost");
    setStatus(
      "Mode Fantôme : clique la case où tu prévois la riposte adverse, puis confirme. Coup en attente : " +
      (meta.san || uci)
    );
    syncGhostUi(true);
    if (typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
    return true;
  }

  function cancelGhost() {
    state.ghostPending = null;
    state.arrows = state.arrows.filter((a) => a.style !== "ghost");
    syncGhostUi(false);
    setStatus("Prédiction fantôme annulée.");
    if (typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
  }

  function onGhostPredictionSquare(sq) {
    const pending = state.ghostPending;
    if (!pending || !sq) return false;
    // Prédiction = case d'arrivée de la riposte adverse
    const ghostUci = "??" + sq; // placeholder until we have from; store as to-square highlight
    // Affiche une flèche fantôme depuis la case d'arrivée du coup joueur vers la prédiction
    const from = pending.moveObj.to;
    const arrowUci = from + sq;
    state.arrows = state.arrows.filter((a) => a.style !== "ghost");
    state.arrows.push({ uci: arrowUci, style: "ghost", predictedTo: sq });
    pending.predictedTo = sq;
    syncGhostUi(true);
    if (typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
    setStatus("Prédiction : riposte vers " + sq + ". Clique « Confirmer le coup fantôme » pour jouer " + pending.san + ".");
    return true;
  }

  async function confirmGhost() {
    const pending = state.ghostPending;
    if (!pending || !pending.predictedTo) {
      setStatus("Choisis d’abord la case de riposte prévue (flèche bleue pointillée).");
      return null;
    }
    const predictedTo = pending.predictedTo;
    const moveObj = pending.moveObj;
    const fenBefore = pending.fenBefore;
    state.ghostPending = null;
    syncGhostUi(false);

    // Commit via callback fourni par app.js
    if (typeof window.SupaChessCommitUserMove === "function") {
      window.SupaChessCommitUserMove(moveObj);
    }

    // Compare avec la riposte Stockfish (PV[1] du meilleur candidat avant coup, ou analyse après)
    let actualReply = null;
    try {
      const engine = window.SupaChessGetEngine && window.SupaChessGetEngine();
      if (engine && typeof engine.analyze === "function") {
        // Position après le coup joueur
        const Ctor = Chess;
        const after = new Ctor(fenBefore);
        after.move(moveObj);
        const res = await engine.analyze({ fen: after.fen(), multipv: 1, movetime: 500, elo: 0 });
        const best = res && res.bestmove;
        if (best && /^[a-h][1-8][a-h][1-8]/.test(best)) {
          actualReply = { uci: best, to: best.slice(2, 4), san: best };
          state.arrows = state.arrows.filter((a) => a.style !== "ghost");
          state.arrows.push({ uci: best, style: "ghost", predictedTo });
          const match = predictedTo === actualReply.to;
          const msg = match
            ? `Fantôme réussi : tu avais prévu la case ${predictedTo}. Stockfish confirme ${best}.`
            : `Fantôme : tu avais prévu ${predictedTo}, Stockfish répond plutôt ${best.slice(0, 2)}→${actualReply.to}.`;
          appendCoachPedagogy("ghost", msg);
          setStatus(msg);
        }
      }
    } catch (_e) {
      setStatus("Coup fantôme joué — analyse de riposte indisponible.");
    }
    if (typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
    return { predictedTo, actualReply };
  }

  /* ── Probe : null-move threat ──────────────────────────────────────── */

  function nullMoveFen(fen) {
    const parts = String(fen || "").split(/\s+/);
    if (parts.length < 4) return null;
    parts[1] = parts[1] === "w" ? "b" : "w";
    // Incrémente le demi-coup sans reset (passe)
    const half = Number(parts[4] || 0);
    parts[4] = String(half + 1);
    if (parts[1] === "w") {
      const full = Number(parts[5] || 1);
      parts[5] = String(full + 1);
    }
    // Annuler le droit de prise en passant (pass)
    parts[3] = "-";
    return parts.join(" ");
  }

  async function runProbeThreat() {
    if (diagnosticAidsLocked()) {
      setStatus(window.SupaChessGameTypeAids?.lockReasonFr?.() || "Sonde désactivée pour ce type de partie.");
      return null;
    }
    if (state.probeUsed) {
      setStatus("Sonde déjà utilisée dans cette partie (1× max).");
      return null;
    }
    if (state.probeBusy) return null;
    const game = window.SupaChessGameState;
    if (!game || !game.chess) return null;
    const engine = window.SupaChessGetEngine && window.SupaChessGetEngine();
    if (!engine || typeof engine.analyze !== "function") {
      setStatus("Moteur indisponible pour la sonde.");
      return null;
    }
    const fen = game.chess.fen();
    const nm = nullMoveFen(fen);
    if (!nm) return null;
    state.probeBusy = true;
    syncProbeButton();
    setStatus("Sonde : Stockfish calcule la menace si tu passes…");
    try {
      const res = await engine.analyze({ fen: nm, multipv: 1, movetime: 700, elo: 0 });
      const best = res && res.bestmove;
      if (!best || !/^[a-h][1-8][a-h][1-8]/.test(best)) {
        setStatus("Sonde : aucune menace claire trouvée.");
        return null;
      }
      state.probeUsed = true;
      state.arrows = state.arrows.filter((a) => a.style !== "probe");
      state.arrows.push({ uci: best, style: "probe" });
      const msg = `Menace si tu passes : ${best.slice(0, 2)}→${best.slice(2, 4)} (null-move Stockfish).`;
      appendCoachPedagogy("probe", msg);
      setStatus(msg);
      if (typeof window.SupaChessRenderBoard === "function") window.SupaChessRenderBoard();
      return { uci: best };
    } catch (error) {
      setStatus("Sonde interrompue : " + (error && error.message ? error.message : "erreur moteur"));
      return null;
    } finally {
      state.probeBusy = false;
      syncProbeButton();
    }
  }

  /* ── Coach + UI ────────────────────────────────────────────────────── */

  function appendCoachPedagogy(typeId, detail) {
    if (typeof document === "undefined") return;
    const entry = MODES[typeId] || (pedagogy() && pedagogy().describeType(typeId));
    const panel = document.getElementById("coach-panel");
    const msg = document.getElementById("coach-message");
    if (!panel || !msg) return;
    const label = entry && entry.label ? entry.label : typeId;
    const block = detail || (entry && entry.definition) || "";
    const existing = msg.textContent || "";
    const addition = `\n\n[${label}] ${block}`;
    if (!existing.includes(`[${label}]`)) {
      msg.textContent = (existing ? existing : "Lecture pédagogique :") + addition;
    }
    // Badge typologie dans le coach
    let badgeHost = document.getElementById("coach-move-type");
    if (!badgeHost) {
      badgeHost = document.createElement("div");
      badgeHost.id = "coach-move-type";
      badgeHost.className = "coach-move-type";
      panel.insertBefore(badgeHost, msg.nextSibling);
    }
    badgeHost.replaceChildren();
    const chip = document.createElement("span");
    chip.className = "move-type-chip move-type-" + (typeId || "dual");
    chip.setAttribute("data-move-type", typeId || "dual");
    chip.setAttribute("tabindex", "0");
    chip.textContent = label;
    if (entry && entry.definition) chip.setAttribute("data-move-type-detail", entry.definition);
    badgeHost.appendChild(chip);
    panel.classList.remove("hidden");
  }

  function maybeCoachOnTag(tag) {
    if (!tag || !tag.type) return;
    const ped = pedagogy();
    const entry = ped ? ped.describeType(tag.type) : MODES[tag.type];
    const detail = (tag.detail || "") + (entry && entry.question ? " · " + entry.question : "");
    appendCoachPedagogy(tag.type, detail || (entry && entry.definition));
  }

  function setStatus(text) {
    if (typeof window.SupaChessSetStatus === "function") window.SupaChessSetStatus(text);
    else {
      const el = document.getElementById("status");
      if (el) el.textContent = text;
    }
  }

  function clearStatusHint() {
    /* no-op placeholder */
  }

  function syncModeUi() {
    if (typeof document === "undefined") return;
    const locked = diagnosticAidsLocked();
    if (locked && state.mode !== "off") {
      state.mode = "off";
      state.ghostPending = null;
      state.arrows = state.arrows.filter((a) => a.style !== "ghost");
      syncGhostUi(false);
    }
    const root = document.getElementById("experimental-mode-pills");
    if (!root) return;
    root.querySelectorAll("[data-exp-mode]").forEach((btn) => {
      const modeId = btn.getAttribute("data-exp-mode");
      const active = modeId === state.mode;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
      btn.disabled = locked && modeId !== "off";
      if (locked && modeId !== "off") btn.title = window.SupaChessGameTypeAids?.lockReasonFr?.() || "Mode pédagogique désactivé pour ce type de partie";
      else btn.removeAttribute("title");
    });
    const hint = document.getElementById("experimental-mode-hint");
    if (hint) {
      const mode = getMode();
      hint.textContent = locked
        ? (window.SupaChessGameTypeAids?.lockReasonFr?.() || "Modes pédagogiques désactivés pour ce type de partie.")
        : mode.definition;
      hint.setAttribute("data-move-type", mode.id === "off" ? "" : mode.id);
    }
    syncProbeButton();
  }

  function syncProbeButton() {
    if (typeof document === "undefined") return;
    const btn = document.getElementById("btn-probe-threat");
    if (!btn) return;
    const locked = diagnosticAidsLocked();
    btn.hidden = false;
    btn.disabled = locked || Boolean(state.probeUsed || state.probeBusy);
    btn.setAttribute("aria-pressed", String(state.probeUsed));
    btn.textContent = locked
      ? "Sonde OFF (type de partie)"
      : state.probeBusy
        ? "Sonde… calcul"
        : state.probeUsed
          ? "Sonde utilisée (1×)"
          : "Révéler menace (sonde 1×)";
    btn.title = locked ? (window.SupaChessGameTypeAids?.lockReasonFr?.() || "Sonde désactivée pour ce type de partie") : MODES.probe.definition;
  }

  function syncGhostUi(active) {
    if (typeof document === "undefined") return;
    const bar = document.getElementById("ghost-confirm-bar");
    if (!bar) return;
    bar.hidden = !active;
  }

  function renderLegend() {
    if (typeof document === "undefined") return;
    const host = document.getElementById("experimental-move-legend");
    if (!host) return;
    host.replaceChildren();
    const title = document.createElement("h3");
    title.textContent = "Légende · types de demi-coups pédagogiques";
    host.appendChild(title);
    const list = document.createElement("div");
    list.className = "experimental-legend-list";
    const legendIds = (pedagogy() && pedagogy().TYPE_IDS) || ["ghost", "probe", "anchored", "dual", "forced", "tactical", "missed"];
    legendIds.forEach((id) => {
      const ped = pedagogy();
      const entry = (ped && ped.describeType(id)) || MODES[id];
      if (!entry) return;
      const row = document.createElement("button");
      row.type = "button";
      row.className = "experimental-legend-item move-type-chip move-type-" + id;
      row.setAttribute("data-move-type", id);
      const detail = [entry.definition, entry.question, entry.example].filter(Boolean).join(" · ");
      row.setAttribute("data-move-type-detail", detail);
      row.setAttribute("tabindex", "0");
      row.innerHTML = `<strong>${entry.label}</strong><span>${entry.definition}</span>`;
      list.appendChild(row);
    });
    const arrows = document.createElement("p");
    arrows.className = "experimental-legend-arrows";
    arrows.innerHTML = `<span class="exp-arrow-swatch ghost" aria-hidden="true"></span> Flèche bleue pointillée = prédiction Fantôme · <span class="exp-arrow-swatch probe" aria-hidden="true"></span> Flèche rouge = menace Sonde (null-move)`;
    host.append(list, arrows);
  }

  function renderStats() {
    if (typeof document === "undefined") return;
    const host = document.getElementById("experimental-move-stats");
    if (!host) return;
    const typeIds = (pedagogy() && pedagogy().TYPE_IDS) || ["ghost", "probe", "anchored", "dual", "forced", "tactical", "missed"];
    const emptyCounts = () => Object.fromEntries(typeIds.map((id) => [id, 0]));
    const emptyFirst = () => Object.fromEntries(typeIds.map((id) => [id, null]));
    const counts = { w: emptyCounts(), b: emptyCounts() };
    const firstPly = { w: emptyFirst(), b: emptyFirst() };
    Object.keys(state.tagsByPly).forEach((plyKey) => {
      const tag = state.tagsByPly[plyKey];
      if (!tag || !counts[tag.color]) return;
      const types = Array.isArray(tag.allTypes) && tag.allTypes.length
        ? tag.allTypes
        : (tag.type ? [tag.type] : []);
      types.forEach((typeId) => {
        if (!(typeId in counts[tag.color])) return;
        counts[tag.color][typeId] += 1;
        if (firstPly[tag.color][typeId] == null) firstPly[tag.color][typeId] = Number(tag.ply);
      });
    });
    host.replaceChildren();
    const heading = document.createElement("h3");
    heading.textContent = "Types pédagogiques · cumul W / B";
    host.appendChild(heading);
    const table = document.createElement("div");
    table.className = "experimental-stats-grid";
    table.setAttribute("role", "table");
    typeIds.forEach((typeId) => {
      const ped = pedagogy();
      const label = (ped && ped.describeType(typeId)?.label) || (MODES[typeId] && MODES[typeId].label) || typeId;
      const row = document.createElement("div");
      row.className = "experimental-stats-row";
      row.setAttribute("role", "row");
      const name = document.createElement("span");
      name.className = "move-type-chip move-type-" + typeId;
      name.setAttribute("data-move-type", typeId);
      name.textContent = label;
      const wBtn = document.createElement("button");
      wBtn.type = "button";
      wBtn.className = "experimental-stat-count";
      wBtn.textContent = "B " + counts.w[typeId];
      wBtn.title = "Aller au premier demi-coup Blanc de ce type";
      wBtn.disabled = !counts.w[typeId];
      wBtn.addEventListener("click", () => jumpToPly(firstPly.w[typeId]));
      const bBtn = document.createElement("button");
      bBtn.type = "button";
      bBtn.className = "experimental-stat-count";
      bBtn.textContent = "N " + counts.b[typeId];
      bBtn.title = "Aller au premier demi-coup Noir de ce type";
      bBtn.disabled = !counts.b[typeId];
      bBtn.addEventListener("click", () => jumpToPly(firstPly.b[typeId]));
      row.append(name, wBtn, bBtn);
      table.appendChild(row);
    });
    host.appendChild(table);
  }

  function jumpToPly(ply) {
    if (!Number.isFinite(ply) || ply < 1) return;
    if (typeof window.SupaChessJumpToPly === "function") {
      window.SupaChessJumpToPly(ply);
      return;
    }
    if (typeof window.prepareCurrentGameReplay === "function" && typeof window.replayGoto === "function") {
      try {
        if (typeof reviewState !== "undefined" && !reviewState.returnState) window.prepareCurrentGameReplay();
        window.replayGoto(ply);
      } catch (_e) {}
      return;
    }
    const btn = document.querySelector('.move-history [data-ply="' + ply + '"], [data-history-ply="' + ply + '"]');
    if (btn) btn.click();
  }

  function candidateBadgeHtml(cand) {
    if (!cand) return "";
    const ped = pedagogy();
    const tags = cand.pedagogy && Array.isArray(cand.pedagogy.tags) && cand.pedagogy.tags.length
      ? cand.pedagogy.tags
      : (cand.moveType ? [{ type: cand.moveType, label: cand.moveTypeLabel }] : []);
    if (!tags.length) return "";
    return tags.map((tag) => {
      const entry = ped && ped.describeType(tag.type);
      const label = (entry && (entry.shortLabel || entry.label)) || tag.shortLabel || tag.label || tag.type;
      const detail = ped && tag.signals ? ped.detailFor(tag) : (cand.pedagogy && cand.pedagogy.detail) || "";
      return `<span class="move-type-chip move-type-${tag.type} cl-move-type" data-move-type="${tag.type}" data-move-type-detail="${escapeAttr(detail)}" tabindex="0">${escapeHtml(label)}</span>`;
    }).join("");
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(value) {
    return escapeHtml(value).replace(/'/g, "&#39;");
  }

  function getPedagogyArrows() {
    if (diagnosticAidsLocked()) return [];
    return state.arrows.slice();
  }

  function clearPedagogyArrows(style) {
    if (style) state.arrows = state.arrows.filter((a) => a.style !== style);
    else state.arrows = [];
  }

  /* ── Interception attemptUserMove (ghost / filtres) ────────────────── */

  function beforeAttemptMove(moveObj, ctx) {
    if (diagnosticAidsLocked()) return { block: false };
    const fen = ctx && ctx.fen;
    const moves = ctx && ctx.legalMove ? [ctx.legalMove] : null;
    if (state.mode === "anchored" || state.mode === "dual") {
      const Ctor = typeof Chess !== "undefined" ? Chess : null;
      if (Ctor && fen) {
        const probe = new Ctor(fen);
        const legal = probe.moves({ verbose: true }).find((m) =>
          m.from === moveObj.from && m.to === moveObj.to &&
          (!moveObj.promotion || m.promotion === moveObj.promotion)
        );
        if (legal) {
          const allowed = filterLegalMoves(fen, [legal]);
          if (!allowed.length) {
            const why = state.mode === "anchored"
              ? "Mode Ancré : case d’arrivée non défendue (les avances de pion restent libres)."
              : "Mode Double but : ce coup n’a qu’une seule fonction stratégique.";
            setStatus(why);
            appendCoachPedagogy(state.mode, why);
            return { block: true, reason: why };
          }
        }
      }
    }
    if (state.mode === "ghost") {
      const Ctor = typeof Chess !== "undefined" ? Chess : null;
      let san = moveObj.from + moveObj.to;
      if (Ctor && fen) {
        const probe = new Ctor(fen);
        const mv = probe.move(moveObj);
        if (mv) san = mv.san;
      }
      beginGhostCommit(moveObj, {
        fenBefore: fen,
        san,
        color: ctx && ctx.color,
      });
      return { block: true, ghost: true };
    }
    return { block: false };
  }

  function onSquareClickOverride(sq, next) {
    if (state.ghostPending) {
      onGhostPredictionSquare(sq);
      return true;
    }
    return typeof next === "function" ? next(sq) : false;
  }

  function bindUi() {
    if (state.listenersBound || typeof document === "undefined") return;
    state.listenersBound = true;
    loadMode();
    const pills = document.getElementById("experimental-mode-pills");
    if (pills) {
      pills.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-exp-mode]");
        if (!btn || btn.disabled) return;
        setMode(btn.getAttribute("data-exp-mode"));
      });
    }
    const probeBtn = document.getElementById("btn-probe-threat");
    if (probeBtn) probeBtn.addEventListener("click", () => {
      if (diagnosticAidsLocked()) return;
      runProbeThreat();
    });
    const confirmGhostBtn = document.getElementById("btn-ghost-confirm");
    if (confirmGhostBtn) confirmGhostBtn.addEventListener("click", () => { confirmGhost(); });
    const cancelGhostBtn = document.getElementById("btn-ghost-cancel");
    if (cancelGhostBtn) cancelGhostBtn.addEventListener("click", () => { cancelGhost(); });
    const resync = () => {
      if (diagnosticAidsLocked()) setMode("off");
      else syncModeUi();
    };
    window.addEventListener("supachess:level-diagnostic-change", resync);
    document.addEventListener("supachess:level-diagnostic-change", resync);
    window.addEventListener("supachess:unassisted-mode-change", resync);
    document.addEventListener("supachess:unassisted-mode-change", resync);
    renderLegend();
    renderStats();
    syncModeUi();
    syncGhostUi(false);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindUi);
    else bindUi();
  }

  return {
    MODES,
    getMode,
    setMode,
    resetForNewGame,
    tagMove,
    tagCandidates,
    recordPlayedTag,
    getTagForPly,
    getAllTagsByPly,
    strategicFunctions,
    filterLegalMoves,
    filterLegalTargets,
    beforeAttemptMove,
    onSquareClickOverride,
    runProbeThreat,
    confirmGhost,
    cancelGhost,
    getPedagogyArrows,
    clearPedagogyArrows,
    candidateBadgeHtml,
    maybeCoachOnTag,
    appendCoachPedagogy,
    renderStats,
    renderLegend,
    bindUi,
    _state: state,
  };
})();

if (typeof module !== "undefined" && module.exports) module.exports = SupaChessExperimentalMoves;
if (typeof window !== "undefined") window.SupaChessExperimentalMoves = SupaChessExperimentalMoves;
