const test = require('node:test');
const assert = require('node:assert');
const palette = require('../palette.js');
const { read } = require('./helpers');

const ITEMS = [
  { id: 'about', group: 'Go to', label: 'About', keywords: 'section who i am' },
  { id: 'nhit', group: 'Case studies', label: 'Graduate Engineer Trainee — AI Engineering', keywords: 'nhit national highways' },
  { id: 'resume', group: 'Actions', label: 'Download résumé', keywords: 'cv pdf' }
];

test('filterCommands matches labels and keywords and preserves order on empty query', () => {
  assert.deepStrictEqual(palette.filterCommands('', ITEMS).map(i => i.id), ['about', 'nhit', 'resume']);
  assert.deepStrictEqual(palette.filterCommands('about', ITEMS).map(i => i.id), ['about']);
  assert.deepStrictEqual(palette.filterCommands('nhit', ITEMS).map(i => i.id), ['nhit']);
  assert.deepStrictEqual(palette.filterCommands('cv', ITEMS).map(i => i.id), ['resume']);
  assert.deepStrictEqual(palette.filterCommands('zzz', ITEMS), []);
});

test('palette DOM and triggers exist', () => {
  const html = read('index.html');
  for (const id of ['paletteDialog', 'paletteInput', 'paletteList', 'paletteTrigger']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
});
