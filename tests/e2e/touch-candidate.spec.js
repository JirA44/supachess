const { test, expect } = require("@playwright/test");

test("une note candidate ouvre son détail au toucher sans jouer", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 375, height: 812 }, hasTouch: true });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("supachess-level-diagnostic", '{"active":false,"endedEarly":true}'));
  await page.goto("/index.html", { waitUntil: "domcontentloaded" });
  await expect(page.locator("body")).toHaveAttribute("data-engine-ready", "1", { timeout: 100000 });
  await page.evaluate(() => {
    const dots = [{ square: "e4", label: "10!", evaluation: "+0.15", quality: "best", san: "e4" }];
    // Keep this fixture stable while the background engine finishes its search.
    Object.defineProperty(boardUI, "dots", { configurable: true, get: () => dots, set: () => {} });
    boardUI.render(state.chess);
  });
  const badge = page.locator('#board .sq[data-square="e4"] .cdot').first();
  await badge.tap();
  const detail = page.locator("#candidate-move-tooltip");
  await expect(detail).toBeVisible();
  await expect(detail).toContainText("e4");
  await expect(detail).toContainText("10!");
  await badge.tap();
  await expect(detail).toBeHidden();
  await context.close();
});
