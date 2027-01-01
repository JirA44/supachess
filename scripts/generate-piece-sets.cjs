"use strict";

const fs = require("node:fs");
const path = require("node:path");
const designs = require("./piece-designs.cjs");
const root = path.join(__dirname, "..", "assets", "pieces");
const names = { P: "Pawn", N: "Knight", B: "Bishop", R: "Rook", Q: "Queen", K: "King" };
const palettes = {
  classic: { w: ["#ffffff", "#111827"], b: ["#171b24", "#ffffff"] },
  club: { w: ["#f5f8ff", "#152139"], b: ["#162135", "#e7f2ff"] },
  ivory: { w: ["#fff1d2", "#49321e"], b: ["#30231b", "#f0d7a4"] },
  tournament: { w: ["#ffffff", "#080b12"], b: ["#080b12", "#ffffff"] },
  bold: { w: ["#ffffff", "#111827"], b: ["#101521", "#ffffff"] },
  outline: { w: ["#ffffff", "#111827"], b: ["#344154", "#ffffff"] },
  flat: { w: ["#ffffff", "#172033"], b: ["#172033", "#ffffff"] },
  carved: { w: ["#dce4ef", "#263447"], b: ["#202d40", "#dce7f5"] }
};

function renderPiece(set, color, kind) {
  const design = designs[set];
  const [fill, ink] = palettes[set][color];
  const [body, lines, features = ""] = design.pieces[kind];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${color === "w" ? "White" : "Black"} ${names[kind]}">
  <g fill="${fill}" stroke="${ink}" stroke-width="${design.stroke}" stroke-linecap="round" stroke-linejoin="round">
    ${body}
    ${design.base}
    <g fill="none" stroke-width="${design.detail}">${lines ? `<path d="${lines}"/>` : ""}</g>
    ${features.replaceAll("@ink", ink)}
  </g>
</svg>
`.replace(/\n[ \t]+\n/g, "\n");
}

if (require.main === module) {
  for (const set of Object.keys(designs)) {
    const directory = set === "classic" ? root : path.join(root, set);
    fs.mkdirSync(directory, { recursive: true });
    for (const color of ["w", "b"]) for (const kind of Object.keys(names)) {
      fs.writeFileSync(path.join(directory, color + kind + ".svg"), renderPiece(set, color, kind));
    }
  }
}

module.exports = { renderPiece };
