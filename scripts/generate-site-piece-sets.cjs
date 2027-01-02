"use strict";
// Génère les pièces originales de la palette du site et leur feuille de style.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const kinds = ["P", "N", "B", "R", "Q", "K"];
const names = { P: "Pion", N: "Cavalier", B: "Fou", R: "Tour", Q: "Dame", K: "Roi" };
const sets = {
  "site-white": {
    colors: [
      { top: "#ffffff", bottom: "#d5dfe6", edge: "#243444", detail: "#526677" },
      { top: "#637486", bottom: "#293745", edge: "#14232f", detail: "#dce9f2" }
    ],
    base: "M25 75 Q50 69 75 75 L80 82 V88 H20 V82 Z",
    shapes: {
      P: "M35 74 Q41 65 42 54 Q34 49 34 39 A16 16 0 1 1 66 39 Q66 49 58 54 Q59 65 65 74 Z",
      N: "M28 75 Q30 59 43 48 L36 48 Q25 55 21 47 Q18 40 29 31 L39 23 L41 12 L49 20 L57 13 Q76 21 76 43 Q76 60 68 75 Z",
      B: "M32 75 Q42 62 43 53 Q31 47 34 36 Q36 26 50 13 Q65 25 66 37 Q69 48 57 53 Q58 65 68 75 Z",
      R: "M29 75 L34 42 L27 37 V20 Q27 17 31 17 H38 V28 H45 V17 H55 V28 H62 V17 H69 Q73 17 73 21 V37 L66 42 L71 75 Z",
      Q: "M29 75 Q38 62 36 49 L24 29 L39 37 L40 19 L50 35 L60 19 L61 37 L76 29 L64 49 Q62 62 71 75 Z",
      K: "M32 75 Q41 60 37 50 Q26 46 29 37 Q31 29 41 29 H46 V23 H39 V16 H46 V9 H54 V16 H61 V23 H54 V29 H59 Q69 29 71 37 Q74 46 63 50 Q59 61 68 75 Z"
    },
    details: {
      P: "M40 53 Q50 57 60 53", N: "M54 26 Q66 34 66 48 M51 32 Q60 40 60 52",
      B: "M48 23 L57 37 M39 49 Q50 54 61 49", R: "M34 38 H66 M38 46 H62",
      Q: "M35 48 Q50 53 65 48", K: "M37 48 Q50 53 63 48"
    },
    eye: "M34 34 Q38 30 42 34 Q38 38 34 34 Z"
  },
  "site-sky": {
    colors: [
      { top: "#ffffff", bottom: "#c5eafb", edge: "#235778", detail: "#4385a5" },
      { top: "#a2e3ff", bottom: "#279bd3", edge: "#154a70", detail: "#e5f8ff" }
    ],
    base: "M27 73 H73 L82 82 L78 89 H22 L18 82 Z",
    shapes: {
      P: "M35 74 L43 55 L36 47 V35 L43 27 H57 L64 35 V47 L57 55 L65 74 Z",
      N: "M26 74 L34 56 L45 46 L33 49 L22 45 L24 36 L39 25 L44 13 L51 20 L60 11 L72 25 L78 44 L72 60 L67 74 Z",
      B: "M31 74 L42 55 L32 43 L35 32 L50 13 L65 32 L68 43 L58 55 L69 74 Z",
      R: "M28 74 L34 42 L27 35 V18 H37 V28 H45 V18 H55 V28 H63 V18 H73 V35 L66 42 L72 74 Z",
      Q: "M28 74 L34 50 L23 27 L39 36 L43 18 L50 32 L57 18 L61 36 L77 27 L66 50 L72 74 Z",
      K: "M31 74 L40 53 L30 44 L33 34 L45 30 V24 H39 V17 H46 V10 H54 V17 H61 V24 H55 V30 L67 34 L70 44 L60 53 L69 74 Z"
    },
    details: {
      P: "M36 45 L50 50 L64 45 M43 59 H57", N: "M55 23 L68 37 L61 54 M43 53 L56 48",
      B: "M46 24 L57 40 M37 44 L50 49 L63 44", R: "M33 35 L50 40 L67 35 M38 47 H62",
      Q: "M34 48 L50 53 L66 48", K: "M34 43 L50 49 L66 43"
    },
    eye: "M33 34 L42 31 L39 37 Z"
  },
  "site-night": {
    colors: [
      { top: "#f0f8ff", bottom: "#aec7e1", edge: "#233b5d", detail: "#46688f" },
      { top: "#305c9b", bottom: "#10254a", edge: "#081832", detail: "#8fc6ff" }
    ],
    base: "M29 72 H71 L75 78 H79 L82 85 L78 90 H22 L18 85 L21 78 H25 Z",
    shapes: {
      P: "M35 73 L42 53 L38 49 L34 39 L39 29 L50 24 L61 29 L66 39 L62 49 L58 53 L65 73 Z",
      N: "M27 73 L34 57 L46 46 L32 50 L22 45 L23 37 L38 28 L42 16 L49 20 L57 10 L63 19 L71 23 L78 41 L75 56 L66 73 Z",
      B: "M32 73 L41 54 L35 48 L32 38 L39 29 L50 12 L61 29 L68 38 L65 48 L59 54 L68 73 Z",
      R: "M29 73 L35 43 L28 37 V20 H37 V27 H44 V16 H56 V27 H63 V20 H72 V37 L65 43 L71 73 Z",
      Q: "M30 73 L36 49 L25 29 L37 34 L42 18 L50 32 L58 18 L63 34 L75 29 L64 49 L70 73 Z",
      K: "M32 73 L40 52 L31 45 L32 36 L42 31 L46 31 V24 H40 V17 H46 V9 H54 V17 H60 V24 H54 V31 L58 31 L68 36 L69 45 L60 52 L68 73 Z"
    },
    details: {
      P: "M38 40 L50 45 L62 40 M46 55 L42 69", N: "M55 23 L68 39 L62 57 M49 53 L58 48 L54 65",
      B: "M46 24 L57 41 M36 40 L50 47 L64 40", R: "M33 36 L50 41 L67 36 M42 47 L39 69 M58 47 L61 69",
      Q: "M35 47 L50 52 L65 47 M45 56 L42 69 M55 56 L58 69", K: "M34 42 L50 48 L66 42 M45 55 L42 69 M55 55 L58 69"
    },
    eye: "M33 35 L42 32 L38 38 Z"
  }
};

let css = "/* Généré par scripts/generate-site-piece-sets.cjs */\n";
for (const [id, set] of Object.entries(sets)) {
  const dir = path.join(root, "assets", "pieces", id);
  fs.mkdirSync(dir, { recursive: true });
  css += `:root[data-piece-theme="${id}"] .board .sq .piece { left: 6%; top: 6%; width: 88%; height: 88%; background: var(--figure) center / contain no-repeat; color: transparent !important; -webkit-text-fill-color: transparent !important; -webkit-text-stroke: 0 !important; text-shadow: none !important; filter: var(--piece-edge, drop-shadow(0 1px 1px #0008)); }\n`;
  for (const [side, palette] of [["w", set.colors[0]], ["b", set.colors[1]]]) {
    for (const kind of kinds) {
      const file = side + kind + ".svg";
      const detail = kind === "N" ? `<path d="${set.eye}" fill="${palette.detail}" stroke="none"/>` : "";
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${names[kind]} ${side === "w" ? "blanc" : "noir"}">
  <defs><linearGradient id="body" x1="0" y1="0" x2=".8" y2="1"><stop stop-color="${palette.top}"/><stop offset="1" stop-color="${palette.bottom}"/></linearGradient></defs>
  <g stroke="${palette.edge}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round" fill="url(#body)">
    <path d="${set.shapes[kind]}"/><path d="${set.base}"/>
    <path d="M27 82 H73" fill="none" stroke="${palette.detail}" stroke-width="2"/>
    <path d="${set.details[kind]}" fill="none" stroke="${palette.detail}" stroke-width="2.4"/>${detail}
  </g>
</svg>\n`;
      fs.writeFileSync(path.join(dir, file), svg);
      css += `:root[data-piece-theme="${id}"] .board [data-figure=${side}${kind.toLowerCase()}] { --figure: url(../assets/pieces/${id}/${file}?v=1); }\n`;
    }
  }
}
fs.writeFileSync(path.join(root, "css", "site-piece-themes.css"), css);
const allThemes = ["classic", "tournament", "club", "ivory", "bold", "outline", "flat", "carved", ...Object.keys(sets)];
let custom = "/* Généré par scripts/generate-site-piece-sets.cjs */\n";
for (const theme of allThemes) {
  const folder = theme === "classic" ? "" : theme + "/";
  for (const kind of kinds) for (const side of ["w", "b"]) {
    custom += `:root[data-piece-theme][data-custom-${kind.toLowerCase()}="${theme}"] .board [data-figure=${side}${kind.toLowerCase()}] { --figure: url(../assets/pieces/${folder}${side}${kind}.svg?v=3); }\n`;
  }
}
fs.writeFileSync(path.join(root, "css", "piece-customizations.css"), custom);
