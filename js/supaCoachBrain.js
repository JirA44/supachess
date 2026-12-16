/* supaCoachBrain.js — règles pédagogiques symboliques, 100 % navigateur.
   Dépend de chess.js chargé avant ce fichier (globalThis.Chess).
   API : SupaCoachBrain.analyze(fen, { color, fullmoveNumber })
*/
(function (root) {
  "use strict";

  const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
  const NAME = { p: "pion", n: "cavalier", b: "fou", r: "tour", q: "dame", k: "roi" };
  const FILES = "abcdefgh";

  function squareRC(square) {
    return { r: 8 - Number(square[1]), c: FILES.indexOf(square[0]) };
  }
  function rcSquare(r, c) {
    return FILES[c] + String(8 - r);
  }
  function inside(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }
  function allPieces(chess, color) {
    const out = [];
    const board = chess.board();
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const piece = board[r][c];
      if (piece && (!color || piece.color === color)) {
        out.push({ ...piece, square: rcSquare(r, c), r, c });
      }
    }
    return out;
  }

  // Attaques géométriques. Les clouages ne sont pas filtrés : les résultats
  // sont des indices pédagogiques, jamais une preuve tactique.
  function attackersOf(chess, target, byColor) {
    const board = chess.board();
    const { r, c } = squareRC(target);
    const found = [];
    const add = (rr, cc) => {
      const p = board[rr][cc];
      if (p && p.color === byColor) found.push({ type: p.type, square: rcSquare(rr, cc), value: VALUE[p.type] });
    };

    const pawnRow = byColor === "w" ? r + 1 : r - 1;
    for (const cc of [c - 1, c + 1]) {
      if (inside(pawnRow, cc) && board[pawnRow][cc]?.type === "p" && board[pawnRow][cc].color === byColor) add(pawnRow, cc);
    }
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const rr = r + dr, cc = c + dc;
      if (inside(rr, cc) && board[rr][cc]?.type === "n" && board[rr][cc].color === byColor) add(rr, cc);
    }
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (inside(rr, cc) && board[rr][cc]?.type === "k" && board[rr][cc].color === byColor) add(rr, cc);
    }
    const rays = [
      { dirs: [[-1,0],[1,0],[0,-1],[0,1]], types: ["r","q"] },
      { dirs: [[-1,-1],[-1,1],[1,-1],[1,1]], types: ["b","q"] },
    ];
    for (const ray of rays) for (const [dr, dc] of ray.dirs) {
      let rr = r + dr, cc = c + dc;
      while (inside(rr, cc)) {
        const p = board[rr][cc];
        if (p) {
          if (p.color === byColor && ray.types.includes(p.type)) add(rr, cc);
          break;
        }
        rr += dr; cc += dc;
      }
    }
    return found;
  }

  function detectOverloaded(chess, color) {
    const enemy = color === "w" ? "b" : "w";
    const pieces = allPieces(chess, color).filter(p => p.type !== "k");
    const findings = [];
    for (const defender of pieces) {
      const defendedTargets = pieces.filter(target => {
        if (target.square === defender.square) return false;
        const enemyAttackers = attackersOf(chess, target.square, enemy);
        if (!enemyAttackers.length) return false;
        const friendlyDefenders = attackersOf(chess, target.square, color);
        return friendlyDefenders.some(a => a.square === defender.square);
      });
      if (defendedTargets.length >= 2) {
        const exclusive = defendedTargets.filter(target =>
          attackersOf(chess, target.square, color).length === 1
        );
        if (exclusive.length >= 2) {
          findings.push({
            id: "overloaded-piece", type: "warning", severity: "high", color,
            square: defender.square, targets: exclusive.map(p => p.square),
            message: `Ta ${NAME[defender.type]} en ${defender.square} est le seul défenseur de ${exclusive.map(p => p.square).join(" et ")} : il est surchargé.`,
            explanation: "Une seule pièce ne peut pas toujours remplir deux missions défensives si l'adversaire crée une menace supplémentaire.",
            principle: "Surcharge / défense multiple"
          });
        }
      }
    }
    return findings;
  }

  function detectBadBishops(chess, color) {
    const pieces = allPieces(chess, color);
    const pawns = pieces.filter(p => p.type === "p");
    const bishops = pieces.filter(p => p.type === "b");
    return bishops.flatMap(bishop => {
      const bishopColor = (bishop.r + bishop.c) % 2;
      const blockers = pawns.filter(p => (p.r + p.c) % 2 === bishopColor);
      if (blockers.length < 3) return [];
      const ownPawnSquares = new Set(pawns.map(p => p.square));
      // chess.js ne génère que les coups du trait : on construit une position
      // d'observation au trait du camp analysé pour mesurer la mobilité du fou.
      const probeParts = chess.fen().split(" ");
      probeParts[1] = color;
      probeParts[3] = "-";
      const ChessCtor = typeof Chess === "function" ? Chess : root.Chess;
      if (typeof ChessCtor !== "function") return [];
      const probe = new ChessCtor(probeParts.join(" "));
      const legalMoves = probe.moves({ square: bishop.square, verbose: true });
      // Un fou enfermé derrière ses propres pions, avec peu de cases utiles.
      const forwardMoves = legalMoves.filter(m => !ownPawnSquares.has(m.to));
      if (forwardMoves.length > 4) return [];
      return [{
        id: "bad-bishop", type: "plan", severity: "medium", color,
        square: bishop.square, targets: blockers.map(p => p.square),
        message: `Ton fou en ${bishop.square} est gêné par tes propres pions (${blockers.map(p => p.square).join(", ")}). Cherche à libérer ses diagonales ou à l'échanger contre une pièce active.`,
        explanation: "Un fou devient mauvais lorsque ses propres pions occupent durablement les cases de sa couleur et limitent ses diagonales.",
        principle: "Bon fou / mauvais fou"
      }];
    });
  }

  function detectRooksOnOpenFiles(chess, color) {
    const pieces = allPieces(chess, color);
    const pawns = allPieces(chess).filter(p => p.type === "p");
    const rooks = pieces.filter(p => p.type === "r");
    const findings = [];
    for (const rook of rooks) {
      const file = rook.square[0];
      const filePawns = pawns.filter(p => p.square[0] === file);
      if (filePawns.length) continue;
      const homeRank = color === "w" ? "1" : "8";
      const enemyRook = pieces.find(p => p.type === "r" && p.square[0] === file && p.square[1] !== homeRank);
      if (rook.square[1] === homeRank) {
        findings.push({
          id: "rook-open-file", type: "plan", severity: "low", color,
          square: rook.square, targets: [file],
          message: `La colonne ${file} est ouverte : ta tour en ${rook.square} peut la prendre, mais vérifie si une case plus active permet de l'occuper immédiatement.`,
          explanation: "Une tour gagne souvent en activité sur une colonne ouverte. Le meilleur placement dépend toutefois des cases d'entrée et des tactiques.",
          principle: "Tour sur colonne ouverte"
        });
      }
    }
    return findings;
  }

  function detectKingInCenter(chess, color, fullmoveNumber) {
    const king = allPieces(chess, color).find(p => p.type === "k");
    if (!king || !["e", "d"].includes(king.square[0])) return [];
    const homeRank = color === "w" ? "1" : "8";
    if (king.square !== "e" + homeRank) return [];
    const fen = chess.fen().split(" ");
    const rights = fen[2] || "-";
    const canCastle = color === "w" ? /[KQ]/.test(rights) : /[kq]/.test(rights);
    if (!canCastle || fullmoveNumber < 12) return [];
    const centralFiles = allPieces(chess).filter(p => p.type === "p" && ["d","e"].includes(p.square[0]));
    const centralOpen = centralFiles.length <= 2;
    if (!centralOpen) return [];
    return [{
      id: "king-in-center", type: "warning", severity: "high", color,
      square: king.square, targets: ["d","e"],
      message: `Ton roi est encore au centre au coup ${fullmoveNumber}, alors que les colonnes centrales commencent à s'ouvrir. Évalue le roque et la sécurité avant de poursuivre ton plan.`,
      explanation: "Un roi au centre peut devenir vulnérable lorsque les colonnes centrales s'ouvrent. Le roque n'est pas automatique : il faut vérifier qu'il est légal et sûr.",
      principle: "Sécurité du roi / retard de roque"
    }];
  }

  function analyze(fen, options) {
    // vendor/chess.js exposes a top-level lexical `const Chess`, not window.Chess.
    // Resolve that browser-script binding first, then fall back to an explicit global.
    const ChessCtor = typeof Chess === "function" ? Chess : root.Chess;
    if (typeof ChessCtor !== "function") throw new Error("SupaCoachBrain nécessite chess.js chargé avant lui.");
    const chess = new ChessCtor(fen);
    const opts = options || {};
    const color = opts.color || chess.turn();
    if (color !== "w" && color !== "b") throw new Error("color doit être 'w' ou 'b'.");
    const fullmoveNumber = Number(opts.fullmoveNumber) || Number(chess.fen().split(" ")[5]) || 1;
    const findings = [
      ...detectOverloaded(chess, color),
      ...detectBadBishops(chess, color),
      ...detectRooksOnOpenFiles(chess, color),
      ...detectKingInCenter(chess, color, fullmoveNumber)
    ];
    const unique = new Map();
    for (const item of findings) unique.set(item.id + ":" + item.square, item);
    return {
      fen: chess.fen(),
      color,
      fullmoveNumber,
      findings: [...unique.values()],
      summary: findings.length
        ? `${findings.length} indice(s) pédagogique(s) détecté(s).`
        : "Aucun des quatre motifs ciblés n'a été détecté dans cette position."
    };
  }

  root.SupaCoachBrain = Object.freeze({ analyze, attackersOf });
})(typeof globalThis !== "undefined" ? globalThis : window);
