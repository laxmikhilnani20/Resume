const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

test('contact info is a compact list without filler descriptions', () => {
  const html = read('sections/contact.html');
  assert.strictEqual((html.match(/class="contact-item/g) || []).length, 6);
  assert.strictEqual((html.match(/class="contact-label"/g) || []).length, 6);
  for (const filler of ['Professional Network', 'Code &amp; Projects', 'Research Publications', 'Latest one-page PDF']) {
    assert.ok(!html.includes(filler), `filler "${filler}" removed`);
  }
  assert.strictEqual((html.match(/<p>/g) || []).length, 0, 'no plain <p> descriptions remain');
  assert.strictEqual((html.match(/class="contact-value"/g) || []).length, 1);
  assert.strictEqual((html.match(/class="contact-link"/g) || []).length, 5);
  const css = read('cards.css');
  assert.match(css, /\.contact-info\s*\{[^}]*grid-template-columns:\s*1fr/);
});

test('contact CSS overrides legacy styles and drops the last-row divider', () => {
  const css = read('cards.css');
  const valueRule = css.match(/\.contact-details\s+\.contact-value\s*\{([^}]*)\}/);
  assert.ok(valueRule, 'cards.css defines .contact-details .contact-value');
  assert.match(valueRule[1], /margin:\s*0(?:\s|;)/);
  assert.match(valueRule[1], /font-size:\s*\.9rem/);
  const lastChildRule = css.match(/\.contact-info\s*>\s*\.contact-item:last-child\s*\{([^}]*)\}/);
  assert.ok(lastChildRule, 'cards.css defines the last-row divider rule');
  assert.match(lastChildRule[1], /border-bottom:\s*0/);
  assert.ok(!css.includes('.contact-item--status'), 'dead .contact-item--status rule removed');
});

test('assistant has reset, subtitle and compact link UI', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="assistantReset"'));
  assert.ok(html.includes('class="assistant-subtitle"'));
  assert.ok(html.includes('class="assistant-head-text"'));
  const js = read('assistant.js');
  assert.ok(js.includes('assistantReset'));
  assert.match(js, /function reset\s*\(/);
  const css = read('interactive.css');
  assert.ok(css.includes('.assistant-subtitle'));
  assert.ok(css.includes('.assistant-reset'));
  assert.match(css, /\.assistant-link\s*\{[^}]*border-radius:\s*999px/);
});

test('knowledge base covers strengths and location and new synonyms', () => {
  const KB = require('../data/assistant-knowledge.js');
  const { match } = require('../assistant.js');
  assert.ok(KB.length >= 32);
  const ids = new Set(KB.map(e => e.id));
  assert.ok(ids.has('strengths') && ids.has('location'));
  assert.strictEqual(match('where is she based', KB).id, 'location');
  assert.strictEqual(match('why hire her', KB).id, 'strengths');
  assert.strictEqual(match('is she a good fit for a data analyst role', KB).id, 'data-analyst');
  assert.strictEqual(match('where has she worked', KB).id, 'experience-list');
  assert.strictEqual(match('what publications does she have', KB).id, 'research');
});
