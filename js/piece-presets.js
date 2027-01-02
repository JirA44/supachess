/* Compositions de pièces enregistrées dans le navigateur. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./piece-customizer.js"));
  else {
    const api = factory(root.SupaPieceCustomization);
    root.SupaPiecePresets = api;
    api.mount(root);
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (piecesApi) {
  "use strict";
  const KEY = "supachess.piece-presets.v1";
  const LIMIT = 12;
  const keys = piecesApi.pieces.flatMap(([piece]) => ["w" + piece, "b" + piece]);
  function cleanName(value) {
    if (typeof value !== "string" || /[\u0000-\u001f\u007f]/.test(value)) return "";
    const name = value.trim().replace(/\s+/g, " ");
    return name.length > 0 && name.length <= 40 ? name : "";
  }
  function validate(value) {
    if (!value || value.version !== 1 || !value.pieces || typeof value.pieces !== "object") return null;
    const name = cleanName(value.name);
    const normalized = piecesApi.normalize(value.pieces);
    if (!name || keys.some(key => typeof value.pieces[key] !== "string" || normalized[key] !== value.pieces[key])) return null;
    const pieces = {};
    for (const key of keys) pieces[key] = normalized[key];
    return { version: 1, name, pieces };
  }
  function parseCode(code) {
    if (typeof code !== "string" || code.length > 4096) return null;
    try { return validate(JSON.parse(code)); } catch (_) { return null; }
  }
  function readList(value) {
    if (!Array.isArray(value)) return [];
    const result = [], names = new Set();
    for (const item of value) {
      const preset = validate(item);
      if (!preset || names.has(preset.name.toLocaleLowerCase("fr"))) continue;
      names.add(preset.name.toLocaleLowerCase("fr"));
      result.push(preset);
      if (result.length === LIMIT) break;
    }
    return result;
  }
  function mount(win) {
    const doc = win.document, catalog = doc.querySelector(".piece-customizer");
    const custom = win.SupaPieceCustomization;
    if (!catalog || !custom?.snapshot || !custom?.replace) return;
    let list = [];
    try { list = readList(JSON.parse(win.localStorage.getItem(KEY) || "[]")); } catch (_) {}
    const panel = doc.createElement("details");
    panel.className = "piece-presets";
    panel.innerHTML = `
      <summary>Compositions enregistrées</summary>
      <p>Enregistre les 12 choix actuels sur cet appareil ou transfère une composition avec son code.</p>
      <label>Nom de la composition <input data-preset-name maxlength="40" autocomplete="off"></label>
      <button type="button" class="btn" data-preset-save>Enregistrer une nouvelle composition</button>
      <label>Composition enregistrée <select data-preset-list></select></label>
      <div data-preset-preview hidden>
        <p>Aperçu de la composition sélectionnée</p>
        <div class="piece-catalog-preview"></div>
      </div>
      <div class="piece-presets-actions">
        <button type="button" class="btn" data-preset-load>Charger</button>
        <button type="button" class="btn" data-preset-update>Remplacer par les choix actuels</button>
        <button type="button" class="btn" data-preset-delete>Supprimer</button>
      </div>
      <details>
        <summary>Transférer une composition</summary>
        <label>Code de composition <textarea data-preset-code rows="5" spellcheck="false"></textarea></label>
        <div class="piece-presets-actions">
          <button type="button" class="btn" data-preset-export>Préparer le code sélectionné</button>
          <button type="button" class="btn" data-preset-import>Importer comme nouvelle composition</button>
        </div>
      </details>
      <p data-preset-status role="status" aria-live="polite"></p>`;
    catalog.querySelector(".piece-catalog-categories").before(panel);
    const find = key => panel.querySelector("[data-preset-" + key + "]");
    const name = find("name"), select = find("list"), code = find("code"), status = find("status");
    const selected = () => list.find(item => item.name === select.value);
    function render(preferred) {
      select.replaceChildren(new win.Option("Choisir une composition", ""));
      for (const item of list) select.add(new win.Option(item.name, item.name));
      select.value = list.some(item => item.name === preferred) ? preferred : "";
      for (const key of ["load", "update", "delete", "export"]) find(key).disabled = !selected();
      const item = selected(), preview = find("preview"), rows = preview.querySelector(".piece-catalog-preview");
      preview.hidden = !item;
      rows.replaceChildren();
      if (item) for (const [side, label] of [["w", "Blancs"], ["b", "Noirs"]]) {
        const row = doc.createElement("div"), title = doc.createElement("span"), samples = doc.createElement("div");
        title.textContent = label;
        for (const [piece, title] of piecesApi.pieces) {
          const theme = item.pieces[side + piece], image = doc.createElement("img");
          image.src = "assets/pieces/" + (theme === "classic" ? "" : theme + "/") + side + piece.toUpperCase() + ".svg?v=3";
          image.alt = title;
          samples.append(image);
        }
        row.append(title, samples);
        rows.append(row);
      }
    }
    function persist(next, preferred, message) {
      try { win.localStorage.setItem(KEY, JSON.stringify(next)); }
      catch (_) { status.textContent = "Impossible d’enregistrer sur cet appareil."; return false; }
      list = next;
      render(preferred);
      status.textContent = message;
      return true;
    }
    function add(item) {
      if (!item) { status.textContent = "Nom ou code invalide."; return; }
      if (list.length >= LIMIT) { status.textContent = "La limite de 12 compositions est atteinte."; return; }
      if (list.some(entry => entry.name.toLocaleLowerCase("fr") === item.name.toLocaleLowerCase("fr"))) {
        status.textContent = "Ce nom existe déjà. Choisis un autre nom ou remplace la composition sélectionnée."; return;
      }
      if (persist([...list, item], item.name, "Composition enregistrée.")) name.value = "";
    }
    find("save").addEventListener("click", () => add(validate({ version: 1, name: name.value, pieces: custom.snapshot() })));
    select.addEventListener("change", () => render(select.value));
    find("load").addEventListener("click", () => {
      const item = selected();
      if (item) { custom.replace(item.pieces); status.textContent = "Composition chargée."; }
    });
    find("update").addEventListener("click", () => {
      const item = selected();
      if (item) persist(list.map(entry => entry === item ? { ...item, pieces: custom.snapshot() } : entry), item.name, "Composition remplacée.");
    });
    find("delete").addEventListener("click", () => {
      const item = selected();
      if (item) persist(list.filter(entry => entry !== item), "", "Composition supprimée.");
    });
    find("export").addEventListener("click", () => {
      const item = selected();
      if (!item) return;
      code.value = JSON.stringify(item);
      code.focus(); code.select();
      status.textContent = "Code prêt à copier.";
    });
    find("import").addEventListener("click", () => add(parseCode(code.value)));
    win.addEventListener("storage", event => {
      if (event.key !== KEY && event.key !== null) return;
      try { list = readList(JSON.parse(event.newValue || "[]")); } catch (_) { list = []; }
      render(select.value);
    });
    render("");
  }
  return { KEY, LIMIT, cleanName, validate, parseCode, readList, mount };
});
