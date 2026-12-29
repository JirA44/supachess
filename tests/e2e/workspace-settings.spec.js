const { test, expect } = require("@playwright/test");

test("les dimensions et le verrouillage sont conservés", async ({ page }) => {
  await page.goto("/index.html");
  await page.locator("#workspace-board-size").evaluate(control => {
    control.value = "520";
    control.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await page.locator("#workspace-layout-lock").evaluate(control => control.click());
  await page.reload();
  await expect(page.locator("#workspace-board-size")).toHaveValue("520");
  await expect(page.locator("#workspace-board-size")).toBeDisabled();
  await expect(page.locator("#workspace-layout-lock")).toBeChecked();
});

test("la double touche ouvre les raccourcis", async ({ page }) => {
  await page.goto("/index.html");
  await page.keyboard.press("F2");
  await page.keyboard.press("F2");
  await expect(page.locator("[data-shortcut-window]")).toBeVisible();
});

test("les classements possèdent des liens directs et la navigation arrière fonctionne", async ({ page }) => {
  await page.goto("/leaderboards.html#classic1m");
  await expect(page.locator('[data-type="classic1m"]')).toHaveAttribute("aria-current", "page");
  await page.locator('[data-type="classic3m"]').click();
  await expect(page).toHaveURL(/#classic3m$/);
  await page.goBack();
  await expect(page.locator('[data-type="classic1m"]')).toHaveAttribute("aria-current", "page");
});
