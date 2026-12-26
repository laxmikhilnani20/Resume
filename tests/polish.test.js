const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

const CASES = require('../data/case-studies.js');

test('case-study content fixes', () => {
  const eVoting = JSON.stringify(CASES['research:e-voting']);
  assert.ok(!eVoting.includes('u5HHmVD_uO8C'), 'e-voting no longer duplicates the dew-computing Scholar link');
  assert.ok(!eVoting.includes('distributed ledger + cryptographic'), 'e-voting prose uses the rewritten phrase');
  assert.ok(eVoting.includes('AI and Blockchain.pdf'), 'e-voting keeps its PDF proof');

  const patent = JSON.stringify(CASES['patent:website-security']);
  assert.ok(!patent.includes('Status: Published, with'), 'patent bullets no longer repeat the status line');
  assert.ok(patent.includes('AI-based threat mitigation from detection through classification to mitigation.'));

  const macro = JSON.stringify(CASES['project:macro-forecast']);
  assert.ok(macro.includes('visualization types'));
  assert.ok(macro.includes('"value":"15+"'));
});

test('case-studies.js security and dataset fixes', () => {
  const js = read('case-studies.js');
  assert.ok(js.includes("anchor.rel = 'noopener noreferrer';"));
  assert.ok(!js.includes("anchor.rel = 'noopener';"), 'proof PDF links use noopener noreferrer');
  assert.ok(js.includes('dialog.dataset.caseId = id;'));
});

test('CSS polish fixes', () => {
  const css = read('interactive.css');
  assert.ok(css.includes('.detail-dialog .case-links'));
  assert.ok(css.includes('.detail-trigger span'));
  assert.match(css, /\.detail-dialog\s*\{[^}]*padding:\s*0 2\.25rem 1\.75rem;/);
  const desktopHead = css.match(/\.detail-head\s*\{([^}]*)\}/);
  assert.ok(desktopHead, 'desktop .detail-head rule exists');
  assert.match(desktopHead[1], /margin:\s*0 -2\.25rem;/);
  assert.match(desktopHead[1], /padding:\s*1\.05rem 2\.25rem;/);
  const mobileBlock = css.match(/@media \(max-width: 640px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileBlock, 'mobile media block exists');
  const mobileHead = mobileBlock[1].match(/\.detail-head\s*\{([^}]*)\}/);
  assert.ok(mobileHead, 'mobile .detail-head rule exists');
  assert.match(mobileHead[1], /margin:\s*0 -1\.15rem;/);
  assert.match(mobileHead[1], /padding:\s*\.95rem 1\.15rem;/);
  assert.match(css, /\.palette-dialog::backdrop\s*\{[^}]*-webkit-backdrop-filter:\s*blur\(4px\);[^}]*backdrop-filter:\s*blur\(4px\);/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\.assistant-form \.btn,/);

  const refresh = read('portfolio-refresh.css');
  assert.ok(!/\.stat-item\s*\{[^}]*transition:\s*none;/.test(refresh), 'stat-item must not suppress the fade-in reveal');
  assert.match(refresh, /\.stat-item\s*\{[^}]*transition:\s*opacity \.45s ease, translate \.45s ease;/);
});

test('palette polish fixes', () => {
  const js = read('palette.js');
  assert.ok(js.includes('.modal.show'));
  assert.ok(js.includes('stopPropagation'));
  assert.ok(js.includes('aria-expanded'));
  assert.ok(js.includes('execCommand'));
  assert.ok(js.includes('console.error(err)'));

  const html = read('index.html');
  assert.ok(html.includes('id="paletteInput"'));
  assert.ok(html.includes('aria-label="Search commands"'));
});

test('tour polish fixes', () => {
  const js = read('tour.js');
  assert.ok(js.includes('event.metaKey'));
  assert.ok(js.includes('event.repeat'));
  assert.match(js, /function next\(\)\s*\{[^}]*if \(!active\) return false;/);
  assert.match(js, /function prev\(\)\s*\{[^}]*if \(!active\) return false;/);
  assert.ok(js.includes('.modal.show'));
});

test('progress polish fixes', () => {
  const js = read('progress.js');
  assert.ok(js.includes('parseCaseHash'));
  assert.ok(js.includes("Object.defineProperty(API, 'state'"));
  assert.ok(js.includes('apiIsComplete'));
  assert.ok(js.includes('tabindex') || read('index.html').includes('tabindex="-1"'));

  const html = read('index.html');
  assert.match(html, /id="progressPopover"[^>]*tabindex="-1"/);
});

test('assistant polish fixes', () => {
  const js = read('assistant.js');
  assert.ok(js.includes('.modal.show'));

  const clears = js.match(/input\.value\s*=\s*''/g) || [];
  assert.strictEqual(clears.length, 1, 'input is cleared only in the form submit handler');
  assert.match(js, /ask\(input\.value\);\s*input\.value = '';/);
});

test('contact form uses mailto and encodeURIComponent', () => {
  const js = read('script.js');
  assert.ok(js.includes('mailto:laxmikhilnani04@gmail.com'));
  assert.ok(js.includes('encodeURIComponent'));
  assert.ok(js.includes('Opening your email app to send the message…'));
});

test('.dockerignore excludes dev docs, tests and SDD workspace', () => {
  const ignore = read('.dockerignore').split(/\r?\n/).map((line) => line.trim());
  for (const entry of ['docs/', 'tests/', '.superpowers/']) {
    assert.ok(ignore.includes(entry), `.dockerignore missing ${entry}`);
  }
});
