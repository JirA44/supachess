"use strict";

// Draw the two vector sets from the same 100 × 100 coordinate system.
const fs = require("node:fs");
const path = require("node:path");
const root = path.join(__dirname, "..", "assets", "pieces");
const names = { P: "Pawn", N: "Knight", B: "Bishop", R: "Rook", Q: "Queen", K: "King" };
const base = '<path d="M25 76h50l5 7v5H20v-5z"/>';
const shapes = {
  P: [
    '<circle cx="50" cy="29" r="10"/>',
    '<path d="M41 42h18l-3 8c0 9 5 17 12 23l3 4H29l3-4c7-6 12-14 12-23z"/>',
    '<path d="M39 49h22"/>'
  ],
  N: [
    '<path d="M27 77c2-9 7-16 15-22l-9-3-7 5c-4 2-9-2-10-7-1-4 2-8 6-11l12-11 5-5-3-11c0-3 2-4 4-2l9 10 5-7c2-3 4-2 5 1l2 9c11 5 18 15 19 28 1 9-2 17-7 25z"/>',
    '<ellipse cx="39" cy="34" rx="3.1" ry="2.6" fill="INK" stroke="none"/><circle cx="24" cy="47" r="2" fill="INK" stroke="none"/>',
    '<path d="M28 52c4-1 7-3 10-6m17-18c11 7 17 19 17 32m-12-9 7 7"/>'
  ],
  B: [
    '<path d="M50 10c-5 8-17 16-17 27 0 7 4 12 11 16l-4 12-10 12h40L60 65l-4-12c7-4 11-9 11-16 0-11-12-19-17-27z"/>',
    '<path d="m45 29 13 14m-17 18h18"/>'
  ],
  R: [
    '<path d="M23 15h13v11h8V15h12v11h8V15h13v21l-8 8v22l8 11H23l8-11V44l-8-8z"/>',
    '<path d="M31 38h38M38 47v17m24-17v17M29 72h42"/>'
  ],
  Q: [
    '<path d="m23 26 14 17 12-23 13 23 15-17-6 28-8 14 10 9H27l10-9-8-14z"/>',
    '<circle cx="23" cy="23" r="4.3"/><circle cx="49" cy="15" r="4.3"/><circle cx="77" cy="23" r="4.3"/>',
    '<path d="M31 53h38M37 67h26"/>'
  ],
  K: [
    '<path d="M45 8h10v10h10v9H55v12H45V27H35v-9h10z"/><path d="M43 35h14v15H43z"/>',
    '<path d="M35 42c-8 6-10 15-7 23l-4 12h52l-4-12c3-8 1-17-7-23l-10 5H45z"/>',
    '<path d="M32 64h36"/>'
  ]
};

function render(kind, color, tournament) {
  const white = color === "w";
  const fill = white ? "#ffffff" : "#171b24";
  const ink = white ? "#111827" : "#ffffff";
  const stroke = tournament ? 4.8 : 4;
  const [body, ...details] = shapes[kind];
  // Knight and queen have multiple filled shapes before their line details.
  const content = kind === "N" ? [body, base, details[0],
    `<g fill="none" stroke-width="${tournament ? 3.4 : 2.8}">${details[1]}</g>`]
    : kind === "P" || kind === "Q" || kind === "K"
      ? [body, details[0], base, `<g fill="none" stroke-width="${tournament ? 3.4 : 2.8}">${details[1]}</g>`]
      : [body, base, `<g fill="none" stroke-width="${tournament ? 3.4 : 2.8}">${details[0]}</g>`];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="${white ? "White" : "Black"} ${names[kind]}">
  <g fill="${fill}" stroke="${ink}" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">
    ${content.join("\n    ").replaceAll("INK", ink)}
  </g>
</svg>
`;
}

for (const tournament of [false, true]) {
  const directory = tournament ? path.join(root, "tournament") : root;
  for (const color of ["w", "b"]) for (const kind of Object.keys(names)) {
    fs.writeFileSync(path.join(directory, color + kind + ".svg"), render(kind, color, tournament));
  }
}
