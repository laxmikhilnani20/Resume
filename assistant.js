// "Ask Laxmi" local assistant.
// Exposes window.PORTFOLIO_ASSISTANT = { open, close, toggle, ask, match, reset }
// and module.exports = { match } in Node.
(function (root) {
  'use strict';

  var WELCOME = "Hi! I'm Laxmi's assistant. Ask me anything about her experience, projects, skills, research, or how to reach her.";
  var FALLBACK = "I don't have that in Laxmi's portfolio yet. Try asking about her experience, projects, skills, research, certifications or contact details.";
  var SUGGESTIONS = [
    'What does Laxmi do at NHIT?',
    'Is Laxmi a good fit for a data analyst role?',
    'What are her strongest projects?',
    'What has she researched?',
    'How can I contact her?'
  ];
  var FALLBACK_LINKS = [
    { label: 'Contact', section: 'contact' },
    { label: 'Download résumé', href: 'Laxmi_Khilnani_Resume.pdf' }
  ];
  var TYPING_DELAY = 450;

  var welcomeRendered = false;
  var pendingTimer = null;
  var requestSeq = 0;

  function normalize(text) {
    return String(text == null ? '' : text)
      .toLowerCase()
      .replace(/[^a-z0-9+\-\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function match(query, kb) {
    var q = normalize(query);
    if (!q) return null;

    var list = Array.isArray(kb) ? kb : [];
    var best = null;
    var bestScore = 0;

    for (var i = 0; i < list.length; i++) {
      var entry = list[i];
      if (!entry || !Array.isArray(entry.keywords)) continue;
      var score = 0;
      for (var j = 0; j < entry.keywords.length; j++) {
        var kw = normalize(entry.keywords[j]);
        if (!kw) continue;
        if (q.indexOf(kw) !== -1) score += kw.indexOf(' ') !== -1 ? 3 : 2;
      }
      if (score > bestScore) {
        best = entry;
        bestScore = score;
      }
    }

    return bestScore >= 2 ? best : null;
  }

  function prefersReducedMotion() {
    return typeof root.matchMedia === 'function' &&
      root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function getPanel() {
    if (typeof document === 'undefined') return null;
    return document.getElementById('assistantPanel');
  }

  function isOpen() {
    var panel = getPanel();
    if (!panel) return false;
    return panel.classList.contains('open');
  }

  function scrollMessages() {
    if (typeof document === 'undefined') return;
    var messages = document.getElementById('assistantMessages');
    if (messages) messages.scrollTop = messages.scrollHeight;
  }

  function appendMessage(role, text) {
    if (typeof document === 'undefined') return null;
    var messages = document.getElementById('assistantMessages');
    if (!messages) return null;
    var bubble = document.createElement('div');
    bubble.className = 'assistant-msg assistant-msg--' + role;
    var lines = (text == null ? '' : String(text)).split('\n');
    for (var i = 0; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      var body = document.createElement('p');
      body.className = 'assistant-msg-text';
      body.textContent = lines[i];
      bubble.appendChild(body);
    }
    messages.appendChild(bubble);
    scrollMessages();
    return bubble;
  }

  function appendTyping() {
    if (typeof document === 'undefined') return null;
    var messages = document.getElementById('assistantMessages');
    if (!messages) return null;
    var typing = document.createElement('div');
    typing.className = 'assistant-typing';
    typing.setAttribute('aria-hidden', 'true');
    for (var i = 0; i < 3; i++) {
      var dot = document.createElement('span');
      dot.className = 'assistant-dot';
      typing.appendChild(dot);
    }
    messages.appendChild(typing);
    scrollMessages();
    return typing;
  }

  function buildLinks(links) {
    if (typeof document === 'undefined') return null;
    if (!Array.isArray(links) || !links.length) return null;
    var list = document.createElement('div');
    list.className = 'assistant-links';

    links.forEach(function (link) {
      if (!link) return;
      if (link.case) {
        var caseBtn = document.createElement('button');
        caseBtn.type = 'button';
        caseBtn.className = 'assistant-link';
        caseBtn.textContent = link.label || 'Open';
        caseBtn.addEventListener('click', function () {
          close();
          var ui = root.PortfolioUI;
          if (ui && typeof ui.openCase === 'function') ui.openCase(link.case);
        });
        list.appendChild(caseBtn);
      } else if (link.section) {
        var sectionBtn = document.createElement('button');
        sectionBtn.type = 'button';
        sectionBtn.className = 'assistant-link';
        sectionBtn.textContent = link.label || 'Go';
        sectionBtn.addEventListener('click', function () {
          close();
          var ui = root.PortfolioUI;
          if (ui && typeof ui.goTo === 'function') ui.goTo(link.section);
        });
        list.appendChild(sectionBtn);
      } else if (link.href) {
        var anchor = document.createElement('a');
        anchor.className = 'assistant-link';
        anchor.href = link.href;
        anchor.target = '_blank';
        anchor.rel = 'noopener noreferrer';
        anchor.textContent = link.label || link.href;
        list.appendChild(anchor);
      }
    });

    return list.childNodes.length ? list : null;
  }

  function buildTopics(count) {
    if (typeof document === 'undefined') return null;
    var topics = SUGGESTIONS.slice(0, count);
    if (!topics.length) return null;
    var list = document.createElement('div');
    list.className = 'assistant-topics';
    topics.forEach(function (text) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'assistant-topic';
      chip.textContent = text;
      chip.addEventListener('click', function () { ask(text); });
      list.appendChild(chip);
    });
    return list;
  }

  function appendAnswer(answer, links, options) {
    if (typeof document === 'undefined') return null;
    var bubble = appendMessage('bot', answer);
    if (!bubble) return null;
    if (options && options.topics) {
      var topicsRow = buildTopics(options.topics);
      if (topicsRow) bubble.appendChild(topicsRow);
    }
    var linksRow = buildLinks(links);
    if (linksRow) bubble.appendChild(linksRow);
    scrollMessages();
    return bubble;
  }

  function ensureWelcome() {
    if (welcomeRendered) return;
    if (typeof document === 'undefined') return;
    var messages = document.getElementById('assistantMessages');
    if (!messages) return;
    welcomeRendered = true;

    appendMessage('bot', WELCOME);

    var suggestions = document.getElementById('assistantSuggestions');
    if (suggestions) {
      while (suggestions.firstChild) suggestions.removeChild(suggestions.firstChild);
      SUGGESTIONS.forEach(function (text) {
        var chip = document.createElement('button');
        chip.type = 'button';
        chip.className = 'assistant-chip';
        chip.textContent = text;
        chip.addEventListener('click', function () { ask(text); });
        suggestions.appendChild(chip);
      });
    }
  }

  function open() {
    if (typeof document === 'undefined') return false;
    var panel = getPanel();
    if (!panel) return false;
    var toggle = document.getElementById('assistantToggle');
    var input = document.getElementById('assistantInput');

    ensureWelcome();
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    if (toggle) toggle.setAttribute('aria-expanded', 'true');
    scrollMessages();
    if (input && typeof input.focus === 'function') input.focus();
    return true;
  }

  function close() {
    if (typeof document === 'undefined') return false;
    var panel = getPanel();
    if (!panel) return false;
    var toggle = document.getElementById('assistantToggle');
    var wasOpen = panel.classList.contains('open') || panel.getAttribute('aria-hidden') === 'false';
    var focusWasInside = !!(panel.contains && document.activeElement &&
      panel.contains(document.activeElement));

    // Reveal the toggle, then move focus out before hiding the panel so focus
    // never sits in an aria-hidden subtree.
    if (toggle) toggle.setAttribute('aria-expanded', 'false');
    if (wasOpen && focusWasInside && toggle && typeof toggle.focus === 'function') toggle.focus();

    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');

    return wasOpen;
  }

  function toggle() {
    if (typeof document === 'undefined') return false;
    return isOpen() ? close() : open();
  }

  function reset() {
    if (typeof document === 'undefined') return false;
    requestSeq++;
    if (pendingTimer !== null) {
      root.clearTimeout(pendingTimer);
      pendingTimer = null;
    }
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

  function ask(text) {
    if (typeof document === 'undefined') return false;
    var value = text == null ? '' : String(text).trim();
    if (!value) return false;
    var messages = document.getElementById('assistantMessages');
    if (!messages) return false;
    var input = document.getElementById('assistantInput');

    ensureWelcome();
    appendMessage('user', value);
    var typing = appendTyping();

    var entry = match(value, root.ASSISTANT_KB || []);
    var delay = prefersReducedMotion() ? 0 : TYPING_DELAY;

    requestSeq++;
    var requestId = requestSeq;
    var timerId = root.setTimeout(function () {
      if (pendingTimer === timerId) pendingTimer = null;
      if (typing && typing.parentNode) typing.parentNode.removeChild(typing);
      if (requestId !== requestSeq) return;
      if (entry) appendAnswer(entry.answer, entry.links);
      else appendAnswer(FALLBACK, FALLBACK_LINKS, { topics: 3 });
      scrollMessages();
    }, delay);
    pendingTimer = timerId;

    scrollMessages();
    if (input && typeof input.focus === 'function') input.focus();
    return true;
  }

  function isEditableTarget(target) {
    if (!target || target === document || target === root) return false;
    var tag = target.tagName ? String(target.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (target.isContentEditable) return true;
    return false;
  }

  function onDocumentKeydown(event) {
    if (typeof document === 'undefined') return;
    if (!event || event.key !== 'Escape') return;
    if (!isOpen()) return;
    // A modal dialog on top owns Escape.
    if (typeof document.querySelector === 'function' && document.querySelector('dialog[open]')) return;
    if (typeof document.querySelector === 'function' && document.querySelector('.modal.show')) return;
    // Do not steal Escape from inputs inside another layer.
    var target = event.target;
    var input = document.getElementById('assistantInput');
    if (isEditableTarget(target) && target !== input) return;
    close();
  }

  function init() {
    if (init.done) return;
    init.done = true;
    if (typeof document === 'undefined') return;

    var toggleBtn = document.getElementById('assistantToggle');
    var closeBtn = document.getElementById('assistantClose');
    var resetBtn = document.getElementById('assistantReset');
    var form = document.getElementById('assistantForm');
    var input = document.getElementById('assistantInput');

    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () { open(); });
    }
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { close(); });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () { reset(); });
    }
    if (form && input) {
      form.addEventListener('submit', function (event) {
        if (event && typeof event.preventDefault === 'function') event.preventDefault();
        ask(input.value);
        input.value = '';
      });
    }

    document.addEventListener('keydown', onDocumentKeydown);
  }

  var API = {
    open: open,
    close: close,
    toggle: toggle,
    ask: ask,
    match: match,
    reset: reset
  };

  root.PORTFOLIO_ASSISTANT = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = { match: match };

  if (typeof window !== 'undefined' && typeof root.onSectionsLoaded === 'function') {
    root.onSectionsLoaded(init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
