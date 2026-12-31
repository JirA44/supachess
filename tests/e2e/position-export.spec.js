const { test, expect } = require("@playwright/test");

test("exporte la position et la partie du plateau", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess-level-diagnostic", '{"active":false,"endedEarly":true}');
    Object.defineProperty(navigator, "clipboard", { value: {
      writeText: async (text) => { window.copiedPosition = text; }
    } });
  });
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  const expected = await page.evaluate(() => ({ fen: state.chess.fen(), pgn: state.chess.pgn() || "*" }));
  await page.locator("#btn-position-export").click();
  const dialog = page.locator(".position-export-dialog[open]");
  await expect(dialog).toBeVisible();
  await expect(dialog.locator("textarea")).toHaveValue(expected.fen);
  await dialog.getByRole("button", { name: "Partie PGN" }).click();
  await expect(dialog.locator("textarea")).toHaveValue(expected.pgn);
  await dialog.getByRole("button", { name: "Copier" }).click();
  await expect(dialog.getByRole("status")).toHaveText("Texte copié.");
  expect(await page.evaluate(() => window.copiedPosition)).toBe(expected.pgn);
  await dialog.getByRole("button", { name: "Fermer" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator("#btn-position-export")).toBeFocused();
});
