/* Accès en lecture aux profils publics. Aucun mot de passe ni jeton n’est demandé. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.SupaExternalAccounts = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const STORAGE_KEY = "supachess.external-accounts.v1";
  const HANDOFF_KEY = "supachess.external-pgn.v1";
  const providers = ["lichess", "chesscom"];

  function username(provider, input) {
    if (!providers.includes(provider) || typeof input !== "string") return "";
    let value = input.trim().replace(/^@/, "");
    if (/^https?:\/\//i.test(value)) {
      try {
        const url = new URL(value);
        const host = url.hostname.toLowerCase();
        const allowed = provider === "lichess" ? ["lichess.org", "www.lichess.org"] : ["chess.com", "www.chess.com"];
        if (url.protocol !== "https:" || !allowed.includes(host) || url.username || url.password || url.port) return "";
        const parts = url.pathname.split("/").filter(Boolean);
        if (parts.length !== 2 || parts[0] !== (provider === "lichess" ? "@" : "member")) return "";
        value = decodeURIComponent(parts[1]);
      } catch (_) { return ""; }
    }
    return /^[a-zA-Z0-9_-]{2,32}$/.test(value) ? value : "";
  }

  function readLinks(storage) {
    try {
      const saved = JSON.parse(storage.getItem(STORAGE_KEY) || "{}");
      return Object.fromEntries(providers.map(p => [p, username(p, saved && saved[p])]));
    } catch (_) { return { lichess: "", chesscom: "" }; }
  }

  function createClient(fetcher, now = Date.now) {
    const cooldown = new Map();
    let busy = false;
    async function request(provider, path, accept) {
      if (busy) throw new Error("Une requête est déjà en cours.");
      if ((cooldown.get(provider) || 0) > now()) throw new Error("Trop de requêtes. Réessaie dans une minute.");
      busy = true;
      try {
        const origin = provider === "lichess" ? "https://lichess.org" : "https://api.chess.com";
        const response = await fetcher(origin + path, {
          credentials: "omit", redirect: "error", referrerPolicy: "no-referrer",
          ...(accept ? { headers: { Accept: accept } } : {})
        });
        if (response.status === 429) {
          cooldown.set(provider, now() + 60000);
          throw new Error("Trop de requêtes. Réessaie dans une minute.");
        }
        if (response.status === 404) throw new Error("Profil ou partie introuvable.");
        if (!response.ok) throw new Error("Le service a répondu avec une erreur (" + response.status + ").");
        return accept ? await response.text() : await response.json();
      } catch (error) {
        if (error instanceof TypeError) throw new Error("Connexion au service impossible. Vérifie le réseau et réessaie.");
        throw error;
      } finally { busy = false; }
    }
    function checked(provider, name) {
      const valid = username(provider, name);
      if (!valid) throw new Error("Pseudo invalide.");
      return encodeURIComponent(valid);
    }
    return {
      async profile(provider, name) {
        const encoded = checked(provider, name);
        const data = await request(provider, provider === "lichess" ? "/api/user/" + encoded : "/pub/player/" + encoded);
        const canonical = username(provider, data.username);
        if (!canonical || canonical.toLowerCase() !== username(provider, name).toLowerCase()) throw new Error("Profil public invalide.");
        return canonical;
      },
      async games(provider, name) {
        const encoded = checked(provider, name);
        if (provider === "lichess") {
          const text = await request(provider, "/api/games/user/" + encoded + "?max=10&moves=false", "application/x-ndjson");
          return text.trim().split("\n").filter(Boolean).flatMap(row => {
            try {
              const g = JSON.parse(row);
              if (!/^[a-zA-Z0-9]{8}$/.test(g.id) || g.variant !== "standard") return [];
              const player = side => g.players?.[side]?.user?.name || g.players?.[side]?.name || "Inconnu";
              return [{ id: g.id, white: player("white"), black: player("black"), date: g.createdAt }];
            } catch (_) { return []; }
          }).slice(0, 10);
        }
        const archives = await request(provider, "/pub/player/" + encoded + "/games/archives");
        const last = Array.isArray(archives.archives) && archives.archives.at(-1);
        if (!last) return [];
        let url;
        try { url = new URL(last); } catch (_) { throw new Error("Archive invalide."); }
        const match = url.pathname.match(/^\/pub\/player\/([^/]+)\/games\/(\d{4})\/(0[1-9]|1[0-2])$/);
        if (url.origin !== "https://api.chess.com" || !match || match[1].toLowerCase() !== name.toLowerCase()) throw new Error("Archive invalide.");
        const data = await request(provider, "/pub/player/" + encoded + "/games/" + match[2] + "/" + match[3]);
        return (Array.isArray(data.games) ? data.games : []).filter(g => g.rules === "chess" && typeof g.pgn === "string" && g.pgn.length <= 262144)
          .sort((a, b) => Number(b.end_time) - Number(a.end_time)).slice(0, 10)
          .map(g => ({ white: g.white?.username || "Inconnu", black: g.black?.username || "Inconnu", date: Number(g.end_time) * 1000, pgn: g.pgn }));
      },
      async pgn(provider, game) {
        if (!providers.includes(provider) || !game) throw new Error("Partie invalide.");
        if (provider === "chesscom") {
          if (typeof game.pgn !== "string" || game.pgn.length > 262144) throw new Error("PGN invalide.");
          return game.pgn;
        }
        if (!/^[a-zA-Z0-9]{8}$/.test(game.id)) throw new Error("Partie invalide.");
        const pgn = await request(provider, "/game/export/" + game.id + "?clocks=false&evals=false", "application/x-chess-pgn");
        if (!pgn.trim() || pgn.length > 262144) throw new Error("PGN invalide.");
        return pgn;
      }
    };
  }
  return { STORAGE_KEY, HANDOFF_KEY, providers, username, readLinks, createClient };
});
