const { test, expect } = require('@playwright/test');

test('anciennes pages learn redirigent vers les leçons', async ({ page }) => {
  await page.goto('/learn-progressive.html');
  await expect(page).toHaveURL(/book-lessons\.html/);
  await expect(page.locator('main, .book-lessons, #book-lessons').first()).toBeVisible();

  await page.goto('/learn-moves.html');
  await expect(page).toHaveURL(/book-lessons\.html/);
});

test('page principale et navigation de base', async ({ page }) => {
  await page.goto('/index.html');
  await expect(page.locator('#board')).toBeVisible();
  await expect(page.getByRole('link', { name: /Leçons|Académie/i }).first()).toBeVisible();
  await expect(page.getByRole('link', { name: /Apprendre à compter/ })).toHaveCount(0);
});
