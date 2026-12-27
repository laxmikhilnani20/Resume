const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

const PHONE_RE = /82378|8237841489/;

test('phone number is removed from contact section, assistant knowledge and docs', () => {
  const files = [
    'sections/contact.html',
    'data/assistant-knowledge.js',
    'index.html',
    'script.js',
    'docs/superpowers/specs/2026-12-26-playable-portfolio-design.md',
    'docs/superpowers/plans/2026-12-26-playable-portfolio.md'
  ];
  for (const file of files) {
    assert.ok(!PHONE_RE.test(read(file)), `${file} still contains the phone number`);
  }
  const contact = read('sections/contact.html');
  assert.ok(!contact.includes('tel:'), 'no tel: link');
  assert.ok(!contact.includes('<h4>Phone</h4>'), 'no Phone block');
  assert.ok(contact.includes('laxmikhilnani04@gmail.com'), 'email stays');
});

test('assistant still answers phone questions with email only', () => {
  const { match } = require('../assistant.js');
  const KB = require('../data/assistant-knowledge.js');
  const hit = match('phone number', KB);
  assert.ok(hit, 'phone question matched');
  assert.strictEqual(hit.id, 'contact');
  assert.ok(hit.answer.includes('laxmikhilnani04@gmail.com'));
  assert.ok(!/82378|\+91/.test(hit.answer));
  const avail = KB.find(e => e.id === 'availability');
  assert.ok(avail);
  assert.ok(!/82378|\+91/.test(avail.answer));
});
