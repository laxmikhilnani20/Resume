const test = require('node:test');
const assert = require('node:assert');
const { match } = require('../assistant.js');
const KB = require('../data/assistant-knowledge.js');
const CASES = require('../data/case-studies.js');
const { read } = require('./helpers');

test('knowledge base is complete and valid', () => {
  assert.ok(Array.isArray(KB) && KB.length >= 28, 'at least 28 entries');
  const ids = KB.map(e => e.id);
  assert.strictEqual(new Set(ids).size, ids.length, 'unique ids');
  for (const e of KB) {
    assert.ok(e.id && e.question && e.answer.length >= 40, `entry ${e.id} has question + answer`);
    assert.ok(Array.isArray(e.keywords) && e.keywords.length >= 3, `entry ${e.id} has 3+ keywords`);
    for (const link of (e.links || [])) {
      if (link.case) assert.ok(CASES[link.case], `entry ${e.id} links to missing case ${link.case}`);
    }
  }
});

test('required entries exist', () => {
  const ids = new Set(KB.map(e => e.id));
  for (const id of ['intro', 'nhit', 'hcl', 'baseraa', 'humanizeiq', 'infosys', 'first-impression', 'meta-craftlab', 'experience-list', 'education', 'data-analyst', 'ai-ml-skills', 'programming', 'tools', 'projects', 'project-missing-person', 'project-forecast', 'project-compliance', 'project-blockchain', 'project-alpr', 'project-quiz', 'research', 'patent', 'certifications', 'leadership', 'volunteering', 'awards', 'contact', 'availability', 'resume']) {
    assert.ok(ids.has(id), `missing KB entry ${id}`);
  }
});

test('match picks the right topic for common HR questions', () => {
  const queries = [
    ['what does she do at nhit', 'nhit'],
    ['is she a data analyst', 'data-analyst'],
    ['how can i contact her', 'contact'],
    ['what has she researched', 'research'],
    ['what are her certifications', 'certifications'],
    ['download resume', 'resume'],
    ['who is laxmi khilnani', 'intro'],
    ['is she open to work', 'availability'],
    ['does she have a patent', 'patent'],
    ['where did she study', 'education']
  ];
  for (const [q, id] of queries) {
    const hit = match(q, KB);
    assert.ok(hit, `no match for "${q}"`);
    assert.strictEqual(hit.id, id, `"${q}" → ${hit && hit.id}`);
  }
});

test('match returns null for empty or unknown queries', () => {
  assert.strictEqual(match('', KB), null);
  assert.strictEqual(match('qwerty uiop', KB), null);
});

test('assistant DOM exists', () => {
  const html = read('index.html');
  for (const id of ['assistantToggle', 'assistantPanel', 'assistantMessages', 'assistantInput', 'assistantForm', 'assistantSuggestions', 'assistantClose']) {
    assert.ok(html.includes(`id="${id}"`), `missing #${id}`);
  }
});
