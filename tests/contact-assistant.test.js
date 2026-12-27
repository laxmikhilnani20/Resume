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
