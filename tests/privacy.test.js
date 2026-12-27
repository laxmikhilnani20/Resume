const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { read, exists, ROOT } = require('./helpers');

const PHONE_RE = /82378|8237841489|\+91|tel:/;

test('phone number is removed from contact section, assistant knowledge and docs', () => {
  const sectionFiles = fs.readdirSync(path.join(ROOT, 'sections'))
    .filter((file) => file.endsWith('.html'))
    .sort()
    .map((file) => 'sections/' + file);
  assert.ok(sectionFiles.length >= 12, 'all section partials scanned');

  const files = [
    'index.html',
    'script.js',
    ...sectionFiles,
    'cards.css',
    'portfolio-refresh.css',
    'interactive.css',
    'data/assistant-knowledge.js',
    'data/case-studies.js',
    'data/diagrams.js',
    'resume.html',
    '_config.yml',
    'docs/superpowers/specs/2026-12-26-playable-portfolio-design.md',
    'docs/superpowers/plans/2026-12-26-playable-portfolio.md'
  ];
  for (const file of files) {
    const contents = read(file);
    assert.ok(!/82378|8237841489|\+91/.test(contents), `${file} still contains the phone number`);
    assert.ok(!contents.includes('tel:'), `${file} still contains a tel: link`);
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
  const hasPhone = (text) => text.includes('82378') || text.includes('+91');
  assert.ok(!hasPhone(latin1), 'raw PDF contains no phone digits');
  assert.ok(!latin1.includes('tel:'), 'raw PDF contains no tel: link');

  let foundPhone = false;
  const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m;
  while ((m = re.exec(latin1)) !== null) {
    const chunk = Buffer.from(m[1], 'latin1');
    if (hasPhone(chunk.toString('latin1'))) foundPhone = true;
    try {
      const inflated = zlib.inflateSync(chunk);
      if (hasPhone(inflated.toString('latin1'))) foundPhone = true;
    } catch (err) {
      /* not a Flate stream */
    }
  }
  assert.ok(!foundPhone, 'no phone digits inside PDF streams');
});
