const test = require('node:test');
const assert = require('node:assert');
const diagrams = require('../data/diagrams.js');
const { read } = require('./helpers');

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

test('diagram typography is legible and AA-contrast and viewBoxes stay narrow enough', () => {
  const css = read('interactive.css');
  const rule = (selector) => {
    const escaped = selector.replace('.', '\\.');
    const match = css.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}'));
    assert.ok(match, `missing CSS rule ${selector}`);
    return match[1];
  };

  const textSize = parseFloat(rule('.dg-text').match(/font-size:\s*([\d.]+)px/)[1]);
  assert.ok(textSize >= 14, `.dg-text font-size must be >= 14px, got ${textSize}px`);
  assert.match(rule('.dg-sub'), /fill:\s*var\(--ink-2\)/);
  assert.match(rule('.dg-label'), /fill:\s*var\(--ink-2\)/);
  assert.match(rule('.diagram'), /min-width:\s*600px/);
  assert.match(rule('.diagram-box'), /overflow-x:\s*auto/);

  for (const name of REQUIRED) {
    const svg = diagrams[name]();
    const viewBox = svg.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
    assert.ok(viewBox, `${name} has numeric viewBox`);
    assert.ok(parseFloat(viewBox[1]) <= 800, `${name} viewBox width ${viewBox[1]} must be <= 800`);
  }
});
