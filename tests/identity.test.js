const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { read, exists, ROOT } = require('./helpers');

test('Data Analyst is a first-class identity in head metadata', () => {
  const html = read('index.html');
  const title = (html.match(/<title>([\s\S]*?)<\/title>/) || [])[1] || '';
  assert.ok(title.includes('Data Analyst'));
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
  assert.ok(desc.includes('Data Analyst'));
  const kw = (html.match(/<meta name="keywords" content="([^"]*)"/) || [])[1] || '';
  assert.ok(kw.includes('Data Analyst'));
});

test('hero presents AI Engineer, Data Analyst and Researcher and the résumé download', () => {
  const hero = read('sections/hero.html');
  assert.ok(hero.includes('AI ENGINEER · DATA ANALYST · RESEARCHER'));
  assert.ok(hero.includes('Laxmi_Khilnani_Resume.pdf'));
  assert.ok(hero.includes('id="startTourLink"'));
  assert.ok(hero.includes('200+'));
  const js = read('script.js');
  assert.match(js, /const roles = \[[^\]]*["']Data Analyst["']/);
  assert.ok(!js.includes('"Research Scholar"'));
});

test('about, leadership, contact and footer content updated', () => {
  const about = read('sections/about.html');
  assert.ok(about.includes('Data Analyst'));
  assert.ok(about.includes('AWS Certified AI Practitioner'));
  assert.ok(about.includes('IBM Data Science Professional'));
  const leadership = read('sections/leadership.html');
  assert.ok(leadership.includes('200+'));
  assert.ok(!leadership.includes('300+'));
  assert.ok(leadership.includes('40%'));
  const contact = read('sections/contact.html');
  assert.ok(contact.includes('Laxmi_Khilnani_Resume.pdf'));
  const index = read('index.html');
  assert.ok(index.includes('AI Engineer · Data Analyst · Full-Stack Developer'));
  assert.ok(index.includes('Laxmi_Khilnani_Resume.pdf'));
});

test('the résumé PDF exists and is a real PDF', () => {
  assert.ok(exists('Laxmi_Khilnani_Resume.pdf'));
  const buf = fs.readFileSync(path.join(ROOT, 'Laxmi_Khilnani_Resume.pdf'));
  assert.strictEqual(buf.subarray(0, 5).toString('latin1'), '%PDF-');
  assert.ok(!exists('Laxmi_khilnani_resume (2).pdf'));
});

test('config title updated', () => {
  assert.ok(read('_config.yml').includes('Data Analyst'));
});
