const test = require('node:test');
const assert = require('node:assert');
const logic = require('../labs.js');

test('sha256Hex and the pure-JS fallback match a known vector', async () => {
  const expected = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  assert.strictEqual(await logic.sha256Hex('abc'), expected);
  assert.strictEqual(logic.sha256Sync('abc'), expected);
});

test('buildChain + verifyChain detect tampering', async () => {
  const blocks = await logic.buildChain(['Event A', 'Event B', 'Event C']);
  assert.strictEqual(blocks.length, 3);
  assert.strictEqual(blocks[0].index, 1);
  assert.strictEqual(blocks[0].prevHash, '0000000000');
  assert.deepStrictEqual(await logic.verifyChain(blocks), { valid: true, brokenAt: null });
  const tampered = blocks.map(b => ({ ...b }));
  tampered[1].event = 'Event B (tampered)';
  const result = await logic.verifyChain(tampered);
  assert.strictEqual(result.valid, false);
  assert.strictEqual(result.brokenAt, 2);
  const relinked = blocks.map(b => ({ ...b }));
  relinked[2].prevHash = 'deadbeef';
  const result2 = await logic.verifyChain(relinked);
  assert.strictEqual(result2.valid, false);
  assert.strictEqual(result2.brokenAt, 3);
});

test('forecastValue clamps inputs', () => {
  assert.strictEqual(logic.forecastValue({ gdp: 4.5, inflation: 6, demand: 100 }), 110.8);
  assert.strictEqual(logic.forecastValue({ gdp: 8, inflation: 0, demand: 150 }), 198);
  assert.strictEqual(logic.forecastValue({ gdp: 99, inflation: -5, demand: 500 }), 198);
});

test('alprConfidence and alprRead degrade with blur', () => {
  assert.strictEqual(logic.alprConfidence(0.1), 0.93);
  assert.strictEqual(logic.alprConfidence(1), 0.39);
  assert.strictEqual(logic.alprConfidence(5), 0);
  assert.strictEqual(logic.alprRead('MH 31 AB 2024', 0.1), 'MH 31 AB 2024');
  assert.ok(logic.alprRead('MH 31 AB 2024', 0.9).includes('?'));
});

test('rankChunks puts the matching contract clause first', () => {
  const ranked = logic.rankChunks('what is the notice period for termination', logic.RAG_CHUNKS);
  assert.strictEqual(ranked[0].id, 'c3');
  const ranked2 = logic.rankChunks('when is payment due', logic.RAG_CHUNKS);
  assert.strictEqual(ranked2[0].id, 'c1');
  assert.strictEqual(logic.rankChunks('', logic.RAG_CHUNKS).length, logic.RAG_CHUNKS.length);
});

test('labs export the four mount functions', () => {
  for (const name of ['rag', 'ledger', 'forecast', 'alpr']) {
    assert.strictEqual(typeof logic[name], 'function', `missing lab ${name}`);
  }
});

test('status tokens meet AA contrast in both themes and the plate input allows 13 chars', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const css = fs.readFileSync(path.join(__dirname, '..', 'interactive.css'), 'utf8');
  const baseCss = fs.readFileSync(path.join(__dirname, '..', 'portfolio-refresh.css'), 'utf8');
  const labSrc = fs.readFileSync(path.join(__dirname, '..', 'labs.js'), 'utf8');

  const extract = (source, selector, name) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const block = source.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}'));
    assert.ok(block, `selector ${selector} present`);
    const value = block[1].match(new RegExp(name + ':\\s*(#[0-9a-fA-F]{6})'));
    assert.ok(value, `${name} in ${selector}`);
    return value[1].toLowerCase();
  };

  const lightOk = extract(css, ':root', '--ok');
  const lightDanger = extract(css, ':root', '--danger');
  const darkOk = extract(css, '[data-theme="dark"]', '--ok');
  const darkDanger = extract(css, '[data-theme="dark"]', '--danger');

  assert.notStrictEqual(lightOk, '#1a7f4b', 'light --ok must not be the low-contrast #1a7f4b');
  assert.strictEqual(lightOk, '#14663c');
  assert.strictEqual(lightDanger, '#b3261e');
  assert.strictEqual(darkOk, '#6fd6a3');
  assert.strictEqual(darkDanger, '#ff9389');
  assert.notStrictEqual(extract(baseCss, ':root', '--ok'), '#1a7f4b');

  assert.match(css, /\.lab-ok\s*\{[^}]*color:\s*var\(--ok\)/);
  assert.match(css, /\.lab-bad\s*\{[^}]*color:\s*var\(--danger\)/);
  assert.match(css, /\.alpr-warning\s*\{[^}]*color:\s*var\(--danger\)/);
  assert.match(css, /\.lab-block\.is-broken\s+\.lab-block-index\s*\{[^}]*color:\s*var\(--danger\)/);

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const toHex = (channels) => '#' + channels.map((v) => v.toString(16).padStart(2, '0')).join('');
  const blend = (fg, alpha, bg) => {
    const f = rgb(fg);
    const b = rgb(bg);
    return toHex(f.map((v, i) => Math.round(v * alpha + b[i] * (1 - alpha))));
  };
  const luminance = (hex) => {
    const channels = rgb(hex).map((v) => v / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };

  const themes = [
    { name: 'light', ok: lightOk, danger: lightDanger, bgs: ['#faf7f0', '#ffffff', '#f3efe6'] },
    { name: 'dark', ok: darkOk, danger: darkDanger, bgs: ['#0b1622', '#101e2d', '#16263a'] }
  ];

  for (const theme of themes) {
    for (const bg of theme.bgs) {
      assert.ok(contrast(theme.ok, bg) >= 4.5, `${theme.name} --ok on ${bg} >= 4.5`);
      assert.ok(contrast(theme.danger, bg) >= 4.5, `${theme.name} --danger on ${bg} >= 4.5`);
      assert.ok(contrast(theme.ok, blend('#1a7f4b', 0.08, bg)) >= 4.5, `${theme.name} --ok on ok tint over ${bg} >= 4.5`);
      assert.ok(contrast(theme.danger, blend('#b3261e', 0.08, bg)) >= 4.5, `${theme.name} --danger on danger tint over ${bg} >= 4.5`);
    }
  }

  assert.match(labSrc, /plateInput\.maxLength\s*=\s*13\s*;/);
  assert.ok(!/plateInput\.maxLength\s*=\s*12\s*;/.test(labSrc), 'plate input maxLength must be 13');
});
