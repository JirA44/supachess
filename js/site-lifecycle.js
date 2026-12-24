/* Pied de page : date de création, nombre de MAJ, moyenne entre MAJ.
 * Données : js/site-lifecycle.json généré depuis l'historique GitHub main.
 * Aucune date n'est inventée côté navigateur.
 */
(function () {
  "use strict";

  var script = document.currentScript;
  var jsonUrl = script && script.src
    ? new URL("site-lifecycle.json", script.src).href
    : "js/site-lifecycle.json";

  function french() {
    return (document.documentElement.lang || "fr").toLowerCase().indexOf("en") !== 0;
  }

  function ensureStyle() {
    if (document.getElementById("site-lifecycle-style")) return;
    var style = document.createElement("style");
    style.id = "site-lifecycle-style";
    style.textContent = [
      ".site-lifecycle{display:flex!important;flex-wrap:wrap;justify-content:center;gap:8px 18px;",
      "width:100%;margin:10px auto 4px;padding:10px 12px;border:1px solid #38bdf8!important;",
      "border-radius:12px;background:#071338!important;color:#e0f2fe!important;font:600 13px/1.45 system-ui,sans-serif;",
      "text-align:center;opacity:1!important}",
      ".site-lifecycle strong{color:#67e8f9!important;font-weight:800}",
      ".site-lifecycle .site-lifecycle-method{flex:1 1 100%;color:#bae6fd!important;font-weight:500;font-size:12px}"
    ].join("");
    document.head.appendChild(style);
  }

  function formatDate(iso) {
    var date = new Date(iso);
    if (isNaN(date.getTime())) return french() ? "date inconnue" : "unknown date";
    return date.toLocaleDateString(french() ? "fr-FR" : "en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/Paris"
    });
  }

  function formatAverage(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return french() ? "inconnu" : "unknown";
    var hours = ms / 3600000;
    if (hours < 48) {
      return hours.toLocaleString(french() ? "fr-FR" : "en-GB", {
        maximumFractionDigits: 1,
        minimumFractionDigits: 1
      }) + " h";
    }
    var days = hours / 24;
    return days.toLocaleString(french() ? "fr-FR" : "en-GB", {
      maximumFractionDigits: 1,
      minimumFractionDigits: 1
    }) + (french() ? " j" : " d");
  }

  function unknownBlock(reason) {
    var box = document.createElement("div");
    box.className = "site-lifecycle";
    box.setAttribute("role", "note");
    box.textContent = french()
      ? "Historique du site : données indisponibles (" + reason + ")."
      : "Site history: data unavailable (" + reason + ").";
    return box;
  }

  function render(data) {
    var box = document.createElement("div");
    box.className = "site-lifecycle";
    box.setAttribute("aria-label", french() ? "Historique du site" : "Site history");
    if (!data || !data.createdAt || !data.updateCount) {
      return unknownBlock(french() ? "fichier incomplet" : "incomplete file");
    }
    var created = document.createElement("span");
    created.innerHTML = (french() ? "Créé le " : "Created ") + "<strong>" + formatDate(data.createdAt) + "</strong>";
    var updates = document.createElement("span");
    updates.innerHTML = (french() ? "Mises à jour : " : "Updates: ") + "<strong>" +
      Number(data.updateCount).toLocaleString(french() ? "fr-FR" : "en-GB") + "</strong>";
    var avg = document.createElement("span");
    avg.innerHTML = (french() ? "Moyenne entre MAJ : " : "Average time between updates: ") +
      "<strong>" + formatAverage(data.averageIntervalMs) + "</strong>";
    var method = document.createElement("span");
    method.className = "site-lifecycle-method";
    method.textContent = french()
      ? "Méthode : durée premier→dernier commit ÷ (MAJ − 1). Compteur = commits git sur main."
      : "Method: span from first to last commit ÷ (updates − 1). Count = git commits on main.";
    box.appendChild(created);
    box.appendChild(updates);
    box.appendChild(avg);
    box.appendChild(method);
    box.title = (data.createdSource || "") + " · " + (data.updateSource || "");
    return box;
  }

  function mount(node) {
    if (document.querySelector(".site-lifecycle")) return;
    var nodes = Array.prototype.slice.call(document.querySelectorAll("footer, .site-footer, .site-version-footer, .champion-footer"))
      .filter(function (el) { return !el.closest("dialog, .supachess-preferences, [role='dialog']"); });
    var footer = nodes.length ? nodes[nodes.length - 1] : null;
    if (footer) footer.appendChild(node);
    else document.body.appendChild(node);
  }

  function start() {
    ensureStyle();
    fetch(jsonUrl, { cache: "no-store" })
      .then(function (response) {
        if (!response.ok) throw new Error("HTTP " + response.status);
        return response.json();
      })
      .then(function (data) { mount(render(data)); })
      .catch(function () { mount(unknownBlock(french() ? "JSON absent" : "missing JSON")); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
