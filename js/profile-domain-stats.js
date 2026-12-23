/* Copie synchronisée de supachess-web/shared/profile-domain-stats.js
   Profil joueur : Elo réel + stats de domaine à partir des parties locales. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.SupaProfileDomainStats = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const MIN_DOMAIN_MOVES = 8;
  const MIN_GAME_MOVES = 8;
  const MIN_TREND_GAMES = 4;
  const PLAYED_KEY = "supachess_games";
  const REVIEWED_KEY = "supachess_reviewed_pgns";
  const ADAPTIVE_KEY = "supachess_adaptive_elo_v1";
  const PUZZLE_KEY = "puzzle_elo";

  const DOMAINS = {
    ouvertures: { titre: "Ouvertures", desc: "Coups notés pendant l’ouverture (jusqu’au 12e coup, pièces encore développées)." },
    tactique: { titre: "Tactique", desc: "Coups notés avec prise, échec, mat ou promotion observés dans la notation." },
    strategie: { titre: "Stratégie", desc: "Coups de milieu de partie hors prises/échecs/mats." },
    finales: { titre: "Finales", desc: "Coups notés en finale (dames absentes et peu de pièces lourdes/mineures)." },
    brillants: { titre: "Coups brillants", desc: "Uniquement les coups classés « brilliant » par l’analyse enregistrée." }
  };

  const BUCKETS = {
    blunder: { label: "Gaffes" },
    erreur: { label: "Erreurs" },
    inaccuracy: { label: "Imprécisions" },
    bon: { label: "Bons coups" },
    brilliant: { label: "Brillants" }
  };

  function readJson(storage, key, fallback) {
    try {
      const parsed = JSON.parse((storage && storage.getItem(key)) || "null");
      return parsed == null ? fallback : parsed;
    } catch (_) {
      return fallback;
    }
  }

  function finiteElo(value) {
    const n = Number(value);
    if (!Number.isFinite(n)) return null;
    const rounded = Math.round(n);
    return rounded >= 100 && rounded <= 4000 ? rounded : null;
  }

  function classifyPhaseFromFen(fen, fullMoveNumber) {
    const fields = String(fen || "").split(" ");
    const placement = fields[0];
    if (!placement || placement.indexOf("/") < 0) {
      const moveNumber = Number(fullMoveNumber) || 0;
      return moveNumber > 0 && moveNumber <= 12 ? "opening" : moveNumber > 12 ? "middle" : null;
    }
    const pieces = placement.replace(/[1-8/]/g, "");
    const queens = (pieces.match(/[qQ]/g) || []).length;
    const rooksAndMinors = (pieces.match(/[rRnNbB]/g) || []).length;
    const moveNumber = Number(fields[5]) || Number(fullMoveNumber) || 0;
    if (moveNumber >= 12 && queens === 0 && rooksAndMinors <= 6) return "endgame";
    return moveNumber > 0 && moveNumber <= 12 ? "opening" : "middle";
  }

  function isTacticalSan(san) {
    return /[x+#=]/.test(String(san || ""));
  }

  function bucketFor(category) {
    switch (String(category || "")) {
      case "brilliant": return "brilliant";
      case "inaccuracy": return "inaccuracy";
      case "mistake":
      case "error": return "erreur";
      case "blunder": return "blunder";
      default: return "bon";
    }
  }

  function isRatedCategory(category) {
    return ["brilliant", "best", "very-good", "good", "ok", "inaccuracy", "mistake", "error", "blunder"].indexOf(String(category || "")) >= 0;
  }

  function fmtDate(raw) {
    if (!raw) return "—";
    const s = String(raw);
    const m = s.match(/^(\d{4})[-.](\d{2})[-.](\d{2})/);
    if (m) return m[1] + "-" + m[2] + "-" + m[3];
    const d = new Date(s);
    return isNaN(d.getTime()) ? s.slice(0, 10) : d.toISOString().slice(0, 10);
  }

  function avg(list) {
    if (!list.length) return null;
    let s = 0;
    for (let i = 0; i < list.length; i++) s += list[i];
    return s / list.length;
  }

  function readStoredElos(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const adaptive = readJson(store, ADAPTIVE_KEY, null);
    const adaptiveElo = adaptive && typeof adaptive === "object" ? finiteElo(adaptive.currentElo) : null;
    const puzzleElo = finiteElo(store && store.getItem(PUZZLE_KEY));
    const classic = {};
    ["classic1m", "classic3m", "classic5m", "classic10m", "classicUnlimited", "puzzle"].forEach(function (mode) {
      const rows = readJson(store, "supachess-leaderboard-v1:" + mode, []);
      if (!Array.isArray(rows) || !rows.length) return;
      const self = rows.find(function (row) { return row && (row.self || row.isSelf || row.local); }) || rows[0];
      const rating = finiteElo(self && (self.rating || self.elo || self.puzzleElo));
      if (rating != null) classic[mode] = rating;
    });
    return {
      adaptiveElo: adaptiveElo,
      puzzleElo: puzzleElo,
      classic: classic
    };
  }

  function gameEstimate(game) {
    return finiteElo(game && (game.stockfishRatingEstimate || game.performanceElo || game.estimatedElo));
  }

  function opponentLabel(game) {
    if (!game) return "partie locale";
    if (game.engineName) {
      const name = String(game.engineName);
      const elo = finiteElo(game.stockfishSettingElo);
      if (!elo || /elo/i.test(name)) return name;
      return name + " " + elo + " Elo";
    }
    return game.opponent || game.black || game.white || "partie locale";
  }

  function userMovesFromGame(game) {
    const color = game && (game.userColor === "w" || game.userColor === "b") ? game.userColor : null;
    if (!color) return [];
    const grades = Array.isArray(game.moveGrades) ? game.moveGrades : [];
    return grades.filter(function (grade) {
      return grade && grade.color === color && isRatedCategory(grade.category);
    }).map(function (grade) {
      const phase = grade.phase || classifyPhaseFromFen(grade.fenBefore || grade.fen || grade.beforeFen, grade.ply ? Math.ceil(Number(grade.ply) / 2) : null);
      return {
        san: String(grade.san || "?"),
        category: grade.category,
        bucket: bucketFor(grade.category),
        phase: phase,
        tactical: isTacticalSan(grade.san) || (Array.isArray(grade.tactical) && grade.tactical.length > 0) || (Array.isArray(grade.moveTypes) && grade.moveTypes.some(function (tag) { return /tact|fork|pin|sacrifice|check|mat/i.test(String(tag)); })),
        brilliant: grade.category === "brilliant",
        lossCp: Number.isFinite(Number(grade.lossCp)) ? Number(grade.lossCp) : null,
        ply: grade.ply || null,
        bestMoveUci: grade.bestMoveUci || grade.bestUci || ""
      };
    });
  }

  function pct(n, total) {
    return total ? (n / total) * 100 : 0;
  }

  function collectGames(storage) {
    const store = storage || (typeof localStorage !== "undefined" ? localStorage : null);
    const played = Array.isArray(readJson(store, PLAYED_KEY, [])) ? readJson(store, PLAYED_KEY, []) : [];
    const reviewed = Array.isArray(readJson(store, REVIEWED_KEY, [])) ? readJson(store, REVIEWED_KEY, []) : [];
    const games = played.concat(reviewed).filter(function (game) {
      return game && (game.userColor === "w" || game.userColor === "b");
    });
    const rows = [];
    games.forEach(function (game, index) {
      const moves = userMovesFromGame(game);
      if (!moves.length) return;
      const counts = { blunder: 0, erreur: 0, inaccuracy: 0, bon: 0, brilliant: 0 };
      moves.forEach(function (move) { counts[move.bucket]++; });
      const total = moves.length;
      rows.push({
        index: index,
        id: game.id || "",
        date: fmtDate(game.date || ""),
        opponent: opponentLabel(game),
        moves: total,
        counts: counts,
        pct: {
          blunder: pct(counts.blunder, total),
          erreur: pct(counts.erreur, total),
          inaccuracy: pct(counts.inaccuracy, total),
          bon: pct(counts.bon, total),
          brilliant: pct(counts.brilliant, total)
        },
        estimate: total >= MIN_GAME_MOVES ? gameEstimate(game) : null,
        estimateRaw: gameEstimate(game),
        accuracy: game.userColor === "b" ? Number(game.accuracyB) : Number(game.accuracyW),
        domainMoves: moves
      });
    });
    rows.sort(function (a, b) {
      if (a.date !== b.date && a.date !== "—" && b.date !== "—") return a.date < b.date ? -1 : 1;
      return a.index - b.index;
    });
    return { rows: rows, storedElos: readStoredElos(store), gameCount: games.length };
  }

  function domainFilter(move, domain) {
    switch (domain) {
      case "ouvertures": return move.phase === "opening";
      case "finales": return move.phase === "endgame";
      case "tactique": return !!move.tactical;
      case "strategie": return move.phase === "middle" && !move.tactical;
      case "brillants": return !!move.brilliant;
      default: return false;
    }
  }

  function domainReport(collected, domain) {
    const games = [];
    let moveCount = 0;
    const estimates = [];
    const worst = [];
    (collected.rows || []).forEach(function (row) {
      const picked = row.domainMoves.filter(function (move) { return domainFilter(move, domain); });
      if (!picked.length) return;
      moveCount += picked.length;
      if (row.estimateRaw != null) estimates.push(row.estimateRaw);
      picked.forEach(function (move) {
        if (move.lossCp != null) worst.push({ date: row.date, opponent: row.opponent, move: move });
      });
      const counts = { blunder: 0, erreur: 0, inaccuracy: 0, bon: 0, brilliant: 0 };
      picked.forEach(function (move) { counts[move.bucket]++; });
      games.push({
        date: row.date,
        opponent: row.opponent,
        count: picked.length,
        accuracy: pct(counts.bon + counts.brilliant, picked.length),
        estimate: picked.length >= MIN_DOMAIN_MOVES ? row.estimateRaw : null,
        worst: picked.slice().sort(function (a, b) { return (b.lossCp || 0) - (a.lossCp || 0); }).slice(0, 5)
      });
    });
    worst.sort(function (a, b) { return (b.move.lossCp || 0) - (a.move.lossCp || 0); });
    const elo = moveCount >= MIN_DOMAIN_MOVES && estimates.length ? Math.round(avg(estimates)) : null;
    return {
      domain: domain,
      meta: DOMAINS[domain],
      games: games,
      moveCount: moveCount,
      elo: elo,
      insufficient: elo == null,
      worst: worst.slice(0, 10)
    };
  }

  function splitTrend(values) {
    if (!values || values.length < MIN_TREND_GAMES) return null;
    const half = Math.floor(values.length / 2);
    const oldPart = values.slice(0, half);
    const newPart = values.slice(half);
    const o = avg(oldPart);
    const n = avg(newPart);
    return { old: o, recent: n, delta: n - o };
  }

  function overview(storage) {
    const collected = collectGames(storage);
    const domains = {};
    Object.keys(DOMAINS).forEach(function (key) {
      domains[key] = domainReport(collected, key);
    });
    const totalMoves = collected.rows.reduce(function (sum, row) { return sum + row.moves; }, 0);
    return {
      collected: collected,
      domains: domains,
      totals: {
        games: collected.rows.length,
        moves: totalMoves,
        brillants: collected.rows.reduce(function (sum, row) { return sum + row.counts.brilliant; }, 0),
        gaffes: collected.rows.reduce(function (sum, row) { return sum + row.counts.blunder; }, 0)
      }
    };
  }

  function renderProfileSectionsHtml(report) {
    const data = report || overview();
    const elos = data.collected.storedElos || {};
    const cards = Object.keys(DOMAINS).map(function (key) {
      const domain = data.domains[key];
      if (domain.insufficient) {
        return '<div class="elo-card" data-domain="' + key + '"><div class="val">—</div><div class="lbl">' + DOMAINS[key].titre + '</div><div class="trend trend-flat">données insuffisantes</div><div class="lbl">' + domain.moveCount + " coup(s) noté(s)</div></div>";
      }
      return '<div class="elo-card" data-domain="' + key + '"><div class="val">' + domain.elo + '</div><div class="lbl">' + DOMAINS[key].titre + '</div><div class="trend trend-flat">estimation des parties notées · ' + domain.moveCount + " coups</div></div>";
    }).join("");
    const stored = [];
    if (elos.adaptiveElo != null) stored.push("Elo adaptatif Stockfish : <strong>" + elos.adaptiveElo + "</strong>");
    if (elos.puzzleElo != null) stored.push("Elo puzzle : <strong>" + elos.puzzleElo + "</strong>");
    Object.keys(elos.classic || {}).forEach(function (mode) {
      stored.push(mode + " : <strong>" + elos.classic[mode] + "</strong>");
    });
    return '<style>#profile-domain-overview .elo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}#profile-domain-overview .elo-card{border:1px solid rgba(56,189,248,.35);border-radius:12px;background:linear-gradient(145deg,#030614,#12286e);padding:12px;text-align:center;color:#f5f7fb}#profile-domain-overview .val{font-size:1.6rem;font-weight:800;color:#f4c95d}#profile-domain-overview .kpis{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#profile-domain-overview .kpi{border:1px solid rgba(56,189,248,.35);border-radius:10px;padding:6px 10px}</style>' +
      '<section class="panel" id="profile-domain-overview"><h2>Elo par domaine</h2>' +
      '<p class="muted">Les Elo de domaine reprennent uniquement l’estimation déjà enregistrée sur les parties notées. Moins de ' + MIN_DOMAIN_MOVES + " coups dans un domaine = données insuffisantes. Ce n’est pas un Elo FIDE.</p>" +
      (stored.length ? '<div class="kpis">' + stored.map(function (item) { return '<div class="kpi">' + item + "</div>"; }).join("") + "</div>" : '<p class="muted">Aucun Elo de classement enregistré sur cet appareil.</p>') +
      '<div class="elo-grid">' + cards + "</div>" +
      '<p class="muted"><a href="https://jira44.github.io/supachess-web/PROFIL_JOUEUR.html">Ouvrir le profil détaillé</a></p></section>';
  }

  return {
    MIN_DOMAIN_MOVES: MIN_DOMAIN_MOVES,
    MIN_GAME_MOVES: MIN_GAME_MOVES,
    DOMAINS: DOMAINS,
    BUCKETS: BUCKETS,
    classifyPhaseFromFen: classifyPhaseFromFen,
    isTacticalSan: isTacticalSan,
    collectGames: collectGames,
    domainReport: domainReport,
    splitTrend: splitTrend,
    overview: overview,
    readStoredElos: readStoredElos,
    renderProfileSectionsHtml: renderProfileSectionsHtml
  };
});
