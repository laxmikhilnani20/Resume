const test = require('node:test');
const assert = require('node:assert');
const progress = require('../progress.js');
const { read } = require('./helpers');

test('SECTIONS and LABS cover the site', () => {
  assert.strictEqual(progress.SECTIONS.length, 12);
  assert.deepStrictEqual(progress.LABS, ['rag', 'ledger', 'forecast', 'alpr']);
  assert.strictEqual(progress.STORAGE_KEY, 'lk-explore-v1');
});

test('normalizeState survives null, garbage and partial state', () => {
  assert.deepStrictEqual(progress.normalizeState(null), { sections: [], cases: [], labs: [], tourDone: false, completed: false });
  assert.deepStrictEqual(progress.normalizeState('not json'), { sections: [], cases: [], labs: [], tourDone: false, completed: false });
  assert.deepStrictEqual(progress.normalizeState({ sections: ['home', 'bad-id'], cases: ['x'], labs: ['rag'], tourDone: true }), { sections: ['home'], cases: ['x'], labs: ['rag'], tourDone: true, completed: false });
});

test('isComplete needs all 12 sections and all 4 labs', () => {
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(), labs: progress.LABS.slice() }), true);
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(0, 11), labs: progress.LABS.slice() }), false);
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(), labs: progress.LABS.slice(0, 3) }), false);
});

test('progress DOM exists', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="progressChip"'));
  assert.ok(html.includes('id="progressPopover"'));
});
