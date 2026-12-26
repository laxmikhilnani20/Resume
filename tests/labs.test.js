const test = require('node:test');
const assert = require('node:assert');
const logic = require('../labs.js');

test('sha256Hex and the pure-JS fallback match a known vector', async () => {
  const expected = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  assert.strictEqual(await logic.sha256Hex('abc'), expected);
  assert.strictEqual(logic.sha256Sync('abc'), expected);
});

test('buildChain + verifyChain detect tampering', async () => {
  const blocks = await logic.buildChain(['Event A', 'Event B', 'Event C']);
  assert.strictEqual(blocks.length, 3);
  assert.strictEqual(blocks[0].index, 1);
  assert.strictEqual(blocks[0].prevHash, '0000000000');
  assert.deepStrictEqual(await logic.verifyChain(blocks), { valid: true, brokenAt: null });
  const tampered = blocks.map(b => ({ ...b }));
  tampered[1].event = 'Event B (tampered)';
  const result = await logic.verifyChain(tampered);
  assert.strictEqual(result.valid, false);
  assert.strictEqual(result.brokenAt, 2);
  const relinked = blocks.map(b => ({ ...b }));
  relinked[2].prevHash = 'deadbeef';
  const result2 = await logic.verifyChain(relinked);
  assert.strictEqual(result2.valid, false);
  assert.strictEqual(result2.brokenAt, 3);
});

test('forecastValue clamps inputs', () => {
  assert.strictEqual(logic.forecastValue({ gdp: 4.5, inflation: 6, demand: 100 }), 110.8);
  assert.strictEqual(logic.forecastValue({ gdp: 8, inflation: 0, demand: 150 }), 198);
  assert.strictEqual(logic.forecastValue({ gdp: 99, inflation: -5, demand: 500 }), 198);
});

test('alprConfidence and alprRead degrade with blur', () => {
  assert.strictEqual(logic.alprConfidence(0.1), 0.93);
  assert.strictEqual(logic.alprConfidence(1), 0.39);
  assert.strictEqual(logic.alprConfidence(5), 0);
  assert.strictEqual(logic.alprRead('MH 31 AB 2024', 0.1), 'MH 31 AB 2024');
  assert.ok(logic.alprRead('MH 31 AB 2024', 0.9).includes('?'));
});

test('rankChunks puts the matching contract clause first', () => {
  const ranked = logic.rankChunks('what is the notice period for termination', logic.RAG_CHUNKS);
  assert.strictEqual(ranked[0].id, 'c3');
  const ranked2 = logic.rankChunks('when is payment due', logic.RAG_CHUNKS);
  assert.strictEqual(ranked2[0].id, 'c1');
  assert.strictEqual(logic.rankChunks('', logic.RAG_CHUNKS).length, logic.RAG_CHUNKS.length);
});

test('labs export the four mount functions', () => {
  for (const name of ['rag', 'ledger', 'forecast', 'alpr']) {
    assert.strictEqual(typeof logic[name], 'function', `missing lab ${name}`);
  }
});
