const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');
const motion = require('../motion.js');

test('Editorial Lab tokens, fonts and dark theme exist', () => {
  const css = read('portfolio-refresh.css');
  assert.ok(css.includes("'Instrument Serif'"));
  assert.ok(css.includes("'JetBrains Mono'"));
  assert.ok(css.includes('--paper:'));
  assert.ok(css.includes('--ink:'));
  assert.ok(css.includes('--accent-2:'));
  assert.match(css, /\[data-theme="dark"\]\s*\{/);
  assert.ok(!/:root\s*,\s*\[data-theme="dark"\]\s*\{/.test(css));
  assert.ok(!/#themeToggle\s*\{[^}]*display:\s*none/.test(css));
  assert.ok(css.includes('--font-display'));
  assert.ok(css.includes('--font-mono'));
});

test('index.html loads fonts, interactive.css and motion.js', () => {
  const html = read('index.html');
  assert.ok(html.includes('Instrument+Serif'));
  assert.ok(html.includes('JetBrains+Mono'));
  assert.ok(html.includes('interactive.css'));
  assert.ok(html.includes('motion.js'));
  assert.ok(html.includes('id="scrollProgress"'));
  assert.ok(html.includes('class="skip-link"'));
  assert.ok(html.includes('id="themeToggle"'));
});

test('hero has the constellation canvas', () => {
  const hero = read('sections/hero.html');
  assert.ok(hero.includes('id="heroCanvas"'));
});

test('old inline timeline hiding is removed', () => {
  const js = read('script.js');
  assert.ok(!js.includes("item.style.transform = 'translateX(-50px)'"));
});

test('computeProgress clamps to 0..1 and handles no scroll room', () => {
  assert.strictEqual(motion.computeProgress(0, 1000, 500), 0);
  assert.strictEqual(motion.computeProgress(250, 1000, 500), 0.5);
  assert.strictEqual(motion.computeProgress(500, 1000, 500), 1);
  assert.strictEqual(motion.computeProgress(9999, 1000, 500), 1);
  assert.strictEqual(motion.computeProgress(-50, 1000, 500), 0);
  assert.strictEqual(motion.computeProgress(50, 500, 500), 0);
});
