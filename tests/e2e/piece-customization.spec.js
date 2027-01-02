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
  for (const theme of ["site-white", "site-sky", "site-night", "site-gothic", "site-deco"]) {
    await page.locator('#piece-theme-options [data-theme="' + theme + '"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-piece-theme", theme);
    await expect.poll(() => page.locator('#board .sq[data-figure="wn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
      .toContain(theme + "/wN.svg");
  }
  await page.locator(".piece-customizer > summary").click();
  await page.locator('.piece-catalog-categories [data-piece="n"]').click();
  await page.locator(".piece-catalog-item").getByText("Site · Bleu ciel", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-custom-wn", "site-sky");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bn", "site-sky");
  await expect.poll(() => page.locator('#board .sq[data-figure="wn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-sky/wN.svg");
  await expect.poll(() => page.locator('#board .sq[data-figure="wp"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-deco/wP.svg");
  await page.locator('.piece-catalog-categories [data-mode="w"]').click();
  await page.locator(".piece-catalog-item").getByText("Gothique", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-custom-wn", "site-gothic");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bn", "site-sky");
  await expect.poll(() => page.locator('#board .sq[data-figure="wn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-gothic/wN.svg");
  await expect.poll(() => page.locator('#board .sq[data-figure="bn"] .piece').first().evaluate(el => getComputedStyle(el).backgroundImage))
    .toContain("site-sky/bN.svg");
  await expect(page.locator(".piece-catalog-preview img")).toHaveCount(12);
  await page.screenshot({ path: testInfo.outputPath("piece-customization-desktop.png") });
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-custom-wn", "site-gothic");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bn", "site-sky");
  await expect(page.locator("html")).toHaveAttribute("data-site-theme", "navy");
  await page.setViewportSize({ width: 375, height: 812 });
  await page.locator("#sc-tab-settings-btn").click();
  await page.locator("#appearance-panel > summary").click();
  await page.locator(".piece-customizer > summary").click();
  await page.locator('.piece-catalog-categories [data-mode="b"]').click();
  await page.locator('.piece-catalog-categories [data-piece="q"]').click();
  await page.locator(".piece-catalog-item").getByText("Art déco", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-custom-bq", "site-deco");
  await expect(page.locator("html")).not.toHaveAttribute("data-custom-wq", /.+/);
  await page.screenshot({ path: testInfo.outputPath("piece-customization-mobile.png") });
  await page.getByRole("button", { name: "Réinitialiser les pièces personnalisées" }).click();
  await expect(page.locator("html")).not.toHaveAttribute("data-custom-wn", /.+/);
  await expect(page.locator("html")).not.toHaveAttribute("data-custom-bn", /.+/);
});

test("les anciens choix communs sont repris pour chaque couleur", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess-level-diagnostic", JSON.stringify({ active: false, completed: true }));
    localStorage.setItem("supachess.piece-customization.v1", JSON.stringify({ q: "carved", n: "site-sky", wn: "site-gothic" }));
  });
  await page.goto("/index.html");
  await expect(page.locator("html")).toHaveAttribute("data-custom-wq", "carved");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bq", "carved");
  await expect(page.locator("html")).toHaveAttribute("data-custom-wn", "site-gothic");
  await expect(page.locator("html")).toHaveAttribute("data-custom-bn", "site-sky");
});
