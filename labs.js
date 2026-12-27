// Interactive labs for the portfolio: RAG, ledger, forecast and ALPR.
// Exposes window.PORTFOLIO_LABS and window.PORTFOLIO_LAB_LOGIC (and module.exports in Node).
(function (root) {
  'use strict';

  var GENESIS_PREV_HASH = '0000000000';

  // ───────────────────────────────────────────────────
  //  Pure logic
  // ───────────────────────────────────────────────────

  var SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8Bytes(text) {
    if (typeof TextEncoder !== 'undefined') {
      var encoded = new TextEncoder().encode(String(text));
      var bytes = [];
      for (var j = 0; j < encoded.length; j++) bytes.push(encoded[j]);
      return bytes;
    }
    var str = String(text);
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var code = str.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff && i + 1 < str.length) {
        var next = str.charCodeAt(i + 1);
        if (next >= 0xdc00 && next <= 0xdfff) {
          code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
          i += 1;
        }
      }
      if (code < 0x80) {
        out.push(code);
      } else if (code < 0x800) {
        out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      } else if (code < 0x10000) {
        out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      } else {
        out.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
      }
    }
    return out;
  }

  function rotr(value, bits) {
    return (value >>> bits) | (value << (32 - bits));
  }

  function sha256Sync(text) {
    var bytes = utf8Bytes(text);
    var bitLength = bytes.length * 8;
    var high = Math.floor(bitLength / 0x100000000);
    var low = bitLength % 0x100000000;

    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    bytes.push(
      (high >>> 24) & 0xff, (high >>> 16) & 0xff, (high >>> 8) & 0xff, high & 0xff,
      (low >>> 24) & 0xff, (low >>> 16) & 0xff, (low >>> 8) & 0xff, low & 0xff
    );

    var hash = [
      0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
      0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
    ];
    var w = new Array(64);

    for (var offset = 0; offset < bytes.length; offset += 64) {
      for (var t = 0; t < 16; t++) {
        var p = offset + t * 4;
        w[t] = ((bytes[p] << 24) | (bytes[p + 1] << 16) | (bytes[p + 2] << 8) | bytes[p + 3]) | 0;
      }
      for (t = 16; t < 64; t++) {
        var s0 = rotr(w[t - 15], 7) ^ rotr(w[t - 15], 18) ^ (w[t - 15] >>> 3);
        var s1 = rotr(w[t - 2], 17) ^ rotr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }

      var a = hash[0];
      var b = hash[1];
      var c = hash[2];
      var d = hash[3];
      var e = hash[4];
      var f = hash[5];
      var g = hash[6];
      var h = hash[7];

      for (t = 0; t < 64; t++) {
        var S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        var ch = (e & f) ^ (~e & g);
        var temp1 = (h + S1 + ch + SHA256_K[t] + w[t]) | 0;
        var S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        var maj = (a & b) ^ (a & c) ^ (b & c);
        var temp2 = (S0 + maj) | 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) | 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) | 0;
      }

      hash[0] = (hash[0] + a) | 0;
      hash[1] = (hash[1] + b) | 0;
      hash[2] = (hash[2] + c) | 0;
      hash[3] = (hash[3] + d) | 0;
      hash[4] = (hash[4] + e) | 0;
      hash[5] = (hash[5] + f) | 0;
      hash[6] = (hash[6] + g) | 0;
      hash[7] = (hash[7] + h) | 0;
    }

    var hex = '';
    for (var i = 0; i < hash.length; i++) {
      hex += ('00000000' + (hash[i] >>> 0).toString(16)).slice(-8);
    }
    return hex;
  }

  function bytesToHex(buffer) {
    var view = new Uint8Array(buffer);
    var hex = '';
    for (var i = 0; i < view.length; i++) {
      hex += ('0' + view[i].toString(16)).slice(-2);
    }
    return hex;
  }

  function sha256Hex(text) {
    var cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : (root && root.crypto);
    var subtle = cryptoObj && cryptoObj.subtle;
    var input = String(text);
    if (subtle && typeof subtle.digest === 'function' && typeof TextEncoder !== 'undefined') {
      try {
        return subtle.digest('SHA-256', new TextEncoder().encode(input))
          .then(bytesToHex)
          .catch(function () { return sha256Sync(input); });
      } catch (err) {
        return Promise.resolve(sha256Sync(input));
      }
    }
    return Promise.resolve(sha256Sync(input));
  }

  function buildChain(events) {
    var list = Array.isArray(events) ? events : [];
    var chain = [];
    return list.reduce(function (promise, event) {
      return promise.then(function () {
        var index = chain.length + 1;
        var prevHash = index === 1 ? GENESIS_PREV_HASH : chain[index - 2].hash;
        return sha256Hex(index + '|' + event + '|' + prevHash).then(function (hash) {
          chain.push({ index: index, event: event, prevHash: prevHash, hash: hash });
        });
      });
    }, Promise.resolve()).then(function () {
      return chain;
    });
  }

  function verifyChain(blocks) {
    var list = Array.isArray(blocks) ? blocks : [];
    var i = 0;

    function next() {
      if (i >= list.length) return Promise.resolve({ valid: true, brokenAt: null });
      var block = list[i];
      var expectedPrev = i === 0 ? block.prevHash : list[i - 1].hash;
      if (block.prevHash !== expectedPrev) {
        return Promise.resolve({ valid: false, brokenAt: i + 1 });
      }
      var input = block.index + '|' + block.event + '|' + block.prevHash;
      return sha256Hex(input).then(function (hash) {
        if (hash !== block.hash) {
          return { valid: false, brokenAt: i + 1 };
        }
        i += 1;
        return next();
      });
    }

    return next();
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function toNumber(value, fallback) {
    var num = Number(value);
    return isFinite(num) ? num : fallback;
  }

  function forecastValue(params) {
    var p = params || {};
    var gdp = clamp(toNumber(p.gdp, 0), -2, 8);
    var inflation = clamp(toNumber(p.inflation, 0), 0, 20);
    var demand = clamp(toNumber(p.demand, 100), 50, 150);
    return Math.round(100 * (1 + 0.04 * gdp - 0.012 * inflation) * (demand / 100) * 10) / 10;
  }

  function alprConfidence(blur) {
    var b = toNumber(blur, 0);
    return Math.round(Math.min(1, Math.max(0, 0.99 - 0.6 * b)) * 100) / 100;
  }

  function alprRead(text, blur) {
    var clean = String(text == null ? '' : text).trim().toUpperCase();
    var b = toNumber(blur, 0);
    if (b <= 0.45) return clean;

    var offset = Math.round(b * 100);
    var threshold = b - 0.4;
    var out = '';
    var replaced = 0;
    var firstNonSpace = -1;

    for (var i = 0; i < clean.length; i++) {
      var ch = clean.charAt(i);
      if (ch === ' ') {
        out += ch;
        continue;
      }
      if (firstNonSpace === -1) firstNonSpace = i;
      if ((((i * 7 + offset) % 10) / 10) < threshold) {
        out += '?';
        replaced += 1;
      } else {
        out += ch;
      }
    }

    if (replaced === 0 && firstNonSpace !== -1) {
      out = out.slice(0, firstNonSpace) + '?' + out.slice(firstNonSpace + 1);
    }
    return out;
  }

  var RAG_CHUNKS = [
    {
      id: 'c1',
      title: 'Payment Terms',
      text: 'The Client shall pay each invoice within 15 days of receipt. Late payments accrue interest at 1.5% per month.',
      keywords: ['payment', 'invoice', 'pay', 'due', 'late', 'interest', '15 days']
    },
    {
      id: 'c2',
      title: 'Data Protection',
      text: 'The Provider shall process personal data only on documented instructions and shall notify the Client of any breach within 72 hours.',
      keywords: ['data', 'personal', 'breach', 'privacy', 'security', '72']
    },
    {
      id: 'c3',
      title: 'Termination',
      text: "Either party may terminate this Agreement on 30 days' written notice. Termination does not relieve the Client of fees already incurred.",
      keywords: ['termination', 'terminate', 'notice', 'end', 'cancel', '30 days']
    },
    {
      id: 'c4',
      title: 'Limitation of Liability',
      text: "Each party's aggregate liability is capped at the total fees paid in the 12 months preceding the claim. Liability for gross negligence is excluded from the cap.",
      keywords: ['liability', 'cap', 'damages', 'negligence', 'limit', 'risk']
    }
  ];

  function rankChunks(question, chunks) {
    var list = Array.isArray(chunks) ? chunks : RAG_CHUNKS;
    var q = String(question == null ? '' : question).toLowerCase();
    return list.map(function (chunk, index) {
      var keywords = Array.isArray(chunk.keywords)
        ? chunk.keywords
        : String(chunk.keywords || '').split(',');
      var score = 0;
      keywords.forEach(function (keyword) {
        var k = String(keyword).trim().toLowerCase();
        if (k && q.indexOf(k) !== -1) score += 1;
      });
      return { index: index, id: chunk.id, score: score };
    }).sort(function (a, b) {
      if (b.score !== a.score) return b.score - a.score;
      return a.index - b.index;
    });
  }

  // ───────────────────────────────────────────────────
  //  DOM helpers
  // ───────────────────────────────────────────────────

  var uidCounter = 0;

  function nextId(prefix) {
    uidCounter += 1;
    return (prefix || 'lab') + '-' + uidCounter;
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function svgEl(tag, attrs, text) {
    var node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        node.setAttribute(key, attrs[key]);
      });
    }
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function prefersReducedMotion() {
    return typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  function makeProjectLink(label, href) {
    var anchor = el('a', 'lab-link', label);
    anchor.href = href;
    if (/^https?:\/\//i.test(href)) {
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
    }
    return anchor;
  }

  function buildLabHeader(container, options) {
    container.appendChild(el('span', 'lab-badge', 'INTERACTIVE SIMULATION'));
    container.appendChild(el('p', 'lab-desc', options.description));
    if (options.links && options.links.length) {
      var links = el('p', 'lab-links');
      options.links.forEach(function (link, index) {
        if (index) links.appendChild(document.createTextNode(' · '));
        links.appendChild(makeProjectLink(link.label, link.href));
      });
      container.appendChild(links);
    }
  }

  function createRunTracker(name) {
    var fired = false;
    return function fire() {
      if (fired) return;
      fired = true;
      if (typeof document === 'undefined') return;
      var detail = { lab: name };
      try {
        document.dispatchEvent(new CustomEvent('portfolio:lab-run', { detail: detail }));
      } catch (err) {
        var event = document.createEvent('CustomEvent');
        event.initCustomEvent('portfolio:lab-run', true, false, detail);
        document.dispatchEvent(event);
      }
    };
  }

  function mountLab(container, name, builder) {
    if (!container || typeof container.getAttribute !== 'function') return;
    if (container.getAttribute('data-lab-mounted') === 'true') return;
    container.setAttribute('data-lab-mounted', 'true');
    if (container.getAttribute('data-lab') !== name) container.setAttribute('data-lab', name);
    clearNode(container);
    builder(container);
  }

  // ───────────────────────────────────────────────────
  //  RAG lab
  // ───────────────────────────────────────────────────

  var RAG_SUGGESTIONS = [
    'What is the notice period for termination?',
    'When is payment due?',
    'What is the liability cap?'
  ];

  var RAG_ANSWERS = {};
  RAG_ANSWERS['what is the notice period for termination?'] = "Either party may terminate with 30 days' written notice. [Clause 3]";
  RAG_ANSWERS['when is payment due?'] = 'Invoices are payable within 15 days of receipt. [Clause 1]';
  RAG_ANSWERS['what is the liability cap?'] = 'Liability is capped at the total fees paid in the previous 12 months. [Clause 4]';

  function clauseNumber(id) {
    var num = parseInt(String(id).replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 1 : num;
  }

  function findChunk(id) {
    for (var i = 0; i < RAG_CHUNKS.length; i++) {
      if (RAG_CHUNKS[i].id === id) return RAG_CHUNKS[i];
    }
    return RAG_CHUNKS[0];
  }

  function rag(container) {
    mountLab(container, 'rag', function (rootEl) {
      var fireRun = createRunTracker('rag');
      buildLabHeader(rootEl, {
        description: 'Ask a compliance question against a contract. The lab retrieves the matching clauses, ranks them and generates an answer with a citation.',
        links: [{
          label: 'View the Compliance Checker on GitHub',
          href: 'https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant'
        }]
      });

      var clausesWrap = el('div', 'lab-section lab-clauses');
      clausesWrap.appendChild(el('h4', 'lab-subtitle', 'Contract clauses'));
      var clauseList = el('ol', 'lab-clause-list');
      var clauseEls = {};

      RAG_CHUNKS.forEach(function (chunk) {
        var li = el('li', 'lab-chunk lab-clause');
        li.setAttribute('data-chunk-id', chunk.id);
        li.appendChild(el('span', 'lab-clause-id', 'Clause ' + clauseNumber(chunk.id)));
        li.appendChild(el('strong', 'lab-clause-title', chunk.title));
        li.appendChild(el('p', 'lab-clause-text', chunk.text));
        clauseList.appendChild(li);
        clauseEls[chunk.id] = li;
      });
      clausesWrap.appendChild(clauseList);
      rootEl.appendChild(clausesWrap);

      var inputId = nextId('lab-rag-question');
      var form = el('form', 'lab-form');
      var label = el('label', 'lab-label', 'Ask a compliance question');
      label.setAttribute('for', inputId);
      form.appendChild(label);

      var row = el('div', 'lab-row');
      var input = el('input', 'lab-input');
      input.type = 'text';
      input.id = inputId;
      input.name = 'question';
      input.placeholder = 'e.g. What is the notice period for termination?';
      input.autocomplete = 'off';
      row.appendChild(input);

      var askBtn = el('button', 'lab-btn lab-btn-primary', 'Ask');
      askBtn.type = 'submit';
      row.appendChild(askBtn);
      form.appendChild(row);

      var suggestions = el('div', 'lab-suggestions');
      suggestions.setAttribute('role', 'group');
      suggestions.setAttribute('aria-label', 'Suggested questions');
      RAG_SUGGESTIONS.forEach(function (question) {
        var btn = el('button', 'lab-btn lab-btn-ghost', question);
        btn.type = 'button';
        btn.addEventListener('click', function () {
          input.value = question;
          ask(question);
        });
        suggestions.appendChild(btn);
      });
      form.appendChild(suggestions);
      rootEl.appendChild(form);

      var stepsWrap = el('div', 'lab-steps');
      stepsWrap.setAttribute('aria-label', 'Retrieval steps');
      var stepLabels = ['Retrieve', 'Rank', 'Generate'];
      var stepEls = [];
      stepLabels.forEach(function (name, index) {
        if (index) stepsWrap.appendChild(el('span', 'lab-step-arrow', '→'));
        var step = el('span', 'lab-step', name);
        stepsWrap.appendChild(step);
        stepEls.push(step);
      });
      rootEl.appendChild(stepsWrap);

      var rankings = el('div', 'lab-rankings');
      rootEl.appendChild(rankings);

      var answerBox = el('div', 'lab-answer');
      answerBox.setAttribute('role', 'status');
      answerBox.setAttribute('aria-live', 'polite');
      rootEl.appendChild(answerBox);

      var timers = [];

      function clearTimers() {
        timers.forEach(function (timer) { clearTimeout(timer); });
        timers = [];
      }

      function resetSteps() {
        stepEls.forEach(function (step) {
          step.classList.remove('is-active');
          step.classList.remove('is-done');
        });
      }

      function renderRankings(ranked) {
        clearNode(rankings);
        var maxScore = ranked.reduce(function (max, item) {
          return Math.max(max, item.score);
        }, 0);
        ranked.forEach(function (item, position) {
          var chunk = findChunk(item.id);
          var row = el('div', 'lab-rank-row' + (position === 0 ? ' is-top' : ''));
          row.setAttribute('data-chunk-id', item.id);
          row.appendChild(el('span', 'lab-rank-label', 'Clause ' + clauseNumber(item.id) + ' · ' + chunk.title));

          var track = el('span', 'lab-bar');
          var fill = el('span', 'lab-bar-fill');
          fill.style.width = (maxScore > 0 ? Math.round((item.score / maxScore) * 100) : 0) + '%';
          track.appendChild(fill);
          row.appendChild(track);

          row.appendChild(el('span', 'lab-rank-score', String(item.score)));
          rankings.appendChild(row);
        });

        Object.keys(clauseEls).forEach(function (id) {
          clauseEls[id].classList.remove('is-top');
        });
        if (ranked.length && clauseEls[ranked[0].id]) {
          clauseEls[ranked[0].id].classList.add('is-top');
        }
      }

      function answerFor(question) {
        var key = question.toLowerCase();
        if (Object.prototype.hasOwnProperty.call(RAG_ANSWERS, key)) {
          return RAG_ANSWERS[key];
        }
        var ranked = rankChunks(question, RAG_CHUNKS);
        var top = ranked[0];
        var chunk = findChunk(top.id);
        return 'The most relevant clause is Clause ' + clauseNumber(top.id) + ': "' + chunk.text + '"';
      }

      function finishAsk(question) {
        var ranked = rankChunks(question, RAG_CHUNKS);
        renderRankings(ranked);
        answerBox.textContent = answerFor(question);
        answerBox.classList.add('is-ready');
      }

      function ask(rawQuestion) {
        var question = String(rawQuestion == null ? '' : rawQuestion).trim();
        clearTimers();
        if (!question) {
          resetSteps();
          clearNode(rankings);
          Object.keys(clauseEls).forEach(function (id) {
            clauseEls[id].classList.remove('is-top');
          });
          answerBox.textContent = 'Type a question to search the clauses.';
          answerBox.classList.remove('is-ready');
          return;
        }

        fireRun();
        answerBox.textContent = '';
        answerBox.classList.remove('is-ready');
        clearNode(rankings);

        if (prefersReducedMotion()) {
          stepEls.forEach(function (step) {
            step.classList.remove('is-active');
            step.classList.add('is-done');
          });
          finishAsk(question);
          return;
        }

        resetSteps();
        var current = 0;

        function runStep() {
          stepEls.forEach(function (step, index) {
            step.classList.toggle('is-active', index === current);
            step.classList.toggle('is-done', index < current);
          });
          var timer = setTimeout(function () {
            if (!rootEl.isConnected) return;
            if (current < stepEls.length - 1) {
              current += 1;
              runStep();
            } else {
              stepEls.forEach(function (step) {
                step.classList.remove('is-active');
                step.classList.add('is-done');
              });
              finishAsk(question);
            }
          }, 500);
          timers.push(timer);
        }

        runStep();
      }

      form.addEventListener('submit', function (event) {
        event.preventDefault();
        ask(input.value);
      });
    });
  }

  // ───────────────────────────────────────────────────
  //  Ledger lab
  // ───────────────────────────────────────────────────

  var LEDGER_EVENTS = [
    'Tech Fest 2026 · Registration #1042',
    'IEEE Workshop · Attendee #778',
    'CSI Hackathon · Winner #204'
  ];

  var LEDGER_VALID_MESSAGE = '✓ Chain valid — all 3 blocks match.';

  function ledgerMessage(brokenAt) {
    return '✗ Chain broken at Block ' + brokenAt + ' — stored hash no longer matches the event data.';
  }

  function truncateHash(hash) {
    var value = String(hash == null ? '' : hash);
    if (value.length <= 14) return value;
    return value.slice(0, 8) + '…' + value.slice(-4);
  }

  function ledger(container) {
    mountLab(container, 'ledger', function (rootEl) {
      var fireRun = createRunTracker('ledger');
      buildLabHeader(rootEl, {
        description: 'Each block stores an event, the previous hash and its own hash. Edit Block 2 and verify the chain to see tamper detection in action.',
        links: [{
          label: 'View Blockchain Event Verification on GitHub',
          href: 'https://github.com/laxmikhilnani20/Code_bros_unstop_web3'
        }]
      });

      var originalEvents = LEDGER_EVENTS.slice();
      var blocks = [];
      var ready = false;
      var buildToken = 0;
      var blockEls = [];
      var blockInput = null;
      var blocksWrap = el('div', 'lab-ledger');
      rootEl.appendChild(blocksWrap);

      var actions = el('div', 'lab-actions');
      var verifyBtn = el('button', 'lab-btn lab-btn-primary', 'Verify chain');
      verifyBtn.type = 'button';
      verifyBtn.disabled = true;
      var resetBtn = el('button', 'lab-btn', 'Reset');
      resetBtn.type = 'button';
      actions.appendChild(verifyBtn);
      actions.appendChild(resetBtn);
      rootEl.appendChild(actions);

      var statusEl = el('div', 'lab-status');
      statusEl.setAttribute('role', 'status');
      statusEl.setAttribute('aria-live', 'polite');
      rootEl.appendChild(statusEl);

      var blockInputId = nextId('lab-ledger-block2');

      function setStatus(message, kind) {
        statusEl.textContent = message;
        statusEl.className = 'lab-status' + (kind === 'ok' ? ' lab-ok' : kind === 'bad' ? ' lab-bad' : '');
      }

      function setBrokenFrom(brokenAt) {
        blockEls.forEach(function (card) {
          var index = Number(card.getAttribute('data-index'));
          var broken = brokenAt !== null && index >= brokenAt;
          card.classList.toggle('is-broken', broken);
        });
      }

      function addHashRow(dl, labelText, hash) {
        var row = el('div', 'lab-hash-row');
        row.appendChild(el('dt', 'lab-hash-label', labelText));
        var dd = el('dd', 'lab-hash', truncateHash(hash));
        dd.setAttribute('title', hash);
        dd.setAttribute('data-full-hash', hash);
        row.appendChild(dd);
        dl.appendChild(row);
      }

      function renderBlocks() {
        clearNode(blocksWrap);
        blockEls = [];
        blocks.forEach(function (block) {
          var card = el('article', 'lab-block');
          card.setAttribute('data-index', String(block.index));

          var head = el('div', 'lab-block-head');
          head.appendChild(el('span', 'lab-block-index', 'Block ' + block.index));
          if (block.index === 1) head.appendChild(el('span', 'lab-block-tag', 'genesis'));
          card.appendChild(head);

          if (block.index === 2) {
            var label = el('label', 'lab-label', 'Block 2 event');
            label.setAttribute('for', blockInputId);
            card.appendChild(label);

            var input = el('input', 'lab-input lab-block-edit');
            input.type = 'text';
            input.id = blockInputId;
            input.maxLength = 120;
            input.value = block.event;
            input.autocomplete = 'off';
            input.addEventListener('input', function () {
              onEdit(input.value);
            });
            card.appendChild(input);
            blockInput = input;
          } else {
            card.appendChild(el('p', 'lab-block-event', block.event));
          }

          var hashes = el('dl', 'lab-hashes');
          addHashRow(hashes, 'prev hash', block.prevHash);
          addHashRow(hashes, 'hash', block.hash);
          card.appendChild(hashes);

          blocksWrap.appendChild(card);
          blockEls.push(card);
        });
      }

      function onEdit(value) {
        if (!ready || !blocks[1]) return;
        blocks[1] = {
          index: blocks[1].index,
          event: value,
          prevHash: blocks[1].prevHash,
          hash: blocks[1].hash
        };
        setBrokenFrom(null);
        setStatus('Event edited — run Verify chain to check the hashes.', null);
      }

      function verify() {
        if (!ready) return;
        fireRun();
        var snapshot = blocks.map(function (block) {
          return {
            index: block.index,
            event: block.event,
            prevHash: block.prevHash,
            hash: block.hash
          };
        });
        verifyChain(snapshot).then(function (result) {
          if (result.valid) {
            setBrokenFrom(null);
            setStatus(LEDGER_VALID_MESSAGE, 'ok');
          } else {
            setBrokenFrom(result.brokenAt);
            setStatus(ledgerMessage(result.brokenAt), 'bad');
          }
        });
      }

      function reset() {
        if (!ready) return;
        var token = ++buildToken;
        buildChain(originalEvents).then(function (chain) {
          if (token !== buildToken) return;
          blocks = chain;
          renderBlocks();
          setBrokenFrom(null);
          setStatus(LEDGER_VALID_MESSAGE, 'ok');
        });
      }

      verifyBtn.addEventListener('click', verify);
      resetBtn.addEventListener('click', reset);

      buildChain(originalEvents.slice()).then(function (chain) {
        blocks = chain;
        ready = true;
        renderBlocks();
        verifyBtn.disabled = false;
        setStatus(LEDGER_VALID_MESSAGE, 'ok');
      });
    });
  }

  // ───────────────────────────────────────────────────
  //  Forecast lab
  // ───────────────────────────────────────────────────

  var FORECAST_YEARS = [2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026, 2027];
  var FORECAST_HISTORY = [62, 68, 71, 66, 78, 85, 92, 98];

  function forecast(container) {
    mountLab(container, 'forecast', function (rootEl) {
      var fireRun = createRunTracker('forecast');
      buildLabHeader(rootEl, {
        description: 'Adjust GDP growth, inflation and import demand to simulate a 2027 index forecast with an ±8% confidence band.',
        links: [
          { label: 'Open the live Streamlit app', href: 'https://ds-mini-project.streamlit.app' },
          { label: 'View the project on GitHub', href: 'https://github.com/laxmikhilnani20/DS_Mini_Project' }
        ]
      });

      var controls = el('div', 'lab-controls');
      var chartTitleId = nextId('lab-chart-title');

      function makeSlider(config) {
        var id = nextId('lab-forecast-' + config.key);
        var wrap = el('div', 'lab-control');
        var label = el('label', 'lab-label', config.label);
        label.setAttribute('for', id);
        wrap.appendChild(label);

        var line = el('div', 'lab-control-row');
        var input = el('input', 'lab-range');
        input.type = 'range';
        input.id = id;
        input.name = config.key;
        input.min = String(config.min);
        input.max = String(config.max);
        input.step = String(config.step);
        input.value = String(config.value);
        line.appendChild(input);

        var output = el('output', 'lab-value', String(config.value));
        output.setAttribute('for', id);
        line.appendChild(output);
        wrap.appendChild(line);
        controls.appendChild(wrap);

        return { input: input, output: output };
      }

      var gdp = makeSlider({ key: 'gdp', label: 'GDP growth', min: -2, max: 8, step: 0.5, value: 4.5 });
      var inflation = makeSlider({ key: 'inflation', label: 'Inflation', min: 0, max: 20, step: 0.5, value: 6 });
      var demand = makeSlider({ key: 'demand', label: 'Import demand', min: 50, max: 150, step: 5, value: 100 });
      rootEl.appendChild(controls);

      var readoutWrap = el('div', 'lab-readout-wrap');
      var readout = el('span', 'lab-readout', '—');
      readout.setAttribute('aria-live', 'polite');
      var readoutLabel = el('span', 'lab-readout-label', '2027 forecast index');
      var bandLabel = el('span', 'lab-band-label', '±8% band');
      readoutWrap.appendChild(readout);
      readoutWrap.appendChild(readoutLabel);
      readoutWrap.appendChild(bandLabel);
      rootEl.appendChild(readoutWrap);

      var chartWrap = el('div', 'lab-chart-wrap');
      rootEl.appendChild(chartWrap);

      var chips = el('div', 'lab-chips');
      ['Random Forest', 'Gradient Boosting', 'XGBoost', 'Ridge', 'SVR', '+30 more'].forEach(function (name) {
        chips.appendChild(el('span', 'lab-chip', name));
      });
      rootEl.appendChild(chips);

      rootEl.appendChild(el('p', 'lab-note', 'Illustrative simplified model — the full project is on Streamlit.'));

      function currentValues() {
        return {
          gdp: Number(gdp.input.value),
          inflation: Number(inflation.input.value),
          demand: Number(demand.input.value)
        };
      }

      function createChart(values) {
        var value = forecastValue(values);
        var low = value * 0.92;
        var high = value * 1.08;
        var width = 560;
        var height = 240;
        var padLeft = 46;
        var padRight = 26;
        var padTop = 22;
        var padBottom = 34;
        var plotW = width - padLeft - padRight;
        var plotH = height - padTop - padBottom;
        var maxVal = Math.max.apply(null, FORECAST_HISTORY.concat([high, value]));
        var yMax = Math.max(120, Math.ceil((maxVal * 1.08) / 10) * 10);
        var count = FORECAST_HISTORY.length + 1;

        function x(i) {
          return padLeft + (plotW * i) / (count - 1);
        }

        function y(v) {
          return padTop + plotH * (1 - v / yMax);
        }

        var svg = svgEl('svg', {
          'class': 'lab-chart',
          viewBox: '0 0 ' + width + ' ' + height,
          role: 'img',
          'aria-labelledby': chartTitleId
        });
        svg.appendChild(svgEl('title', { id: chartTitleId },
          'Illustrative 2019–2027 index with a 2027 forecast of ' + value.toFixed(1) + ' and a ±8% band'));

        [0, yMax / 2, yMax].forEach(function (tick) {
          var gy = y(tick);
          svg.appendChild(svgEl('line', {
            'class': 'lab-grid',
            x1: padLeft, y1: gy, x2: width - padRight, y2: gy
          }));
          svg.appendChild(svgEl('text', {
            'class': 'lab-axis-text',
            x: padLeft - 8, y: gy + 4, 'text-anchor': 'end'
          }, String(Math.round(tick))));
        });

        FORECAST_YEARS.forEach(function (year, i) {
          svg.appendChild(svgEl('text', {
            'class': 'lab-axis-text',
            x: x(i), y: height - 10, 'text-anchor': 'middle'
          }, String(year)));
        });

        var bandTop = y(high);
        var bandBottom = y(low);
        svg.appendChild(svgEl('rect', {
          'class': 'lab-band',
          x: x(count - 1) - 10,
          y: bandTop,
          width: 20,
          height: Math.max(2, bandBottom - bandTop),
          rx: 4
        }));

        var points = FORECAST_HISTORY.map(function (v, i) {
          return x(i) + ',' + y(v);
        }).join(' ');
        svg.appendChild(svgEl('polyline', { 'class': 'lab-line', points: points }));

        var lastHistoryIndex = FORECAST_HISTORY.length - 1;
        svg.appendChild(svgEl('line', {
          'class': 'lab-line lab-line-forecast',
          x1: x(lastHistoryIndex),
          y1: y(FORECAST_HISTORY[lastHistoryIndex]),
          x2: x(count - 1),
          y2: y(value)
        }));

        FORECAST_HISTORY.forEach(function (v, i) {
          svg.appendChild(svgEl('circle', {
            'class': 'lab-point',
            cx: x(i), cy: y(v), r: 3.5
          }));
        });

        svg.appendChild(svgEl('circle', {
          'class': 'lab-point lab-point-forecast',
          cx: x(count - 1), cy: y(value), r: 5.5
        }));
        svg.appendChild(svgEl('text', {
          'class': 'lab-point-label',
          x: x(count - 1) - 8, y: y(value) - 12, 'text-anchor': 'end'
        }, value.toFixed(1)));

        return svg;
      }

      function update() {
        var values = currentValues();
        var value = forecastValue(values);
        gdp.output.textContent = values.gdp.toFixed(1);
        inflation.output.textContent = values.inflation.toFixed(1);
        demand.output.textContent = String(Math.round(values.demand));
        readout.textContent = value.toFixed(1);
        bandLabel.textContent = '±8% band: ' + (value * 0.92).toFixed(1) + ' – ' + (value * 1.08).toFixed(1);
        clearNode(chartWrap);
        chartWrap.appendChild(createChart(values));
      }

      function onInput() {
        update();
        fireRun();
      }

      [gdp.input, inflation.input, demand.input].forEach(function (input) {
        input.addEventListener('input', onInput);
        input.addEventListener('change', onInput);
      });

      update();
    });
  }

  // ───────────────────────────────────────────────────
  //  ALPR lab
  // ───────────────────────────────────────────────────

  var ALPR_DEFAULT_PLATE = 'MH 31 AB 2024';

  function alpr(container) {
    mountLab(container, 'alpr', function (rootEl) {
      var fireRun = createRunTracker('alpr');
      buildLabHeader(rootEl, {
        description: 'Simulate license plate detection and OCR. Increase the motion blur to see the confidence drop and characters become unreadable.',
        links: [{
          label: 'View License Plate Detection on GitHub',
          href: 'https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection'
        }]
      });

      var stage = el('div', 'alpr-stage');
      var svg = svgEl('svg', {
        'class': 'alpr-plate',
        viewBox: '0 0 360 200',
        role: 'img',
        'aria-label': 'Simulated license plate with a detection box'
      });
      svg.appendChild(svgEl('rect', {
        'class': 'alpr-stage-bg',
        x: 0, y: 0, width: 360, height: 200, rx: 12
      }));
      svg.appendChild(svgEl('rect', {
        'class': 'alpr-plate-body',
        x: 30, y: 64, width: 300, height: 72, rx: 8
      }));
      svg.appendChild(svgEl('rect', {
        'class': 'alpr-plate-border',
        x: 38, y: 72, width: 284, height: 56, rx: 4
      }));
      var plateTextEl = svgEl('text', {
        'class': 'alpr-plate-text',
        x: 180, y: 108, 'text-anchor': 'middle'
      }, ALPR_DEFAULT_PLATE);
      svg.appendChild(plateTextEl);
      svg.appendChild(svgEl('rect', {
        'class': 'alpr-box',
        x: 22, y: 56, width: 316, height: 88, rx: 8
      }));
      stage.appendChild(svg);
      rootEl.appendChild(stage);

      var controls = el('div', 'lab-controls');
      var plateId = nextId('lab-alpr-plate');
      var blurId = nextId('lab-alpr-blur');

      var plateWrap = el('div', 'lab-control');
      var plateLabel = el('label', 'lab-label', 'License plate text');
      plateLabel.setAttribute('for', plateId);
      plateWrap.appendChild(plateLabel);
      var plateInput = el('input', 'lab-input');
      plateInput.type = 'text';
      plateInput.id = plateId;
      plateInput.maxLength = 13;
      plateInput.autocomplete = 'off';
      plateInput.spellcheck = false;
      plateInput.value = ALPR_DEFAULT_PLATE;
      plateWrap.appendChild(plateInput);
      controls.appendChild(plateWrap);

      var blurWrap = el('div', 'lab-control');
      var blurLabel = el('label', 'lab-label', 'Motion blur');
      blurLabel.setAttribute('for', blurId);
      blurWrap.appendChild(blurLabel);
      var blurRow = el('div', 'lab-control-row');
      var blurInput = el('input', 'lab-range');
      blurInput.type = 'range';
      blurInput.id = blurId;
      blurInput.min = '0';
      blurInput.max = '1';
      blurInput.step = '0.05';
      blurInput.value = '0.1';
      blurRow.appendChild(blurInput);
      var blurOutput = el('output', 'lab-value', '0.10');
      blurOutput.setAttribute('for', blurId);
      blurRow.appendChild(blurOutput);
      blurWrap.appendChild(blurRow);
      controls.appendChild(blurWrap);
      rootEl.appendChild(controls);

      var actions = el('div', 'lab-actions');
      var runBtn = el('button', 'lab-btn lab-btn-primary', 'Run detection');
      runBtn.type = 'button';
      actions.appendChild(runBtn);
      rootEl.appendChild(actions);

      var readouts = el('div', 'lab-readouts');
      var confCard = el('div', 'lab-readout-card');
      confCard.appendChild(el('span', 'lab-readout-label', 'Confidence'));
      var confidenceEl = el('strong', 'alpr-confidence', '—');
      confCard.appendChild(confidenceEl);
      var confidenceScoreEl = el('span', 'alpr-confidence-score', '');
      confCard.appendChild(confidenceScoreEl);
      var confTrack = el('span', 'lab-bar');
      var confFill = el('span', 'lab-bar-fill');
      confTrack.appendChild(confFill);
      confCard.appendChild(confTrack);
      readouts.appendChild(confCard);

      var ocrCard = el('div', 'lab-readout-card');
      ocrCard.appendChild(el('span', 'lab-readout-label', 'OCR readout'));
      var ocrEl = el('code', 'alpr-ocr', '—');
      ocrCard.appendChild(ocrEl);
      readouts.appendChild(ocrCard);
      rootEl.appendChild(readouts);

      var warning = el('p', 'alpr-warning');
      warning.setAttribute('role', 'alert');
      warning.hidden = true;
      rootEl.appendChild(warning);

      var scanTimer = null;

      function refresh() {
        var raw = plateInput.value;
        var blur = Number(blurInput.value);
        var display = raw.trim().toUpperCase();
        plateTextEl.textContent = display || '—';

        var confidence = alprConfidence(blur);
        var read = alprRead(raw, blur);
        var percentage = Math.round(confidence * 100);

        blurOutput.textContent = blur.toFixed(2);
        confidenceEl.textContent = percentage + '%';
        confidenceScoreEl.textContent = 'score ' + confidence.toFixed(2);
        confFill.style.width = percentage + '%';
        ocrEl.textContent = read || '—';

        if (confidence < 0.6) {
          warning.hidden = false;
          warning.textContent = 'Low confidence — motion blur is too high for a reliable OCR read. Reduce blur and run detection again.';
        } else {
          warning.hidden = true;
          warning.textContent = '';
        }
      }

      function animateDetection() {
        if (scanTimer !== null) {
          clearTimeout(scanTimer);
          scanTimer = null;
        }
        svg.classList.remove('is-scanning');
        if (prefersReducedMotion()) return;
        // Force a reflow so the animation restarts on repeated runs.
        void svg.getBoundingClientRect();
        svg.classList.add('is-scanning');
        scanTimer = setTimeout(function () {
          if (!rootEl.isConnected) {
            scanTimer = null;
            return;
          }
          svg.classList.remove('is-scanning');
          scanTimer = null;
        }, 750);
      }

      function runDetection() {
        fireRun();
        refresh();
        animateDetection();
      }

      runBtn.addEventListener('click', runDetection);

      plateInput.addEventListener('input', function () {
        refresh();
        fireRun();
      });

      blurInput.addEventListener('input', function () {
        refresh();
        fireRun();
      });

      refresh();
    });
  }

  // ───────────────────────────────────────────────────
  //  Exports + auto-mount
  // ───────────────────────────────────────────────────

  var LABS = {
    rag: rag,
    ledger: ledger,
    forecast: forecast,
    alpr: alpr
  };

  var LOGIC = {
    sha256Hex: sha256Hex,
    sha256Sync: sha256Sync,
    buildChain: buildChain,
    verifyChain: verifyChain,
    forecastValue: forecastValue,
    alprConfidence: alprConfidence,
    alprRead: alprRead,
    rankChunks: rankChunks,
    RAG_CHUNKS: RAG_CHUNKS
  };

  root.PORTFOLIO_LABS = LABS;
  root.PORTFOLIO_LAB_LOGIC = LOGIC;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      sha256Hex: sha256Hex,
      sha256Sync: sha256Sync,
      buildChain: buildChain,
      verifyChain: verifyChain,
      forecastValue: forecastValue,
      alprConfidence: alprConfidence,
      alprRead: alprRead,
      rankChunks: rankChunks,
      RAG_CHUNKS: RAG_CHUNKS,
      rag: rag,
      ledger: ledger,
      forecast: forecast,
      alpr: alpr
    };
  }

  function scanAndMount() {
    if (typeof document === 'undefined') return;
    var nodes = document.querySelectorAll('.case-lab[data-lab]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getAttribute('data-lab-mounted') === 'true') continue;
      var name = node.getAttribute('data-lab');
      if (name && typeof LABS[name] === 'function') {
        LABS[name](node);
      }
    }
  }

  if (typeof document !== 'undefined') {
    scanAndMount();
    if (typeof root.onSectionsLoaded === 'function') {
      root.onSectionsLoaded(scanAndMount);
    } else if (typeof document.addEventListener === 'function') {
      document.addEventListener('sectionsLoaded', scanAndMount);
    }
  }
})(typeof window !== 'undefined' ? window : globalThis);
