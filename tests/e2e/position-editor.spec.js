const { test, expect } = require("@playwright/test");

test("l’éditeur place des pièces et valide la position avant chargement", async ({ page }) => {
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  const initial = await page.evaluate(() => state.chess.fen());
  await page.locator("#btn-fen").evaluate((b) => b.click());
  await page.getByRole("button", { name: "Éditer sur un échiquier" }).click();
  const editor = page.getByRole("dialog", { name: "Éditeur de position" });
  await expect(editor.locator(".position-editor-board button")).toHaveCount(64);
  await editor.getByRole("button", { name: "Vider" }).click();
  await editor.getByRole("button", { name: "Charger cette position" }).click();
  await expect(editor.getByRole("status")).toContainText("roi");
  await editor.getByRole("button", { name: "roi blanc" }).click();
  await editor.getByRole("button", { name: "e1 · Vide", exact: true }).click();
  await editor.getByRole("button", { name: "roi noir" }).click();
  await editor.getByRole("button", { name: "e8 · Vide", exact: true }).click();
  await editor.getByRole("button", { name: "Charger cette position" }).click();
  await expect(editor).toBeHidden();
  const fen = await page.evaluate(() => state.chess.fen());
  expect(fen).not.toBe(initial);
  expect(fen.split(" ")[0]).toBe("4k3/8/8/8/8/8/8/4K3");
});
