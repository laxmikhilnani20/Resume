const test = require('node:test');
const assert = require('node:assert');
const diagrams = require('../data/diagrams.js');

const REQUIRED = ['missingPerson', 'macroForecast', 'complianceRag', 'blockchainEvents', 'anpr', 'quizApp', 'nhitRag', 'hclData', 'baseraaAlpr', 'humanizeiq', 'infosysRag', 'firstImpression', 'metaCraftlab', 'aiFinance', 'dewComputing', 'eVoting', 'patentSecurity', 'educationPath'];

test('all required diagrams exist and return valid SVG', () => {
  for (const name of REQUIRED) {
    assert.strictEqual(typeof diagrams[name], 'function', `missing diagram ${name}`);
    const svg = diagrams[name]();
    assert.ok(svg.trim().startsWith('<svg'), `${name} returns svg`);
    assert.ok(svg.includes('viewBox='), `${name} has viewBox`);
    assert.ok(svg.includes('<title'), `${name} has accessible title`);
    assert.ok(svg.includes('</svg>'), `${name} closed`);
  }
});

test('diagram element ids are unique across the set', () => {
  const ids = [];
  for (const name of REQUIRED) {
    const svg = diagrams[name]();
    for (const m of svg.matchAll(/\bid="([^"]+)"/g)) ids.push(m[1]);
  }
  const seen = new Set();
  const dupes = [];
  for (const id of ids) { if (seen.has(id)) dupes.push(id); seen.add(id); }
  assert.deepStrictEqual(dupes, []);
});
