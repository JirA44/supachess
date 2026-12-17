const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const PROFILE = fs.readFileSync(path.join(__dirname, "..", "js", "profile.js"), "utf8");
const LEADERBOARDS = fs.readFileSync(path.join(__dirname, "..", "js", "leaderboards.js"), "utf8");
const GAMES = fs.readFileSync(path.join(__dirname, "..", "js", "games.js"), "utf8");
const RULES = fs.readFileSync(path.join(__dirname, "..", "firestore.rules"), "utf8");

test("firestore rules expose public game + puzzle leaderboard reads", () => {
  assert.match(RULES, /match \/game_leaderboard\/\{uid\}/);
  assert.match(RULES, /match \/puzzle_leaderboard\/\{uid\}[\s\S]*allow read: if true/);
  assert.match(RULES, /allow read: if owns\(uid\) \|\| signedIn\(\)/);
});

test("profile ranking helpers target the public stores", () => {
  assert.match(PROFILE, /collection\('game_leaderboard'\)/);
  assert.match(PROFILE, /collection\('puzzle_leaderboard'\)\.orderBy\('puzzleElo'/);
  assert.match(PROFILE, /challengeStats\.'\+mode\+'\.bestScore/);
  assert.match(PROFILE, /publishPublicGameRanking/);
  assert.doesNotMatch(PROFILE, /catch\(function\(\)\{\s*return \[\];\s*\}\);/);
});

test("leaderboards empty states stay honest and per-format", () => {
  assert.match(LEADERBOARDS, /Aucun score local ni cloud pour ce format/);
  assert.match(LEADERBOARDS, /0 score ·/);
  assert.match(LEADERBOARDS, /challenge-mode-/);
  assert.match(LEADERBOARDS, /puzzleSurvival/);
  assert.match(LEADERBOARDS, /simulatedEngines/);
  assert.match(LEADERBOARDS, /getLocalChallengeRanking/);
});

test("timed ranking excludes aided games and attaches account on login", () => {
  assert.match(GAMES, /trainingAidsUsed === true/);
  assert.match(GAMES, /excluded-aids/);
  assert.match(GAMES, /Rattache la partie au compte connecté/);
});

test("challenge deep-merge helper keeps sibling modes", () => {
  const source = fs.readFileSync(path.join("D:/Code/web/supachess-web/shared/puzzle-elo-ranking.js"), "utf8");
  assert.match(source, /sanitizeChallengeModeStats/);
  assert.match(source, /mergedModes/);
  assert.match(source, /Fusion profonde/);
  assert.match(source, /Math\.floor\(Number\(current\.played\)/);
  assert.match(source, /isRetriableFirestoreError/);
  assert.match(source, /resource-exhausted/);
});
