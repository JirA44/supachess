/* enriched-pgn.js — export PGN avec NAG, [%eval], tags pédagogiques, raisons.
   Site header = https://jira44.github.io/supachess/ — aucune donnée inventée. */
"use strict";

(() => {
  const SITE = "https://jira44.github.io/supachess/";

  const NAG_BY_CATEGORY = {
    brilliant: "$3",
    best: "$1",
    "very-good": "$1",
    good: "$1",
    ok: "",
    inaccuracy: "$6",
    error: "$2",
    mistake: "$2",
    blunder: "$4",
    unrated: "",
  };

  function pad(n) { return String(n).padStart(2, "0"); }

  function pedagogy() {
    return (typeof window !== "undefined" && window.SupaChessMovePedagogy) || null;
  }

  function experimental() {
    return (typeof window !== "undefined" && window.SupaChessExperimentalMoves) || null;
  }

  function gameState() {
    try {
      if (typeof window !== "undefined" && window.state && window.state.chess) return window.state;
      if (typeof state !== "undefined" && state) return state;
    } catch (_e) {}
    return null;
  }

  function fmtEvalComment(entry) {
    if (!entry) return null;
    if (entry.mate !== undefined && entry.mate !== null) {
      const m = Number(entry.mate);
      if (!Number.isFinite(m)) return null;
      return `[%eval #${m}]`;
    }
    if (typeof entry.cp === "number" && Number.isFinite(entry.cp)) {
      const v = (entry.cp / 100).toFixed(2);
      return `[%eval ${v}]`;
    }
    return null;
  }

  function tagCommentParts(tag) {
    const ped = pedagogy();
    const tags = tag && Array.isArray(tag.tags) && tag.tags.length
      ? tag.tags
      : (tag && tag.type ? [tag] : []);
    return tags.map((t) => {
      const entry = ped && ped.describeType(t.type);
      const label = (entry && entry.label) || t.label || t.type;
      const detail = ped ? ped.detailFor(t) : "";
      return detail ? `${label} — ${detail}` : label;
    }).filter(Boolean);
  }

  function shortReason(grade, tag, san) {
    if (typeof window !== "undefined" && window.SupaChessUpgrade?.shortReasonForPly) {
      return window.SupaChessUpgrade.shortReasonForPly(
        grade && grade.ply ? grade.ply : 0,
        san,
        grade,
        tag
      );
    }
    const parts = [];
    const cat = grade && grade.category ? grade.category : null;
    if (cat && ["inaccuracy", "error", "mistake", "blunder"].includes(cat)) {
      if (Number.isFinite(grade.lossCp)) parts.push(`perte ${Math.round(grade.lossCp)} cp`);
      if (grade.bestSan) parts.push(`Meilleur : ${grade.bestSan}`);
    }
    tagCommentParts(tag).forEach((p) => parts.push(p));
    return parts.join(" · ");
  }

  /**
   * Construit un PGN annoté à partir de l'état courant (ou d'un snapshot fourni).
   * @param {object} [opts]
   */
  function buildEnrichedPgnString(opts) {
    const options = opts || {};
    const gs = options.state || gameState();
    if (!gs || !gs.chess || typeof gs.chess.history !== "function") return "";

    const Ctor = typeof Chess !== "undefined" ? Chess : null;
    if (!Ctor) {
      // Repli : PGN brut sans commentaires
      try { return gs.chess.pgn(); } catch (_e) { return ""; }
    }

    const verbose = gs.chess.history({ verbose: true }) || [];
    if (!verbose.length) return "";

    const startFen = Array.isArray(gs.positionFenHistory) && gs.positionFenHistory[0]
      ? gs.positionFenHistory[0]
      : "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    const replay = new Ctor(startFen === "start" ? undefined : startFen);
    // chess.js load start position if default
    try {
      if (startFen && startFen !== "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1") {
        replay.load(startFen);
      }
    } catch (_e) {
      replay.reset();
    }

    const grades = Array.isArray(options.moveGradeHistory)
      ? options.moveGradeHistory
      : (gs.moveGradeHistory || []);
    const gradesByPly = new Map(grades.map((g) => [Number(g.ply), g]));
    const evals = Array.isArray(options.evalHistory) ? options.evalHistory : (gs.evalHistory || []);
    const exp = experimental();

    const d = options.date || new Date();
    const playerName = options.playerName
      || (typeof gamesCurrentPlayerName === "function" ? gamesCurrentPlayerName() : "Joueur");
    const gameNumber = options.gameNumber != null
      ? options.gameNumber
      : (typeof gamesCurrentNumber === "function" ? gamesCurrentNumber() : null);
    const userColor = options.userColor || gs.userColor || "w";

    const opponentName = options.opponentName || (typeof playingOpponentLabel === "function" ? playingOpponentLabel() : "Stockfish 19 · Elo inconnu");
    const headers = [
      ["Event", options.event || "SupaChess entraînement"],
      ["Site", options.site || SITE],
      ["Date", `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`],
      ["White", userColor === "w" ? playerName : opponentName],
      ["Black", userColor === "b" ? playerName : opponentName],
      ["SupaChessPlayerName", playerName],
      ["SupaChessGameNumber", gameNumber == null ? "" : String(gameNumber)],
      ["SupaChessUserColor", userColor],
      ["SupaChessEnriched", "true"],
    ];

    const moveTokens = [];
    for (let i = 0; i < verbose.length; i += 1) {
      const mv = verbose[i];
      const ply = i + 1;
      const played = replay.move({
        from: mv.from,
        to: mv.to,
        promotion: mv.promotion,
      });
      if (!played) break;

      const san = played.san;
      const grade = gradesByPly.get(ply) || null;
      const cat = grade && grade.category === "mistake" ? "error" : (grade && grade.category) || "unrated";
      const nag = NAG_BY_CATEGORY[cat] || "";
      const tag = exp && typeof exp.getTagForPly === "function" ? exp.getTagForPly(ply) : null;
      const commentBits = [];
      const evalBit = fmtEvalComment(evals[i]);
      if (evalBit) commentBits.push(evalBit);
      tagCommentParts(tag).forEach((part) => commentBits.push(part));
      const reason = shortReason(grade ? { ...grade, ply } : { ply, category: cat }, tag, san);
      if (reason && !commentBits.includes(reason)) {
        // Avoid duplicating identical tag lines already pushed
        const already = commentBits.some((b) => reason.includes(b) || b.includes(reason));
        if (!already) commentBits.push(reason);
      } else if (reason && commentBits.length === (evalBit ? 1 : 0)) {
        commentBits.push(reason);
      }

      let token = san + (nag ? " " + nag : "");
      if (commentBits.length) {
        const cleaned = commentBits.join(" | ").replace(/[{}]/g, "");
        token += ` { ${cleaned} }`;
      }

      if (ply % 2 === 1) {
        moveTokens.push(`${Math.ceil(ply / 2)}. ${token}`);
      } else {
        moveTokens.push(token);
      }
    }

    const headerBlock = headers
      .map(([k, v]) => `[${k} "${String(v).replace(/"/g, '\\"')}"]`)
      .join("\n");

    let result = "*";
    try {
      if (gs.chess.in_checkmate()) result = gs.chess.turn() === "w" ? "0-1" : "1-0";
      else if (gs.chess.in_draw()) result = "1/2-1/2";
    } catch (_e) {}

    return `${headerBlock}\n\n${moveTokens.join(" ")} ${result}\n`;
  }

  function downloadEnrichedPgn(opts) {
    const gs = gameState();
    if (!gs || !gs.chess || gs.chess.history().length === 0) {
      if (typeof alert === "function") alert("Aucun coup joué.");
      return null;
    }
    const pgn = buildEnrichedPgnString(opts);
    if (!pgn) {
      if (typeof alert === "function") alert("Impossible de construire le PGN enrichi.");
      return null;
    }
    const d = new Date();
    const blob = new Blob([pgn], { type: "application/x-chess-pgn" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `supachess_enriched_${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}.pgn`;
    a.click();
    URL.revokeObjectURL(a.href);
    return pgn;
  }

  function bindPgnButton() {
    if (typeof document === "undefined") return;
    const enrichedBtn = document.getElementById("btn-export-enriched-pgn");
    if (enrichedBtn && !enrichedBtn.dataset.enrichedBound) {
      enrichedBtn.dataset.enrichedBound = "1";
      enrichedBtn.addEventListener("click", () => downloadEnrichedPgn());
    }
    const pgnBtn = document.getElementById("btn-pgn");
    if (pgnBtn) {
      pgnBtn.title = "Exporter la partie en PGN enrichi (éval, tags pédagogiques, raisons)";
    }
  }

  const api = { buildEnrichedPgnString, downloadEnrichedPgn, bindPgnButton, SITE, NAG_BY_CATEGORY };
  if (typeof window !== "undefined") {
    window.SupaChessUpgrade = window.SupaChessUpgrade || {};
    window.SupaChessUpgrade.buildEnrichedPgnString = buildEnrichedPgnString;
    window.SupaChessUpgrade.downloadEnrichedPgn = downloadEnrichedPgn;
    window.SupaEnrichedPgn = api;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindPgnButton);
    else bindPgnButton();
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
