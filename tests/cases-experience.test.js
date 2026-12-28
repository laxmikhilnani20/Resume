const test = require('node:test');
const assert = require('node:assert');
const CASES = require('../data/case-studies.js');
const diagrams = require('../data/diagrams.js');

const IDS = ['experience:nhit', 'experience:hcl', 'experience:baseraa', 'experience:humanizeiq', 'experience:infosys', 'experience:first-impression', 'experience:meta-craftlab', 'education:sit', 'leadership:csi', 'leadership:ieee', 'volunteering:kara', 'about:builder', 'about:technical', 'about:leadership'];
const BLOCK_TYPES = ['prose', 'bullets', 'diagram', 'metrics', 'lab', 'links'];

test('part 2 cases exist with a valid schema', () => {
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
    }
    assert.ok(c.blocks.some(b => b.type === 'prose' || b.type === 'bullets'), `${id} has narrative`);
    assert.ok(!/TODO|Lorem ipsum/.test(JSON.stringify(c)), `${id} has no placeholder`);
  }
});

test('all 24 cases exist', () => {
  assert.strictEqual(Object.keys(CASES).length, 24);
});

test('key resume facts are in the case content', () => {
  const all = JSON.stringify(CASES);
  assert.ok(CASES['experience:nhit'].title.includes('Graduate Engineer Trainee'));
  assert.ok(all.includes('200+') && !all.includes('300+'));
  assert.ok(all.includes('40%'));
  assert.ok(CASES['patent:website-security'].title === 'System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation');
  assert.ok(!all.includes('DeepFace'));
  assert.ok(!all.includes('DeVote'));
});
