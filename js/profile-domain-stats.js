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
  const HUB = "https://jira44.github.io/supachess-web/";
  const DOMAIN_EXERCISES = {
    ouvertures: { href: HUB + "TRAINING_OPENINGS.html", label: "S’entraîner aux ouvertures" },
    tactique: { href: HUB + "TRAINING_TACTICS.html", label: "S’entraîner en tactique" },
    strategie: { href: HUB + "ENTRAINEMENT_VARIANTES_STRATEGIE.html", label: "S’entraîner en stratégie" },
    finales: { href: HUB + "TRAINING_ENDGAMES.html", label: "S’entraîner aux finales" },
    brillants: { href: HUB + "TRAINING_TACTICS.html", label: "S’entraîner aux combinaisons" }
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

  function recommendNext(report) {
    const data = report || overview();
    let weakest = null;
    Object.keys(DOMAINS).forEach(function (key) {
      const domain = data.domains[key];
      if (!domain || domain.insufficient || domain.elo == null) return;
      if (!weakest || domain.elo < weakest.elo || (domain.elo === weakest.elo && domain.moveCount > weakest.moveCount)) {
        weakest = { key: key, titre: DOMAINS[key].titre, elo: domain.elo, moveCount: domain.moveCount };
      }
    });
    if (!weakest) {
      return {
        key: null,
        href: DOMAIN_EXERCISES.tactique.href,
        label: DOMAIN_EXERCISES.tactique.label,
        evidence: data.totals.games
          ? "Pas encore assez de coups notés par domaine (moins de " + MIN_DOMAIN_MOVES + ")."
          : "Aucune partie notée enregistrée sur cet appareil."
      };
    }
    const exercise = DOMAIN_EXERCISES[weakest.key] || DOMAIN_EXERCISES.tactique;
    return {
      key: weakest.key,
      href: exercise.href,
      label: exercise.label,
      evidence: weakest.titre + " : estimation " + weakest.elo + " sur " + weakest.moveCount + " coups notés."
    };
  }

  const EVO_COLORS = {
    blunder: "#ef4444",
    erreur: "#f97316",
    inaccuracy: "#eab308",
    bon: "#22c55e",
    brilliant: "#c16cff"
  };

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function trendLabel(trend, lowerIsBetter) {
    if (!trend) return '<span class="trend-flat">données insuffisantes</span>';
    const delta = trend.delta;
    if (Math.abs(delta) < 0.5) return trend.old.toFixed(1) + "% → " + trend.recent.toFixed(1) + '% <span class="trend-flat">≈ stable</span>';
    const up = delta > 0;
    const good = lowerIsBetter ? !up : up;
    return trend.old.toFixed(1) + "% → " + trend.recent.toFixed(1) + "% " +
      '<span class="' + (good ? "trend-up" : "trend-down") + '">' + (up ? "▲" : "▼") + " " + (delta > 0 ? "+" : "") + delta.toFixed(1) + "</span>";
  }

  function renderEvolutionHtml(collected) {
    const rows = collected.rows || [];
    if (!rows.length) {
      return '<p class="muted">Aucune partie analysée : joue ou analyse des parties pour remplir l’évolution des types de coups.</p>';
    }
    const bars = rows.map(function (row) {
      const segs = ["blunder", "erreur", "inaccuracy", "bon", "brilliant"].map(function (key) {
        const p = row.pct[key];
        if (p <= 0) return "";
        return '<span style="height:' + Math.max(1, p) + "%;background:" + EVO_COLORS[key] + '" title="' + BUCKETS[key].label + " : " + p.toFixed(1) + '%"></span>';
      }).join("");
      return '<div class="evo-col" title="' + escapeHtml(row.date + " — " + (row.opponent || "partie locale") + " : " + row.moves + " coups notés") + '">' + segs + "</div>";
    }).join("");
    const cards = ["blunder", "erreur", "inaccuracy", "bon", "brilliant"].map(function (key) {
      const values = rows.map(function (row) { return row.pct[key]; });
      const lowerIsBetter = key === "blunder" || key === "erreur" || key === "inaccuracy";
      return '<div class="trend-card"><strong>' + BUCKETS[key].label + "</strong><br>" + trendLabel(splitTrend(values), lowerIsBetter) + "</div>";
    }).join("");
    return '<div class="evo-legend">' +
      '<span><i style="background:' + EVO_COLORS.blunder + '"></i>Gaffes</span>' +
      '<span><i style="background:' + EVO_COLORS.erreur + '"></i>Erreurs</span>' +
      '<span><i style="background:' + EVO_COLORS.inaccuracy + '"></i>Imprécisions</span>' +
      '<span><i style="background:' + EVO_COLORS.bon + '"></i>Bons coups</span>' +
      '<span><i style="background:' + EVO_COLORS.brilliant + '"></i>Brillants</span></div>' +
      '<div class="evo-bars" role="img" aria-label="Répartition des types de coups, anciennes parties à gauche">' + bars + "</div>" +
      '<div class="trend-summary">' + cards + "</div>";
  }

  function renderDomainPanelHtml(report, domainKey) {
    const key = DOMAINS[domainKey] ? domainKey : "ouvertures";
    const meta = DOMAINS[key];
    const info = report.domains[key];
    const eloLine = info.insufficient
      ? "Elo : <strong>—</strong> · données insuffisantes · " + info.moveCount + " coup(s) noté(s), minimum " + MIN_DOMAIN_MOVES
      : "Elo des parties notées : <strong>" + info.elo + "</strong> · " + info.moveCount + " coups";
    let table;
    if (!info.games.length) {
      table = '<p class="muted">Pas encore de coups classés dans ce domaine.</p>';
    } else {
      table = '<div style="overflow-x:auto"><table><thead><tr><th>Date</th><th>Adversaire</th><th>Coups</th><th>% bons</th><th>Elo partie</th></tr></thead><tbody>' +
        info.games.slice().reverse().map(function (row) {
          return "<tr><td>" + escapeHtml(row.date) + "</td><td>" + escapeHtml(row.opponent || "partie locale") + "</td><td>" + row.count + "</td><td>" +
            row.accuracy.toFixed(1) + "</td><td>" + (row.estimate != null ? row.estimate : "—") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    const worst = !info.worst.length
      ? '<p class="muted">Aucun coup problématique relevé dans ce domaine.</p>'
      : "<ul>" + info.worst.slice(0, 5).map(function (item) {
        return "<li>" + escapeHtml(item.date) + " · " + escapeHtml(item.move.san) +
          (item.move.lossCp != null ? " · perte " + Math.round(item.move.lossCp) + " cp" : "") + "</li>";
      }).join("") + "</ul>";
    return "<h3>" + escapeHtml(meta.titre) + "</h3><p>" + eloLine + "</p><p class=\"muted\">" + escapeHtml(meta.desc) + "</p>" + table +
      "<details><summary>Pires coups du domaine</summary>" + worst + "</details>";
  }

  function renderProfileSectionsHtml(report) {
    const data = report || overview();
    const elos = data.collected.storedElos || {};
    const cards = Object.keys(DOMAINS).map(function (key) {
      const domain = data.domains[key];
      const exercise = DOMAIN_EXERCISES[key] || { href: HUB + "TRAINING_TACTICS.html", label: "Ouvrir un exercice ciblé" };
      const open = '<a class="elo-card" href="' + exercise.href + '" data-domain="' + key + '">';
      const close = '<span class="cta">' + exercise.label + " →</span></a>";
      if (domain.insufficient) {
        return open + '<div class="val">—</div><div class="lbl">' + DOMAINS[key].titre + '</div><div class="trend trend-flat">données insuffisantes</div><div class="lbl">' + domain.moveCount + " coup(s) noté(s)</div>" + close;
      }
      return open + '<div class="val">' + domain.elo + '</div><div class="lbl">' + DOMAINS[key].titre + '</div><div class="trend trend-flat">estimation des parties notées · ' + domain.moveCount + " coups</div>" + close;
    }).join("");
    const stored = [];
    stored.push("Parties analysées : <strong>" + data.totals.games + "</strong>");
    stored.push("Coups notés : <strong>" + data.totals.moves + "</strong>");
    if (elos.adaptiveElo != null) stored.push("Elo adaptatif Stockfish : <strong>" + elos.adaptiveElo + "</strong>");
    if (elos.puzzleElo != null) stored.push("Elo puzzle : <strong>" + elos.puzzleElo + "</strong>");
    Object.keys(elos.classic || {}).forEach(function (mode) {
      stored.push(mode + " : <strong>" + elos.classic[mode] + "</strong>");
    });
    const tabs = Object.keys(DOMAINS).map(function (key, index) {
      return '<button type="button" class="domain-tab" role="tab" data-domain-tab="' + key + '" aria-selected="' + (index === 0 ? "true" : "false") + '">' + DOMAINS[key].titre + "</button>";
    }).join("");
    return '<style>' +
      "#profile-domain-overview{margin:12px 0;padding:14px;border:1px solid rgba(56,189,248,.35) !important;border-radius:12px;background:#071433 !important;color:#f5f7fb !important}" +
      "#profile-domain-overview .elo-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}" +
      "#profile-domain-overview .elo-card{display:block;border:1px solid rgba(56,189,248,.35);border-radius:12px;background:linear-gradient(145deg,#030614,#12286e);padding:12px;text-align:center;color:#f5f7fb;cursor:pointer;text-decoration:none}" +
      "#profile-domain-overview .elo-card:hover,#profile-domain-overview .elo-card:focus-visible{border-color:#f4c95d;outline:2px solid #f4c95d;outline-offset:2px}" +
      "#profile-domain-overview .val{font-size:1.6rem;font-weight:800;color:#f4c95d}" +
      "#profile-domain-overview .lbl,#profile-domain-overview .trend,#profile-domain-overview .cta{font-size:1rem}" +
      "#profile-domain-overview .cta{display:block;margin-top:8px;font-weight:700;color:#7dd3fc}" +
      "#profile-domain-overview .kpis{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}" +
      "#profile-domain-overview .kpi{border:1px solid rgba(56,189,248,.35);border-radius:10px;padding:6px 10px}" +
      "#profile-domain-overview .domain-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0 8px}" +
      "#profile-domain-overview .domain-tab{border:1px solid rgba(56,189,248,.35);border-radius:999px;background:#091742;color:#f5f7fb;padding:6px 10px;cursor:pointer}" +
      "#profile-domain-overview .domain-tab[aria-selected=true]{background:#f4c95d;color:#1a1f2e}" +
      "#profile-domain-overview .evo-bars{display:flex;align-items:stretch;gap:6px;height:120px;margin:8px 0}" +
      "#profile-domain-overview .evo-col{flex:1;display:flex;flex-direction:column-reverse;height:120px;min-width:10px;background:#091742;border-radius:4px;overflow:hidden}" +
      "#profile-domain-overview .evo-col span{display:block;width:100%;flex:0 0 auto}" +
      "#profile-domain-overview .evo-legend,#profile-domain-overview .trend-summary{display:flex;flex-wrap:wrap;gap:8px}" +
      "#profile-domain-overview .evo-legend i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px}" +
      "#profile-domain-overview .trend-card{border:1px solid rgba(56,189,248,.35);border-radius:10px;padding:8px;min-width:120px}" +
      "#profile-domain-overview table{width:100%;border-collapse:collapse;font-size:.9rem}" +
      "#profile-domain-overview th,#profile-domain-overview td{border-bottom:1px solid rgba(56,189,248,.2);padding:4px 6px;text-align:left}" +
      "#profile-domain-overview .muted{opacity:.85}" +
      "</style>" +
      '<section id="profile-domain-overview"><h2>Aperçu : Elo par domaine</h2>' +
      '<p class="muted">Sections ouvertures, tactique, stratégie, finales et coups brillants. Chaque carte ouvre l’exercice ciblé du domaine. Les Elo reprennent uniquement l’estimation déjà enregistrée. Moins de ' + MIN_DOMAIN_MOVES + " coups dans un domaine = données insuffisantes. Ce n’est pas un Elo FIDE.</p>" +
      '<div class="kpis">' + stored.map(function (item) { return '<div class="kpi">' + item + "</div>"; }).join("") + "</div>" +
      '<div class="elo-grid">' + cards + "</div>" +
      "<h2>Évolution des répartitions % de types de coups</h2>" +
      '<p class="muted">Chaque colonne = une partie (anciennes à gauche). Objectif : gaffes, erreurs et imprécisions en baisse. Moins de ' + MIN_TREND_GAMES + " parties = tendance non calculée.</p>" +
      renderEvolutionHtml(data.collected) +
      '<div class="domain-tabs" role="tablist" aria-label="Sections du profil">' + tabs + "</div>" +
      '<div data-domain-panel role="tabpanel">' + renderDomainPanelHtml(data, "ouvertures") + "</div>" +
      '<p class="muted"><a href="https://jira44.github.io/supachess-web/PROFIL_JOUEUR.html">Ouvrir le profil détaillé</a></p></section>';
  }

  function bindProfileSections(root) {
    const host = root && root.querySelector ? root : (typeof document !== "undefined" ? document : null);
    if (!host) return;
    const section = host.id === "profile-domain-overview" ? host : host.querySelector("#profile-domain-overview");
    if (!section || section.dataset.boundDomain === "1") return;
    section.dataset.boundDomain = "1";
    const report = overview();
    function showDomain(key) {
      section.querySelectorAll("[data-domain-tab]").forEach(function (btn) {
        if (btn.classList.contains("domain-tab")) btn.setAttribute("aria-selected", btn.getAttribute("data-domain-tab") === key ? "true" : "false");
      });
      const panel = section.querySelector("[data-domain-panel]");
      if (panel) panel.innerHTML = renderDomainPanelHtml(report, key);
    }
    section.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-domain-tab]");
      if (!btn || !section.contains(btn)) return;
      showDomain(btn.getAttribute("data-domain-tab"));
    });
  }

  function mountProfileSections(host) {
    if (!host) return;
    host.innerHTML = renderProfileSectionsHtml();
    bindProfileSections(host);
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
    recommendNext: recommendNext,
    DOMAIN_EXERCISES: DOMAIN_EXERCISES,
    readStoredElos: readStoredElos,
    renderProfileSectionsHtml: renderProfileSectionsHtml,
    bindProfileSections: bindProfileSections,
    mountProfileSections: mountProfileSections
  };
});
