const { test, expect } = require('@playwright/test');

test('shows a time-sensitive FIDE-like estimate and gives the opponent the selected search time', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('body').getAttribute('data-engine-ready'), { timeout: 120000 }).toBe('1');

  const estimates = await page.evaluate(() => {
    const elo = document.getElementById('sel-elo');
    const time = document.getElementById('sel-movetime');
    elo.value = '0';
    time.value = '3000';
    updateOpponentFideEstimate();
    const deep = document.getElementById('opponent-fide-estimate').textContent;
    time.value = '800';
    updateOpponentFideEstimate();
    const quick = document.getElementById('opponent-fide-estimate').textContent;
    return { deep, quick };
  });
  expect(estimates.deep).toContain('3 500 Elo FIDE-like');
  expect(estimates.deep).toContain('3 s');
  expect(estimates.quick).toContain('3 430 Elo FIDE-like');
  expect(estimates.quick).toContain('0,8 s');
  expect(estimates.quick).not.toBe(estimates.deep);

  const engineTimes = await page.evaluate(async () => {
    document.getElementById('sel-elo').value = '0';
    document.getElementById('sel-movetime').value = '3000';
    const times = [];
    state.engine.analyze = async (options) => {
      times.push(options.movetime);
      const move = new Chess(options.fen).moves({ verbose: true })[0];
      const uci = move.from + move.to + (move.promotion || '');
      const line = { multipv: 1, depth: 8, scoreCp: 0, mate: null, pv: [uci] };
      return { bestmove: uci, lines: [line] };
    };
    window.startTurn = () => {};
    state.userColor = 'b';
    state.chess = new Chess();
    state.phase = 'userTurn';
    state.pendingMove = null;
    state.fenHistory = [fenKey(state.chess.fen())];
    state.evalHistory = [];
    state.accuracy = { w: [], b: [], pendingEngine: null };
    await playEngineMove();
    return times;
  });
  expect(engineTimes).toContain(1200); // Fast baseline used to grade the opponent's move.
  expect(engineTimes).toContain(3000); // Selected deep think time used for the opponent move.
  expect(errors).toEqual([]);
});


test('offers 50-point FIDE-like levels up to the UCI limit and reports the running-accuracy change', async ({ page }) => {
  await page.goto('/index.html');
  const levels = await page.locator('#sel-elo option').evaluateAll(options =>
    options.map(option => Number(option.value)).filter(value => value >= 2400 && value <= 3450)
  );
  expect(levels).toEqual([...Array.from({ length: 16 }, (_, index) => 2400 + index * 50), 3190]);
  await expect(page.locator("#sel-elo option[value=\"3190\"]")).toContainText(/3[  ]190/);
  await expect(page.locator(".opponent-fide-note")).toContainText("plafonné à 3 190");

  const result = await page.evaluate(() => {
    state.accuracy = { w: [], b: [], pendingEngine: null, lastMove: null };
    recordAccuracy('w', 0, -100);
    const previousAverage = avgAccuracy(state.accuracy.w);
    recordAccuracy('w', 0, -300);
    return {
      previousAverage,
      average: avgAccuracy(state.accuracy.w),
      delta: state.accuracy.lastMove.delta,
      badge: document.getElementById('accuracy-badge').textContent
    };
  });
  expect(result.delta).toBeCloseTo(result.average - result.previousAverage, 10);
  expect(result.badge).toContain('précision moyenne sur ce demi-coup');
  const deltaText = Math.abs(result.delta).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  expect(result.badge).toContain('−' + deltaText + '%');
});


test('offers gradual engine levels and reports only observed accuracy for the selected setting', async ({ page }) => {
  await page.goto('/index.html');
  const levels = await page.locator('#sel-elo option').evaluateAll(options =>
    options.map(option => Number(option.value)).filter(value => value >= 1400 && value <= 3450)
  );
  expect(levels).toEqual([
    1400,1500,1600,1700,1800,1900,2000,2100,2200,2300,
    2400,2450,2500,2550,2600,2650,2700,2750,2800,2850,2900,2950,3000,3050,3100,3150,3190
  ]);
  await page.waitForFunction(() => document.body.dataset.engineReady === '1', null, { timeout: 30000 });
  await page.evaluate(() => stopCurrentGame());
  await page.locator('#sel-movetime').selectOption('3000');
  await page.locator('#sel-elo').selectOption('2200');
  await expect(page.locator('#opponent-fide-estimate')).toContainText('2 200 Elo FIDE-like');
  await expect(page.locator('#opponent-accuracy-estimate')).toContainText('Précision non prédite');
  await expect(page.locator('.opponent-fide-note')).toContainText('la plage observée ne garantit pas les résultats futurs');
});


test('does not start a one-minute game automatically on page load', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("supachess-player-clocks-v1", JSON.stringify({ w: "1", b: "1" }));
    // A value left by an older build must be ignored and cleared.
    sessionStorage.setItem("supachess-pending-clock-game-v1", "1");
  });
  await page.goto("/index.html");
  await expect.poll(() => page.locator("body").getAttribute("data-engine-ready"), { timeout: 30000 }).toBe("1");

  await expect.poll(() => page.evaluate(() => state.clockActiveColor)).toBeNull();
  await expect(page.locator("#clock-white")).toHaveText("1:00");
  await expect(page.locator("#clock-black")).toHaveText("1:00");
  await expect(page.locator("#clock-control-status")).toContainText("arrêtée");
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("supachess-pending-clock-game-v1"))).toBeNull();

  await page.locator("#btn-new").click();
  await expect.poll(() => page.evaluate(() => state.clockActiveColor)).toBe("w");
  await expect(page.locator("#clock-control-status")).toContainText("pendule en cours");
});
