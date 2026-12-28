// Exploration progress.
// Exposes window.PORTFOLIO_PROGRESS = { state, reset, markSection, markCase, markLab, isComplete, SECTIONS, LABS }
// and module.exports = { SECTIONS, LABS, STORAGE_KEY, normalizeState, countSections, isComplete } in Node.
(function (root) {
  'use strict';

  var STORAGE_KEY = 'lk-explore-v1';
  var SECTIONS = [
    'home', 'about', 'skills', 'experience', 'projects', 'research',
    'education', 'achievements', 'leadership', 'certificates', 'volunteering', 'contact'
  ];
  var LABS = ['rag', 'ledger', 'forecast', 'alpr'];
  var DWELL_MS = 1000;

  var SECTION_LABELS = {
    home: 'Home',
    about: 'About',
    skills: 'Skills',
    experience: 'Experience',
    projects: 'Projects',
    research: 'Research',
    education: 'Education',
    achievements: 'Achievements',
    leadership: 'Leadership',
    certificates: 'Certificates',
    volunteering: 'Volunteering',
    contact: 'Contact'
  };

  function uniqueStrings(list, allowed) {
    if (!Array.isArray(list)) return [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      if (typeof item !== 'string') continue;
      if (allowed && allowed.indexOf(item) === -1) continue;
      if (out.indexOf(item) === -1) out.push(item);
    }
    return out;
  }

  function normalizeState(raw) {
    var value = raw;
    if (typeof raw === 'string') {
      try {
        value = JSON.parse(raw);
      } catch (err) {
        value = null;
      }
    }
    if (!value || typeof value !== 'object' || Array.isArray(value)) value = {};
    return {
      sections: uniqueStrings(value.sections, SECTIONS),
      cases: uniqueStrings(value.cases, null),
      labs: uniqueStrings(value.labs, LABS),
      tourDone: value.tourDone === true,
      completed: value.completed === true
    };
  }

  function countSections(candidate) {
    return normalizeState(candidate).sections.length;
  }

  function isComplete(candidate) {
    var normalized = normalizeState(candidate);
    return normalized.sections.length === SECTIONS.length &&
      normalized.labs.length === LABS.length;
  }

  // Storage access is wrapped in try/catch: private modes and disabled storage must not throw.
  // In plain Node the global localStorage getter emits an ExperimentalWarning, so only touch
  // storage when we are in a DOM environment or the host explicitly installed a stub.
  function getStorage() {
    try {
      if (typeof document === 'undefined') {
        var descriptor = Object.getOwnPropertyDescriptor(root, 'localStorage');
        if (root === globalThis || !descriptor || !('value' in descriptor)) return null;
      }
      return root.localStorage || null;
    } catch (err) {
      return null;
    }
  }

  function loadState() {
    var storage = getStorage();
    var raw = null;
    if (storage) {
      try {
        raw = storage.getItem(STORAGE_KEY);
      } catch (err) {
        raw = null;
      }
    }
    return normalizeState(raw);
  }

  function saveState() {
    var storage = getStorage();
    if (!storage) return;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore quota/security errors — progress still works for this session.
    }
  }

  function getState() {
    return {
      sections: state.sections.slice(),
      cases: state.cases.slice(),
      labs: state.labs.slice(),
      tourDone: state.tourDone,
      completed: state.completed
    };
  }

  var state = loadState();
  var observer = null;
  var markTimers = {};

  function clearMarkTimers() {
    var ids = Object.keys(markTimers);
    for (var i = 0; i < ids.length; i++) {
      clearTimeout(markTimers[ids[i]]);
      delete markTimers[ids[i]];
    }
  }

  function unobserveSection(id) {
    if (markTimers[id]) {
      clearTimeout(markTimers[id]);
      delete markTimers[id];
    }
    if (!observer || typeof document === 'undefined') return;
    var el = document.getElementById(id);
    if (el && typeof observer.unobserve === 'function') {
      try {
        observer.unobserve(el);
      } catch (err) {
        // Ignore observer errors.
      }
    }
  }

  function toast(message) {
    var ui = root.PortfolioUI;
    if (ui && typeof ui.toast === 'function') ui.toast(message);
  }

  function maybeComplete() {
    if (isComplete(state) && !state.completed) {
      state.completed = true;
      saveState();
      toast("You've explored the whole portfolio — thank you!");
    }
  }

  function makeCheckRow(done, labelText, className) {
    var item = document.createElement('li');
    item.className = 'progress-check ' + className + (done ? ' is-done' : '');
    var mark = document.createElement('span');
    mark.className = 'progress-mark';
    mark.setAttribute('aria-hidden', 'true');
    mark.textContent = done ? '✓' : '○';
    var label = document.createElement('span');
    label.className = 'progress-label';
    label.textContent = labelText;
    var status = document.createElement('span');
    status.className = 'sr-only';
    status.textContent = done ? ' — explored' : ' — not explored';
    label.appendChild(status);
    item.appendChild(mark);
    item.appendChild(label);
    return item;
  }

  function renderPopover() {
    if (typeof document === 'undefined') return;
    var body = document.getElementById('progressBody');
    if (!body) return;

    while (body.firstChild) body.removeChild(body.firstChild);

    var sectionsList = document.createElement('ul');
    sectionsList.className = 'progress-list progress-sections';
    for (var i = 0; i < SECTIONS.length; i++) {
      var sectionId = SECTIONS[i];
      var label = SECTION_LABELS[sectionId] || sectionId;
      sectionsList.appendChild(
        makeCheckRow(state.sections.indexOf(sectionId) !== -1, label, 'progress-check--section')
      );
    }
    body.appendChild(sectionsList);

    var casesLine = document.createElement('p');
    casesLine.className = 'progress-summary';
    casesLine.textContent = 'Case studies opened: ' + state.cases.length;
    body.appendChild(casesLine);

    var labsLine = document.createElement('p');
    labsLine.className = 'progress-summary';
    labsLine.textContent = 'Labs tried: ' + state.labs.length + '/' + LABS.length;
    body.appendChild(labsLine);

    var labsList = document.createElement('ul');
    labsList.className = 'progress-list progress-labs';
    for (var j = 0; j < LABS.length; j++) {
      var labId = LABS[j];
      labsList.appendChild(
        makeCheckRow(state.labs.indexOf(labId) !== -1, labId, 'progress-check--lab')
      );
    }
    body.appendChild(labsList);

    if (isComplete(state)) {
      var completeBlock = document.createElement('div');
      completeBlock.className = 'progress-complete';

      var completeHeading = document.createElement('strong');
      completeHeading.textContent = "You've seen it all";
      completeBlock.appendChild(completeHeading);

      var links = document.createElement('div');
      links.className = 'progress-complete-links';

      var resumeLink = document.createElement('a');
      resumeLink.className = 'progress-complete-link';
      resumeLink.href = 'Laxmi_Khilnani_Resume.pdf';
      resumeLink.setAttribute('download', '');
      resumeLink.textContent = 'Download résumé';
      links.appendChild(resumeLink);

      var contactLink = document.createElement('a');
      contactLink.className = 'progress-complete-link';
      contactLink.href = '#contact';
      contactLink.textContent = 'Get in touch';
      links.appendChild(contactLink);

      completeBlock.appendChild(links);
      body.appendChild(completeBlock);
    }
  }

  function render() {
    if (typeof document === 'undefined') return;
    var chip = document.getElementById('progressChip');
    if (chip) chip.textContent = 'Explored ' + countSections(state) + '/' + SECTIONS.length;
    renderPopover();
  }

  function markSection(id) {
    if (typeof id !== 'string' || SECTIONS.indexOf(id) === -1) return getState();
    unobserveSection(id);
    if (state.sections.indexOf(id) === -1) state.sections.push(id);
    saveState();
    maybeComplete();
    render();
    return getState();
  }

  function markCase(id) {
    if (typeof id !== 'string' || !id) return getState();
    if (state.cases.indexOf(id) === -1) state.cases.push(id);
    saveState();
    maybeComplete();
    render();
    return getState();
  }

  function markLab(id) {
    if (typeof id !== 'string' || LABS.indexOf(id) === -1) return getState();
    if (state.labs.indexOf(id) === -1) state.labs.push(id);
    saveState();
    maybeComplete();
    render();
    return getState();
  }

  function reset() {
    state = normalizeState(null);
    var storage = getStorage();
    if (storage) {
      try {
        storage.removeItem(STORAGE_KEY);
      } catch (err) {
        // Ignore storage errors.
      }
    }
    if (typeof document !== 'undefined') {
      observeSections();
      render();
    }
    return getState();
  }

  function onIntersect(entries) {
    if (!entries) return;
    for (var i = 0; i < entries.length; i++) {
      var entry = entries[i];
      var el = entry && entry.target;
      var id = el && el.id;
      if (!id || SECTIONS.indexOf(id) === -1) continue;
      if (entry.isIntersecting) {
        if (!markTimers[id]) {
          (function (sectionId) {
            markTimers[sectionId] = setTimeout(function () {
              delete markTimers[sectionId];
              markSection(sectionId);
            }, DWELL_MS);
          })(id);
        }
      } else if (markTimers[id]) {
        clearTimeout(markTimers[id]);
        delete markTimers[id];
      }
    }
  }

  function observeSections() {
    if (typeof document === 'undefined') return;
    clearMarkTimers();
    if (observer && typeof observer.disconnect === 'function') {
      try {
        observer.disconnect();
      } catch (err) {
        // Ignore observer errors.
      }
    }
    observer = null;
    if (typeof root.IntersectionObserver !== 'function') return;

    var nodes = document.querySelectorAll('section[id]');
    if (!nodes || !nodes.length) return;
    observer = new root.IntersectionObserver(onIntersect, { threshold: 0.5 });
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.id && SECTIONS.indexOf(node.id) !== -1) observer.observe(node);
    }
  }

  function setPopoverOpen(open) {
    if (typeof document === 'undefined') return;
    var popover = document.getElementById('progressPopover');
    var chip = document.getElementById('progressChip');
    if (!popover) return;
    popover.hidden = !open;
    if (chip) chip.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      if (typeof popover.focus === 'function') popover.focus();
    } else {
      var active = document.activeElement;
      var focusInside = !active || active === document.body || active === popover ||
        (popover.contains && popover.contains(active));
      if (chip && focusInside && typeof chip.focus === 'function') chip.focus();
    }
  }

  function togglePopover() {
    if (typeof document === 'undefined') return;
    var popover = document.getElementById('progressPopover');
    if (!popover) return;
    var open = popover.hidden;
    setPopoverOpen(open);
    if (open) render();
  }

  function onDocumentClick(event) {
    if (typeof document === 'undefined') return;
    var popover = document.getElementById('progressPopover');
    if (!popover || popover.hidden) return;
    var chip = document.getElementById('progressChip');
    var target = event && event.target;
    if (target && popover.contains && popover.contains(target)) {
      var link = typeof target.closest === 'function' ? target.closest('a[href]') : null;
      if (link) setPopoverOpen(false);
      return;
    }
    if (target && chip && chip.contains && chip.contains(target)) return;
    setPopoverOpen(false);
  }

  function onDocumentKeydown(event) {
    if (!event || event.key !== 'Escape') return;
    if (typeof document === 'undefined') return;
    var popover = document.getElementById('progressPopover');
    if (!popover || popover.hidden) return;
    if (typeof document.querySelector === 'function' && document.querySelector('dialog[open]')) return;
    var target = event.target;
    var tag = target && target.tagName ? String(target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (target && target.isContentEditable) return;
    setPopoverOpen(false);
  }

  function init() {
    if (init.done) return;
    init.done = true;
    if (typeof document === 'undefined') return;

    var chip = document.getElementById('progressChip');
    if (chip) chip.addEventListener('click', togglePopover);

    var resetBtn = document.getElementById('progressReset');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        reset();
      });
    }

    document.addEventListener('portfolio:case-open', function (event) {
      if (event && event.detail) markCase(event.detail.id);
    });

    document.addEventListener('portfolio:lab-run', function (event) {
      if (event && event.detail) markLab(event.detail.lab);
    });

    document.addEventListener('portfolio:tour-complete', function () {
      state.tourDone = true;
      saveState();
      render();
    });

    document.addEventListener('click', onDocumentClick);
    document.addEventListener('keydown', onDocumentKeydown);

    // A deep link can open a case before progress initialises; count it.
    if (location.hash && location.hash.indexOf('#case/') === 0 &&
        root.PortfolioUI && typeof root.PortfolioUI.parseCaseHash === 'function') {
      var deepLinkedCase = root.PortfolioUI.parseCaseHash(location.hash);
      if (deepLinkedCase) markCase(deepLinkedCase);
    }

    observeSections();
    render();
    maybeComplete();
  }

  function apiIsComplete(candidate) {
    if (candidate === undefined) return isComplete(state);
    return isComplete(candidate);
  }

  var API = {
    reset: reset,
    markSection: markSection,
    markCase: markCase,
    markLab: markLab,
    isComplete: apiIsComplete,
    SECTIONS: SECTIONS,
    LABS: LABS
  };

  Object.defineProperty(API, 'state', { get: getState, enumerable: true });

  root.PORTFOLIO_PROGRESS = API;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      SECTIONS: SECTIONS,
      LABS: LABS,
      STORAGE_KEY: STORAGE_KEY,
      normalizeState: normalizeState,
      countSections: countSections,
      isComplete: isComplete
    };
  }

  if (typeof window !== 'undefined' && typeof root.onSectionsLoaded === 'function') {
    root.onSectionsLoaded(init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
