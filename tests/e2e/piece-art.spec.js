const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");

test("les deux jeux de pièces restent lisibles à plusieurs tailles", async ({ page }, testInfo) => {
  const rows = [];
  for (const set of ["", "tournament/"]) {
    for (const size of [64, 32, 24]) {
      for (const color of ["w", "b"]) {
        const cells = [..."PNBRQK"].map((kind, i) => {
          const svg = fs.readFileSync(path.join(__dirname, "../../assets/pieces", set, color + kind + ".svg"));
          return `<span style="background:${i % 2 ? "#6388a8" : "#d3e2ed"}"><img width="${size}" height="${size}" alt="${color}${kind}" src="data:image/svg+xml;base64,${svg.toString("base64")}"></span>`;
        }).join("");
        rows.push(`<section><label>${set ? "Tournoi" : "Classique"} · ${size}px · ${color === "w" ? "Blancs" : "Noirs"}</label><div>${cells}</div></section>`);
      }
    }
  }
  await page.setViewportSize({ width: 720, height: 1100 });
  await page.setContent(`<!doctype html><html lang="fr"><style>
    body{margin:20px;background:#172333;color:#fff;font:14px system-ui}
    section{margin:8px 0} label{display:block;margin-bottom:3px}
    section div{display:flex} span,img{display:block}
  </style>${rows.join("")}</html>`, { waitUntil: "domcontentloaded" });
  const images = page.locator("img");
  await expect(images).toHaveCount(72);
  await expect.poll(() => images.evaluateAll(nodes => nodes.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("pieces-gallery.png"), fullPage: true });
});
