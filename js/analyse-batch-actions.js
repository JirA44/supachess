/* analyse-batch-actions.js — boutons Analyse : dernière partie + file des non analysées. */
"use strict";
(() => {
  const COMPLETED = new Set(["1-0", "0-1", "1/2-1/2"]);
  let batchToken = 0;
  let batchActive = false;

  function $(id) {
    return document.getElementById(id);
  }

  function setStatus(message) {
    const status = $("analyse-batch-status") || $("review-history-status") || $("review-progress");
    if (status) status.textContent = message || "";
  }

  function setBusy(busy) {
    batchActive = Boolean(busy);
    const last = $("btn-analyse-last-game");
    const all = $("btn-analyse-unanalyzed");
    const cancel = $("btn-analyse-batch-cancel");
    if (last) last.disabled = batchActive;
    if (all) all.disabled = batchActive;
    if (cancel) cancel.hidden = !batchActive;
  }

  function normalizePgn(pgn) {
    return String(pgn || "").replace(/\r\n?/g, "\n").trim();
  }

  function activateAnalysisTab() {
    if (window.SupachessProShell && typeof window.SupachessProShell.activateTab === "function") {
      window.SupachessProShell.activateTab("analysis");
    }
  }

  function loadGames() {
    if (typeof gamesLoad === "function") return gamesLoad();
    try {
      const items = JSON.parse(localStorage.getItem("supachess_games") || "[]");
      return Array.isArray(items) ? items : [];
    } catch (_) {
      return [];
    }
  }

  function loadReviewed() {
    if (typeof reviewHistoryLoad === "function") return reviewHistoryLoad();
    try {
      const items = JSON.parse(localStorage.getItem("supachess_reviewed_pgns") || "[]");
      return Array.isArray(items) ? items : [];
    } catch (_) {
      return [];
    }
  }

  function isCompletedGame(game) {
    if (typeof gamesIsCompleted === "function") return gamesIsCompleted(game);
    return Boolean(game && !game.stopped && COMPLETED.has(String(game.result || "")) && normalizePgn(game.pgn));
  }

  function isAnalyzedGame(game, reviewed) {
    if (!game) return false;
    const id = String(game.id || "");
    const pgn = normalizePgn(game.pgn);
    return (Array.isArray(reviewed) ? reviewed : []).some((item) => {
      if (!item || !item.analysis || item.analysis.version !== 1) return false;
      if (id && item.sourceGameId && String(item.sourceGameId) === id) return true;
      return pgn && normalizePgn(item.pgn) === pgn;
    });
  }

  function completedGamesNewestFirst() {
    return loadGames()
      .filter((game) => isCompletedGame(game) && normalizePgn(game.pgn))
      .slice()
      .sort((a, b) => {
        const tb = Date.parse(b && b.date) || 0;
        const ta = Date.parse(a && a.date) || 0;
        if (tb !== ta) return tb - ta;
        return String(b && b.id || "").localeCompare(String(a && a.id || ""));
      });
  }

  function unanalyzedGames() {
    const reviewed = loadReviewed();
    return completedGamesNewestFirst().filter((game) => !isAnalyzedGame(game, reviewed));
  }

  function headersForGame(game) {
    return {
      SupaChessSourceGameId: String(game && game.id || ""),
      SupaChessAccountUid: String(game && game.accountUid || ""),
      SupaChessUserColor: game && game.userColor || "",
      SupaChessTrainingAidsUsed: typeof (game && game.trainingAidsUsed) === "boolean"
        ? String(game.trainingAidsUsed) : "",
      SupaChessUnassistedMode: game && game.unassistedMode ? "true" : "false",
    };
  }

  function batchItemForGame(game) {
    return {
      pgn: normalizePgn(game.pgn),
      headers: headersForGame(game),
    };
  }

  function yieldToBrowser() {
    return new Promise((resolve) => {
      window.setTimeout(resolve, 40);
    });
  }

  function cancelRunningAnalysis() {
    batchToken += 1;
    if (typeof reviewCancelAnalysis === "function") reviewCancelAnalysis();
    else if (typeof reviewState === "object" && reviewState) {
      reviewState.analysisGeneration = (Number(reviewState.analysisGeneration) || 0) + 1;
      reviewState.running = false;
    }
  }

  async function analyseLastPlayedGame() {
    activateAnalysisTab();
    if (batchActive || (typeof reviewState === "object" && reviewState && reviewState.running)) {
      setStatus("Une analyse est déjà en cours. Annule-la ou attends la fin.");
      return;
    }
    const games = completedGamesNewestFirst();
    if (!games.length) {
      setStatus("Aucune partie terminée sur cet appareil. Joue une partie, puis reviens ici.");
      return;
    }
    const game = games[0];
    const when = game.date ? new Date(game.date).toLocaleString("fr-FR") : "date inconnue";
    setStatus("Dernière partie · " + when + " · analyse Stockfish en cours…");
    setBusy(true);
    const token = ++batchToken;
    try {
      const input = $("pgn-input");
      if (input) input.value = normalizePgn(game.pgn);
      if (typeof reviewState === "object" && reviewState) {
        reviewState.currentHeaders = headersForGame(game);
      }
      if (typeof window.deactivateLevelDiagnosticForReview === "function") {
        window.deactivateLevelDiagnosticForReview("analyse dernière partie");
      }
      if (typeof reviewRun !== "function") {
        setStatus("Analyse indisponible : le module de revue n’est pas chargé.");
        return;
      }
      const ok = await reviewRun({ headers: headersForGame(game) });
      if (token !== batchToken) {
        setStatus("Analyse de la dernière partie annulée.");
        return;
      }
      setStatus(ok
        ? "Dernière partie analysée et enregistrée dans « PGN analysés »."
        : "Analyse de la dernière partie interrompue ou incomplète.");
      if (typeof gamesRenderPanel === "function") gamesRenderPanel();
      if (typeof reviewHistoryRender === "function") reviewHistoryRender();
    } catch (error) {
      if (token === batchToken) {
        setStatus("Erreur d’analyse : " + String(error && error.message || error).slice(0, 180));
      }
    } finally {
      if (token === batchToken) setBusy(false);
    }
  }

  async function analyseAllUnanalyzed() {
    activateAnalysisTab();
    if (batchActive || (typeof reviewState === "object" && reviewState && reviewState.running)) {
      setStatus("Une analyse est déjà en cours. Annule-la ou attends la fin.");
      return;
    }
    const pending = unanalyzedGames();
    if (!completedGamesNewestFirst().length) {
      setStatus("Aucune partie terminée sur cet appareil. Joue une partie, puis reviens ici.");
      return;
    }
    if (!pending.length) {
      setStatus("Toutes tes parties terminées sont déjà analysées sur cet appareil.");
      return;
    }
    if (typeof reviewRunBatch !== "function" && typeof reviewRun !== "function") {
      setStatus("Analyse indisponible : le module de revue n’est pas chargé.");
      return;
    }
    setBusy(true);
    const token = ++batchToken;
    const total = pending.length;
    let completed = 0;
    setStatus("File d’analyse · 0/" + total + " · préparation Stockfish local…");
    try {
      for (let index = 0; index < pending.length; index += 1) {
        if (token !== batchToken) break;
        const game = pending[index];
        const item = batchItemForGame(game);
        setStatus("File d’analyse · " + (index + 1) + "/" + total +
          " · partie " + (game.gameNumber || game.id || (index + 1)));
        const input = $("pgn-input");
        if (input) input.value = item.pgn;
        if (typeof reviewState === "object" && reviewState) {
          reviewState.currentHeaders = { ...(item.headers || {}) };
        }
        let ok = false;
        if (typeof reviewRunBatch === "function") {
          const results = await reviewRunBatch([item]);
          ok = Boolean(results && results[0] && results[0].completed);
        } else {
          ok = await reviewRun({ batch: true, headers: item.headers || {} });
        }
        if (token !== batchToken) break;
        if (!ok) {
          setStatus("Analyse interrompue à la partie " + (index + 1) + "/" + total +
            ". " + completed + " partie(s) déjà enregistrée(s).");
          break;
        }
        completed += 1;
        setStatus("File d’analyse · " + completed + "/" + total + " terminée(s).");
        await yieldToBrowser();
      }
      if (token === batchToken) {
        if (completed === total) {
          setStatus("Terminé · " + completed + "/" + total + " partie(s) non analysée(s) traitée(s).");
        } else if (completed > 0 && completed < total) {
          setStatus("Partiel · " + completed + "/" + total + " partie(s) analysée(s). Relance pour continuer.");
        }
        if (typeof gamesRenderPanel === "function") gamesRenderPanel();
        if (typeof reviewHistoryRender === "function") reviewHistoryRender();
      }
    } catch (error) {
      if (token === batchToken) {
        setStatus("Analyse batch interrompue : " + String(error && error.message || error).slice(0, 180));
      }
    } finally {
      if (token === batchToken) setBusy(false);
    }
  }

  function onCancelClick() {
    cancelRunningAnalysis();
    setBusy(false);
    setStatus("Analyse annulée. Les parties déjà terminées restent enregistrées.");
  }

  function refreshIdleHint() {
    if (batchActive) return;
    const pending = unanalyzedGames().length;
    const completed = completedGamesNewestFirst().length;
    if (!completed) {
      setStatus("Aucune partie terminée à analyser pour l’instant.");
    } else if (!pending) {
      setStatus(completed + " partie(s) terminée(s) · tout est déjà analysé sur cet appareil.");
    } else {
      setStatus(pending + " partie(s) terminée(s) sans analyse enregistrée.");
    }
  }

  function bind() {
    $("btn-analyse-last-game")?.addEventListener("click", () => {
      analyseLastPlayedGame().catch(console.error);
    });
    $("btn-analyse-unanalyzed")?.addEventListener("click", () => {
      analyseAllUnanalyzed().catch(console.error);
    });
    $("btn-analyse-batch-cancel")?.addEventListener("click", onCancelClick);
    document.getElementById("sc-tab-analysis-btn")?.addEventListener("click", () => {
      window.setTimeout(refreshIdleHint, 0);
    });
    refreshIdleHint();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bind, { once: true });
  } else {
    bind();
  }

  window.SupaChessAnalyseBatch = {
    analyseLastPlayedGame,
    analyseAllUnanalyzed,
    unanalyzedGames,
    completedGamesNewestFirst,
    cancel: onCancelClick,
  };
})();
