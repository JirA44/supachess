const { test, expect } = require("@playwright/test");

test("site palettes and individual piece drawings persist and appear on the board", async ({ page }, testInfo) => {
  await page.addInitScript(() => localStorage.setItem("supachess-level-diagnostic", JSON.stringify({ active: false, completed: true })));
  await page.goto("/index.html");
  await page.waitForLoadState("load");
  await page.locator("#sc-tab-settings-btn").click();
  await page.locator("#appearance-panel > summary").click();
  for (const theme of ["snow", "sky", "navy"]) {
    await page.locator('#site-theme-options [data-theme="' + theme + '"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-site-theme", theme);
  }
  for (const theme of ["site-white", "site-sky", "site-night"]) {
    await page.locator('#piece-theme-options [data-theme="' + theme + '"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-piece-theme", theme);
    await expect.poll(() => page.locator('#board .sq[data-figure="wn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
      .toContain(theme + "/wN.svg");
  }
  await page.locator(".piece-customizer summary").click();
  await page.locator('.piece-catalog-categories [data-piece="n"]').click();
  await page.locator(".piece-catalog-item").getByText("Site · Bleu ciel", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-custom-n", "site-sky");
  await expect.poll(() => page.locator('#board .sq[data-figure="wn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-sky/wN.svg");
  await expect.poll(() => page.locator('#board .sq[data-figure="wp"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-night/wP.svg");
  await page.screenshot({ path: testInfo.outputPath("piece-customization-desktop.png") });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-custom-n", "site-sky");
  await expect(page.locator("html")).toHaveAttribute("data-site-theme", "navy");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#sc-tab-settings-btn").click();
  await page.locator("#appearance-panel > summary").click();
  await page.locator(".piece-customizer summary").click();
  await page.screenshot({ path: testInfo.outputPath("piece-customization-mobile.png") });
  await page.getByRole("button", { name: "Réinitialiser les pièces personnalisées" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-custom-n", /.+/);
});
