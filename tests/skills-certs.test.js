const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { read, ROOT } = require('./helpers');

function skillProofs() {
  const src = read('script.js');
  const m = src.match(/const skillProofs = (\{[\s\S]*?\n    \});/);
  assert.ok(m, 'skillProofs map found');
  return eval('(' + m[1] + ')');
}

test('every skill tag has a non-empty proof entry', () => {
  const tags = [...read('sections/skills.html').matchAll(/data-skill="([^"]+)"/g)].map(x => x[1]);
  const proofs = skillProofs();
  assert.ok(tags.length >= 64, `expected 64+ tags, got ${tags.length}`);
  for (const tag of tags) {
    const p = proofs[tag];
    assert.ok(p, `missing proof for ${tag}`);
    assert.ok((p.certificates || []).length + (p.projects || []).length + (p.experience || []).length > 0, `empty proof for ${tag}`);
  }
});

test('new resume skills are present as tags', () => {
  const html = read('sections/skills.html');
  for (const s of ['TypeScript', 'PL/SQL', 'RAG Pipelines', 'Agentic Workflows', 'LLM Chaining', 'Prompt Engineering', 'Hugging Face Transformers', 'LangChain', 'Dify', 'n8n', 'GCP', 'Snowflake', 'REST APIs', 'Streamlit']) {
    assert.ok(html.includes(`data-skill="${s}"`), `missing skill tag ${s}`);
  }
  assert.ok(html.includes('Data &amp; Analytics'), 'Data & Analytics card exists');
});

test('all referenced proof PDFs exist and no double proofs/ prefix', () => {
  const proofs = skillProofs();
  for (const [skill, p] of Object.entries(proofs)) {
    for (const c of (p.certificates || [])) {
      if (!c.file) continue;
      assert.ok(!c.file.startsWith('proofs/'), `${skill} has proofs/ prefix in file`);
      assert.ok(fs.existsSync(path.join(ROOT, 'proofs', c.file)), `${skill} -> missing proofs/${c.file}`);
    }
  }
});

test('AWS and IBM Data Science Professional cards are present with correct links', () => {
  const html = read('sections/certificates.html');
  const aws = html.match(/<div class="certificate-card[^>]*data-title="AWS Certified AI Practitioner"[^>]*>/);
  assert.ok(aws, 'AWS card exists');
  assert.ok(aws[0].includes('https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url'));
  assert.ok(!aws[0].includes('data-pdf='));
  const ibm = html.match(/<div class="certificate-card[^>]*data-title="IBM Data Science Professional"[^>]*>/);
  assert.ok(ibm, 'IBM card exists');
  assert.ok(!ibm[0].includes('data-verify='));
  assert.ok(!ibm[0].includes('data-pdf='));
});

test('every certificate data-pdf resolves to an existing file', () => {
  const html = read('sections/certificates.html');
  const pdfs = [...html.matchAll(/data-pdf="([^"]+)"/g)].map(x => x[1]);
  assert.ok(pdfs.length >= 20);
  for (const p of pdfs) assert.ok(fs.existsSync(path.join(ROOT, p)), `missing ${p}`);
});
