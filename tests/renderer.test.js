const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { read, ROOT } = require('./helpers');
const UI = require('../case-studies.js');

test('index.html loads data, script.js, motion.js and case-studies.js in order and drops portfolio-refresh.js', () => {
  const html = read('index.html');
  const order = ['data/case-studies.js', 'data/diagrams.js', 'script.js', 'motion.js', 'case-studies.js'];
  let last = -1;
  for (const s of order) {
    const i = html.indexOf(s, last + 1);
    assert.ok(i > last, `${s} present and in order`);
    last = i;
  }
  assert.ok(!html.includes('portfolio-refresh.js'));
});

test('every case has a data-case target in the section partials', () => {
  const CASES = require('../data/case-studies.js');
  const html = fs.readdirSync(path.join(ROOT, 'sections')).map(f => read('sections/' + f)).join('\n');
  for (const id of Object.keys(CASES)) {
    assert.ok(html.includes(`data-case="${id}"`), `data-case="${id}" missing in sections/`);
  }
});

test('parseCaseHash / getCaseNeighbors behave', () => {
  assert.strictEqual(UI.parseCaseHash('#case/project:missing-person'), 'project:missing-person');
  assert.strictEqual(UI.parseCaseHash('#case/does-not-exist'), null);
  assert.strictEqual(UI.parseCaseHash('#about'), null);
  const ids = UI.getCaseIds();
  assert.strictEqual(ids[0], 'project:missing-person');
  assert.deepStrictEqual(UI.getCaseNeighbors(ids[0]), { prev: null, next: ids[1] });
  assert.deepStrictEqual(UI.getCaseNeighbors(ids[ids.length - 1]), { prev: ids[ids.length - 2], next: null });
});

test('PortfolioUI exposes the shared API', () => {
  for (const fn of ['openCase', 'closeCase', 'goTo', 'toast', 'getCaseIds', 'parseCaseHash', 'getCaseNeighbors']) {
    assert.strictEqual(typeof UI[fn], 'function', `${fn} exported`);
  }
});
