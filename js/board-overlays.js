/* board-overlays.js — calques pédagogiques superposés à l'échiquier.
   Cinq couches SVG indépendantes : bestMove, threats, hanging, pins, pawnBreaks.
   Les détecteurs sont des fonctions pures sur une position chess.js : chaque
   signal affiché est vérifiable (cases, valeurs, attackers, defenders).
   Exportable en CommonJS pour les tests node --test. */
"use strict";
const SupaChessBoardOverlays = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const SQUARE_SIZE = 100;
  const VIEW_BOX = "0 0 800 800";
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const LAYERS = ["bestMove", "threats", "hanging", "pins", "pawnBreaks"];

  const FILES = "abcdefgh";
  const SQUARES = [];
  for (let rank = 1; rank <= 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) SQUARES.push(FILES[file] + rank);
  }

  const other = (color) => (color === "w" ? "b" : "w");
  const isValidSquare = (square) => typeof square === "string" && /^[a-h][1-8]$/.test(square);
  const pieceValue = (type) => (Object.prototype.hasOwnProperty.call(PIECE_VALUES, type) ? PIECE_VALUES[type] : 0);

  /* ── Géométrie ─────────────────────────────────────────────────────── */

  function squareToPoint(square, flipped) {
    if (!isValidSquare(square)) return null;
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]);
    const column = flipped ? 7 - file : file;
    const row = flipped ? rank - 1 : 8 - rank;
    return { x: column * SQUARE_SIZE + SQUARE_SIZE / 2, y: row * SQUARE_SIZE + SQUARE_SIZE / 2 };
  }

  function squareToRect(square, flipped) {
    if (!isValidSquare(square)) return null;
    const file = square.charCodeAt(0) - 97;
    const rank = Number(square[1]);
    const column = flipped ? 7 - file : file;
    const row = flipped ? rank - 1 : 8 - rank;
    return { x: column * SQUARE_SIZE, y: row * SQUARE_SIZE, width: SQUARE_SIZE, height: SQUARE_SIZE };
  }

  /* ── Attaques géométriques ─────────────────────────────────────────── */

  const KNIGHT_OFFSETS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
  const KING_OFFSETS = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
  const ROOK_DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  const BISHOP_DIRS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

  function offsetSquare(square, df, dr) {
    const file = square.charCodeAt(0) - 97 + df;
    const rank = Number(square[1]) + dr;
    if (file < 0 || file > 7 || rank < 1 || rank > 8) return null;
    return FILES[file] + rank;
  }

  /* Cases traversées depuis `from` dans une direction, arrêt à la première case occupée incluse. */
  function ray(chess, from, df, dr) {
    const squares = [];
    let current = offsetSquare(from, df, dr);
    while (current) {
      squares.push(current);
      if (chess.get(current)) break;
      current = offsetSquare(current, df, dr);
    }
    return squares;
  }

  /* Une pièce attaque-t-elle `target` ? Règle FIDE : une pièce clouée attaque quand même. */
  function attacksSquare(chess, from, target) {
    if (!isValidSquare(from) || !isValidSquare(target) || from === target) return false;
    const piece = chess.get(from);
    if (!piece) return false;
    const fileDiff = target.charCodeAt(0) - from.charCodeAt(0);
    const rankDiff = Number(target[1]) - Number(from[1]);
    if (piece.type === "p") {
      const forward = piece.color === "w" ? 1 : -1;
      return Math.abs(fileDiff) === 1 && rankDiff === forward;
    }
    if (piece.type === "n") {
      return KNIGHT_OFFSETS.some(([df, dr]) => Math.abs(fileDiff) === Math.abs(df) && Math.abs(rankDiff) === Math.abs(dr));
    }
    if (piece.type === "k") {
      return KING_OFFSETS.some(([df, dr]) => fileDiff === df && rankDiff === dr);
    }
    const straight = fileDiff === 0 || rankDiff === 0;
    const diagonal = Math.abs(fileDiff) === Math.abs(rankDiff);
    if (piece.type === "r" && straight) return clearPath(chess, from, target, ROOK_DIRS);
    if (piece.type === "b" && diagonal) return clearPath(chess, from, target, BISHOP_DIRS);
    if (piece.type === "q" && (straight || diagonal)) {
      const dirs = straight ? ROOK_DIRS : BISHOP_DIRS;
      return clearPath(chess, from, target, dirs);
    }
    return false;
  }

  function clearPath(chess, from, target, dirs) {
    const fileDiff = target.charCodeAt(0) - from.charCodeAt(0);
    const rankDiff = Number(target[1]) - Number(from[1]);
    const df = Math.sign(fileDiff);
    const dr = Math.sign(rankDiff);
    if (!dirs.some(([cd, cr]) => cd === df && cr === dr)) return false;
    const squares = ray(chess, from, df, dr);
    for (const square of squares) {
      if (square === target) return true;
      if (chess.get(square)) return false;
    }
    return false;
  }

  /* Cases des pièces de `color` qui attaquent `square`. */
  function attackersOf(chess, square, color) {
    const attackers = [];
    for (const from of SQUARES) {
      const piece = chess.get(from);
      if (!piece || piece.color !== color) continue;
      if (attacksSquare(chess, from, square)) attackers.push(from);
    }
    return attackers;
  }

  function findPiece(chess, color, type) {
    for (const square of SQUARES) {
      const piece = chess.get(square);
      if (piece && piece.color === color && piece.type === type) return square;
    }
    return null;
  }

  /* ── Détecteurs ────────────────────────────────────────────────────── */

  /* Pièces de `color` attaquées par l'adversaire et moins défendues qu'attaquées. */
  function detectHanging(chess, color) {
    const enemy = other(color);
    const hanging = [];
    for (const square of SQUARES) {
      const piece = chess.get(square);
      if (!piece || piece.color !== color) continue;
      const attackers = attackersOf(chess, square, enemy);
      if (!attackers.length) continue;
      const defenders = attackersOf(chess, square, color);
      if (attackers.length <= defenders.length) continue;
      hanging.push({
        square,
        piece: piece.type,
        value: pieceValue(piece.type),
        attackers,
        defenders,
        severity: pieceValue(piece.type) + (attackers.length - defenders.length),
      });
    }
    return hanging.sort((a, b) => b.severity - a.severity);
  }

  /* Clouages : une pièce de `color` bloque une ligne ennemi vers son roi
     (clouage absolu) ou vers une pièce de valeur (clouage relatif). */
  function detectPins(chess, color) {
    const enemy = other(color);
    const pins = [];
    for (const from of SQUARES) {
      const piece = chess.get(from);
      if (!piece || piece.color !== enemy) continue;
      if (piece.type !== "r" && piece.type !== "b" && piece.type !== "q") continue;
      const dirs = piece.type === "r" ? ROOK_DIRS : piece.type === "b" ? BISHOP_DIRS : ROOK_DIRS.concat(BISHOP_DIRS);
      for (const [df, dr] of dirs) {
        const line = ray(chess, from, df, dr);
        const blockerSquare = line.find((square) => Boolean(chess.get(square)));
        if (!blockerSquare) continue;
        const blocker = chess.get(blockerSquare);
        if (blocker.color !== color) continue;
        const behind = ray(chess, blockerSquare, df, dr);
        const targetSquare = behind.find((square) => Boolean(chess.get(square)));
        if (!targetSquare) continue;
        const target = chess.get(targetSquare);
        if (target.color !== color) continue;
        if (target.type === "k") {
          pins.push({ from: blockerSquare, to: from, pinned: blockerSquare, pinner: from, target: targetSquare, targetType: "k", absolute: true, color });
        } else if (target.type === "q" || target.type === "r") {
          pins.push({ from: blockerSquare, to: from, pinned: blockerSquare, pinner: from, target: targetSquare, targetType: target.type, absolute: false, color });
        }
      }
    }
    return pins;
  }

  /* Menaces adverses : pièces de l'adversaire qui attaquent notre matériel. */
  function detectThreats(chess, color) {
    const enemy = other(color);
    const threats = [];
    for (const square of SQUARES) {
      const piece = chess.get(square);
      if (!piece || piece.color !== color) continue;
      const value = pieceValue(piece.type);
      if (value < 3) continue;
      for (const attacker of attackersOf(chess, square, enemy)) {
        threats.push({ from: attacker, to: square, piece: piece.type, value });
      }
    }
    return threats.sort((a, b) => b.value - a.value);
  }

  /* Ruptures de pions : double pion bloqué ou pion de 4e prêt à avancer. */
  function detectPawnBreaks(chess, color) {
    const forward = color === "w" ? 1 : -1;
    const breaks = [];
    for (const square of SQUARES) {
      const piece = chess.get(square);
      if (!piece || piece.color !== color || piece.type !== "p") continue;
      const rank = Number(square[1]);
      if (rank === 2) {
        const one = offsetSquare(square, 0, forward);
        const two = offsetSquare(square, 0, forward * 2);
        if (one && two && !chess.get(one) && !chess.get(two)) breaks.push({ from: square, to: two, kind: "double-push" });
      } else if (rank === 4) {
        const one = offsetSquare(square, 0, forward);
        if (one && !chess.get(one)) breaks.push({ from: square, to: one, kind: "advance" });
      }
    }
    return breaks;
  }

  function chessConstructor() {
    if (typeof Chess !== "undefined" && typeof Chess === "function") return Chess;
    if (typeof globalThis !== "undefined" && typeof globalThis.Chess === "function") return globalThis.Chess;
    return null;
  }

  function clonePosition(chess) {
    const Ctor = chessConstructor();
    if (!Ctor) return null;
    try { return new Ctor(chess.fen()); } catch (_error) { return null; }
  }

  /* Fourchettes : coups légaux qui attaquent deux pièces de valeur ≥ cavalier. */
  function detectForks(chess, color) {
    const forks = [];
    let moves = [];
    try { moves = chess.moves({ verbose: true }) || []; } catch (_error) { moves = []; }
    for (const move of moves) {
      if (move.color !== color) continue;
      const clone = clonePosition(chess);
      if (!clone) continue;
      const played = clone.move({
        from: move.from,
        to: move.to,
        promotion: move.promotion || (move.flags && move.flags.includes("e") ? "q" : undefined),
      });
      if (!played) continue;
      const targets = [];
      for (const square of SQUARES) {
        if (square === move.to) continue;
        const target = clone.get(square);
        if (!target || target.color === color || target.type === "k") continue;
        if (pieceValue(target.type) < 3) continue;
        if (!attacksSquare(clone, move.to, square)) continue;
        const defenders = attackersOf(clone, square, color);
        targets.push({ square, piece: target.type, value: pieceValue(target.type), defended: defenders.length > 0 });
      }
      if (targets.length >= 2) {
        forks.push({ from: move.from, to: move.to, san: played.san, targets, check: clone.in_check() });
      }
    }
    return forks;
  }

  function computeOverlays(chess, options) {
    const settings = options || {};
    const color = settings.color || chess.turn();
    return {
      color,
      hanging: detectHanging(chess, color),
      pins: detectPins(chess, color),
      threats: detectThreats(chess, color),
      pawnBreaks: detectPawnBreaks(chess, color),
      forks: settings.includeForks === false ? [] : detectForks(chess, color),
    };
  }

  /* Panneau « Calques pédagogiques » : superpose les signaux vérifiables sur
     l'échiquier. Le recalcul est limité (une fois par position, 250 ms). */
  function initPedagogyOverlayPanel(options) {
    if (typeof document === "undefined") return null;
    const settings = options || {};
    const board = settings.board || document.getElementById("board");
    const button = settings.button || document.getElementById("btn-pedagogy-overlays");
    if (!board || !button) return null;
    const renderer = createOverlayRenderer(board);
    if (!renderer) return null;
    let enabled = false;
    let gameTypeLocked = false;
    let lastFen = "";
    let lastTime = 0;

    function appState() {
      try {
        return typeof state !== "undefined" ? state : (typeof window !== "undefined" ? window.SupaChessGameState || null : null);
      } catch (_error) { return null; }
    }

    function preMoveAidsBlocked() {
      try {
        if (typeof window !== "undefined" && typeof window.SupaChessPreMoveAidsAllowed === "function") {
          return !window.SupaChessPreMoveAidsAllowed();
        }
        const diagnostic = JSON.parse(localStorage.getItem("supachess-level-diagnostic") || "null");
        return Boolean(diagnostic && diagnostic.active);
      } catch (_error) { return false; }
    }

    function syncLockUi() {
      button.disabled = gameTypeLocked;
      if (gameTypeLocked) {
        enabled = false;
        button.setAttribute("aria-pressed", "false");
        button.textContent = "Calques pédagogiques : OFF (type de partie)";
        button.title = window.SupaChessGameTypeAids?.lockReasonFr?.() || "Calques désactivés pour ce type de partie";
        renderer.render({});
        return;
      }
      button.setAttribute("aria-pressed", String(enabled));
      button.textContent = "Calques pédagogiques : " + (enabled ? "ON" : "OFF");
      button.title = enabled
        ? "Calques affichés : meilleure flèche, menaces, pièces en prise, clouages et ruptures de pions."
        : "Active l'affichage des signaux pédagogiques vérifiables sur l'échiquier.";
    }

    function lockForGameType(locked) {
      gameTypeLocked = locked == null ? preMoveAidsBlocked() : Boolean(locked);
      if (gameTypeLocked) enabled = false;
      syncLockUi();
      if (!gameTypeLocked && enabled) update(true);
    }
    /** @deprecated alias — préférer lockForGameType */
    function lockForDiagnostic(locked) { lockForGameType(locked); }

    function update(force) {
      if (gameTypeLocked) {
        renderer.render({});
        return;
      }
      if (!enabled && !force) return;
      const game = appState();
      const chess = game && game.chess;
      if (!chess) return;
      const fen = chess.fen();
      const now = Date.now();
      if (!force && (fen === lastFen || now - lastTime < 250)) return;
      lastFen = fen;
      lastTime = now;
      const color = (game && game.userColor) || chess.turn();
      const signals = computeOverlays(chess, { color, includeForks: false });
      const candidates = Array.isArray(game.candidates) ? game.candidates : [];
      const best = candidates.find((candidate) => candidate && candidate.rank === 1 && typeof candidate.uci === "string");
      renderer.render({
        flipped: typeof boardUI !== "undefined" && boardUI ? Boolean(boardUI.flipped) : false,
        bestMove: best ? { from: best.uci.slice(0, 2), to: best.uci.slice(2, 4) } : null,
        threats: signals.threats,
        hanging: signals.hanging,
        pins: signals.pins,
        pawnBreaks: signals.pawnBreaks,
      });
    }

    button.addEventListener("click", () => {
      if (gameTypeLocked) return;
      enabled = !enabled;
      syncLockUi();
      if (!enabled) renderer.render({});
      else update(true);
    });

    if (typeof boardUI !== "undefined" && boardUI && typeof boardUI.render === "function") {
      const original = boardUI.render.bind(boardUI);
      boardUI.render = function (chess) {
        const result = original(chess);
        update(false);
        return result;
      };
    }
    lockForGameType(preMoveAidsBlocked());
    const resync = () => lockForGameType(preMoveAidsBlocked());
    window.addEventListener("supachess:level-diagnostic-change", resync);
    document.addEventListener("supachess:level-diagnostic-change", resync);
    window.addEventListener("supachess:unassisted-mode-change", resync);
    document.addEventListener("supachess:unassisted-mode-change", resync);
    renderer.render({});
    return { update, renderer, isEnabled: () => enabled && !gameTypeLocked, lockForGameType, lockForDiagnostic };
  }

  /* ── Rendu SVG ─────────────────────────────────────────────────────── */

  function createOverlayRenderer(root, options) {
    if (!root || typeof root.appendChild !== "function") return null;
    const settings = options || {};
    let flipped = Boolean(settings.flipped);
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("class", "board-pedagogy-overlay");
    svg.setAttribute("viewBox", VIEW_BOX);
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const groups = {};
    for (const layer of LAYERS) {
      const group = document.createElementNS(SVG_NS, "g");
      group.setAttribute("class", "overlay-layer overlay-" + layer);
      group.setAttribute("data-layer", layer);
      svg.appendChild(group);
      groups[layer] = group;
    }
    root.appendChild(svg);

    function clear(group) {
      while (group.firstChild) group.removeChild(group.firstChild);
    }

    function line(group, from, to, className) {
      const start = squareToPoint(from, flipped);
      const end = squareToPoint(to, flipped);
      if (!start || !end) return null;
      const element = document.createElementNS(SVG_NS, "line");
      element.setAttribute("x1", String(start.x));
      element.setAttribute("y1", String(start.y));
      element.setAttribute("x2", String(end.x));
      element.setAttribute("y2", String(end.y));
      element.setAttribute("class", className);
      group.appendChild(element);
      return element;
    }

    function square(group, name, className) {
      const rect = squareToRect(name, flipped);
      if (!rect) return null;
      const element = document.createElementNS(SVG_NS, "rect");
      element.setAttribute("x", String(rect.x + 8));
      element.setAttribute("y", String(rect.y + 8));
      element.setAttribute("width", String(rect.width - 16));
      element.setAttribute("height", String(rect.height - 16));
      element.setAttribute("rx", "10");
      element.setAttribute("class", className);
      group.appendChild(element);
      return element;
    }

    function render(payload) {
      const data = payload || {};
      if (typeof data.flipped === "boolean") flipped = data.flipped;
      for (const layer of LAYERS) clear(groups[layer]);
      const best = data.bestMove;
      if (best && isValidSquare(best.from) && isValidSquare(best.to)) {
        line(groups.bestMove, best.from, best.to, "overlay-arrow overlay-arrow-best");
      }
      for (const threat of data.threats || []) {
        line(groups.threats, threat.from, threat.to, "overlay-arrow overlay-arrow-threat");
      }
      for (const pin of data.pins || []) {
        line(groups.pins, pin.from, pin.to, "overlay-arrow overlay-arrow-pin");
      }
      for (const item of data.hanging || []) {
        square(groups.hanging, item.square, "overlay-square overlay-square-hanging");
      }
      for (const item of data.pawnBreaks || []) {
        square(groups.pawnBreaks, item.to, "overlay-square overlay-square-pawnbreak");
      }
      svg.setAttribute("data-active-layers", LAYERS.filter((layer) => {
        const value = data[layer];
        if (Array.isArray(value)) return value.length > 0;
        return Boolean(value);
      }).join(" "));
      return svg;
    }

    return {
      svg,
      render,
      setFlipped(value) { flipped = Boolean(value); },
      destroy() {
        if (svg.parentNode && typeof svg.parentNode.removeChild === "function") svg.parentNode.removeChild(svg);
      },
    };
  }

  return {
    SVG_NS,
    SQUARE_SIZE,
    VIEW_BOX,
    LAYERS,
    PIECE_VALUES,
    SQUARES,
    squareToPoint,
    squareToRect,
    attacksSquare,
    attackersOf,
    findPiece,
    detectHanging,
    detectPins,
    detectThreats,
    detectPawnBreaks,
    detectForks,
    computeOverlays,
    createOverlayRenderer,
    initPedagogyOverlayPanel,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessBoardOverlays;
if (typeof window !== "undefined") {
  window.SupaChessBoardOverlays = SupaChessBoardOverlays;
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => { window.SupaChessPedagogyOverlayPanel = SupaChessBoardOverlays.initPedagogyOverlayPanel(); });
    else window.SupaChessPedagogyOverlayPanel = SupaChessBoardOverlays.initPedagogyOverlayPanel();
  }
}
