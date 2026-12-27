const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

test('hero has the profile spec list, tour link and AT A GLANCE stats', () => {
  const hero = read('sections/hero.html');
  assert.ok(hero.includes('class="hero-spec"'));
  for (const label of ['Role', 'Focus', 'Status', 'Location']) {
    assert.ok(hero.includes('<dt>' + label + '</dt>'), `spec row ${label}`);
  }
  assert.ok(hero.includes('class="status-dot"'));
  assert.ok(hero.includes('AT A GLANCE'));
  assert.strictEqual((hero.match(/class="stat-item/g) || []).length, 5);
  assert.ok(hero.includes('data-target="1">1</div><div class="stat-label">Published patent</div>'));
  assert.ok(!hero.includes('class="hero-note"'));
  assert.ok(hero.includes('id="startTourLink"'));
  assert.ok(hero.includes('Laxmi_Khilnani_Resume.pdf'));
});

test('hero CSS defines the spec list and five-column stats', () => {
  const css = read('portfolio-refresh.css');
  assert.ok(css.includes('.hero-spec'));
  assert.ok(css.includes('.hero-spec-row'));
  assert.ok(css.includes('.status-dot'));
  assert.ok(css.includes('repeat(5, 1fr)'));
});
