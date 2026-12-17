/**
 * Classements locaux (hors Firebase) — même origine jira44.github.io
 * partage localStorage entre /supachess/ et /supachess-web/.
 * Firebase reste optionnel : synchro cloud si dispo, jamais requis pour l’UX.
 */
(function (root) {
  "use strict";

  var CHALLENGE_RECORDS_KEY = "supachess_puzzle_challenge_records_v1";
  var CHALLENGE_NAME_KEY = "supachess_puzzle_challenge_name_v1";
  var GAMES_KEY = "supachess_games";
  var DEVICE_SCOPE = "device";
  var DEVICE_LABEL = "sur cet appareil";
  var CLOUD_SCOPE = "cloud";
  var CLOUD_LABEL = "cloud";
  var CHALLENGE_MODES = { sprint3: true, sprint5: true, survival: true, battle: true };
  var TYPE_BY_MINUTES = { 0: "classicUnlimited", 1: "classic1m", 3: "classic3m", 5: "classic5m", 10: "classic10m" };

  function readJson(key, fallback) {
    try {
      var raw = root.localStorage.getItem(key);
      if (!raw) return fallback;
      var parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_e) {
      return fallback;
    }
  }

  function cleanName(value) {
    var name = String(value || "")
      .replace(/[@<>]/g, "")
      .replace(/[\r\n\t]/g, " ")
      .trim()
      .slice(0, 40);
    return name || "Joueur";
  }

  function getChallengeDisplayName() {
    try {
      return cleanName(root.localStorage.getItem(CHALLENGE_NAME_KEY) || "Joueur");
    } catch (_e) {
      return "Joueur";
    }
  }

  function getLocalChallengeRanking(mode, limit) {
    limit = limit || 100;
    if (!CHALLENGE_MODES[mode]) return [];
    var records = readJson(CHALLENGE_RECORDS_KEY, {});
    if (!records || typeof records !== "object") return [];
    var rows = Array.isArray(records[mode]) ? records[mode] : [];
    var byName = Object.create(null);
    rows.forEach(function (row) {
      if (!row || typeof row !== "object") return;
      var score = Math.floor(Number(row.score) || 0);
      if (score < 1) return;
      var name = cleanName(row.name || getChallengeDisplayName());
      var cur = byName[name] || {
        displayName: name,
        bestScore: 0,
        lastScore: 0,
        played: 0,
        totalScore: 0,
        scope: DEVICE_SCOPE,
        scopeLabel: DEVICE_LABEL,
        uid: "local:" + mode + ":" + encodeURIComponent(name),
      };
      cur.played += 1;
      cur.totalScore += score;
      if (score >= cur.bestScore) {
        cur.bestScore = score;
        cur.lastScore = score;
      }
      byName[name] = cur;
    });
    return Object.keys(byName)
      .map(function (k) {
        return byName[k];
      })
      .sort(function (a, b) {
        return (
          b.bestScore - a.bestScore ||
          b.totalScore / Math.max(1, b.played) - a.totalScore / Math.max(1, a.played) ||
          b.played - a.played ||
          String(a.displayName).localeCompare(String(b.displayName), "fr")
        );
      })
      .slice(0, limit);
  }

  function getLocalPuzzleRanking(limit) {
    limit = limit || 100;
    var elo = 0;
    var solved = 0;
    try {
      elo = Math.max(0, Math.floor(Number(root.localStorage.getItem("puzzle_elo")) || 0));
    } catch (_e) {}
    try {
      var progress = readJson("chessnova_progress", {});
      solved = Math.max(0, Math.floor(Number(progress && progress.puzzlesSolved) || 0));
    } catch (_e2) {}
    if (elo < 400 && !solved) return [];
    var displayName = getChallengeDisplayName();
    try {
      var auth = root.firebase && root.firebase.auth && root.firebase.auth();
      var user = auth && auth.currentUser;
      if (user) {
        displayName = cleanName(
          user.displayName || (user.email ? String(user.email).split("@")[0] : "") || displayName
        );
      }
    } catch (_e3) {}
    return [
      {
        uid: "local:puzzle:" + encodeURIComponent(displayName),
        displayName: displayName,
        rating: elo || 400,
        peakRating: elo || 400,
        puzzlesSolved: solved,
        scope: DEVICE_SCOPE,
        scopeLabel: DEVICE_LABEL,
        stats: {
          puzzle: {
            rating: elo || 400,
            peakRating: elo || 400,
            played: solved,
            wins: solved,
            draws: 0,
            losses: 0,
          },
        },
      },
    ].slice(0, limit);
  }

  function outcomeForUser(entry) {
    var result = String(entry && entry.result || "");
    var color = entry && entry.userColor;
    if (result === "1/2-1/2") return "draw";
    if (result === "1-0") return color === "w" ? "win" : "loss";
    if (result === "0-1") return color === "b" ? "win" : "loss";
    return null;
  }

  function getLocalClassicRanking(gameType, limit) {
    limit = limit || 100;
    var minutesWanted = null;
    Object.keys(TYPE_BY_MINUTES).forEach(function (m) {
      if (TYPE_BY_MINUTES[m] === gameType) minutesWanted = Number(m);
    });
    if (minutesWanted === null) return [];
    var games = readJson(GAMES_KEY, []);
    if (!Array.isArray(games)) return [];
    var byName = Object.create(null);
    games.forEach(function (entry) {
      if (!entry || entry.selfPlayMode || entry.manualMode || entry.abandoned || entry.stopped) return;
      if (entry.trainingAidsUsed === true) return;
      if (!["1-0", "0-1", "1/2-1/2"].includes(entry.result)) return;
      var clocks = entry.clockMs || {};
      if (Number(clocks.w) !== Number(clocks.b)) return;
      var minutes = Number(clocks.w) / 60000;
      if (minutes !== minutesWanted) return;
      if (!["w", "b"].includes(entry.userColor)) return;
      var outcome = outcomeForUser(entry);
      if (!outcome) return;
      var name = cleanName(entry.playerName || "Joueur");
      var cur = byName[name] || {
        uid: "local:" + gameType + ":" + encodeURIComponent(name),
        displayName: name,
        rating: 1200,
        peakRating: 1200,
        puzzlesSolved: 0,
        scope: DEVICE_SCOPE,
        scopeLabel: DEVICE_LABEL,
        stats: {},
      };
      var st = cur.stats[gameType] || { played: 0, wins: 0, draws: 0, losses: 0, rating: 1200, peakRating: 1200 };
      st.played += 1;
      if (outcome === "win") st.wins += 1;
      else if (outcome === "draw") st.draws += 1;
      else st.losses += 1;
      cur.stats[gameType] = st;
      cur.rating = st.rating;
      cur.peakRating = st.peakRating;
      byName[name] = cur;
    });
    return Object.keys(byName)
      .map(function (k) {
        return byName[k];
      })
      .filter(function (row) {
        return Number(row.stats[gameType] && row.stats[gameType].played) > 0;
      })
      .sort(function (a, b) {
        var sa = a.stats[gameType] || {};
        var sb = b.stats[gameType] || {};
        return (
          Number(sb.wins || 0) - Number(sa.wins || 0) ||
          Number(sb.played || 0) - Number(sa.played || 0) ||
          String(a.displayName).localeCompare(String(b.displayName), "fr")
        );
      })
      .slice(0, limit);
  }

  function tagCloudRows(rows) {
    return (Array.isArray(rows) ? rows : []).map(function (row) {
      if (!row || typeof row !== "object") return row;
      if (row.scope) return row;
      return Object.assign({}, row, { scope: CLOUD_SCOPE, scopeLabel: CLOUD_LABEL });
    });
  }

  function challengeRowKey(row) {
    if (!row || typeof row !== "object") return "";
    var uid = String(row.uid || "");
    var isDevice = row.scope === DEVICE_SCOPE || uid.indexOf("local:") === 0;
    if (isDevice) return "local:" + String(row.displayName || "").toLowerCase();
    return String(uid || row.displayName || "").toLowerCase();
  }

  function mergeChallengeRows(cloudRows, localRows, limit) {
    limit = limit || 100;
    var map = Object.create(null);
    // Cloud first, then local. Device rows always key by local:name so a prior
    // profile-side merge cannot duplicate the same appareil score.
    tagCloudRows(cloudRows).forEach(function (row) {
      if (!row || !(Number(row.bestScore) > 0 || Number(row.played) > 0)) return;
      var key = challengeRowKey(row);
      if (!key) return;
      var prev = map[key];
      if (prev && Number(prev.bestScore) > Number(row.bestScore)) return;
      map[key] = row;
    });
    (localRows || []).forEach(function (row) {
      if (!row) return;
      var key = challengeRowKey(row) || "local:" + String(row.displayName || "").toLowerCase();
      if (!key) return;
      var prev = map[key];
      if (prev && Number(prev.bestScore) >= Number(row.bestScore) && prev.scope === DEVICE_SCOPE) return;
      // Prefer the explicit device row when scores tie / local refresh.
      if (prev && prev.scope === CLOUD_SCOPE && Number(prev.bestScore) > Number(row.bestScore)) return;
      map[key] = row;
    });
    // Même pseudo cloud + appareil = une seule ligne (évite les doublons QA Local / compte).
    var byName = Object.create(null);
    Object.keys(map).forEach(function (k) {
      var row = map[k];
      if (!row) return;
      var name = String(row.displayName || "").toLowerCase();
      if (!name) {
        byName[k] = row;
        return;
      }
      var prev = byName[name];
      if (!prev) {
        byName[name] = row;
        return;
      }
      var bestScore = Math.max(Number(prev.bestScore) || 0, Number(row.bestScore) || 0);
      var played = Math.max(Number(prev.played) || 0, Number(row.played) || 0);
      var lastScore = Math.max(Number(prev.lastScore) || 0, Number(row.lastScore) || 0);
      var mixed = prev.scope !== row.scope;
      var prefer = Number(row.bestScore) >= Number(prev.bestScore) ? row : prev;
      byName[name] = Object.assign({}, prefer, {
        bestScore: bestScore,
        played: played,
        lastScore: lastScore || prefer.lastScore || 0,
        scope: mixed ? "mixed" : prefer.scope,
        scopeLabel: mixed ? "appareil + cloud" : prefer.scopeLabel,
      });
    });
    return Object.keys(byName)
      .map(function (k) {
        return byName[k];
      })
      .sort(function (a, b) {
        return (
          Number(b.bestScore || 0) - Number(a.bestScore || 0) ||
          Number(b.played || 0) - Number(a.played || 0) ||
          String(a.displayName || "").localeCompare(String(b.displayName || ""), "fr")
        );
      })
      .slice(0, limit);
  }

  function mergeClassicRows(cloudRows, localRows, gameType, limit) {
    limit = limit || 100;
    var map = Object.create(null);
    tagCloudRows(cloudRows).forEach(function (row) {
      if (!row) return;
      var key = String(row.uid || row.displayName || "").toLowerCase();
      if (!key) return;
      map[key] = row;
    });
    (localRows || []).forEach(function (row) {
      if (!row) return;
      var key = "local:" + String(row.displayName || "").toLowerCase();
      if (map[key]) return;
      map[key] = row;
    });
    return Object.keys(map)
      .map(function (k) {
        return map[k];
      })
      .filter(function (row) {
        if (gameType === "puzzle") {
          return Number(row.puzzlesSolved) > 0 || Number(row.rating) >= 400;
        }
        return Number(row.stats && row.stats[gameType] && row.stats[gameType].played) > 0;
      })
      .slice(0, limit);
  }

  root.SupaLocalLeaderboards = {
    DEVICE_SCOPE: DEVICE_SCOPE,
    DEVICE_LABEL: DEVICE_LABEL,
    CLOUD_SCOPE: CLOUD_SCOPE,
    CLOUD_LABEL: CLOUD_LABEL,
    CHALLENGE_RECORDS_KEY: CHALLENGE_RECORDS_KEY,
    getChallengeDisplayName: getChallengeDisplayName,
    getLocalChallengeRanking: getLocalChallengeRanking,
    getLocalPuzzleRanking: getLocalPuzzleRanking,
    getLocalClassicRanking: getLocalClassicRanking,
    tagCloudRows: tagCloudRows,
    mergeChallengeRows: mergeChallengeRows,
    mergeClassicRows: mergeClassicRows,
  };
})(typeof window !== "undefined" ? window : globalThis);
