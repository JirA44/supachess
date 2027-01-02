const { test, expect } = require("@playwright/test");
const fs = require("node:fs");
const path = require("node:path");
const sets = { classic: "Classique", club: "Club", ivory: "Ivoire", tournament: "Tournoi",
  bold: "Renforcé", outline: "Contour", flat: "Épuré", carved: "Sculpté",
  "site-white": "Site · Blanc", "site-sky": "Site · Bleu ciel", "site-night": "Site · Bleu nuit",
  "site-gothic": "Gothique", "site-deco": "Art déco" };

test("les treize jeux restent lisibles à plusieurs tailles", async ({ page }, testInfo) => {
  const cards = [];
  for (const [set, label] of Object.entries(sets)) {
    const rows = [];
    for (const size of [56, 32, 24]) for (const color of ["w", "b"]) {
      const cells = [..."PNBRQK"].map((kind, i) => {
        const svg = fs.readFileSync(path.join(__dirname, "../../assets/pieces", set === "classic" ? "" : set, color + kind + ".svg"));
        return `<span style="background:${i % 2 ? "#6388a8" : "#d3e2ed"}"><img width="${size}" height="${size}" alt="${color}${kind}" src="data:image/svg+xml;base64,${svg.toString("base64")}"></span>`;
      }).join("");
      rows.push(`<div class="row"><small>${size}px · ${color === "w" ? "Blancs" : "Noirs"}</small><div>${cells}</div></div>`);
    }
    cards.push(`<section><h2>${label}</h2>${rows.join("")}</section>`);
  }
  await page.setViewportSize({ width: 960, height: 1100 });
  await page.setContent(`<!doctype html><html lang="fr"><style>
    body{margin:20px;background:#172333;color:#fff;font:14px system-ui}
    main{display:grid;grid-template-columns:repeat(2, minmax(0,1fr));gap:16px}
    section{padding:14px;background:#223349;border-radius:12px}
    h2{margin:0 0 8px;font-size:20px} small{color:#c6daec;display:block;margin:4px 0}
    .row div{display:flex} span,img{display:block}
  </style><main>${cards.join("")}</main></html>`, { waitUntil: "domcontentloaded" });
  const images = page.locator("img");
  await expect(images).toHaveCount(468);
  await expect.poll(() => images.evaluateAll(nodes => nodes.every(img => img.complete && img.naturalWidth > 0))).toBe(true);
  await page.screenshot({ path: testInfo.outputPath("pieces-gallery.png"), fullPage: true });
});

test("le plateau utilise le dessin du jeu sélectionné", async ({ page }) => {
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await expect.poll(() => page.evaluate(() => !!window.SupaAppearanceSettings), { timeout: 30000 }).toBe(true);
  for (const set of Object.keys(sets)) {
    await page.evaluate(id => window.SupaAppearanceSettings.setPieces(id), set);
    await expect(page.locator("html")).toHaveAttribute("data-piece-theme", set);
    const knight = page.locator("#board [data-figure=wn] .piece").first();
    const folder = set === "classic" ? "/pieces/wN.svg" : `/pieces/${set}/wN.svg`;
    await expect.poll(() => knight.evaluate(el => getComputedStyle(el).backgroundImage)).toContain(folder);
  }
  await page.locator("#btn-fen").evaluate(button => button.click());
  await page.getByRole("button", { name: "Éditer sur un échiquier" }).click();
  await expect(page.locator(".position-editor-palette img").first()).toHaveAttribute("src", /pieces\/site-deco\/wP\.svg/);
});
