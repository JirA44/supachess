"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { renderPiece } = require("./generate-piece-sets.cjs");
const sets = { classic: "Classique", club: "Club", ivory: "Ivoire", tournament: "Tournoi",
  bold: "Renforcé", outline: "Contour", flat: "Épuré", carved: "Sculpté" };

function preview() {
  const cards = Object.entries(sets).map(([set, label], index) => {
    const x = 20 + (index % 2) * 484;
    const y = 72 + Math.floor(index / 2) * 174;
    const pieces = [];
    for (const [row, color] of ["w", "b"].entries()) for (const [col, kind] of [..."PNBRQK"].entries()) {
      const svg = renderPiece(set, color, kind)
        .replace(/^<svg[^>]*>/, `<g transform="translate(${col * 56} ${row * 56}) scale(.56)">`)
        .replace("</svg>", "</g>");
      pieces.push(`<rect x="${col * 56}" y="${row * 56}" width="56" height="56" fill="${(col + row) % 2 ? "#6388a8" : "#d3e2ed"}"/>`, svg);
    }
    const knight = renderPiece(set, "w", "N").replace(/^<svg[^>]*>/, '<g transform="translate(371 39) scale(.76)">').replace("</svg>", "</g>");
    return `<g transform="translate(${x} ${y})">
      <rect width="464" height="158" rx="12" fill="#223349"/>
      <text x="16" y="27" fill="#fff" font-size="19" font-weight="700">${label}</text>
      <g transform="translate(16 36)">${pieces.join("")}</g>
      <rect x="368" y="38" width="82" height="80" rx="8" fill="#6388a8"/>
      ${knight}
      <text x="409" y="137" text-anchor="middle" fill="#c6daec" font-size="12">Cavalier</text>
    </g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="988" height="778" viewBox="0 0 988 778" role="img" aria-label="Comparaison des huit jeux de pièces SupaChess">
  <rect width="988" height="778" fill="#172333"/>
  <g font-family="system-ui, sans-serif">
    <text x="20" y="32" fill="#fff" font-size="23" font-weight="700">Les huit jeux de pièces</text>
    <text x="20" y="54" fill="#c6daec" font-size="14">Blancs en haut · Noirs en bas · Pion, cavalier, fou, tour, dame, roi</text>
    ${cards.join("\n    ")}
  </g>
</svg>
`;
}

if (require.main === module) fs.writeFileSync(path.join(__dirname, "..", "assets", "pieces", "preview.svg"), preview());
module.exports = { preview };
