const { test, expect } = require("@playwright/test");

test("associates both public profiles, imports a game and remembers the links", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => localStorage.setItem("supachess-level-diagnostic", JSON.stringify({ active: false, completed: true })));
  const calls = [];
  await page.route("https://lichess.org/**", async route => {
    const url = route.request().url();
    calls.push(url);
    if (url.includes("/api/user/")) return route.fulfill({ json: { username: "Alice" } });
    if (url.includes("/api/games/user/")) return route.fulfill({
      contentType: "application/x-ndjson",
      body: JSON.stringify({ id: "Ab123456", variant: "standard", createdAt: 1700000000000,
        players: { white: { user: { name: "Alice" } }, black: { user: { name: "Bob" } } } })
    });
    if (url.includes("/game/export/")) return route.fulfill({ contentType: "application/x-chess-pgn", body: '[White "Alice"]\n[Black "Bob"]\n\n1. e4 e5 *' });
    return route.abort();
  });
  await page.route("https://api.chess.com/**", async route => {
    const url = route.request().url();
    calls.push(url);
    if (url.endsWith("/archives")) return route.fulfill({ json: { archives: ["https://api.chess.com/pub/player/bob/games/2026/12"] } });
    if (url.endsWith("/2026/12")) return route.fulfill({ json: { games: [
      { rules: "chess", white: { username: "Bob" }, black: { username: "Alice" }, end_time: 1700000000, pgn: "1. d4 d5 *" }
    ] } });
    return route.fulfill({ json: { username: "Bob" } });
  });
  await page.goto("/accounts.html");
  await page.locator("#account-lichess").fill("https://lichess.org/@/Alice");
  await page.locator(".card").nth(0).getByRole("button", { name: "Associer et vérifier" }).click();
  await expect(page.locator(".card").nth(0)).toContainText("Associé · Alice");
  await page.locator("#account-chesscom").fill("Bob");
  await page.locator(".card").nth(1).getByRole("button", { name: "Associer et vérifier" }).click();
  await expect(page.locator(".card").nth(1)).toContainText("Associé · Bob");
  await page.reload();
  await expect(page.locator("#account-lichess")).toHaveValue("Alice");
  await expect(page.locator("#account-chesscom")).toHaveValue("Bob");
  await page.locator(".card").nth(1).getByRole("button", { name: "Voir les parties" }).click();
  await expect(page.locator("#account-games-list")).toContainText("Bob – Alice");
  await page.getByRole("button", { name: "Ouvrir en analyse" }).click();
  await expect(page).toHaveURL(/index\.html/);
  await page.waitForLoadState("load");
  expect(errors).toEqual([]);
  expect(await page.evaluate(() => ({
    api: Boolean(window.SupaExternalAccounts), review: typeof reviewStart,
    modal: !document.getElementById("pgn-modal").classList.contains("hidden"),
    value: document.getElementById("pgn-input").value
  }))).toEqual({ api: true, review: "function", modal: true, value: "1. d4 d5 *" });
  await expect(page.locator("#pgn-input")).toHaveValue("1. d4 d5 *");
  expect(calls.some(url => url.includes("api.chess.com"))).toBe(true);
});

test("Lichess export, unlinking and failed profiles remain usable", async ({ page }) => {
  await page.route("https://lichess.org/**", async route => {
    const url = route.request().url();
    if (url.includes("/api/user/Missing")) return route.fulfill({ status: 404 });
    if (url.includes("/api/user/")) return route.fulfill({ json: { username: "Alice" } });
    if (url.includes("/api/games/user/")) return route.fulfill({ body: JSON.stringify({
      id: "Ab123456", variant: "standard", players: { white: { user: { name: "Alice" } }, black: { user: { name: "Bob" } } }
    }) });
    return route.fulfill({ body: '[White "Alice"]\n\n1. e4 *' });
  });
  await page.goto("/accounts.html");
  await page.locator("#account-lichess").fill("Missing");
  await page.locator(".card").nth(0).getByRole("button", { name: "Associer et vérifier" }).click();
  await expect(page.locator("#account-status")).toContainText("introuvable");
  await page.locator("#account-lichess").fill("Alice");
  await page.locator(".card").nth(0).getByRole("button", { name: "Associer et vérifier" }).click();
  await page.locator(".card").nth(0).getByRole("button", { name: "Voir les parties" }).click();
  await expect(page.locator("#account-games-list")).toContainText("Alice – Bob");
  await page.getByRole("button", { name: "Ouvrir en analyse" }).click();
  await page.waitForLoadState("load");
  await expect(page.locator("#pgn-input")).toHaveValue('[White "Alice"]\n\n1. e4 *');
  await page.goto("/accounts.html");
  await page.locator(".card").nth(0).getByRole("button", { name: "Dissocier" }).click();
  await page.reload();
  await expect(page.locator("#account-lichess")).toHaveValue("");
});
