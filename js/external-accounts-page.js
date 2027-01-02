(() => {
  "use strict";
  const api = window.SupaExternalAccounts;
  const client = api.createClient(window.fetch.bind(window));
  const cards = document.getElementById("account-cards");
  const status = document.getElementById("account-status");
  const gamesPanel = document.getElementById("account-games");
  const gamesList = document.getElementById("account-games-list");
  const labels = { lichess: "Lichess", chesscom: "Chess.com" };
  let links;
  try { links = api.readLinks(window.localStorage); } catch (_) { links = { lichess: "", chesscom: "" }; }
  let busy = false;
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(label, action) {
    const node = element("button", label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }
  function message(text) { status.textContent = text; }
  function setBusy(value) {
    busy = value;
    document.querySelectorAll("button, #account-cards input").forEach(node => { node.disabled = value; });
  }
  async function run(action) {
    if (busy) return;
    setBusy(true);
    try { await action(); } catch (error) { message(error.message || "Une erreur est survenue."); }
    finally { setBusy(false); }
  }
  function save(next) {
    try { window.localStorage.setItem(api.STORAGE_KEY, JSON.stringify(next)); }
    catch (_) { throw new Error("Impossible de conserver les comptes dans ce navigateur."); }
    links = next;
  }
  function clearGames() { gamesPanel.hidden = true; gamesList.replaceChildren(); }
  function render() {
    cards.replaceChildren();
    for (const provider of api.providers) {
      const card = element("section", "", "card");
      card.append(element("h2", labels[provider]));
      const form = element("form");
      const label = element("label", "Pseudo ou adresse du profil");
      const input = element("input");
      input.id = "account-" + provider;
      input.autocomplete = "off";
      input.maxLength = 200;
      input.value = links[provider];
      label.htmlFor = input.id;
      const submit = element("button", links[provider] ? "Mettre à jour" : "Associer et vérifier");
      submit.type = "submit";
      const actions = element("div", "", "actions");
      actions.append(submit);
      form.append(label, input, actions);
      form.addEventListener("submit", event => {
        event.preventDefault();
        const name = api.username(provider, input.value);
        if (!name) { message("Saisis un pseudo ou une adresse de profil " + labels[provider] + " valide."); return; }
        run(async () => {
          const canonical = await client.profile(provider, name);
          save({ ...links, [provider]: canonical });
          clearGames(); render();
          message(labels[provider] + " associé · " + canonical);
        });
      });
      card.append(form);
      if (links[provider]) {
        card.append(element("p", "Associé · " + links[provider], "linked"));
        const extra = element("div", "", "actions");
        extra.append(button("Voir les parties", () => run(async () => {
          clearGames();
          message("Chargement des parties " + labels[provider] + "…");
          const games = await client.games(provider, links[provider]);
          document.getElementById("account-games-title").textContent = "Parties récentes · " + labels[provider];
          for (const game of games) {
            const row = element("div", "", "game");
            const date = Number.isFinite(game.date) && game.date > 0 ? new Date(game.date).toLocaleDateString("fr-FR") : "";
            row.append(element("span", game.white + " – " + game.black + (date ? " · " + date : "")));
            row.append(button("Ouvrir en analyse", () => run(async () => {
              const pgn = await client.pgn(provider, game);
              try { window.sessionStorage.setItem(api.HANDOFF_KEY, pgn); }
              catch (_) { throw new Error("Le navigateur ne permet pas de transmettre le PGN à l’analyse."); }
              window.location.href = "index.html?external-pgn=1";
            })));
            gamesList.append(row);
          }
          gamesPanel.hidden = false;
          message(games.length ? games.length + " partie(s) disponible(s)." : "Aucune partie classique publique disponible.");
        })));
        extra.append(button("Dissocier", () => {
          if (busy) return;
          try { save({ ...links, [provider]: "" }); clearGames(); render(); message(labels[provider] + " dissocié."); }
          catch (error) { message(error.message); }
        }));
        card.append(extra);
      }
      cards.append(card);
    }
  }
  render();
})();
