const { test, expect } = require("@playwright/test");

test("les jeux classique et tournoi affichent leurs pièces et persistent", async ({ page }) => {
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  for (const theme of ["classic", "tournament"]) {
    const choice = page.locator('#piece-theme-options [data-theme="' + theme + '"]');
    await expect(choice.locator("img")).toHaveCount(2);
    await choice.evaluate((button) => button.click());
    await expect(page.locator("html")).toHaveAttribute("data-piece-theme", theme);
    const figures = await page.locator("#board .sq .piece").evaluateAll((pieces) =>
      pieces.filter((piece) => piece.parentElement.dataset.hasPiece === "true")
        .map((piece) => getComputedStyle(piece).backgroundImage));
    expect(figures).toHaveLength(32);
    expect(figures.every((image) => image.includes("pieces/"))).toBe(true);
    if (theme === "tournament") expect(figures.every((image) => image.includes("tournament/"))).toBe(true);
  }
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveAttribute("data-piece-theme", "tournament");
});
