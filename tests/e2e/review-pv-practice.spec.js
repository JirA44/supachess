const { test, expect } = require('@playwright/test');

test('practice a line, retry a legal alternative, use hints and review the result on mobile', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto('/index.html');
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
  await page.click('#sc-tab-analysis-btn');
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
  await panel.screenshot({ path: testInfo.outputPath('practice-mobile.png') });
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

test('resume an interrupted variation and keep the result after reload', async ({ page }) => {
  test.setTimeout(180000);
  await page.addInitScript(() => localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true })));
  const openLine = async () => {
    await page.goto('/index.html');
    await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
    await page.click('#sc-tab-analysis-btn');
    await page.evaluate(() => window.SupaReviewPv.show(new Chess().fen(), {
      pv: ['e2e4', 'e7e5'], scoreCp: 10, mate: null, depth: 8
    }, true));
  };
  const square = name => page.locator('[data-pv-square="' + name + '"]');
  await openLine();
  await page.click('#review-pv-practice-toggle');
  await square('e2').click();
  await square('e4').click();
  await page.reload();
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
  await page.evaluate(() => {
    localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true }));
    sessionStorage.removeItem('supachess-unassisted-game-active-v1');
    newGame({ unassisted: true });
  });
  await page.click('#sc-tab-analysis-btn');
  await page.locator('#review-pv-library summary').click();
  await page.locator('#review-pv-library-list').getByRole('button', { name: 'Reprendre' }).click();
  await expect(page.locator('#review-pv-library-status')).toContainText('Termine la partie sans aide');
  await page.click('#sc-tab-play-btn');
  await page.click('#btn-new');
  await expect.poll(() => page.evaluate(() => isUnassistedAidLockActive())).toBe(false);
  await page.click('#sc-tab-analysis-btn');
  await page.locator('#review-pv-library-list').getByRole('button', { name: 'Reprendre' }).click();
  await expect(page.locator('#review-pv-meta')).toContainText('Variante enregistrée');
  await expect(page.locator('#review-pv-position')).toContainText('Aux Noirs');
  await square('e7').click();
  await square('e5').click();
  await expect(page.locator('#review-pv-feedback')).toContainText('2/2 au premier essai');
  await page.click('#review-pv-practice-toggle');
  await expect(page.locator('#review-pv-saved-result')).toContainText('Meilleur 2/2');
  await expect(page.locator('#review-pv-resume')).toBeHidden();
});

test('library filters more than ten lines, previews and undoes removal', async ({ page }) => {
  test.setTimeout(180000);
  await page.goto('/index.html');
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
  await page.evaluate(() => {
    localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true }));
    newGame({ unassisted: false });
    const chess = new Chess();
    const fen = chess.fen();
    const entries = chess.moves({ verbose: true }).slice(0, 12).map((move, i) => {
      const progress = i % 3 === 0;
      const score = i % 2;
      return {
        key: JSON.stringify([fen, move.from + move.to]), updatedAt: 1700000000000 + i,
        completed: progress ? 0 : 1,
        progress: progress ? { index: 0, correct: 0 } : null,
        best: progress ? null : { correct: score, total: 1 },
        last: progress ? null : { correct: score, total: 1, hints: 0, differences: 0, at: 1700000000000 + i }
      };
    });
    localStorage.setItem('supachess-review-practice-v1', JSON.stringify(entries));
    window.dispatchEvent(new StorageEvent('storage', { key: 'supachess-review-practice-v1' }));
  });
  await page.click('#sc-tab-analysis-btn');
  await page.locator('#review-pv-library summary').click();
  const rows = page.locator('.review-pv-library-row');
  await expect(rows).toHaveCount(12);
  await page.selectOption('#review-pv-library-filter', 'progress');
  await expect(rows).toHaveCount(4);
  await page.selectOption('#review-pv-library-filter', 'review');
  await expect(rows).toHaveCount(4);
  await page.selectOption('#review-pv-library-sort', 'score');
  await rows.first().getByRole('button', { name: 'Explorer' }).click();
  await expect(page.locator('#review-pv-meta')).toContainText('Variante enregistrée');
  await expect(page.locator('#review-pv-position')).toContainText('Position initiale');
  await rows.first().getByRole('button', { name: 'Retirer' }).click();
  await rows.first().getByRole('button', { name: 'Confirmer le retrait' }).click();
  await expect(rows).toHaveCount(3);
  await page.click('#review-pv-library-undo');
  await expect(rows).toHaveCount(4);
  await expect(page.locator('#review-pv-library-status')).toContainText('restaurée');
});

test('targeted review resumes remaining moves without changing the full score', async ({ page }) => {
  test.setTimeout(180000);
  const enableAnalysis = async () => {
    await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
    await page.evaluate(() => {
      localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true }));
      newGame({ unassisted: false });
    });
    await page.click('#sc-tab-analysis-btn');
  };
  await page.goto('/index.html');
  await enableAnalysis();
  await page.evaluate(() => window.SupaReviewPv.show(new Chess().fen(), {
    pv: ['e2e4', 'e7e5', 'g1f3'], scoreCp: 10, mate: null, depth: 8
  }, true));
  const square = name => page.locator('[data-pv-square="' + name + '"]');
  await page.click('#review-pv-practice-toggle');
  await square('e2').click();
  await square('e4').click();
  await square('c7').click();
  await square('c5').click();
  await square('e7').click();
  await square('e5').click();
  await page.click('#review-pv-hint');
  await square('g1').click();
  await square('f3').click();
  await expect(page.locator('#review-pv-feedback')).toContainText('1/3 au premier essai');
  await page.click('#review-pv-targeted');
  await expect(page.locator('#review-pv-position')).toContainText('révision 1/2');
  await square('e7').click();
  await square('e5').click();
  await page.reload();
  await enableAnalysis();
  await page.locator('#review-pv-library summary').click();
  await page.selectOption('#review-pv-library-filter', 'review');
  await page.getByRole('button', { name: 'Consolider' }).click();
  await expect(page.locator('#review-pv-position')).toContainText('révision 1/1');
  await page.click('#review-pv-hint');
  await square('g1').click();
  await square('f3').click();
  await expect(page.locator('#review-pv-feedback')).toContainText('Révision terminée · 0/1');
  await page.click('#review-pv-targeted');
  await square('g1').click();
  await square('f3').click();
  await expect(page.locator('#review-pv-feedback')).toContainText('Révision terminée · 1/1');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('supachess-review-practice-v1'))[0]);
  expect(saved.last.correct).toBe(1);
  expect(saved.last.total).toBe(3);
  expect(saved.reviewPending).toEqual([]);
  expect(saved.reviewLast.correct).toBe(1);
  await expect(page.locator('.review-pv-library-row')).toHaveCount(0);
});
