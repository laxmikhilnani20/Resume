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
