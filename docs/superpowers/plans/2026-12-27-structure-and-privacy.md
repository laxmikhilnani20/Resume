# Structure & Privacy Pass Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove Laxmi's phone number from the public portfolio (including the downloadable résumé PDF), fill the hero's empty space with a structured profile spec list and a 5-stat "AT A GLANCE" strip, and give every section's cards one defined anatomy (meta row, definition, body, fact chips, pinned footer).

**Architecture:** Same static vanilla HTML/CSS/JS site, no build step. A new `cards.css` layer defines the shared card anatomy; section partials in `sections/*.html` gain `.card-meta` / `.card-definition` / `.card-facts` rows; `portfolio-refresh.css` gains the hero spec styles; `resume.html` is a new print-ready résumé source used to regenerate `Laxmi_Khilnani_Resume.pdf` with Chrome. Tests use the existing Node harness (`tests/helpers.js`, `node --test tests/`).

**Tech Stack:** HTML5, CSS custom properties, vanilla JS, Google Fonts, Node 26 test runner, Google Chrome headless (`--print-to-pdf`), Python `pypdf` (verification only).

**Spec:** `docs/superpowers/specs/2026-12-27-structure-and-privacy-design.md`

**Base:** commit `ccfb4f6bba46fd7a8002f553b59d06e362180be` on branch `feat/playable-portfolio` in `/Users/laxmikhilnani/.local/share/opencode/worktree/39ad2e/playable-portfolio`.

## Global Constraints

- No backend, no network requests for content, no API keys, no analytics. Browser state stays `localStorage['lk-explore-v1']` and `localStorage['theme']`.
- No build step and no npm dependencies: tests run with `node --test tests/`.
- Every JS data file stays Node-requirable (`module.exports`) and sets its `window` global.
- Must work over `https://`, `http://localhost` and `file://` (no `fetch()` for content).
- Keep existing behaviour working: section loader, `window.onSectionsLoaded`, theme toggle, mobile nav, smooth scroll, scroll-spy, scroll-to-top, certificate filter + `#pdfModal`, `#skillModal` + `skillProofs`, case-study dialog (`PortfolioUI`), labs, palette, tour, progress, assistant.
- Every `data-pdf` attribute and every `skillProofs` `file` value must resolve to a real file in `proofs/`.
- The phone number (`+91 82378 41489`, `82378`, `8237841489`, `tel:+918237841489`) must not appear anywhere in site code, assistant answers, or docs. Email `laxmikhilnani04@gmail.com` stays.
- Latest resume is the source of truth (CSI `200+`; keep Meta Craftlab; patent `published`; AWS Credly link; IBM Data Science Professional name only; keep "Blockchain Event Verification" wording).
- `prefers-reduced-motion: reduce` disables animation; all controls keyboard operable; AA contrast.
- Run `node --check` on changed JS and the task's tests before committing.
- Do not modify existing tests to make new code pass.

## Review Focus

1. **Heading order (Lighthouse):** contact labels become `<h3>`; no `<h4>` remains directly under the section `<h2>`.
2. **Card footer alignment:** every `[data-case]` card is `display:flex; flex-direction:column` and its `.detail-trigger` is pinned with `margin-top:auto`; the trigger still opens the right case after the markup reshuffle.
2. **Certificate interactions:** adding `.card-meta` rows must not break the `cert-type-*` filter or the `.btn-preview-pdf` / `.btn-verify-online` bindings in `script.js`.
4. **Skills order and grid:** Data & Analytics is first and spans the full row; proof-modal clicks still work for every `data-skill` tag (64 tags).
5. **Résumé PDF:** regenerated PDF is exactly one page, contains every resume section, and has no phone digits (raw or decompressed streams).
6. **Responsive:** no horizontal overflow at 1440px, 756px and 375px in both themes; `.hero-spec` fits on mobile; hero portrait/spec stack cleanly.

---

### Task 1: Remove the phone number from the site, assistant and docs

**Files:**
- Modify: `sections/contact.html`
- Modify: `data/assistant-knowledge.js`
- Modify: `docs/superpowers/specs/2026-12-26-playable-portfolio-design.md`
- Modify: `docs/superpowers/plans/2026-12-26-playable-portfolio.md`
- Create: `tests/privacy.test.js`

**Interfaces:**
- Produces: `tests/privacy.test.js` with the phone-removal tests (extended in Task 2 with the résumé tests).
- Produces: `match('phone number', KB)` → the `contact` KB entry whose answer contains the email and no phone digits.

- [ ] **Step 1: Write the failing test `tests/privacy.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

const PHONE_RE = /82378|8237841489/;

test('phone number is removed from contact section, assistant knowledge and docs', () => {
  const files = [
    'sections/contact.html',
    'data/assistant-knowledge.js',
    'index.html',
    'script.js',
    'docs/superpowers/specs/2026-12-26-playable-portfolio-design.md',
    'docs/superpowers/plans/2026-12-26-playable-portfolio.md'
  ];
  for (const file of files) {
    assert.ok(!PHONE_RE.test(read(file)), `${file} still contains the phone number`);
  }
  const contact = read('sections/contact.html');
  assert.ok(!contact.includes('tel:'), 'no tel: link');
  assert.ok(!contact.includes('<h4>Phone</h4>'), 'no Phone block');
  assert.ok(contact.includes('laxmikhilnani04@gmail.com'), 'email stays');
});

test('assistant still answers phone questions with email only', () => {
  const { match } = require('../assistant.js');
  const KB = require('../data/assistant-knowledge.js');
  const hit = match('phone number', KB);
  assert.ok(hit, 'phone question matched');
  assert.strictEqual(hit.id, 'contact');
  assert.ok(hit.answer.includes('laxmikhilnani04@gmail.com'));
  assert.ok(!/82378|\+91/.test(hit.answer));
  const avail = KB.find(e => e.id === 'availability');
  assert.ok(avail);
  assert.ok(!/82378|\+91/.test(avail.answer));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/privacy.test.js`
Expected: FAIL — the contact section, `assistant-knowledge.js` and both docs still contain `82378`.

- [ ] **Step 3: Remove the Phone block from `sections/contact.html`**

Delete the whole `<div class="contact-item">` block containing `<h4>Phone</h4>`, `<p>+91 82378 41489</p>` and `<a href="tel:+918237841489" class="contact-link">Call →</a>`. Leave the Email block first, then LinkedIn, GitHub, Google Scholar, Résumé, Location & Status.

- [ ] **Step 4: Update the two answers in `data/assistant-knowledge.js`**

- `contact` entry answer →
  `"You can reach Laxmi by email at laxmikhilnani04@gmail.com. She is based in Nagpur, India, and is also on LinkedIn, GitHub and Google Scholar."`
  (keep the existing keywords including `phone`, `phone number`, `call`).
- `availability` entry answer →
  `"Yes. Laxmi is open to full-time roles, internships and research collaborations. You can reach her at laxmikhilnani04@gmail.com, and her résumé is available as a PDF on the portfolio."`

Confirm `grep -n "82378\|+91\|by phone" data/assistant-knowledge.js` prints nothing.

- [ ] **Step 5: Scrub the number from the two docs**

- `docs/superpowers/specs/2026-12-26-playable-portfolio-design.md`: in the "Latest resume facts" line, change `Nagpur, India, laxmikhilnani04@gmail.com, +91 82378 41489.` to `Nagpur, India, laxmikhilnani04@gmail.com (phone removed from the public site).`
- `docs/superpowers/plans/2026-12-26-playable-portfolio.md`: in the Task 13 KB bullet for `contact`, remove `phone +91 82378 41489, ` so it reads `- \`contact\` — email laxmikhilnani04@gmail.com, LinkedIn, GitHub, Google Scholar, Nagpur`.

Confirm `grep -rn "82378" docs/` prints nothing.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check data/assistant-knowledge.js && node --test tests/`
Expected: all tests pass, including the 2 new privacy tests (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add sections/contact.html data/assistant-knowledge.js docs/superpowers/specs/2026-12-26-playable-portfolio-design.md docs/superpowers/plans/2026-12-26-playable-portfolio.md tests/privacy.test.js
git commit -m "feat: remove phone number from site, assistant and docs"
```

---

### Task 2: Regenerate the résumé PDF without the phone number

**Files:**
- Create: `resume.html`
- Modify: `Laxmi_Khilnani_Resume.pdf` (regenerated binary)
- Modify: `tests/privacy.test.js` (append the résumé test)

**Interfaces:**
- Produces: `resume.html` at the repo root (print-ready, one A4 page, Editorial Lab style, no phone number).
- Produces: `Laxmi_Khilnani_Resume.pdf` generated from `resume.html` with `%PDF-` header and no `82378`/`+91` in text.

- [ ] **Step 1: Append the failing test to `tests/privacy.test.js`**

```js
const fs = require('node:fs');
const path = require('node:path');
const zlib = require('node:zlib');
const { exists, ROOT } = require('./helpers');

test('resume HTML source and regenerated PDF contain no phone number', () => {
  assert.ok(exists('resume.html'), 'resume.html exists');
  const src = read('resume.html');
  assert.ok(src.includes('Laxmi Khilnani'));
  assert.ok(src.includes('laxmikhilnani04@gmail.com'));
  assert.ok(!PHONE_RE.test(src));
  assert.ok(src.includes('PROFESSIONAL SUMMARY'));
  assert.ok(src.includes('LEADERSHIP AND AWARDS'));

  const buf = fs.readFileSync(path.join(ROOT, 'Laxmi_Khilnani_Resume.pdf'));
  assert.strictEqual(buf.subarray(0, 5).toString('latin1'), '%PDF-');
  const latin1 = buf.toString('latin1');
  assert.ok(!latin1.includes('82378'), 'raw PDF contains no phone digits');

  let foundPhone = false;
  const re = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m;
  while ((m = re.exec(latin1)) !== null) {
    const chunk = Buffer.from(m[1], 'latin1');
    if (chunk.toString('latin1').includes('82378')) foundPhone = true;
    try {
      const inflated = zlib.inflateSync(chunk);
      if (inflated.toString('latin1').includes('82378')) foundPhone = true;
    } catch (err) {
      /* not a Flate stream */
    }
  }
  assert.ok(!foundPhone, 'no phone digits inside PDF streams');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/privacy.test.js`
Expected: FAIL — `resume.html` does not exist.

- [ ] **Step 3: Create `resume.html`**

Create a self-contained, print-ready résumé that mirrors the latest resume text exactly, minus the phone number. Include the Google Fonts link (Instrument Serif, JetBrains Mono, Inter) and print CSS `@page { size: A4; margin: 10mm 12mm; }`. Suggested structure:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Laxmi Khilnani — Résumé</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style> /* Editorial Lab print styles, A4 */ </style>
</head>
<body>
  <main class="resume">
    <header class="resume-head">
      <h1>Laxmi Khilnani</h1>
      <p class="resume-contact">Nagpur, India · <a href="mailto:laxmikhilnani04@gmail.com">laxmikhilnani04@gmail.com</a> · <a href="https://www.linkedin.com/in/laxmi-khilnani20">LinkedIn</a> · <a href="https://github.com/laxmikhilnani20">GitHub</a> · <a href="https://laxmi.dev">Portfolio</a> · <a href="https://scholar.google.com/citations?user=XkvpwXAAAAAJ&hl=en">Google Scholar</a></p>
    </header>
    <!-- sections: PROFESSIONAL SUMMARY, TECHNICAL SKILLS, WORK EXPERIENCE, PROJECTS, RESEARCH PUBLICATIONS, EDUCATION, CERTIFICATIONS, LEADERSHIP AND AWARDS -->
  </main>
</body>
</html>
```

Content must match the latest resume exactly (minus the phone):
- **PROFESSIONAL SUMMARY** — "Computer Science graduate (CGPA 8.47/10.0) with extensive industry experience architecting and shipping production AI systems, including enterprise RAG pipelines, agentic LLM workflows, automated OCR, and scalable data engineering across 6 engineering roles. Published researcher in IEEE and ICRITO indexed conferences with a proven track record in end-to-end machine learning and cloud automation."
- **TECHNICAL SKILLS** — the 4 labelled bullets (Programming; Machine Learning & AI; Frameworks & Libraries; Cloud, Automation & Tools) with exact lists.
- **WORK EXPERIENCE** — all 6 roles with exact titles, orgs, locations, dates and bullets from the latest resume (NHIT Oct 2026 – Present; HCL Technologies, Nagpur, India, Mar 2026 – Oct 2026; Baseraa, Bengaluru, India (Remote), Dec 2025 – Mar 2026; HumanizeIQ, New Jersey, USA (Remote), Jul 2025 – Oct 2025; Infosys, Remote, Dec 2024 – Feb 2025; First Impression Technologies, Nagpur, India, Jul 2024 – Aug 2024).
- **PROJECTS** — Real-Time Missing Person Detection (GitHub link `https://github.com/laxmikhilnani20/Finding_Missing_Person`) and Macro-Economic Predictive Engine (Demo `https://ds-mini-project.streamlit.app`, GitHub `https://github.com/laxmikhilnani20/DS_Mini_Project`) with tech lines and bullets.
- **RESEARCH PUBLICATIONS** — the 3 papers with [View] links to the Scholar URLs used in `sections/research.html` for the first two (`...u-x6o8ySG0sC`, `...u5HHmVD_uO8C`), and the descriptions.
- **EDUCATION** — Symbiosis International University, Nagpur, India, 2022-2026; B.Tech in Computer Science and Engineering, CGPA: 8.47 / 10.0 (Graduated).
- **CERTIFICATIONS** — AWS Certified AI Practitioner [Verify → `https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url`], Machine Learning Specialization (DeepLearning.AI & Stanford), IBM Data Science Professional, ServiceNow: CSA, CAD.
- **LEADERSHIP AND AWARDS** — the 3 bullets exactly.

Style guidance: `h1` in Instrument Serif ~40px, section `h2` in JetBrains Mono uppercase `letter-spacing: .14em` 10px with a 1px bottom border, body Inter ~9.5-10px, line-height ~1.35, tight margins so the content fits on ONE A4 page. Links in accent blue `#1d5c86`, no underline.

- [ ] **Step 4: Generate the PDF with Chrome headless**

Make sure a local server is running: `python3 -m http.server 8766 --bind 127.0.0.1` from the repo root (start in background if needed). Then:

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=5000 --print-to-pdf="/Users/laxmikhilnani/.local/share/opencode/worktree/39ad2e/playable-portfolio/Laxmi_Khilnani_Resume.pdf" "http://127.0.0.1:8766/resume.html"
```

If `--no-pdf-header-footer` is not recognised by this Chrome version, try `--print-to-pdf-no-header`.

- [ ] **Step 5: Verify the PDF**

Run this check (pypdf is installed):

```bash
python3 - <<'PY'
from pypdf import PdfReader
r = PdfReader('Laxmi_Khilnani_Resume.pdf')
print('pages:', len(r.pages))
t = '\n'.join(p.extract_text() or '' for p in r.pages)
for needle in ['Laxmi Khilnani', 'PROFESSIONAL SUMMARY', 'TECHNICAL SKILLS', 'WORK EXPERIENCE', 'PROJECTS', 'RESEARCH PUBLICATIONS', 'EDUCATION', 'CERTIFICATIONS', 'LEADERSHIP AND AWARDS']:
    print(needle, '->', needle in t)
print('has phone:', '82378' in t or '+91' in t)
PY
```

Expected: `pages: 1`, every section `True`, `has phone: False`. If the PDF is more than one page, tighten the print CSS (smaller font/margins) and regenerate until it is one page.

Also take a screenshot of `resume.html` at ~820px width in the browser (or Chrome headless `--screenshot`) and check it looks clean.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`), including the new résumé test.

- [ ] **Step 7: Commit**

```bash
git add resume.html Laxmi_Khilnani_Resume.pdf tests/privacy.test.js
git commit -m "feat: regenerate resume PDF without phone number from resume.html"
```

---

### Task 3: Hero restructure — profile spec list + AT A GLANCE 5-stat strip

**Files:**
- Modify: `sections/hero.html`
- Modify: `portfolio-refresh.css`
- Create: `tests/structure.test.js`

**Interfaces:**
- Produces: `.hero-spec` (`<dl>` with 4 `.hero-spec-row` entries: Role, Focus, Status, Location) inside `.hero-image`; `.status-dot`; `.hero-stats-kicker`; 5 `.stat-item`s; `.hero-note` removed.
- Produces: `tests/structure.test.js` (extended by Tasks 4-7).

- [ ] **Step 1: Write the failing test `tests/structure.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/structure.test.js`
Expected: FAIL — hero has no `.hero-spec`, no `AT A GLANCE`, only 4 stat items, and still has `.hero-note`.

- [ ] **Step 3: Update `sections/hero.html`**

- Remove `<p class="hero-note">…</p>`.
- Replace the `.hero-image` block with:

```html
      <div class="hero-image">
        <div class="portrait-label"><span>PROFILE · 2026</span><span>AI ENGINEERING / RESEARCH</span></div>
        <div class="profile-ring"><div class="profile-inner"><img src="./images/laxmi.jpg" alt="Laxmi Khilnani"></div></div>
        <div class="portrait-caption"><span>LAXMI KHILNANI</span><span>NAGPUR, INDIA</span></div>
        <dl class="hero-spec">
          <div class="hero-spec-row"><dt>Role</dt><dd>Graduate Engineer Trainee — AI Engineering · NHIT</dd></div>
          <div class="hero-spec-row"><dt>Focus</dt><dd>RAG pipelines · Agentic workflows · Data analytics · Computer vision</dd></div>
          <div class="hero-spec-row"><dt>Status</dt><dd><span class="status-dot" aria-hidden="true"></span>Open to full-time roles</dd></div>
          <div class="hero-spec-row"><dt>Location</dt><dd>Nagpur, Maharashtra, India</dd></div>
        </dl>
      </div>
```

- Immediately before `<div class="hero-stats">` add `<div class="hero-stats-kicker">AT A GLANCE</div>`.
- Inside `.hero-stats`, keep the 4 existing items and add the patent stat after the research stat:

```html
      <div class="stat-item fade-in"><div class="stat-number" data-target="1">1</div><div class="stat-label">Published patent</div></div>
```

So the 5 stats are: CGPA / 10.0 (8.47), Engineering roles (6+), Research publications (3), Published patent (1), Students reached as CSI lead (200+).

- [ ] **Step 4: Update `portfolio-refresh.css`**

Add the hero spec styles (exact values in the spec §5):

```css
.hero-spec {
  margin: 1.25rem 0 0;
  border-top: 1px solid var(--line);
}
.hero-spec-row {
  display: grid;
  grid-template-columns: 4.6rem 1fr;
  gap: .75rem;
  padding: .55rem 0;
  border-bottom: 1px solid var(--line);
}
.hero-spec-row dt {
  font-family: var(--font-mono);
  font-size: .62rem;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--accent);
}
.hero-spec-row dd {
  margin: 0;
  font-size: .82rem;
  line-height: 1.45;
  color: var(--ink);
}
.status-dot {
  display: inline-block;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--ok);
  margin-right: .45rem;
}
.hero-stats-kicker {
  font-family: var(--font-mono);
  font-size: .68rem;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--accent);
  margin-bottom: .5rem;
}
```

Change `.hero-stats` to `grid-template-columns: repeat(5, 1fr);` (add the property to the existing `.hero-stats` rule in `portfolio-refresh.css`). Change desktop `.hero-image { max-width: 360px; }`.

IMPORTANT: keep the existing `.hero-note` CSS rule in `portfolio-refresh.css` (`color: var(--ink-2)`) even though the element is removed from `hero.html` — `tests/design.test.js` asserts that selector exists.

In the existing `@media (max-width: 768px)` block add/ensure:

```css
  .hero-image { width: 100%; max-width: none; }
  .hero-image .profile-ring { max-width: 300px; }
  .hero-description { max-width: none; }
  .hero-stats { grid-template-columns: repeat(2, 1fr); }
  .hero-stats .stat-item:last-child { grid-column: 1 / -1; border-right: 0; }
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 6: Commit**

```bash
git add sections/hero.html portfolio-refresh.css tests/structure.test.js
git commit -m "feat: structure the hero with a profile spec list and 5-stat strip"
```

---

### Task 4: Card system foundation (`cards.css`) + About and Skills cards

**Files:**
- Create: `cards.css`
- Modify: `index.html` (link `cards.css` between `portfolio-refresh.css` and `interactive.css`)
- Modify: `sections/about.html`, `sections/skills.html`
- Modify: `tests/structure.test.js` (append tests)

**Interfaces:**
- Produces `cards.css` with `.card-meta`, `.card-index`, `.card-type`, `.card-status`, `.card-count`, `.card-definition`, `.card-facts`, `[data-case]`, `[data-case] > .detail-trigger`, `.project-card > .detail-trigger`, `.skill-card--featured`.
- Produces 7 `.skill-card`s with Data & Analytics first and `skill-card--featured` (spanning the 3-column grid).

- [ ] **Step 1: Append the failing tests to `tests/structure.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/structure.test.js`
Expected: FAIL — `cards.css` does not exist.

- [ ] **Step 3: Create `cards.css`**

Use the anatomy from spec §6 exactly (token-based): `[data-case] { display:flex; flex-direction:column; }`, `.card-meta`, `.card-index`, `.card-type`, `.card-status`, `.card-count` (mono, `color: var(--ink-2)`), `.card-definition`, `.card-facts`, `.card-facts span`, `[data-case] > .detail-trigger` pinned with `margin-top:auto` and a top hairline, `[data-case] > .detail-trigger span { margin-left:0; }`, `.project-card > .detail-trigger { margin:auto 1.75rem 1.4rem; width:auto; align-self:stretch; }`, `.skill-card--featured { grid-column: 1 / -1; }`. Also add dark-mode-safe colors via tokens only (no hard-coded colors).

- [ ] **Step 4: Link `cards.css` in `index.html`**

Between `portfolio-refresh.css` and `interactive.css`:

```html
  <link href="portfolio-refresh.css" rel="stylesheet">
  <link href="cards.css" rel="stylesheet">
  <link href="interactive.css" rel="stylesheet">
```

- [ ] **Step 5: Restructure the About cards (`sections/about.html`)**

Each `.about-card` gets a `.card-meta` first, a `.card-definition` after the `<h3>`, and a `.card-facts` after the `<ul>`. Exact values:

- Card 1 (`about:builder`): meta `<span class="card-index">01</span><span class="card-type">About · Builder</span>`; definition `Turns ideas into shipped AI systems — from RAG and computer vision to dashboards.`; facts: `8.47 CGPA`, `3 IEEE papers`, `1 patent`, `10+ projects`.
- Card 2 (`about:technical`): meta `02` + `About · Technical`; definition `Python, LLMs, data platforms and enterprise automation.`; facts: `AWS AI Practitioner`, `IBM Data Science`, `ServiceNow CSA + CAD`, `NHIT`.
- Card 3 (`about:leadership`): meta `03` + `About · Leadership`; definition `Leads communities and teams while shipping engineering work.`; facts: `CSI Lead`, `IEEE Vice Chair`, `Best Student Award`, `120+ volunteer hrs`.

- [ ] **Step 6: Restructure the Skills cards (`sections/skills.html`)**

- Move the `Data & Analytics` card to be the FIRST `.skill-card` in `.skills-grid`, change its class to `skill-card skill-card--featured fade-in`, and keep its 10 tags.
- Every `.skill-card` gets a `.card-meta` right after its opening tag: `<span class="card-index">01</span><span class="card-type">Skills</span><span class="card-count">10</span>` (count = number of `data-skill` tags in that card; indexes 01..07 in final order), and a `.card-definition` after the card header (or after the `.card-meta`) with:
  1. Data & Analytics (10): `SQL, dashboards and the data stack I use to turn raw data into decisions.`
  2. Programming Languages (8): `The languages I write daily, from Python and SQL to TypeScript.`
  3. Web Development (6): `Frontend, APIs and the glue that turns models into products.`
  4. Database Management (5): `Relational, document and cloud warehouses.`
  5. AI & Machine Learning (16): `Models, embeddings, RAG pipelines and LLM workflows.`
  6. Tools & Platforms (11): `Automation, cloud and developer tooling.`
  7. Specializations (8): `Domains I've researched, published on and shipped in.`
- Keep every `data-skill` attribute and the existing icon/header markup (`.skill-card-header`).

- [ ] **Step 7: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git add cards.css index.html sections/about.html sections/skills.html tests/structure.test.js
git commit -m "feat: add shared card anatomy and restructure about and skills cards"
```

---

### Task 5: Card system — Experience, Projects and Research

**Files:**
- Modify: `sections/experience.html`, `sections/projects.html`, `sections/research.html`
- Modify: `cards.css`
- Modify: `tests/structure.test.js` (append tests)

**Interfaces:**
- Consumes: `cards.css` anatomy from Task 4.
- Produces: `.card-meta` in all 7 experience cards, all 6 project cards, all 4 research cards; project icon tiles using `fas` icons; `.project-tech span` styled like `.card-facts span`.

- [ ] **Step 1: Append the failing tests to `tests/structure.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/structure.test.js`
Expected: FAIL — experience/project/research cards have no `.card-meta`; project cards still use emoji.

- [ ] **Step 3: Update `sections/experience.html` (7 cards)**

For each `.timeline-content`:
- Add at the top: `<div class="card-meta"><span class="card-index">01</span><span class="card-type">Experience</span><span class="timeline-date">October 2026 – Present</span></div>` (indexes 01..07, dates from the existing `.timeline-date`).
- Remove the `.timeline-date` span from `.timeline-header` (so the date only appears once, in the meta row).
- After `.timeline-company`, add `<p class="card-definition">…</p>` with the definitions from spec §6, and after the `.timeline-details` list add `<div class="card-facts"><span>…</span>…</div>` with the 3 stack chips per role from spec §6:
  - NHIT: `RAG pipelines`, `LLM orchestration`, `Power Automate` — definition `Domain-specific RAG pipelines and Power Automate workflows for highway infrastructure documents.`
  - HCL: `Snowflake`, `PL/SQL`, `Python` — `Snowflake schema design, query optimisation and PL/SQL automation for production datasets.`
  - Baseraa: `ALPR`, `OCR`, `Generative AI` — `End-to-end ALPR for PARKQ plus generative research for ad creatives.`
  - HumanizeIQ: `Project Aura`, `Dify`, `n8n` — `Project Aura, chained LLM outreach and NLP pipelines across applied AI products.`
  - Infosys: `RAG`, `Vector DB`, `Streamlit` — `End-to-end RAG legal compliance checker with a vector knowledge base and full-stack UI.`
  - First Impression: `Snowflake`, `Python`, `Dashboards` — `Snowflake + Python analytics with interactive dashboards for business units.`
  - Meta Craftlab: `SvelteKit`, `REST APIs`, `Git` — `SvelteKit components, REST integration and Agile delivery.`

- [ ] **Step 4: Update `sections/projects.html` (6 cards)**

For each `.project-card`:
- Replace the emoji in `.project-icon-area` with `<div class="project-icon-area"><i class="fas fa-…"></i></div>` using, in order: `fa-video`, `fa-chart-line`, `fa-scale-balanced`, `fa-link`, `fa-car`, `fa-bullseye`.
- At the top of `.project-content`, before `<h3>`, add `<div class="card-meta"><span class="card-index">01</span><span class="card-type">Project · Computer Vision</span></div>` with types in order: `Project · Computer Vision`, `Project · Data Analytics & ML`, `Project · RAG & NLP`, `Project · Blockchain`, `Project · Computer Vision`, `Project · Full-Stack` and indexes 01..06.

In `cards.css` add:
```css
.project-icon-area {
  width: 44px; height: 44px; padding: 0;
  margin: 1.5rem 1.75rem 0;
  display: flex; align-items: center; justify-content: center;
  border: 1px solid var(--line); border-radius: 6px;
  background: var(--surface-2); color: var(--ink);
  font-size: 1.05rem;
}
.project-tech span {
  font-family: var(--font-mono); font-size: .64rem; letter-spacing: .04em;
  padding: .28rem .5rem; border: 1px solid var(--line); border-radius: 3px;
  background: var(--surface-2); color: var(--ink-2);
}
```

- [ ] **Step 5: Update `sections/research.html` (4 cards)**

Replace each `<div class="research-venue">…</div>` with a `.card-meta` row:
- Paper 1: `<span class="card-index">01</span><span class="card-type">Research · ICRITO 2024</span><span class="card-status">Published</span>`
- Paper 2: `02` + `Research · ICSD 2024` + `Published`
- Paper 3: `03` + `Research · ICECCT 2024` + `Published`
- Patent: `04` + `Patent · Published` + `Published`

Keep everything else (icon, h3, `.research-date`, `.research-description`, link/button, `data-case`).

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add sections/experience.html sections/projects.html sections/research.html cards.css tests/structure.test.js
git commit -m "feat: restructure experience, project and research cards"
```

---

### Task 6: Card system — Achievements, Education, Leadership, Volunteering

**Files:**
- Modify: `sections/achievements.html`, `sections/education.html`, `sections/leadership.html`, `sections/volunteering.html`
- Modify: `cards.css`
- Modify: `tests/structure.test.js` (append test)

**Interfaces:**
- Produces: `.card-meta` counts: achievements 6, education 3, leadership 2, volunteering 1.

- [ ] **Step 1: Append the failing test to `tests/structure.test.js`**

```js
test('achievements, education, leadership and volunteering have meta rows', () => {
  assert.strictEqual((read('sections/achievements.html').match(/class="card-meta"/g) || []).length, 6);
  assert.strictEqual((read('sections/education.html').match(/class="card-meta"/g) || []).length, 3);
  assert.strictEqual((read('sections/leadership.html').match(/class="card-meta"/g) || []).length, 2);
  assert.strictEqual((read('sections/volunteering.html').match(/class="card-meta"/g) || []).length, 1);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/structure.test.js`
Expected: FAIL — counts are 0.

- [ ] **Step 3: Update `sections/achievements.html` (6 cards)**

Inside each `.achievement-content`, before the `<h3>`, add:

```html
<div class="card-meta"><span class="card-index">01</span><span class="card-type">Achievement</span><span class="achievement-date">2022 – Present</span></div>
```

with index 01..06 and the existing date text moved from the bottom `.achievement-date` span (delete the bottom span). Keep the icon and description.

- [ ] **Step 4: Update `sections/education.html` (3 cards)**

- `.edu-card`: add `<div class="card-meta"><span class="card-index">01</span><span class="card-type">Education · B.Tech</span><span class="card-status">2022 – 2026</span></div>` as its first child.
- `.lang-card`: add `<div class="card-meta"><span class="card-index">02</span><span class="card-type">Languages</span></div>` as its first child (before the `<h3>`).
- `.education-highlights`: add `<div class="card-meta"><span class="card-index">03</span><span class="card-type">Coursework</span></div>` as its first child, before `<h4>Relevant Coursework</h4>`.

In `cards.css` add `.education-highlights { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; padding: 1.5rem 2rem; margin-top: 1.5rem; }` if it doesn't already look like a card, and `.lang-card { display: flex; flex-direction: column; }`.

- [ ] **Step 5: Update `sections/leadership.html` (2 cards)**

In each `.leadership-content`:
- Add as first child: `<div class="card-meta"><span class="card-index">01</span><span class="card-type">Leadership</span><span class="leadership-duration">2024 – 2025</span></div>` (02 for the IEEE card with `2023 – 2024`).
- Remove the standalone `<p class="leadership-duration">…</p>` line.
- In `cards.css` ensure `.leadership-content { display:flex; flex-direction:column; height:100%; }`.

- [ ] **Step 6: Update `sections/volunteering.html` (1 card)**

In `.volunteering-content`:
- Add as first child: `<div class="card-meta"><span class="card-index">01</span><span class="card-type">Volunteering</span><span class="volunteering-duration">July – November 2024</span></div>`.
- Remove the standalone `<p class="volunteering-duration">…</p>` line.
- In `cards.css` ensure `.volunteering-content { display:flex; flex-direction:column; height:100%; }`.

- [ ] **Step 7: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git add sections/achievements.html sections/education.html sections/leadership.html sections/volunteering.html cards.css tests/structure.test.js
git commit -m "feat: structure achievement, education, leadership and volunteering cards"
```

---

### Task 7: Card system — Certificates (22) and Contact structure

**Files:**
- Modify: `sections/certificates.html`
- Modify: `sections/contact.html`
- Modify: `cards.css`
- Modify: `tests/structure.test.js` (append test)

**Interfaces:**
- Produces: `.card-meta` on all 22 certificate cards; certificate actions pinned to the card bottom.
- Produces: contact items use `<h3 class="contact-label">` (6 items, no `<h4>`), and `<h3 class="contact-form-title">Send a message</h3>` above `#contactForm`.

- [ ] **Step 1: Append the failing test to `tests/structure.test.js`**

```js
test('certificates and contact are structured', () => {
  const certs = read('sections/certificates.html');
  assert.strictEqual((certs.match(/class="card-meta"/g) || []).length, 22);
  const contact = read('sections/contact.html');
  assert.ok(!contact.includes('<h4'), 'no h4 headings in contact');
  assert.strictEqual((contact.match(/class="contact-label"/g) || []).length, 6);
  assert.strictEqual((contact.match(/class="contact-item"/g) || []).length, 6);
  assert.ok(contact.includes('class="contact-form-title"'));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/structure.test.js`
Expected: FAIL — certificate cards have no `.card-meta` and contact still uses `<h4>`.

- [ ] **Step 3: Add a `.card-meta` row to all 22 certificate cards in `sections/certificates.html`**

As the first child of each `.certificate-card`:

```html
<div class="card-meta"><span class="card-index">01</span><span class="card-type">Certification</span></div>
```

- Index: `01`..`22` in document order.
- Type: `Certification` for `cert-type-cert`, `Internship` for `cert-type-intern`, `Award` for `cert-type-award`.
- Keep all existing attributes (`data-pdf`, `data-title`, `data-issuer`, `data-date`, `data-id`, `data-verify`), the icon badge, title, issuer/date/id lines, and the action buttons.

In `cards.css` add:

```css
.certificate-actions {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}
```

- [ ] **Step 4: Restructure `sections/contact.html`**

- For every contact item change `<h4>…</h4>` to `<h3 class="contact-label">…</h3>` (there are 6 items after the phone removal: Email, LinkedIn, GitHub, Google Scholar, Résumé, Location & Status).
- Above `<form id="contactForm">` inside `.contact-form` add `<h3 class="contact-form-title">Send a message</h3>`.

In `cards.css` add:

```css
.contact-item { display: flex; gap: 1rem; align-items: flex-start; padding: 1rem 0; border-bottom: 1px solid var(--line); }
.contact-label { font-family: var(--font-mono); font-size: .66rem; letter-spacing: .12em; text-transform: uppercase; color: var(--accent); margin-bottom: .15rem; }
.contact-form-title { font-family: var(--font-display); font-weight: 400; font-size: 1.6rem; color: var(--ink); margin-bottom: 1.25rem; }
```

(Inspect `style.css` `.contact-details h4` and `.contact-item` first; if existing rules conflict, override them in `cards.css` rather than deleting from `style.css`.)

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 6: Commit**

```bash
git add sections/certificates.html sections/contact.html cards.css tests/structure.test.js
git commit -m "feat: structure certificate cards and contact section"
```

---

### Task 8: Contact section simplification

**Files:**
- Modify: `sections/contact.html`
- Modify: `cards.css`
- Create: `tests/contact-assistant.test.js`

**Interfaces:**
- Produces: `.contact-info` single-column list of 6 compact `.contact-item` rows, each with `.contact-icon`, `<h3 class="contact-label">`, and one line (`.contact-link` or, for Location & Status, `.contact-details .contact-value` + `.availability-status`). No filler `<p>` descriptions.

- [ ] **Step 1: Write the failing test `tests/contact-assistant.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

test('contact info is a compact list without filler descriptions', () => {
  const html = read('sections/contact.html');
  assert.strictEqual((html.match(/class="contact-item/g) || []).length, 6);
  assert.strictEqual((html.match(/class="contact-label"/g) || []).length, 6);
  for (const filler of ['Professional Network', 'Code &amp; Projects', 'Research Publications', 'Latest one-page PDF']) {
    assert.ok(!html.includes(filler), `filler "${filler}" removed`);
  }
  assert.strictEqual((html.match(/<p>/g) || []).length, 0, 'no plain <p> descriptions remain');
  assert.strictEqual((html.match(/class="contact-value"/g) || []).length, 1);
  assert.strictEqual((html.match(/class="contact-link"/g) || []).length, 5);
  const css = read('cards.css');
  assert.match(css, /\.contact-info\s*\{[^}]*grid-template-columns:\s*1fr/);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/contact-assistant.test.js`
Expected: FAIL — contact.html still has 6 `<p>` descriptions, no `contact-value`, only some items have `contact-link`, and cards.css has no `.contact-info` rule.

- [ ] **Step 3: Rewrite `.contact-info` in `sections/contact.html`**

Replace the whole `.contact-info` block with:

```html
      <div class="contact-info">
        <div class="contact-item">
          <div class="contact-icon"><i class="fas fa-envelope"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">Email</h3>
            <a href="mailto:laxmikhilnani04@gmail.com" class="contact-link">laxmikhilnani04@gmail.com →</a>
          </div>
        </div>
        <div class="contact-item">
          <div class="contact-icon"><i class="fab fa-linkedin"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">LinkedIn</h3>
            <a href="https://www.linkedin.com/in/laxmi-khilnani20" target="_blank" rel="noopener" class="contact-link">Connect →</a>
          </div>
        </div>
        <div class="contact-item">
          <div class="contact-icon"><i class="fab fa-github"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">GitHub</h3>
            <a href="https://github.com/laxmikhilnani20" target="_blank" rel="noopener" class="contact-link">View repos →</a>
          </div>
        </div>
        <div class="contact-item">
          <div class="contact-icon"><i class="fas fa-graduation-cap"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">Google Scholar</h3>
            <a href="https://scholar.google.com/citations?user=XkvpwXAAAAAJ&hl=en" target="_blank" rel="noopener" class="contact-link">View profile →</a>
          </div>
        </div>
        <div class="contact-item">
          <div class="contact-icon"><i class="fas fa-file-pdf"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">Résumé</h3>
            <a href="Laxmi_Khilnani_Resume.pdf" class="contact-link" download>Download PDF →</a>
          </div>
        </div>
        <div class="contact-item">
          <div class="contact-icon"><i class="fas fa-map-marker-alt"></i></div>
          <div class="contact-details">
            <h3 class="contact-label">Location &amp; Status</h3>
            <p class="contact-value">Nagpur, Maharashtra, India</p>
            <span class="availability-status">Available for Full-time Roles</span>
          </div>
        </div>
      </div>
```

- [ ] **Step 4: Add the contact list styles to `cards.css`**

```css
.contact-info {
  grid-template-columns: 1fr;
  gap: 0;
}
.contact-icon {
  flex: 0 0 38px;
  margin-bottom: 0;
}
.contact-details {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: .15rem;
  min-width: 0;
}
.contact-label {
  margin: 0;
  font-family: var(--font-mono);
  font-size: .66rem;
  font-weight: 500;
  letter-spacing: .12em;
  text-transform: uppercase;
  color: var(--accent);
}
.contact-link {
  font-size: .95rem;
  font-weight: 600;
  color: var(--ink);
  text-decoration: none;
}
.contact-link:hover {
  color: var(--accent);
  text-decoration: underline;
}
.contact-details .contact-value {
  margin: 0;
  font-size: .9rem;
  color: var(--ink-2);
}
.contact-info > .contact-item:last-child {
  border-bottom: 0;
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 6: Commit**

```bash
git add sections/contact.html cards.css tests/contact-assistant.test.js
git commit -m "feat: simplify contact section into a compact list"
```

---

### Task 9: "Ask Laxmi" upgrade — reset, compact links, richer KB

**Files:**
- Modify: `index.html` (assistant header markup)
- Modify: `assistant.js`
- Modify: `data/assistant-knowledge.js`
- Modify: `interactive.css`
- Modify: `tests/contact-assistant.test.js` (append tests)

**Interfaces:**
- Produces: `window.PORTFOLIO_ASSISTANT = { open, close, toggle, ask, match, reset }`; `module.exports = { match }` unchanged.
- Produces: `#assistantReset` button, `.assistant-subtitle`, `.assistant-head-text`, `.assistant-topic` fallback chips, `.assistant-msg-text` paragraphs.

- [ ] **Step 1: Append the failing tests to `tests/contact-assistant.test.js`**

```js
test('assistant has reset, subtitle and compact link UI', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="assistantReset"'));
  assert.ok(html.includes('class="assistant-subtitle"'));
  assert.ok(html.includes('class="assistant-head-text"'));
  const js = read('assistant.js');
  assert.ok(js.includes('assistantReset'));
  assert.match(js, /function reset\s*\(/);
  const css = read('interactive.css');
  assert.ok(css.includes('.assistant-subtitle'));
  assert.ok(css.includes('.assistant-reset'));
  assert.match(css, /\.assistant-link\s*\{[^}]*border-radius:\s*999px/);
});

test('knowledge base covers strengths and location and new synonyms', () => {
  const KB = require('../data/assistant-knowledge.js');
  const { match } = require('../assistant.js');
  assert.ok(KB.length >= 32);
  const ids = new Set(KB.map(e => e.id));
  assert.ok(ids.has('strengths') && ids.has('location'));
  assert.strictEqual(match('where is she based', KB).id, 'location');
  assert.strictEqual(match('why hire her', KB).id, 'strengths');
  assert.strictEqual(match('is she a good fit for a data analyst role', KB).id, 'data-analyst');
  assert.strictEqual(match('where has she worked', KB).id, 'experience-list');
  assert.strictEqual(match('what publications does she have', KB).id, 'research');
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/contact-assistant.test.js`
Expected: FAIL — no `#assistantReset`, no `.assistant-subtitle`, no `reset()` function, KB has 30 entries and no `strengths`/`location`.

- [ ] **Step 3: Update the assistant header markup in `index.html`**

Replace the `.assistant-head` block with:

```html
    <div class="assistant-head">
      <div class="assistant-head-text">
        <h2 id="assistantTitle">Ask Laxmi</h2>
        <p class="assistant-subtitle">Answers from Laxmi's portfolio</p>
      </div>
      <button type="button" id="assistantReset" class="assistant-reset">New chat</button>
      <button type="button" id="assistantClose" aria-label="Close assistant">×</button>
    </div>
```

- [ ] **Step 4: Update `assistant.js`**

1. Add `reset()`:
```js
  function reset() {
    if (typeof document === 'undefined') return false;
    var messages = document.getElementById('assistantMessages');
    if (messages) {
      while (messages.firstChild) messages.removeChild(messages.firstChild);
    }
    welcomeRendered = false;
    ensureWelcome();
    var input = document.getElementById('assistantInput');
    if (input && typeof input.focus === 'function') input.focus();
    return true;
  }
```
2. In `init()`, wire `#assistantReset` click → `reset()`.
3. Add `reset` to the `API` object: `window.PORTFOLIO_ASSISTANT = { open, close, toggle, ask, match, reset }`.
4. In `appendMessage`, split text on `\n` into multiple `<p class="assistant-msg-text">` elements (one per non-empty line; keep the existing class name on each).
5. In `ask()`, when no entry matched, render the fallback answer and then append 3 topic chips (first 3 `SUGGESTIONS`) inside the bot bubble: buttons with class `assistant-topic` whose click calls `ask(text)`. Keep the fallback links (`Contact`, `Download résumé`) after the chips.

- [ ] **Step 5: Update the knowledge base (`data/assistant-knowledge.js`)**

Add these two entries (third-person, concrete, facts from the portfolio only):
- `strengths` — question `What makes Laxmi a strong candidate?`, keywords at least `['strong candidate', 'strengths', 'strength', 'why hire', 'hire her', 'standout', 'qualifications', 'good candidate', 'best fit']`, answer about her combination of AI engineering + data analytics, 6 engineering roles incl. current NHIT GET, 3 IEEE papers + published patent, 8.47 CGPA, AWS Certified AI Practitioner + IBM Data Science Professional, CSI Lead / IEEE Vice Chair. Links: `about:technical`, `experience:nhit`, `project:compliance-checker`, section `contact`.
- `location` — question `Where is Laxmi based?`, keywords at least `['where is she based', 'location', 'based', 'nagpur', 'city', 'where does she live', 'remote']`, answer `Laxmi is based in Nagpur, Maharashtra, India. You can reach her at laxmikhilnani04@gmail.com.` Links: section `contact`.

Add synonyms without breaking existing matches (avoid bare 2-letter keywords like `ai`/`ml` that match inside other words):
- `research`: add `publications`, `papers`, `published`
- `experience-list`: add `where has she worked`, `companies`, `employers`, `internships`
- `certifications`: add `certified`, `aws`, `servicenow`, `ibm data science`
- `awards`: add `best student award`, `hackathon`
- `data-analyst`: add `data analysis`, `analytics`

- [ ] **Step 6: Add assistant styles to `interactive.css`**

- `.assistant-head { align-items: flex-start; }` (or add to existing rule), `.assistant-head-text { flex: 1; min-width: 0; }`
- `.assistant-subtitle { margin: .15rem 0 0; font-family: var(--font-mono); font-size: .62rem; letter-spacing: .08em; text-transform: uppercase; color: var(--ink-2); }`
- `.assistant-reset { border: 1px solid var(--line); background: var(--surface); color: var(--ink-2); font-family: var(--font-mono); font-size: .64rem; letter-spacing: .04em; padding: .32rem .5rem; border-radius: 4px; cursor: pointer; }` + hover `border-color: var(--ink); color: var(--ink);`
- Override `.assistant-links` to `display:flex; flex-wrap:wrap; gap:.4rem; margin-top:.65rem;`
- Override `.assistant-link` to `display:inline-flex; align-items:center; width:auto; text-align:left; padding:.3rem .6rem; border:1px solid var(--line); border-radius:999px; background:var(--surface); color:var(--accent); font-family:var(--font-mono); font-size:.66rem; letter-spacing:.02em; text-decoration:none; cursor:pointer;` with hover `background: var(--accent-soft); border-color: var(--accent);`
- `.assistant-msg-text + .assistant-msg-text { margin-top: .5rem; }`
- `.assistant-topic` chips: same compact pill style as `.assistant-link`, `background: var(--surface-2)`.
- `.assistant-suggestions .assistant-chip` compact: `font-size: .7rem; padding: .32rem .55rem;`
- Mobile: keep the existing bottom-sheet rules; ensure the header (title + subtitle + New chat + close) fits at 375px (title may shrink, no overflow).

- [ ] **Step 7: Run the tests to verify they pass**

Run: `node --check assistant.js && node --check data/assistant-knowledge.js && node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git add index.html assistant.js data/assistant-knowledge.js interactive.css tests/contact-assistant.test.js
git commit -m "feat: upgrade Ask Laxmi with reset, compact links and richer knowledge"
```

---

### Task 10: Final integration, browser verification and Lighthouse

**Files:**
- Modify: any file needed for fixes found during verification
- Modify: `docs/superpowers/specs/2026-12-27-structure-and-privacy-design.md` only if a decision changed (document it)
- Create: `.superpowers/...` reports are scratch; no test file changes unless adding regression tests for fixes

**Required final fixes collected from reviews (do these too):**
1. `_config.yml`: add a Jekyll `exclude:` list so dev files are not served on GitHub Pages: `tests`, `docs`, `.superpowers`, `README.md`, `Dockerfile`, `.dockerignore`, `nginx.conf`, `.gitignore`, `.vscode`. (CNAME must stay served.) Add a test (e.g. in `tests/polish.test.js` or a new `tests/deploy.test.js`) asserting `_config.yml` excludes `tests`, `docs` and `.superpowers`.
2. `script.js`: clamp the stat counter elapsed time: `const elapsed = Math.max(0, currentTime - startTime);` so negative intermediate values can't be shown.
3. `cards.css`: normalize dates inside card meta rows so they don't inherit pill/italic/margin styles:
   - `.card-meta .timeline-date { font-size: inherit; font-weight: inherit; letter-spacing: inherit; background: none; border: 0; padding: 0; color: var(--ink-2); align-self: center; }`
   - `.card-meta .achievement-date { font-size: inherit; font-weight: inherit; letter-spacing: inherit; background: none; border: 0; padding: 0; color: var(--ink-2); display: inline; }`
   - `.card-meta .leadership-duration, .card-meta .volunteering-duration { margin: 0; font-style: normal; font-size: inherit; color: var(--ink-2); }`
4. `cards.css`: `.education-highlights { box-shadow: none; }` and `.education-highlights h4 { text-align: left; }`; `.project-tech span { font-weight: 400; }`.
5. `portfolio-refresh.css` mobile `@media (max-width: 768px)`: `.portrait-label, .portrait-caption { max-width: 300px; }` so they align with the capped `.profile-ring`.
6. `docs/superpowers/specs/2026-12-27-structure-and-privacy-design.md`: reconcile the form-title font size to `1.6rem` (matches the implemented `cards.css`).
7. Add regression assertions for these fixes (e.g. a new test in `tests/deploy.test.js` or appended to `tests/polish.test.js`): `_config.yml` exclude entries; `script.js` has `Math.max(0, currentTime - startTime)`; `cards.css` has the four date normalization selectors and the education/project-tech tweaks; `portfolio-refresh.css` has the 300px mobile portrait-label cap.

Then run the verification below.

- [ ] **Step 1: Run the full test suite**

Run: `node --test tests/`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 2: Browser verification (local server `python3 -m http.server 8766 --bind 127.0.0.1` from the repo root)**

Using Chrome headless screenshots (`--window-size=1440,1500`, `756,1200`, `375,1200`) and/or the browser tools on `http://127.0.0.1:8766/index.html`:
- light and dark theme screenshots of the hero, about, skills, experience, projects, research, achievements, education, leadership, certificates, contact;
- confirm zero console errors;
- confirm the hero spec list renders in the right column (1440) and full width on mobile (≤768);
- confirm 5 stat items, `AT A GLANCE`, and no `.hero-note`;
- confirm cards have meta rows, definitions, fact chips and pinned "Explore details +" at the same baseline in each row;
- confirm skills: Data & Analytics first, full width, and clicking a tag still opens the proof modal;
- confirm project icons render as FA icons (no emoji), check `fa-scale-balanced` exists in the loaded Font Awesome 6.4.0;
- confirm certificate filter buttons still filter and PDF modal still opens for a card with a PDF;
- confirm contact shows 6 items (no phone), form still validates and opens mailto;
- confirm no horizontal overflow at 756px and 375px (`document.documentElement.scrollWidth <= window.innerWidth`).

- [ ] **Step 3: Lighthouse**

Run Lighthouse against the local server (e.g. `npx --yes lighthouse@13.9.1 "http://127.0.0.1:8766/index.html" --chrome-path="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --chrome-flags="--headless=new --no-sandbox" --only-categories=accessibility,best-practices,seo --output=json --output-path=<tmp>/lh.json --quiet`) and report the three scores. The previous run was Accessibility 98 / Best practices 100 / SEO 100 with only `heading-order` failing; after this pass accessibility should be 100. Fix any remaining failures.

- [ ] **Step 4: Final content audit**

Run `grep -rn "82378\|tel:" sections data index.html script.js resume.html` → no matches. Run `node --test tests/` → all pass. Confirm `Laxmi_Khilnani_Resume.pdf` is one page with no phone (pypdf check from Task 2 Step 5).

- [ ] **Step 5: Commit any fixes**

```bash
git add -A
git commit -m "chore: structure and privacy pass verification fixes"
```

(Only if there are changes; otherwise skip.)
