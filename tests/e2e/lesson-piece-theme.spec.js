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
