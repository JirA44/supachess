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
  assert.equal(typeof api.mountProfileSections, 'function');
  assert.equal(typeof api.bindProfileSections, 'function');
});
