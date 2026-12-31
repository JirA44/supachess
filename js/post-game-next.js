/* Session suivante après une partie : uniquement des données locales déjà enregistrées. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.SupaPostGameNext = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const HOST_ID = "supa-session-next";
  const GAMES_KEY = "supachess_games";

  function readGames(storage) {
    try {
      const parsed = JSON.parse((storage && storage.getItem(GAMES_KEY)) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function lastSavedGame(storage) {
    const games = readGames(storage);
    return games.length ? games[games.length - 1] : null;
  }

  function halfMoves(game) {
    const pgn = String(game && game.pgn || "");
    const body = pgn.replace(/^\s*\[[^\]]*\]\s*$/gm, "").replace(/\{[^}]*\}/g, "");
    return (body.match(/\b(?:O-O(?:-O)?|[KQRBN]?[a-h]?[1-8]?x?[a-h][1-8](?:=[QRBN])?)[!?+#]*/g) || []).length;
  }

  function sessionPlan(storage, overviewFn, recommendFn) {
    const report = typeof overviewFn === "function" ? overviewFn(storage) : null;
    const next = typeof recommendFn === "function" ? recommendFn(report) : null;
    const game = lastSavedGame(storage);
    const completed = Boolean(game && ["1-0", "0-1", "1/2-1/2"].includes(game.result) && !game.stopped);
    return {
      game: game,
      completed: completed,
      unfinished: Boolean(game && (!completed || game.result === "*" || game.stopped)),
      halfMoves: game ? halfMoves(game) : 0,
      next: next
    };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderHtml(plan, reason) {
    const next = plan.next || {};
    const evidence = next.evidence || "Les chiffres viennent uniquement des parties déjà notées sur cet appareil.";
    const resultLabel = plan.game
      ? (plan.game.abandoned ? "abandon" : plan.game.stopped ? "arrêtée" : (plan.game.result || "*"))
      : "";
    const lastLine = plan.game
      ? "Dernière partie enregistrée : <strong>" + escapeHtml(resultLabel) + "</strong> · " + plan.halfMoves + " demi-coup" + (plan.halfMoves > 1 ? "s" : "") + "."
      : "Aucune partie enregistrée sur cet appareil pour l’instant.";
    const title = reason === "game-over" ? "Et maintenant" : "Reprendre la séance";
    return '<section id="' + HOST_ID + '" class="supa-session-next" aria-labelledby="supa-session-next-title">' +
      '<style>' +
      ".supa-session-next{margin:10px 0 12px;padding:12px 14px;border:1px solid #38bdf8;border-radius:12px;background:#071433;color:#f5f7fb}" +
      ".supa-session-next h2{margin:0 0 6px;font-size:1.15rem;color:#f4c95d}" +
      ".supa-session-next p{margin:0 0 10px;font-size:1rem;line-height:1.45;color:#f5f7fb}" +
      ".supa-session-next .supa-session-actions{display:flex;flex-wrap:wrap;gap:8px}" +
      ".supa-session-next a,.supa-session-next button{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid #7dd3fc;background:#12286e;color:#f5f7fb;font:700 1rem/1.3 system-ui,sans-serif;text-decoration:none;cursor:pointer}" +
      ".supa-session-next a:hover,.supa-session-next button:hover,.supa-session-next a:focus-visible,.supa-session-next button:focus-visible{outline:2px solid #f4c95d;outline-offset:2px}" +
      ".supa-session-next .primary{background:#1d4ed8;border-color:#f4c95d;color:#fff}" +
      "</style>" +
      '<h2 id="supa-session-next-title">' + title + "</h2>" +
      "<p>" + lastLine + " " + escapeHtml(evidence) + "</p>" +
      '<div class="supa-session-actions">' +
      (next.href ? '<a class="primary" href="' + escapeHtml(next.href) + '">' + escapeHtml(next.label || "Ouvrir l’exercice") + " →</a>" : "") +
      (plan.game ? '<button type="button" data-session-act="review">Analyser la dernière partie</button>' : "") +
      (plan.game ? '<button type="button" data-session-act="correct">Corriger les erreurs</button>' : "") +
      '<button type="button" data-session-act="new">Nouvelle partie</button>' +
      "</div></section>";
  }

  function bind(host, plan) {
    if (!host) return;
    host.addEventListener("click", function (event) {
      const btn = event.target.closest("[data-session-act]");
      if (!btn || !host.contains(btn)) return;
      const act = btn.getAttribute("data-session-act");
      const game = plan && plan.game;
      if (act === "new") {
        const start = document.getElementById("btn-new");
        if (start) start.click();
        return;
      }
      if (!game) return;
      const pgn = typeof gamesPgnWithLevel === "function" ? gamesPgnWithLevel(game) : game.pgn;
      if (act === "review" && typeof reviewStart === "function") {
        reviewStart(pgn, {
          SupaChessSourceGameId: String(game.id || ""),
          SupaChessUserColor: game.userColor || ""
        });
      } else if (act === "correct" && typeof reviewCorrectPgn === "function") {
        reviewCorrectPgn(pgn);
      }
    });
  }

  function mount(reason) {
    if (typeof document === "undefined") return null;
    const stats = typeof window !== "undefined" ? window.SupaProfileDomainStats : null;
    const plan = sessionPlan(
      typeof localStorage !== "undefined" ? localStorage : null,
      stats && stats.overview,
      stats && stats.recommendNext
    );
    if (!plan.game && reason !== "game-over") return null;
    let host = document.getElementById(HOST_ID);
    const html = renderHtml(plan, reason || "resume");
    if (host) {
      host.outerHTML = html;
      host = document.getElementById(HOST_ID);
    } else {
      const status = document.getElementById("status-line");
      if (!status || !status.parentNode) return null;
      status.insertAdjacentHTML("afterend", html);
      host = document.getElementById(HOST_ID);
    }
    bind(host, plan);
    return host;
  }

  if (typeof window !== "undefined") {
    window.addEventListener("supachess:game-over", function () {
      setTimeout(function () { mount("game-over"); }, 60);
    });
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { mount("resume"); });
    } else {
      mount("resume");
    }
  }

  return {
    lastSavedGame: lastSavedGame,
    sessionPlan: sessionPlan,
    renderHtml: renderHtml,
    mount: mount
  };
});
