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
    ["site-white", "Site · Blanc"], ["site-sky", "Site · Bleu ciel"], ["site-night", "Site · Bleu nuit"],
    ["site-gothic", "Gothique"], ["site-deco", "Art déco"]
  ];
  const pieces = [["p", "Pion"], ["n", "Cavalier"], ["b", "Fou"], ["r", "Tour"], ["q", "Dame"], ["k", "Roi"]];
  function normalize(value) {
    const result = {};
    const known = id => themes.some(([theme]) => theme === id);
    for (const [piece] of pieces) for (const side of ["w", "b"]) {
      const id = value?.[side + piece] ?? value?.[piece];
      if (known(id)) result[side + piece] = id;
    }
    return result;
  }
  function mount(win) {
    const doc = win.document, root = doc.documentElement;
    let choices = {};
    let refreshCatalog = () => {};
    try { choices = normalize(JSON.parse(win.localStorage.getItem(KEY) || "{}")); } catch (_) {}
    function apply() {
      for (const [piece] of pieces) {
        root.removeAttribute("data-custom-" + piece);
        for (const side of ["w", "b"]) {
          const key = side + piece;
          if (choices[key]) root.setAttribute("data-custom-" + key, choices[key]);
          else root.removeAttribute("data-custom-" + key);
        }
      }
    }
    function save() {
      apply();
      try { win.localStorage.setItem(KEY, JSON.stringify(choices)); } catch (_) {}
      doc.dispatchEvent(new CustomEvent("supachess:piece-customization", { detail: { ...choices } }));
    }
    function themeFor(piece, base, side) { return choices[side + piece] || base; }
    api.themeFor = themeFor;
    api.snapshot = () => {
      const base = themes.some(([id]) => id === root.dataset.pieceTheme) ? root.dataset.pieceTheme : "classic";
      const result = {};
      for (const [piece] of pieces) for (const side of ["w", "b"]) result[side + piece] = themeFor(piece, base, side);
      return result;
    };
    api.replace = value => {
      choices = normalize(value);
      save();
      refreshCatalog();
    };
    apply();
    win.addEventListener("storage", event => {
      if (event.key !== KEY && event.key !== null) return;
      try { choices = normalize(JSON.parse(event.newValue || "{}")); } catch (_) { choices = {}; }
      apply();
      refreshCatalog();
    });
    const container = doc.getElementById("piece-theme-options");
    if (!container) return;
    const details = doc.createElement("details");
    details.className = "piece-customizer";
    const summary = doc.createElement("summary");
    summary.textContent = "Personnaliser chaque pièce";
    details.append(summary);
    const description = doc.createElement("p");
    description.textContent = "Choisis une catégorie, puis un dessin pour les blancs, les noirs ou les deux couleurs.";
    details.append(description);
    const modes = doc.createElement("div");
    modes.className = "piece-catalog-categories";
    modes.setAttribute("role", "group");
    modes.setAttribute("aria-label", "Couleur des pièces à modifier");
    const preview = doc.createElement("div");
    preview.className = "piece-catalog-preview";
    preview.setAttribute("aria-label", "Aperçu des pièces choisies");
    const modeButtons = [];
    let mode = "both";
    function renderPreview() {
      preview.replaceChildren();
      const base = root.dataset.pieceTheme || "classic";
      for (const [side, label] of [["w", "Blancs"], ["b", "Noirs"]]) {
        const row = doc.createElement("div");
        const title = doc.createElement("span");
        title.textContent = label;
        const samples = doc.createElement("div");
        for (const [piece, name] of pieces) {
          const theme = themeFor(piece, base, side);
          const image = doc.createElement("img");
          image.src = "assets/pieces/" + (theme === "classic" ? "" : theme + "/") + side + piece.toUpperCase() + ".svg?v=3";
          image.alt = name + " " + (side === "w" ? (piece === "q" ? "blanche" : "blanc") : (piece === "q" ? "noire" : "noir"));
          samples.append(image);
        }
        row.append(title, samples);
        preview.append(row);
      }
    }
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
      renderPreview();
      for (const button of modeButtons) button.setAttribute("aria-pressed", String(button.dataset.mode === mode));
      for (const button of categoryButtons) button.setAttribute("aria-pressed", String(button.dataset.piece === active));
      for (const [id, name] of [["", "Jeu actif"], ...themes]) {
        const theme = id || base;
        const button = doc.createElement("button");
        button.type = "button";
        button.className = "piece-catalog-item";
        const sides = mode === "both" ? ["w", "b"] : [mode];
        button.setAttribute("aria-pressed", String(sides.every(side => (choices[side + active] || "") === id)));
        const sample = doc.createElement("span");
        sample.className = "piece-customizer-sample";
        for (const side of sides) {
          const image = doc.createElement("img");
          image.src = "assets/pieces/" + (theme === "classic" ? "" : theme + "/") + side + active.toUpperCase() + ".svg?v=3";
          image.alt = "";
          sample.append(image);
        }
        const title = doc.createElement("span");
        title.textContent = name;
        button.append(sample, title);
        button.addEventListener("click", () => {
          for (const side of sides) {
            if (id) choices[side + active] = id;
            else delete choices[side + active];
          }
          save();
          renderCatalog();
          status.textContent = "Dessin « " + name + " » choisi pour la catégorie « " + plurals[active] + " ».";
          grid.children[themes.findIndex(([key]) => key === id) + 1]?.focus();
        });
        grid.append(button);
      }
    }
    const plurals = { p: "Pions", n: "Cavaliers", b: "Fous", r: "Tours", q: "Dames", k: "Rois" };
    for (const [id, label] of [["both", "Les deux"], ["w", "Blancs"], ["b", "Noirs"]]) {
      const button = doc.createElement("button");
      button.type = "button";
      button.dataset.mode = id;
      button.textContent = label;
      button.addEventListener("click", () => { mode = id; status.textContent = ""; renderCatalog(); });
      modes.append(button);
      modeButtons.push(button);
    }
    for (const [piece] of pieces) {
      const button = doc.createElement("button");
      button.type = "button";
      button.dataset.piece = piece;
      button.textContent = plurals[piece];
      button.addEventListener("click", () => { active = piece; status.textContent = ""; renderCatalog(); });
      categories.append(button);
      categoryButtons.push(button);
    }
    refreshCatalog = renderCatalog;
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
    details.append(modes, preview, categories, grid, status, reset);
    container.insertAdjacentElement("beforebegin", details);
    new win.MutationObserver(renderCatalog)
      .observe(root, { attributes: true, attributeFilter: ["data-piece-theme"] });
  }
  const api = { KEY, themes, pieces, normalize, mount, themeFor: (piece, base) => base };
  return api;
});
