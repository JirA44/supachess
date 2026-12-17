/* move-pedagogy.js — typologies pédagogiques des coups + infobulle accessible.
   Sept familles : ghost, probe, anchored, dual, forced, tactical, missed.
   Classifications géométriques sur FEN avant/après ; « missed » exige MultiPV
   (bestUci + lossCp). Aucune intention inventée. Exportable CommonJS. */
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

  /** Priorité du type primaire (hors missed sauf si seul). */
  const TYPE_ORDER = ["forced", "dual", "tactical", "ghost", "anchored", "probe", "missed"];
  const TYPE_IDS = TYPE_ORDER.slice();

  const TYPES = {
    dual: {
      id: "dual",
      label: "⚡ Double menace",
      shortLabel: "⚡ Dual",
      emoji: "⚡",
      definition: "Le coup crée deux menaces simultanées : l'adversaire ne peut pas tout parer en même temps.",
      question: "Quelles sont les deux menaces ? Laquelle l'adversaire doit-il ignorer ?",
      pitfall: "Une double menace n'est pas gagnante si la seconde cible est simplement reprise.",
      signals: ["Cavalier ou pièce attaquant deux pièces de valeur", "Échec accompagné d'une menace matériel"],
      example: "Cc6 attaque simultanément Ta8 et Fa7.",
    },
    ghost: {
      id: "ghost",
      label: "👻 Coup fantôme",
      shortLabel: "👻 Fantôme",
      emoji: "👻",
      definition: "La pièce jouée semble exposée, mais l'adversaire n'a aucune prise légale sur elle.",
      question: "Pourquoi l'adversaire ne peut-il pas reprendre ? Quelle pièce l'en empêche ?",
      pitfall: "L'absence de prise légale doit être vérifiée : une défense peut être bloquée par un clouage.",
      signals: ["Case d'arrivée attaquée géométriquement", "Aucune capture adverse légale sur cette case"],
      example: "Cf4 est « attaqué » par Tf8 mais aucune prise légale n'existe.",
    },
    anchored: {
      id: "anchored",
      label: "⚓ Coup ancré",
      shortLabel: "⚓ Ancré",
      emoji: "⚓",
      definition: "Le coup protège une pièce de ton camp qui est attaquée.",
      question: "Quelle pièce es-tu en train de sauver ? La protection est-elle suffisante ?",
      pitfall: "Protéger une pièce déjà perdue ne sert à rien : vérifie d'abord si elle est récupérable.",
      signals: ["Pièce de ton camp attaquée et désormais défendue par la pièce jouée"],
      example: "Fd3 défend le Ce4 attaqué par Ta4.",
    },
    probe: {
      id: "probe",
      label: "🔍 Coup de sonde",
      shortLabel: "🔍 Sonde",
      emoji: "🔍",
      definition: "Coup calme qui teste la défense adverse sans engagement.",
      question: "Quelle pièce testes-tu ? Quelle réponse adverse caches-tu ?",
      pitfall: "Sonder une pièce bien défendue sans plan de suite fait perdre un tempo.",
      signals: ["Coup sans prise ni échec", "La pièce jouée attaque une pièce adverse de valeur"],
      example: "Ta5 attaque Ta8 sans prise immédiate.",
    },
    forced: {
      id: "forced",
      label: "🔒 Coup forcé",
      shortLabel: "🔒 Forcé",
      emoji: "🔒",
      definition: "Un seul coup légal est disponible dans cette position.",
      question: "Pourquoi n'y a-t-il qu'un seul coup légal ?",
      pitfall: "Un coup forcé n'est pas forcément bon stratégiquement.",
      signals: ["Exactement 1 coup légal dans la position avant"],
      example: "Échec avec une seule parade légale.",
    },
    tactical: {
      id: "tactical",
      label: "💥 Coup tactique",
      shortLabel: "💥 Tactique",
      emoji: "💥",
      definition: "Prise d'une pièce non défendue (valeur ≥ 3) ou prise avec échec.",
      question: "La pièce capturée était-elle défendue ? L'échec force-t-il une réponse ?",
      pitfall: "Une prise « gratuite » peut cacher un clouage ou une contre-attaque.",
      signals: ["Capture d'une pièce ≥ 3 sans défenseur avant le coup", "Capture avec échec"],
      example: "Prise d'une tour non défendue, éventuellement avec échec.",
    },
    missed: {
      id: "missed",
      label: "❌ Coup manqué",
      shortLabel: "❌ Manqué",
      emoji: "❌",
      definition: "Stockfish préfère un autre coup (perte ≥ 30 cp) qui portait un motif pédagogique mesurable.",
      question: "Quel était le meilleur coup ? Quel motif as-tu laissé passer ?",
      pitfall: "Ne confonds pas une préférence moteur profonde avec une gaffe évidente.",
      signals: ["lossCp ≥ 30 vs meilleur coup MultiPV", "Le meilleur coup a un type pédagogique"],
      example: "Tu joues a3 (−80 cp) alors que Cc6 (dual) était le top Stockfish.",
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

  function legalCapturesOn(chess, square) {
    let moves = [];
    try { moves = chess.moves({ verbose: true }) || []; } catch (_error) { moves = []; }
    return moves
      .filter((move) => move.to === square && move.captured)
      .map((move) => ({ from: move.from, to: move.to, san: move.san }));
  }

  function makeTag(typeId, payload) {
    const entry = TYPES[typeId];
    return {
      type: typeId,
      label: entry.label,
      shortLabel: entry.shortLabel,
      emoji: entry.emoji,
      status: "OK",
      ...payload,
    };
  }

  function collectGeometricTags(before, after, played, uci) {
    const tags = [];
    const mover = before.turn();
    const enemy = other(mover);
    const movedPiece = after.get(played.to);
    const isCapture = Boolean(played.captured);
    const isCheck = after.in_check();

    let legalCount = 0;
    try { legalCount = before.moves().length; } catch (_e) { legalCount = 0; }
    if (legalCount === 1) {
      tags.push(makeTag("forced", {
        confidence: "confirmed",
        san: played.san,
        uci,
        signals: { legalCount: 1, move: { from: played.from, to: played.to } },
        caveat: "Seul coup légal : la suite n'est pas forcément favorable.",
      }));
    }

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
      tags.push(makeTag("dual", {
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
      }));
    }

    if (isCapture && played.captured) {
      const capValue = pieceValue(played.captured);
      const defendersBefore = attackersOf(before, played.to, enemy);
      const hangingCapture = capValue >= 3 && defendersBefore.length === 0;
      const captureCheck = isCheck;
      if (hangingCapture || captureCheck) {
        tags.push(makeTag("tactical", {
          confidence: hangingCapture ? "confirmed" : "candidate",
          san: played.san,
          uci,
          signals: {
            captured: played.captured,
            value: capValue,
            hanging: hangingCapture,
            check: captureCheck,
            defendersBefore,
            move: { from: played.from, to: played.to },
          },
          caveat: hangingCapture
            ? "Pièce capturée sans défenseur avant le coup — vérifie les clouages."
            : "Prise avec échec : calcule les parades avant de compter le matériel.",
        }));
      }
    }

    if (!isCapture && movedPiece && pieceValue(movedPiece.type) >= 3) {
      const geometricAttackers = attackersOf(after, played.to, enemy);
      const recaptures = legalCapturesOn(after, played.to);
      if (geometricAttackers.length && !recaptures.length) {
        tags.push(makeTag("ghost", {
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
        }));
      }
    }

    if (movedPiece) {
      for (const square of SQUARES) {
        if (square === played.to) continue;
        const friendly = after.get(square);
        if (!friendly || friendly.color !== mover || pieceValue(friendly.type) < 2) continue;
        const enemyAttackers = attackersOf(after, square, enemy);
        if (!enemyAttackers.length) continue;
        if (!attacksSquare(after, played.to, square)) continue;
        tags.push(makeTag("anchored", {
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
        }));
        break;
      }
    }

    if (!isCapture && !isCheck && attackedTargets.length >= 1) {
      tags.push(makeTag("probe", {
        confidence: "candidate",
        san: played.san,
        uci,
        signals: {
          target: attackedTargets[0],
          move: { from: played.from, to: played.to },
        },
        caveat: "Sonder ne suffit pas : vérifie que la réponse adverse ne t'est pas favorable.",
      }));
    }

    return tags;
  }

  function pickPrimary(tags) {
    for (const id of TYPE_ORDER) {
      const found = tags.find((t) => t.type === id);
      if (found) return found;
    }
    return null;
  }

  /**
   * Retourne tous les tags applicables + type primaire.
   * extras: { bestUci, lossCp, bestSan } pour le tag missed (MultiPV).
   */
  function classifyMoveAllTags(input) {
    const data = input || {};
    const fenBefore = data.fenBefore;
    const uci = String(data.uci || "");
    if (!fenBefore || !/^[a-h][1-8][a-h][1-8][qrbn]?$/.test(uci)) {
      return { tags: [], primary: null, type: null, status: "INVALID_INPUT" };
    }
    const before = positionFrom(fenBefore);
    if (!before) return { tags: [], primary: null, type: null, status: "ENGINE_UNAVAILABLE" };
    const after = positionFrom(fenBefore);
    if (!after) return { tags: [], primary: null, type: null, status: "ENGINE_UNAVAILABLE" };
    const played = after.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length === 5 ? uci[4] : undefined,
    });
    if (!played) return { tags: [], primary: null, type: null, status: "INVALID_MOVE" };

    const tags = collectGeometricTags(before, after, played, uci);

    const bestUci = data.bestUci ? String(data.bestUci) : null;
    const lossCp = Number(data.lossCp);
    if (bestUci && bestUci !== uci && Number.isFinite(lossCp) && lossCp >= 30
        && /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(bestUci)) {
      const bestPack = classifyMoveAllTags({ fenBefore, uci: bestUci });
      const bestUseful = (bestPack.tags || []).filter((t) => t.type && t.type !== "missed");
      if (bestUseful.length) {
        const bestTypes = bestUseful.map((t) => t.type);
        tags.push(makeTag("missed", {
          confidence: "candidate",
          san: played.san,
          uci,
          signals: {
            lossCp,
            bestUci,
            bestSan: data.bestSan || bestPack.primary?.san || null,
            bestTypes,
            bestPrimary: bestPack.primary?.type || null,
          },
          caveat: "Écart moteur ≥ 30 cp : le motif du meilleur coup est mesuré, pas inventé.",
        }));
      }
    }

    const primary = pickPrimary(tags);
    if (!primary) {
      return {
        tags: [],
        primary: null,
        type: null,
        status: "NO_SPECIFIC_PATTERN",
        san: played.san,
        uci,
      };
    }
    return {
      tags,
      primary,
      type: primary.type,
      label: primary.label,
      status: "OK",
      confidence: primary.confidence,
      san: played.san,
      uci,
      signals: primary.signals,
      caveat: primary.caveat,
      allTypes: tags.map((t) => t.type),
    };
  }

  /** Compat : un seul type primaire (comportement historique). */
  function classifyMove(input) {
    const pack = classifyMoveAllTags(input);
    if (!pack.type) {
      return {
        type: null,
        status: pack.status,
        san: pack.san,
        uci: pack.uci,
        tags: pack.tags || [],
        allTypes: [],
      };
    }
    return {
      ...pack.primary,
      tags: pack.tags,
      allTypes: pack.allTypes,
      status: "OK",
    };
  }

  function describeType(typeId, catalogue) {
    const source = catalogue && catalogue[typeId] ? catalogue[typeId] : TYPES[typeId];
    return source ? { ...TYPES[typeId], ...source } : null;
  }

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
    if (classification.type === "forced") {
      return `Seul coup légal (${signals.legalCount || 1}).`;
    }
    if (classification.type === "tactical") {
      return `Prise ${signals.captured || "?"} (valeur ${signals.value || "?"})${signals.hanging ? ", non défendue" : ""}${signals.check ? " · échec" : ""}.`;
    }
    if (classification.type === "missed") {
      const best = signals.bestSan || signals.bestUci || "?";
      const types = (signals.bestTypes || []).join(", ");
      return `Meilleur : ${best} (−${Math.round(signals.lossCp || 0)} cp)${types ? " · motifs " + types : ""}.`;
    }
    return "";
  }

  const GRADE_DISPLAY = {
    brilliant: { id: "brilliant", shortLabel: "!! Brillant", label: "Coup brillant", question: "Le moteur confirme un motif brillant." },
    best: { id: "best", shortLabel: "★ Meilleur coup", label: "Meilleur coup", question: "Stockfish retient ce demi-coup comme meilleur." },
    "very-good": { id: "very-good", shortLabel: "! Très bon", label: "Très bon coup", question: "Perte très faible face au meilleur coup." },
    good: { id: "good", shortLabel: "✓ Bon", label: "Bon coup", question: "Perte limitée face au meilleur coup." },
    ok: { id: "ok", shortLabel: "= OK", label: "Coup OK", question: "Coup acceptable, légèrement inférieur au meilleur." },
    inaccuracy: { id: "inaccuracy", shortLabel: "?! Imprécis", label: "Imprécision", question: "Perte mesurée : imprécision." },
    error: { id: "error", shortLabel: "? Erreur", label: "Erreur", question: "Perte mesurée : erreur." },
    mistake: { id: "mistake", shortLabel: "? Erreur", label: "Erreur", question: "Perte mesurée : erreur." },
    blunder: { id: "blunder", shortLabel: "?? Gaffe", label: "Gaffe", question: "Perte mesurée : gaffe." },
  };

  /** Option UI + politique post-coup (jamais une aide pré-coup). */
  function liveTypesDisplayAllowed(opts) {
    const options = opts || {};
    const settings = typeof window !== "undefined" ? window.SupaAnalysisSettings : null;
    if (settings && typeof settings.showMoveTypes === "function" && !settings.showMoveTypes()) return false;
    if (options.force) return true;
    try {
      const game = typeof state !== "undefined" ? state : (window.SupaChessGameState || null);
      if (game && (game.phase === "gameover" || game.abandoned || game.stopped)) return true;
      if (typeof window !== "undefined" && window.reviewState && window.reviewState.displayActive) return true;
    } catch (_e) { /* ignore */ }
    if (typeof window !== "undefined" && typeof window.SupaChessPostMoveAnalysisAllowed === "function") {
      try { if (!window.SupaChessPostMoveAnalysisAllowed()) return false; } catch (_e2) { return false; }
    }
    return true;
  }

  /**
   * Calcule et attache les types pédagogiques sur un objet grade (live ou post-partie).
   * Mutates grade ; retourne le pack classifyMoveAllTags (ou null).
   */
  function attachToGrade(grade, context) {
    if (!grade || typeof grade !== "object") return null;
    const ctx = context || {};
    const fenBefore = ctx.fenBefore || grade.fenBefore || null;
    const uci = ctx.uci || grade.playedUci || grade.uci || null;
    if (!fenBefore || !uci) return null;
    const pack = classifyMoveAllTags({
      fenBefore,
      uci,
      san: ctx.san || grade.san || null,
      bestUci: ctx.bestUci || grade.bestUci || grade.bestMoveUci || null,
      bestSan: ctx.bestSan || grade.bestSan || null,
      lossCp: Number.isFinite(ctx.lossCp) ? ctx.lossCp
        : (Number.isFinite(grade.lossCp) ? grade.lossCp : null),
    });
    grade.fenBefore = fenBefore;
    grade.playedUci = uci;
    if (ctx.san || grade.san) grade.san = ctx.san || grade.san;
    grade.moveTypes = Array.isArray(pack.allTypes) ? pack.allTypes.slice() : [];
    grade.pedagogyPrimary = pack.type || null;
    grade.pedagogyStatus = pack.status || null;
    grade.pedagogyTags = Array.isArray(pack.tags)
      ? pack.tags.map((t) => ({
        type: t.type,
        label: t.label || (describeType(t.type) || {}).label || t.type,
        confidence: t.confidence || null,
        detail: detailFor(t),
      }))
      : [];
    if (grade.bestMove == null) {
      grade.bestMove = grade.category === "best" || grade.category === "brilliant"
        || (grade.bestUci && grade.playedUci && grade.bestUci === grade.playedUci
          && Number.isFinite(grade.lossCp) && grade.lossCp === 0);
    }
    return pack;
  }

  function buildDisplayChips(grade, classification) {
    const chips = [];
    const cat = grade && grade.category ? String(grade.category) : "";
    const showBest = Boolean(grade && (grade.bestMove || cat === "best" || cat === "brilliant"));
    if (showBest) {
      const meta = GRADE_DISPLAY[cat === "brilliant" ? "brilliant" : "best"];
      chips.push({
        id: meta.id,
        kind: "grade",
        shortLabel: meta.shortLabel,
        label: meta.label,
        question: meta.question,
        detail: Number.isFinite(grade && grade.lossCp) ? `Perte ${grade.lossCp} cp.` : "Meilleur coup moteur.",
      });
    } else if (cat && GRADE_DISPLAY[cat] && cat !== "unrated") {
      const meta = GRADE_DISPLAY[cat];
      chips.push({
        id: meta.id,
        kind: "grade",
        shortLabel: meta.shortLabel,
        label: meta.label,
        question: meta.question,
        detail: Number.isFinite(grade && grade.lossCp)
          ? `Perte ${(grade.lossCp / 100).toFixed(2)} p.`
          : "",
      });
    }
    const tagList = classification && Array.isArray(classification.tags) && classification.tags.length
      ? classification.tags
      : (grade && Array.isArray(grade.pedagogyTags) ? grade.pedagogyTags : []);
    tagList.forEach((tag) => {
      const typeId = tag.type || tag;
      if (!typeId || chips.some((c) => c.id === typeId)) return;
      const entry = describeType(typeId);
      if (!entry && typeof typeId !== "string") return;
      chips.push({
        id: typeId,
        kind: "pedagogy",
        shortLabel: (entry && entry.shortLabel) || (tag.label) || typeId,
        label: (entry && entry.label) || tag.label || typeId,
        question: (entry && entry.question) || "",
        detail: tag.detail || detailFor(tag) || "",
      });
    });
    return chips;
  }

  function initPedagogyBadges(options) {
    if (typeof document === "undefined" || typeof window === "undefined") return null;
    const settings = options || {};
    const container = settings.container || document.getElementById("move-type-badge");
    if (!container) return null;

    function appState() {
      try { return typeof state !== "undefined" ? state : (window.SupaChessGameState || null); } catch (_error) { return null; }
    }

    function render(ply) {
      if (!container) return;
      if (!liveTypesDisplayAllowed()) {
        container.hidden = true;
        container.replaceChildren();
        return;
      }
      const game = appState();
      const chess = game && game.chess;
      if (!chess) return;
      const fenBefore = Array.isArray(game.positionFenHistory) ? game.positionFenHistory[ply - 1] : null;
      const history = typeof chess.history === "function" ? chess.history({ verbose: true }) : [];
      const move = history[ply - 1];
      const grade = Array.isArray(game.moveGradeHistory)
        ? game.moveGradeHistory.find((g) => Number(g.ply) === Number(ply))
        : null;
      const uci = (grade && (grade.playedUci || grade.uci))
        || (move ? move.from + move.to + (move.promotion ? move.promotion : "") : null);
      const fen = (grade && grade.fenBefore) || fenBefore;
      if (!fen || !uci) {
        container.hidden = true;
        container.replaceChildren();
        return;
      }
      let classification = null;
      if (grade) {
        classification = attachToGrade(grade, {
          fenBefore: fen,
          uci,
          san: (grade && grade.san) || (move && move.san) || null,
        });
      } else {
        classification = classifyMoveAllTags({
          fenBefore: fen,
          uci,
          san: move && move.san,
        });
      }
      const chips = buildDisplayChips(grade, classification);
      if (!chips.length) {
        container.hidden = true;
        container.replaceChildren();
        return;
      }
      container.hidden = false;
      container.replaceChildren();
      chips.forEach((chip) => {
        const badge = document.createElement("span");
        badge.className = "move-type-chip move-type-" + chip.id
          + (chip.kind === "grade" ? " move-type-grade" : "");
        badge.setAttribute("data-move-type", chip.id);
        badge.setAttribute("data-move-type-detail", chip.detail || "");
        badge.setAttribute("tabindex", "0");
        badge.setAttribute("role", "button");
        badge.setAttribute("aria-label", `${chip.label}${chip.question ? " — " + chip.question : ""}`);
        badge.textContent = chip.shortLabel;
        container.appendChild(badge);
      });
    }

    function wrapRecordMoveGrade() {
      if (window.__supaPedagogyGradeWrapped) return Boolean(window.recordMoveGrade);
      if (typeof window.recordMoveGrade !== "function") return false;
      const original = window.recordMoveGrade;
      window.recordMoveGrade = function (ply) {
        const result = original.apply(this, arguments);
        try { render(Number(ply)); } catch (_error) {}
        return result;
      };
      window.__supaPedagogyGradeWrapped = true;
      return true;
    }

    wrapRecordMoveGrade();
    if (!window.__supaPedagogyGradeWrapped) {
      let tries = 0;
      const timer = setInterval(() => {
        tries += 1;
        if (wrapRecordMoveGrade() || tries > 40) clearInterval(timer);
      }, 50);
    }

    window.addEventListener("supachess:move-grade-recorded", (event) => {
      const ply = Number(event && event.detail && event.detail.ply);
      if (Number.isFinite(ply) && ply > 0) {
        try { render(ply); } catch (_e) {}
      }
    });
    window.addEventListener("supachess:player-move-evaluated", (event) => {
      const ply = Number(event && event.detail && event.detail.ply);
      if (Number.isFinite(ply) && ply > 0) {
        try { render(ply); } catch (_e) {}
      }
    });
    window.addEventListener("supachess-analysis-preferences-change", () => {
      const game = appState();
      const ply = game && Array.isArray(game.moveGradeHistory) && game.moveGradeHistory.length
        ? game.moveGradeHistory[game.moveGradeHistory.length - 1].ply
        : (game && game.chess && typeof game.chess.history === "function" ? game.chess.history().length : 0);
      if (ply > 0) {
        try { render(ply); } catch (_e) {}
      } else if (!liveTypesDisplayAllowed()) {
        container.hidden = true;
        container.replaceChildren();
      }
    });

    return { render, liveTypesDisplayAllowed };
  }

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
      const gradeMeta = GRADE_DISPLAY[typeId];
      const entry = describeType(typeId, catalogue) || (gradeMeta ? {
        label: gradeMeta.label,
        definition: gradeMeta.question,
        question: gradeMeta.question,
      } : null);
      if (!entry) return;
      const detail = anchor.getAttribute("data-move-type-detail") || "";
      tooltip.replaceChildren();
      const title = document.createElement("strong");
      title.className = "move-type-tooltip-title";
      title.textContent = entry.label;
      const definition = document.createElement("span");
      definition.className = "move-type-tooltip-definition";
      definition.textContent = entry.definition || entry.question || "";
      const question = document.createElement("span");
      question.className = "move-type-tooltip-question";
      question.textContent = entry.question;
      tooltip.append(title, definition, question);
      if (entry.example) {
        const ex = document.createElement("span");
        ex.className = "move-type-tooltip-detail";
        ex.textContent = "Ex. : " + entry.example;
        tooltip.appendChild(ex);
      }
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
    TYPE_IDS,
    TYPE_ORDER,
    PIECE_VALUES,
    GRADE_DISPLAY,
    attacksSquare,
    attackersOf,
    legalCapturesOn,
    classifyMove,
    classifyMoveAllTags,
    describeType,
    detailFor,
    attachToGrade,
    buildDisplayChips,
    liveTypesDisplayAllowed,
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
