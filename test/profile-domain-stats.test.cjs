'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const api = require('../js/profile-domain-stats.js');

test('aperçu coach : 5 domaines + évolution, Elo seulement s’il est enregistré', () => {
  const html = api.renderProfileSectionsHtml(api.overview({ getItem() { return null; } }));
  assert.match(html, /id="profile-domain-overview"/);
  assert.match(html, /Ouvertures/);
  assert.match(html, /Tactique/);
  assert.match(html, /Stratégie/);
  assert.match(html, /Finales/);
  assert.match(html, /Coups brillants/);
  assert.match(html, /Évolution des répartitions % de types de coups/);
  assert.match(html, /href="https:\/\/jira44\.github\.io\/supachess-web\/TRAINING_OPENINGS\.html"/);
  assert.match(html, /href="https:\/\/jira44\.github\.io\/supachess-web\/TRAINING_TACTICS\.html"/);
  assert.match(html, /href="https:\/\/jira44\.github\.io\/supachess-web\/TRAINING_ENDGAMES\.html"/);
  assert.match(html, /<a class="elo-card"/);
  assert.doesNotMatch(html, /class="elo-card" data-domain-tab/);
  assert.equal(typeof api.mountProfileSections, 'function');
  assert.equal(typeof api.bindProfileSections, 'function');
  assert.equal(typeof api.recommendNext, 'function');
});

test('recommandation suivante n’invente aucun Elo', () => {
  const empty = api.recommendNext(api.overview({ getItem() { return null; } }));
  assert.equal(empty.key, null);
  assert.match(empty.evidence, /Aucune partie notée/);
  assert.doesNotMatch(empty.evidence, /estimation \d+/);
});
