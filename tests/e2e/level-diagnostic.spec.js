const { test, expect } = require('@playwright/test');

test('turning the diagnostic off restores the saved move aid preferences', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('supachess-show-candidate-dots', 'false');
    localStorage.setItem('supachess-show-legal-move-dots', 'false');
    localStorage.setItem('supachess-level-diagnostic', JSON.stringify({
      active: true,
      defaultActivation: false,
      startedAt: new Date().toISOString(),
      restoreDots: false,
      restoreMoveDots: false,
    }));
  });
  await page.goto('/index.html');
  await page.locator('#sc-tab-analysis-btn').click();
  await expect(page.locator('body')).toHaveAttribute('data-engine-ready', '1', { timeout: 30000 });
  const panel = page.locator('#review-insights-panel');
  const toggle = panel.locator('[data-level-diagnostic-toggle]');
  await expect(toggle).toHaveText('Diagnostic actif — arrêter');
  await expect(page.locator('#btn-dots')).toBeDisabled();
  await expect(page.locator('#btn-move-dots')).toBeDisabled();

  const whileLocked = await page.evaluate(() => {
    boardUI.dots = [{ square: 'e4', label: '★1', quality: 'best' }];
    boardUI.legalTargets = ['e4'];
    renderBoard();
    return [document.querySelectorAll('.cdot').length, document.querySelectorAll('.legal-hint').length];
  });
  expect(whileLocked).toEqual([0, 0]);

  await toggle.click();
  await expect(page.locator('#btn-dots')).toBeEnabled();
  await expect(page.locator('#btn-move-dots')).toBeEnabled();
  await expect(page.locator('#btn-dots')).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('#btn-move-dots')).toHaveAttribute('aria-pressed', 'false');
  const restored = await page.evaluate(() => ({
    dots: boardUI.showDots,
    moveDots: boardUI.showMoveDots,
    savedDots: localStorage.getItem('supachess-show-candidate-dots'),
    savedMoveDots: localStorage.getItem('supachess-show-legal-move-dots'),
    visibleBubbles: document.querySelectorAll('.cdot').length,
    visibleLegalPoints: document.querySelectorAll('.legal-hint').length,
  }));
  expect(restored).toEqual({
    dots: false, moveDots: false, savedDots: 'false', savedMoveDots: 'false',
    visibleBubbles: 0, visibleLegalPoints: 0,
  });
});

test('level diagnostic keeps all visual aids disabled until it ends', async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem('level-diagnostic-e2e-seeded')) return;
    localStorage.clear();
    localStorage.setItem('supachess-show-candidate-dots', 'true');
    localStorage.setItem('supachess-show-legal-move-dots', 'true');
    sessionStorage.setItem('level-diagnostic-e2e-seeded', 'true');
  });
  await page.goto('/index.html');
  await page.locator('#sc-tab-analysis-btn').click();
  const panel = page.locator('#review-insights-panel');
  const toggle = panel.locator('[data-level-diagnostic-toggle]');
  await expect(toggle).toHaveText('Diagnostic actif — arrêter');
  await expect(page.locator('#level-diagnostic-banner')).toContainText('activé par défaut');
  await expect(page.locator('#level-diagnostic-banner')).toContainText('0/10');
  await expect(panel.locator('[data-level-diagnostic-status]')).toContainText('0/10');
  await expect(page.locator('#btn-dots')).toBeDisabled();
  await expect(page.locator('#btn-move-dots')).toBeDisabled();
  await expect(page.locator('#btn-evalbar-toggle')).toBeDisabled();
  await expect(page.locator('#btn-pedagogy-overlays')).toBeDisabled();
  await expect(page.locator('#btn-undo')).toContainText('0/1');
  await expect(page.locator('#level-diagnostic-banner')).toContainText('Un misclick');
  await expect(page.locator('#level-diagnostic-banner')).toContainText(/diagnostic/i);
  await expect(panel.locator('[data-level-diagnostic-status]')).toContainText('0/10');
  const hiddenHints = await page.evaluate(() => {
    boardUI.dots = [{ square: 'e4', label: '★1', quality: 'best' }];
    boardUI.legalTargets = ['e4'];
    boardUI.render(state.chess);
    return {
      bubbles: document.querySelectorAll('.cdot').length,
      legalPoints: document.querySelectorAll('.legal-hint').length,
      candidateSetting: boardUI.showDots,
      legalSetting: boardUI.showMoveDots,
    };
  });
  expect(hiddenHints).toEqual({ bubbles: 0, legalPoints: 0, candidateSetting: false, legalSetting: false });

  await page.reload();
  await page.locator('#sc-tab-analysis-btn').click();
  await expect(page.locator('#btn-dots')).toBeDisabled();
  await expect(page.locator('#btn-move-dots')).toBeDisabled();
  await expect(panel.locator('[data-level-diagnostic-status]')).toContainText('0/10');
  await page.evaluate(() => {
    const diagnostic = JSON.parse(localStorage.getItem('supachess-level-diagnostic'));
    const analysis = { version: 1, players: [{ ratedMoves: 20 }] };
    const analyzedAt = new Date(Date.parse(diagnostic.startedAt) + 1000).toISOString();
    const games = Array.from({ length: 10 }, (_, index) => ({
      id: 'diagnostic-' + index,
      pgn: 'diagnostic game ' + index,
      analysis,
      analyzedAt,
    }));
    localStorage.setItem('supachess_games', JSON.stringify(games.map(game => ({
      ...game, result: '1-0', userColor: 'w', trainingAidsUsed: false
    }))));
    refreshLevelDiagnosticProgress();
  });
  await expect(panel.locator('[data-level-diagnostic-status]')).toContainText('Diagnostic terminé sur 10 parties');
  await expect(page.locator('#btn-dots')).toBeEnabled();
  await expect(page.locator('#btn-move-dots')).toBeEnabled();
  await expect(page.locator('#btn-evalbar-toggle')).toBeEnabled();
  await expect(page.locator('#btn-dots')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#btn-move-dots')).toHaveAttribute('aria-pressed', 'true');

  await toggle.click();
  await expect(page.locator('#btn-dots')).toBeDisabled();
  await expect(toggle).toHaveText('Diagnostic actif — arrêter');
  await toggle.click();
  await expect(page.locator('#btn-dots')).toBeEnabled();
  await expect(page.locator('#btn-move-dots')).toBeEnabled();
  await expect(panel.locator('[data-level-diagnostic-status]')).toContainText('interrompu');
});
