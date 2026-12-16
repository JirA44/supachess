/* SupaCoachLearning — mémoire locale, profil comportemental et mini-leçons.
   Données conservées uniquement dans localStorage sur cet appareil. */
(function (root) {
  "use strict";
  const KEY = "supachess_supa_coach_learning_v1";
  const MAX_MOVES = 240;

  function load() {
    try {
      const value = JSON.parse(root.localStorage.getItem(KEY) || "{}");
      return { moves: Array.isArray(value.moves) ? value.moves.slice(-MAX_MOVES) : [], lessons: value.lessons || {} };
    } catch (_) { return { moves: [], lessons: {} }; }
  }
  function save(data) {
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); return true; } catch (_) { return false; }
  }
  function sector(square) {
    if (!square || square.length < 2) return "centre";
    const file = square[0];
    return file <= "c" ? "aile-dame" : file >= "f" ? "aile-roi" : "centre";
  }
  function profile(data) {
    const moves = data.moves.slice(-40);
    if (!moves.length) return { kind: "en-apprentissage", label: "Profil en construction", advice: "Joue quelques parties : Supa apprendra progressivement tes habitudes.", fastRate: 0, forcedRate: 0, averageLoss: 0 };
    const avgTime = moves.reduce((n, m) => n + (Number(m.thinkSeconds) || 0), 0) / moves.length;
    const fast = moves.filter(m => Number(m.thinkSeconds) > 0 && Number(m.thinkSeconds) < 3).length;
    const forced = moves.filter(m => m.forced).length;
    const losses = moves.map(m => Number(m.deltaCp)).filter(Number.isFinite);
    const averageLoss = losses.length ? losses.reduce((a,b) => a+b, 0) / losses.length : 0;
    const fastRate = fast / moves.length;
    const forcedRate = forced / moves.length;
    if (fastRate >= 0.35 && forcedRate >= 0.15) return { kind: "impulsif", label: "Joueur rapide — attention à la précipitation", advice: "Tu joues souvent très vite et tu forces certains coups malgré les alertes. Fais une pause de 10 secondes et vérifie les échecs, captures et menaces adverses.", fastRate, forcedRate, averageLoss, averageTime: avgTime };
    if (averageLoss >= 18 && averageLoss < 90 && losses.length >= 8) return { kind: "passif", label: "Jeu prudent — développer l'initiative", advice: "Tu perds progressivement de l'évaluation sans grosse gaffe. Cherche un plan actif : améliore ta pire pièce, prépare une rupture de pion ou crée une menace concrète.", fastRate, forcedRate, averageLoss, averageTime: avgTime };
    return { kind: "equilibre", label: "Profil équilibré", advice: "Continue à vérifier les réponses adverses et à comparer tes plans avec les meilleures idées de la position.", fastRate, forcedRate, averageLoss, averageTime: avgTime };
  }
  function recordMove(sample) {
    if (!sample || !sample.fenBefore || !sample.fenAfter) return null;
    const data = load();
    const item = {
      at: Date.now(), fenBefore: sample.fenBefore, fenAfter: sample.fenAfter,
      san: String(sample.san || ""), uci: String(sample.uci || ""),
      color: sample.color === "b" ? "b" : "w", forced: !!sample.forced,
      deltaCp: Number.isFinite(Number(sample.deltaCp)) ? Number(sample.deltaCp) : null,
      thinkSeconds: Math.max(0, Number(sample.thinkSeconds) || 0),
      from: sample.from || "", to: sample.to || ""
    };
    data.moves.push(item);
    data.moves = data.moves.slice(-MAX_MOVES);
    save(data);
    const sameSide = data.moves.filter(m => m.color === item.color);
    const lastFour = sameSide.slice(-4);
    let planAlert = null;
    if (lastFour.length === 4) {
      const previous = lastFour.slice(0, 3).map(m => sector(m.to));
      const current = sector(item.to);
      if (previous.every(s => s === "aile-roi") && current === "aile-dame") planAlert = "Tu passes de l'aile roi à l'aile dame après trois coups orientés vers l'aile roi. Vérifie si ton attaque précédente est terminée ou si un coup adverse exige ce changement.";
      if (previous.every(s => s === "aile-dame") && current === "aile-roi") planAlert = "Tu passes de l'aile dame à l'aile roi après trois coups orientés vers l'aile dame. Vérifie si ce changement de plan est justifié par la position.";
    }
    return { profile: profile(data), planAlert, moveCount: data.moves.length };
  }
  function getProfile() { return profile(load()); }
  function getHistory() { return load().moves.slice(); }
  function clear() { try { root.localStorage.removeItem(KEY); } catch (_) {} }
  function hintsFor(finding) {
    const sq = finding && finding.square ? finding.square : "la zone concernée";
    const target = finding && Array.isArray(finding.targets) ? finding.targets[0] : "la case critique";
    return [
      "Indice 1 — Observe les pièces et les cases autour de " + sq + ". Quelle est la menace réelle de l'adversaire ?",
      "Indice 2 — Concentre-toi sur " + (finding && finding.principle ? finding.principle.toLowerCase() : "la pièce impliquée") + ".",
      "Indice 3 — Cherche un coup qui protège la cible " + target + " tout en améliorant l'activité de tes pièces."
    ];
  }
  function buildLesson(fen, finding, bestUci) {
    if (!finding || !fen) return null;
    return {
      fen, findingId: finding.id, square: finding.square, bestUci: bestUci || null,
      prompt: finding.type === "warning"
        ? "Trouve un coup qui neutralise le danger signalé sans créer une nouvelle faiblesse."
        : "Trouve un coup qui améliore ta position en corrigeant ce défaut.",
      hints: hintsFor(finding), level: 0
    };
  }
  function checkAnswer(fen, san, bestUci) {
    if (!root.Chess || !fen || !String(san || "").trim()) return { valid: false, correct: false, message: "Saisis un coup en notation SAN, par exemple Cf3." };
    try {
      const c = new root.Chess(fen);
      const move = c.move(String(san).trim(), { sloppy: true });
      if (!move) return { valid: false, correct: false, message: "Ce coup n'est pas légal dans cette position." };
      const uci = move.from + move.to + (move.promotion || "");
      if (!bestUci) return { valid: true, correct: null, message: "Coup légal. Compare-le maintenant à la meilleure variante Stockfish." };
      return { valid: true, correct: uci === bestUci, message: uci === bestUci ? "Exact : tu as trouvé le coup de référence Stockfish !" : "Coup légal, mais ce n'est pas le premier choix de Stockfish. Demande un indice ou cherche une meilleure défense." };
    } catch (_) { return { valid: false, correct: false, message: "Impossible de vérifier ce coup." }; }
  }
  root.SupaCoachLearning = Object.freeze({ recordMove, getProfile, getHistory, clear, buildLesson, checkAnswer });
})(typeof globalThis !== "undefined" ? globalThis : window);
