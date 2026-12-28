// Guided tour.
// Exposes window.PORTFOLIO_TOUR = { start, stop, next, prev, steps, isActive }
// and module.exports = { STEPS, nextIndex, prevIndex, STEP_COUNT } in Node.
(function (root) {
  'use strict';

  var STEPS = [
    { section: 'home', title: 'Meet Laxmi' },
    { section: 'about', title: 'AI Engineer · Data Analyst · Researcher' },
    { section: 'experience', case: 'experience:nhit', title: 'Current role: NHIT' },
    { section: 'projects', case: 'project:missing-person', title: 'Real-time computer vision' },
    { section: 'projects', case: 'project:compliance-checker', title: 'RAG compliance checker + lab' },
    { section: 'projects', case: 'project:blockchain-verification', title: 'Tamper-proof events + lab' },
    { section: 'research', title: 'Research & patent' },
    { section: 'certificates', title: 'Certificates & proofs' },
    { section: 'contact', title: 'Get in touch · résumé' }
  ];

  function nextIndex(i) {
    return Math.min(STEPS.length - 1, i + 1);
  }

  function prevIndex(i) {
    return Math.max(0, i - 1);
  }

  var index = 0;
  var active = false;

  function callUI(name, arg) {
    var api = root.PortfolioUI;
    if (api && typeof api[name] === 'function') return api[name](arg);
    return false;
  }

  function isActive() {
    return active;
  }

  // A modal <dialog> sits in the browser's top layer, above any fixed bar.
  // While a case-study dialog is open, host the bar inside it so it stays
  // visible and clickable; move it back to <body> when the dialog closes.
  function placeBarInDialog() {
    var bar = document.getElementById('tourBar');
    var dialog = document.getElementById('detailDialog');
    if (!bar || !dialog || !dialog.open) return false;
    if (typeof dialog.appendChild !== 'function') return false;
    if (bar.parentNode !== dialog) dialog.appendChild(bar);
    if (bar.classList) bar.classList.add('tour-bar--in-dialog');
    return true;
  }

  function placeBarInBody() {
    var bar = document.getElementById('tourBar');
    if (!bar) return;
    if (bar.classList) bar.classList.remove('tour-bar--in-dialog');
    if (document.body && typeof document.body.appendChild === 'function' && bar.parentNode !== document.body) {
      document.body.appendChild(bar);
    }
  }

  function showBar() {
    var bar = document.getElementById('tourBar');
    if (bar) bar.hidden = false;
  }

  function hideBar() {
    var bar = document.getElementById('tourBar');
    if (bar) bar.hidden = true;
  }

  function showStep(i) {
    if (typeof document === 'undefined') return;
    var step = STEPS[i];
    if (!step) return;
    index = i;

    var label = document.getElementById('tourLabel');
    var prevBtn = document.getElementById('tourPrev');
    var nextBtn = document.getElementById('tourNext');

    if (label) {
      label.textContent = 'Tour ' + (i + 1) + ' of ' + STEPS.length + ' · ' + step.title;
    }

    callUI('goTo', step.section);
    if (step.case) {
      callUI('openCase', step.case);
      if (!placeBarInDialog()) placeBarInBody();
    } else {
      callUI('closeCase');
      placeBarInBody();
    }

    if (prevBtn) prevBtn.disabled = i === 0;
    if (nextBtn) nextBtn.textContent = i === STEPS.length - 1 ? 'Finish ✓' : 'Next →';
  }

  function start() {
    if (typeof document === 'undefined') return false;
    active = true;
    if (document.body) document.body.classList.add('tour-active');
    showBar();
    showStep(0);
    return true;
  }

  function stop() {
    if (typeof document === 'undefined') return false;
    active = false;
    hideBar();
    placeBarInBody();
    if (document.body) document.body.classList.remove('tour-active');
    callUI('closeCase');
    return true;
  }

  function next() {
    if (!active) return false;
    if (typeof document === 'undefined') return false;
    if (index >= STEPS.length - 1) {
      document.dispatchEvent(new root.CustomEvent('portfolio:tour-complete'));
      callUI('toast', 'Tour complete — thanks for exploring!');
      stop();
      return true;
    }
    showStep(nextIndex(index));
    return true;
  }

  function prev() {
    if (!active) return false;
    if (typeof document === 'undefined') return false;
    showStep(prevIndex(index));
    return true;
  }

  function isEditableTarget(target) {
    if (!target || target === document || target === root) return false;
    var tag = target.tagName ? target.tagName.toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    if (typeof target.getAttribute === 'function' &&
        target.getAttribute('contenteditable') === 'true') return true;
    return false;
  }

  function hasLayerAbove() {
    if (typeof document === 'undefined') return false;
    if (document.querySelector('.modal.show')) return true;
    if (document.querySelector('dialog[open]')) return true;
    var palette = document.getElementById('paletteDialog');
    if (palette && palette.open) return true;
    var assistant = document.getElementById('assistantPanel');
    if (assistant && (assistant.classList.contains('open') ||
        assistant.getAttribute('aria-hidden') === 'false')) return true;
    return false;
  }

  function onKeydown(event) {
    if (!active || !event || !event.key) return;
    if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return;
    if (isEditableTarget(event.target)) return;
    var key = String(event.key);
    if (key === 'ArrowRight') {
      event.preventDefault();
      next();
    } else if (key === 'ArrowLeft') {
      event.preventDefault();
      prev();
    } else if (key === 'Escape') {
      if (hasLayerAbove()) return;
      event.preventDefault();
      stop();
    }
  }

  function init() {
    if (init.done) return;
    init.done = true;

    if (typeof document === 'undefined') return;

    var startLink = document.getElementById('startTourLink');
    if (startLink) {
      startLink.addEventListener('click', function (event) {
        event.preventDefault();
        start();
      });
    }
    var prevBtn = document.getElementById('tourPrev');
    if (prevBtn) prevBtn.addEventListener('click', function () { prev(); });
    var nextBtn = document.getElementById('tourNext');
    if (nextBtn) nextBtn.addEventListener('click', function () { next(); });
    var exitBtn = document.getElementById('tourExit');
    if (exitBtn) exitBtn.addEventListener('click', function () { stop(); });

    var dialog = document.getElementById('detailDialog');
    if (dialog) {
      dialog.addEventListener('close', function () {
        if (active) placeBarInBody();
      });
    }
    document.addEventListener('portfolio:case-open', function () {
      if (active) placeBarInDialog();
    });

    document.addEventListener('keydown', onKeydown);
  }

  var API = {
    start: start,
    stop: stop,
    next: next,
    prev: prev,
    steps: STEPS,
    isActive: isActive
  };

  root.PORTFOLIO_TOUR = API;
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      STEPS: STEPS,
      nextIndex: nextIndex,
      prevIndex: prevIndex,
      STEP_COUNT: STEPS.length
    };
  }

  if (typeof window !== 'undefined' && typeof root.onSectionsLoaded === 'function') {
    root.onSectionsLoaded(init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
