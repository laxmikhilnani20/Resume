const test = require('node:test');
const assert = require('node:assert');
const tour = require('../tour.js');
const CASES = require('../data/case-studies.js');
const { read } = require('./helpers');

test('tour has 9 steps, valid sections and cases', () => {
  assert.strictEqual(tour.STEPS.length, 9);
  const sections = ['home', 'about', 'skills', 'experience', 'projects', 'research', 'education', 'achievements', 'leadership', 'certificates', 'volunteering', 'contact'];
  for (const step of tour.STEPS) {
    assert.ok(sections.includes(step.section), `bad section ${step.section}`);
    assert.ok(step.title);
    if (step.case) assert.ok(CASES[step.case], `bad case ${step.case}`);
  }
  assert.strictEqual(tour.STEPS[2].case, 'experience:nhit');
  assert.strictEqual(tour.STEPS[4].case, 'project:compliance-checker');
  assert.strictEqual(tour.STEPS[5].case, 'project:blockchain-verification');
});

test('nextIndex/prevIndex clamp at the ends', () => {
  assert.strictEqual(tour.nextIndex(0), 1);
  assert.strictEqual(tour.nextIndex(8), 8);
  assert.strictEqual(tour.prevIndex(0), 0);
  assert.strictEqual(tour.prevIndex(3), 2);
});

test('tour DOM exists', () => {
  const html = read('index.html');
  for (const id of ['tourBar', 'tourPrev', 'tourNext', 'tourExit']) assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  assert.ok(read('sections/hero.html').includes('id="startTourLink"'));
});
