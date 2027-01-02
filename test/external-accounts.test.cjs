"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { username, readLinks, createClient, STORAGE_KEY } = require("../js/external-accounts.js");
const json = data => ({ ok: true, status: 200, json: async () => data });
const text = data => ({ ok: true, status: 200, text: async () => data });

test("accepts only usernames and official profile URLs", () => {
  assert.equal(username("lichess", "https://lichess.org/@/Alice-1"), "Alice-1");
  assert.equal(username("chesscom", "https://www.chess.com/member/Alice_1"), "Alice_1");
  assert.equal(username("lichess", "@Alice"), "Alice");
  for (const value of ["https://lichess.org.evil.test/@/Alice", "http://lichess.org/@/Alice", "../Alice", "a", "<script>"])
    assert.equal(username("lichess", value), "");
  assert.equal(username("unknown", "Alice"), "");
  assert.deepEqual(readLinks({ getItem: key => key === STORAGE_KEY ? '{"lichess":"Alice","chesscom":"bad/name"}' : null }),
    { lichess: "Alice", chesscom: "" });
  assert.deepEqual(readLinks({ getItem() { throw Error(); } }), { lichess: "", chesscom: "" });
});

test("checks public profiles and limits requests to official origins without credentials", async () => {
  const calls = [];
  const client = createClient(async (url, options) => { calls.push({ url, options }); return json({ username: "Alice" }); });
  assert.equal(await client.profile("lichess", "alice"), "Alice");
  assert.equal(await client.profile("chesscom", "Alice"), "Alice");
  assert.deepEqual(calls.map(c => c.url), ["https://lichess.org/api/user/alice", "https://api.chess.com/pub/player/Alice"]);
  assert.ok(calls.every(c => c.options.credentials === "omit" && c.options.redirect === "error"));
  await assert.rejects(client.profile("lichess", "Bob"), /invalide/);
});

test("loads standard Lichess games and exports only validated game ids", async () => {
  const calls = [];
  const client = createClient(async url => {
    calls.push(url);
    return url.includes("/api/games/") ? text([
      JSON.stringify({ id: "Ab123456", variant: "standard", players: { white: { user: { name: "Alice" } }, black: { user: { name: "Bob" } } }, createdAt: 123 }),
      JSON.stringify({ id: "bad", variant: "standard" }),
      JSON.stringify({ id: "Cd123456", variant: "chess960" })
    ].join("\n")) : text('[White "Alice"]\n\n1. e4 *');
  });
  const games = await client.games("lichess", "Alice");
  assert.equal(games.length, 1);
  assert.equal(games[0].white, "Alice");
  assert.match(await client.pgn("lichess", games[0]), /1\. e4/);
  await assert.rejects(client.pgn("lichess", { id: "../bad" }), /invalide/);
  assert.equal(calls.length, 2);
});

test("uses only validated Chess.com archive dates and filters games", async () => {
  const calls = [];
  const client = createClient(async url => {
    calls.push(url);
    if (url.endsWith("/archives")) return json({ archives: ["https://api.chess.com/pub/player/alice/games/2026/12"] });
    return json({ games: [
      { rules: "chess", pgn: "1. e4 *", white: { username: "Alice" }, black: { username: "Bob" }, end_time: 2 },
      { rules: "chess960", pgn: "1. d4 *", end_time: 3 }
    ] });
  });
  const games = await client.games("chesscom", "Alice");
  assert.equal(games.length, 1);
  assert.equal(games[0].date, 2000);
  assert.equal(await client.pgn("chesscom", games[0]), "1. e4 *");
  assert.equal(calls[1], "https://api.chess.com/pub/player/Alice/games/2026/12");
  const hostile = createClient(async () => json({ archives: ["https://evil.test/pub/player/alice/games/2026/12"] }));
  await assert.rejects(hostile.games("chesscom", "Alice"), /Archive invalide/);
});

test("honors rate limits and reports network failures", async () => {
  let time = 0, calls = 0;
  const client = createClient(async () => { calls++; return { ok: false, status: 429 }; }, () => time);
  await assert.rejects(client.profile("lichess", "Alice"), /minute/);
  await assert.rejects(client.profile("lichess", "Alice"), /minute/);
  assert.equal(calls, 1);
  time = 60001;
  await assert.rejects(client.profile("lichess", "Alice"), /minute/);
  assert.equal(calls, 2);
  await assert.rejects(createClient(async () => { throw new TypeError("fetch"); }).profile("chesscom", "Alice"), /Connexion/);
});
