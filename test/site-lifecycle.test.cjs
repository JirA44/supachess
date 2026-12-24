'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('lifecycle JSON has real GitHub history fields', () => {
  const data = JSON.parse(fs.readFileSync(path.join(root, 'js', 'site-lifecycle.json'), 'utf8'));
  assert.equal(data.site, 'supachess');
  assert.equal(data.createdCommit, '4ce45da63903193503d6daca6829daee7278e0de');
  assert.equal(data.createdAt, '2026-06-12T17:04:08Z');
  assert.ok(data.updateCount >= 1078);
  assert.ok(data.averageIntervalMs > 0);
  const first = Date.parse(data.createdAt);
  const last = Date.parse(data.lastUpdateAt);
  const expected = Math.round((last - first) / (data.updateCount - 1));
  assert.equal(data.averageIntervalMs, expected);
});

test('coach pages load the footer lifecycle script', () => {
  const pages = [
    'index.html',
    'book-lessons.html',
    'leaderboards.html',
    'noboardchess.html',
    'champion-metrics.html',
    'mentions-legales.html'
  ];
  for (const page of pages) {
    const html = fs.readFileSync(path.join(root, page), 'utf8');
    assert.match(html, /js\/site-lifecycle\.js/, page);
  }
  const js = fs.readFileSync(path.join(root, 'js', 'site-lifecycle.js'), 'utf8');
  assert.match(js, /Créé le /);
  assert.match(js, /Mises à jour/);
  assert.match(js, /Moyenne entre MAJ/);
});
