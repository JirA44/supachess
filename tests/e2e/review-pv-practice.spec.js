const { test, expect } = require('@playwright/test');

test('practice a line, retry a legal alternative, use hints and review the result on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  await page.evaluate(() => {
    window.SupaReviewPv.show(new Chess().fen(), {
      pv: ['e2e4', 'e7e5', 'g1f3'], scoreCp: 20, mate: null, depth: 12
    }, true);
  });
  const mainFen = await page.evaluate(() => state.chess.fen());
  const panel = page.locator('#review-pv');
  const square = name => panel.locator('[data-pv-square="' + name + '"]');
  const feedback = page.locator('#review-pv-feedback');
  await panel.locator('#review-pv-practice-toggle').click();
  await expect(panel.locator('#review-pv-moves')).toBeHidden();
  await expect(panel.locator('#review-pv-position')).toContainText('Aux Blancs');
  await square('e2').click();
  await expect(square('e4')).toHaveClass(/target/);
  await square('e4').click();
  await expect(panel.locator('#review-pv-position')).toContainText('Aux Noirs');
  await square('c7').click();
  await square('c5').click();
  await expect(feedback).toContainText('Coup légal, différent');
  await panel.locator('#review-pv-hint').click();
  await expect(feedback).toContainText('e7');
  await square('e7').click();
  await square('e5').click();
  await panel.locator('#review-pv-reveal').click();
  await expect(feedback).toContainText('1/3 au premier essai');
  await expect(feedback).toContainText('1 écart');
  await expect(feedback).toContainText('2 indice');
  expect(await page.evaluate(() => state.chess.fen())).toBe(mainFen);
  await panel.locator('#review-pv-restart').click();
  await expect(panel.locator('#review-pv-position')).toContainText('demi-coup 1/3');
  await panel.locator('#review-pv-practice-toggle').click();
  await expect(panel.locator('#review-pv-moves')).toBeVisible();
});

test('promotion choices and keyboard navigation work in practice', async ({ page }) => {
  test.setTimeout(90000);
  await page.addInitScript(() => localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true })));
  await page.goto('/index.html');
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
  await page.click('#sc-tab-analysis-btn');
  await page.evaluate(() => window.SupaReviewPv.show(
    '8/P6k/8/8/8/8/7K/8 w - - 0 42', { pv: ['a7a8n'], depth: 8, scoreCp: 0, mate: null }, true));
  await expect(page.locator('#review-pv')).toBeVisible();
  await page.click('#review-pv-practice-toggle');
  const square = name => page.locator('[data-pv-square="' + name + '"]');
  await square('a8').focus();
  await page.keyboard.press('ArrowDown');
  await expect(square('a7')).toBeFocused();
  await page.keyboard.press('Enter');
  await square('a8').click();
  await expect(page.locator('#review-pv-promotion')).toBeVisible();
  await page.locator('#review-pv-promotion').getByRole('button', { name: 'Cavalier' }).click();
  await expect(page.locator('#review-pv-feedback')).toContainText('1/1 au premier essai');
});
