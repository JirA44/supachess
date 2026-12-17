/* File de prémoves (2–3 coups) — skill de jeu, pas une aide d’analyse.
   Cap Lichess/Chess.com-like : jusqu’à 3 coups enfilés pendant le tour adverse.
   Exécution : au demi-coup suivant de la couleur, tenter le 1er ; illégal → file vidée. */
"use strict";

(() => {
  const CAP = 3;

  /** @type {Record<"w"|"b", Array<{from:string,to:string,promotion?:string}>>} */
  const queues = { w: [], b: [] };

  function normalizeColor(color) {
    return color === "b" ? "b" : "w";
  }

  function clear(color) {
    if (color == null) {
      queues.w = [];
      queues.b = [];
      return;
    }
    queues[normalizeColor(color)] = [];
  }

  function list(color) {
    if (color == null) return queues.w.concat(queues.b);
    return queues[normalizeColor(color)].slice();
  }

  function size(color) {
    if (color == null) return queues.w.length + queues.b.length;
    return queues[normalizeColor(color)].length;
  }

  function peek(color) {
    const q = queues[normalizeColor(color)];
    return q.length ? { ...q[0] } : null;
  }

  function shift(color) {
    const q = queues[normalizeColor(color)];
    return q.length ? q.shift() : null;
  }

  function isFull(color) {
    return size(color) >= CAP;
  }

  /**
   * Plateau fantôme : applique les prémoves déjà en file comme coups consécutifs
   * de la même couleur (projection optimiste, sans réponse adverse).
   */
  function ghostBoard(ChessCtor, fen, color, existingQueue) {
    if (typeof ChessCtor !== "function" || !fen) return null;
    let probe;
    try {
      probe = new ChessCtor(fen);
    } catch (_) {
      return null;
    }
    const side = normalizeColor(color);
    const queue = existingQueue || queues[side];

    function forceSideToMove(board) {
      const parts = String(board.fen()).split(" ");
      if (parts.length < 4) return false;
      parts[1] = side;
      // chess.js refuse souvent une FEN avec en-passant si le trait forcé
      // ne correspond plus au pion qui vient d’avancer — on neutralise EP.
      parts[3] = "-";
      try {
        return Boolean(board.load(parts.join(" ")));
      } catch (_) {
        return false;
      }
    }

    for (const move of queue) {
      if (!forceSideToMove(probe)) return null;
      const played = probe.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || undefined,
      });
      if (!played) return null;
    }
    if (!forceSideToMove(probe)) return null;
    return probe;
  }

  function legalTargetsFrom(ChessCtor, fen, color, fromSq) {
    const ghost = ghostBoard(ChessCtor, fen, color, queues[normalizeColor(color)]);
    if (!ghost || !fromSq) return [];
    const piece = ghost.get(fromSq);
    if (!piece || piece.color !== normalizeColor(color)) return [];
    return ghost.moves({ square: fromSq, verbose: true });
  }

  /**
   * Enfile un prémove s’il est légal sur le plateau fantôme.
   * @returns {{ ok: boolean, reason?: string, size?: number }}
   */
  function enqueue(color, move, ChessCtor, fen) {
    const side = normalizeColor(color);
    if (!move || !move.from || !move.to) return { ok: false, reason: "invalid" };
    if (isFull(side)) return { ok: false, reason: "full" };
    const ghost = ghostBoard(ChessCtor, fen, side, queues[side]);
    if (!ghost) return { ok: false, reason: "ghost" };
    const promotion = move.promotion || undefined;
    const played = ghost.move({ from: move.from, to: move.to, promotion });
    if (!played) return { ok: false, reason: "illegal" };
    const entry = { from: move.from, to: move.to };
    if (promotion) entry.promotion = promotion;
    else if (played.flags && String(played.flags).includes("p")) entry.promotion = "q";
    queues[side].push(entry);
    return { ok: true, size: queues[side].length };
  }

  /** Modes où une vraie partie autorise le prémove (skill, pas aide). */
  function isPremoveGameMode(gameMode) {
    return gameMode === "vs-engine" || gameMode === "vs-human";
  }

  /**
   * Couleur autorisée à enfiler pendant l’attente.
   * vs-engine : camp utilisateur pendant réflexion / analyse adverse.
   * vs-human : camp qui n’est pas au trait.
   */
  function waitingColor(ctx) {
    if (!ctx || !isPremoveGameMode(ctx.gameMode)) return null;
    if (ctx.paused || ctx.phase === "gameover" || ctx.phase === "init" || ctx.phase === "coach") return null;
    if (ctx.gameMode === "vs-engine") {
      if (ctx.phase === "engineThinking" || ctx.phase === "analyzing") return ctx.userColor === "b" ? "b" : "w";
      return null;
    }
    if (ctx.gameMode === "vs-human") {
      if (ctx.phase !== "userTurn") return null;
      return ctx.turn === "w" ? "b" : "w";
    }
    return null;
  }

  const api = {
    CAP,
    clear,
    list,
    size,
    peek,
    shift,
    isFull,
    enqueue,
    ghostBoard,
    legalTargetsFrom,
    isPremoveGameMode,
    waitingColor,
  };

  if (typeof window !== "undefined") {
    window.SupaChessPremoveQueue = api;
  }
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})();
