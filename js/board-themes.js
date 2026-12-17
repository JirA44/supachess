/* board-themes.js — catalogue des thèmes d'échiquier SupaChess.
   Chaque thème définit deux couleurs (cases claires / sombres) et deux dégradés
   associés : aucun plateau n'est plat, aucun gris neutre ne subsiste.
   Exportable en CommonJS (tests node --test) et exposé dans le navigateur
   via window.SupaChessBoardThemes. */
"use strict";
const SupaChessBoardThemes = (() => {
  const STORAGE_KEY = "supachess_board_theme";
  const LEGACY_STORAGE_KEY = "supachess-board-appearance-v1";
  const DEFAULT_THEME = "cyber";

  /* Catalogue étendu — zéro gris (pas de #xxx où R≈G≈B). */
  const THEMES = [
    { id: "cyber", label: "Cyber", light: "#dbeafe", dark: "#1d4ed8" },
    { id: "emerald", label: "Émeraude", light: "#d1fae5", dark: "#047857" },
    { id: "nebula", label: "Nébuleuse", light: "#ede9fe", dark: "#6d28d9" },
    { id: "green", label: "Vert classique", light: "#e8f5c8", dark: "#769656" },
    { id: "blue", label: "Bleu", light: "#c7ddff", dark: "#2f5f9e" },
    { id: "wood", label: "Bois", light: "#f0d9b5", dark: "#a9714a" },
    { id: "slate", label: "Indigo ardoise", light: "#c7d2fe", dark: "#3347a8" },
    { id: "purple", label: "Violet", light: "#ecd9ff", dark: "#8155a8" },
    { id: "amber", label: "Ambre", light: "#fef3c7", dark: "#b45309" },
    { id: "sand", label: "Sable", light: "#ffe4b5", dark: "#b8873f" },
    { id: "midnight", label: "Minuit", light: "#a5b4fc", dark: "#1e3a8a" },
    { id: "ocean", label: "Océan", light: "#cffafe", dark: "#0e7490" },
    { id: "lava", label: "Lave", light: "#ffedd5", dark: "#c2410c" },
    { id: "rose", label: "Rose", light: "#fce7f3", dark: "#be185d" },
  ];

  /* Anciens ids → nouveaux (gray/craie retiré). */
  const ALIASES = {
    gray: "amber",
    grey: "amber",
    craie: "amber",
  };

  const THEMES_BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));

  function clampChannel(value) {
    const number = Math.round(Number(value));
    if (!Number.isFinite(number)) return 0;
    return Math.min(255, Math.max(0, number));
  }

  function hexToRgb(hex) {
    const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!match) return null;
    const value = parseInt(match[1], 16);
    return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
  }

  function rgbToHex(rgb) {
    const part = (value) => clampChannel(value).toString(16).padStart(2, "0");
    return "#" + part(rgb.r) + part(rgb.g) + part(rgb.b);
  }

  /* Mélange une couleur vers le blanc (amount > 0) ou le noir (amount < 0). */
  function shade(hex, amount) {
    const rgb = hexToRgb(hex);
    if (!rgb) return hex;
    const ratio = Math.abs(Number(amount) || 0);
    const target = amount >= 0 ? 255 : 0;
    return rgbToHex({
      r: rgb.r + (target - rgb.r) * ratio,
      g: rgb.g + (target - rgb.g) * ratio,
      b: rgb.b + (target - rgb.b) * ratio,
    });
  }

  /* Dégradé diagonal déterministe : éclaircit le premier ton, assombrit le dernier. */
  function gradientFor(hex, angle) {
    const direction = typeof angle === "number" ? angle : 135;
    const start = shade(hex, 0.22);
    const middle = hex;
    const end = shade(hex, -0.18);
    return "linear-gradient(" + direction + "deg, " + start + " 0%, " + middle + " 52%, " + end + " 100%)";
  }

  function resolveId(id) {
    const raw = String(id || "");
    if (ALIASES[raw]) return ALIASES[raw];
    return raw;
  }

  function themeById(id) {
    return THEMES_BY_ID.get(resolveId(id)) || null;
  }

  function sanitizeThemeId(id) {
    return themeById(id) ? resolveId(id) : DEFAULT_THEME;
  }

  function themeGradients(theme) {
    const source = theme && theme.id ? theme : themeById(theme);
    if (!source) return { light: null, dark: null };
    return {
      light: gradientFor(source.light, 135),
      dark: gradientFor(source.dark, 135),
    };
  }

  function isNearGreyHex(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return true;
    return Math.abs(rgb.r - rgb.g) < 12 && Math.abs(rgb.g - rgb.b) < 12 && rgb.r > 18 && rgb.r < 235;
  }

  /* Clé primaire `supachess_board_theme`, repli sur la clé historique
     `supachess-board-appearance-v1` (champ board) pour ne pas perdre le choix
     des joueurs déjà installés. */
  function readStoredThemeId(storage) {
    try {
      const direct = storage && storage.getItem(STORAGE_KEY);
      if (themeById(direct)) return sanitizeThemeId(direct);
    } catch (_error) {}
    try {
      const legacy = JSON.parse((storage && storage.getItem(LEGACY_STORAGE_KEY)) || "{}");
      if (legacy && themeById(legacy.board)) return sanitizeThemeId(legacy.board);
    } catch (_error) {}
    return DEFAULT_THEME;
  }

  function writeStoredThemeId(storage, id) {
    const safe = sanitizeThemeId(id);
    try {
      if (storage && storage.setItem) storage.setItem(STORAGE_KEY, safe);
    } catch (_error) {}
    return safe;
  }

  /* Applique le thème : attribut data-board-theme + variables CSS (couleurs
     + dégradés) sur l'élément racine. */
  function applyTheme(root, id) {
    const theme = themeById(id) || themeById(DEFAULT_THEME);
    const gradients = themeGradients(theme);
    if (root && root.dataset) root.dataset.boardTheme = theme.id;
    if (root && root.style && typeof root.style.setProperty === "function") {
      root.style.setProperty("--sq-light", theme.light);
      root.style.setProperty("--sq-dark", theme.dark);
      root.style.setProperty("--sq-light-gradient", gradients.light);
      root.style.setProperty("--sq-dark-gradient", gradients.dark);
    }
    return theme.id;
  }

  /* Variables CSS de la vignette dans le sélecteur de thème. */
  function themeSwatchVariables(theme) {
    const source = themeById(theme && theme.id ? theme.id : theme);
    if (!source) return {};
    const gradients = themeGradients(source);
    return {
      "--preview-light": source.light,
      "--preview-dark": source.dark,
      "--preview-light-gradient": gradients.light,
      "--preview-dark-gradient": gradients.dark,
    };
  }

  return {
    STORAGE_KEY,
    LEGACY_STORAGE_KEY,
    DEFAULT_THEME,
    THEMES,
    themes: THEMES,
    ALIASES,
    themeById,
    sanitizeThemeId,
    themeGradients,
    themeSwatchVariables,
    readStoredThemeId,
    writeStoredThemeId,
    applyTheme,
    hexToRgb,
    rgbToHex,
    shade,
    gradientFor,
    isNearGreyHex,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessBoardThemes;
if (typeof window !== "undefined") window.SupaChessBoardThemes = SupaChessBoardThemes;
