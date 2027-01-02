const { test, expect } = require("@playwright/test");

test("les leçons reprennent le jeu de pièces choisi", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess-board-appearance-v1", JSON.stringify({ pieces: "tournament" }));
  });
  await page.goto("/book-lessons.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-piece-theme", "tournament");
  const images = await page.locator("#lesson-board .sq .piece").evaluateAll((pieces) =>
    pieces.filter((piece) => piece.parentElement.dataset.hasPiece === "true")
      .map((piece) => getComputedStyle(piece).backgroundImage));
  expect(images.length).toBeGreaterThan(2);
  expect(images.every((image) => image.includes("pieces/tournament/"))).toBe(true);
});

test("les leçons reprennent les choix distincts des blancs et des noirs", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess-board-appearance-v1", JSON.stringify({ pieces: "classic" }));
    localStorage.setItem("supachess.piece-customization.v1", JSON.stringify({ wk: "site-gothic", bk: "site-deco" }));
  });
  await page.goto("/book-lessons.html");
  await expect(page.locator("html")).toHaveAttribute("data-custom-wk", "site-gothic");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bk", "site-deco");
  await expect.poll(() => page.locator('#lesson-board [data-figure="wk"] .piece').first()
    .evaluate(el => getComputedStyle(el).backgroundImage)).toContain("site-gothic/wK.svg");
  await expect.poll(() => page.locator('#lesson-board [data-figure="bk"] .piece').first()
    .evaluate(el => getComputedStyle(el).backgroundImage)).toContain("site-deco/bK.svg");
  await page.evaluate(() => window.dispatchEvent(new StorageEvent("storage", {
    key: "supachess.piece-customization.v1", newValue: JSON.stringify({ wk: "site-sky", bk: "site-deco" })
  })));
  await expect(page.locator("html")).toHaveAttribute("data-custom-wk", "site-sky");
  await expect.poll(() => page.locator('#lesson-board [data-figure="wk"] .piece').first()
    .evaluate(el => getComputedStyle(el).backgroundImage)).toContain("site-sky/wK.svg");
});
