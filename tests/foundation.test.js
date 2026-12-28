const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

test('script.js exposes window.onSectionsLoaded and marks sections as loaded', () => {
  const src = read('script.js');
  assert.match(src, /window\.onSectionsLoaded\s*=\s*function\s*\(\s*fn\s*\)/);
  assert.match(src, /dataset\.sectionsLoaded\s*=\s*'true'/);
  assert.match(src, /window\.onSectionsLoaded\(function\s*\(\s*\)\s*\{/);
});

test('the global Enter key blocker is removed', () => {
  const src = read('script.js');
  assert.ok(!src.includes("e.target.tagName !== 'TEXTAREA'"));
});
