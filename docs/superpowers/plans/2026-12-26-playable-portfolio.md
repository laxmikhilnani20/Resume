# Playable Portfolio + Ask Laxmi Assistant Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn Laxmi Khilnani's static portfolio into an interactive showcase: deep case studies with inline SVG diagrams, four interactive labs, a guided tour, command palette, exploration progress and a local "Ask Laxmi" assistant, on an "Editorial Lab" design with Data Analyst as a first-class identity, fully aligned with her latest resume.

**Architecture:** Vanilla HTML/CSS/JS static site, no build step. Content lives in `data/*.js` globals that are also Node-requirable (`module.exports`). `script.js` keeps the dynamic section loader and existing modals and adds `window.onSectionsLoaded(fn)` so later scripts work even on `file://` (where the loader is synchronous). `case-studies.js` replaces `portfolio-refresh.js` and renders `#detailDialog` from `PORTFOLIO_CASES` through a shared `window.PortfolioUI` API. Labs, palette, tour, progress and assistant are separate files initialised via `onSectionsLoaded`.

**Tech Stack:** HTML5, CSS custom properties, vanilla ES2017 JavaScript, Google Fonts (Instrument Serif, JetBrains Mono, Plus Jakarta Sans, Inter), Node 26 built-in test runner (`node --test`), `python3 -m http.server 8765` for browser checks.

**Spec:** `docs/superpowers/specs/2026-12-26-playable-portfolio-design.md`

**Working tree:** `/Users/laxmikhilnani/.local/share/opencode/worktree/39ad2e/playable-portfolio` on branch `feat/playable-portfolio` (base commit `e4ca4f4`).

## Global Constraints

- No backend, no network requests for content, no API keys, no analytics. Browser state is only `localStorage['lk-explore-v1']` and `localStorage['theme']`.
- No build step and no npm dependencies: all tests run with `node --test tests/`.
- Every new JS file is a plain browser script that assigns its API on `window` AND sets `module.exports` when `typeof module !== 'undefined'` (Node tests `require()` them). Guard all DOM code with `typeof document !== 'undefined'` and run DOM init through `window.onSectionsLoaded(fn)`.
- Must work over `https://` (GitHub Pages), `http://localhost` and `file://` (`fetch()` is blocked and `crypto.subtle` may be unavailable on `file://`, so content is JS files and hashing has a pure-JS fallback).
- Keep existing behaviour working: section loader, theme logic, mobile nav, smooth scroll, scroll-spy, scroll-to-top, certificate filter + `#pdfModal`, `#skillModal` + `skillProofs`, Esc/outside-click close.
- Latest resume (`Laxmi_Khilnani_Resume.pdf`) is the source of truth with these Laxmi-chosen overrides: CSI `200+`; keep the Meta Craftlab role; patent status `published`; AWS verify link `https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url`; IBM Data Science Professional name only (no verify link, no PDF); keep "Blockchain Event Verification" wording with `https://github.com/laxmikhilnani20/Code_bros_unstop_web3`.
- Every `data-pdf` attribute and every `skillProofs` `file` value must resolve to a real file in `proofs/` (and `skillProofs.file` must not start with `proofs/`).
- `prefers-reduced-motion: reduce` disables all animation. Every control is keyboard operable with visible focus. Contrast AA.
- Run `node --check <file>` on every changed JS file and the task's tests before committing.
- Case-study triggers only on the 24 cases in the spec (§7.2, §8). Achievements, certificates and skills keep their current interactions.

## Review Focus

1. **`file://` protocol:** `crypto.subtle` unavailable and `fetch()` blocked → `sha256Hex` must use its pure-JS fallback and the section loader's XHR path must keep working; scripts loaded after the synchronous loader must still initialise via `onSectionsLoaded`.
2. **Missing or corrupt `localStorage`:** progress and theme must never throw; `normalizeState(null | 'not json' | partial)` returns a valid state.
3. **Keyboard while typing:** `/`, Enter, arrows and Escape inside `#paletteInput` / `#assistantInput` must not be hijacked by global handlers; Escape closes only the topmost layer.
4. **Deep links & hash navigation:** `#case/project:missing-person` before sections load, `#case/does-not-exist`, and browser Back must not throw or leave a stale dialog.
5. **Repeated interactions:** opening/closing/re-rendering cases, running labs twice, resetting mid-run, double init → no duplicate triggers, no leaked timers.
6. **Unknown/empty/long assistant queries** → friendly fallback, no crash; answer links close the panel and open the right case/section.

---

### Task 1: Foundation — `onSectionsLoaded`, remove the global Enter blocker, test harness

**Files:**
- Create: `tests/helpers.js`
- Create: `tests/foundation.test.js`
- Modify: `script.js`

**Interfaces:**
- Produces: `window.onSectionsLoaded(fn)` — runs `fn()` immediately if `document.documentElement.dataset.sectionsLoaded === 'true'`, otherwise `document.addEventListener('sectionsLoaded', fn, { once: true })`.
- Produces: `document.documentElement.dataset.sectionsLoaded = 'true'` set immediately before `document.dispatchEvent(new Event('sectionsLoaded'))` in `injectSections` (`script.js`).
- Produces: `tests/helpers.js` → `{ ROOT, read(rel), exists(rel) }`.

- [ ] **Step 1: Create `tests/helpers.js`**

```js
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function exists(rel) {
  return fs.existsSync(path.join(ROOT, rel));
}

module.exports = { ROOT, read, exists };
```

- [ ] **Step 2: Write the failing test `tests/foundation.test.js`**

```js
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
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `node --test tests/foundation.test.js`
Expected: FAIL — 2 failing tests (the `onSectionsLoaded` patterns are missing and the Enter blocker is still present).

- [ ] **Step 4: Implement the foundation in `script.js`**

1. Before the `// ── Section Loader` IIFE at the top of `script.js`, add:

```js
// Run a callback once the section partials are in the DOM (works even when the
// loader has already finished, e.g. the synchronous file:// path).
window.onSectionsLoaded = function (fn) {
    if (document.documentElement.dataset.sectionsLoaded === 'true') {
        fn();
    } else {
        document.addEventListener('sectionsLoaded', fn, { once: true });
    }
};
```

2. In `injectSections`, immediately before `document.dispatchEvent(new Event('sectionsLoaded'));`, add:

```js
        document.documentElement.dataset.sectionsLoaded = 'true';
```

3. Change line 69 from `document.addEventListener('sectionsLoaded', function () {` to:

```js
window.onSectionsLoaded(function () {
```

4. Delete the global Enter blocker block (around lines 483–488):

```js
    // Prevent form submission on enter key for better UX
    document.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
        }
    });
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --check script.js && node --test tests/foundation.test.js`
Expected: `✔` for both tests, summary `ℹ pass 2` and `ℹ fail 0`.

- [ ] **Step 6: Commit**

```bash
git add tests/helpers.js tests/foundation.test.js script.js
git commit -m "feat: add onSectionsLoaded helper, fix file:// init and remove Enter blocker"
```

---

### Task 2: Editorial Lab design system + motion (`portfolio-refresh.css`, `interactive.css`, `motion.js`)

**Files:**
- Modify: `portfolio-refresh.css` (rewrite as the Editorial Lab theme)
- Create: `interactive.css`
- Create: `motion.js`
- Modify: `index.html` (font links, `interactive.css`, `motion.js`, skip link, scroll progress bar, theme toggle cleanup)
- Modify: `sections/hero.html` (add `<canvas id="heroCanvas" aria-hidden="true"></canvas>` inside `.hero-bg`)
- Modify: `script.js` (remove the inline timeline hiding block)
- Create: `tests/design.test.js`

**Interfaces:**
- Produces: `motion.js` → `window.PORTFOLIO_MOTION = { computeProgress(scrollTop, scrollHeight, innerHeight) }` and `module.exports = { computeProgress }`.
- Produces CSS tokens: `--paper`, `--surface`, `--surface-2`, `--ink`, `--ink-2`, `--ink-3`, `--line`, `--line-strong`, `--accent`, `--accent-soft`, `--accent-2`, `--accent-2-soft`, `--ok`, `--danger`, `--font-display`, `--font-sans`, `--font-body`, `--font-mono`, `--max-w`, defined for light in `:root` and overridden in `[data-theme="dark"]`.
- Produces DOM: `#scrollProgress` (fixed 2px top bar, inner `#scrollProgressBar`), `<a class="skip-link" href="#mainContent">Skip to content</a>`, `#themeToggle` visible.

- [ ] **Step 1: Write the failing test `tests/design.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');
const motion = require('../motion.js');

test('Editorial Lab tokens, fonts and dark theme exist', () => {
  const css = read('portfolio-refresh.css');
  assert.ok(css.includes("'Instrument Serif'"));
  assert.ok(css.includes("'JetBrains Mono'"));
  assert.ok(css.includes('--paper:'));
  assert.ok(css.includes('--ink:'));
  assert.ok(css.includes('--accent-2:'));
  assert.match(css, /\[data-theme="dark"\]\s*\{/);
  assert.ok(!/:root\s*,\s*\[data-theme="dark"\]\s*\{/.test(css));
  assert.ok(!/#themeToggle\s*\{[^}]*display:\s*none/.test(css));
  assert.ok(css.includes('--font-display'));
  assert.ok(css.includes('--font-mono'));
});

test('index.html loads fonts, interactive.css and motion.js', () => {
  const html = read('index.html');
  assert.ok(html.includes('Instrument+Serif'));
  assert.ok(html.includes('JetBrains+Mono'));
  assert.ok(html.includes('interactive.css'));
  assert.ok(html.includes('motion.js'));
  assert.ok(html.includes('id="scrollProgress"'));
  assert.ok(html.includes('class="skip-link"'));
  assert.ok(html.includes('id="themeToggle"'));
});

test('hero has the constellation canvas', () => {
  const hero = read('sections/hero.html');
  assert.ok(hero.includes('id="heroCanvas"'));
});

test('old inline timeline hiding is removed', () => {
  const js = read('script.js');
  assert.ok(!js.includes("item.style.transform = 'translateX(-50px)'"));
});

test('computeProgress clamps to 0..1 and handles no scroll room', () => {
  assert.strictEqual(motion.computeProgress(0, 1000, 500), 0);
  assert.strictEqual(motion.computeProgress(250, 1000, 500), 0.5);
  assert.strictEqual(motion.computeProgress(500, 1000, 500), 1);
  assert.strictEqual(motion.computeProgress(9999, 1000, 500), 1);
  assert.strictEqual(motion.computeProgress(-50, 1000, 500), 0);
  assert.strictEqual(motion.computeProgress(50, 500, 500), 0);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/design.test.js`
Expected: FAIL — `Cannot find module '../motion.js'` (and CSS assertions fail).

- [ ] **Step 3: Rewrite `portfolio-refresh.css` as the Editorial Lab theme**

Required tokens (light in `:root`, dark in `[data-theme="dark"]` AFTER it; do not combine the selectors):

```css
:root {
  --paper: #faf7f0; --surface: #ffffff; --surface-2: #f3efe6;
  --ink: #10233a; --ink-2: #4b5d6e; --ink-3: #6b7785;
  --line: #e2ddd2; --line-strong: #c9c2b4;
  --accent: #1d5c86; --accent-soft: #e9f1f6;
  --accent-2: #b45309; --accent-2-soft: #fbeedd;
  --ok: #1a7f4b; --danger: #b3261e;
  --font-display: 'Instrument Serif', Georgia, 'Times New Roman', serif;
  --font-sans: 'Plus Jakarta Sans', 'Inter', sans-serif;
  --font-body: 'Inter', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
  --max-w: 1180px;
}
[data-theme="dark"] {
  --paper: #0b1622; --surface: #101e2d; --surface-2: #16263a;
  --ink: #edf3f8; --ink-2: #a9b9c9; --ink-3: #7f90a1;
  --line: #223548; --line-strong: #33495f;
  --accent: #82b7da; --accent-soft: #14293b;
  --accent-2: #e8a15e; --accent-2-soft: #2d2013;
}
```

In BOTH blocks also map the legacy variables used by `style.css` to the tokens: `--bg-primary: var(--paper); --bg-secondary: var(--surface-2); --bg-tertiary: var(--surface-2); --border: var(--line); --text-primary: var(--ink); --text-secondary: var(--ink-2); --primary: var(--ink); --accent-light: var(--accent-soft);` and `--card-accent-1: var(--accent); --card-accent-2: var(--accent); --card-accent-3: var(--ink-3);`. Keep `--accent` as the blue token above (do not redefine it to the old amber).

Required typography/layout rules (spec §7.10 has the full rationale):
- `body { background: var(--paper); color: var(--ink-2); font-family: var(--font-body); }`
- `.hero-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(3.6rem, 8.4vw, 7rem); line-height: .98; letter-spacing: -.02em; color: var(--ink); }` and `.hero-title .name-gradient { font-style: italic; color: var(--accent); text-decoration: none; }`
- `.hero-eyebrow { font-family: var(--font-mono); font-size: .74rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); background: none; border: 0; padding: 0; }`
- `.hero-intro { font-family: var(--font-sans); font-weight: 700; font-size: 1.2rem; color: var(--ink); }`
- `.hero-role-line { font-family: var(--font-mono); color: var(--accent-2); }`
- `.section-title { font-family: var(--font-display); font-weight: 400; font-size: clamp(2.4rem, 4.6vw, 3.8rem); color: var(--ink); letter-spacing: -.01em; }`
- `.section-eyebrow { font-family: var(--font-mono); font-size: .72rem; letter-spacing: .16em; text-transform: uppercase; color: var(--accent); background: none; border: 0; padding: 0; }`
- Numbered sections via CSS counters: `main { counter-reset: sec; } main section:not(.hero) { counter-increment: sec; } .section-header .section-eyebrow::before { content: counter(sec, decimal-leading-zero) " / "; }`
- `.section-header { text-align: left; max-width: 820px; margin: 0 0 3.5rem; }` and `section:not(.hero) { padding: 112px 0; }` (mobile `@media (max-width: 768px) { section:not(.hero) { padding: 72px 0; } }`).
- Navbar: fixed 68px tall, `background: color-mix(in srgb, var(--paper) 92%, transparent)` (fallback `rgba(250,247,240,.95)`), `backdrop-filter: blur(14px)`, hairline bottom, brand `LK` in `var(--font-display)` italic 1.6rem, active nav link underlined with `--accent-2`.
- Buttons: `.btn { border-radius: 4px; min-height: 46px; font-weight: 600; }`, `.btn-primary { background: var(--ink); color: var(--paper); border: 1px solid var(--ink); }`, `.btn-secondary { background: transparent; color: var(--ink); border: 1px solid var(--line-strong); }`, new `.text-link { font-weight: 600; color: var(--accent); text-decoration: underline; text-underline-offset: 4px; }`.
- Cards: `.project-card, .timeline-content, .about-card, .research-card, .leadership-card, .volunteering-card, .achievement-card, .skill-card, .certificate-card { background: var(--surface); border: 1px solid var(--line); border-radius: 8px; box-shadow: none; }` with hover `transform: translateY(-3px); border-color: var(--line-strong);`.
- `.fade-in { opacity: 0; transform: translateY(14px); transition: opacity .45s ease, transform .45s ease; } .fade-in.is-visible { opacity: 1; transform: none; }`
- `#scrollProgress { position: fixed; top: 0; left: 0; right: 0; height: 2px; z-index: 2000; pointer-events: none; } #scrollProgressBar { height: 100%; width: 0; background: var(--accent-2); }`
- `.skip-link { position: absolute; left: -9999px; top: 0; } .skip-link:focus { left: 1rem; top: 1rem; z-index: 3000; background: var(--ink); color: var(--paper); padding: .6rem 1rem; border-radius: 4px; }`
- `:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }`
- Keep the existing `@media (prefers-reduced-motion: reduce)` block (all animations ~0.01ms).
- Keep the mobile hero rules from the previous refresh (single column, portrait first, etc.).
- Keep the `.detail-trigger` styles from the previous refresh (`display:inline-flex; margin-top:1rem; padding:.5rem 0; color:var(--accent); background:none; border:0; font:inherit; font-weight:700; cursor:pointer;` plus `.project-card > .detail-trigger { margin:0 1.75rem 1.4rem; align-self:flex-start; }`), re-expressed with tokens.
- `#heroCanvas { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }`

- [ ] **Step 4: Create `interactive.css`**

A new stylesheet for new UI (case-study dialog internals, labs, palette, assistant, tour bar, progress chip, toast). For this task it only needs the shared placeholders and these base rules:

```css
/* New interactive UI layer — Editorial Lab */
.toast-region { position: fixed; left: 50%; bottom: 1.5rem; transform: translateX(-50%); z-index: 2600; display: flex; flex-direction: column; gap: .5rem; align-items: center; pointer-events: none; }
.toast { background: var(--ink); color: var(--paper); font-family: var(--font-mono); font-size: .8rem; padding: .7rem 1rem; border-radius: 4px; box-shadow: 0 10px 30px rgba(16,35,58,.25); pointer-events: auto; }
.text-link { font-weight: 600; color: var(--accent); text-decoration: underline; text-underline-offset: 4px; }
```

- [ ] **Step 5: Create `motion.js`**

```js
(function (root) {
    'use strict';

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function computeProgress(scrollTop, scrollHeight, innerHeight) {
        const max = scrollHeight - innerHeight;
        if (!(max > 0)) return 0;
        return clamp(scrollTop / max, 0, 1);
    }

    const API = { computeProgress: computeProgress };
    root.PORTFOLIO_MOTION = API;
    if (typeof module !== 'undefined' && module.exports) module.exports = API;

    if (typeof document === 'undefined') return;

    root.onSectionsLoaded(function () {
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const bar = document.getElementById('scrollProgressBar');

        function updateScrollProgress() {
            if (!bar) return;
            const p = computeProgress(window.pageYOffset, document.documentElement.scrollHeight, window.innerHeight);
            bar.style.width = (p * 100).toFixed(2) + '%';
        }
        window.addEventListener('scroll', updateScrollProgress, { passive: true });
        window.addEventListener('resize', updateScrollProgress);
        updateScrollProgress();

        // Reveal .fade-in elements on scroll
        const fadeEls = document.querySelectorAll('.fade-in');
        if ('IntersectionObserver' in window && !reduceMotion) {
            const io = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) { entry.target.classList.add('is-visible'); io.unobserve(entry.target); }
                });
            }, { threshold: 0.12 });
            fadeEls.forEach(function (el) { io.observe(el); });
        } else {
            fadeEls.forEach(function (el) { el.classList.add('is-visible'); });
        }

        // Hero constellation canvas (skipped for reduced motion)
        const canvas = document.getElementById('heroCanvas');
        if (canvas && !reduceMotion && canvas.getContext) {
            startConstellation(canvas);
        }
    });

    function startConstellation(canvas) {
        // ~60 drifting nodes (30 below 768px), lines between nodes closer than 120px,
        // gentle pointer influence from pointermove on .hero, pause when the hero is offscreen
        // or document.hidden. Colors read from CSS custom properties --accent and --ink-3.
        // Implementation detail is yours; guard canvas.getContext('2d') returning null.
    }
})(typeof window !== 'undefined' ? window : globalThis);
```

- [ ] **Step 6: Update `index.html`**

1. In `<head>`, after the Font Awesome link, add:

```html
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">
```

2. After `<link href="portfolio-refresh.css" rel="stylesheet">` add `<link href="interactive.css" rel="stylesheet">`.

3. Immediately after `<body>` add the skip link and scroll progress bar:

```html
  <a class="skip-link" href="#mainContent">Skip to content</a>
  <div id="scrollProgress" aria-hidden="true"><div id="scrollProgressBar"></div></div>
```

4. Remove the inline `style="..."` attribute from `#themeToggle` (keep `id="themeToggle" class="theme-toggle-btn" aria-label="Toggle Theme"` and the `<i class="fas fa-moon"></i>`).

5. At the bottom, AFTER `<script src="script.js"></script>`, add `<script src="motion.js"></script>` (order matters: `script.js`, then `motion.js`, then later `case-studies.js`).

6. Add a toast region before the scripts: `<div id="toastRegion" class="toast-region" aria-live="polite"></div>`.

- [ ] **Step 7: Update `sections/hero.html`**

Change the hero background line to:

```html
  <div class="hero-bg" aria-hidden="true"><canvas id="heroCanvas"></canvas><div class="hero-grid-overlay"></div><div class="hero-orb orb-1"></div></div>
```

- [ ] **Step 8: Remove the inline timeline hiding block in `script.js`**

Delete the block that starts with `// Timeline animation` and ends with `window.addEventListener('load', animateTimeline);` (around lines 336–361: `timelineItems`, `animateTimeline`, the “Initialize timeline items as hidden” loop, and its two `addEventListener` calls). The `.fade-in` observer in `motion.js` now handles reveal.

- [ ] **Step 9: Run the tests to verify they pass**

Run: `node --check motion.js && node --check script.js && node --test tests/design.test.js tests/foundation.test.js`
Expected: all tests pass (`ℹ fail 0`).

- [ ] **Step 10: Commit**

```bash
git add portfolio-refresh.css interactive.css motion.js index.html sections/hero.html script.js tests/design.test.js
git commit -m "feat: Editorial Lab design system, dark theme toggle and motion"
```

---

### Task 3: Identity & content updates — Data Analyst everywhere, hero, about, leadership, contact, footer

**Files:**
- Modify: `index.html`, `sections/hero.html`, `sections/about.html`, `sections/leadership.html`, `sections/contact.html`, `script.js`, `_config.yml`
- Create: `tests/identity.test.js`

**Interfaces:**
- Produces: role cycler roles `["AI Engineer", "Data Analyst", "Full-Stack Developer", "Researcher"]`; hero links to `Laxmi_Khilnani_Resume.pdf`; `#startTourLink` present for Task 11.

- [ ] **Step 1: Write the failing test `tests/identity.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/identity.test.js`
Expected: FAIL — title/meta/hero/about/leadership/contact assertions fail.

- [ ] **Step 3: Implement the content changes**

1. `index.html`:
   - `<title>Laxmi Khilnani — AI Engineer &amp; Data Analyst</title>`
   - `<meta name="description" content="Portfolio of Laxmi Khilnani — AI Engineer, Data Analyst and Researcher. CGPA 8.47 | NHIT, HCL, Baseraa, HumanizeIQ, Infosys | 3 IEEE Publications | Published Patent.">`
   - `<meta name="keywords" content="Laxmi Khilnani, AI Engineer, Data Analyst, Researcher, Machine Learning, Data Science, Full-Stack Developer, Computer Vision, Blockchain">`
   - Footer info line: `<p>AI Engineer · Data Analyst · Full-Stack Developer</p>`
   - Footer "Connect" list: add `<li><a href="Laxmi_Khilnani_Resume.pdf" download>Download Résumé</a></li>`
2. `sections/hero.html`:
   - eyebrow: `AI ENGINEER · DATA ANALYST · RESEARCHER`
   - actions block:

```html
        <div class="hero-actions">
          <a href="#projects" class="btn btn-primary">Explore my work</a>
          <a href="Laxmi_Khilnani_Resume.pdf" class="btn btn-secondary" download>Download résumé <span aria-hidden="true">↓</span></a>
          <a href="#contact" class="btn btn-secondary">Let's connect</a>
        </div>
        <p class="hero-tour"><a href="#home" id="startTourLink" class="text-link">Take the 2-minute tour <span aria-hidden="true">→</span></a></p>
```

   - hero-note: `Graduate Engineer Trainee · National Highways Infra Trust · Nagpur, India`
   - keep the 4 stats exactly as they are (8.47, 6+, 3, 200+).
3. `script.js`: change `const roles = ["AI Engineer", "Full-Stack Developer", "Data Scientist", "Research Scholar"];` to `const roles = ["AI Engineer", "Data Analyst", "Full-Stack Developer", "Researcher"];`
4. `sections/about.html`:
   - Card 1 (`about:builder`) bullets: `B.Tech CSE graduate with 8.47 CGPA at Symbiosis International University`; `AI Engineer, Data Analyst and researcher — from RAG and computer vision to dashboards`; `3 IEEE research publications and 1 published patent`; keep `10+ projects across AI, ML models, web, and cloud solutions` and `Passionate about GenAI, LLM systems, and real-world deployable AI`.
   - Card 2 (`about:technical`) bullets: keep `Python, Java, JavaScript — full-stack to data pipelines`; keep `Built RAG systems, LLM pipelines, and computer vision apps`; change the third to `AWS Certified AI Practitioner · IBM Data Science Professional · ServiceNow (CSA + CAD)`; keep the NHIT bullet.
   - Card 3 (`about:leadership`): keep the four bullets (they already say CSI Lead & IEEE Vice Chair, Engineering experience across NHIT..., Best Student Award, 120+ volunteering hours).
5. `sections/leadership.html`:
   - CSI description: replace `300+ students` with `200+ students`.
   - IEEE description: end with `— boosting student participation by 40% across regional events.` (so the file contains `40%`).
6. `sections/contact.html`: add a contact item after the Google Scholar item:

```html
        <div class="contact-item">
          <div class="contact-icon"><i class="fas fa-file-pdf"></i></div>
          <div class="contact-details">
            <h4>Résumé</h4>
            <p>Latest one-page PDF</p>
            <a href="Laxmi_Khilnani_Resume.pdf" class="contact-link" download>Download →</a>
          </div>
        </div>
```

7. `_config.yml`: `title: Laxmi Khilnani — AI Engineer & Data Analyst`

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --check script.js && node --test tests/identity.test.js tests/foundation.test.js tests/design.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 5: Commit**

```bash
git add index.html sections/hero.html sections/about.html sections/leadership.html sections/contact.html script.js _config.yml tests/identity.test.js
git commit -m "feat: Data Analyst identity, hero/resume CTAs and content alignment"
```

---

### Task 4: Skills & certificates updates (+ `skillProofs` entries and IoT path fix)

**Files:**
- Modify: `sections/skills.html`, `sections/certificates.html`, `script.js`
- Create: `tests/skills-certs.test.js`

**Interfaces:**
- Consumes: `skillProofs` map in `script.js`.
- Produces: 64 `data-skill` tags in `sections/skills.html`, every one mapped to a non-empty `skillProofs` entry.
- Produces: AWS + IBM Data Science Professional certificate cards (without `data-pdf`).

- [ ] **Step 1: Write the failing test `tests/skills-certs.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/skills-certs.test.js`
Expected: FAIL — fewer than 64 tags, missing new skills, IoT prefix bug, missing AWS/IBM cards.

- [ ] **Step 3: Update `sections/skills.html`**

Add the new tags (existing tags stay):
- Programming Languages: `TypeScript`, `PL/SQL`
- Web Development: `REST APIs`
- Database Management: `Snowflake`
- AI & Machine Learning: `RAG Pipelines`, `Agentic Workflows`, `LLM Chaining`, `Prompt Engineering`, `Hugging Face Transformers`, `LangChain`, `Dify`, `n8n`
- Tools & Platforms: `GCP`, `Streamlit`
- New card after "Specializations" (or before it) titled `Data &amp; Analytics` with icon `<div class="skill-card-icon ic-cyan"><i class="fas fa-chart-bar"></i></div>` and tags: `SQL`, `PL/SQL`, `Pandas`, `NumPy`, `PowerBI`, `Tableau`, `Snowflake`, `Streamlit`, `Microsoft Excel`, `IBM SPSS`.

- [ ] **Step 4: Add `skillProofs` entries in `script.js`**

Fix `"IoT"` certificate `file: "proofs/AI and Blockchain.pdf"` → `"AI and Blockchain.pdf"`.

Add these entries to the `skillProofs` object (copy exact facts; keep shape `{ certificates: [], projects: [], experience: [] }`):
- `"TypeScript"`: no certs/projects; experience: Meta Craftlab, role "Front-End Engineer Intern", bullet "Built SvelteKit components in an Agile team using JavaScript/TypeScript, connecting frontend work with backend APIs through Git-managed workflows."
- `"PL/SQL"`: cert `{ name: "Database Foundations (Oracle Academy)", file: "Oracle- database foundations.pdf", issuer: "Oracle Academy", date: "August 26, 2024", id: "None" }`; experience: HCL Technologies, role "Academic Trainee", bullet "Writing PL/SQL stored procedures, functions, and triggers to support database workflows in a production environment."
- `"RAG Pipelines"`: cert Infosys Springboard AI (`infosys.pdf`, issuer Infosys, date "March 4, 2025", id "None"); project "AI-Powered Regulatory Compliance Checker" (tech `["Python","RAG","NLP","GenAI","Streamlit"]`, desc "Built a legal compliance checker using RAG: set up the vector knowledge base, wrote the retrieval and generation prompts, and built a full-stack interface for end users.", github `https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant`); experience: NHIT ("Graduate Engineer Trainee (AI Engineering)", bullet "Architecting domain-specific RAG pipelines to streamline querying across highway infrastructure documentation, regulatory compliances, and contracts.") and Infosys ("Springboard Intern", bullet "Built a legal compliance checker using RAG backed by a vector knowledge base and retrieval + generation prompts.").
- `"Agentic Workflows"`: experience HumanizeIQ ("AI Engineer Intern", bullet "Deployed multi-agent AI systems (interactive 3D tutor and automated LinkedIn outreach bots), reducing manual operational time across internal workflows using Dify, n8n, and Hugging Face Transformers.")
- `"LLM Chaining"`: experience HumanizeIQ ("AI Engineer Intern", bullet "Developed a sales outreach tool with a chained LLM pipeline — takes a product + LinkedIn profile, generates a tailored message, and sends it via Dify and n8n automatically.")
- `"Prompt Engineering"`: project Compliance Checker (same project record as above, tech `["Python","RAG","NLP","Prompt Engineering","Streamlit"]`, desc "Wrote the retrieval and generation prompts that turn a legal question into a grounded, cited compliance answer."); experience NHIT ("Graduate Engineer Trainee (AI Engineering)", bullet "Integrating LLM orchestration to extract and validate operational metrics from highway infrastructure documents.")
- `"Hugging Face Transformers"`: cert Machine Learning Specialization (`machine_learning_8HI3GLH0P7Q4.pdf`, issuer "Stanford Online", date "August 3, 2024", id "8HI3GLH0P7Q4", verifyUrl `https://coursera.org/verify/specialization/8HI3GLH0P7Q4`); experience HumanizeIQ ("AI Engineer Intern", bullet "Built an interactive 3D AI tutoring platform (Project Aura) using Google GenAI Studio and Hugging Face Transformers for real-time, personalised student interaction.")
- `"LangChain"`: project Compliance Checker (tech `["Python","RAG","LangChain","Vector Database"]`, desc "Built the retrieval-augmented answering flow for the legal compliance checker: vector knowledge base, retriever and prompt chain.", github `https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant`); experience Infosys ("Springboard Intern", bullet "Wired the vector knowledge base, retriever and generation prompt chain for the legal compliance checker.")
- `"Dify"`: experience HumanizeIQ ("AI Engineer Intern", bullet "Built and deployed multi-agent workflows with Dify and n8n, including a chained LLM outreach pipeline and an interactive 3D tutor.")
- `"n8n"`: experience HumanizeIQ ("AI Engineer Intern", bullet "Automated the sales outreach flow end-to-end with n8n — from product + LinkedIn profile input to a generated, tailored message sent automatically.")
- `"GCP"`: cert GDG Code Vipassana (`code_vipasana.pdf`, issuer "GDG Cloud Kochi", date "Season 13", id "None"); experience HumanizeIQ ("AI Engineer Intern", bullet "Built the interactive 3D AI tutor (Project Aura) on Google GenAI Studio and Hugging Face Transformers.")
- `"Snowflake"`: experience HCL Technologies ("Academic Trainee", bullet "Designed advanced Snowflake schemas, configured virtual warehouses and optimised queries for production-scale structured datasets.") and First Impression Technologies ("Data Science Intern", bullet "Handled large datasets in Snowflake and Python; built dashboards that made it easier for the team to spot trends and make decisions.")
- `"REST APIs"`: project Full-Stack Quiz Application (tech `["ReactJS","Python","SQL","RESTful APIs"]`, desc "Architected and developed a scalable quiz application serving 1000+ concurrent users with real-time scoring, dynamic leaderboards, and optimised SQL schemas.", github `https://github.com/laxmikhilnani20/ifsd-project`); experience Meta Craftlab ("Front-End Engineer Intern", bullet "Connected frontend work with backend APIs through Git-managed workflows.")
- `"Streamlit"`: projects Compliance Checker (see above) and Macro-Economic Predictive Engine (tech `["Python","Streamlit","Scikit-learn","Ensemble ML"]`, desc "Shipped 35+ benchmarked ensemble models as an interactive Streamlit app with live scenario simulation.", github `https://github.com/laxmikhilnani20/DS_Mini_Project`, demo `https://ds-mini-project.streamlit.app`).

- [ ] **Step 5: Update `sections/certificates.html`**

- Subtitle: `Official credentials, internships, awards, and paper presentations — backed by PDFs or verification links`
- Insert after the ServiceNow CAD card:

```html
      <!-- AWS Certified AI Practitioner -->
      <div class="certificate-card cert-type-cert" data-title="AWS Certified AI Practitioner" data-issuer="Amazon Web Services (AWS)" data-verify="https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url">
        <div class="certificate-icon-badge"><i class="fab fa-aws"></i></div>
        <div class="certificate-info">
          <h3>AWS Certified AI Practitioner</h3>
          <p class="issuer">Amazon Web Services (AWS)</p>
          <p class="cert-id">Verified via Credly</p>
          <div class="certificate-actions">
            <a href="https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url" target="_blank" rel="noopener" class="btn btn-secondary btn-sm btn-verify-online"><i class="fas fa-external-link-alt"></i> Verify</a>
          </div>
        </div>
      </div>
```

- Insert after the IBM Python card:

```html
      <!-- IBM Data Science Professional -->
      <div class="certificate-card cert-type-cert" data-title="IBM Data Science Professional" data-issuer="IBM">
        <div class="certificate-icon-badge"><i class="fab fa-python"></i></div>
        <div class="certificate-info">
          <h3>IBM Data Science Professional</h3>
          <p class="issuer">IBM</p>
          <p class="cert-id">Professional Certificate</p>
        </div>
      </div>
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check script.js && node --test tests/skills-certs.test.js tests/identity.test.js tests/foundation.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add sections/skills.html sections/certificates.html script.js tests/skills-certs.test.js
git commit -m "feat: add resume skills and certificates, complete skill proofs"
```

---

### Task 5: Diagrams — `data/diagrams.js`

**Files:**
- Create: `data/diagrams.js`
- Create: `tests/diagrams.test.js`
- Modify: `index.html` (add `<script src="data/diagrams.js"></script>` before `script.js`)

**Interfaces:**
- Produces: `window.PORTFOLIO_DIAGRAMS` (and `module.exports`) = map name → `() => svgString` for 18 names: `nhitRag`, `hclData`, `baseraaAlpr`, `humanizeiq`, `infosysRag`, `firstImpression`, `metaCraftlab`, `missingPerson`, `macroForecast`, `complianceRag`, `blockchainEvents`, `quizApp`, `aiFinance`, `dewComputing`, `eVoting`, `patentSecurity`, `educationPath`, `anpr`.
- Each SVG: `viewBox`, `<title>`, unique ids prefixed per diagram (e.g. `dg-arrow-missingPerson`), colors via CSS variables.

- [ ] **Step 1: Write the failing test `tests/diagrams.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const diagrams = require('../data/diagrams.js');

const REQUIRED = ['missingPerson', 'macroForecast', 'complianceRag', 'blockchainEvents', 'anpr', 'quizApp', 'nhitRag', 'hclData', 'baseraaAlpr', 'humanizeiq', 'infosysRag', 'firstImpression', 'metaCraftlab', 'aiFinance', 'dewComputing', 'eVoting', 'patentSecurity', 'educationPath'];

test('all required diagrams exist and return valid SVG', () => {
  for (const name of REQUIRED) {
    assert.strictEqual(typeof diagrams[name], 'function', `missing diagram ${name}`);
    const svg = diagrams[name]();
    assert.ok(svg.trim().startsWith('<svg'), `${name} returns svg`);
    assert.ok(svg.includes('viewBox='), `${name} has viewBox`);
    assert.ok(svg.includes('<title'), `${name} has accessible title`);
    assert.ok(svg.includes('</svg>'), `${name} closed`);
  }
});

test('diagram element ids are unique across the set', () => {
  const ids = [];
  for (const name of REQUIRED) {
    const svg = diagrams[name]();
    for (const m of svg.matchAll(/\bid="([^"]+)"/g)) ids.push(m[1]);
  }
  const seen = new Set();
  const dupes = [];
  for (const id of ids) { if (seen.has(id)) dupes.push(id); seen.add(id); }
  assert.deepStrictEqual(dupes, []);
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/diagrams.test.js`
Expected: FAIL — `Cannot find module '../data/diagrams.js'`.

- [ ] **Step 3: Implement `data/diagrams.js`**

Use the following wrapper and helpers:

```js
(function (root) {
  'use strict';
  function svg(name, title, width, height, inner) {
    return '<svg class="diagram" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-labelledby="dg-title-' + name + '" xmlns="http://www.w3.org/2000/svg">' +
      '<title id="dg-title-' + name + '">' + title + '</title>' +
      '<defs><marker id="dg-arrow-' + name + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)"/></marker></defs>' +
      inner + '</svg>';
  }
  const DIAGRAMS = {
    nhitRag: function () { return svg('nhitRag', 'NHIT: domain-specific RAG pipeline with Power Automate', 720, 260, '...'); },
    // ...one function per diagram
  };
  root.PORTFOLIO_DIAGRAMS = DIAGRAMS;
  if (typeof module !== 'undefined' && module.exports) module.exports = DIAGRAMS;
})(typeof window !== 'undefined' ? window : globalThis);
```

Style classes to define in `interactive.css` (Task 2 file): `.diagram { width: 100%; height: auto; display: block; } .dg-box { fill: var(--surface); stroke: var(--line-strong); stroke-width: 1; } .dg-box--accent { fill: var(--accent-soft); stroke: var(--accent); } .dg-text { font-family: var(--font-mono); font-size: 11px; fill: var(--ink); } .dg-sub { font-family: var(--font-mono); font-size: 9px; fill: var(--ink-3); } .dg-label { font-family: var(--font-mono); font-size: 9px; letter-spacing: .08em; fill: var(--ink-3); text-transform: uppercase; } .dg-arrow { stroke: var(--accent); stroke-width: 1.5; fill: none; } .dg-danger { stroke: var(--danger); }`

Nodes and flows per diagram (each node is a rounded rect with wrapped `<text>` lines; arrows use `marker-end="url(#dg-arrow-<name>)"`; put `text-anchor="middle"` on centered text):
1. `nhitRag`: Highway docs · contracts · regulations → Ingest & chunk → Embed → Vector index → Retrieve + rank → LLM orchestration → Validated operational metrics → Power Automate workflows
2. `hclData`: Source systems → Snowflake staging → Schemas & warehouses → PL/SQL procedures · triggers → Python validation → Production datasets
3. `baseraaAlpr`: Camera / video → Detect plate (YOLO) → Crop + preprocess → OCR (Tesseract) → Plate text → PARKQ parking flow; separate branch: Product brief → Generative ad creatives
4. `humanizeiq`: Row 1: Student → 3D AI tutor "Aura" → Google GenAI Studio + HF Transformers. Row 2: Product + LinkedIn profile → Chained LLM pipeline → Tailored message → Dify + n8n → Outreach sent
5. `infosysRag`: Legal documents → Chunk + embed → Vector knowledge base → Retriever → Prompt + LLM → Compliance check → Streamlit UI
6. `firstImpression`: Raw business data → Python cleaning → Snowflake → Interactive dashboards → Business units
7. `metaCraftlab`: SvelteKit components → REST APIs → Backend services (with label "Git workflow · Agile")
8. `missingPerson`: IP cameras · RTSP → Frame capture → MTCNN face detection → FaceNet embeddings → Match vs missing-person DB → Alert + Flask dashboard (label "Dockerized · multi-threaded")
9. `macroForecast`: African trade datasets → EDA & feature engineering → 35+ ensemble models → Best model → Streamlit app → Scenario simulation
10. `complianceRag`: Legal documents → Vector knowledge base → Retrieval → Generation prompts → Compliance answer → Full-stack UI
11. `blockchainEvents`: Event record → Hash → Block → Chain → Verify portal; plus Tampered record → Hash mismatch (use `dg-danger` on that arrow/box)
12. `quizApp`: React frontend → REST API → Python backend → SQL schemas → Live scoring + leaderboards
13. `aiFinance`: AI models → Trading & risk signals → Risk control → Business outcomes; plus Governance feedback arrow
14. `dewComputing`: Cloud ↔ Dew layer ↔ Edge ↔ IoT devices
15. `eVoting`: Voter → Encrypted vote → Distributed ledger → Consensus → Verified tally
16. `patentSecurity`: Website traffic → AI vulnerability detection → Threat classification → Automated mitigation
17. `educationPath`: 2022 B.Tech CSE → 2024 IEEE Vice Chair → 2025 CSI Lead → 2026 Graduate · CGPA 8.47
18. `anpr`: Input frame → YOLOv5 ONNX plate detection → Crop plate → Preprocess → Tesseract OCR → Plate text

- [ ] **Step 4: Add the script tag to `index.html`** before `script.js`:

```html
  <script src="data/diagrams.js"></script>
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --check data/diagrams.js && node --test tests/diagrams.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 6: Commit**

```bash
git add data/diagrams.js index.html tests/diagrams.test.js
git commit -m "feat: add inline SVG architecture diagrams"
```

---

### Task 6: Case-study content part 1 — projects, research, patent

**Files:**
- Create: `data/case-studies.js`
- Create: `tests/cases-projects.test.js`
- Modify: `index.html` (add `<script src="data/case-studies.js"></script>` before `data/diagrams.js`)

**Interfaces:**
- Produces: `window.PORTFOLIO_CASES` / `module.exports` with the 10 ids: `project:missing-person`, `project:macro-forecast`, `project:compliance-checker`, `project:blockchain-verification`, `project:license-plate`, `project:quiz-app`, `research:ai-finance`, `research:dew-computing`, `research:e-voting`, `patent:website-security`.
- Each case follows the schema in spec §7.2 (id, kind, title, kicker, summary, meta[], links[], stack[], blocks[]).

- [ ] **Step 1: Write the failing test `tests/cases-projects.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const CASES = require('../data/case-studies.js');
const diagrams = require('../data/diagrams.js');

const IDS = ['project:missing-person', 'project:macro-forecast', 'project:compliance-checker', 'project:blockchain-verification', 'project:license-plate', 'project:quiz-app', 'research:ai-finance', 'research:dew-computing', 'research:e-voting', 'patent:website-security'];
const BLOCK_TYPES = ['prose', 'bullets', 'diagram', 'metrics', 'lab', 'links'];
const LABS = ['rag', 'ledger', 'forecast', 'alpr'];

test('part 1 cases exist with a valid schema', () => {
  for (const id of IDS) {
    const c = CASES[id];
    assert.ok(c, `missing case ${id}`);
    assert.strictEqual(c.id, id);
    assert.ok(c.kind && c.title && c.kicker && c.summary, `${id} header fields`);
    assert.ok(Array.isArray(c.meta) && c.meta.length > 0, `${id} meta`);
    assert.ok(Array.isArray(c.stack) && c.stack.length > 0, `${id} stack`);
    assert.ok(Array.isArray(c.blocks) && c.blocks.length >= 2, `${id} blocks`);
    for (const b of c.blocks) {
      assert.ok(BLOCK_TYPES.includes(b.type), `${id} block type ${b.type}`);
      if (b.type === 'diagram') assert.ok(b.diagram && diagrams[b.diagram], `${id} diagram ${b.diagram} exists`);
      if (b.type === 'lab') assert.ok(LABS.includes(b.lab), `${id} lab ${b.lab}`);
      if (b.type === 'metrics') {
        assert.ok(Array.isArray(b.items) && b.items.length > 0 && b.items.every(i => i.value && i.label), `${id} metrics`);
      }
      if (b.type === 'bullets') assert.ok(Array.isArray(b.items) && b.items.length > 0, `${id} bullets`);
    }
    assert.ok(c.blocks.some(b => b.type === 'prose' || b.type === 'bullets'), `${id} has narrative`);
    assert.ok(!/TODO|Lorem ipsum/.test(JSON.stringify(c)), `${id} has no placeholder`);
  }
});

test('the four labs are attached to their projects', () => {
  assert.ok(CASES['project:compliance-checker'].blocks.some(b => b.type === 'lab' && b.lab === 'rag'));
  assert.ok(CASES['project:blockchain-verification'].blocks.some(b => b.type === 'lab' && b.lab === 'ledger'));
  assert.ok(CASES['project:macro-forecast'].blocks.some(b => b.type === 'lab' && b.lab === 'forecast'));
  assert.ok(CASES['project:license-plate'].blocks.some(b => b.type === 'lab' && b.lab === 'alpr'));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/cases-projects.test.js`
Expected: FAIL — `Cannot find module '../data/case-studies.js'`.

- [ ] **Step 3: Create `data/case-studies.js`** with this wrapper and the 10 cases:

```js
(function (root) {
  'use strict';
  const CASES = {
    // cases here
  };
  root.PORTFOLIO_CASES = CASES;
  if (typeof module !== 'undefined' && module.exports) module.exports = CASES;
})(typeof window !== 'undefined' ? window : globalThis);
```

Content requirements (facts from spec §7.11; write real prose, no placeholders):

| id | title | kicker | links | stack (min) | diagram(s) | extra |
|---|---|---|---|---|---|---|
| `project:missing-person` | Real-Time Missing Person Detection | Project · Computer Vision | GitHub `https://github.com/laxmikhilnani20/Finding_Missing_Person` | Python, OpenCV, MTCNN, FaceNet, PyTorch, Flask, Multithreading, Docker | `missingPerson` | must mention MTCNN, FaceNet, Flask, Docker, IP cameras/RTSP, and must NOT mention DeepFace |
| `project:macro-forecast` | Macro-Economic Predictive Engine | Project · Data Analytics & ML | GitHub `https://github.com/laxmikhilnani20/DS_Mini_Project`; Live Demo `https://ds-mini-project.streamlit.app` | Python, Streamlit, Scikit-learn, Ensemble ML, Pandas | `macroForecast`; lab `forecast` | mention African countries import analytics, 15+ visualizations, 35+ ensemble models, scenario simulation |
| `project:compliance-checker` | AI-Powered Compliance Checker | Project · RAG & NLP | GitHub `https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant` | Python, RAG, NLP, GenAI, Streamlit | `complianceRag`; lab `rag` | Infosys Springboard project; vector knowledge base; retrieval + generation prompts; full-stack UI; must NOT mention "Express Analytics" |
| `project:blockchain-verification` | Blockchain Event Verification | Project · Blockchain | GitHub `https://github.com/laxmikhilnani20/Code_bros_unstop_web3` | Python, Flask, MongoDB, Web3, Blockchain | `blockchainEvents`; lab `ledger` | decentralized verification platform for SIT Nagpur; event record immutability; 2000+ students; reduced verification fraud; must NOT say "DeVote" |
| `project:license-plate` | License Plate Detection (ALPR) | Project · Computer Vision | GitHub `https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection` | Python, OpenCV, YOLOv5 (ONNX), Tesseract OCR | `anpr`; lab `alpr` | YOLOv5 ONNX + Tesseract OCR pipeline |
| `project:quiz-app` | Full-Stack Quiz Application | Project · Full-Stack | GitHub `https://github.com/laxmikhilnani20/ifsd-project` | ReactJS, Python, SQL, REST APIs | `quizApp` | 1000+ concurrent users, real-time scoring, dynamic leaderboards, optimised SQL schemas |
| `research:ai-finance` | Effect of AI on the Financial Sector: Risk Control and Business Outcome | Research · IEEE ICRITO 2024 | Scholar `https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u-x6o8ySG0sC`; PDF `proofs/AI in Finance.pdf` | Python | `aiFinance` | meta: Venue "ICRITO 2024 · Amity University, Noida", Date "March 14–15, 2024", Status "Published"; description: AI in algorithmic trading and governance implications for financial risk management |
| `research:dew-computing` | Advanced Technology in Energy-Efficient Dew Computing | Research · IEEE ICSD 2024 | Scholar `https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C` | Distributed computing | `dewComputing` | meta: Venue "IEEE ICSD 2024 · Uttaranchal University", Date "May 2–3, 2024", Status "Published"; description: edge/dew architecture reducing IoT power consumption |
| `research:e-voting` | AI and Blockchain for Decentralised E-Voting | Research · IEEE ICECCT 2024 | Scholar `https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C`; PDF `proofs/AI and Blockchain.pdf` | Blockchain | `eVoting` | meta: Venue "IEEE ICECCT 2024 · CSVTU Bhilai", Date "June 26–28, 2024", Status "Published"; description: tamper-proof voting combining distributed ledger + cryptographic verification |
| `patent:website-security` | System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation | Patent · Published | (none) | AI, Web Security | `patentSecurity` | kind `patent`; meta: Status "Published", Institution "Symbiosis Institute of Technology, Nagpur", Co-inventors "Dr. Latika Pinjarkar, Abbas Jabalpurwala, Abdullah Master"; prose explains automated detection of website security vulnerabilities with AI-based threat mitigation |

Each case should also carry a `metrics` block with qualitative values only (e.g. `{ "value": "Multi-camera", "label": "live IP camera streams" }`) — never invent percentages or numbers not in the sources.

- [ ] **Step 4: Add the script tag to `index.html`** before `data/diagrams.js`:

```html
  <script src="data/case-studies.js"></script>
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `node --check data/case-studies.js && node --test tests/cases-projects.test.js tests/diagrams.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 6: Commit**

```bash
git add data/case-studies.js index.html tests/cases-projects.test.js
git commit -m "feat: add project, research and patent case studies"
```

---

### Task 7: Case-study content part 2 — experience, education, leadership, volunteering, about

**Files:**
- Modify: `data/case-studies.js`
- Create: `tests/cases-experience.test.js`

**Interfaces:**
- Produces: the remaining 14 case ids added to `window.PORTFOLIO_CASES`: `experience:nhit`, `experience:hcl`, `experience:baseraa`, `experience:humanizeiq`, `experience:infosys`, `experience:first-impression`, `experience:meta-craftlab`, `education:sit`, `leadership:csi`, `leadership:ieee`, `volunteering:kara`, `about:builder`, `about:technical`, `about:leadership`.

- [ ] **Step 1: Write the failing test `tests/cases-experience.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const CASES = require('../data/case-studies.js');
const diagrams = require('../data/diagrams.js');

const IDS = ['experience:nhit', 'experience:hcl', 'experience:baseraa', 'experience:humanizeiq', 'experience:infosys', 'experience:first-impression', 'experience:meta-craftlab', 'education:sit', 'leadership:csi', 'leadership:ieee', 'volunteering:kara', 'about:builder', 'about:technical', 'about:leadership'];
const BLOCK_TYPES = ['prose', 'bullets', 'diagram', 'metrics', 'lab', 'links'];

test('part 2 cases exist with a valid schema', () => {
  for (const id of IDS) {
    const c = CASES[id];
    assert.ok(c, `missing case ${id}`);
    assert.strictEqual(c.id, id);
    assert.ok(c.kind && c.title && c.kicker && c.summary, `${id} header fields`);
    assert.ok(Array.isArray(c.meta) && c.meta.length > 0, `${id} meta`);
    assert.ok(Array.isArray(c.stack) && c.stack.length > 0, `${id} stack`);
    assert.ok(Array.isArray(c.blocks) && c.blocks.length >= 2, `${id} blocks`);
    for (const b of c.blocks) {
      assert.ok(BLOCK_TYPES.includes(b.type), `${id} block type ${b.type}`);
      if (b.type === 'diagram') assert.ok(b.diagram && diagrams[b.diagram], `${id} diagram ${b.diagram} exists`);
    }
    assert.ok(c.blocks.some(b => b.type === 'prose' || b.type === 'bullets'), `${id} has narrative`);
    assert.ok(!/TODO|Lorem ipsum/.test(JSON.stringify(c)), `${id} has no placeholder`);
  }
});

test('all 24 cases exist', () => {
  assert.strictEqual(Object.keys(CASES).length, 24);
});

test('key resume facts are in the case content', () => {
  const all = JSON.stringify(CASES);
  assert.ok(CASES['experience:nhit'].title.includes('Graduate Engineer Trainee'));
  assert.ok(all.includes('200+') && !all.includes('300+'));
  assert.ok(all.includes('40%'));
  assert.ok(CASES['patent:website-security'].title === 'System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation');
  assert.ok(!all.includes('DeepFace'));
  assert.ok(!all.includes('DeVote'));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/cases-experience.test.js`
Expected: FAIL — missing the 14 part-2 cases.

- [ ] **Step 3: Add the 14 cases to `data/case-studies.js`**

Content requirements (facts from spec §7.11):

| id | kind | title | kicker / meta | diagram(s) | must include |
|---|---|---|---|---|---|
| `experience:nhit` | experience | Graduate Engineer Trainee — AI Engineering | Org "National Highways Infra Trust (NHIT), India", Timeline "October 2026 – Present" | `nhitRag` | domain-specific RAG pipelines across highway infrastructure documentation, regulatory compliances and contracts; Microsoft Power Automate workflows integrating LLM orchestration to extract and validate operational metrics |
| `experience:hcl` | experience | Academic Trainee — Data Engineering | Org "HCL Technologies · Nagpur, India", Timeline "March 2026 – October 2026" | `hclData` | Snowflake schema design, virtual warehouse configuration, query optimisation; PL/SQL stored procedures, functions, triggers; Python extraction/transformation/validation scripts |
| `experience:baseraa` | experience | Part-time AI Intern | Org "Baseraa · Bengaluru, India (Remote)", Timeline "December 2025 – March 2026" | `baseraaAlpr` | end-to-end ALPR for PARKQ with custom OCR pipelines; generative models research for ad creative generation |
| `experience:humanizeiq` | experience | AI Engineer Intern | Org "HumanizeIQ · New Jersey, USA (Remote)", Timeline "July 2025 – October 2025" | `humanizeiq` | Project Aura 3D AI tutor (Google GenAI Studio + Hugging Face Transformers); chained LLM outreach tool sent via Dify and n8n; sequential LLM pipelines; ATS resume parser; PDF proof `proofs/HumanizeIQ Completion.pdf` as a links block item |
| `experience:infosys` | experience | Springboard Intern | Org "Infosys · Remote", Timeline "December 2024 – February 2025" | `infosysRag` | RAG legal compliance checker: vector knowledge base, retrieval + generation prompts, full-stack interface; PDF proof `proofs/infosys.pdf` |
| `experience:first-impression` | experience | Data Science Intern | Org "First Impression Technologies · Nagpur, India", Timeline "July 2024 – August 2024" | `firstImpression` | large datasets in Snowflake and Python; interactive Snowflake dashboards for business trend identification; PDF proof `proofs/First Impression.pdf` |
| `experience:meta-craftlab` | experience | Front-End Engineer Intern | Org "Meta Craftlab · Remote", Timeline "June 2024 – July 2024" | `metaCraftlab` | SvelteKit components in an Agile team; frontend ↔ backend APIs; Git-managed workflows; PDF proof `proofs/metacraftlab.pdf` |
| `education:sit` | education | Symbiosis International University, Nagpur | Degree "B.Tech Computer Science & Engineering", Timeline "2022 – 2026 · Graduated", CGPA "8.47 / 10.0" | `educationPath` | coursework (DSA, OS, Computer Networks, DBMS, Machine Learning, Web Technologies, Software Engineering, AI, Data Science); Hindi (Native), English (Professional); Best Student Award AY 2025–26 |
| `leadership:csi` | leadership | CSI Lead | Org "Computer Society of India, SIT Nagpur", Timeline "2024 – 2025" | — | technical events, workshops, hackathons; trained 200+ students |
| `leadership:ieee` | leadership | IEEE Vice Chair | Org "IEEE Student Chapter, SIT Nagpur", Timeline "2023 – 2024" | — | technical member across university clubs, headed competitions, industry–academia connections; boosted student participation by 40% across regional events |
| `volunteering:kara` | volunteering | Kara Foundation | Org "Community Service Organization · Nagpur", Timeline "July – November 2024" | — | 120+ hours; Fight Against Drugs, Women Safety & Empowerment, Food Donation Drive; PDF proof `proofs/kara_foundation.pdf` |
| `about:builder` | about | Innovation-Driven Builder | — | — | B.Tech CSE graduate, 8.47 CGPA; AI Engineer, Data Analyst, researcher; 3 IEEE publications + 1 published patent; 10+ projects |
| `about:technical` | about | Technical Depth | — | — | Python, Java, JavaScript, TypeScript, SQL/PL-SQL; RAG, LLM pipelines, computer vision; Snowflake, GCP, MongoDB, ServiceNow (CSA + CAD); AWS Certified AI Practitioner; IBM Data Science Professional; NHIT current role |
| `about:leadership` | about | Leadership & Impact | — | — | CSI Lead & IEEE Vice Chair at SIT Nagpur (2023–2026); experience across NHIT, HCL, Baseraa, HumanizeIQ, Infosys and more; Best Student Award AY 2025–26; 120+ volunteering hours |

Every experience case uses `kind: "experience"`, non-empty `meta` (Role, Org, Timeline), non-empty `stack`, and a `metrics` block with qualitative values only.

- [ ] **Step 4: Run the tests to verify they pass**

Run: `node --check data/case-studies.js && node --test tests/cases-experience.test.js tests/cases-projects.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 5: Commit**

```bash
git add data/case-studies.js tests/cases-experience.test.js
git commit -m "feat: add experience, education, leadership, volunteering and about case studies"
```

---

### Task 8: Case-study renderer — `case-studies.js`, section wiring, delete `portfolio-refresh.js`

**Files:**
- Create: `case-studies.js`
- Delete: `portfolio-refresh.js`
- Modify: `index.html` (replace the `portfolio-refresh.js` script tag with `case-studies.js`; upgrade `#detailDialog` markup)
- Modify: `sections/about.html`, `sections/experience.html`, `sections/projects.html`, `sections/research.html`, `sections/education.html`, `sections/leadership.html`, `sections/volunteering.html` (add `data-case` attributes; add the patent research card; update project card tags)
- Modify: `interactive.css` (detail dialog + block styles)
- Create: `tests/renderer.test.js`

**Interfaces:**
- Consumes: `window.PORTFOLIO_CASES`, `window.PORTFOLIO_DIAGRAMS`, `window.PORTFOLIO_LABS` (if present), `window.onSectionsLoaded`.
- Produces: `window.PortfolioUI = { openCase, closeCase, goTo, toast, getCaseIds, parseCaseHash, getCaseNeighbors }`; `module.exports` = same object (DOM functions return `false` when `document` is undefined).

- [ ] **Step 1: Write the failing test `tests/renderer.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { read, ROOT } = require('./helpers');
const UI = require('../case-studies.js');

test('index.html loads data, script.js, motion.js and case-studies.js in order and drops portfolio-refresh.js', () => {
  const html = read('index.html');
  const order = ['data/case-studies.js', 'data/diagrams.js', 'script.js', 'motion.js', 'case-studies.js'];
  let last = -1;
  for (const s of order) {
    const i = html.indexOf(s, last + 1);
    assert.ok(i > last, `${s} present and in order`);
    last = i;
  }
  assert.ok(!html.includes('portfolio-refresh.js'));
});

test('every case has a data-case target in the section partials', () => {
  const CASES = require('../data/case-studies.js');
  const html = fs.readdirSync(path.join(ROOT, 'sections')).map(f => read('sections/' + f)).join('\n');
  for (const id of Object.keys(CASES)) {
    assert.ok(html.includes(`data-case="${id}"`), `data-case="${id}" missing in sections/`);
  }
});

test('parseCaseHash / getCaseNeighbors behave', () => {
  assert.strictEqual(UI.parseCaseHash('#case/project:missing-person'), 'project:missing-person');
  assert.strictEqual(UI.parseCaseHash('#case/does-not-exist'), null);
  assert.strictEqual(UI.parseCaseHash('#about'), null);
  const ids = UI.getCaseIds();
  assert.strictEqual(ids[0], 'project:missing-person');
  assert.deepStrictEqual(UI.getCaseNeighbors(ids[0]), { prev: null, next: ids[1] });
  assert.deepStrictEqual(UI.getCaseNeighbors(ids[ids.length - 1]), { prev: ids[ids.length - 2], next: null });
});

test('PortfolioUI exposes the shared API', () => {
  for (const fn of ['openCase', 'closeCase', 'goTo', 'toast', 'getCaseIds', 'parseCaseHash', 'getCaseNeighbors']) {
    assert.strictEqual(typeof UI[fn], 'function', `${fn} exported`);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/renderer.test.js`
Expected: FAIL — `Cannot find module '../case-studies.js'`.

- [ ] **Step 3: Implement `case-studies.js`**

Requirements:
- Wrapper pattern with `root = typeof window !== 'undefined' ? window : globalThis`; `CASES = root.PORTFOLIO_CASES || require('./data/case-studies.js')` (guard the `require` with `typeof require === 'function'`); export `API = { openCase, closeCase, goTo, toast, getCaseIds, parseCaseHash, getCaseNeighbors }` on `root.PortfolioUI` and `module.exports`.
- `parseCaseHash(hash)`: returns the id when `hash` starts with `#case/` and the decoded id exists in `CASES`, otherwise `null`.
- `getCaseIds()`: `Object.keys(CASES)`.
- `getCaseNeighbors(id)`: `{ prev, next }` or `{ prev: null, next: null }` for unknown ids.
- `openCase(id)`: returns `false` when `typeof document === 'undefined'` or the id is unknown. Renders the case into the dialog, opens it with `showModal()` if not open, sets the hash with `history.replaceState(null, '', '#case/' + id)`, dispatches `document.dispatchEvent(new CustomEvent('portfolio:case-open', { detail: { id } }))`, returns `true`.
- `closeCase()`: closes the dialog if open.
- `goTo(sectionId)`: returns `false` if `typeof document === 'undefined'` or the section is missing; scrolls to `element.getBoundingClientRect().top + window.pageYOffset - 72` (behavior `'auto'` under reduced motion, else `'smooth'`).
- `toast(message, options)`: appends `<div class="toast" role="status">` to `#toastRegion` and removes it after `options.duration || 4000` ms.
- `window.onSectionsLoaded(init)` where `init`:
  - appends the `Explore details <span aria-hidden="true">+</span>` button with class `detail-trigger`, `data-case-trigger="<id>"` and `aria-label="Explore details: <title>"` to every `[data-case]` element whose id exists in `CASES` (skip if it already has one) and binds click → `openCase(id)`;
  - wires `#detailClose` → `closeCase()`, `#detailPrev` / `#detailNext` → `openCase(prev/next)`, `#detailCopyLink` → copies `location.href` (use `navigator.clipboard.writeText` in a try/catch; fall back silently);
  - dialog `click` on the backdrop (`event.target === dialog`) → `closeCase()`;
  - dialog `close` event → clear `#case/...` hash via `history.replaceState(null, '', location.pathname + location.search)` and restore focus to the opener element if it is still in the document;
  - `window.addEventListener('hashchange', syncFromHash)` where `syncFromHash()` opens the case for a valid `#case/` hash and closes the dialog otherwise;
  - deep link on load: if `location.hash` starts with `#case/`, call `syncFromHash()`.
- Rendering: header `#detailKicker` = `c.kicker`, `#detailTitle` = `c.title`, `#detailMeta` = `<div><dt>label</dt><dd>value</dd></div>` per meta item, `#detailBody` = stack chips row plus blocks. Use `textContent` for all strings; only diagram SVG is set with `innerHTML`.
- Blocks:
  - `prose` → `<section class="case-block"><h3 class="case-block-title">heading</h3><p>text</p></section>`
  - `bullets` → same section + `<ul>` with `<li>` per item
  - `diagram` → `<figure class="case-figure">` with `<div class="diagram-box">SVG</div>` and `<figcaption>FIG. 0N · caption</figcaption>` (figure counter resets per case, starts at 01)
  - `metrics` → `<div class="case-metrics">` with `<div class="case-metric"><span class="case-metric-value">value</span><span class="case-metric-label">label</span></div>` per item
  - `lab` → `<div class="case-lab" data-lab="<lab>"></div>` then call `root.PORTFOLIO_LABS[lab](el)` when available
  - `links` → `<ul class="case-links">` with `<a href="..." target="_blank" rel="noopener noreferrer">label</a>` (skip `target` for `#` links)
- Prev/next buttons: `disabled` at the ends; their `textContent` shows `← Previous` / `Next →` and `aria-label` names the target title.
- Replace the old `portfolio-refresh.js` behaviour; do not reference `portfolio-refresh.js` anywhere after this task.

- [ ] **Step 4: Upgrade `#detailDialog` in `index.html`**

```html
  <dialog id="detailDialog" class="detail-dialog" aria-labelledby="detailTitle">
    <div class="detail-head">
      <span id="detailKicker" class="detail-kicker">CASE STUDY</span>
      <button type="button" id="detailClose" aria-label="Close details">×</button>
    </div>
    <h2 id="detailTitle"></h2>
    <dl id="detailMeta" class="detail-meta"></dl>
    <div id="detailBody"></div>
    <div class="detail-footer">
      <button type="button" id="detailPrev" class="detail-nav">← Previous</button>
      <button type="button" id="detailCopyLink" class="detail-nav">Copy link</button>
      <button type="button" id="detailNext" class="detail-nav">Next →</button>
    </div>
  </dialog>
```

Replace `<script src="portfolio-refresh.js"></script>` with `<script src="case-studies.js"></script>` and delete `portfolio-refresh.js` (`git rm portfolio-refresh.js`).

- [ ] **Step 5: Wire `data-case` into the section partials**

- `sections/about.html`: `data-case="about:builder"` on `.about-card.ac-1`, `about:technical` on `.ac-2`, `about:leadership` on `.ac-3`.
- `sections/experience.html`: on the 7 `.timeline-content` elements in order: `experience:nhit`, `experience:hcl`, `experience:baseraa`, `experience:humanizeiq`, `experience:infosys`, `experience:first-impression`, `experience:meta-craftlab`.
- `sections/projects.html`: on the 6 `.project-card` elements in order: `project:missing-person`, `project:macro-forecast`, `project:compliance-checker`, `project:blockchain-verification`, `project:license-plate`, `project:quiz-app`. Also replace the Missing Person tag `<span>DeepFace</span>` with `<span>MTCNN</span><span>FaceNet</span><span>PyTorch</span>`.
- `sections/research.html`: `research:ai-finance`, `research:dew-computing`, `research:e-voting` on the 3 `.research-card`s; add a 4th `.research-card` for the patent with `data-case="patent:website-security"`, venue `Patent · Published`, title `System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation`, date `Symbiosis Institute of Technology, Nagpur`, description `A published patent for automated website security vulnerability detection with AI-based threat mitigation.`, icon `<i class="fas fa-shield-alt"></i>`.
- `sections/education.html`: `data-case="education:sit"` on `.edu-card`.
- `sections/leadership.html`: `data-case="leadership:csi"` and `leadership:ieee` on the two `.leadership-content` elements.
- `sections/volunteering.html`: `data-case="volunteering:kara"` on `.volunteering-content`.

- [ ] **Step 6: Style the dialogs in `interactive.css`**

Add styles for `.detail-dialog` (max width `min(94vw, 760px)`, max-height `92vh`, overflow auto, padding, background `var(--surface)`, color `var(--ink-2)`, border `1px solid var(--line)`, border-radius 10px), sticky `.detail-head` with `.detail-kicker`, `.detail-meta` (grid of label/value pairs), `.case-block`, `.case-block-title`, `.case-figure`, `.diagram-box`, `figcaption` (mono, `.7rem`, uppercase), `.case-metrics`, `.case-metric-value` (serif, large), `.case-metrics`, `.case-stack` chips, `.case-links`, `.detail-footer`, `.detail-nav` (buttons; disabled opacity .4), and mobile full-screen dialog `@media (max-width: 640px) { .detail-dialog { width: 100vw; max-width: 100vw; height: 100vh; max-height: 100vh; margin: 0; border-radius: 0; } }`.

- [ ] **Step 7: Run the tests to verify they pass**

Run: `node --check case-studies.js && node --test tests/renderer.test.js tests/cases-projects.test.js tests/cases-experience.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git rm portfolio-refresh.js
git add case-studies.js index.html sections/about.html sections/experience.html sections/projects.html sections/research.html sections/education.html sections/leadership.html sections/volunteering.html interactive.css tests/renderer.test.js
git commit -m "feat: render deep case studies with diagrams and deep links"
```

---

### Task 9: Interactive labs — `labs.js`

**Files:**
- Create: `labs.js`
- Create: `tests/labs.test.js`
- Modify: `index.html` (add `<script src="labs.js"></script>` after `case-studies.js`)
- Modify: `interactive.css` (lab styles)

**Interfaces:**
- Consumes: mounted by `case-studies.js` via `window.PORTFOLIO_LABS[lab](container)` for blocks `{type:"lab", lab:"rag"|"ledger"|"forecast"|"alpr"}`.
- Produces: `window.PORTFOLIO_LABS = { rag, ledger, forecast, alpr }`, `window.PORTFOLIO_LAB_LOGIC = { sha256Hex, sha256Sync, buildChain, verifyChain, forecastValue, alprConfidence, alprRead, rankChunks, RAG_CHUNKS }`, and `module.exports` = logic + the 4 mount functions.
- Each lab dispatches `document.dispatchEvent(new CustomEvent('portfolio:lab-run', { detail: { lab } }))` the first time it is run.

- [ ] **Step 1: Write the failing test `tests/labs.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const logic = require('../labs.js');

test('sha256Hex and the pure-JS fallback match a known vector', async () => {
  const expected = 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad';
  assert.strictEqual(await logic.sha256Hex('abc'), expected);
  assert.strictEqual(logic.sha256Sync('abc'), expected);
});

test('buildChain + verifyChain detect tampering', async () => {
  const blocks = await logic.buildChain(['Event A', 'Event B', 'Event C']);
  assert.strictEqual(blocks.length, 3);
  assert.strictEqual(blocks[0].index, 1);
  assert.strictEqual(blocks[0].prevHash, '0000000000');
  assert.deepStrictEqual(await logic.verifyChain(blocks), { valid: true, brokenAt: null });
  const tampered = blocks.map(b => ({ ...b }));
  tampered[1].event = 'Event B (tampered)';
  const result = await logic.verifyChain(tampered);
  assert.strictEqual(result.valid, false);
  assert.strictEqual(result.brokenAt, 2);
  const relinked = blocks.map(b => ({ ...b }));
  relinked[2].prevHash = 'deadbeef';
  const result2 = await logic.verifyChain(relinked);
  assert.strictEqual(result2.valid, false);
  assert.strictEqual(result2.brokenAt, 3);
});

test('forecastValue clamps inputs', () => {
  assert.strictEqual(logic.forecastValue({ gdp: 4.5, inflation: 6, demand: 100 }), 110.8);
  assert.strictEqual(logic.forecastValue({ gdp: 8, inflation: 0, demand: 150 }), 198);
  assert.strictEqual(logic.forecastValue({ gdp: 99, inflation: -5, demand: 500 }), 198);
});

test('alprConfidence and alprRead degrade with blur', () => {
  assert.strictEqual(logic.alprConfidence(0.1), 0.93);
  assert.strictEqual(logic.alprConfidence(1), 0.39);
  assert.strictEqual(logic.alprConfidence(5), 0);
  assert.strictEqual(logic.alprRead('MH 31 AB 2024', 0.1), 'MH 31 AB 2024');
  assert.ok(logic.alprRead('MH 31 AB 2024', 0.9).includes('?'));
});

test('rankChunks puts the matching contract clause first', () => {
  const ranked = logic.rankChunks('what is the notice period for termination', logic.RAG_CHUNKS);
  assert.strictEqual(ranked[0].id, 'c3');
  const ranked2 = logic.rankChunks('when is payment due', logic.RAG_CHUNKS);
  assert.strictEqual(ranked2[0].id, 'c1');
  assert.strictEqual(logic.rankChunks('', logic.RAG_CHUNKS).length, logic.RAG_CHUNKS.length);
});

test('labs export the four mount functions', () => {
  for (const name of ['rag', 'ledger', 'forecast', 'alpr']) {
    assert.strictEqual(typeof logic[name], 'function', `missing lab ${name}`);
  }
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/labs.test.js`
Expected: FAIL — `Cannot find module '../labs.js'`.

- [ ] **Step 3: Implement `labs.js`**

Pure logic (exact behaviour):
- `sha256Sync(text)`: pure-JS SHA-256 returning lowercase hex.
- `sha256Hex(text)`: `async`, uses `crypto.subtle.digest('SHA-256', ...)` when available, otherwise falls back to `sha256Sync`.
- `buildChain(events)`: for each event `i` (1-based): `prevHash = i === 1 ? '0000000000' : previous.hash`, `hash = await sha256Hex(index + '|' + event + '|' + prevHash)`, returns `[{ index, event, prevHash, hash }]`.
- `verifyChain(blocks)`: async; for each block in order: if `block.prevHash !== (i === 0 ? block.prevHash : blocks[i-1].hash)` return `{ valid: false, brokenAt: i + 1 }`; recompute `sha256Hex(index + '|' + event + '|' + prevHash)` and if it differs from `block.hash` return `{ valid: false, brokenAt: i + 1 }`; otherwise after the loop return `{ valid: true, brokenAt: null }`.
- `forecastValue({gdp, inflation, demand})`: clamp gdp `[-2, 8]`, inflation `[0, 20]`, demand `[50, 150]`; `Math.round(100 * (1 + 0.04 * gdp - 0.012 * inflation) * (demand / 100) * 10) / 10`.
- `alprConfidence(blur)`: `Math.round(Math.min(1, Math.max(0, 0.99 - 0.6 * blur)) * 100) / 100`.
- `alprRead(text, blur)`: uppercase/trimmed text unchanged when `blur <= 0.45`; otherwise replace non-space chars where `((i * 7 + Math.round(blur * 100)) % 10) / 10 < blur - 0.4` with `?`.
- `RAG_CHUNKS`: the 4 clauses from spec §7.5 (ids `c1`–`c4`, `title`, `text`, `keywords`).
- `rankChunks(question, chunks)`: lowercase question; score = number of the chunk's keywords included in the question; returns `[{ index, id, score }]` sorted by score desc then index asc (empty question keeps original order).

DOM mount functions (each takes the container element and builds the lab UI, dispatching `portfolio:lab-run` once on first run):
- `rag(container)`: renders the 4 clauses, a labeled question input, 3 suggestion buttons, an Ask button; on Ask, shows the steps `Retrieve → Rank → Generate` (500ms each, skipped under reduced motion), the top chunks with score bars, and an answer citing the clause. Exact suggested questions/answers are in spec §7.5.
- `ledger(container)`: renders 3 blocks (`Tech Fest 2026 · Registration #1042`, `IEEE Workshop · Attendee #778`, `CSI Hackathon · Winner #204`), truncated hashes, editable Block 2 event text, `Verify chain` and `Reset` buttons, a status line with the exact messages `✓ Chain valid — all 3 blocks match.` and `✗ Chain broken at Block N — stored hash no longer matches the event data.`
- `forecast(container)`: 3 labeled range sliders (defaults 4.5 / 6 / 100), an SVG line chart with fixed history `[62, 68, 71, 66, 78, 85, 92, 98]` for 2019–2026 plus a 2027 forecast point and ±8% band from `forecastValue`, a numeric readout, the model chips `Random Forest · Gradient Boosting · XGBoost · Ridge · SVR · +30 more`, a note that it is an illustrative simplified model, and a link to `https://ds-mini-project.streamlit.app`.
- `alpr(container)`: labeled text input (default `MH 31 AB 2024`, maxlength 13), labeled blur slider (`0..1`, step `0.05`, default `0.1`), a `Run detection` button; renders the plate graphic, an animated detection box, the confidence (`alprConfidence`) and OCR readout (`alprRead`), and a low-confidence warning when confidence < 0.6.
- Every lab container starts with `<span class="lab-badge">INTERACTIVE SIMULATION</span>` and a short description.

- [ ] **Step 4: Add `<script src="labs.js"></script>` to `index.html`** after `case-studies.js`.

- [ ] **Step 5: Add lab styles to `interactive.css`** (`.lab-badge`, `.case-lab`, `.lab-*` controls, `.lab-chunk.is-top`, `.lab-step`, `.lab-ok`, `.lab-bad`, `.alpr-plate`, `.alpr-box`, `.lab-chart` etc. — use tokens from Task 2).

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check labs.js && node --test tests/labs.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add labs.js index.html interactive.css tests/labs.test.js
git commit -m "feat: add interactive RAG, ledger, forecast and ALPR labs"
```

---

### Task 10: Command palette — `palette.js`

**Files:**
- Create: `palette.js`
- Create: `tests/palette.test.js`
- Modify: `index.html` (palette dialog + nav trigger)
- Modify: `interactive.css`
- Modify: `sections/hero.html`? no

**Interfaces:**
- Consumes: `window.PortfolioUI` from Task 8 (`openCase`, `goTo`, `toast`), `window.PORTFOLIO_CASES`, `window.PORTFOLIO_TOUR` (if present), `window.PORTFOLIO_ASSISTANT` (if present).
- Produces: `window.PORTFOLIO_PALETTE = { open, close, toggle, filterCommands }`, `module.exports = { filterCommands }`.

- [ ] **Step 1: Write the failing test `tests/palette.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/palette.test.js`
Expected: FAIL — `Cannot find module '../palette.js'`.

- [ ] **Step 3: Add the palette dialog to `index.html`**

- Nav button inside the navbar: `<button type="button" id="paletteTrigger" class="nav-icon-btn" aria-label="Open command palette" title="Command palette (⌘K)">⌘K</button>`
- Before `#detailDialog`:

```html
  <dialog id="paletteDialog" class="palette-dialog" aria-label="Command palette">
    <input id="paletteInput" type="text" placeholder="Jump to a section, case study or action…" autocomplete="off" role="combobox" aria-expanded="true" aria-controls="paletteList" aria-autocomplete="list">
    <ul id="paletteList" role="listbox" aria-label="Commands"></ul>
  </dialog>
```

- [ ] **Step 4: Implement `palette.js`**

- `filterCommands(query, items)`: empty/whitespace query returns `items.slice()`; otherwise lowercase query, for each item: score 2 if `label.toLowerCase().includes(q)`, else 1 if `String(item.keywords || '').toLowerCase().includes(q)`, else skip; return matches sorted by score desc then original index.
- `buildCommands()` returns items with `{ id, group, label, keywords, action }`:
  - Go to: all 12 sections (About, Skills, Experience, Projects, Research, Education, Achievements, Leadership, Certificates, Volunteering, Contact, Home) → `PortfolioUI.goTo(sectionId)`.
  - Case studies: all ids from `PortfolioUI.getCaseIds()` with label = case title, keywords = id + kind + stack → `PortfolioUI.openCase(id)`.
  - Try: `RAG lab`, `Ledger lab`, `Forecast lab`, `ALPR lab` → open the owning project case (`project:compliance-checker`, `project:blockchain-verification`, `project:macro-forecast`, `project:license-plate`).
  - Actions: `Start the tour` (`window.PORTFOLIO_TOUR && PORTFOLIO_TOUR.start()`), `Ask Laxmi` (`window.PORTFOLIO_ASSISTANT && PORTFOLIO_ASSISTANT.open()`), `Download résumé` (`window.location.href = 'Laxmi_Khilnani_Resume.pdf'`), `Toggle theme` (click `#themeToggle`), `Copy email` (copy `laxmikhilnani04@gmail.com`, toast "Email copied"), `Open GitHub`, `Open LinkedIn`, `Open Google Scholar` (external links).
- Keyboard: global `keydown` opens with `(metaKey || ctrlKey) && key.toLowerCase() === 'k'`, or `/` when `event.target` is not an `input`, `textarea`, `select` or `isContentEditable`; inside the dialog ArrowDown/ArrowUp move the active option, Enter runs it, Escape closes (native dialog + explicit close). Clicking an option runs it and closes.
- Render groups as `<li class="palette-group" role="presentation">GROUP</li>` and options as `<li role="option" aria-selected="true|false" class="palette-item">label</li>`. Show an empty state `No matches` when nothing matches.
- Restore focus to the previously focused element on close. Focus `#paletteInput` on open.
- Add `interactive.css` styles for `.palette-dialog`, `.palette-group`, `.palette-item[aria-selected="true"]` etc.

- [ ] **Step 5: Add `<script src="palette.js"></script>` to `index.html`** after `labs.js`.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check palette.js && node --test tests/palette.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add palette.js index.html interactive.css tests/palette.test.js
git commit -m "feat: add command palette"
```

---

### Task 11: Guided tour — `tour.js`

**Files:**
- Create: `tour.js`
- Create: `tests/tour.test.js`
- Modify: `index.html` (tour bar markup)
- Modify: `interactive.css`
- Modify: `sections/hero.html` only if `#startTourLink` is missing (Task 3 adds it)

**Interfaces:**
- Consumes: `window.PortfolioUI` (`goTo`, `openCase`, `closeCase`, `toast`).
- Produces: `window.PORTFOLIO_TOUR = { start, stop, next, prev, steps }`, `module.exports = { STEPS, nextIndex, prevIndex }`. Fires `document.dispatchEvent(new CustomEvent('portfolio:tour-complete'))` when the last step is finished.

- [ ] **Step 1: Write the failing test `tests/tour.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/tour.test.js`
Expected: FAIL — `Cannot find module '../tour.js'`.

- [ ] **Step 3: Add the tour bar markup to `index.html`**

```html
  <div id="tourBar" class="tour-bar" role="region" aria-label="Guided tour" hidden>
    <span id="tourLabel" class="tour-label">Tour 1 of 9</span>
    <button type="button" id="tourPrev" class="tour-btn">← Prev</button>
    <button type="button" id="tourNext" class="tour-btn tour-btn--primary">Next →</button>
    <button type="button" id="tourExit" class="tour-btn">Exit</button>
  </div>
```

- [ ] **Step 4: Implement `tour.js`**

- `STEPS` exactly:
  1. `{ section: 'home', title: 'Meet Laxmi' }`
  2. `{ section: 'about', title: 'AI Engineer · Data Analyst · Researcher' }`
  3. `{ section: 'experience', case: 'experience:nhit', title: 'Current role: NHIT' }`
  4. `{ section: 'projects', case: 'project:missing-person', title: 'Real-time computer vision' }`
  5. `{ section: 'projects', case: 'project:compliance-checker', title: 'RAG compliance checker + lab' }`
  6. `{ section: 'projects', case: 'project:blockchain-verification', title: 'Tamper-proof events + lab' }`
  7. `{ section: 'research', title: 'Research & patent' }`
  8. `{ section: 'certificates', title: 'Certificates & proofs' }`
  9. `{ section: 'contact', title: 'Get in touch · résumé' }`
- `nextIndex(i) = Math.min(STEPS.length - 1, i + 1)`, `prevIndex(i) = Math.max(0, i - 1)`.
- `start()`: index 0, show `#tourBar` (`hidden = false`), body class `tour-active`, call `showStep(0)`.
- `showStep(i)`: set index, label text `Tour ${i+1} of ${STEPS.length} · ${step.title}`, `PortfolioUI.goTo(step.section)`, if `step.case` → `PortfolioUI.openCase(step.case)`, else `PortfolioUI.closeCase()`. Disable `#tourPrev` on step 0; change `#tourNext` label to `Finish ✓` on the last step.
- `next()`: if at the last step → `document.dispatchEvent(new CustomEvent('portfolio:tour-complete'))`, `PortfolioUI.toast('Tour complete — thanks for exploring!')`, `stop()`; else `showStep(nextIndex(index))`.
- `prev()`: `showStep(prevIndex(index))`.
- `stop()`: hide bar, remove body class, close case dialog.
- Wire `#startTourLink` click → `start()` (prevent default); `#tourPrev`, `#tourNext`, `#tourExit` clicks; global keydown ArrowRight → next, ArrowLeft → prev, Escape → stop, only while tour active and `event.target` is not an input/textarea/select/contentEditable.
- `onSectionsLoaded` init via `window.onSectionsLoaded`.
- Add `.tour-bar` styles in `interactive.css` (fixed bottom center, paper/surface background, border, padding, flex gap, `hidden` attribute respected, z-index above content; max-width 100vw on mobile).

- [ ] **Step 5: Add `<script src="tour.js"></script>` to `index.html`** after `palette.js`.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check tour.js && node --test tests/tour.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add tour.js index.html interactive.css tests/tour.test.js
git commit -m "feat: add guided tour"
```

---

### Task 12: Exploration progress — `progress.js`

**Files:**
- Create: `progress.js`
- Create: `tests/progress.test.js`
- Modify: `index.html` (nav chip + popover)
- Modify: `interactive.css`

**Interfaces:**
- Consumes: `portfolio:case-open`, `portfolio:lab-run`, `portfolio:tour-complete` events; `window.PortfolioUI.toast`.
- Produces: `window.PORTFOLIO_PROGRESS = { state, reset, markSection, markCase, markLab, isComplete, SECTIONS, LABS }` and `module.exports = { SECTIONS, LABS, STORAGE_KEY, normalizeState, countSections, isComplete }`.

- [ ] **Step 1: Write the failing test `tests/progress.test.js`**

```js
const test = require('node:test');
const assert = require('node:assert');
const progress = require('../progress.js');
const { read } = require('./helpers');

test('SECTIONS and LABS cover the site', () => {
  assert.strictEqual(progress.SECTIONS.length, 12);
  assert.deepStrictEqual(progress.LABS, ['rag', 'ledger', 'forecast', 'alpr']);
  assert.strictEqual(progress.STORAGE_KEY, 'lk-explore-v1');
});

test('normalizeState survives null, garbage and partial state', () => {
  assert.deepStrictEqual(progress.normalizeState(null), { sections: [], cases: [], labs: [], tourDone: false, completed: false });
  assert.deepStrictEqual(progress.normalizeState('not json'), { sections: [], cases: [], labs: [], tourDone: false, completed: false });
  assert.deepStrictEqual(progress.normalizeState({ sections: ['home', 'bad-id'], cases: ['x'], labs: ['rag'], tourDone: true }), { sections: ['home'], cases: ['x'], labs: ['rag'], tourDone: true, completed: false });
});

test('isComplete needs all 12 sections and all 4 labs', () => {
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(), labs: progress.LABS.slice() }), true);
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(0, 11), labs: progress.LABS.slice() }), false);
  assert.strictEqual(progress.isComplete({ sections: progress.SECTIONS.slice(), labs: progress.LABS.slice(0, 3) }), false);
});

test('progress DOM exists', () => {
  const html = read('index.html');
  assert.ok(html.includes('id="progressChip"'));
  assert.ok(html.includes('id="progressPopover"'));
});
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/progress.test.js`
Expected: FAIL — `Cannot find module '../progress.js'`.

- [ ] **Step 3: Add progress markup to `index.html`**

- In the navbar (inside a `.nav-tools` wrapper with the palette trigger and theme toggle): `<button type="button" id="progressChip" class="progress-chip" aria-expanded="false" aria-controls="progressPopover">Explored 0/12</button>`
- Before `#detailDialog`:

```html
  <div id="progressPopover" class="progress-popover" role="region" aria-label="Exploration progress" hidden>
    <div class="progress-popover-head"><strong>Your exploration</strong><button type="button" id="progressReset" class="text-link">Reset</button></div>
    <div id="progressBody"></div>
  </div>
```

- [ ] **Step 4: Implement `progress.js`**

- `STORAGE_KEY = 'lk-explore-v1'`, `SECTIONS = ['home','about','skills','experience','projects','research','education','achievements','leadership','certificates','volunteering','contact']`, `LABS = ['rag','ledger','forecast','alpr']`.
- `normalizeState(raw)`: string input is `JSON.parse`d in try/catch (failure → null); object entries filtered to strings; `sections`/`labs` restricted to the known lists; deduplicated; `tourDone`/`completed` booleans (`=== true`); returns `{ sections, cases, labs, tourDone, completed }`.
- `countSections(state)` = number of known sections in `state.sections`; `isComplete(state)` = all 12 sections and all 4 labs present.
- Storage read/write wrapped in try/catch (private mode must not throw).
- `markSection(id)`, `markCase(id)`, `markLab(id)` update state, persist and re-render the chip/popover; `reset()` clears storage and state, re-renders.
- On init (`window.onSectionsLoaded`):
  - attach an IntersectionObserver to `section[id]` with `threshold: 0.5`; after a section is 50% visible for 1000ms call `markSection(id)`; unobserve once marked;
  - `document.addEventListener('portfolio:case-open', e => markCase(e.detail.id))`;
  - `document.addEventListener('portfolio:lab-run', e => markLab(e.detail.lab))`;
  - `document.addEventListener('portfolio:tour-complete', () => { state.tourDone = true; save(); })`;
  - render the chip text `Explored ${countSections(state)}/12`;
  - clicking the chip toggles `#progressPopover` (`hidden` + `aria-expanded`);
  - popover body: sections list with ✓/○ per section, `Case studies opened: ${cases.length}`, `Labs tried: ${labs.length}/4` with names, reset button, and when `isComplete(state)` a block `You've seen it all` with links `Download résumé` (`Laxmi_Khilnani_Resume.pdf`, download) and `Get in touch` (`#contact`);
  - when completion first happens (`isComplete` true and `state.completed` false): set `completed = true`, save, call `PortfolioUI.toast("You've explored the whole portfolio — thank you!")` once.
- Add styles for `.nav-tools`, `.progress-chip`, `.progress-popover` (fixed/absolute under the navbar, width 320px, max-height 70vh, overflow auto, background `var(--surface)`, border `1px solid var(--line)`), check/empty markers, mobile: chip hidden below 900px.

- [ ] **Step 5: Add `<script src="progress.js"></script>` to `index.html`** after `tour.js`.

- [ ] **Step 6: Run the tests to verify they pass**

Run: `node --check progress.js && node --test tests/progress.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 7: Commit**

```bash
git add progress.js index.html interactive.css tests/progress.test.js
git commit -m "feat: add exploration progress tracker"
```

---

### Task 13: "Ask Laxmi" local assistant

**Files:**
- Create: `data/assistant-knowledge.js`
- Create: `assistant.js`
- Create: `tests/assistant.test.js`
- Modify: `index.html` (assistant toggle + panel markup, script tags)
- Modify: `interactive.css`

**Interfaces:**
- Consumes: `window.PortfolioUI` (`openCase`, `goTo`, `closeCase`), `window.PORTFOLIO_CASES` (for link validation in tests).
- Produces: `window.ASSISTANT_KB` (array), `window.PORTFOLIO_ASSISTANT = { open, close, toggle, ask, match }` and `module.exports = { match }` from `assistant.js`.

- [ ] **Step 1: Write the failing test `tests/assistant.test.js`**

```js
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
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `node --test tests/assistant.test.js`
Expected: FAIL — `Cannot find module '../assistant.js'`.

- [ ] **Step 3: Create `data/assistant-knowledge.js`**

Wrapper:

```js
(function (root) {
  'use strict';
  const KB = [ /* entries */ ];
  root.ASSISTANT_KB = KB;
  if (typeof module !== 'undefined' && module.exports) module.exports = KB;
})(typeof window !== 'undefined' ? window : globalThis);
```

Entry shape: `{ id, question, keywords: [...], answer: "…", links: [{ label, case | section | href }] }`.

Create exactly these 30 entries (ids listed in the test plus `project-*`), with answers using the facts in spec §7.11. Each must have at least 3 keywords (include natural HR phrasings), a ≥ 40-character answer, and at least one link (case or section):
- `intro` — who she is (B.Tech CSE graduate, CGPA 8.47, AI Engineer + Data Analyst + Researcher, Nagpur, currently GET at NHIT)
- `nhit` — Graduate Engineer Trainee (AI Engineering), NHIT, Oct 2026–Present, domain-specific RAG pipelines over highway infrastructure documentation/compliances/contracts; Power Automate + LLM orchestration to extract and validate operational metrics
- `hcl` — Academic Trainee (Data Engineering), HCL Technologies, Nagpur, Mar–Oct 2026, Snowflake schemas/virtual warehouses/query optimisation, PL/SQL procedures/functions/triggers, Python extraction/transformation/validation
- `baseraa` — Part-time AI Intern, Baseraa, Bengaluru (Remote), Dec 2025–Mar 2026, end-to-end ALPR for PARKQ with custom OCR pipelines; generative models for ad creatives
- `humanizeiq` — AI Engineer Intern, HumanizeIQ, New Jersey USA (Remote), Jul–Oct 2025, Project Aura 3D AI tutor (Google GenAI Studio + HF Transformers), chained LLM outreach pipeline via Dify and n8n, ATS resume parser
- `infosys` — Springboard Intern, Infosys, Remote, Dec 2024–Feb 2025, RAG legal compliance checker: vector knowledge base, retrieval + generation prompts, full-stack interface
- `first-impression` — Data Science Intern, First Impression Technologies, Nagpur, Jul–Aug 2024, large datasets in Snowflake/Python, interactive dashboards
- `meta-craftlab` — Front-End Engineer Intern, Meta Craftlab, Remote, Jun–Jul 2024, SvelteKit components, frontend ↔ backend APIs, Git workflows
- `experience-list` — all 7 roles listed with dates/companies
- `education` — Symbiosis International University, Nagpur, B.Tech CSE 2022–2026, CGPA 8.47/10.0, graduated
- `data-analyst` — yes, she works as a Data Analyst: SQL, PL/SQL, Pandas, NumPy, Power BI, Tableau, Snowflake, Streamlit, IBM SPSS; Macro-Economic Predictive Engine (35+ ensemble models, Streamlit), First Impression dashboards, HCL Snowflake/PL-SQL, IBM Data Science Professional
- `ai-ml-skills` — Python, RAG pipelines, agentic workflows, LLM chaining, prompt engineering, NLP, computer vision, deep learning, TensorFlow, Scikit-learn, Hugging Face Transformers, OpenCV, LangChain, Dify, n8n
- `programming` — Python, SQL, PL/SQL, C++, JavaScript (ES6+), TypeScript, Java
- `tools` — Microsoft Power Automate, GCP, Snowflake, MongoDB, REST APIs, Git, Docker, Streamlit, Dify, n8n, plus Power BI/Tableau/IBM SPSS
- `projects` — overview of the 6 portfolio projects
- `project-missing-person` — real-time multi-camera face matching with MTCNN + FaceNet, Flask, PyTorch, Docker, IP cameras/RTSP
- `project-forecast` — Macro-Economic Predictive Engine: African import analytics, 15+ visualization types, 35+ ensemble models, Streamlit app, live `https://ds-mini-project.streamlit.app`
- `project-compliance` — AI-Powered Compliance Checker: RAG legal compliance checker built at Infosys Springboard, vector knowledge base, retrieval + generation prompts, full-stack UI
- `project-blockchain` — Blockchain Event Verification: decentralized verification for SIT Nagpur, tamper-proof event records, 2000+ students
- `project-alpr` — License Plate Detection: YOLOv5 ONNX + Tesseract OCR pipeline
- `project-quiz` — Full-Stack Quiz Application: React, Python, SQL, REST APIs, 1000+ concurrent users, real-time scoring, dynamic leaderboards
- `research` — 3 IEEE papers: AI in the Financial Sector (ICRITO 2024), Energy-Efficient Dew Computing (ICSD 2024), AI & Blockchain for Decentralised E-Voting (ICECCT 2024)
- `patent` — published patent "System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation", SIT Nagpur, with Dr. Latika Pinjarkar, Abbas Jabalpurwala, Abdullah Master
- `certifications` — AWS Certified AI Practitioner, Machine Learning Specialization (DeepLearning.AI & Stanford), IBM Data Science Professional, ServiceNow CSA + CAD
- `leadership` — CSI Lead (200+ students trained; workshops, hackathons) and IEEE Vice Chair (+40% student participation across regional events), SIT Nagpur
- `volunteering` — Kara Foundation, Nagpur, Jul–Nov 2024, 120+ hours; Fight Against Drugs, Women Safety & Empowerment, Food Donation Drive
- `awards` — Best Student Award (SIT Nagpur, AY 2025–26), ACM Hack-O-Week 3.0 (1st position), Tech-Kruti 2K25 Krutiverse Hackathon
- `contact` — email laxmikhilnani04@gmail.com, phone +91 82378 41489, LinkedIn, GitHub, Google Scholar, Nagpur
- `availability` — open to full-time roles, internships and research collaborations; contact details
- `resume` — one-page résumé PDF link `Laxmi_Khilnani_Resume.pdf`

- [ ] **Step 4: Implement `assistant.js`**

- `normalize(text)`: `String(text).toLowerCase().replace(/[^a-z0-9+\-\s]/g, ' ').replace(/\s+/g, ' ').trim()`.
- `match(query, kb)`: for each entry compute `score` = sum over `entry.keywords` of `(normalize(q).includes(normalize(kw)) ? (normalize(kw).includes(' ') ? 3 : 2) : 0)`; keep the first entry with the highest score; return the entry when the best score is `>= 2`, otherwise `null`. Empty/whitespace query → `null`.
- Export `match` on `module.exports` and `root.PORTFOLIO_ASSISTANT = { open, close, toggle, ask, match }`.
- DOM init via `window.onSectionsLoaded`:
  - `#assistantToggle` click → `open()`; `#assistantClose` click → `close()`.
  - `open()` adds class `open` to `#assistantPanel`, sets its `aria-hidden` to `false` and focuses `#assistantInput`; `close()` reverses. Initialize the panel with `aria-hidden="true"` and the `hidden` attribute removed only when opened (or use CSS class).
  - On first open, render the welcome message: "Hi! I'm Laxmi's assistant. Ask me anything about her experience, projects, skills, research, or how to reach her." plus the 5 suggestion chips in `#assistantSuggestions`:
    - `What does Laxmi do at NHIT?`
    - `Is Laxmi a good fit for a data analyst role?`
    - `What are her strongest projects?`
    - `What has she researched?`
    - `How can I contact her?`
  - `#assistantForm` submit (and Enter inside `#assistantInput`) → `ask(input.value)`; prevent default; clear input.
  - `ask(text)`: ignore empty text; append the user message (`class="assistant-msg assistant-msg--user"`); show a typing indicator (`class="assistant-typing"`, 3 dots) for 450ms (0ms under reduced motion); then `match(text, root.ASSISTANT_KB)`:
    - hit → append assistant bubble with `entry.answer` and a link buttons row for each `entry.links` item: `{ label, case }` → button that closes the panel and calls `PortfolioUI.openCase(case)`; `{ label, section }` → closes and calls `PortfolioUI.goTo(section)`; `{ label, href }` → `<a href target="_blank" rel="noopener noreferrer">`.
    - no hit → append fallback answer: "I don't have that in Laxmi's portfolio yet. Try asking about her experience, projects, skills, research, certifications or contact details." with links to Contact (`section: contact`) and Download résumé (`href: Laxmi_Khilnani_Resume.pdf`).
  - Messages container is `aria-live="polite"`; keep the latest message in view by setting `scrollTop = scrollHeight`.
  - No network requests; no persistence across reload.

- [ ] **Step 5: Add assistant markup to `index.html`**

```html
  <button type="button" id="assistantToggle" class="assistant-toggle" aria-controls="assistantPanel" aria-expanded="false">Ask Laxmi</button>
  <aside id="assistantPanel" class="assistant-panel" role="dialog" aria-labelledby="assistantTitle" aria-hidden="true">
    <div class="assistant-head">
      <h2 id="assistantTitle">Ask Laxmi</h2>
      <button type="button" id="assistantClose" aria-label="Close assistant">×</button>
    </div>
    <div id="assistantMessages" class="assistant-messages" aria-live="polite"></div>
    <div id="assistantSuggestions" class="assistant-suggestions"></div>
    <form id="assistantForm" class="assistant-form">
      <label class="sr-only" for="assistantInput">Ask a question about Laxmi</label>
      <input id="assistantInput" type="text" placeholder="Ask about experience, projects, skills…" autocomplete="off">
      <button type="submit" class="btn btn-primary btn-sm">Send</button>
    </form>
    <p class="assistant-note">Local assistant · answers come from Laxmi's portfolio content</p>
  </aside>
```

- Add `<script src="data/assistant-knowledge.js"></script>` before `script.js` and `<script src="assistant.js"></script>` after `progress.js`.

- [ ] **Step 6: Add assistant styles to `interactive.css`** (`.assistant-toggle` fixed bottom-right above `.scroll-to-top` or offset, `.assistant-panel` fixed right 0 top 0 bottom 0 width 380px transform translateX(100%) with `.open` translateX(0), background `var(--surface)`, border-left `1px solid var(--line)`, z-index 2500; mobile `@media (max-width: 640px)` full-width bottom sheet height 80vh; `.assistant-messages` overflow-y auto flex 1; bubbles, chips, form, `.assistant-note`; add the `.sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }` utility since the codebase has none; `.assistant-toggle` hidden while panel open).

- [ ] **Step 7: Run the tests to verify they pass**

Run: `node --check assistant.js && node --check data/assistant-knowledge.js && node --test tests/assistant.test.js`
Expected: all pass (`ℹ fail 0`).

- [ ] **Step 8: Commit**

```bash
git add assistant.js data/assistant-knowledge.js index.html interactive.css tests/assistant.test.js
git commit -m "feat: add local Ask Laxmi assistant"
```

---

### Task 14: Final integration, content audit and verification

**Files:**
- Modify: `.dockerignore`, `README.md` (optional), any file needed for fixes found during verification
- Modify: `interactive.css` (final polish)
- Possibly modify: `index.html`, `sections/*.html`, `labs.js`, etc. for fixes

**Interfaces:**
- Produces: fully verified site.

- [ ] **Step 1: Add docs/tests/SDD workspace to `.dockerignore`** (under `# Dev files`): `docs/`, `tests/`, `.superpowers/`.

- [ ] **Step 2: Run the whole test suite**

Run: `node --test tests/`
Expected: every test passes; `ℹ fail 0`; record the number of tests.

- [ ] **Step 3: Content audit against the latest resume** (`Laxmi_Khilnani_Resume.pdf` text, already available in the conversation/spec §7.11): confirm every item is present on the site or in case studies — summary/CGPA, all skills, all 6 resume roles, 2 projects, 3 research papers, education, 4 certification lines (AWS verify link; IBM Data Science Professional name only), leadership (200+, 40%), Best Student Award, patent (published), Meta Craftlab kept, résumé download works. Check `grep -rn "300+" sections index.html data` returns nothing and `grep -rn "DeepFace" data sections` returns nothing.

- [ ] **Step 4: Browser verification against a local server**

Run `python3 -m http.server 8765` in the repo root (background), then with the browser tools open `http://127.0.0.1:8765/index.html` and verify:
- zero console errors; all 12 sections render; Discovered scripts all load (network 200s);
- theme toggle switches light/dark and persists across reload;
- every `[data-case]` opens a case study with content, diagram and links; prev/next work; deep link `#case/project:missing-person` opens on load; Esc/backdrop close and focus returns;
- the four labs run (RAG suggested question, ledger tamper + reset, forecast sliders, ALPR run) and are keyboard operable;
- tour starts from `#startTourLink`, steps 1→9, exits, reopens case studies correctly;
- palette opens with ⌘K/Ctrl+K, `/`, and `#paletteTrigger`; filters; runs "Start the tour" and "Download résumé";
- assistant opens, answers all 5 suggested questions, answers an unknown question with the fallback, links open the right case/section;
- progress chip updates, persists across reload, reset works;
- every `data-pdf` opens the PDF modal; the AWS Credly link is correct; the résumé downloads;
- no horizontal overflow at the current width; check the layout at 375px by setting a narrow viewport if possible (e.g. `window.resizeTo` not available — use the browser's device emulation or inspect CSS breakpoints);
- Lighthouse (accessibility, best-practices, SEO) has no regressions;
- `file://` check: open `index.html` via `file://` and confirm sections render and the case-study triggers exist.

Record any failure, fix it, re-run the tests and re-verify.

- [ ] **Step 5: Commit final fixes**

```bash
git add -A
git commit -m "chore: final integration fixes and deploy hygiene"
```
