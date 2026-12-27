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

const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { exists, ROOT } = require('./helpers');

test('resume HTML source and regenerated PDF contain no phone number', () => {
  assert.ok(exists('resume.html'), 'resume.html exists');
  const src = read('resume.html');
  assert.ok(src.includes('Laxmi Khilnani'));
  assert.ok(src.includes('laxmikhilnani04@gmail.com'));
  assert.ok(!PHONE_RE.test(src));
  assert.ok(src.includes('PROFESSIONAL SUMMARY'));
  assert.ok(src.includes('LEADERSHIP AND AWARDS'));

  const buf = fs.readFileSync(path.join(ROOT, 'Laxmi_Khilnani_Resume.pdf'));
  assert.strictEqual(buf.subarray(0, 5).toString('latin1'), '%PDF-');
  const latin1 = buf.toString('latin1');
  assert.ok(!latin1.includes('82378'), 'raw PDF contains no phone digits');

  let foundPhone = false;
  const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m;
  while ((m = re.exec(latin1)) !== null) {
    const chunk = Buffer.from(m[1], 'latin1');
    if (chunk.toString('latin1').includes('82378')) foundPhone = true;
    try {
      const inflated = zlib.inflateSync(chunk);
      if (inflated.toString('latin1').includes('82378')) foundPhone = true;
    } catch (err) {
      /* not a Flate stream */
    }
  }
  assert.ok(!foundPhone, 'no phone digits inside PDF streams');
});
