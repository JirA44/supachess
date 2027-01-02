/* Réglages d’apparence SupaChess — site (chrome UI) + échiquier + pièces + psy.
   Conservés sur cet appareil. */
"use strict";
(() => {
  const STORAGE_KEY = "supachess-board-appearance-v1";
  const themesApi = typeof window !== "undefined" ? window.SupaChessBoardThemes : null;
  const siteThemesApi = typeof window !== "undefined" ? window.SupaChessSiteThemes : null;
  const boardThemes = themesApi ? themesApi.themes : [
    { id:"cyber", label:"Cyber", light:"#dbeafe", dark:"#1d4ed8" },
    { id:"emerald", label:"Émeraude", light:"#d1fae5", dark:"#047857" },
    { id:"nebula", label:"Nébuleuse", light:"#ede9fe", dark:"#6d28d9" },
    { id:"green", label:"Vert classique", light:"#e8f5c8", dark:"#769656" },
    { id:"blue", label:"Bleu", light:"#c7ddff", dark:"#2f5f9e" },
    { id:"wood", label:"Bois", light:"#f0d9b5", dark:"#a9714a" },
    { id:"amber", label:"Ambre", light:"#fef3c7", dark:"#b45309" },
    { id:"ocean", label:"Océan", light:"#cffafe", dark:"#0e7490" },
    { id:"lava", label:"Lave", light:"#ffedd5", dark:"#c2410c" },
    { id:"rose", label:"Rose", light:"#fce7f3", dark:"#be185d" },
  ];
  const siteThemes = siteThemesApi ? siteThemesApi.themes : [
    { id: "midnight", label: "Minuit cyan", swatch: ["#020106", "#0d1d59", "#38bdf8"] },
  ];
  const pieceThemes = [
    { id:"site-gothic", label:"Gothique", sample:"♞" },
    { id:"site-deco", label:"Art déco", sample:"♞" },
    { id:"site-white", label:"Site · Blanc", sample:"♞" },
    { id:"site-sky", label:"Site · Bleu ciel", sample:"♞" },
    { id:"site-night", label:"Site · Bleu nuit", sample:"♞" },
    { id:"tournament", label:"Tournoi", sample:"♞" },
    { id:"club", label:"Club", sample:"♞" },
    { id:"ivory", label:"Ivoire", sample:"♞" },
    { id:"classic", label:"Classique", sample:"♞" },
    { id:"bold", label:"Renforcé", sample:"♞" },
    { id:"outline", label:"Contour", sample:"♞" },
    { id:"flat", label:"Épuré", sample:"♞" },
    { id:"carved", label:"Sculpté", sample:"♞" },
  ];
  const psychedelicPalettes = ["rainbow", "neon", "pastel"];
  const psychedelicEffects = ["liquid", "spiral", "waves", "prism", "plasma", "aurora", "kaleidoscope", "tunnel", "ripples", "pulse"];
  const BOARD_SIZES = [
    { id: "compact", label: "Compacte", maxPx: 560 },
    { id: "normal", label: "Normale", maxPx: 700 },
    { id: "large", label: "Grande", maxPx: 900 },
    { id: "max", label: "Maximale", maxPx: 1120 },
  ];
  const DEFAULTS = {
    site: siteThemesApi ? siteThemesApi.DEFAULT_THEME : "midnight",
    board: themesApi ? themesApi.DEFAULT_THEME : "green",
    boardSize: "large",
    pieces: "classic",
    psychedelic: true,
    psychedelicIntensity: 55,
    psychedelicSpeed: 100,
    psychedelicPalette: "rainbow",
    psychedelicEffect: "liquid",
  };
  const sanitizeBoardSize = (value) => BOARD_SIZES.some((x) => x.id === value) ? value : DEFAULTS.boardSize;
  const clamp = (value, min, max, fallback) => Number.isFinite(Number(value)) ? Math.min(max, Math.max(min, Number(value))) : fallback;
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return {
        site: siteThemesApi
          ? siteThemesApi.readStoredThemeId(localStorage)
          : (siteThemes.some((x) => x.id === saved.site) ? saved.site : DEFAULTS.site),
        board: themesApi ? themesApi.readStoredThemeId(localStorage) : (boardThemes.some(x => x.id === saved.board) ? saved.board : DEFAULTS.board),
        boardSize: sanitizeBoardSize(saved.boardSize),
        pieces: pieceThemes.some(x => x.id === saved.pieces) ? saved.pieces : "classic",
        psychedelic: saved.psychedelic !== false,
        psychedelicIntensity: clamp(saved.psychedelicIntensity, 0, 100, DEFAULTS.psychedelicIntensity),
        psychedelicSpeed: clamp(saved.psychedelicSpeed, 25, 200, DEFAULTS.psychedelicSpeed),
        psychedelicPalette: psychedelicPalettes.includes(saved.psychedelicPalette) ? saved.psychedelicPalette : DEFAULTS.psychedelicPalette,
        psychedelicEffect: psychedelicEffects.includes(saved.psychedelicEffect) ? saved.psychedelicEffect : DEFAULTS.psychedelicEffect
      };
    } catch (_) { return { ...DEFAULTS }; }
  }
  let current = load();
  const api = {
    get: () => ({ ...current }),
    setSite: value => { if (siteThemes.some(theme => theme.id === value) || (siteThemesApi && siteThemesApi.themeById(value))) { current.site = siteThemesApi ? siteThemesApi.sanitizeThemeId(value) : value; apply(true); } },
    setBoard: value => { if (boardThemes.some(theme => theme.id === value)) { current.board = value; apply(true); } },
    setBoardSize: value => { current.boardSize = sanitizeBoardSize(value); apply(true); },
    setPieces: value => { if (pieceThemes.some(theme => theme.id === value)) { current.pieces = value; apply(true); } },
    setPsychedelic: value => { current.psychedelic = Boolean(value); apply(true); },
    setPsychedelicIntensity: value => { current.psychedelicIntensity = clamp(value, 0, 100, DEFAULTS.psychedelicIntensity); apply(true); },
    setPsychedelicSpeed: value => { current.psychedelicSpeed = clamp(value, 25, 200, DEFAULTS.psychedelicSpeed); apply(true); },
    setPsychedelicPalette: value => { if (psychedelicPalettes.includes(value)) { current.psychedelicPalette = value; apply(true); } },
    setPsychedelicEffect: value => { if (psychedelicEffects.includes(value)) { current.psychedelicEffect = value; apply(true); } },
    reset: () => { current = { ...DEFAULTS }; apply(true); },
    boardSizes: BOARD_SIZES.slice(),
  };
  window.SupaAppearanceSettings = api;
  function apply(save = false) {
    if (siteThemesApi) current.site = siteThemesApi.sanitizeThemeId(current.site);
    else if (!siteThemes.some((theme) => theme.id === current.site)) current.site = DEFAULTS.site;
    // Sanitize anciens ids (ex. gray → amber) pour que le thème sélectionné s’applique vraiment
    if (themesApi) current.board = themesApi.sanitizeThemeId(current.board);
    else if (!boardThemes.some((theme) => theme.id === current.board)) current.board = DEFAULTS.board;

    if (siteThemesApi) siteThemesApi.applyTheme(document.documentElement, current.site);
    else document.documentElement.dataset.siteTheme = current.site;

    if (themesApi) themesApi.applyTheme(document.documentElement, current.board);
    else document.documentElement.dataset.boardTheme = current.board;
    current.boardSize = sanitizeBoardSize(current.boardSize);
    document.documentElement.dataset.boardSize = current.boardSize;
    document.documentElement.dataset.pieceTheme = current.pieces;
    const root = document.documentElement;
    root.dataset.psychedelic = String(current.psychedelic);
    root.dataset.psychedelicPalette = current.psychedelicPalette;
    root.dataset.psychedelicEffect = current.psychedelicEffect;
    root.style.setProperty("--psychedelic-board-opacity", String((current.psychedelicIntensity / 100 * 0.42).toFixed(2)));
    root.style.setProperty("--psychedelic-glow-opacity", String((current.psychedelicIntensity / 100 * 0.38).toFixed(2)));
    root.style.setProperty("--psychedelic-drift-duration", (28 * 100 / current.psychedelicSpeed).toFixed(1) + "s");
    root.style.setProperty("--psychedelic-color-duration", (22 * 100 / current.psychedelicSpeed).toFixed(1) + "s");
    if (save) {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(current)); } catch (_) {}
      if (siteThemesApi) siteThemesApi.writeStoredThemeId(localStorage, current.site);
      if (themesApi) themesApi.writeStoredThemeId(localStorage, current.board);
    }
    render();
  }
  function render() {
    const siteRoot = document.getElementById("site-theme-options");
    const boardRoot = document.getElementById("board-theme-options");
    const pieceRoot = document.getElementById("piece-theme-options");
    const psychedelicToggle = document.getElementById("psychedelic-mode-toggle");
    const intensity = document.getElementById("psychedelic-intensity");
    const intensityValue = document.getElementById("psychedelic-intensity-value");
    const speed = document.getElementById("psychedelic-speed");
    const speedValue = document.getElementById("psychedelic-speed-value");
    const palette = document.getElementById("psychedelic-palette");
    const effect = document.getElementById("psychedelic-effect");
    if (!boardRoot || !pieceRoot) return;
    if (intensity) intensity.value = current.psychedelicIntensity;
    if (intensityValue) intensityValue.value = current.psychedelicIntensity + " %";
    if (speed) speed.value = current.psychedelicSpeed;
    if (speedValue) speedValue.value = current.psychedelicSpeed + " %";
    if (palette) palette.value = current.psychedelicPalette;
    if (effect) effect.value = current.psychedelicEffect;

    if (siteRoot) {
      siteRoot.innerHTML = "";
      siteThemes.forEach((theme) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "appearance-choice site-theme-choice";
        button.dataset.theme = theme.id;
        button.title = theme.label;
        button.setAttribute("aria-label", "Thème du site : " + theme.label);
        button.setAttribute("aria-pressed", String(current.site === theme.id));
        const swatch = siteThemesApi
          ? siteThemesApi.themeSwatchVariables(theme)
          : { "--site-swatch-a": theme.swatch[0], "--site-swatch-b": theme.swatch[1], "--site-swatch-c": theme.swatch[2] };
        for (const [name, value] of Object.entries(swatch)) button.style.setProperty(name, value);
        button.innerHTML = '<span class="site-theme-swatch" aria-hidden="true"><i></i><i></i><i></i></span><span class="appearance-choice-label">'+theme.label+'</span>';
        siteRoot.appendChild(button);
      });
    }
    const siteSelect = document.getElementById("sel-site-theme");
    if (siteSelect) {
      siteSelect.replaceChildren();
      siteThemes.forEach((theme) => {
        const option = document.createElement("option");
        option.value = theme.id;
        option.textContent = theme.label;
        siteSelect.appendChild(option);
      });
      siteSelect.value = current.site;
    }
    const siteHint = document.getElementById("site-theme-visibility-hint");
    if (siteHint) {
      siteHint.textContent = "Thème du site actif : " + (siteThemes.find((t) => t.id === current.site)?.label || current.site)
        + ". Indépendant de l’échiquier ; le mode psychédélique n’écrase pas le fond de page.";
    }

    boardRoot.innerHTML = "";
    boardThemes.forEach(theme => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "appearance-choice board-theme-choice";
      button.dataset.theme = theme.id;
      button.title = theme.label;
      button.setAttribute("aria-label", theme.label);
      button.setAttribute("aria-pressed", String(current.board === theme.id));
      const swatch = themesApi ? themesApi.themeSwatchVariables(theme) : { "--preview-light": theme.light, "--preview-dark": theme.dark };
      for (const [name, value] of Object.entries(swatch)) button.style.setProperty(name, value);
      button.innerHTML = '<span class="board-theme-swatch" aria-hidden="true"><i></i><i></i><i></i><i></i></span><span class="appearance-choice-label">'+theme.label+'</span>';
      boardRoot.appendChild(button);
    });
    const boardSelect = document.getElementById("sel-board-theme");
    if (boardSelect) {
      // Toujours reconstruire : évite un <select> figé avec d’anciens ids (gray, etc.)
      boardSelect.replaceChildren();
      boardThemes.forEach(theme => {
        const option = document.createElement("option");
        option.value = theme.id;
        option.textContent = theme.label;
        boardSelect.appendChild(option);
      });
      boardSelect.value = current.board;
    }
    const themeHint = document.getElementById("board-theme-visibility-hint");
    if (themeHint) {
      themeHint.textContent = current.psychedelic
        ? "Mode psychédélique ON : il peut masquer les couleurs du thème d’échiquier. Désactive-le pour voir le plateau choisi."
        : "Thème d’échiquier visible (dégradés actifs).";
    }
    const boardSizeSelect = document.getElementById("sel-board-size");
    if (boardSizeSelect) {
      boardSizeSelect.value = current.boardSize;
    }
    const boardSizeHint = document.getElementById("board-size-hint");
    if (boardSizeHint) {
      const sizeMeta = BOARD_SIZES.find((x) => x.id === current.boardSize) || BOARD_SIZES.find((x) => x.id === "large");
      boardSizeHint.textContent = "Taille active : " + sizeMeta.label
        + " (plafond ~" + sizeMeta.maxPx + " px, borné par la fenêtre et la sidebar).";
    }
    pieceRoot.innerHTML = "";
    pieceThemes.forEach(theme => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "appearance-choice piece-theme-choice piece-theme-"+theme.id;
      button.dataset.theme = theme.id;
      button.title = theme.label;
      button.setAttribute("aria-label", theme.label);
      button.setAttribute("aria-pressed", String(current.pieces === theme.id));
      button.innerHTML = '<span class="piece-theme-sample" aria-hidden="true">♞♙</span><span class="appearance-choice-label">'+theme.label+'</span>';
      if (["tournament","club","ivory","classic","bold","outline","flat","carved","site-white","site-sky","site-night","site-gothic","site-deco"].includes(theme.id)) {
        const folder = theme.id === "classic" ? "assets/pieces/" : "assets/pieces/" + theme.id + "/";
        button.querySelector(".piece-theme-sample").innerHTML = '<img width="34" height="34" alt="" src="' + folder + 'bN.svg?v=3"><img width="34" height="34" alt="" src="' + folder + 'wP.svg?v=3">';
      } else {
        button.querySelector(".piece-theme-sample").textContent = "♞♙";
      }
      pieceRoot.appendChild(button);
    });
    if (psychedelicToggle) {
      psychedelicToggle.setAttribute("aria-pressed", String(current.psychedelic));
      psychedelicToggle.setAttribute("aria-label", current.psychedelic ? "Désactiver le mode psychédélique" : "Activer le mode psychédélique");
      psychedelicToggle.innerHTML = '<span class="psychedelic-orb" aria-hidden="true">✺</span><span class="appearance-choice-label">'+(current.psychedelic ? "Mode activé" : "Mode désactivé")+'</span>';
    }
  }
  function selectSiteTheme(themeId) {
    if (!siteThemes.some((theme) => theme.id === themeId) && !(siteThemesApi && siteThemesApi.themeById(themeId))) return;
    current.site = siteThemesApi ? siteThemesApi.sanitizeThemeId(themeId) : themeId;
    apply(true);
    render();
    window.dispatchEvent(new CustomEvent("supachess:appearance-change", { detail: api.get() }));
  }
  function selectBoardTheme(themeId) {
    if (!boardThemes.some((theme) => theme.id === themeId) && !(themesApi && themesApi.themeById(themeId))) return;
    current.board = themesApi ? themesApi.sanitizeThemeId(themeId) : themeId;
    // Le mode psychédélique recouvrait les cases → thèmes d’échiquier « cassés » à la sélection.
    // On le coupe automatiquement pour rendre le plateau choisi visible.
    if (current.psychedelic) current.psychedelic = false;
    apply(true);
    render();
    window.dispatchEvent(new CustomEvent("supachess:appearance-change", { detail: api.get() }));
    try { window.SupaChessRenderBoard?.(); } catch (_) {}
  }

  document.getElementById("site-theme-options")?.addEventListener("click", event => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    selectSiteTheme(button.dataset.theme);
  });
  document.getElementById("board-theme-options")?.addEventListener("click", event => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    selectBoardTheme(button.dataset.theme);
  });
  document.getElementById("piece-theme-options")?.addEventListener("click", event => {
    const button = event.target.closest("button[data-theme]");
    if (!button) return;
    current.pieces = button.dataset.theme;
    apply(true);
  });
  document.getElementById("psychedelic-mode-toggle")?.addEventListener("click", () => {
    api.setPsychedelic(!current.psychedelic);
  });
  document.getElementById("psychedelic-intensity")?.addEventListener("input", event => {
    api.setPsychedelicIntensity(event.target.value);
  });
  document.getElementById("psychedelic-speed")?.addEventListener("input", event => {
    api.setPsychedelicSpeed(event.target.value);
  });
  document.getElementById("psychedelic-palette")?.addEventListener("change", event => {
    api.setPsychedelicPalette(event.target.value);
  });
  document.getElementById("psychedelic-effect")?.addEventListener("change", event => {
    api.setPsychedelicEffect(event.target.value);
  });
  document.getElementById("appearance-reset")?.addEventListener("click", () => {
    api.reset();
  });
  document.getElementById("sel-site-theme")?.addEventListener("change", event => {
    selectSiteTheme(event.target.value);
  });
  document.getElementById("sel-board-theme")?.addEventListener("change", event => {
    selectBoardTheme(event.target.value);
  });
  document.getElementById("sel-board-size")?.addEventListener("change", event => {
    api.setBoardSize(event.target.value);
    window.dispatchEvent(new CustomEvent("supachess:appearance-change", { detail: api.get() }));
    try { window.SupaChessRenderBoard?.(); } catch (_) {}
  });
  apply(false);
  render();
})();
