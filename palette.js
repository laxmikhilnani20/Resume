// Command palette.
// Exposes window.PORTFOLIO_PALETTE = { open, close, toggle, filterCommands }
// and module.exports = { filterCommands } in Node.
(function (root) {
  'use strict';

  var SECTIONS = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'research', label: 'Research' },
    { id: 'education', label: 'Education' },
    { id: 'achievements', label: 'Achievements' },
    { id: 'leadership', label: 'Leadership' },
    { id: 'certificates', label: 'Certificates' },
    { id: 'volunteering', label: 'Volunteering' },
    { id: 'contact', label: 'Contact' }
  ];

  var LABS = [
    {
      id: 'rag',
      label: 'RAG lab',
      keywords: 'rag lab retrieval augmented generation compliance checker interactive',
      caseId: 'project:compliance-checker'
    },
    {
      id: 'ledger',
      label: 'Ledger lab',
      keywords: 'ledger lab blockchain verification hash tamper proof interactive',
      caseId: 'project:blockchain-verification'
    },
    {
      id: 'forecast',
      label: 'Forecast lab',
      keywords: 'forecast lab macro economic predictive engine streamlit interactive',
      caseId: 'project:macro-forecast'
    },
    {
      id: 'alpr',
      label: 'ALPR lab',
      keywords: 'alpr lab license plate detection ocr yolo tesseract interactive',
      caseId: 'project:license-plate'
    }
  ];

  var EMAIL = 'laxmikhilnani04@gmail.com';
  var COPY_SUCCESS_MESSAGE = 'Email copied';
  var COPY_FAILED_MESSAGE = 'Copy failed — email: ' + EMAIL;

  var EXTERNAL_LINKS = [
    {
      id: 'github',
      label: 'Open GitHub',
      keywords: 'github git code repository external link',
      url: 'https://github.com/laxmikhilnani20'
    },
    {
      id: 'linkedin',
      label: 'Open LinkedIn',
      keywords: 'linkedin profile professional network external link',
      url: 'https://www.linkedin.com/in/laxmi-khilnani20'
    },
    {
      id: 'scholar',
      label: 'Open Google Scholar',
      keywords: 'google scholar research papers citations publications external link',
      url: 'https://scholar.google.com/citations?user=XkvpwXAAAAAJ&hl=en'
    }
  ];

  var opener = null;
  var items = [];
  var visible = [];
  var activeIndex = -1;

  function filterCommands(query, items) {
    var list = Array.isArray(items) ? items : [];
    var q = query == null ? '' : String(query).trim().toLowerCase();
    if (!q) return list.slice();

    var matches = [];
    list.forEach(function (item, index) {
      if (!item) return;
      var label = String(item.label || '').toLowerCase();
      var keywords = String(item.keywords || '').toLowerCase();
      var score = 0;
      if (label.indexOf(q) !== -1) score = 2;
      else if (keywords.indexOf(q) !== -1) score = 1;
      if (!score) return;
      matches.push({ item: item, score: score, index: index });
    });

    matches.sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });

    return matches.map(function (match) { return match.item; });
  }

  function toast(message) {
    var ui = root.PortfolioUI;
    if (ui && typeof ui.toast === 'function') ui.toast(message);
  }

  function downloadResume() {
    if (typeof document === 'undefined') return;
    var anchor = document.createElement('a');
    anchor.href = 'Laxmi_Khilnani_Resume.pdf';
    anchor.setAttribute('download', '');
    document.body.appendChild(anchor);
    anchor.click();
    if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
  }

  function openExternal(url) {
    if (typeof document === 'undefined') return;
    var anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    if (anchor.parentNode) anchor.parentNode.removeChild(anchor);
  }

  function copyEmailFallback() {
    if (typeof document === 'undefined') return false;
    var area = null;
    try {
      area = document.createElement('textarea');
      area.value = EMAIL;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.top = '-1000px';
      area.style.left = '-1000px';
      area.style.opacity = '0';
      document.body.appendChild(area);
      area.focus();
      area.select();
      if (typeof area.setSelectionRange === 'function') area.setSelectionRange(0, EMAIL.length);
      var copied = false;
      try {
        copied = !!document.execCommand('copy');
      } catch (err) {
        copied = false;
      }
      if (area.parentNode) area.parentNode.removeChild(area);
      toast(copied ? COPY_SUCCESS_MESSAGE : COPY_FAILED_MESSAGE);
      return copied;
    } catch (err) {
      if (area && area.parentNode) area.parentNode.removeChild(area);
      toast(COPY_FAILED_MESSAGE);
      return false;
    }
  }

  function copyEmail() {
    try {
      var clipboard = root.navigator && root.navigator.clipboard;
      if (clipboard && typeof clipboard.writeText === 'function') {
        var result = clipboard.writeText(EMAIL);
        if (result && typeof result.then === 'function') {
          result.then(function () { toast(COPY_SUCCESS_MESSAGE); }, function () { copyEmailFallback(); });
        } else {
          toast(COPY_SUCCESS_MESSAGE);
        }
        return;
      }
    } catch (err) {
      /* clipboard unavailable */
    }
    copyEmailFallback();
  }

  function closeOpenCase() {
    var api = root.PortfolioUI;
    if (api && typeof api.closeCase === 'function') api.closeCase();
  }

  function buildCommands() {
    var commands = [];
    var ui = root.PortfolioUI;

    SECTIONS.forEach(function (section) {
      commands.push({
        id: 'section:' + section.id,
        group: 'Go to',
        label: section.label,
        keywords: 'go to section ' + section.id + ' ' + section.label,
        action: function () {
          closeOpenCase();
          var api = root.PortfolioUI;
          if (api && typeof api.goTo === 'function') api.goTo(section.id);
        }
      });
    });

    var cases = root.PORTFOLIO_CASES || {};
    var caseIds = [];
    if (ui && typeof ui.getCaseIds === 'function') {
      caseIds = ui.getCaseIds() || [];
    } else {
      caseIds = Object.keys(cases);
    }
    caseIds.forEach(function (id) {
      var c = cases[id];
      if (!c) return;
      var stack = Array.isArray(c.stack) ? c.stack.join(' ') : '';
      commands.push({
        id: 'case:' + id,
        group: 'Case studies',
        label: c.title || id,
        keywords: id + ' ' + (c.kind || '') + ' ' + stack,
        action: function () {
          var api = root.PortfolioUI;
          if (api && typeof api.openCase === 'function') api.openCase(id);
        }
      });
    });

    LABS.forEach(function (lab) {
      commands.push({
        id: 'lab:' + lab.id,
        group: 'Try',
        label: lab.label,
        keywords: lab.keywords,
        action: function () {
          var api = root.PortfolioUI;
          if (api && typeof api.openCase === 'function') api.openCase(lab.caseId);
        }
      });
    });

    commands.push({
      id: 'action:tour',
      group: 'Actions',
      label: 'Start the tour',
      keywords: 'start tour guide walkthrough',
      action: function () {
        if (root.PORTFOLIO_TOUR && typeof root.PORTFOLIO_TOUR.start === 'function') {
          root.PORTFOLIO_TOUR.start();
        }
      }
    });

    commands.push({
      id: 'action:assistant',
      group: 'Actions',
      label: 'Ask Laxmi',
      keywords: 'ask laxmi assistant chat question help',
      action: function () {
        closeOpenCase();
        if (root.PORTFOLIO_ASSISTANT && typeof root.PORTFOLIO_ASSISTANT.open === 'function') {
          root.PORTFOLIO_ASSISTANT.open();
        }
      }
    });

    commands.push({
      id: 'action:resume',
      group: 'Actions',
      label: 'Download résumé',
      keywords: 'download résumé resume cv pdf',
      action: downloadResume
    });

    commands.push({
      id: 'action:theme',
      group: 'Actions',
      label: 'Toggle theme',
      keywords: 'toggle theme dark light mode',
      action: function () {
        if (typeof document === 'undefined') return;
        var button = document.getElementById('themeToggle');
        if (button) button.click();
      }
    });

    commands.push({
      id: 'action:email',
      group: 'Actions',
      label: 'Copy email',
      keywords: 'copy email contact gmail laxmikhilnani04',
      action: copyEmail
    });

    EXTERNAL_LINKS.forEach(function (link) {
      commands.push({
        id: 'action:' + link.id,
        group: 'Actions',
        label: link.label,
        keywords: link.keywords,
        action: function () { openExternal(link.url); }
      });
    });

    return commands;
  }

  function setActive(index, scroll) {
    if (!visible.length) {
      activeIndex = -1;
      return;
    }
    var count = visible.length;
    activeIndex = ((index % count) + count) % count;

    var list = document.getElementById('paletteList');
    var input = document.getElementById('paletteInput');
    if (!list) return;

    var options = list.querySelectorAll('.palette-item');
    for (var i = 0; i < options.length; i++) {
      options[i].setAttribute('aria-selected', i === activeIndex ? 'true' : 'false');
    }

    var active = options[activeIndex];
    if (!active) return;
    if (input) input.setAttribute('aria-activedescendant', active.id);
    if (scroll && typeof active.scrollIntoView === 'function') {
      active.scrollIntoView({ block: 'nearest' });
    }
  }

  // Indices at which a group header should be rendered. Each group name is
  // emitted at most once, even when filtering interleaves groups by score.
  function groupHeaders(visibleItems) {
    var entries = Array.isArray(visibleItems) ? visibleItems : [];
    var seen = {};
    var indices = [];
    for (var i = 0; i < entries.length; i++) {
      var item = entries[i];
      if (!item) continue;
      var name = item.group == null ? '' : String(item.group);
      if (seen[name]) continue;
      seen[name] = true;
      indices.push(i);
    }
    return indices;
  }

  function render(query) {
    if (typeof document === 'undefined') return;
    var list = document.getElementById('paletteList');
    var input = document.getElementById('paletteInput');
    if (!list || !input) return;

    visible = filterCommands(query, items);
    input.setAttribute('aria-expanded', visible.length ? 'true' : 'false');
    list.replaceChildren();
    list.scrollTop = 0;

    if (!visible.length) {
      var empty = document.createElement('li');
      empty.className = 'palette-empty';
      empty.setAttribute('role', 'presentation');
      empty.textContent = 'No matches';
      list.appendChild(empty);
      activeIndex = -1;
      input.removeAttribute('aria-activedescendant');
      return;
    }

    var headerIndices = groupHeaders(visible);
    var headerSet = {};
    headerIndices.forEach(function (idx) { headerSet[idx] = true; });

    visible.forEach(function (item, index) {
      if (headerSet[index]) {
        var group = document.createElement('li');
        group.className = 'palette-group';
        group.setAttribute('role', 'presentation');
        group.textContent = item.group;
        list.appendChild(group);
      }

      var option = document.createElement('li');
      option.className = 'palette-item';
      option.id = 'palette-opt-' + index;
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      option.setAttribute('data-index', String(index));
      option.textContent = item.label;
      option.addEventListener('mouseenter', function () {
        setActive(index, false);
      });
      list.appendChild(option);
    });

    setActive(0, false);
  }

  function restoreFocus() {
    var target = opener;
    opener = null;
    if (typeof document === 'undefined') return;
    if (target && document.contains(target) && typeof target.focus === 'function') {
      target.focus();
    }
  }

  function open() {
    if (typeof document === 'undefined') return false;
    var dialog = document.getElementById('paletteDialog');
    var input = document.getElementById('paletteInput');
    var list = document.getElementById('paletteList');
    if (!dialog || !input || !list) return false;

    if (dialog.open) {
      input.focus();
      return true;
    }

    var active = document.activeElement;
    if (active && active !== document.body && typeof active.focus === 'function') {
      opener = active;
    } else {
      opener = null;
    }

    items = buildCommands();
    input.value = '';

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');

    render('');
    input.focus();
    return true;
  }

  function close() {
    if (typeof document === 'undefined') return false;
    var dialog = document.getElementById('paletteDialog');
    if (!dialog || !dialog.open) return false;
    dialog.close();
    restoreFocus();
    return true;
  }

  function toggle() {
    if (typeof document === 'undefined') return false;
    var dialog = document.getElementById('paletteDialog');
    if (dialog && dialog.open) return close();
    return open();
  }

  function runActive() {
    var item = visible[activeIndex];
    if (!item) return;
    runItem(item);
  }

  function runItem(item) {
    if (!item) return;
    close();
    if (typeof item.action === 'function') {
      try {
        item.action();
      } catch (err) {
        // Keep the palette usable if an action fails, but surface the error.
        console.error(err);
      }
    }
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

  function isLayerOpen() {
    if (typeof document === 'undefined') return false;
    var dialog = document.getElementById('paletteDialog');
    if (dialog && dialog.open) return true;
    if (document.querySelector('dialog[open]')) return true;
    if (document.querySelector('.modal.show')) return true;
    var panel = document.getElementById('assistantPanel');
    if (panel && (panel.classList.contains('open') ||
        panel.getAttribute('aria-hidden') === 'false')) return true;
    return false;
  }

  function onDocumentKeydown(event) {
    if (!event || !event.key) return;
    var key = String(event.key);

    if ((event.metaKey || event.ctrlKey) && key.toLowerCase() === 'k') {
      event.preventDefault();
      open();
      return;
    }

    if (key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey) {
      if (isEditableTarget(event.target)) return;
      if (isLayerOpen()) return;
      event.preventDefault();
      open();
    }
  }

  function init() {
    if (init.done) return;
    init.done = true;

    if (typeof document === 'undefined') return;
    var dialog = document.getElementById('paletteDialog');
    var input = document.getElementById('paletteInput');
    var list = document.getElementById('paletteList');
    var trigger = document.getElementById('paletteTrigger');

    if (!dialog || !input || !list) return;

    if (trigger) {
      trigger.addEventListener('click', function () { toggle(); });
    }

    input.addEventListener('input', function () { render(input.value); });

    dialog.addEventListener('keydown', function (event) {
      if (!dialog.open) return;
      var key = event.key;
      if (key === 'ArrowDown') {
        event.preventDefault();
        setActive(activeIndex + 1, true);
      } else if (key === 'ArrowUp') {
        event.preventDefault();
        setActive(activeIndex - 1, true);
      } else if (key === 'Enter') {
        if (event.isComposing) return;
        event.preventDefault();
        runActive();
      } else if (key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        close();
      }
    });

    dialog.addEventListener('cancel', function (event) {
      event.preventDefault();
      close();
    });

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) close();
    });

    dialog.addEventListener('close', restoreFocus);

    list.addEventListener('click', function (event) {
      var target = event.target;
      while (target && target !== list && !(target.classList && target.classList.contains('palette-item'))) {
        target = target.parentNode;
      }
      if (!target || target === list) return;
      var index = parseInt(target.getAttribute('data-index'), 10);
      if (!isNaN(index) && visible[index]) runItem(visible[index]);
    });

    document.addEventListener('keydown', onDocumentKeydown);
  }

  var API = {
    open: open,
    close: close,
    toggle: toggle,
    filterCommands: filterCommands
  };

  root.PORTFOLIO_PALETTE = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = { filterCommands: filterCommands, groupHeaders: groupHeaders };

  if (typeof window !== 'undefined' && typeof root.onSectionsLoaded === 'function') {
    root.onSectionsLoaded(init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
