const { test, expect } = require("@playwright/test");

test("importe une position FEN et signale les erreurs sans modifier le plateau", async ({ page }) => {
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  const before = await page.evaluate(() => state.chess.fen());
  await page.locator("#btn-fen").evaluate((button) => button.click());
  const dialog = page.getByRole("dialog", { name: "Importer une position FEN" });
  await expect(dialog).toBeVisible();
  await dialog.locator("textarea").fill("position incorrecte");
  await dialog.getByRole("button", { name: "Charger le plateau" }).click();
  await expect(dialog.getByRole("status")).toContainText("FEN invalide");
  expect(await page.evaluate(() => state.chess.fen())).toBe(before);
  const fen = "8/8/8/8/8/4k3/8/4K2R w - - 0 1";
  await dialog.locator("textarea").fill(fen);
  await dialog.getByRole("button", { name: "Charger le plateau" }).click();
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => state.chess.fen())).toBe(fen);
});
