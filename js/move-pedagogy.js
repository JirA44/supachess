/* move-pedagogy.js — typologies pédagogiques des coups + infobulle accessible.
   Quatre familles : ghost (coup fantôme), probe (coup de sonde),
   anchored (coup ancré), dual (double menace).
   Chaque classification est calculée sur la position AVANT le coup et sur la
   position APRÈS le coup, avec des coups légaux vérifiés (défense possible ou
   non) : aucune intention n'est inventée, seuls des signaux vérifiables sont
   affichés. Exportable en CommonJS pour les tests node --test. */
"use strict";
const SupaChessMovePedagogy = (() => {
  const PIECE_VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  const FILES = "abcdefgh";
  const SQUARES = [];
  for (let rank = 1; rank <= 8; rank += 1) {
    for (let file = 0; file < 8; file += 1) SQUARES.push(FILES[file] + rank);
  }
  const other = (color) => (color === "w" ? "b" : "w");
  const isValidSquare = (square) => typeof square === "string" && /^[a-h][1-8]$/.test(square);
  const pieceValue = (type) => (Object.prototype.hasOwnProperty.call(PIECE_VALUES, type) ? PIECE_VALUES[type] : 0);

  const TYPES = {
    dual: {
      id: "dual",
      label: "Double menace",
      definition: "Le coup crée deux menaces simultanées : l'adversaire ne peut pas tout parer en même temps.",
      question: "Quelles sont les deux menaces ? Laquelle l'adversaire doit-il ignorer ?",
      pitfall: "Une double menace n'est pas gagnante si la seconde cible est simplement reprise.",
      signals: ["Cavalier ou pièce attaquant deux pièces de valeur", "Échec accompagné d'une menace matériel"],
    },
    ghost: {
      id: "ghost",
      label: "Coup fantôme",
      definition: "La pièce jouée semble exposée, mais l'adversaire n'a aucune prise légale sur elle : la défense est impossible.",
      question: "Pourquoi l'adversaire ne peut-il pas reprendre ? Quelle pièce l'en empêche ?",
      pitfall: "L'absence de prise légale doit être vérifiée : une defense peut être bloquée par un clouage.",
      signals: ["Case d'arrivée attaquée géométriquement", "Aucune capture adverse légale sur cette case"],
    },
    anchored: {
      id: "anchored",
      label: "Coup ancré",
      definition: "Le coup vient protéger une pièce de ton camp qui est attaquée : tu ancres la position avant de compter.",
      question: "Quelle pièce es-tu en train de sauver ? La protection est-elle suficiente ?",
      pitfall: "Protéger une pièce déjà perdue ne sert à rien : vérifie d'abord si elle est récupérable.",
      signals: ["Pièce de ton camp attaquée et désormais défendue par la pièce jouée"],
    },
    probe: {
      id: "probe",
      label: "Coup de sonde",
      definition: "Coup calme qui teste la défense adverse sans engagement : tu obliges l'adversaire à répondre.",
      question: "Quelle pièce testes-tu ? Quelle réponse adverse caches-tu ?",
      pitfall: "Sonder une pièce bien défendue sans plan de suite fait perdre un tempo.",
      signals: ["Coup sans prise ni échec", "La pièce jouée attaque une pièce adverse de valeur"],
    },
  };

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

  function clearPath(chess, from, target, dirs) {
    const fileDiff = target.charCodeAt(0) - from.charCodeAt(0);
    const rankDiff = Number(target[1]) - Number(from[1]);
    const df = Math.sign(fileDiff);
    const dr = Math.sign(rankDiff);
    if (!dirs.some(([cd, cr]) => cd === df && cr === dr)) return false;
    for (const square of ray(chess, from, df, dr)) {
      if (square === target) return true;
      if (chess.get(square)) return false;
    }
    return false;
  }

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
      return clearPath(chess, from, target, straight ? ROOK_DIRS : BISHOP_DIRS);
    }
    return false;
  }

  function attackersOf(chess, square, color) {
    const attackers = [];
    for (const from of SQUARES) {
      const piece = chess.get(from);
      if (!piece || piece.color !== color) continue;
      if (attacksSquare(chess, from, square)) attackers.push(from);
    }
    return attackers;
  }

  function chessConstructor() {
    if (typeof Chess !== "undefined" && typeof Chess === "function") return Chess;
    if (typeof globalThis !== "undefined" && typeof globalThis.Chess === "function") return globalThis.Chess;
    return null;
  }

  function positionFrom(fen) {
    const Ctor = chessConstructor();
    if (!Ctor) return null;
    try { return new Ctor(fen); } catch (_error) { return null; }
  }

  /* Coups légaux de l'adversaire qui prennent la case donnée. */
  function legalCapturesOn(chess, square) {
    let moves = [];
    try { moves = chess.moves({ verbose: true }) || []; } catch (_error) { moves = []; }
    return moves
      .filter((move) => move.to === square && move.captured)
      .map((move) => ({ from: move.from, to: move.to, san: move.san }));
  }

  /* Classifie un coup à partir de la position AVANT le coup. */
  function classifyMove(input) {
    const data = input || {};
    const fenBefore = data.fenBefore;
    const uci = String(data.uci || "");
    if (!fenBefore || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
      return { type: null, status: "INVALID_INPUT" };
    }
    const before = positionFrom(fenBefore);
    if (!before) return { type: null, status: "ENGINE_UNAVAILABLE" };
    const after = positionFrom(fenBefore);
    if (!after) return { type: null, status: "ENGINE_UNAVAILABLE" };
    const played = after.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length === 5 ? uci[4] : undefined,
    });
    if (!played) return { type: null, status: "INVALID_MOVE" };
    const mover = before.turn();
    const enemy = other(mover);
    const movedPiece = after.get(played.to);
    const isCapture = Boolean(played.captured);
    const isCheck = after.in_check();

    /* 1. Double menace : la pièce jouée attaque deux pièces de valeur,
          ou donne échec tout enattaquant une pièce de valeur. */
    const attackedTargets = [];
    for (const square of SQUARES) {
      if (square === played.to) continue;
      const target = after.get(square);
      if (!target || target.color !== enemy || target.type === "k") continue;
      if (pieceValue(target.type) < 3) continue;
      if (!attacksSquare(after, played.to, square)) continue;
      attackedTargets.push({
        square,
        piece: target.type,
        value: pieceValue(target.type),
        defended: attackersOf(after, square, enemy).length > 0,
      });
    }
    if (attackedTargets.length >= 2 || (isCheck && attackedTargets.length >= 1)) {
      return {
        type: "dual",
        label: TYPES.dual.label,
        status: "OK",
        confidence: attackedTargets.length >= 2 ? "confirmed" : "candidate",
        san: played.san,
        uci,
        signals: {
          targets: attackedTargets,
          check: isCheck,
          move: { from: played.from, to: played.to },
        },
        caveat: attackedTargets.length >= 2
          ? "Les cibles peuvent rester défendues : la double menace n'est gagnante que si la défense ne peut pas tout sauver."
          : "Échec et menace combinés : vérifie si la défense peut néanmoins parer les deux.",
      };
    }

    /* 2. Coup fantôme : la case d'arrivée est attaquée mais aucune prise
          adverse n'est légale (défense impossible). */
    if (!isCapture && movedPiece && pieceValue(movedPiece.type) >= 3) {
      const geometricAttackers = attackersOf(after, played.to, enemy);
      const recaptures = legalCapturesOn(after, played.to);
      if (geometricAttackers.length && !recaptures.length) {
        return {
          type: "ghost",
          label: TYPES.ghost.label,
          status: "OK",
          confidence: "candidate",
          san: played.san,
          uci,
          signals: {
            square: played.to,
            piece: movedPiece.type,
            value: pieceValue(movedPiece.type),
            geometricAttackers,
            legalRecaptures: [],
          },
          caveat: "Les attaquants géométriques ne peuvent pas prendre : vérifie s'ils sont cloués ou occupés.",
        };
      }
    }

    /* 3. Coup ancré : la pièce jouée défend une pièce de ton camp attaquée. */
    if (movedPiece) {
      for (const square of SQUARES) {
        if (square === played.to) continue;
        const friendly = after.get(square);
        if (!friendly || friendly.color !== mover || pieceValue(friendly.type) < 2) continue;
        const enemyAttackers = attackersOf(after, square, enemy);
        if (!enemyAttackers.length) continue;
        if (!attacksSquare(after, played.to, square)) continue;
        return {
          type: "anchored",
          label: TYPES.anchored.label,
          status: "OK",
          confidence: "candidate",
          san: played.san,
          uci,
          signals: {
            protectedSquare: square,
            piece: friendly.type,
            value: pieceValue(friendly.type),
            enemyAttackers,
            anchoredBy: played.to,
          },
          caveat: "La pièce protégée reste attaquée : une protection unique peut ne pas suffire.",
        };
      }
    }

    /* 4. Coup de sonde : coup calme qui attaque une pièce adverse. */
    if (!isCapture && !isCheck && attackedTargets.length >= 1) {
      return {
        type: "probe",
        label: TYPES.probe.label,
        status: "OK",
        confidence: "candidate",
        san: played.san,
        uci,
        signals: {
          target: attackedTargets[0],
          move: { from: played.from, to: played.to },
        },
        caveat: "Sonder ne suffit pas : vérifie que la réponse adverse ne t'est pas favorable.",
      };
    }

    return { type: null, status: "NO_SPECIFIC_PATTERN", san: played.san, uci };
  }

  function describeType(typeId, catalogue) {
    const source = catalogue && catalogue[typeId] ? catalogue[typeId] : TYPES[typeId];
    return source ? { ...TYPES[typeId], ...source } : null;
  }

  /* Preuve courte affichée sous le badge : uniquement des faits mesurés. */
  function detailFor(classification) {
    if (!classification || !classification.signals) return "";
    const signals = classification.signals;
    if (classification.type === "dual") {
      const targets = (signals.targets || []).map((target) => `${target.square} (${target.piece}${target.defended ? ", défendue" : ""})`).join(" + ");
      return `Cibles : ${targets}${signals.check ? " · échec" : ""}.`;
    }
    if (classification.type === "ghost") {
      return `Case ${signals.square} attaquée par ${(signals.geometricAttackers || []).join(", ")} mais aucune prise légale.`;
    }
    if (classification.type === "anchored") {
      return `Protège ${signals.protectedSquare} (${signals.piece}) attaquée par ${(signals.enemyAttackers || []).join(", ")}.`;
    }
    if (classification.type === "probe") {
      const target = signals.target || {};
      return `Teste ${target.square || "?"} (${target.piece || "?"}).`;
    }
    return "";
  }

  /* Badge de typologie sous la bulle de note : l'infobulle s'ouvre au survol
     et au focus clavier (role=tooltip, aria-describedby). */
  function initPedagogyBadges(options) {
    if (typeof document === "undefined" || typeof window === "undefined") return null;
    const settings = options || {};
    const container = settings.container || document.getElementById("move-type-badge");
    const original = window.recordMoveGrade;
    if (typeof original !== "function") return null;

    function appState() {
      try { return typeof state !== "undefined" ? state : (window.SupaChessGameState || null); } catch (_error) { return null; }
    }

    function render(ply) {
      if (!container) return;
      const game = appState();
      const chess = game && game.chess;
      if (!chess) return;
      const fenBefore = Array.isArray(game.positionFenHistory) ? game.positionFenHistory[ply - 1] : null;
      if (!fenBefore) return;
      const history = typeof chess.history === "function" ? chess.history({ verbose: true }) : [];
      const move = history[ply - 1];
      if (!move) return;
      const uci = move.from + move.to + (move.promotion ? move.promotion : "");
      const classification = classifyMove({ fenBefore, uci, san: move.san });
      if (!classification || !classification.type) {
        container.hidden = true;
        container.replaceChildren();
        return;
      }
      const entry = describeType(classification.type, settings.catalogue);
      container.hidden = false;
      container.replaceChildren();
      const badge = document.createElement("span");
      badge.className = "move-type-chip move-type-" + classification.type;
      badge.setAttribute("data-move-type", classification.type);
      badge.setAttribute("data-move-type-detail", detailFor(classification));
      badge.setAttribute("tabindex", "0");
      badge.setAttribute("role", "button");
      badge.setAttribute("aria-label", `${entry.label} — ${entry.question}`);
      badge.textContent = entry.label;
      container.appendChild(badge);
    }

    window.recordMoveGrade = function (ply, color, category, metadata) {
      const result = original.apply(this, arguments);
      try { render(Number(ply)); } catch (_error) {}
      return result;
    };
    return { render };
  }

  /* ── Infobulle accessible ─────────────────────────────────────────── */

  function initMoveTypeTooltips(root, options) {
    if (typeof document === "undefined") return null;
    const scope = root || document;
    const settings = options || {};
    const catalogue = settings.catalogue || null;
    let tooltip = document.getElementById("move-type-tooltip");
    if (!tooltip) {
      tooltip = document.createElement("div");
      tooltip.id = "move-type-tooltip";
      tooltip.className = "move-type-tooltip";
      tooltip.setAttribute("role", "tooltip");
      tooltip.hidden = true;
      tooltip.setAttribute("aria-hidden", "true");
      document.body.appendChild(tooltip);
    }
    let activeAnchor = null;

    function hide() {
      tooltip.hidden = true;
      tooltip.setAttribute("aria-hidden", "true");
      if (activeAnchor && typeof activeAnchor.removeAttribute === "function") activeAnchor.removeAttribute("aria-describedby");
      activeAnchor = null;
    }

    function show(anchor) {
      if (!anchor || typeof anchor.getAttribute !== "function") return;
      const typeId = anchor.getAttribute("data-move-type");
      if (!typeId) return;
      const entry = describeType(typeId, catalogue);
      if (!entry) return;
      const detail = anchor.getAttribute("data-move-type-detail") || "";
      tooltip.replaceChildren();
      const title = document.createElement("strong");
      title.className = "move-type-tooltip-title";
      title.textContent = entry.label;
      const definition = document.createElement("span");
      definition.className = "move-type-tooltip-definition";
      definition.textContent = entry.definition;
      const question = document.createElement("span");
      question.className = "move-type-tooltip-question";
      question.textContent = entry.question;
      tooltip.append(title, definition, question);
      if (detail) {
        const extra = document.createElement("span");
        extra.className = "move-type-tooltip-detail";
        extra.textContent = detail;
        tooltip.appendChild(extra);
      }
      if (activeAnchor && activeAnchor !== anchor && typeof activeAnchor.removeAttribute === "function") {
        activeAnchor.removeAttribute("aria-describedby");
      }
      activeAnchor = anchor;
      anchor.setAttribute("aria-describedby", tooltip.id);
      tooltip.hidden = false;
      tooltip.setAttribute("aria-hidden", "false");
      const anchorRect = anchor.getBoundingClientRect();
      const tooltipRect = tooltip.getBoundingClientRect();
      const gap = 8;
      let left = anchorRect.left;
      let top = anchorRect.bottom + gap;
      if (top + tooltipRect.height > window.innerHeight - gap) top = Math.max(gap, anchorRect.top - tooltipRect.height - gap);
      left = Math.max(gap, Math.min(left, window.innerWidth - tooltipRect.width - gap));
      tooltip.style.left = left + "px";
      tooltip.style.top = top + "px";
    }

    function anchorFrom(event) {
      const target = event && event.target;
      if (!target || !(target instanceof Element)) return null;
      return target.closest("[data-move-type]");
    }

    function onOver(event) {
      const anchor = anchorFrom(event);
      if (!anchor) { if (activeAnchor) hide(); return; }
      if (anchor === activeAnchor) return;
      show(anchor);
    }

    function onFocusIn(event) {
      const anchor = anchorFrom(event);
      if (anchor) show(anchor);
    }

    function onKeyDown(event) {
      if (!event || event.key !== "Escape") return;
      hide();
    }

    scope.addEventListener("pointerover", onOver);
    scope.addEventListener("focusin", onFocusIn);
    scope.addEventListener("pointerout", (event) => {
      const anchor = anchorFrom(event);
      if (!anchor) return;
      if (event.relatedTarget && anchor.contains(event.relatedTarget)) return;
      hide();
    });
    scope.addEventListener("focusout", (event) => {
      const anchor = anchorFrom(event);
      if (!anchor) return;
      if (event.relatedTarget && anchor.contains(event.relatedTarget)) return;
      hide();
    });
    document.addEventListener("keydown", onKeyDown);
    return { show, hide, tooltip };
  }

  return {
    TYPES,
    PIECE_VALUES,
    attacksSquare,
    attackersOf,
    legalCapturesOn,
    classifyMove,
    describeType,
    detailFor,
    initMoveTypeTooltips,
    initPedagogyBadges,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessMovePedagogy;
if (typeof window !== "undefined") {
  window.SupaChessMovePedagogy = SupaChessMovePedagogy;
  if (typeof document !== "undefined") {
    const startPedagogy = () => {
      window.SupaChessMoveTypeTooltips = SupaChessMovePedagogy.initMoveTypeTooltips(document);
      window.SupaChessPedagogyBadges = SupaChessMovePedagogy.initPedagogyBadges();
    };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startPedagogy);
    else startPedagogy();
  }
}
