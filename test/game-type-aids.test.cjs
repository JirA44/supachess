"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const api = require("../js/game-type-aids.js");

test("matrice : diagnostic = pré-coup OFF, post-coup OK, 1 missclick", () => {
  const p = api.aidsPolicyForGameType("diagnostic");
  assert.equal(p.preMoveAids, false);
  assert.equal(p.postMoveAnalysis, true);
  assert.equal(p.missclickLimit, 1);
  assert.equal(p.fairPlay, true);
  assert.equal(api.aidsAllowedForGameType("diagnostic"), false);
});

test("matrice : vs_human = pré-coup OFF, fair play", () => {
  const p = api.aidsPolicyForGameType("vs_human");
  assert.equal(p.preMoveAids, false);
  assert.equal(p.fairPlay, true);
  assert.equal(p.missclickLimit, 0);
});

test("matrice : loisir vs moteur = aides pré-coup possibles", () => {
  const p = api.aidsPolicyForGameType("vs_engine_leisure");
  assert.equal(p.preMoveAids, true);
  assert.equal(p.postMoveAnalysis, true);
  assert.equal(p.fairPlay, false);
});

test("matrice : revue / correction = aides ON", () => {
  assert.equal(api.aidsAllowedForGameType("review"), true);
  assert.equal(api.aidsAllowedForGameType("correction"), true);
});

test("matrice : puzzle classé = fair, aides OFF", () => {
  assert.equal(api.isFairPlayMode("puzzle"), true);
  assert.equal(api.aidsAllowedForGameType("puzzle"), false);
});

test("resolve : diagnostic prioritaire sur unassisted", () => {
  assert.equal(api.resolveCurrentGameType({
    diagnostic: true, unassisted: true, gameMode: "vs-engine", correction: false, review: false, manual: false,
  }), "diagnostic");
});

test("resolve : vs-human / pvp / human → vs_human", () => {
  assert.equal(api.resolveCurrentGameType({
    diagnostic: false, unassisted: false, gameMode: "vs-human", correction: false, review: false, manual: false,
  }), "vs_human");
  assert.equal(api.resolveCurrentGameType({
    diagnostic: false, unassisted: true, gameMode: "pvp", correction: false, review: false, manual: true,
  }), "vs_human");
  assert.equal(api.resolveCurrentGameType({
    diagnostic: false, unassisted: true, gameMode: "human", correction: false, review: false, manual: false,
  }), "vs_human");
});

test("matrice : vs_human post-coup OK, pré-coup OFF", () => {
  const p = api.aidsPolicyForGameType("vs_human");
  assert.equal(p.postMoveAnalysis, true);
  assert.equal(p.preMoveAids, false);
  assert.equal(api.preMoveAidsAllowed({
    diagnostic: false, unassisted: true, gameMode: "vs-human", correction: false, review: false, manual: true,
  }), false);
});

test("resolve : self-play et unassisted moteur", () => {
  assert.equal(api.resolveCurrentGameType({
    diagnostic: false, unassisted: true, gameMode: "self-play", correction: false, review: false, manual: false,
  }), "self_play");
  assert.equal(api.resolveCurrentGameType({
    diagnostic: false, unassisted: true, gameMode: "vs-engine", correction: false, review: false, manual: false,
  }), "vs_engine_unassisted");
});

test("supa_vs_supa : evalBarOverride sans aides pré-coup", () => {
  const p = api.aidsPolicyForGameType("supa_vs_supa");
  assert.equal(p.preMoveAids, false);
  assert.equal(p.evalBarOverride, true);
  assert.equal(p.postMoveAnalysis, true);
});
