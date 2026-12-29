(function () {
  "use strict";

  const categories = [
    ["puzzle", "🧩 Elo puzzles atteint"],
    ["classic1m", "⚡ 1 minute"],
    ["classic3m", "⏱️ 3 minutes"],
    ["classic5m", "♟ 5 minutes"],
    ["classic10m", "⏱️ 10 minutes"],
    ["classicUnlimited", "∞ Sans limite"],
    ["puzzleSprint3m", "🚀 Sprint puzzles · 3 min"],
    ["puzzleSprint5m", "🚀 Sprint puzzles · 5 min"],
    ["puzzleSurvival", "🛡️ Survie puzzles"],
    ["puzzleBattle", "⚔️ Bataille de puzzles"],
    ["simulatedEngines", "🤖 Moteurs simulés · général"],
  ];
  const CACHE_PREFIX = "supachess-leaderboard-v1:";
  const CACHE_MAX_AGE = 24 * 60 * 60 * 1000;
  const config = window.SupaLeaderboardsConfig || {};
  const REQUEST_TIMEOUT = Number.isFinite(config.timeoutMs) && config.timeoutMs > 0 ? config.timeoutMs : 4000;

  const tabs = document.getElementById("leaderboard-tabs");
  const output = document.getElementById("leaderboard-output");
  const status = document.getElementById("leaderboard-status");
  const heading = document.getElementById("leaderboard-title");
  const retryButton = document.getElementById("leaderboard-retry");
  const playShortcut = document.getElementById("leaderboard-play-shortcut");
  const offlineNote = document.getElementById("leaderboard-offline");
  const CHALLENGE_RECORDS_KEY = "supachess_puzzle_challenge_records_v1";
  const TYPE_ALIASES = {
    puzzle: "puzzle",
    classic1m: "classic1m",
    classic3m: "classic3m",
    classic5m: "classic5m",
    classic10m: "classic10m",
    classicunlimited: "classicUnlimited",
    puzzlesprint3m: "puzzleSprint3m",
    puzzlesprint5m: "puzzleSprint5m",
    puzzlesurvival: "puzzleSurvival",
    puzzlebattle: "puzzleBattle",
    simulatedengines: "simulatedEngines",
    sprint3: "puzzleSprint3m",
    sprint5: "puzzleSprint5m",
    survival: "puzzleSurvival",
    battle: "puzzleBattle",
    "challenge-mode-sprint3": "puzzleSprint3m",
    "challenge-mode-sprint5": "puzzleSprint5m",
    "challenge-mode-survival": "puzzleSurvival",
    "challenge-mode-battle": "puzzleBattle",
  };
  let selected = resolveInitialType();
  let requestId = 0;
  let refreshBound = false;

  function resolveInitialType() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const fromQuery = String(params.get("type") || params.get("tab") || "").trim();
      const fromHash = String(window.location.hash || "").replace(/^#/, "").trim();
      const raw = fromQuery || fromHash;
      if (!raw) return "puzzle";
      const key = raw.toLowerCase();
      if (TYPE_ALIASES[key]) return TYPE_ALIASES[key];
      if (categories.some(([type]) => type === raw)) return raw;
    } catch (_) {}
    return "puzzle";
  }

  function syncTypeInUrl(type, push = false) {
    try {
      if (!window.history || typeof window.history.replaceState !== "function") return;
      const url = new URL(window.location.href);
      url.searchParams.delete("type");
      url.searchParams.delete("tab");
      url.hash = type && type !== "puzzle" ? type : "";
      window.history[push ? "pushState" : "replaceState"](null, "", url.pathname + url.search + (url.hash || ""));
    } catch (_) {}
  }

  function escape(value) {
    const amp = String.fromCharCode(38);
    return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
      "&": amp + "amp;",
      "<": amp + "lt;",
      ">": amp + "gt;",
      '"': amp + "quot;",
      "'": amp + "#39;",
    })[char]);
  }

  function formatRating(value) {
    const number = Number(value);
    return Number.isFinite(number) && number > 0 ? Math.round(number).toLocaleString("fr-FR") : "—";
  }

  function labelFor(type) {
    return categories.find(([key]) => key === type)?.[1] || "Classement";
  }

  function cacheKey(type) {
    return CACHE_PREFIX + type;
  }

  function readCache(type) {
    try {
      const raw = window.localStorage.getItem(cacheKey(type));
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.rows) || !Number.isFinite(parsed.savedAt)) return null;
      return parsed;
    } catch (_) {
      return null;
    }
  }

  function writeCache(type, rows) {
    try {
      window.localStorage.setItem(cacheKey(type), JSON.stringify({ rows: rows, savedAt: Date.now() }));
    } catch (_) {
      /* quota plein ou stockage indisponible : le classement reste fonctionnel en ligne */
    }
  }

  function formatSavedAt(savedAt) {
    try {
      return new Date(savedAt).toLocaleString("fr-FR");
    } catch (_) {
      return "";
    }
  }

  function showOfflineNote(text) {
    if (!offlineNote) return;
    offlineNote.textContent = text || "";
    offlineNote.hidden = !text;
  }

  function setRetryVisible(visible) {
    if (!retryButton) return;
    retryButton.hidden = !visible;
  }

  function renderSkeleton() {
    const columns = 6;
    const cells = Array.from({ length: columns }, () => '<td><span class="leaderboard-skeleton"></span></td>').join("");
    const rows = Array.from({ length: 6 }, () => "<tr>" + cells + "</tr>").join("");
    output.innerHTML = '<div class="leaderboard-table-wrap"><table class="leaderboard-table leaderboard-table--loading"><thead><tr><th scope="col">Rang</th><th scope="col">Joueur</th><th scope="col">Elo actuel</th><th scope="col">Elo atteint</th><th scope="col">Parties</th><th scope="col">V / N / D</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }

  function authHintHtml(extra) {
    return '<p class="leaderboard-note">' + escape(extra || "Les scores de cet appareil alimentent déjà le classement local. La synchro cloud (compte SupaChess) est optionnelle quand Firebase est disponible.") +
      '</p>';
  }

  function scopeBadge(row) {
    const label = row && row.scopeLabel ? row.scopeLabel : (row && row.scope === "device" ? "sur cet appareil" : "");
    if (!label) return "";
    return ' <span class="leaderboard-scope" title="' + escape(label) + '">(' + escape(label) + ")</span>";
  }

  function localApi() {
    return window.SupaLocalLeaderboards || null;
  }

  function renderRows(type, rows, options) {
    const cached = options && options.cached;
    const rated = rows.filter((player) => Number(player.stats && player.stats[type] && player.stats[type].played) > 0 || (type === "puzzle" && (player.puzzlesSolved > 0 || Number(player.rating) >= 400)));
    if (!rated.length) {
      output.innerHTML = '<div class="leaderboard-empty"><p><strong>Aucun score local ni cloud pour ce format.</strong></p>' +
        '<p>Ce n’est pas une erreur de chargement : joue une partie ou des puzzles sur cet appareil pour peupler le classement local.</p>' +
        authHintHtml() + "</div>";
      status.textContent = "0 entrée locale/cloud dans ce format.";
      return;
    }
    if (type === "puzzle") rated.sort((a, b) => b.peakRating - a.peakRating || b.rating - a.rating);
    heading.textContent = labelFor(type);
    output.innerHTML = '<div class="leaderboard-table-wrap"><table class="leaderboard-table"><thead><tr><th scope="col">Rang</th><th scope="col">Joueur</th><th scope="col">Elo actuel</th><th scope="col">Elo atteint</th><th scope="col">Parties</th><th scope="col">V / N / D</th></tr></thead><tbody>' + rated.map((player, index) => {
      const stats = player.stats[type] || {};
      const rank = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : String(index + 1);
      return '<tr><td>' + rank + '</td><th scope="row">' + escape(player.displayName || "Joueur") + scopeBadge(player) + '</th><td>' + formatRating(player.rating) + '</td><td>' + formatRating(player.peakRating) + '</td><td>' + Number(stats.played || 0).toLocaleString("fr-FR") + '</td><td>' + Number(stats.wins || 0) + ' / ' + Number(stats.draws || 0) + ' / ' + Number(stats.losses || 0) + '</td></tr>';
    }).join("") + '</tbody></table></div>';
    status.textContent = rated.length + " entrée(s) affichée(s) (local et/ou cloud)." +
      (cached ? " Données en cache local, actualisation en cours." : "");
  }

  function renderPuzzleChallengeRows(type, mode, rows, options) {
    const rated = Array.isArray(rows) ? rows : [];
    const source = options && options.source ? options.source : "mixed";
    heading.textContent = labelFor(type);
    if (!rated.length) {
      const labels = { sprint3: "sprint 3 min", sprint5: "sprint 5 min", survival: "survie", battle: "bataille" };
      output.innerHTML = '<div class="leaderboard-empty"><p><strong>0 score · ' + escape(labels[mode] || mode) + '</strong></p>' +
        '<p>Aucun résultat sur cet appareil pour ce défi, et aucun score cloud disponible.</p>' +
        authHintHtml("Sur TRAINING_TACTICS, termine un défi « " + (labels[mode] || mode) + " » avec un score > 0 : il apparaîtra ici immédiatement (sur cet appareil).") + "</div>";
      status.textContent = "0 score local/cloud pour ce défi.";
      showOfflineNote("");
      return;
    }
    const label = { sprint3: "Sprint 3 min", sprint5: "Sprint 5 min", survival: "Survie", battle: "Bataille" }[mode];
    const deviceCount = rated.filter((row) => row && row.scope === "device").length;
    output.innerHTML = '<div class="leaderboard-table-wrap"><table class="leaderboard-table"><thead><tr><th scope="col">Rang</th><th scope="col">Joueur</th><th scope="col">Meilleur score · ' + label + '</th><th scope="col">Défis terminés</th><th scope="col">Dernier score</th></tr></thead><tbody>' + rated.map((player, index) => {
      const rank = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : String(index + 1);
      return '<tr><td>' + rank + '</td><th scope="row">' + escape(player.displayName || "Joueur") + scopeBadge(player) + '</th><td>' + Number(player.bestScore || 0) + ' pts</td><td>' + Number(player.played || 0).toLocaleString("fr-FR") + '</td><td>' + Number(player.lastScore || 0) + ' pts</td></tr>';
    }).join("") + '</tbody></table></div>' +
      '<p class="leaderboard-note">Classement offline-first : les scores locaux (sur cet appareil) comptent toujours. Le cloud est optionnel.</p>';
    status.textContent = rated.length + " entrée(s), triées par meilleur score" +
      (source === "device" ? " · source locale uniquement." : source === "cloud" ? " · source cloud." : " · local" + (deviceCount ? " + cloud." : "."));
  }

  function engineRowsContent(rows) {
    const rated = (rows || []).filter((entry) => entry.played > 0);
    if (!rated.length) {
      return {
        html: '<div class="leaderboard-empty">Aucun résultat moteur lisible dans ce navigateur. La page récupère aussi les matchs PGN de l’historique local. Si le round-robin a été joué dans un autre navigateur, un autre profil ou une page ouverte en fichier local, son stockage est isolé et ne peut pas être lu depuis cette adresse. Lance ou rejoue le round-robin depuis l’Académie ouverte sur ce même site et ce même navigateur.</div>',
        summary: "Aucun résultat local détecté dans cette origine de site.",
        count: 0,
      };
    }
    const html = '<div class="leaderboard-table-wrap"><table class="leaderboard-table"><thead><tr><th scope="col">Rang</th><th scope="col">Moteur simulé</th><th scope="col">Elo estimé</th><th scope="col">Parties</th><th scope="col">V / N / D</th><th scope="col">Victoires totales</th><th scope="col">Défaites totales</th><th scope="col">Score</th><th scope="col">Ratio V/D</th></tr></thead><tbody>' + rated.map((entry, index) => {
      const rank = index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : String(index + 1);
      return '<tr><td>' + rank + '</td><th scope="row">' + escape(entry.name) + '</th><td>≈ ' + formatRating(entry.rating) + (entry.played < 10 ? ' · provisoire' : '') + '</td><td>' + entry.played + '</td><td>' + entry.wins + ' / ' + entry.draws + ' / ' + entry.losses + '</td><td>' + entry.wins + '</td><td>' + entry.losses + '</td><td>' + (entry.scorePercent === null ? '—' : entry.scorePercent + '%') + '</td><td>' + entry.winLossRatio + '</td></tr>';
    }).join("") + '</tbody></table></div><p class="leaderboard-note">Classement local calculé avec les résultats des tournois de moteurs sur cet appareil, toutes cadences confondues. Elo interne indicatif (départ 1500, K=24), pas un Elo humain/FIDE; les cadences mélangées réduisent la comparabilité. Le ratio V/D = victoires ÷ défaites; les nulles sont affichées séparément. Pour lancer des matchs : ouvre l’Académie et démarre un round-robin.</p>';
    return {
      html,
      summary: rated.reduce((sum, entry) => sum + entry.played, 0) / 2 + " match(s) simulé(s) terminés · résultats locaux à cet appareil.",
      count: rated.length,
    };
  }

  function renderEngineRows(rows) {
    heading.textContent = "🤖 Moteurs simulés · classement général";
    const content = engineRowsContent(rows);
    output.innerHTML = content.html;
    status.textContent = content.summary;
  }

  /* Repli hors ligne : le classement des moteurs locaux ne dépend d'aucun réseau. */
  function localFallbackHtml() {
    const tournament = window.SupaEngineTournament;
    if (!tournament || typeof tournament.getLocalStandings !== "function") return "";
    const content = engineRowsContent(tournament.getLocalStandings("all"));
    if (!content.count) return "";
    return '<section class="leaderboard-fallback" aria-labelledby="leaderboard-fallback-title"><h3 id="leaderboard-fallback-title">Moteurs locaux · repli hors ligne</h3>' + content.html + "</section>";
  }

  function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("le serveur n’a pas répondu en moins de " + (ms / 1000) + " s")), ms);
      Promise.resolve(promise).then(
        (value) => { clearTimeout(timer); resolve(value); },
        (error) => { clearTimeout(timer); reject(error); }
      );
    });
  }

  function renderError(type, message) {
    const fallback = localFallbackHtml();
    output.innerHTML = '<div class="leaderboard-empty leaderboard-error"><p><strong>Classement indisponible.</strong> ' + escape(message) + "</p>" +
      (fallback ? '<p class="leaderboard-note">Le classement des moteurs locaux reste consultable ci-dessous.</p>' : '<p class="leaderboard-note">Réessaie dans un instant : la connexion ou le service de comptes peut être momentanément indisponible.</p>') +
      "</div>" + fallback;
    status.textContent = "Erreur de chargement du classement.";
    showOfflineNote(fallback ? "Affichage hors ligne : seuls les résultats locaux des moteurs sont disponibles." : "Mode hors ligne : aucun classement local disponible.");
    setRetryVisible(true);
  }

  function load(type) {
    selected = type;
    const token = ++requestId;
    tabs.querySelectorAll("[data-type]").forEach((link) => {
      if (link.dataset.type === type) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
    heading.textContent = labelFor(type);
    if (playShortcut) {
      const clocks = { classic1m: 1, classic3m: 3, classic5m: 5, classic10m: 10, classicUnlimited: 0 };
      const puzzle = { puzzle: "Ouvrir les puzzles classés", puzzleSprint3m: "Ouvrir les défis · sprint 3 min", puzzleSprint5m: "Ouvrir les défis · sprint 5 min", puzzleSurvival: "Ouvrir les défis · survie", puzzleBattle: "Ouvrir les défis · bataille" };
      if (Object.prototype.hasOwnProperty.call(clocks, type)) {
        playShortcut.href = "index.html?clock=" + clocks[type];
        playShortcut.textContent = "▶ Jouer en " + (clocks[type] ? clocks[type] + " min" : "partie sans limite");
      } else {
        const challengeModes = { puzzleSprint3m: "sprint3", puzzleSprint5m: "sprint5", puzzleSurvival: "survival", puzzleBattle: "battle" };
        playShortcut.href = "https://jira44.github.io/supachess-web/TRAINING_TACTICS.html" +
          (challengeModes[type] ? "#challenge-mode-" + challengeModes[type] : type === "puzzle" ? "#puzzle-elo-ranking" : "");
        playShortcut.textContent = "▶ " + (puzzle[type] || (type === "simulatedEngines" ? "Ouvrir le tournoi des moteurs" : "Participer au format sélectionné"));
        if (type === "simulatedEngines") playShortcut.href = "book-lessons.html#engine-tournament";
      }
    }
    setRetryVisible(false);
    showOfflineNote("");

    if (type === "simulatedEngines") {
      const tournament = window.SupaEngineTournament;
      if (!tournament || typeof tournament.getLocalStandings !== "function") {
        output.innerHTML = '<div class="leaderboard-empty">Le classement local des moteurs n’est pas disponible sur cette page.</div>';
        status.textContent = "Classement moteur indisponible.";
        return;
      }
      renderEngineRows(tournament.getLocalStandings("all"));
      return;
    }

    const challengeMode = { puzzleSprint3m: "sprint3", puzzleSprint5m: "sprint5", puzzleSurvival: "survival", puzzleBattle: "battle" }[type];
    if (challengeMode) {
      const local = localApi();
      const localRows = local && typeof local.getLocalChallengeRanking === "function"
        ? local.getLocalChallengeRanking(challengeMode, 100)
        : [];
      const profiles = window.SupaProfiles;
      // Toujours afficher le local d’abord (offline-first) ; jamais de faux « Chargement… » si le local est déjà connu.
      renderPuzzleChallengeRows(type, challengeMode, localRows, { source: "device" });
      if (localRows.length) {
        status.textContent = localRows.length + " score(s) sur cet appareil · actualisation cloud en arrière-plan…";
      } else {
        status.textContent = "Aucun score local · recherche cloud optionnelle…";
      }
      if (!profiles || typeof profiles.getTopPuzzleChallengeRanking !== "function") {
        if (!localRows.length) showOfflineNote("Firebase non chargé : classement local uniquement.");
        return;
      }
      withTimeout(profiles.getTopPuzzleChallengeRanking(challengeMode, 100), REQUEST_TIMEOUT).then((rows) => {
        if (token !== requestId || selected !== type) return;
        const merged = local && typeof local.mergeChallengeRows === "function"
          ? local.mergeChallengeRows(rows || [], localRows, 100)
          : (rows && rows.length ? rows : localRows);
        showOfflineNote(localRows.length && !(rows && rows.length)
          ? "Cloud vide ou indisponible : classement local (sur cet appareil)."
          : "");
        setRetryVisible(false);
        renderPuzzleChallengeRows(type, challengeMode, merged, {
          source: (rows && rows.length && localRows.length) ? "mixed" : (rows && rows.length ? "cloud" : "device"),
        });
      }).catch((error) => {
        if (token !== requestId || selected !== type) return;
        const message = error && error.message ? error.message : "erreur inconnue";
        renderPuzzleChallengeRows(type, challengeMode, localRows, { source: "device" });
        showOfflineNote("Cloud indisponible (" + message + "). Classement local affiché.");
        setRetryVisible(true);
      });
      return;
    }

    const profiles = window.SupaProfiles;
    if (!profiles || typeof profiles.getTopRanking !== "function") {
      renderError(type, "le service de classement des comptes n’est pas disponible sur cette page.");
      return;
    }

    const local = localApi();
    const localRows = !local ? []
      : type === "puzzle" && typeof local.getLocalPuzzleRanking === "function"
        ? local.getLocalPuzzleRanking(100)
        : typeof local.getLocalClassicRanking === "function"
          ? local.getLocalClassicRanking(type, 100)
          : [];
    const cached = readCache(type);
    const cacheFresh = cached && Date.now() - cached.savedAt <= CACHE_MAX_AGE;
    if (localRows.length) {
      renderRows(type, localRows);
      status.textContent = localRows.length + " entrée(s) locale(s) · actualisation cloud en arrière-plan…";
    } else if (cacheFresh) {
      renderRows(type, cached.rows, { cached: true });
      status.textContent = "Cache local affiché · actualisation cloud en arrière-plan…";
    } else {
      // Pas de skeleton trompeur : état vide honnête tout de suite, cloud peut enrichir ensuite.
      renderRows(type, []);
      status.textContent = "Aucun score local · recherche cloud optionnelle…";
    }

    withTimeout(profiles.getTopRanking(type, 100), REQUEST_TIMEOUT).then((rows) => {
      if (token !== requestId || selected !== type) return;
      const merged = local && typeof local.mergeClassicRows === "function"
        ? local.mergeClassicRows(rows || [], localRows, type, 100)
        : (rows && rows.length ? rows : localRows);
      writeCache(type, merged);
      showOfflineNote(localRows.length && !(rows && rows.length)
        ? "Cloud vide ou indisponible : classement local (sur cet appareil)."
        : "");
      setRetryVisible(false);
      renderRows(type, merged);
    }).catch((error) => {
      if (token !== requestId || selected !== type) return;
      const message = error && error.message ? error.message : "erreur inconnue";
      if (localRows.length) {
        renderRows(type, localRows);
        showOfflineNote("Cloud indisponible (" + message + "). Classement local affiché.");
        setRetryVisible(true);
        return;
      }
      if (cacheFresh) {
        renderRows(type, cached.rows, { cached: true });
        status.textContent = "Classement affiché depuis le cache local (dernière synchronisation " + formatSavedAt(cached.savedAt) + ").";
        showOfflineNote("Actualisation impossible : " + message + " Le classement affiché vient du cache local.");
        setRetryVisible(true);
        return;
      }
      renderError(type, message);
    });
  }

  function setupTabs() {
    const existing = Array.from(tabs.querySelectorAll("[data-type]"));
    if (existing.length) {
      existing.forEach((button) => button.addEventListener("click", (event) => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        syncTypeInUrl(button.dataset.type, true);
        load(button.dataset.type);
      }));
      return;
    }
    categories.forEach(([type, label]) => {
      const button = document.createElement("a");
      button.href = "#" + type;
      button.className = "leaderboard-tab";
      button.dataset.type = type;
      button.textContent = label;
      button.addEventListener("click", () => {
        syncTypeInUrl(type);
        load(type);
      });
      tabs.appendChild(button);
    });
  }

  function bindLiveRefresh() {
    if (refreshBound) return;
    refreshBound = true;
    const bootAt = Date.now();
    let refreshTimer = 0;
    const reloadSelected = (force) => {
      // Ignore the first focus/pageshow burst right after cold-load (avoids status flicker).
      if (!force && Date.now() - bootAt < 600) return;
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(() => {
        refreshTimer = 0;
        load(selected);
      }, 80);
    };
    window.addEventListener("pageshow", (event) => {
      if (event && event.persisted) reloadSelected(true);
    });
    window.addEventListener("focus", () => reloadSelected(false));
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") reloadSelected(false);
    });
    window.addEventListener("storage", (event) => {
      if (!event) return;
      const key = String(event.key || "");
      if (
        key === CHALLENGE_RECORDS_KEY ||
        key === "puzzle_elo" ||
        key === "chessnova_progress" ||
        key === "supachess_games" ||
        key.indexOf(CACHE_PREFIX) === 0
      ) {
        reloadSelected(true);
      }
    });
    window.addEventListener("hashchange", () => {
      const next = resolveInitialType();
      if (next !== selected) load(next);
    });
  }

  setupTabs();
  bindLiveRefresh();
  if (retryButton) retryButton.addEventListener("click", () => load(selected));
  syncTypeInUrl(selected);
  load(selected);
})();
