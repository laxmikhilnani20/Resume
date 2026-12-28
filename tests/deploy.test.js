const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

function ruleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp('(?:^|\\n)\\s*' + escaped + '\\s*\\{([^}]*)\\}'));
  return match ? match[1] : null;
}

function functionBody(src, name) {
  const start = src.indexOf('function ' + name + '(');
  assert.notStrictEqual(start, -1, `function ${name}() must exist`);
  const brace = src.indexOf('{', start);
  let depth = 0;
  for (let i = brace; i < src.length; i++) {
    if (src[i] === '{') depth++;
    else if (src[i] === '}') {
      depth--;
      if (depth === 0) return src.slice(brace + 1, i);
    }
  }
  throw new Error('unbalanced braces in ' + name);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test('_config.yml excludes dev files while CNAME stays served', () => {
  const config = read('_config.yml');
  const excludes = ['tests', 'docs', '.superpowers', 'README.md', 'Dockerfile', '.dockerignore', 'nginx.conf', '.gitignore', '.vscode', 'Proof Submission - Laxmi'];
  for (const entry of excludes) {
    assert.match(
      config,
      new RegExp('^\\s*-\\s*' + escapeRegExp(entry) + '\\s*$', 'm'),
      `_config.yml exclude list missing ${entry}`
    );
  }
  assert.ok(!/^\s*-\s*CNAME\s*$/m.test(config), 'CNAME must stay served on GitHub Pages');
});

test('stat counter clamps negative elapsed time', () => {
  const js = read('script.js');
  const counter = functionBody(js, 'updateCounter');
  assert.ok(counter.includes('const elapsed = Math.max(0, currentTime - startTime);'));
});

test('cards.css normalizes dates inside card meta rows', () => {
  const css = read('cards.css');

  const timeline = ruleBody(css, '.card-meta .timeline-date');
  assert.ok(timeline, '.card-meta .timeline-date rule exists');
  assert.match(timeline, /font-size:\s*inherit;/);
  assert.match(timeline, /font-weight:\s*inherit;/);
  assert.match(timeline, /letter-spacing:\s*inherit;/);
  assert.match(timeline, /background:\s*none;/);
  assert.match(timeline, /border:\s*0;/);
  assert.match(timeline, /padding:\s*0;/);
  assert.match(timeline, /color:\s*var\(--ink-2\);/);
  assert.match(timeline, /align-self:\s*center;/);

  const achievement = ruleBody(css, '.card-meta .achievement-date');
  assert.ok(achievement, '.card-meta .achievement-date rule exists');
  assert.match(achievement, /font-size:\s*inherit;/);
  assert.match(achievement, /font-weight:\s*inherit;/);
  assert.match(achievement, /letter-spacing:\s*inherit;/);
  assert.match(achievement, /background:\s*none;/);
  assert.match(achievement, /border:\s*0;/);
  assert.match(achievement, /padding:\s*0;/);
  assert.match(achievement, /color:\s*var\(--ink-2\);/);
  assert.match(achievement, /display:\s*inline;/);

  const durationRule = css.match(/\.card-meta \.leadership-duration,\s*\.card-meta \.volunteering-duration\s*\{([^}]*)\}/);
  assert.ok(durationRule, 'leadership/volunteering duration rule exists');
  assert.match(durationRule[1], /margin:\s*0;/);
  assert.match(durationRule[1], /font-style:\s*normal;/);
  assert.match(durationRule[1], /font-size:\s*inherit;/);
  assert.match(durationRule[1], /color:\s*var\(--ink-2\);/);
});

test('cards.css education highlights and project tech tweaks', () => {
  const css = read('cards.css');

  const education = ruleBody(css, '.education-highlights');
  assert.ok(education, '.education-highlights rule exists');
  assert.match(education, /box-shadow:\s*none;/);

  const educationHeading = ruleBody(css, '.education-highlights h4');
  assert.ok(educationHeading, '.education-highlights h4 rule exists');
  assert.match(educationHeading, /text-align:\s*left;/);

  const projectTech = ruleBody(css, '.project-tech span');
  assert.ok(projectTech, '.project-tech span rule exists');
  assert.match(projectTech, /font-weight:\s*400;/);
});

test('portfolio-refresh.css caps portrait labels at 300px on mobile', () => {
  const refresh = read('portfolio-refresh.css');
  const mobileBlock = refresh.match(/@media \(max-width: 768px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileBlock, '@media (max-width: 768px) block exists');
  const labelRule = mobileBlock[1].match(/\.portrait-label,\s*\.portrait-caption\s*\{([^}]*)\}/);
  assert.ok(labelRule, '.portrait-label, .portrait-caption rule exists in mobile block');
  assert.match(labelRule[1], /max-width:\s*300px;/);
});

test('portfolio-refresh.css portrait label has gap and wraps its spans', () => {
  const refresh = read('portfolio-refresh.css');
  const labelRule = ruleBody(refresh, '.portrait-label');
  assert.ok(labelRule, '.portrait-label rule exists');
  assert.match(labelRule, /gap:\s*\.75rem;/);
  assert.match(labelRule, /flex-wrap:\s*wrap;/);
});

test('portfolio-refresh.css switches hero stats to two columns at 1024px and below', () => {
  const refresh = read('portfolio-refresh.css');
  const block = refresh.match(/@media \(max-width: 1024px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(block, '@media (max-width: 1024px) block exists');
  const stats = block[1].match(/\.hero-stats\s*\{([^}]*)\}/);
  assert.ok(stats, '.hero-stats rule exists in 1024px block');
  assert.match(stats[1], /grid-template-columns:\s*repeat\(2,\s*1fr\);/);
  assert.match(stats[1], /gap:\s*1rem 0;/);

  const lastChild = block[1].match(/\.hero-stats \.stat-item:last-child\s*\{([^}]*)\}/);
  assert.ok(lastChild);
  assert.match(lastChild[1], /grid-column:\s*1 \/ -1;/);
  assert.match(lastChild[1], /border-right:\s*0;/);

  const odd = block[1].match(/\.hero-stats \.stat-item:nth-child\(odd\)\s*\{([^}]*)\}/);
  assert.ok(odd);
  assert.match(odd[1], /padding-left:\s*0;/);

  const even = block[1].match(/\.hero-stats \.stat-item:nth-child\(even\)\s*\{([^}]*)\}/);
  assert.ok(even);
  assert.match(even[1], /border-right:\s*0;/);

  const idx1024 = refresh.indexOf('@media (max-width: 1024px)');
  const idx768 = refresh.indexOf('@media (max-width: 768px)');
  assert.ok(idx1024 !== -1 && idx1024 < idx768, '1024px block precedes the 768px block');
});

test('assistant.js tracks and clears the pending typing timer on reset', () => {
  const js = read('assistant.js');
  assert.match(js, /var pendingTimer = null;/);
  assert.match(js, /var requestSeq = 0;/);

  const ask = functionBody(js, 'ask');
  assert.match(ask, /requestSeq\+\+;/);
  assert.match(ask, /var requestId = requestSeq;/);
  assert.match(ask, /var timerId = root\.setTimeout\(function \(\) \{/);
  assert.match(ask, /if \(pendingTimer === timerId\) pendingTimer = null;/);
  assert.match(ask, /if \(requestId !== requestSeq\) return;/);
  assert.match(ask, /pendingTimer = timerId;/);

  const reset = functionBody(js, 'reset');
  assert.match(reset, /requestSeq\+\+;/);
  assert.match(reset, /if \(pendingTimer !== null\)\s*\{/);
  assert.match(reset, /root\.clearTimeout\(pendingTimer\);/);
  assert.match(reset, /pendingTimer = null;/);
});

test('assistant knowledge base resolves nagpur to location and strengths agrees with 7 roles', () => {
  const KB = require('../data/assistant-knowledge.js');
  const { match } = require('../assistant.js');

  const contact = KB.find((entry) => entry.id === 'contact');
  const location = KB.find((entry) => entry.id === 'location');
  const strengths = KB.find((entry) => entry.id === 'strengths');
  assert.ok(contact && location && strengths);

  assert.ok(!contact.keywords.includes('nagpur'), 'contact no longer claims nagpur');
  assert.ok(location.keywords.includes('nagpur'), 'location keeps nagpur');
  assert.strictEqual(match('nagpur', KB).id, 'location');

  assert.ok(strengths.answer.includes('engineering experience across 7 roles on the portfolio'));
  assert.ok(!strengths.answer.includes('engineering experience across 6 roles'));

  const patent = KB.find((entry) => entry.id === 'patent');
  assert.ok(patent.keywords.includes('patent published'), 'patent entry has the multi-word keyword');
  assert.ok(patent.keywords.includes('published patent'), 'patent entry keeps published patent');
  assert.strictEqual(match('is the patent published', KB).id, 'patent');
  assert.strictEqual(match('is her patent published', KB).id, 'patent');
  assert.strictEqual(match('what has she published', KB).id, 'research');
});

test('interactive.css assistant topic chips use the surface token', () => {
  const css = read('interactive.css');
  const topic = ruleBody(css, '.assistant-topic');
  assert.ok(topic, '.assistant-topic rule exists');
  assert.match(topic, /background:\s*var\(--surface\);/);
  assert.ok(!/background:\s*var\(--surface-2\)/.test(topic));
});

test('docs match the contact implementation', () => {
  const spec = read('docs/superpowers/specs/2026-12-27-structure-and-privacy-design.md');
  const plan = read('docs/superpowers/plans/2026-12-27-structure-and-privacy.md');

  for (const doc of [spec, plan]) {
    assert.ok(!doc.includes('.contact-item--status'), 'stale .contact-item--status removed');
    assert.ok(doc.includes('.contact-details .contact-value'), 'documents .contact-details .contact-value');
    assert.ok(doc.includes('.contact-info > .contact-item:last-child'), 'documents the last-row divider selector');
  }

  assert.ok(!spec.includes('display serif 1.5rem'), 'spec no longer says 1.5rem');
  assert.ok(spec.includes('display serif 1.6rem'), 'spec reconciles form-title size to 1.6rem');
});

test('palette trigger accessible name includes its visible shortcut', () => {
  const html = read('index.html');
  assert.match(html, /id="paletteTrigger"[^>]*aria-label="Open command palette ⌘K"/);
});

test('resume contact line has literal spaces around the dot separators', () => {
  const html = read('resume.html');
  const match = html.match(/<p class="resume-contact">([\s\S]*?)<\/p>/);
  assert.ok(match, 'resume contact line exists');
  const text = match[1].replace(/<[^>]+>/g, '');
  assert.strictEqual(text, 'Nagpur, India · laxmikhilnani04@gmail.com · LinkedIn · GitHub · Portfolio · Google Scholar');
});
