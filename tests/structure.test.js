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

test('cards.css is linked and defines the shared card anatomy', () => {
  const html = read('index.html');
  const p = html.indexOf('portfolio-refresh.css');
  const c = html.indexOf('cards.css');
  const i = html.indexOf('interactive.css');
  assert.ok(p !== -1 && c > p && i > c, 'cards.css loads between portfolio-refresh.css and interactive.css');
  const css = read('cards.css');
  for (const sel of ['.card-meta', '.card-index', '.card-type', '.card-definition', '.card-facts', '[data-case] > .detail-trigger']) {
    assert.ok(css.includes(sel), `cards.css defines ${sel}`);
  }
  assert.match(css, /\[data-case\]\s*>\s*\.detail-trigger\s*\{[^}]*margin-top:\s*auto/);
  assert.match(css, /\[data-case\]\s*\{[^}]*flex-direction:\s*column/);
});

test('about cards have meta rows, definitions and fact chips', () => {
  const html = read('sections/about.html');
  assert.strictEqual((html.match(/class="card-meta"/g) || []).length, 3);
  assert.strictEqual((html.match(/class="card-definition"/g) || []).length, 3);
  assert.strictEqual((html.match(/class="card-facts"/g) || []).length, 3);
});

test('skills: Data & Analytics is the first, featured, full-width card', () => {
  const html = read('sections/skills.html');
  const titles = [...html.matchAll(/<h3>([^<]+)<\/h3>/g)].map(m => m[1]);
  assert.strictEqual(titles[0], 'Data &amp; Analytics');
  assert.ok(html.includes('skill-card--featured'));
  assert.strictEqual((html.match(/class="card-meta"/g) || []).length, 7);
  assert.ok(read('cards.css').includes('.skill-card--featured'));
  assert.ok(read('cards.css').includes('grid-column: 1 / -1'));
});

test('experience cards have meta rows with dates and definitions', () => {
  const html = read('sections/experience.html');
  assert.strictEqual((html.match(/class="card-meta"/g) || []).length, 7);
  assert.strictEqual((html.match(/class="card-definition"/g) || []).length, 7);
  const headers = html.match(/<div class="timeline-header">[\s\S]*?<\/div>/g) || [];
  assert.strictEqual(headers.length, 7);
  for (const h of headers) assert.ok(!h.includes('timeline-date'), 'date moved out of timeline-header');
});

test('project cards use Font Awesome icon tiles instead of emoji', () => {
  const html = read('sections/projects.html');
  assert.strictEqual((html.match(/<div class="project-icon-area"><i class="fas fa-[a-z-]+"><\/i><\/div>/g) || []).length, 6);
  assert.strictEqual((html.match(/class="card-meta"/g) || []).length, 6);
  for (const emoji of ['🔍', '📈', '⚖️', '🔗', '🚗', '🎯']) {
    assert.ok(!html.includes(emoji), `emoji ${emoji} should be replaced`);
  }
});

test('research cards have meta rows with a status', () => {
  const html = read('sections/research.html');
  assert.strictEqual((html.match(/class="card-meta"/g) || []).length, 4);
  assert.ok(html.includes('card-status'));
});

test('achievements, education, leadership and volunteering have meta rows', () => {
  assert.strictEqual((read('sections/achievements.html').match(/class="card-meta"/g) || []).length, 6);
  assert.strictEqual((read('sections/education.html').match(/class="card-meta"/g) || []).length, 3);
  assert.strictEqual((read('sections/leadership.html').match(/class="card-meta"/g) || []).length, 2);
  assert.strictEqual((read('sections/volunteering.html').match(/class="card-meta"/g) || []).length, 1);
});

test('certificates and contact are structured', () => {
  const certs = read('sections/certificates.html');
  assert.strictEqual((certs.match(/class="card-meta"/g) || []).length, 22);
  const contact = read('sections/contact.html');
  assert.ok(!contact.includes('<h4'), 'no h4 headings in contact');
  assert.strictEqual((contact.match(/class="contact-label"/g) || []).length, 6);
  assert.strictEqual((contact.match(/class="contact-item"/g) || []).length, 6);
  assert.ok(contact.includes('class="contact-form-title"'));
});

test('cards.css overrides the old contact card look and insets certificate meta', () => {
  const css = read('cards.css');
  const rule = (selector) => {
    const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const match = css.match(new RegExp(escaped + '\\s*\\{([^}]*)\\}'));
    assert.ok(match, `cards.css defines ${selector}`);
    return match[1];
  };
  const contactItem = rule('.contact-item');
  for (const decl of ['flex-direction: row', 'background: transparent', 'border-radius: 0', 'box-shadow: none']) {
    assert.ok(contactItem.includes(decl), `.contact-item has ${decl}`);
  }
  const hover = rule('.contact-item:hover');
  assert.ok(hover.includes('transform: none'), '.contact-item:hover resets transform');
  assert.ok(hover.includes('box-shadow: none'), '.contact-item:hover resets box-shadow');
  const certMeta = rule('.certificate-card > .card-meta');
  assert.ok(certMeta.includes('margin: 1.25rem 1.75rem 1rem'), 'certificate meta is inset');
  const certBadge = rule('.certificate-card .certificate-icon-badge');
  assert.ok(certBadge.includes('top: 3.3rem'), 'certificate badge top offset');
  assert.ok(certBadge.includes('right: 1.75rem'), 'certificate badge right offset');
});
