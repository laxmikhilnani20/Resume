const test = require('node:test');
const assert = require('node:assert');
const CASES = require('../data/case-studies.js');
const diagrams = require('../data/diagrams.js');

const IDS = ['project:missing-person', 'project:macro-forecast', 'project:compliance-checker', 'project:blockchain-verification', 'project:license-plate', 'project:quiz-app', 'research:ai-finance', 'research:dew-computing', 'research:e-voting', 'patent:website-security'];
const BLOCK_TYPES = ['prose', 'bullets', 'diagram', 'metrics', 'lab', 'links'];
const LABS = ['rag', 'ledger', 'forecast', 'alpr'];

test('part 1 cases exist with a valid schema', () => {
  for (const id of IDS) {
    const c = CASES[id];
    assert.ok(c, `missing case ${id}`);
    assert.strictEqual(c.id, id);
    assert.ok(c.kind && c.title && c.kicker && c.summary, `${id} header fields`);
    assert.ok(Array.isArray(c.meta) && c.meta.length > 0, `${id} meta`);
    assert.ok(Array.isArray(c.stack) && c.stack.length > 0, `${id} stack`);
    assert.ok(Array.isArray(c.blocks) && c.blocks.length >= 2, `${id} blocks`);
    for (const b of c.blocks) {
      assert.ok(BLOCK_TYPES.includes(b.type), `${id} block type ${b.type}`);
      if (b.type === 'diagram') assert.ok(b.diagram && diagrams[b.diagram], `${id} diagram ${b.diagram} exists`);
      if (b.type === 'lab') assert.ok(LABS.includes(b.lab), `${id} lab ${b.lab}`);
      if (b.type === 'metrics') {
        assert.ok(Array.isArray(b.items) && b.items.length > 0 && b.items.every(i => i.value && i.label), `${id} metrics`);
      }
      if (b.type === 'bullets') assert.ok(Array.isArray(b.items) && b.items.length > 0, `${id} bullets`);
    }
    assert.ok(c.blocks.some(b => b.type === 'prose' || b.type === 'bullets'), `${id} has narrative`);
    assert.ok(!/TODO|Lorem ipsum/.test(JSON.stringify(c)), `${id} has no placeholder`);
  }
});

test('the four labs are attached to their projects', () => {
  assert.ok(CASES['project:compliance-checker'].blocks.some(b => b.type === 'lab' && b.lab === 'rag'));
  assert.ok(CASES['project:blockchain-verification'].blocks.some(b => b.type === 'lab' && b.lab === 'ledger'));
  assert.ok(CASES['project:macro-forecast'].blocks.some(b => b.type === 'lab' && b.lab === 'forecast'));
  assert.ok(CASES['project:license-plate'].blocks.some(b => b.type === 'lab' && b.lab === 'alpr'));
});
