/* SupaCoachBrain — diagnostics stratégiques + indices progressifs 1/3→3/3. */
"use strict";
(function (global) {
  const FILES = "abcdefgh";

  function ChessCtor() {
    return global.Chess || (typeof Chess !== "undefined" ? Chess : null);
  }

  function pieceName(type, color) {
    const names = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };
    const base = names[type] || "pièce";
    return (color === "w" ? "Blancs" : "Noirs") + " · " + base;
  }

  function attackers(chess, square, byColor) {
    const out = [];
    try {
      const board = chess.board();
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = board[r][c];
          if (!p || p.color !== byColor) continue;
          const from = FILES[c] + (8 - r);
          const moves = chess.moves({ square: from, verbose: true }) || [];
          if (moves.some((m) => m.to === square)) out.push(from);
        }
      }
    } catch (_) {}
    return out;
  }

  function findOverloaded(chess, side) {
    const board = chess.board();
    const enemy = side === "w" ? "b" : "w";
    const hits = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.color !== side || p.type === "k" || p.type === "p") continue;
        const sq = FILES[c] + (8 - r);
        // Cibles alliées que cette pièce défend (attaquées par l'adversaire)
        let defendedUnderFire = 0;
        for (let r2 = 0; r2 < 8; r2++) {
          for (let c2 = 0; c2 < 8; c2++) {
            const ally = board[r2][c2];
            if (!ally || ally.color !== side) continue;
            const target = FILES[c2] + (8 - r2);
            if (target === sq) continue;
            const defends = attackers(chess, target, side).includes(sq);
            const underFire = attackers(chess, target, enemy).length > 0;
            if (defends && underFire) defendedUnderFire++;
          }
        }
        if (defendedUnderFire >= 2) {
          hits.push({ square: sq, piece: p, count: defendedUnderFire });
        }
      }
    }
    return hits;
  }

  function findBadBishops(chess, side) {
    const board = chess.board();
    const bad = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.color !== side || p.type !== "b") continue;
        const sq = FILES[c] + (8 - r);
        const colorComplex = (r + c) % 2; // 0 clair / 1 sombre selon orientation
        let ownPawnsOnColor = 0;
        let blocked = 0;
        for (let r2 = 0; r2 < 8; r2++) {
          for (let c2 = 0; c2 < 8; c2++) {
            const q = board[r2][c2];
            if (!q || q.color !== side || q.type !== "p") continue;
            if ((r2 + c2) % 2 !== colorComplex) continue;
            ownPawnsOnColor++;
            // pion adjacent qui bouche une diagonale proche
            if (Math.abs(r2 - r) <= 2 && Math.abs(c2 - c) <= 2) blocked++;
          }
        }
        if (ownPawnsOnColor >= 3 && blocked >= 2) {
          bad.push({ square: sq, pawns: ownPawnsOnColor });
        }
      }
    }
    return bad;
  }

  function openFiles(chess) {
    const board = chess.board();
    const open = [];
    for (let c = 0; c < 8; c++) {
      let pawns = 0;
      for (let r = 0; r < 8; r++) {
        const p = board[r][c];
        if (p && p.type === "p") pawns++;
      }
      if (pawns === 0) open.push(FILES[c]);
    }
    return open;
  }

  function kingCentral(chess, side) {
    const board = chess.board();
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.color !== side || p.type !== "k") continue;
        const file = FILES[c];
        const rank = 8 - r;
        const centralFile = file === "d" || file === "e" || file === "c" || file === "f";
        const midRank = side === "w" ? rank >= 3 && rank <= 5 : rank <= 6 && rank >= 4;
        return centralFile && midRank ? { square: file + rank } : null;
      }
    }
    return null;
  }

  function zoneOfSan(san) {
    if (!san) return "le centre";
    const m = String(san).match(/([a-h][1-8])/);
    if (!m) return "la zone active";
    const file = m[1][0];
    const rank = Number(m[1][1]);
    if ("abcdefgh".indexOf(file) <= 2) return "l’aile dame";
    if ("abcdefgh".indexOf(file) >= 5) return "l’aile roi";
    if (rank <= 3) return "le camp des Blancs";
    if (rank >= 6) return "le camp des Noirs";
    return "le centre";
  }

  class SupaCoachBrain {
    static analyze(fen, options = {}) {
      const Chess = ChessCtor();
      if (!Chess) throw new Error("Chess indisponible");
      const chess = new Chess(fen);
      const color = options.color === "b" || options.color === "w" ? options.color : chess.turn();
      const fullmove = Number(options.fullmoveNumber ?? String(fen).split(/\s+/)[5]) || 1;
      const findings = findBadBishops(chess, color).map(item => ({
        id: "bad-bishop", square: item.square, type: "warning",
        message: `Le fou en ${item.square} est limité par ses propres pions.`
      }));
      const files = openFiles(chess);
      const homeRank = color === "w" ? "1" : "8";
      for (const file of files) {
        const square = file + homeRank;
        const piece = chess.get(square);
        if (piece?.type === "r" && piece.color === color) findings.push({
          id: "rook-open-file", square, type: "positive", message: `La tour en ${square} occupe une colonne ouverte.`
        });
      }
      const kingSquare = "e" + homeRank;
      const king = chess.get(kingSquare);
      if (fullmove >= 10 && king?.type === "k" && king.color === color) {
        findings.push({ id: "king-in-center", square: kingSquare, type: "warning",
          message: `Le roi en ${kingSquare} reste au centre après l’ouverture.` });
      }
      return { color, findings, summary: findings.length ? "Points à surveiller dans la position." : "Aucun point structurel détecté." };
    }

    analyzePositionAndMove({
      fenBefore,
      userMoveSan,
      bestMoveSan,
      evalBefore,
      evalAfter,
      moveDurationSec = 0,
      forcedOverCoachCount = 0,
    }) {
      const Chess = ChessCtor();
      const insights = [];
      let coachSummary = "Coup enregistré — continue à comparer avec le top Stockfish.";
      let progressiveHints = null;

      const beforeCp = Number(evalBefore);
      const afterCp = Number(evalAfter);
      const loss = Number.isFinite(beforeCp) && Number.isFinite(afterCp)
        ? Math.max(0, beforeCp - afterCp)
        : null;

      if (Number(moveDurationSec) > 0 && Number(moveDurationSec) < 1.2 && (loss == null || loss >= 30)) {
        insights.push({
          tag: "Impulsivité",
          text: `Coup joué en ${Number(moveDurationSec).toFixed(1)} s — ralentis avant les décisions critiques.`,
        });
      }

      if (forcedOverCoachCount > 0) {
        insights.push({
          tag: "Coach forcé",
          text: `Tu as forcé ${forcedOverCoachCount} fois malgré l’alerte coach — privilégie le top-1 quand la perte dépasse le seuil.`,
        });
      }

      if (Chess && fenBefore) {
        try {
          const chess = new Chess(fenBefore);
          const side = chess.turn();
          const overloaded = findOverloaded(chess, side);
          if (overloaded[0]) {
            insights.push({
              tag: "Pièce surchargée",
              text: `${pieceName(overloaded[0].piece.type, side)} sur ${overloaded[0].square} défend ${overloaded[0].count} cibles sous feu.`,
            });
          }
          const badBishops = findBadBishops(chess, side);
          if (badBishops[0]) {
            insights.push({
              tag: "Mauvais fou",
              text: `Fou ${badBishops[0].square} gêné par ${badBishops[0].pawns} pions de sa couleur — cherche à l’ouvrir ou l’échanger.`,
            });
          }
          const opens = openFiles(chess);
          if (opens.length) {
            insights.push({
              tag: "Colonne ouverte",
              text: `Colonnes sans pions : ${opens.join(", ").toUpperCase()} — place-y tours/dame.`,
            });
          }
          const king = kingCentral(chess, side);
          if (king) {
            insights.push({
              tag: "Roi au centre",
              text: `Roi encore sur ${king.square} — roque ou mise à l’abri avant d’ouvrir le centre.`,
            });
          }
        } catch (_) {}
      }

      if (loss != null) {
        if (loss >= 200) coachSummary = `Gaffe détectée (${(loss / 100).toFixed(2)} pion) — revois le motif avant de rejouer.`;
        else if (loss >= 60) coachSummary = `Erreur nette (${(loss / 100).toFixed(2)} pion) — compare avec ${bestMoveSan || "le top Stockfish"}.`;
        else if (loss >= 30) coachSummary = `Imprécision (${(loss / 100).toFixed(2)} pion) — le plan était proche mais perfectible.`;
        else if (loss <= 10) coachSummary = "Très bon coup — tu restes dans le top Stockfish.";
        else coachSummary = "Coup correct — garde ce rythme de décision.";
      }

      if (loss != null && loss >= 30 && bestMoveSan) {
        progressiveHints = {
          hint1_zone: `Indice 1/3 — Regarde ${zoneOfSan(bestMoveSan)}.`,
          hint2_piece: `Indice 2/3 — La pièce clé du meilleur coup est liée à ${bestMoveSan.replace(/[+#]/g, "")}.`,
          hint3_action: `Indice 3/3 — Joue exactement ${bestMoveSan}.`,
        };
      }

      return { coachSummary, insights, progressiveHints, lossCp: loss };
    }
  }

  global.SupaChessUpgrade = global.SupaChessUpgrade || {};
  global.SupaChessUpgrade.SupaCoachBrain = SupaCoachBrain;
  global.SupaCoachBrain = SupaCoachBrain;
  if (typeof module !== "undefined" && module.exports) module.exports = { SupaCoachBrain };
})(typeof window !== "undefined" ? window : globalThis);
