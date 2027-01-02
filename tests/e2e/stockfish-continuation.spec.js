const { test, expect } = require('@playwright/test');

test('real Stockfish mate can be explored and practiced without changing the game', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => localStorage.setItem('supachess-level-diagnostic', JSON.stringify({ active: false, completed: true })));
  await page.goto('/index.html');
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 90000 });
  await page.click('#sc-tab-analysis-btn');

  const result = await page.evaluate(async () => {
    const position = new Chess();
    for (const move of ['f3', 'e5', 'g4']) position.move(move);
    const fen = position.fen();
    const analysis = await state.engine.analyze({ fen, movetime: 1000, multipv: 1 });
    const line = analysis.lines[0];
    const mainFen = state.chess.fen();
    window.SupaReviewPv.show(fen, line, false);
    return { bestmove: analysis.bestmove, mate: line.mate, pv: line.pv, mainFen };
  });
  expect(result.bestmove).toBe('d8h4');
  expect(result.mate).toBe(1);
  expect(result.pv[0]).toBe('d8h4');
  await expect(page.locator('#review-pv-meta')).toContainText('Mat annoncé pour les Noirs en 1 coup');
  await expect(page.locator('#review-pv-moves')).toContainText('Qh4#');
  await page.locator('#review-pv-practice-toggle').click();
  await page.locator('[data-pv-square="d8"]').click();
  await page.locator('[data-pv-square="h4"]').click();
  await expect(page.locator('#review-pv-feedback')).toContainText('1/1');
  expect(await page.evaluate(() => state.chess.fen())).toBe(result.mainFen);

  const next = await page.evaluate(async () => {
    const position = new Chess();
    const analysis = await state.engine.analyze({ fen: position.fen(), movetime: 500, multipv: 1 });
    const uci = analysis.lines[0].pv[0];
    const legal = position.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    return { bestmove: analysis.bestmove, uci, legal: Boolean(legal) };
  });
  expect(next.legal).toBe(true);
  expect(next.bestmove).toBe(next.uci);
});
