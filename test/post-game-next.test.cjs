'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const api = require('../js/post-game-next.js');

test('plan de séance lit uniquement la dernière partie enregistrée', () => {
  const storage = {
    getItem(key) {
      if (key !== 'supachess_games') return null;
      return JSON.stringify([
        { id: 'g1', pgn: '1. e4 e5 2. Nf3', result: '*', stopped: true },
        { id: 'g2', pgn: '1. d4 d5 2. c4', result: '1-0' }
      ]);
    }
  };
  const plan = api.sessionPlan(storage, () => ({ totals: { games: 1 }, domains: {} }), () => ({
    href: 'https://jira44.github.io/supachess-web/TRAINING_TACTICS.html',
    label: 'S’entraîner en tactique',
    evidence: 'Pas encore assez de coups notés par domaine (moins de 8).'
  }));
  assert.equal(plan.game.id, 'g2');
  assert.equal(plan.completed, true);
  const html = api.renderHtml(plan, 'game-over');
  assert.match(html, /Et maintenant/);
  assert.match(html, /1-0/);
  assert.match(html, /S’entraîner en tactique/);
  assert.doesNotMatch(html, /Elo invent/);
});

test('aucune partie : pas de faux score', () => {
  const plan = api.sessionPlan({ getItem() { return '[]'; } }, () => ({ totals: { games: 0 } }), () => ({
    href: 'x',
    label: 'S’entraîner en tactique',
    evidence: 'Aucune partie notée enregistrée sur cet appareil.'
  }));
  assert.equal(plan.game, null);
  const html = api.renderHtml(plan, 'resume');
  assert.match(html, /Aucune partie enregistrée/);
  assert.doesNotMatch(html, /estimation \d+/);
});
