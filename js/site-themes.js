/* site-themes.js — thèmes SITE (chrome UI / fond de page / panneaux).
   Distinct des thèmes d’échiquier (board-themes.js).
   Zéro gris : dégradés noir / bleu nuit → couleurs vives uniquement.
   CommonJS (tests) + window.SupaChessSiteThemes (navigateur). */
"use strict";
const SupaChessSiteThemes = (() => {
  const STORAGE_KEY = "supachess_site_theme";
  const LEGACY_APPEARANCE_KEY = "supachess-board-appearance-v1";
  const DEFAULT_THEME = "midnight";

  /* Pack de variables CSS appliqué sur <html data-site-theme="…">.
     Les sélecteurs no-grey consomment ces tokens (pas de couleurs figées). */
  const THEMES = [
    {
      id: "midnight",
      label: "Minuit cyan",
      swatch: ["#020106", "#0d1d59", "#38bdf8"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 20% 10%, #0d1d59 0%, #05091c 45%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #030614 0%, #091742 55%, #12286e 100%)",
        "--grad-btn": "linear-gradient(145deg, #04081a 0%, #0e1f5c 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #0284c7 0%, #2563eb 50%, #4f46e5 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #4f46e5 0%, #9333ea 50%, #db2777 100%)",
        "--bordure-vif": "rgba(56, 189, 248, 0.42)",
        "--texte-pur": "#ffffff",
        "--texte-secondaire": "#bae6fd",
        "--accent-site": "#38bdf8",
        "--bg": "#05091c",
        "--bg-soft": "#091742",
        "--panel": "#0a1640",
        "--panel-edge": "rgba(56, 189, 248, 0.42)",
        "--text": "#ffffff",
        "--text-dim": "#bae6fd",
        "--accent": "#38bdf8",
        "--bg-app": "#05091c",
        "--bg-panel": "#0a1640",
        "--bg-card": "#091742",
        "--border-subtle": "rgba(56, 189, 248, 0.35)",
        "--text-main": "#ffffff",
        "--text-muted": "#7dd3fc",
        "--accent-green": "#22d3ee",
        "--thead-grad": "linear-gradient(90deg, #071338 0%, #1a1052 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(6, 15, 46, 0.75) 0%, rgba(22, 12, 66, 0.75) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(14, 116, 144, 0.45) 0%, rgba(79, 70, 229, 0.45) 100%)",
        "--input-grad": "linear-gradient(145deg, #030512 0%, #0a1640 100%)",
        "--range-grad": "linear-gradient(90deg, #060d24 0%, #2563eb 100%)",
        "--scrollbar-track": "#030614",
        "--scrollbar-thumb": "linear-gradient(180deg, #0284c7 0%, #4f46e5 100%)",
      },
    },
    {
      id: "nebula",
      label: "Nébuleuse",
      swatch: ["#04020d", "#2b106e", "#e879f9"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 80% 0%, #4c1d95 0%, #1a0538 42%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #04020d 0%, #16093d 55%, #2b106e 100%)",
        "--grad-btn": "linear-gradient(145deg, #0b0418 0%, #3b0764 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #7c3aed 0%, #c026d3 55%, #db2777 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #a855f7 0%, #ec4899 50%, #f43f5e 100%)",
        "--bordure-vif": "rgba(232, 121, 249, 0.45)",
        "--texte-pur": "#fdf4ff",
        "--texte-secondaire": "#f0abfc",
        "--accent-site": "#e879f9",
        "--bg": "#0b0418",
        "--bg-soft": "#16093d",
        "--panel": "#1a0a45",
        "--panel-edge": "rgba(232, 121, 249, 0.45)",
        "--text": "#fdf4ff",
        "--text-dim": "#f0abfc",
        "--accent": "#e879f9",
        "--bg-app": "#0b0418",
        "--bg-panel": "#1a0a45",
        "--bg-card": "#16093d",
        "--border-subtle": "rgba(192, 38, 211, 0.4)",
        "--text-main": "#fdf4ff",
        "--text-muted": "#e879f9",
        "--accent-green": "#d946ef",
        "--thead-grad": "linear-gradient(90deg, #1e0538 0%, #4a0d7a 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(24, 8, 48, 0.8) 0%, rgba(58, 12, 90, 0.8) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(124, 58, 237, 0.4) 0%, rgba(219, 39, 119, 0.4) 100%)",
        "--input-grad": "linear-gradient(145deg, #080314 0%, #2b106e 100%)",
        "--range-grad": "linear-gradient(90deg, #0b0418 0%, #c026d3 100%)",
        "--scrollbar-track": "#080314",
        "--scrollbar-thumb": "linear-gradient(180deg, #7c3aed 0%, #db2777 100%)",
      },
    },
    {
      id: "emerald",
      label: "Émeraude",
      swatch: ["#020a09", "#0c4d43", "#34d399"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 15% 5%, #065f46 0%, #022c22 48%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #020a09 0%, #062b26 55%, #0c4d43 100%)",
        "--grad-btn": "linear-gradient(145deg, #031411 0%, #065f46 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #047857 0%, #059669 50%, #0f766e 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #0f766e 0%, #15803d 50%, #3f6212 100%)",
        "--bordure-vif": "rgba(52, 211, 153, 0.45)",
        "--texte-pur": "#ecfdf5",
        "--texte-secondaire": "#a7f3d0",
        "--accent-site": "#34d399",
        "--bg": "#021411",
        "--bg-soft": "#062b26",
        "--panel": "#0a3d36",
        "--panel-edge": "rgba(52, 211, 153, 0.45)",
        "--text": "#ecfdf5",
        "--text-dim": "#a7f3d0",
        "--accent": "#34d399",
        "--bg-app": "#021411",
        "--bg-panel": "#0a3d36",
        "--bg-card": "#062b26",
        "--border-subtle": "rgba(16, 185, 129, 0.4)",
        "--text-main": "#ecfdf5",
        "--text-muted": "#6ee7b7",
        "--accent-green": "#34d399",
        "--thead-grad": "linear-gradient(90deg, #022c22 0%, #065f46 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(4, 40, 34, 0.8) 0%, rgba(6, 78, 59, 0.8) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(5, 150, 105, 0.4) 0%, rgba(52, 211, 153, 0.35) 100%)",
        "--input-grad": "linear-gradient(145deg, #02100e 0%, #0c4d43 100%)",
        "--range-grad": "linear-gradient(90deg, #022c22 0%, #10b981 100%)",
        "--scrollbar-track": "#02100e",
        "--scrollbar-thumb": "linear-gradient(180deg, #059669 0%, #34d399 100%)",
      },
    },
    {
      id: "lava",
      label: "Lave",
      swatch: ["#140404", "#7c2d12", "#fb923c"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 70% 8%, #9a3412 0%, #3b0a06 46%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #140404 0%, #3b0a06 50%, #7c2d12 100%)",
        "--grad-btn": "linear-gradient(145deg, #1a0604 0%, #9a3412 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #c2410c 0%, #ea580c 50%, #9a3412 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #dc2626 0%, #ea580c 50%, #fb923c 100%)",
        "--bordure-vif": "rgba(251, 146, 60, 0.48)",
        "--texte-pur": "#fff7ed",
        "--texte-secondaire": "#fed7aa",
        "--accent-site": "#fb923c",
        "--bg": "#140404",
        "--bg-soft": "#3b0a06",
        "--panel": "#4c1408",
        "--panel-edge": "rgba(251, 146, 60, 0.48)",
        "--text": "#fff7ed",
        "--text-dim": "#fed7aa",
        "--accent": "#fb923c",
        "--bg-app": "#140404",
        "--bg-panel": "#4c1408",
        "--bg-card": "#3b0a06",
        "--border-subtle": "rgba(234, 88, 12, 0.42)",
        "--text-main": "#fff7ed",
        "--text-muted": "#fdba74",
        "--accent-green": "#f97316",
        "--thead-grad": "linear-gradient(90deg, #3b0a06 0%, #9a3412 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(40, 10, 6, 0.8) 0%, rgba(124, 45, 18, 0.75) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(234, 88, 12, 0.4) 0%, rgba(250, 204, 21, 0.3) 100%)",
        "--input-grad": "linear-gradient(145deg, #120404 0%, #7c2d12 100%)",
        "--range-grad": "linear-gradient(90deg, #3b0a06 0%, #ea580c 100%)",
        "--scrollbar-track": "#120404",
        "--scrollbar-thumb": "linear-gradient(180deg, #ea580c 0%, #facc15 100%)",
      },
    },
    {
      id: "ocean",
      label: "Océan",
      swatch: ["#020b14", "#0e7490", "#22d3ee"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 25% 0%, #0e7490 0%, #083344 48%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #020b14 0%, #0c3a4a 55%, #0e7490 100%)",
        "--grad-btn": "linear-gradient(145deg, #03131c 0%, #0e7490 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #0e7490 0%, #0891b2 50%, #155e75 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #075985 0%, #0e7490 50%, #115e59 100%)",
        "--bordure-vif": "rgba(34, 211, 238, 0.48)",
        "--texte-pur": "#ecfeff",
        "--texte-secondaire": "#a5f3fc",
        "--accent-site": "#22d3ee",
        "--bg": "#020b14",
        "--bg-soft": "#0c3a4a",
        "--panel": "#0a4558",
        "--panel-edge": "rgba(34, 211, 238, 0.48)",
        "--text": "#ecfeff",
        "--text-dim": "#a5f3fc",
        "--accent": "#22d3ee",
        "--bg-app": "#020b14",
        "--bg-panel": "#0a4558",
        "--bg-card": "#0c3a4a",
        "--border-subtle": "rgba(8, 145, 178, 0.42)",
        "--text-main": "#ecfeff",
        "--text-muted": "#67e8f9",
        "--accent-green": "#2dd4bf",
        "--thead-grad": "linear-gradient(90deg, #083344 0%, #0e7490 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(6, 40, 52, 0.8) 0%, rgba(14, 116, 144, 0.7) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(8, 145, 178, 0.4) 0%, rgba(34, 211, 238, 0.35) 100%)",
        "--input-grad": "linear-gradient(145deg, #021018 0%, #0e7490 100%)",
        "--range-grad": "linear-gradient(90deg, #083344 0%, #22d3ee 100%)",
        "--scrollbar-track": "#021018",
        "--scrollbar-thumb": "linear-gradient(180deg, #0891b2 0%, #22d3ee 100%)",
      },
    },
    {
      id: "plasma",
      label: "Plasma",
      swatch: ["#090218", "#4c1d95", "#f472b6"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 50% -10%, #7c3aed 0%, #312e81 40%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #090218 0%, #1e1b4b 50%, #4c1d95 100%)",
        "--grad-btn": "linear-gradient(145deg, #0c0620 0%, #5b21b6 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #6366f1 0%, #a855f7 45%, #f472b6 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #4f46e5 0%, #db2777 50%, #fb7185 100%)",
        "--bordure-vif": "rgba(244, 114, 182, 0.48)",
        "--texte-pur": "#fdf2f8",
        "--texte-secondaire": "#fbcfe8",
        "--accent-site": "#f472b6",
        "--bg": "#090218",
        "--bg-soft": "#1e1b4b",
        "--panel": "#2e1065",
        "--panel-edge": "rgba(244, 114, 182, 0.48)",
        "--text": "#fdf2f8",
        "--text-dim": "#fbcfe8",
        "--accent": "#f472b6",
        "--bg-app": "#090218",
        "--bg-panel": "#2e1065",
        "--bg-card": "#1e1b4b",
        "--border-subtle": "rgba(168, 85, 247, 0.42)",
        "--text-main": "#fdf2f8",
        "--text-muted": "#f9a8d4",
        "--accent-green": "#e879f9",
        "--thead-grad": "linear-gradient(90deg, #1e1b4b 0%, #6d28d9 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(20, 12, 48, 0.8) 0%, rgba(76, 29, 149, 0.75) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(99, 102, 241, 0.4) 0%, rgba(244, 114, 182, 0.4) 100%)",
        "--input-grad": "linear-gradient(145deg, #080214 0%, #4c1d95 100%)",
        "--range-grad": "linear-gradient(90deg, #1e1b4b 0%, #f472b6 100%)",
        "--scrollbar-track": "#080214",
        "--scrollbar-thumb": "linear-gradient(180deg, #6366f1 0%, #f472b6 100%)",
      },
    },
    {
      id: "royal",
      label: "Royal or",
      swatch: ["#05040e", "#1e3a8a", "#fbbf24"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 18% 8%, #1e3a8a 0%, #0c1228 48%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #05040e 0%, #0f1c45 55%, #1e3a8a 100%)",
        "--grad-btn": "linear-gradient(145deg, #08061a 0%, #1e3a8a 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #1d4ed8 0%, #b45309 50%, #92400e 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #1e3a8a 0%, #b45309 55%, #78350f 100%)",
        "--bordure-vif": "rgba(251, 191, 36, 0.48)",
        "--texte-pur": "#fffbeb",
        "--texte-secondaire": "#fde68a",
        "--accent-site": "#fbbf24",
        "--bg": "#05040e",
        "--bg-soft": "#0f1c45",
        "--panel": "#152a66",
        "--panel-edge": "rgba(251, 191, 36, 0.48)",
        "--text": "#fffbeb",
        "--text-dim": "#fde68a",
        "--accent": "#fbbf24",
        "--bg-app": "#05040e",
        "--bg-panel": "#152a66",
        "--bg-card": "#0f1c45",
        "--border-subtle": "rgba(37, 99, 235, 0.4)",
        "--text-main": "#fffbeb",
        "--text-muted": "#fcd34d",
        "--accent-green": "#fbbf24",
        "--thead-grad": "linear-gradient(90deg, #0f1c45 0%, #1e3a8a 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(12, 20, 50, 0.8) 0%, rgba(30, 58, 138, 0.75) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(37, 99, 235, 0.35) 0%, rgba(251, 191, 36, 0.35) 100%)",
        "--input-grad": "linear-gradient(145deg, #05040e 0%, #1e3a8a 100%)",
        "--range-grad": "linear-gradient(90deg, #0f1c45 0%, #fbbf24 100%)",
        "--scrollbar-track": "#05040e",
        "--scrollbar-thumb": "linear-gradient(180deg, #2563eb 0%, #fbbf24 100%)",
      },
    },
    {
      id: "aurora",
      label: "Aurore",
      swatch: ["#02010a", "#134e4a", "#a3e635"],
      vars: {
        "--grad-fond-global": "radial-gradient(circle at 60% 0%, #115e59 0%, #1e1b4b 38%, #020106 100%)",
        "--grad-carte": "linear-gradient(145deg, #02010a 0%, #134e4a 45%, #312e81 100%)",
        "--grad-btn": "linear-gradient(145deg, #041016 0%, #134e4a 100%)",
        "--grad-btn-hover": "linear-gradient(135deg, #0f766e 0%, #0e7490 40%, #3f6212 100%)",
        "--grad-btn-active": "linear-gradient(135deg, #4338ca 0%, #15803d 50%, #a16207 100%)",
        "--bordure-vif": "rgba(163, 230, 53, 0.45)",
        "--texte-pur": "#f0fdf4",
        "--texte-secondaire": "#bbf7d0",
        "--accent-site": "#a3e635",
        "--bg": "#02010a",
        "--bg-soft": "#134e4a",
        "--panel": "#1a3d4a",
        "--panel-edge": "rgba(163, 230, 53, 0.45)",
        "--text": "#f0fdf4",
        "--text-dim": "#bbf7d0",
        "--accent": "#a3e635",
        "--bg-app": "#02010a",
        "--bg-panel": "#1a3d4a",
        "--bg-card": "#134e4a",
        "--border-subtle": "rgba(20, 184, 166, 0.4)",
        "--text-main": "#f0fdf4",
        "--text-muted": "#86efac",
        "--accent-green": "#a3e635",
        "--thead-grad": "linear-gradient(90deg, #134e4a 0%, #312e81 100%)",
        "--row-even-grad": "linear-gradient(90deg, rgba(10, 40, 40, 0.8) 0%, rgba(30, 27, 75, 0.75) 100%)",
        "--row-hover-grad": "linear-gradient(90deg, rgba(20, 184, 166, 0.35) 0%, rgba(163, 230, 53, 0.35) 100%)",
        "--input-grad": "linear-gradient(145deg, #02010a 0%, #134e4a 100%)",
        "--range-grad": "linear-gradient(90deg, #134e4a 0%, #a3e635 100%)",
        "--scrollbar-track": "#02010a",
        "--scrollbar-thumb": "linear-gradient(180deg, #14b8a6 0%, #a3e635 100%)",
      },
    },
  ];

  function addBlueTheme(id, label, colors) {
    const [bg, soft, panel, text, muted, accent, edge, button, hover] = colors;
    const vars = {
      ...THEMES[0].vars,
      "--grad-fond-global": `radial-gradient(circle at 20% 0%, ${soft} 0%, ${bg} 72%)`,
      "--grad-carte": `linear-gradient(145deg, ${panel} 0%, ${soft} 100%)`,
      "--grad-btn": `linear-gradient(145deg, ${panel} 0%, ${button} 100%)`,
      "--grad-btn-hover": `linear-gradient(135deg, ${button} 0%, ${hover} 100%)`,
      "--grad-btn-active": `linear-gradient(135deg, ${hover} 0%, ${button} 100%)`,
      "--bordure-vif": edge, "--texte-pur": text, "--texte-secondaire": muted,
      "--accent-site": accent, "--bg": bg, "--bg-soft": soft, "--panel": panel,
      "--panel-edge": edge, "--text": text, "--text-dim": muted, "--accent": accent,
      "--bg-app": bg, "--bg-panel": panel, "--bg-card": soft, "--border-subtle": edge,
      "--text-main": text, "--text-muted": muted, "--accent-green": accent,
      "--thead-grad": `linear-gradient(90deg, ${soft}, ${button})`,
      "--row-even-grad": `linear-gradient(90deg, ${panel}, ${soft})`,
      "--row-hover-grad": `linear-gradient(90deg, ${soft}, ${button})`,
      "--input-grad": `linear-gradient(145deg, ${panel}, ${soft})`,
      "--range-grad": `linear-gradient(90deg, ${soft}, ${accent})`,
      "--scrollbar-track": bg, "--scrollbar-thumb": `linear-gradient(${accent}, ${button})`
    };
    THEMES.push({ id, label, swatch: [bg, soft, accent], vars });
  }
  addBlueTheme("snow", "Blanc neige", ["#f5faff", "#e1efff", "#ffffff", "#142e49", "#365573", "#006da8", "#87abc8", "#d4e8fa", "#b8dcf5"]);
  addBlueTheme("sky", "Bleu ciel", ["#d9f1ff", "#b9e2fa", "#eef9ff", "#102e49", "#28516d", "#005f96", "#6a9cbb", "#a9d8f3", "#8bc8ed"]);
  addBlueTheme("navy", "Bleu nuit", ["#08152d", "#11294b", "#142f55", "#f0f7ff", "#b5d7f5", "#76c9ff", "#3975a8", "#193c69", "#23588f"]);
  const THEMES_BY_ID = new Map(THEMES.map((theme) => [theme.id, theme]));

  function themeById(id) {
    return THEMES_BY_ID.get(String(id || "")) || null;
  }

  function sanitizeThemeId(id) {
    return themeById(id) ? String(id) : DEFAULT_THEME;
  }

  function isNearGreyHex(hex) {
    const match = /^#?([0-9a-f]{6})$/i.exec(String(hex || "").trim());
    if (!match) return false;
    const value = parseInt(match[1], 16);
    const r = (value >> 16) & 255;
    const g = (value >> 8) & 255;
    const b = value & 255;
    return Math.abs(r - g) < 12 && Math.abs(g - b) < 12 && r > 18 && r < 235;
  }

  function readStoredThemeId(storage) {
    try {
      const direct = storage && storage.getItem(STORAGE_KEY);
      if (themeById(direct)) return sanitizeThemeId(direct);
    } catch (_error) {}
    try {
      const legacy = JSON.parse((storage && storage.getItem(LEGACY_APPEARANCE_KEY)) || "{}");
      if (legacy && themeById(legacy.site)) return sanitizeThemeId(legacy.site);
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

  function applyTheme(root, id) {
    const theme = themeById(id) || themeById(DEFAULT_THEME);
    if (root && root.dataset) root.dataset.siteTheme = theme.id;
    if (root && root.style && typeof root.style.setProperty === "function") {
      Object.entries(theme.vars).forEach(([name, value]) => {
        root.style.setProperty(name, value);
      });
    }
    return theme.id;
  }

  function themeSwatchVariables(theme) {
    const source = themeById(theme && theme.id ? theme.id : theme);
    if (!source) return {};
    return {
      "--site-swatch-a": source.swatch[0],
      "--site-swatch-b": source.swatch[1],
      "--site-swatch-c": source.swatch[2],
    };
  }

  return {
    STORAGE_KEY,
    LEGACY_APPEARANCE_KEY,
    DEFAULT_THEME,
    THEMES,
    themes: THEMES,
    themeById,
    sanitizeThemeId,
    readStoredThemeId,
    writeStoredThemeId,
    applyTheme,
    themeSwatchVariables,
    isNearGreyHex,
  };
})();
if (typeof module !== "undefined" && module.exports) module.exports = SupaChessSiteThemes;
if (typeof window !== "undefined") window.SupaChessSiteThemes = SupaChessSiteThemes;
