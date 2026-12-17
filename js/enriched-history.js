/* enriched-history.js — feed historique avec badges pédagogiques + raisons mesurées.
   Réutilise moveGradeHistory, tagsByPly, centipawn-explanations. Pas de données inventées. */
"use strict";

(() => {
  const GRADE_META = {
    brilliant: { symbol: "!!", label: "Brillant" },
    best: { symbol: "★", label: "Meilleur coup" },
    "very-good": { symbol: "!", label: "Très bon coup" },
    good: { symbol: "✓", label: "Bon coup" },
    ok: { symbol: "=", label: "Coup OK" },
    inaccuracy: { symbol: "?!", label: "Imprécision" },
    error: { symbol: "?", label: "Erreur" },
    mistake: { symbol: "?", label: "Erreur" },
    blunder: { symbol: "??", label: "Gaffe" },
    unrated: { symbol: "…", label: "Non évalué" },
  };

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function pedagogy() {
    return (typeof window !== "undefined" && window.SupaChessMovePedagogy) || null;
  }

  function experimental() {
    return (typeof window !== "undefined" && window.SupaChessExperimentalMoves) || null;
  }

  function gameState() {
    try {
      // Prefer explicit window.state when tests / tools inject a snapshot.
      if (typeof window !== "undefined" && window.state && window.state.chess) return window.state;
      if (typeof state !== "undefined" && state) return state;
    } catch (_e) {}
    return null;
  }

  function fmtEval(entry) {
    if (!entry) return "";
    if (entry.mate !== undefined && entry.mate !== null) {
      return (entry.mate > 0 ? "#+" : "#") + entry.mate;
    }
    if (typeof entry.cp === "number" && Number.isFinite(entry.cp)) {
      const v = entry.cp / 100;
      return (v > 0 ? "+" : "") + v.toFixed(2);
    }
    return "";
  }

  function shortReasonForPly(ply, san, grade, tag) {
    const parts = [];
    const cat = grade && grade.category ? String(grade.category) : "unrated";
    const meta = GRADE_META[cat] || GRADE_META.unrated;
    const loss = grade && Number.isFinite(grade.lossCp) ? Number(grade.lossCp) : null;

    if (cat === "blunder" || cat === "error" || cat === "mistake" || cat === "inaccuracy") {
      if (loss != null) parts.push(`${meta.label} (−${(loss / 100).toFixed(2)} p)`);
      else parts.push(meta.label);
      if (grade && grade.bestSan) parts.push("Meilleur : " + grade.bestSan);
    } else if (cat === "brilliant" || cat === "best" || cat === "very-good") {
      parts.push(meta.label);
    } else if (cat !== "unrated") {
      parts.push(meta.label);
    }

    const ped = pedagogy();
    if (tag && ped) {
      const tags = Array.isArray(tag.tags) && tag.tags.length ? tag.tags : (tag.type ? [tag] : []);
      tags.slice(0, 2).forEach((t) => {
        const detail = ped.detailFor(t);
        if (detail) parts.push(detail);
        else if (t.label) parts.push(t.label);
      });
    }

    if (!parts.length && san) parts.push("Demi-coup joué : " + san);
    return parts.join(" · ");
  }

  function deepExplanationForPly(ply, san, grade, tag) {
    const chunks = [];
    const reason = shortReasonForPly(ply, san, grade, tag);
    if (reason) chunks.push(reason);

    const ped = pedagogy();
    if (tag && ped) {
      const tags = Array.isArray(tag.tags) && tag.tags.length ? tag.tags : (tag.type ? [tag] : []);
      tags.forEach((t) => {
        const entry = ped.describeType(t.type);
        if (!entry) return;
        chunks.push(`${entry.label} — ${entry.definition}`);
        const detail = ped.detailFor(t);
        if (detail) chunks.push(detail);
        if (t.caveat) chunks.push(t.caveat);
      });
    }

    if (grade && Number.isFinite(grade.lossCp) && grade.lossCp >= 30) {
      chunks.push(`Écart mesuré vs Stockfish : ${Math.round(grade.lossCp)} cp.`);
    }
    if (grade && grade.bestSan && grade.category && ["inaccuracy", "error", "mistake", "blunder"].includes(grade.category)) {
      chunks.push(`Alternative retenue : ${grade.bestSan}.`);
    }

    // Centipawns explain uniquement si on a les FEN/UCI réels — pas d'invention.
    try {
      const gs = gameState();
      const fenBefore = gs && Array.isArray(gs.positionFenHistory) ? gs.positionFenHistory[ply - 1] : null;
      const moves = gs && gs.chess && typeof gs.chess.history === "function"
        ? gs.chess.history({ verbose: true }) : [];
      const mv = moves[ply - 1];
      const cpApi = typeof window !== "undefined" ? window.SupaChessCentipawns : null;
      if (cpApi && fenBefore && mv && typeof cpApi.explain === "function" && grade && Number.isFinite(grade.lossCp)) {
        // Sans lignes moteur complètes on n'invente pas : on reste sur lossCp déjà mesuré.
        chunks.push(`Perte relative au meilleur coup calculé : ${Math.round(grade.lossCp)} cp (signal Stockfish).`);
      }
    } catch (_e) {}

    return chunks.filter(Boolean).join("\n");
  }

  function badgeHtmlForTag(tag) {
    const ped = pedagogy();
    const tags = tag && Array.isArray(tag.tags) && tag.tags.length
      ? tag.tags
      : (tag && tag.type ? [tag] : []);
    if (!tags.length) return "";
    return tags.map((t) => {
      const entry = ped && ped.describeType(t.type);
      const label = (entry && (entry.shortLabel || entry.label)) || t.shortLabel || t.label || t.type;
      const detail = ped ? ped.detailFor(t) : "";
      return `<span class="move-type-chip move-type-${esc(t.type)}" data-move-type="${esc(t.type)}" data-move-type-detail="${esc(detail)}" tabindex="0">${esc(label)}</span>`;
    }).join("");
  }

  function ensureFeedHost() {
    let feed = document.getElementById("supa-history-feed");
    if (feed) return feed;
    const history = document.getElementById("move-history");
    const panel = history && history.parentElement;
    if (!panel) return null;
    feed = document.createElement("div");
    feed.id = "supa-history-feed";
    feed.className = "supa-history-feed";
    feed.setAttribute("aria-label", "Historique enrichi des demi-coups");
    panel.insertBefore(feed, history.nextSibling);

    let deep = document.getElementById("supa-history-deep");
    if (!deep) {
      deep = document.createElement("div");
      deep.id = "supa-history-deep";
      deep.className = "supa-history-deep";
      deep.hidden = true;
      deep.setAttribute("aria-live", "polite");
      panel.appendChild(deep);
    }
    return feed;
  }

  function jumpToPly(ply) {
    const target = Math.max(0, Math.floor(Number(ply) || 0));
    if (!target) return;
    if (typeof window.SupaChessJumpToPly === "function") {
      window.SupaChessJumpToPly(target);
      return;
    }
    if (typeof window.prepareCurrentGameReplay === "function" && typeof window.replayGoto === "function") {
      try {
        if (typeof reviewState !== "undefined" && !reviewState.returnState) window.prepareCurrentGameReplay();
        window.replayGoto(target);
      } catch (_e) {}
      return;
    }
    const btn = document.querySelector(
      `.move-history [data-replay-ply="${target}"], [data-history-ply="${target}"], [data-ply="${target}"]`
    );
    if (btn) btn.click();
  }

  function showDeep(ply, san, grade, tag) {
    const deep = document.getElementById("supa-history-deep");
    if (!deep) return;
    const text = deepExplanationForPly(ply, san, grade, tag);
    deep.hidden = !text;
    deep.replaceChildren();
    if (!text) return;
    const title = document.createElement("strong");
    title.className = "supa-history-deep-title";
    const moveNo = Math.ceil(ply / 2);
    title.textContent = `Explication · ${moveNo}${ply % 2 === 1 ? "." : "..."} ${san || ("#" + ply)}`;
    const body = document.createElement("div");
    body.style.whiteSpace = "pre-wrap";
    body.textContent = text;
    deep.append(title, body);

    // Coach panel si visible
    try {
      const msg = document.getElementById("coach-message");
      const panel = document.getElementById("coach-panel");
      if (msg && panel && !panel.classList.contains("hidden")) {
        msg.textContent = text.split("\n")[0] || text;
      }
    } catch (_e) {}
  }

  function collectMoves() {
    const gs = gameState();
    const replay = typeof window !== "undefined" ? window.SupaReplayHistory : null;
    if (replay && Array.isArray(replay.moves)) {
      return {
        sans: replay.moves.slice(),
        grades: Array.isArray(replay.moveGrades) ? replay.moveGrades : [],
        evals: [],
        currentPly: Number(replay.currentPly) || 0,
      };
    }
    const sans = gs && gs.chess && typeof gs.chess.history === "function" ? gs.chess.history() : [];
    return {
      sans,
      grades: (gs && gs.moveGradeHistory) || [],
      evals: (gs && gs.evalHistory) || [],
      currentPly: 0,
    };
  }

  function renderEnrichedHistory() {
    if (typeof document === "undefined") return;
    const feed = ensureFeedHost();
    if (!feed) return;

    const { sans, grades, evals, currentPly } = collectMoves();
    const gradesByPly = new Map((grades || []).map((g) => [Number(g.ply), g]));
    const exp = experimental();

    if (!sans.length) {
      feed.innerHTML = '<p class="supa-history-empty">Aucun coup joué.</p>';
      const deep = document.getElementById("supa-history-deep");
      if (deep) { deep.hidden = true; deep.replaceChildren(); }
      return;
    }

    const rows = [];
    for (let i = 0; i < sans.length; i += 1) {
      const ply = i + 1;
      const san = sans[i];
      const grade = gradesByPly.get(ply) || { category: "unrated" };
      let cat = grade.category === "mistake" ? "error" : (grade.category || "unrated");
      if (!GRADE_META[cat]) cat = "unrated";
      const meta = GRADE_META[cat];
      const tag = exp && typeof exp.getTagForPly === "function" ? exp.getTagForPly(ply) : null;
      const reason = shortReasonForPly(ply, san, grade, tag);
      const evalTxt = fmtEval(evals[i]);
      const moveNo = Math.ceil(ply / 2);
      const numLabel = ply % 2 === 1 ? `${moveNo}.` : `${moveNo}...`;
      const active = currentPly === ply ? " is-active" : "";

      rows.push(
        `<button type="button" class="supa-history-row grade-${esc(cat)}${active}" data-history-ply="${ply}" aria-label="Demi-coup ${ply} : ${esc(san)}">` +
        `<span class="supa-history-num">${esc(numLabel)}</span>` +
        `<span class="supa-history-main">` +
          `<span class="supa-history-san-line">` +
            `<span class="supa-history-san">${esc(san)}</span>` +
            `<span class="supa-history-quality grade-${esc(cat)}" title="${esc(meta.label)}">${esc(meta.symbol)} ${esc(meta.label)}</span>` +
          `</span>` +
          `<span class="supa-history-tags">${badgeHtmlForTag(tag)}</span>` +
          `<span class="supa-history-reason">${esc(reason)}</span>` +
        `</span>` +
        `<span class="supa-history-eval">${esc(evalTxt)}</span>` +
        `</button>`
      );
    }
    feed.innerHTML = rows.join("");

    feed.querySelectorAll("[data-history-ply]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ply = Number(btn.getAttribute("data-history-ply"));
        const grade = gradesByPly.get(ply) || { category: "unrated" };
        const tag = exp && typeof exp.getTagForPly === "function" ? exp.getTagForPly(ply) : null;
        const san = sans[ply - 1];
        feed.querySelectorAll(".supa-history-row.is-active").forEach((el) => el.classList.remove("is-active"));
        btn.classList.add("is-active");
        jumpToPly(ply);
        showDeep(ply, san, grade, tag);
      });
    });
  }

  const api = { renderEnrichedHistory, shortReasonForPly, deepExplanationForPly };
  if (typeof window !== "undefined") {
    window.SupaChessUpgrade = window.SupaChessUpgrade || {};
    window.SupaChessUpgrade.renderEnrichedHistory = renderEnrichedHistory;
    window.SupaChessUpgrade.shortReasonForPly = shortReasonForPly;
    window.SupaEnrichedHistory = api;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
