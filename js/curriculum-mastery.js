(function (root) {
  "use strict";

  const LEVELS = ["D\u00e9butant", "Interm\u00e9diaire", "Avanc\u00e9", "Expert"];
  const LEVEL_SET = new Set(LEVELS);

  function slugify(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function isUci(move) {
    return typeof move === "string" && /^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(move.trim());
  }

  function applyMove(position, move) {
    if (!position || !move) return null;
    const text = String(move).trim();
    if (!text) return null;
    if (isUci(text)) {
      const played = position.move({
        from: text.slice(0, 2).toLowerCase(),
        to: text.slice(2, 4).toLowerCase(),
        promotion: text.slice(4, 5).toLowerCase() || "q",
      });
      return played || null;
    }
    return position.move(text) || null;
  }

  function positionFromSeed(seedPosition, ChessClass) {
    if (!ChessClass) return { position: null, fen: "", issues: ["Moteur d'echecs indisponible."] };
    const issues = [];
    const position = new ChessClass();
    if (seedPosition.fen) {
      try {
        position.load(seedPosition.fen);
      } catch (error) {
        issues.push("FEN invalide : " + error.message);
        return { position: null, fen: "", issues };
      }
    } else if (Array.isArray(seedPosition.setup) && seedPosition.setup.length) {
      for (const san of seedPosition.setup) {
        const played = applyMove(position, san);
        if (!played) {
          issues.push("Mise en place illegale : " + san);
          return { position: null, fen: "", issues };
        }
      }
    } else {
      issues.push("Ni FEN ni mise en place fournie.");
      return { position: null, fen: "", issues };
    }
    const fen = position.fen();
    if (!Array.isArray(seedPosition.sequence) || !seedPosition.sequence.length) {
      issues.push("Sequence de coups absente.");
      return { position, fen, issues };
    }
    const uciSequence = [];
    let expectedSide = position.turn() === "w" ? "user" : "book";
    for (const action of seedPosition.sequence) {
      if (!action || typeof action !== "object") {
        issues.push("Action de sequence invalide.");
        break;
      }
      if (!action.explanation || !String(action.explanation).trim()) {
        issues.push("Explication manquante pour un demi-coup.");
      }
      if (action.side && action.side !== expectedSide) {
        issues.push(" Cote incoherent : " + action.side + " joue alors que c'est " + expectedSide + " au trait.");
      }
      const fenBefore = position.fen();
      const played = applyMove(position, action.san || action.uci);
      if (!played) {
        issues.push("Coup illegal : " + (action.san || action.uci));
        break;
      }
      uciSequence.push({
        side: action.side || expectedSide,
        uci: played.from + played.to + (played.promotion || ""),
        san: played.san,
        explanation: String(action.explanation || "").trim(),
        fenBefore,
      });
      expectedSide = expectedSide === "user" ? "book" : "user";
    }
    return { position, fen, issues, uciSequence };
  }

  function buildChoices(answer, distractors) {
    const options = [{ text: String(answer || "").trim(), correct: true }];
    for (const distractor of Array.isArray(distractors) ? distractors : []) {
      const text = String(distractor || "").trim();
      if (text) options.push({ text, correct: false });
    }
    return options;
  }

  function nodeIndex(taxonomy) {
    const index = new Map();
    for (const domain of (taxonomy && taxonomy.domains) || []) {
      for (const node of domain.nodes || []) {
        index.set(node.id, { domain, node });
      }
    }
    return index;
  }

  function buildCurriculum(options) {
    const settings = options || {};
    const ChessClass = settings.ChessClass;
    const taxonomy = settings.taxonomy || root.SupaChessCurriculumTaxonomy || null;
    const seeds = settings.seeds || root.SupaChessCurriculumSeeds || [];
    const nodes = nodeIndex(taxonomy);
    const lessons = [];
    const rejected = [];
    const seenIds = new Set();

    for (const seed of Array.isArray(seeds) ? seeds : []) {
      const nodeEntry = nodes.get(seed && seed.node);
      if (!nodeEntry) {
        rejected.push({ id: seed && seed.id, node: seed && seed.node, issues: ["Noeud de taxonomie inconnu : " + (seed && seed.node)] });
        continue;
      }
      const domain = nodeEntry.domain;
      const node = nodeEntry.node;
      if (!LEVEL_SET.has(seed.level)) {
        rejected.push({ id: seed.id, node: seed.node, issues: ["Niveau non reconnu : " + seed.level] });
        continue;
      }
      if (!seed.title || !seed.question || !seed.principle || !seed.transfer || !seed.pitfall) {
        rejected.push({ id: seed.id, node: seed.node, issues: ["Champs pedagogiques incomplets (titre, question, principe, transfert, piege)."] });
        continue;
      }
      if (!Array.isArray(seed.hints) || seed.hints.filter((hint) => String(hint || "").trim()).length < 1) {
        rejected.push({ id: seed.id, node: seed.node, issues: ["Indice manquant."] });
        continue;
      }
      const positions = Array.isArray(seed.positions) ? seed.positions : [];
      if (!positions.length) {
        rejected.push({ id: seed.id, node: seed.node, issues: ["Aucune position verifiee."] });
        continue;
      }

      positions.forEach((seedPosition, positionIndex) => {
        const built = positionFromSeed(seedPosition, ChessClass);
        if (built.issues.length || !built.uciSequence) {
          rejected.push({ id: seed.id, node: seed.node, position: positionIndex, issues: built.issues });
          return;
        }
        if (!seedPosition.answer || !Array.isArray(seedPosition.distractors) || seedPosition.distractors.length < 1) {
          rejected.push({ id: seed.id, node: seed.node, position: positionIndex, issues: ["Reponse correcte et distracteurs incomplets."] });
          return;
        }
        const choices = buildChoices(seedPosition.answer, seedPosition.distractors);
        if (choices.filter((choice) => choice.correct).length !== 1 || choices.length < 2) {
          rejected.push({ id: seed.id, node: seed.node, position: positionIndex, issues: ["Choix invalides."] });
          return;
        }
        const baseId = "cur-" + slugify(node.id) + "-" + slugify(seed.level) + "-" + (positionIndex + 1);
        if (seenIds.has(baseId)) {
          rejected.push({ id: baseId, node: seed.node, position: positionIndex, issues: ["Identifiant duplique."] });
          return;
        }
        seenIds.add(baseId);
        lessons.push({
          id: baseId,
          kind: "method",
          level: seed.level,
          title: seed.title,
          category: domain.title + " \u00b7 " + node.title,
          program: domain.program,
          author: "SupaChess Acad\u00e9mie",
          book: "Curriculum complet SupaChess \u00b7 " + domain.title,
          reference: "Le\u00e7on originale SupaChess \u00b7 domaine " + domain.id + " \u00b7 n\u0153ud " + node.id + " \u00b7 position v\u00e9rifi\u00e9e par moteur",
          domain: domain.id,
          node: node.id,
          fen: built.fen,
          setup: [],
          color: built.uciSequence.length && built.uciSequence[0].side === "user" ? "w" : "b",
          question: seed.question,
          choices,
          principle: seed.principle,
          transfer: seed.transfer,
          pitfall: seed.pitfall,
          hints: seed.hints.map((hint) => String(hint).trim()),
          sequence: built.uciSequence.map((action) => ({
            side: action.side,
            uci: action.uci,
            explanation: action.explanation,
          })),
        });

        const bookIndex = built.uciSequence.findIndex((action) => action.side === "book");
        if (bookIndex >= 0) {
          const reply = built.uciSequence[bookIndex];
          const exerciseId = baseId + "-anticipation";
          if (!seenIds.has(exerciseId)) {
            seenIds.add(exerciseId);
            lessons.push({
              id: exerciseId,
              kind: "anticipation",
              level: seed.level,
              title: "R\u00e9ponse adverse \u00b7 " + seed.title,
              category: domain.title + " \u00b7 " + node.title + " \u00b7 r\u00e9ponse adverse",
              program: domain.program,
              author: "SupaChess Acad\u00e9mie",
              book: "Curriculum complet SupaChess \u00b7 exercices d'anticipation",
              reference: "Exercice original \u00b7 domaine " + domain.id + " \u00b7 n\u0153ud " + node.id + " \u00b7 position v\u00e9rifi\u00e9e par moteur",
              domain: domain.id,
              node: node.id,
              fen: reply.fenBefore,
              setup: [],
              color: "b",
              question: "L'adversaire joue " + (reply.san || reply.uci) + ". Quelle r\u00e9ponse de la ligne faut-il examiner, et que teste-t-elle ?",
              choices: [
                { text: "Jouer " + (reply.san || reply.uci) + " puis v\u00e9rifier la cons\u00e9quence exacte de ce coup", correct: true },
                { text: "R\u00e9pondre au hasard pour gagner du tempo", correct: false },
                { text: "Ne rien calculer et changer de plan imm\u00e9diatement", correct: false },
              ],
              principle: seed.principle + " Ici, la r\u00e9ponse adverse " + (reply.san || reply.uci) + " appartient \u00e0 la ligne \u00e9tudi\u00e9e : " + reply.explanation,
              transfer: seed.transfer,
              pitfall: seed.pitfall,
              hints: seed.hints.map((hint) => String(hint).trim()),
              sequence: built.uciSequence.slice(bookIndex).map((action) => ({
                side: action.side,
                uci: action.uci,
                explanation: action.explanation,
              })),
            });
          }
        }
      });
    }

    return { lessons, rejected, coverage: buildCoverageReport(lessons, taxonomy) };
  }

  function buildCoverageReport(lessons, taxonomy) {
    const domains = [];
    let coveredNodes = 0;
    let totalNodes = 0;
    for (const domain of (taxonomy && taxonomy.domains) || []) {
      const nodes = [];
      for (const node of domain.nodes || []) {
        const entries = lessons.filter((lesson) => lesson.node === node.id);
        const original = entries.filter((lesson) => lesson.kind !== "anticipation").length;
        const exercises = entries.filter((lesson) => lesson.kind === "anticipation").length;
        const levels = [...new Set(entries.map((lesson) => lesson.level))];
        const covered = original > 0 && exercises > 0;
        totalNodes += 1;
        if (covered) coveredNodes += 1;
        nodes.push({
          id: node.id,
          title: node.title,
          domain: domain.id,
          lessons: original,
          exercises,
          levels,
          covered,
          successCriteria: node.success_criteria || [],
        });
      }
      domains.push({
        id: domain.id,
        title: domain.title,
        kind: domain.kind,
        priority: domain.priority,
        program: domain.program,
        nodes,
        lessons: nodes.reduce((sum, node) => sum + node.lessons, 0),
        exercises: nodes.reduce((sum, node) => sum + node.exercises, 0),
      });
    }
    return {
      version: (taxonomy && taxonomy.version) || "0",
      generatedAt: new Date().toISOString(),
      domains,
      totalNodes,
      coveredNodes,
      coverageRatio: totalNodes ? coveredNodes / totalNodes : 0,
      lessons: lessons.length,
      exercises: lessons.filter((lesson) => lesson.kind === "anticipation").length,
    };
  }

  const api = { buildCurriculum, buildCoverageReport, slugify };
  root.SupaChessCurriculumMastery = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
