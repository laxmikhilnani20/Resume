// Deep case-study renderer.
// Exposes window.PortfolioUI (and module.exports in Node).
(function (root) {
  'use strict';

  function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
  }

  var CASES;
  if (root.PORTFOLIO_CASES) {
    CASES = root.PORTFOLIO_CASES;
  } else if (typeof require === 'function') {
    CASES = require('./data/case-studies.js');
  } else {
    CASES = {};
  }

  var DIAGRAMS;
  if (root.PORTFOLIO_DIAGRAMS) {
    DIAGRAMS = root.PORTFOLIO_DIAGRAMS;
  } else if (typeof require === 'function') {
    DIAGRAMS = require('./data/diagrams.js');
  } else {
    DIAGRAMS = {};
  }

  var opener = null;
  var currentId = null;

  function getCaseIds() {
    return Object.keys(CASES);
  }

  function parseCaseHash(hash) {
    if (typeof hash !== 'string' || hash.indexOf('#case/') !== 0) return null;
    var id = hash.slice('#case/'.length);
    try {
      id = decodeURIComponent(id);
    } catch (err) {
      return null;
    }
    if (!id) return null;
    return hasOwn(CASES, id) ? id : null;
  }

  function getCaseNeighbors(id) {
    var ids = getCaseIds();
    var index = ids.indexOf(id);
    if (index < 0) return { prev: null, next: null };
    return {
      prev: index > 0 ? ids[index - 1] : null,
      next: index < ids.length - 1 ? ids[index + 1] : null
    };
  }

  function makeEl(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function decorateLink(anchor, href) {
    if (/^https?:\/\//i.test(href)) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    } else if (/^proofs\/.*\.pdf$/i.test(href)) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
  }

  function makeLink(item) {
    var anchor = makeEl('a', null, item.label || item.href);
    anchor.href = item.href;
    decorateLink(anchor, item.href);
    return anchor;
  }

  function getLinksContainer(metaEl) {
    var container = document.getElementById('detailLinks');
    if (!container) {
      container = makeEl('div', 'detail-links');
      container.id = 'detailLinks';
      if (metaEl && metaEl.parentNode) {
        metaEl.parentNode.insertBefore(container, metaEl.nextSibling);
      }
    }
    return container;
  }

  function renderHeaderLinks(container, links, rendered) {
    if (!container) return;
    container.replaceChildren();
    if (!Array.isArray(links) || !links.length) return;
    var ul = makeEl('ul', 'case-links detail-links-list');
    links.forEach(function (item) {
      if (!item || !item.href || rendered.has(item.href)) return;
      rendered.add(item.href);
      var li = makeEl('li');
      li.appendChild(makeLink(item));
      ul.appendChild(li);
    });
    if (ul.children.length) container.appendChild(ul);
  }

  function renderCase(c) {
    var kicker = document.getElementById('detailKicker');
    var title = document.getElementById('detailTitle');
    var meta = document.getElementById('detailMeta');
    var body = document.getElementById('detailBody');

    if (kicker) kicker.textContent = c.kicker || 'CASE STUDY';
    if (title) title.textContent = c.title || '';

    var renderedLinks = new Set();

    if (meta) {
      meta.replaceChildren();
      (c.meta || []).forEach(function (item) {
        if (!item) return;
        var row = document.createElement('div');
        row.appendChild(makeEl('dt', null, item.label));
        row.appendChild(makeEl('dd', null, item.value));
        meta.appendChild(row);
      });
    }

    var linksContainer = getLinksContainer(meta);
    renderHeaderLinks(linksContainer, c.links, renderedLinks);

    if (!body) return;
    body.replaceChildren();

    if (Array.isArray(c.stack) && c.stack.length) {
      var stack = makeEl('div', 'case-stack');
      c.stack.forEach(function (tech) {
        stack.appendChild(makeEl('span', 'case-chip', tech));
      });
      body.appendChild(stack);
    }

    var figureNum = 0;

    (c.blocks || []).forEach(function (block) {
      if (!block) return;

      if (block.type === 'prose') {
        var proseSection = makeEl('section', 'case-block');
        if (block.heading) proseSection.appendChild(makeEl('h3', 'case-block-title', block.heading));
        proseSection.appendChild(makeEl('p', null, block.text || ''));
        body.appendChild(proseSection);
        return;
      }

      if (block.type === 'bullets') {
        var bulletsSection = makeEl('section', 'case-block');
        if (block.heading) bulletsSection.appendChild(makeEl('h3', 'case-block-title', block.heading));
        var ul = document.createElement('ul');
        (block.items || []).forEach(function (item) {
          ul.appendChild(makeEl('li', null, item));
        });
        bulletsSection.appendChild(ul);
        body.appendChild(bulletsSection);
        return;
      }

      if (block.type === 'diagram') {
        figureNum += 1;
        var figure = makeEl('figure', 'case-figure');
        if (block.heading) figure.appendChild(makeEl('h3', 'case-block-title', block.heading));
        var box = makeEl('div', 'diagram-box');
        var fn = DIAGRAMS[block.diagram];
        if (typeof fn === 'function') {
          try {
            box.innerHTML = fn();
          } catch (err) {
            box.replaceChildren();
          }
        }
        figure.appendChild(box);
        var num = String(figureNum).padStart(2, '0');
        var caption = 'FIG. ' + num + (block.caption ? ' · ' + block.caption : '');
        figure.appendChild(makeEl('figcaption', null, caption));
        body.appendChild(figure);
        return;
      }

      if (block.type === 'metrics') {
        var metricsSection = makeEl('section', 'case-block');
        if (block.heading) metricsSection.appendChild(makeEl('h3', 'case-block-title', block.heading));
        var metrics = makeEl('div', 'case-metrics');
        (block.items || []).forEach(function (item) {
          if (!item) return;
          var metric = makeEl('div', 'case-metric');
          metric.appendChild(makeEl('span', 'case-metric-value', item.value));
          metric.appendChild(makeEl('span', 'case-metric-label', item.label));
          metrics.appendChild(metric);
        });
        metricsSection.appendChild(metrics);
        body.appendChild(metricsSection);
        return;
      }

      if (block.type === 'lab') {
        var labSection = makeEl('section', 'case-block');
        if (block.heading) labSection.appendChild(makeEl('h3', 'case-block-title', block.heading));
        var labEl = makeEl('div', 'case-lab');
        labEl.dataset.lab = block.lab;
        labSection.appendChild(labEl);
        body.appendChild(labSection);
        var labs = root.PORTFOLIO_LABS;
        if (labs && typeof labs[block.lab] === 'function') {
          labs[block.lab](labEl);
        }
        return;
      }

      if (block.type === 'links') {
        var items = (block.items || []).filter(function (item) {
          return item && item.href && !renderedLinks.has(item.href);
        });
        if (!items.length) return;
        var linksSection = makeEl('section', 'case-block');
        if (block.heading) linksSection.appendChild(makeEl('h3', 'case-block-title', block.heading));
        var linksUl = makeEl('ul', 'case-links');
        items.forEach(function (item) {
          if (renderedLinks.has(item.href)) return;
          renderedLinks.add(item.href);
          var li = makeEl('li');
          li.appendChild(makeLink(item));
          linksUl.appendChild(li);
        });
        if (!linksUl.children.length) return;
        linksSection.appendChild(linksUl);
        body.appendChild(linksSection);
        return;
      }
    });

    updateNav(c);
  }

  function updateNav(c) {
    var neighbors = getCaseNeighbors(c.id);
    var prevBtn = document.getElementById('detailPrev');
    var nextBtn = document.getElementById('detailNext');
    if (prevBtn) {
      prevBtn.disabled = !neighbors.prev;
      prevBtn.textContent = '← Previous';
      if (neighbors.prev) prevBtn.setAttribute('aria-label', 'Previous: ' + CASES[neighbors.prev].title);
      else prevBtn.removeAttribute('aria-label');
    }
    if (nextBtn) {
      nextBtn.disabled = !neighbors.next;
      nextBtn.textContent = 'Next →';
      if (neighbors.next) nextBtn.setAttribute('aria-label', 'Next: ' + CASES[neighbors.next].title);
      else nextBtn.removeAttribute('aria-label');
    }
  }

  function openCase(id) {
    if (typeof document === 'undefined') return false;
    if (!id || !hasOwn(CASES, id)) return false;
    var dialog = document.getElementById('detailDialog');
    if (!dialog) return false;

    if (!dialog.open && !opener) {
      var active = document.activeElement;
      if (active && active !== document.body && typeof active.focus === 'function') {
        opener = active;
      }
    }

    currentId = id;
    dialog.dataset.caseId = id;
    renderCase(CASES[id]);

    if (!dialog.open) {
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    }
    dialog.scrollTop = 0;

    try {
      root.history.replaceState(null, '', '#case/' + id);
    } catch (err) {
      /* ignore history failures (e.g. sandboxed file://) */
    }

    document.dispatchEvent(new CustomEvent('portfolio:case-open', { detail: { id: id } }));
    return true;
  }

  function closeCase() {
    if (typeof document === 'undefined') return false;
    var dialog = document.getElementById('detailDialog');
    if (!dialog || !dialog.open) return false;
    dialog.close();
    return true;
  }

  function goTo(sectionId) {
    if (typeof document === 'undefined') return false;
    if (!sectionId) return false;
    var id = String(sectionId).replace(/^#/, '');
    var target = document.getElementById(id);
    if (!target) return false;
    var top = target.getBoundingClientRect().top + window.pageYOffset - 72;
    var reduce = typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' });
    return true;
  }

  function toast(message, options) {
    if (typeof document === 'undefined') return false;
    var region = document.getElementById('toastRegion');
    if (!region) return false;
    var node = makeEl('div', 'toast', message == null ? '' : String(message));
    node.setAttribute('role', 'status');
    region.appendChild(node);
    var duration = options && typeof options.duration === 'number' ? options.duration : 4000;
    setTimeout(function () {
      if (node.parentNode) node.parentNode.removeChild(node);
    }, duration);
    return true;
  }

  function syncFromHash() {
    if (typeof document === 'undefined') return;
    var id = parseCaseHash(location.hash);
    if (id) {
      openCase(id);
      return;
    }
    var dialog = document.getElementById('detailDialog');
    if (dialog && dialog.open) closeCase();
  }

  function init() {
    if (init.done) return;
    init.done = true;

    document.querySelectorAll('[data-case]').forEach(function (target) {
      var id = target.getAttribute('data-case');
      if (!id || !hasOwn(CASES, id)) return;
      if (target.querySelector('.detail-trigger')) return;
      var button = document.createElement('button');
      button.type = 'button';
      button.className = 'detail-trigger';
      button.setAttribute('data-case-trigger', id);
      button.setAttribute('aria-label', 'Explore details: ' + CASES[id].title);
      button.appendChild(document.createTextNode('Explore details '));
      var plus = makeEl('span', null, '+');
      plus.setAttribute('aria-hidden', 'true');
      button.appendChild(plus);
      button.addEventListener('click', function () {
        opener = button;
        openCase(id);
      });
      target.appendChild(button);
    });

    var dialog = document.getElementById('detailDialog');
    if (!dialog) return;

    var closeBtn = document.getElementById('detailClose');
    if (closeBtn) closeBtn.addEventListener('click', closeCase);

    var prevBtn = document.getElementById('detailPrev');
    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        var prev = currentId ? getCaseNeighbors(currentId).prev : null;
        if (prev) openCase(prev);
      });
    }

    var nextBtn = document.getElementById('detailNext');
    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        var next = currentId ? getCaseNeighbors(currentId).next : null;
        if (next) openCase(next);
      });
    }

    var copyBtn = document.getElementById('detailCopyLink');
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        try {
          var clipboard = navigator.clipboard;
          if (clipboard && typeof clipboard.writeText === 'function') {
            var promise = clipboard.writeText(location.href);
            if (promise && typeof promise.then === 'function') {
              promise.then(function () { toast('Link copied'); }, function () {});
            }
          }
        } catch (err) {
          /* fall back silently */
        }
      });
    }

    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeCase();
    });

    dialog.addEventListener('close', function () {
      if (dialog.open) return;
      if (location.hash.indexOf('#case/') === 0) {
        try {
          root.history.replaceState(null, '', location.pathname + location.search);
        } catch (err) {
          /* ignore */
        }
      }
      if (opener && document.contains(opener) && typeof opener.focus === 'function') {
        opener.focus();
      }
      opener = null;
    });

    window.addEventListener('hashchange', syncFromHash);

    if (location.hash.indexOf('#case/') === 0) syncFromHash();
  }

  var API = {
    openCase: openCase,
    closeCase: closeCase,
    goTo: goTo,
    toast: toast,
    getCaseIds: getCaseIds,
    parseCaseHash: parseCaseHash,
    getCaseNeighbors: getCaseNeighbors
  };

  root.PortfolioUI = API;
  if (typeof module !== 'undefined' && module.exports) module.exports = API;

  if (typeof window !== 'undefined' && typeof root.onSectionsLoaded === 'function') {
    root.onSectionsLoaded(init);
  }
})(typeof window !== 'undefined' ? window : globalThis);
