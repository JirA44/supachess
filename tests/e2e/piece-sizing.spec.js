const { test, expect } = require("@playwright/test");
const fs = require("node:fs");

test("les pièces suivent les cases sur mobile et ordinateur", async ({ page }) => {
  fs.mkdirSync("screenshots/piece-sizing", { recursive: true });
  for (const viewport of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    await page.setViewportSize(viewport);
    await page.goto("/index.html", { waitUntil: "domcontentloaded" });
    for (const theme of ["flat", "outline", "club", "ivory"]) {
      await page.evaluate((theme) => { document.documentElement.dataset.pieceTheme = theme; }, theme);
      const sizes = await page.locator("#board .sq .piece").evaluateAll((pieces) => pieces
        .filter((piece) => piece.parentElement.dataset.hasPiece === "true")
        .map((piece) => {
          const cell = piece.parentElement.getBoundingClientRect();
          const box = piece.getBoundingClientRect();
          return { width: box.width / cell.width, height: box.height / cell.height,
            center: Math.abs((box.left + box.right - cell.left - cell.right) / 2) };
        }));
      expect(sizes).toHaveLength(32);
      for (const size of sizes) {
        expect(size.width).toBeCloseTo(0.88, 1);
        expect(size.height).toBeCloseTo(0.88, 1);
        expect(size.center).toBeLessThan(1);
      }
      await page.locator("#board").screenshot({ path: `screenshots/piece-sizing/${viewport.width}-${theme}.png` });
    }
  }
});
