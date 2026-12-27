const test = require('node:test');
const assert = require('node:assert');
const { read } = require('./helpers');

const CASES = require('../data/case-studies.js');
const palette = require('../palette.js');
const progress = require('../progress.js');

// Extract the body of the first CSS rule whose selector matches exactly at the start of a line.
function ruleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp('(?:^|\\n)\\s*' + escaped + '\\s*\\{([^}]*)\\}'));
  return match ? match[1] : null;
}

// Extract the body of a named function declaration, matching nested braces.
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

test('A1 case-study content fixes', () => {
  const eVoting = JSON.stringify(CASES['research:e-voting']);
  assert.ok(!eVoting.includes('u5HHmVD_uO8C'), 'e-voting no longer duplicates the dew-computing Scholar link');
  assert.ok(!eVoting.includes('distributed ledger + cryptographic'), 'e-voting prose uses the rewritten phrase');
  assert.ok(eVoting.includes('combining distributed ledger technology with cryptographic verification'));
  assert.ok(eVoting.includes('AI and Blockchain.pdf'), 'e-voting keeps its PDF proof');
  assert.strictEqual(eVoting.split('Google Scholar').length - 1, 0, 'no Google Scholar links remain on e-voting');

  // The dew-computing paper keeps its own Scholar link.
  assert.ok(JSON.stringify(CASES['research:dew-computing']).includes('u5HHmVD_uO8C'));

  const patent = JSON.stringify(CASES['patent:website-security']);
  assert.ok(!patent.includes('Status: Published, with'), 'patent bullets no longer repeat the status line');
  assert.ok(patent.includes('AI-based threat mitigation from detection through classification to mitigation.'));

  const macro = JSON.stringify(CASES['project:macro-forecast']);
  assert.ok(macro.includes('visualization types'));
  assert.ok(macro.includes('"value":"15+"'));
  assert.ok(macro.includes('"label":"visualization types"'));
});

test('A2 case-studies.js proof links and dataset', () => {
  const js = read('case-studies.js');
  const decorate = functionBody(js, 'decorateLink');
  assert.ok(decorate.includes("anchor.rel = 'noopener noreferrer';"));
  assert.ok(!decorate.includes("anchor.rel = 'noopener';"), 'proof PDF links use noopener noreferrer');
  assert.match(decorate, /proofs\\\/\.\*\\\.pdf/);

  const open = functionBody(js, 'openCase');
  const datasetIndex = open.indexOf('dialog.dataset.caseId = id;');
  const renderIndex = open.indexOf('renderCase(CASES[id]);');
  assert.ok(datasetIndex !== -1, 'openCase sets dialog.dataset.caseId');
  assert.ok(renderIndex !== -1);
  assert.ok(datasetIndex < renderIndex, 'dataset.caseId is set before rendering');
});

test('A3 CSS exact values for polish rules', () => {
  const css = read('interactive.css');

  const dialogRule = ruleBody(css, '.detail-dialog');
  assert.ok(dialogRule, '.detail-dialog rule exists');
  assert.match(dialogRule, /padding:\s*0 2\.25rem 1\.75rem;/);

  const desktopHead = ruleBody(css, '.detail-head');
  assert.ok(desktopHead, 'desktop .detail-head rule exists');
  assert.match(desktopHead, /margin:\s*0 -2\.25rem;/);
  assert.match(desktopHead, /padding:\s*1\.05rem 2\.25rem;/);

  const mobileBlock = css.match(/@media \(max-width: 640px\)\s*\{([\s\S]*?)\n\}/);
  assert.ok(mobileBlock, 'mobile media block exists');
  const mobileDialog = mobileBlock[1].match(/\.detail-dialog\s*\{([^}]*)\}/);
  assert.ok(mobileDialog);
  assert.match(mobileDialog[1], /padding:\s*0 1\.15rem 1rem;/);
  const mobileHead = mobileBlock[1].match(/\.detail-head\s*\{([^}]*)\}/);
  assert.ok(mobileHead, 'mobile .detail-head rule exists');
  assert.match(mobileHead[1], /margin:\s*0 -1\.15rem;/);
  assert.match(mobileHead[1], /padding:\s*\.95rem 1\.15rem;/);

  const caseLinks = ruleBody(css, '.detail-dialog .case-links');
  assert.ok(caseLinks, '.detail-dialog .case-links rule exists');
  assert.match(caseLinks, /padding-left:\s*0;/);

  const triggerSpan = ruleBody(css, '.detail-trigger span');
  assert.ok(triggerSpan, '.detail-trigger span rule exists');
  assert.match(triggerSpan, /margin-left:\s*\.3rem;/);

  const backdrop = ruleBody(css, '.palette-dialog::backdrop');
  assert.ok(backdrop, '.palette-dialog::backdrop rule exists');
  assert.match(backdrop, /-webkit-backdrop-filter:\s*blur\(4px\);/);
  assert.match(backdrop, /backdrop-filter:\s*blur\(4px\);/);

  const reducedMotion = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g) || [];
  const assistantReduced = reducedMotion.find((block) => block.includes('.assistant-form .btn'));
  assert.ok(assistantReduced, 'assistant reduced-motion block includes .assistant-form .btn');
  assert.ok(assistantReduced.includes('.assistant-toggle'));

  const bandLabel = ruleBody(css, '.lab-band-label');
  assert.ok(bandLabel, '.lab-band-label rule exists');
  assert.match(bandLabel, /color:\s*var\(--(ink-2|accent)\);/);

  const refresh = read('portfolio-refresh.css');
  assert.ok(!/\.stat-item\s*\{[^}]*transition:\s*none;/.test(refresh), 'stat-item must not suppress the fade-in reveal');
  const statItem = ruleBody(refresh, '.stat-item');
  assert.ok(statItem);
  assert.match(statItem, /transition:\s*opacity \.45s ease, translate \.45s ease;/);

  const detailBackdrop = ruleBody(refresh, '.detail-dialog::backdrop');
  assert.ok(detailBackdrop, '.detail-dialog::backdrop rule exists');
  assert.match(detailBackdrop, /-webkit-backdrop-filter:\s*blur\(4px\);/);
  assert.match(detailBackdrop, /backdrop-filter:\s*blur\(4px\);/);
});

test('A4 palette: groupHeaders emits each group header once for interleaved input', () => {
  assert.strictEqual(typeof palette.groupHeaders, 'function');
  assert.deepStrictEqual(
    palette.groupHeaders([
      { group: 'A' }, { group: 'B' }, { group: 'A' }, { group: 'C' }
    ]),
    [0, 1, 3]
  );
  assert.deepStrictEqual(
    palette.groupHeaders([
      { group: 'A' }, { group: 'A' }, { group: 'A' }
    ]),
    [0]
  );
  assert.deepStrictEqual(palette.groupHeaders([]), []);

  // Interleaved filter result: score 2 label matches (A, B) followed by score 1 keyword matches (A, C).
  const items = [
    { group: 'A', label: 's one', keywords: 'x' },
    { group: 'B', label: 's two', keywords: 'x' },
    { group: 'A', label: 'gamma', keywords: 's' },
    { group: 'C', label: 'delta', keywords: 's' }
  ];
  const filtered = palette.filterCommands('s', items);
  assert.deepStrictEqual(filtered.map((i) => i.label), ['s one', 's two', 'gamma', 'delta']);
  assert.deepStrictEqual(palette.groupHeaders(filtered), [0, 1, 3]);
});

test('A4 palette polish fixes', () => {
  const js = read('palette.js');

  const isLayerOpen = functionBody(js, 'isLayerOpen');
  assert.ok(isLayerOpen.includes("document.querySelector('.modal.show')"));

  const render = functionBody(js, 'render');
  assert.ok(render.includes("input.setAttribute('aria-expanded', visible.length ? 'true' : 'false');"));
  assert.ok(render.includes('groupHeaders(visible)'));

  assert.ok(js.includes("event.stopPropagation();"));
  assert.match(js, /key === 'Escape'\)\s*\{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*close\(\);/);

  const runItem = functionBody(js, 'runItem');
  assert.ok(runItem.includes('console.error(err)'));

  const fallback = functionBody(js, 'copyEmailFallback');
  assert.ok(fallback.includes("document.createElement('textarea')"));
  assert.ok(fallback.includes("document.execCommand('copy')"));
  assert.ok(fallback.includes('COPY_SUCCESS_MESSAGE'));
  assert.ok(fallback.includes('COPY_FAILED_MESSAGE'));

  const emailMatch = js.match(/var EMAIL = '([^']+)';/);
  assert.ok(emailMatch, 'EMAIL constant exists');
  assert.strictEqual(emailMatch[1], 'laxmikhilnani04@gmail.com');
  assert.ok(js.includes("var COPY_SUCCESS_MESSAGE = 'Email copied';"));
  assert.ok(js.includes("var COPY_FAILED_MESSAGE = 'Copy failed — email: ' + EMAIL;"));
  assert.ok(!js.includes("var COPY_FAILED_MESSAGE = 'Copy failed — email: laxmikhilnani04@gmail.com';"), 'failure toast is built from EMAIL');

  const html = read('index.html');
  assert.match(html, /id="paletteInput"[^>]*aria-label="Search commands"/);
  assert.match(html, /id="paletteInput"[^>]*aria-expanded="false"/);
});

test('A5 tour: guard keys, active guard, and layers above', () => {
  const js = read('tour.js');

  const onKeydown = functionBody(js, 'onKeydown');
  assert.ok(onKeydown.includes('event.metaKey'));
  assert.ok(onKeydown.includes('event.ctrlKey'));
  assert.ok(onKeydown.includes('event.altKey'));
  assert.ok(onKeydown.includes('event.repeat'));
  assert.match(onKeydown, /if \(event\.metaKey \|\| event\.ctrlKey \|\| event\.altKey \|\| event\.repeat\) return;/);
  assert.match(onKeydown, /else if \(key === 'Escape'\)\s*\{\s*if \(hasLayerAbove\(\)\) return;\s*event\.preventDefault\(\);\s*stop\(\);/);

  const hasLayerAbove = functionBody(js, 'hasLayerAbove');
  assert.ok(hasLayerAbove.includes("document.querySelector('.modal.show')"));
  assert.ok(hasLayerAbove.includes("document.querySelector('dialog[open]')"));
  assert.ok(hasLayerAbove.includes("document.getElementById('paletteDialog')"));
  assert.ok(hasLayerAbove.includes("document.getElementById('assistantPanel')"));
  assert.ok(hasLayerAbove.includes("assistant.classList.contains('open')"));
  assert.ok(hasLayerAbove.includes("assistant.getAttribute('aria-hidden') === 'false'"));

  assert.match(functionBody(js, 'next'), /^\s*if \(!active\) return false;/);
  assert.match(functionBody(js, 'prev'), /^\s*if \(!active\) return false;/);
});

test('A6 progress: source checks for deep links, status text, focus and popover close', () => {
  const js = read('progress.js');

  assert.ok(js.includes("' — explored'"));
  assert.ok(js.includes("' — not explored'"));
  const makeRow = functionBody(js, 'makeCheckRow');
  assert.ok(makeRow.includes(".className = 'sr-only'"));
  assert.ok(makeRow.includes("done ? ' — explored' : ' — not explored'"));

  const setPopover = functionBody(js, 'setPopoverOpen');
  assert.match(setPopover, /if \(open\)\s*\{[^}]*popover\.focus\(\);/);
  assert.match(setPopover, /else\s*\{[^}]*chip\.focus\(\);/);
  assert.ok(setPopover.includes("document.getElementById('progressChip')"));

  const onClick = functionBody(js, 'onDocumentClick');
  assert.ok(onClick.includes("closest('a[href]')"));
  assert.match(onClick, /if \(link\) setPopoverOpen\(false\);/);

  const init = functionBody(js, 'init');
  assert.ok(init.includes("location.hash.indexOf('#case/') === 0"));
  assert.ok(init.includes('root.PortfolioUI.parseCaseHash(location.hash)'));
  assert.ok(init.includes('if (deepLinkedCase) markCase(deepLinkedCase);'));
  assert.match(init, /render\(\);\s*maybeComplete\(\);/);

  const html = read('index.html');
  assert.match(html, /id="progressPopover"[^>]*tabindex="-1"/);
});

test('A6 progress: window API accessor and state behavior in Node', () => {
  const api = globalThis.PORTFOLIO_PROGRESS;
  assert.ok(api, 'PORTFOLIO_PROGRESS is registered');

  const descriptor = Object.getOwnPropertyDescriptor(api, 'state');
  assert.ok(descriptor, 'state descriptor exists');
  assert.strictEqual(typeof descriptor.get, 'function', 'state is an accessor getter');
  assert.strictEqual(descriptor.value, undefined, 'state is not a data property');

  api.reset();
  try {
    assert.strictEqual(api.isComplete(), false);
    assert.strictEqual(api.state.sections.length, 0);

    for (const id of progress.SECTIONS) api.markSection(id);
    for (const id of progress.LABS) api.markLab(id);

    assert.strictEqual(api.isComplete(), true, 'no-arg isComplete checks current state');
    assert.strictEqual(api.state.sections.length, 12);
    assert.strictEqual(api.state.labs.length, 4);
    assert.strictEqual(api.isComplete({}), false, 'explicit candidate still overrides state');
    assert.strictEqual(progress.isComplete(api.state), true);

    const copy = api.state;
    copy.sections.push('__probe__');
    assert.ok(!api.state.sections.includes('__probe__'), 'state getter returns a copy');
  } finally {
    api.reset();
  }
  assert.strictEqual(api.state.sections.length, 0);
  assert.strictEqual(api.isComplete(), false);
});

test('A7 assistant: focus ordering, Escape layers and input clearing', () => {
  const js = read('assistant.js');

  const onKeydown = functionBody(js, 'onDocumentKeydown');
  assert.ok(onKeydown.includes("document.querySelector('.modal.show')"));

  const close = functionBody(js, 'close');
  const revealIndex = close.indexOf("toggle.setAttribute('aria-expanded', 'false')");
  const focusIndex = close.indexOf('toggle.focus()');
  const hideAriaIndex = close.indexOf("panel.setAttribute('aria-hidden', 'true')");
  const removeOpenIndex = close.indexOf("panel.classList.remove('open')");
  assert.ok(revealIndex !== -1, 'close reveals toggle with aria-expanded=false');
  assert.ok(focusIndex !== -1, 'close focuses toggle');
  assert.ok(hideAriaIndex !== -1, 'close sets aria-hidden=true');
  assert.ok(removeOpenIndex !== -1, 'close removes .open');
  assert.ok(revealIndex < focusIndex, 'toggle is revealed before focus()');
  assert.ok(focusIndex < hideAriaIndex, 'focus moves before aria-hidden=true');
  assert.ok(focusIndex < removeOpenIndex, 'focus moves before .open is removed');

  const ask = functionBody(js, 'ask');
  assert.ok(!ask.includes("input.value = ''"), 'ask() does not clear the input');

  const clears = js.match(/input\.value\s*=\s*''/g) || [];
  assert.strictEqual(clears.length, 1, 'input is cleared once, in the submit handler');
  const init = functionBody(js, 'init');
  assert.match(init, /ask\(input\.value\);\s*input\.value = '';/);

  const css = read('interactive.css');
  const reduced = css.match(/@media \(prefers-reduced-motion: reduce\)\s*\{[\s\S]*?\n\}/g)
    .find((block) => block.includes('.assistant-toggle'));
  assert.ok(reduced.includes('.assistant-form .btn'));
  assert.ok(reduced.includes('.assistant-toggle'));
});

test('A8 contact form builds a mailto URL, shows the notice and resets', () => {
  const js = read('script.js');
  const start = js.indexOf("const contactForm = document.getElementById('contactForm');");
  const end = js.indexOf('// Email validation helper', start);
  assert.ok(start !== -1 && end > start, 'contact form handler block found');
  const handler = js.slice(start, end);

  assert.ok(handler.includes('mailto:laxmikhilnani04@gmail.com'));
  assert.ok(handler.includes('encodeURIComponent(subjectLine)'));
  assert.ok(handler.includes('encodeURIComponent(bodyText)'));
  assert.ok(
    handler.includes("const bodyText = 'Name: ' + String(name) + '\\nEmail: ' + String(email) + '\\n\\n' + String(message);"),
    'mailto body includes Name, Email and the message'
  );
  assert.match(handler, /window\.location\.href\s*=\s*mailtoHref;/);
  assert.ok(handler.includes("showNotification('Opening your email app to send the message…', 'success')"));
  assert.ok(handler.includes('this.reset();'));

  // Existing validation stays intact.
  assert.ok(handler.includes("showNotification('Please fill in all fields', 'error')"));
  assert.ok(handler.includes("showNotification('Please enter a valid email address', 'error')"));
});

test('A9 .dockerignore excludes dev docs, tests and SDD workspace', () => {
  const ignore = read('.dockerignore').split(/\r?\n/).map((line) => line.trim());
  for (const entry of ['docs/', 'tests/', '.superpowers/']) {
    assert.ok(ignore.includes(entry), `.dockerignore missing ${entry}`);
  }
});

test('case-study blocks do not inherit page-section padding or borders', () => {
  const refresh = read('portfolio-refresh.css');
  assert.ok(!/(^|\n)\s*section:not\(\.hero\)\s*\{/.test(refresh), 'no bare section:not(.hero) page-section rule');
  assert.match(refresh, /main > section:not\(\.hero\)\s*\{\s*padding:\s*112px 0;/);
  assert.match(refresh, /@media \(max-width: 768px\)\s*\{[\s\S]*?main > section:not\(\.hero\)\s*\{\s*padding:\s*72px 0;/);

  const css = read('interactive.css');
  const blockRule = ruleBody(css, '.detail-dialog .case-block');
  assert.ok(blockRule, '.detail-dialog .case-block rule exists');
  assert.match(blockRule, /padding:\s*0;/);
  assert.match(blockRule, /border-bottom:\s*0;/);

  const js = read('case-studies.js');
  assert.strictEqual((js.match(/makeEl\('section', 'case-block'\)/g) || []).length, 5, 'all 5 section block types still render .case-block');
  assert.ok(js.includes("makeEl('figure', 'case-figure')"));
});

test('script.js theme storage is guarded with safeGet/safeSet', () => {
  const js = read('script.js');
  const safeGet = functionBody(js, 'safeGet');
  assert.match(safeGet, /try\s*\{[\s\S]*localStorage\.getItem\(key\)[\s\S]*\}\s*catch\s*\(/);
  const safeSet = functionBody(js, 'safeSet');
  assert.match(safeSet, /try\s*\{[\s\S]*localStorage\.setItem\(key, value\)[\s\S]*\}\s*catch\s*\(/);
  assert.ok(js.includes("safeGet('theme')"));
  assert.ok(js.includes("safeSet('theme', newTheme)"));
  assert.ok(!js.includes("localStorage.getItem('theme')"), 'no bare theme read');
  assert.ok(!js.includes("localStorage.setItem('theme'"), 'no bare theme write');
});

test('navbar résumé link and no-FOUC head theme script', () => {
  const html = read('index.html');
  const head = html.slice(html.indexOf('<head>'), html.indexOf('</head>'));
  assert.ok(head.includes("localStorage.getItem('theme')"));
  assert.ok(head.includes('prefers-color-scheme: dark'));
  assert.match(head, /try\s*\{[\s\S]*setAttribute\('data-theme', 'dark'\)[\s\S]*\}\s*catch/);
  const styleIdx = head.lastIndexOf('interactive.css');
  const themeIdxInHead = head.indexOf("localStorage.getItem('theme')");
  assert.ok(styleIdx !== -1 && themeIdxInHead > styleIdx, 'theme script runs after the stylesheet links');

  assert.match(html, /<a id="navResume" class="nav-resume-link" href="Laxmi_Khilnani_Resume\.pdf" download>Résumé ↓<\/a>/);
  const themeToggleIdx = html.indexOf('id="themeToggle"');
  const resumeIdx = html.indexOf('id="navResume"');
  assert.ok(themeToggleIdx !== -1 && resumeIdx > themeToggleIdx, '#navResume follows #themeToggle in .nav-tools');

  const css = read('interactive.css');
  assert.match(css, /@media \(max-width: 900px\)\s*\{\s*#navResume\s*\{\s*display:\s*none;\s*\}\s*\}/);
  const linkRule = ruleBody(css, '.nav-resume-link');
  assert.ok(linkRule, '.nav-resume-link rule exists');
  assert.match(linkRule, /font-family:\s*var\(--font-mono\);/);
  assert.match(linkRule, /background:\s*var\(--surface\);/);
});

test('achievements section includes AWS, IBM and the patent', () => {
  const html = read('sections/achievements.html');
  assert.ok(html.includes('Earned 15+ professional certifications including AWS Certified AI Practitioner, IBM Data Science Professional, ServiceNow (CSA + CAD), Stanford ML, Meta, Red Hat, and Oracle.'));
  assert.ok(html.includes('<h3>Research Publications &amp; Patent</h3>'));
  assert.ok(html.includes('Published 3 papers at IEEE conferences on AI in Finance, Blockchain E-Voting, and Energy-Efficient Dew Computing, plus a published patent on AI-based website security vulnerability detection.'));
});

test('script.js has no stale DeepFace tech references', () => {
  const js = read('script.js');
  assert.ok(!js.includes('DeepFace'));
  assert.ok(!js.includes('"DeepFace"'));
  const matches = js.match(/"MTCNN", "FaceNet"/g) || [];
  assert.strictEqual(matches.length, 2, 'both OpenCV and Computer Vision proofs list MTCNN and FaceNet');
});

test('palette closes an open case before Go to and Ask Laxmi', () => {
  const js = read('palette.js');
  const closeOpen = functionBody(js, 'closeOpenCase');
  assert.ok(closeOpen.includes("var api = root.PortfolioUI;"));
  assert.ok(closeOpen.includes("if (api && typeof api.closeCase === 'function') api.closeCase();"));

  const build = functionBody(js, 'buildCommands');
  const sectionStart = build.indexOf("id: 'section:' + section.id");
  const caseStart = build.indexOf("id: 'case:' + id");
  assert.ok(sectionStart !== -1 && caseStart > sectionStart);
  const sectionBlock = build.slice(sectionStart, caseStart);
  const sectionClose = sectionBlock.indexOf('closeOpenCase();');
  const sectionGo = sectionBlock.indexOf('api.goTo(section.id)');
  assert.ok(sectionClose !== -1 && sectionGo !== -1 && sectionClose < sectionGo, 'closeOpenCase() runs before goTo');

  const assistantStart = build.indexOf("id: 'action:assistant'");
  const resumeStart = build.indexOf("id: 'action:resume'");
  assert.ok(assistantStart !== -1 && resumeStart > assistantStart);
  const assistantBlock = build.slice(assistantStart, resumeStart);
  const assistantClose = assistantBlock.indexOf('closeOpenCase();');
  const assistantOpen = assistantBlock.indexOf('root.PORTFOLIO_ASSISTANT.open()');
  assert.ok(assistantClose !== -1 && assistantOpen !== -1 && assistantClose < assistantOpen, 'closeOpenCase() runs before assistant open');
});

test('case-studies close handler ignores a reopened dialog', () => {
  const js = read('case-studies.js');
  assert.match(js, /dialog\.addEventListener\('close', function \(\) \{\s*if \(dialog\.open\) return;/);
});

test('reduced motion stops legacy animations and detached lab timers', () => {
  const js = read('script.js');
  assert.match(js, /window\.matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches/);

  const cyclerStart = js.indexOf("const roleCycler = document.getElementById('roleCycler');");
  const cyclerEnd = js.indexOf('// Counter animation for stats', cyclerStart);
  assert.ok(cyclerStart !== -1 && cyclerEnd > cyclerStart);
  const cycler = js.slice(cyclerStart, cyclerEnd);
  assert.match(cycler, /if \(prefersReducedMotion\)\s*\{[\s\S]*?roleCycler\.textContent = roles\[0\];/);
  assert.match(cycler, /\} else \{[\s\S]*setTimeout\(typeRole, 1000\);/);

  const counters = functionBody(js, 'startCounters');
  assert.match(counters, /if \(prefersReducedMotion\)\s*\{[\s\S]*?stat\.textContent = \(decimals > 0 \? target\.toFixed\(decimals\) : target\) \+ suffix;[\s\S]*?return;/);
  assert.ok(counters.includes("stat.textContent = '0';"));

  const labs = read('labs.js');
  const ragTimer = labs.match(/var timer = setTimeout\(function \(\) \{([\s\S]*?)\}, 500\);/);
  assert.ok(ragTimer, 'RAG step timer found');
  assert.match(ragTimer[1], /if \(!rootEl\.isConnected\) return;/);
  const alprTimer = labs.match(/scanTimer = setTimeout\(function \(\) \{([\s\S]*?)\}, 750\);/);
  assert.ok(alprTimer, 'ALPR scan timer found');
  assert.match(alprTimer[1], /if \(!rootEl\.isConnected\)/);
});

test('tests/polish.test.js no longer requires ../tour.js', () => {
  assert.ok(!/require\(['"]\.\.\/tour\.js['"]\)/.test(read('tests/polish.test.js')));
});
