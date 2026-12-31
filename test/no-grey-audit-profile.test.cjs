'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

test('no-grey-audit ignore l’aperçu profil pour ne pas écraser le contraste', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'no-grey-audit.js'), 'utf8');
  assert.match(src, /profile-domain-overview/);
  assert.match(src, /skipColorAudit/);
  assert.match(src, /\.position-editor-board/);
  assert.match(src, /\.position-editor-palette/);
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.match(html, /no-grey-audit\.js\?v=no-grey-audit-20261223-v3/);
  const redirect = fs.readFileSync(path.join(__dirname, '..', 'PROFIL_JOUEUR.html'), 'utf8');
  assert.match(redirect, /supachess-web\/PROFIL_JOUEUR\.html/);
});
