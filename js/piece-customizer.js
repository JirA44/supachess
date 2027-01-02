/* Choix indépendant du dessin de chaque type de pièce, conservé sur cet appareil. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else { root.SupaPieceCustomization = api; api.mount(root); }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const KEY = "supachess.piece-customization.v1";
  const themes = [
    ["classic", "Classique"], ["tournament", "Tournoi"], ["club", "Club"], ["ivory", "Ivoire"],
    ["bold", "Renforcé"], ["outline", "Contour"], ["flat", "Épuré"], ["carved", "Sculpté"],
    ["site-white", "Site · Blanc"], ["site-sky", "Site · Bleu ciel"], ["site-night", "Site · Bleu nuit"]
  ];
  const pieces = [["p", "Pion"], ["n", "Cavalier"], ["b", "Fou"], ["r", "Tour"], ["q", "Dame"], ["k", "Roi"]];
  function normalize(value) {
    const result = {};
    for (const [piece] of pieces) if (themes.some(([id]) => id === value?.[piece])) result[piece] = value[piece];
    return result;
  }
  function mount(win) {
    const doc = win.document, root = doc.documentElement;
    let choices = {};
    try { choices = normalize(JSON.parse(win.localStorage.getItem(KEY) || "{}")); } catch (_) {}
    function apply() {
      for (const [piece] of pieces) {
        if (choices[piece]) root.setAttribute("data-custom-" + piece, choices[piece]);
        else root.removeAttribute("data-custom-" + piece);
      }
    }
    function save() {
      apply();
      try { win.localStorage.setItem(KEY, JSON.stringify(choices)); } catch (_) {}
      doc.dispatchEvent(new CustomEvent("supachess:piece-customization", { detail: { ...choices } }));
    }
    function themeFor(piece, base) { return choices[piece] || base; }
    api.themeFor = themeFor;
    apply();
    const container = doc.getElementById("piece-theme-options");
    if (!container) return;
    const details = doc.createElement("details");
    details.className = "piece-customizer";
    const summary = doc.createElement("summary");
    summary.textContent = "Personnaliser chaque pièce";
    details.append(summary);
    const description = doc.createElement("p");
    description.textContent = "Choisis un dessin pour chaque type de pièce. Les deux couleurs utilisent le même dessin.";
    details.append(description);
    const categories = doc.createElement("div");
    categories.className = "piece-catalog-categories";
    categories.setAttribute("role", "group");
    categories.setAttribute("aria-label", "Catégories de pièces");
    const grid = doc.createElement("div");
    grid.className = "piece-catalog-grid";
    const status = doc.createElement("p");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    let active = "p";
    const categoryButtons = [];
    function renderCatalog() {
      grid.replaceChildren();
      const base = root.dataset.pieceTheme || "classic";
      for (const button of categoryButtons) button.setAttribute("aria-pressed", String(button.dataset.piece === active));
      for (const [id, name] of [["", "Jeu actif"], ...themes]) {
        const theme = id || base;
        const button = doc.createElement("button");
        button.type = "button";
        button.className = "piece-catalog-item";
        button.setAttribute("aria-pressed", String((choices[active] || "") === id));
        const sample = doc.createElement("span");
        sample.className = "piece-customizer-sample";
        for (const side of ["w", "b"]) {
          const image = doc.createElement("img");
          image.src = "assets/pieces/" + (theme === "classic" ? "" : theme + "/") + side + active.toUpperCase() + ".svg?v=3";
          image.alt = "";
          sample.append(image);
        }
        const title = doc.createElement("span");
        title.textContent = name;
        button.append(sample, title);
        button.addEventListener("click", () => {
          if (id) choices[active] = id;
          else delete choices[active];
          save();
          renderCatalog();
          status.textContent = name + " sélectionné pour " + pieces.find(([key]) => key === active)[1].toLowerCase() + ".";
          grid.children[themes.findIndex(([key]) => key === id) + 1]?.focus();
        });
        grid.append(button);
      }
    }
    const plurals = { p: "Pions", n: "Cavaliers", b: "Fous", r: "Tours", q: "Dames", k: "Rois" };
    for (const [piece] of pieces) {
      const button = doc.createElement("button");
      button.type = "button";
      button.dataset.piece = piece;
      button.textContent = plurals[piece];
      button.addEventListener("click", () => { active = piece; status.textContent = ""; renderCatalog(); });
      categories.append(button);
      categoryButtons.push(button);
    }
    renderCatalog();
    const reset = doc.createElement("button");
    reset.type = "button";
    reset.className = "btn";
    reset.textContent = "Réinitialiser les pièces personnalisées";
    reset.addEventListener("click", () => {
      choices = {};
      save();
      renderCatalog();
      status.textContent = "Les pièces utilisent le jeu actif.";
    });
    details.append(categories, grid, status, reset);
    container.insertAdjacentElement("afterend", details);
    new win.MutationObserver(renderCatalog)
      .observe(root, { attributes: true, attributeFilter: ["data-piece-theme"] });
  }
  const api = { KEY, themes, pieces, normalize, mount, themeFor: (piece, base) => base };
  return api;
});
