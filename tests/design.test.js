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

test('fade-in reveal is zero-specificity and never overrides card hover lift or transitions', () => {
  const css = read('portfolio-refresh.css');
  assert.match(css, /:where\(\.fade-in\)\s*\{[^}]*opacity:\s*0;[^}]*translate:\s*0\s+14px;/);
  assert.match(css, /:where\(\.fade-in\.is-visible\)\s*\{[^}]*opacity:\s*1;[^}]*translate:\s*0\s+0;/);
  // No plain .fade-in.is-visible rule that could outrank .card:hover (same specificity, later source order)
  assert.ok(
    !/\.fade-in\.is-visible\s*\{/.test(css),
    'fade-in reveal must not use a plain .fade-in.is-visible selector'
  );
  // Card hover lift and the border-color/box-shadow transitions must stay intact
  assert.match(css, /\.about-card:hover[\s\S]*?transform:\s*translateY\(-3px\)/);
  assert.match(css, /\.certificate-card\s*\{[^}]*transition:[^}]*border-color[^}]*box-shadow/);
});

test('readable labels use an AA-contrast ink token in light mode', () => {
  const css = read('portfolio-refresh.css');
  assert.ok(
    !/color:\s*var\(--ink-3\)/.test(css),
    'readable text must not use --ink-3 (4.26:1 on --paper)'
  );
  ['.section-subtitle', '.hero-note', '.stat-label', '.portrait-label', '.portrait-caption'].forEach((selector) => {
    const re = new RegExp(selector.replace('.', '\\.') + '[^{]*\\{[^}]*color:\\s*var\\(--ink-2\\)');
    assert.match(css, re, selector + ' must use --ink-2 for AA contrast on --paper');
  });

  const lightBlock = css.match(/:root\s*\{([^}]*)\}/);
  assert.ok(lightBlock, ':root light token block must exist');
  const token = (name) => {
    const match = lightBlock[1].match(new RegExp(name + ':\\s*(#[0-9a-fA-F]{6})'));
    assert.ok(match, 'missing light token ' + name);
    return match[1];
  };
  const luminance = (hex) => {
    const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  assert.ok(
    contrast(token('--ink-2'), token('--paper')) >= 4.5,
    '--ink-2 on --paper must meet WCAG AA (4.5:1)'
  );
});
