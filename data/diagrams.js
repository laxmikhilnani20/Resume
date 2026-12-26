/* Inline SVG architecture diagrams for case studies.
 * Exposes window.PORTFOLIO_DIAGRAMS = { name: () => svgString }.
 */
(function (root) {
  'use strict';

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function svg(name, title, width, height, inner) {
    return '<svg class="diagram" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-labelledby="dg-title-' + name + '" xmlns="http://www.w3.org/2000/svg">' +
      '<title id="dg-title-' + name + '">' + title + '</title>' +
      '<defs><marker id="dg-arrow-' + name + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)"/></marker></defs>' +
      inner + '</svg>';
  }

  function textLines(cx, cy, lines) {
    var out = '';
    var lineHeight = 13;
    var start = cy - ((lines.length - 1) * lineHeight) / 2;
    for (var i = 0; i < lines.length; i++) {
      var item = lines[i];
      var text = typeof item === 'string' ? item : item.t;
      var cls = typeof item === 'string' ? 'dg-text' : (item.cls || 'dg-sub');
      out += '<text class="' + cls + '" x="' + cx + '" y="' + (start + i * lineHeight) + '" text-anchor="middle" dominant-baseline="middle">' + esc(text) + '</text>';
    }
    return out;
  }

  function box(x, y, w, h, lines, accent, danger) {
    var cls = 'dg-box' + (accent ? ' dg-box--accent' : '') + (danger ? ' dg-danger' : '');
    return '<rect class="' + cls + '" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6"/>' +
      textLines(x + w / 2, y + h / 2, lines);
  }

  function arrow(name, x1, y1, x2, y2, danger) {
    return '<path class="dg-arrow' + (danger ? ' dg-danger' : '') + '" d="M ' + x1 + ' ' + y1 + ' L ' + x2 + ' ' + y2 + '" marker-end="url(#dg-arrow-' + name + ')"/>';
  }

  function label(x, y, text) {
    return '<text class="dg-label" x="' + x + '" y="' + y + '" text-anchor="middle">' + esc(text) + '</text>';
  }

  function labelStart(x, y, text) {
    return '<text class="dg-label" x="' + x + '" y="' + y + '">' + esc(text) + '</text>';
  }

  // Horizontal chain of boxes with arrows between consecutive boxes.
  function chain(name, x0, y, w, h, gap, items, accentIndexes) {
    var out = '';
    for (var i = 0; i < items.length; i++) {
      var x = x0 + i * (w + gap);
      var accent = !!(accentIndexes && accentIndexes.indexOf(i) !== -1);
      out += box(x, y, w, h, items[i], accent);
      if (i < items.length - 1) {
        out += arrow(name, x + w, y + h / 2, x + w + gap - 2, y + h / 2);
      }
    }
    return out;
  }

  var DIAGRAMS = {
    nhitRag: function () {
      var inner = chain('nhitRag', 18, 68, 128, 76, 20, [
        ['Highway docs', 'contracts', 'regulations'],
        ['Ingest & chunk'],
        ['Embed'],
        ['Vector index'],
        ['Retrieve + rank'],
        ['LLM orchestration'],
        ['Validated', 'operational', 'metrics'],
        ['Power Automate', 'workflows']
      ], [7]);
      return svg('nhitRag', 'NHIT: domain-specific RAG pipeline with Power Automate', 1200, 210, inner);
    },

    hclData: function () {
      var inner = chain('hclData', 10, 68, 140, 76, 36, [
        ['Source systems'],
        ['Snowflake staging'],
        ['Schemas &', 'warehouses'],
        ['PL/SQL procedures', '· triggers'],
        ['Python validation'],
        ['Production', 'datasets']
      ], [5]);
      return svg('hclData', 'HCL: Snowflake data warehouse and validation pipeline', 1040, 210, inner);
    },

    baseraaAlpr: function () {
      var inner = chain('baseraaAlpr', 30, 52, 150, 68, 32, [
        ['Camera / video'],
        ['Detect plate', '(YOLO)'],
        ['Crop +', 'preprocess'],
        ['OCR', '(Tesseract)'],
        ['Plate text'],
        ['PARKQ parking flow']
      ], [5]);
      inner += labelStart(30, 152, 'Ad creatives');
      inner += box(30, 166, 150, 60, ['Product brief']);
      inner += arrow('baseraaAlpr', 180, 196, 210, 196);
      inner += box(212, 166, 180, 60, ['Generative', 'ad creatives'], true);
      return svg('baseraaAlpr', 'Baseraa: ANPR plate recognition and generative ad creatives', 1120, 250, inner);
    },

    humanizeiq: function () {
      var inner = labelStart(30, 32, 'AI tutor');
      inner += chain('humanizeiq', 30, 46, 220, 68, 80, [
        ['Student'],
        ['3D AI tutor', '"Aura"'],
        ['Google GenAI Studio', '+ HF Transformers']
      ], [1]);
      inner += labelStart(30, 152, 'Outreach');
      inner += chain('humanizeiq', 30, 166, 176, 68, 34, [
        ['Product +', 'LinkedIn profile'],
        ['Chained LLM', 'pipeline'],
        ['Tailored message'],
        ['Dify + n8n'],
        ['Outreach sent']
      ], [4]);
      return svg('humanizeiq', 'HumanizeIQ: 3D AI tutor and chained LLM outreach pipeline', 1080, 270, inner);
    },

    infosysRag: function () {
      var inner = chain('infosysRag', 14, 68, 132, 76, 28, [
        ['Legal documents'],
        ['Chunk + embed'],
        ['Vector', 'knowledge base'],
        ['Retriever'],
        ['Prompt + LLM'],
        ['Compliance check'],
        ['Streamlit UI']
      ], [6]);
      return svg('infosysRag', 'Infosys: RAG pipeline for legal and compliance documents', 1120, 210, inner);
    },

    firstImpression: function () {
      var inner = chain('firstImpression', 20, 68, 160, 76, 40, [
        ['Raw business data'],
        ['Python cleaning'],
        ['Snowflake'],
        ['Interactive', 'dashboards'],
        ['Business units']
      ], [4]);
      return svg('firstImpression', 'First Impression: business analytics dashboard pipeline', 1000, 210, inner);
    },

    metaCraftlab: function () {
      var inner = chain('metaCraftlab', 40, 60, 220, 76, 80, [
        ['SvelteKit', 'components'],
        ['REST APIs'],
        ['Backend services']
      ], [2]);
      inner += label(600, 172, 'Git workflow · Agile');
      return svg('metaCraftlab', 'Meta Craftlab: SvelteKit frontend and backend services', 900, 220, inner);
    },

    missingPerson: function () {
      var inner = chain('missingPerson', 34, 56, 152, 76, 28, [
        ['IP cameras · RTSP'],
        ['Frame capture'],
        ['MTCNN face', 'detection'],
        ['FaceNet', 'embeddings'],
        ['Match vs', 'missing-person DB'],
        ['Alert + Flask', 'dashboard']
      ], [5]);
      inner += label(1010, 160, 'Dockerized · multi-threaded');
      return svg('missingPerson', 'Missing person identification: face detection, embeddings and matching', 1120, 200, inner);
    },

    macroForecast: function () {
      var inner = chain('macroForecast', 20, 68, 150, 76, 36, [
        ['African trade', 'datasets'],
        ['EDA & feature', 'engineering'],
        ['35+ ensemble', 'models'],
        ['Best model'],
        ['Streamlit app'],
        ['Scenario simulation']
      ], [5]);
      return svg('macroForecast', 'Macro forecast: African trade data and ensemble models', 1120, 210, inner);
    },

    complianceRag: function () {
      var inner = chain('complianceRag', 10, 68, 150, 76, 36, [
        ['Legal documents'],
        ['Vector', 'knowledge base'],
        ['Retrieval'],
        ['Generation prompts'],
        ['Compliance answer'],
        ['Full-stack UI']
      ], [5]);
      return svg('complianceRag', 'Compliance RAG: legal retrieval and answer generation', 1100, 210, inner);
    },

    blockchainEvents: function () {
      var inner = chain('blockchainEvents', 40, 56, 140, 64, 30, [
        ['Event record'],
        ['Hash'],
        ['Block'],
        ['Chain'],
        ['Verify portal']
      ], [4]);
      inner += labelStart(40, 160, 'Tampered path');
      inner += box(40, 174, 140, 56, ['Tampered record'], false, true);
      inner += arrow('blockchainEvents', 180, 202, 208, 202, true);
      inner += box(210, 174, 140, 56, ['Hash mismatch'], false, true);
      return svg('blockchainEvents', 'Blockchain event verification: hash chain and tamper detection', 960, 250, inner);
    },

    quizApp: function () {
      var inner = chain('quizApp', 20, 68, 160, 76, 40, [
        ['React frontend'],
        ['REST API'],
        ['Python backend'],
        ['SQL schemas'],
        ['Live scoring +', 'leaderboards']
      ], [4]);
      return svg('quizApp', 'Quiz app: React frontend, Python backend and live leaderboards', 1000, 210, inner);
    },

    aiFinance: function () {
      var inner = chain('aiFinance', 40, 56, 170, 70, 55, [
        ['AI models'],
        ['Trading & risk', 'signals'],
        ['Risk control'],
        ['Business outcomes']
      ], [3]);
      inner += '<path class="dg-arrow" d="M 800 126 C 800 192, 125 192, 125 128" marker-end="url(#dg-arrow-aiFinance)"/>';
      inner += label(462, 202, 'Governance feedback');
      return svg('aiFinance', 'AI finance: models, risk control and governance feedback', 960, 220, inner);
    },

    dewComputing: function () {
      var name = 'dewComputing';
      var xs = [35, 275, 515, 755];
      var w = 170;
      var h = 76;
      var y = 68;
      var cy = y + h / 2;
      var items = [['Cloud'], ['Dew layer'], ['Edge'], ['IoT devices']];
      var inner = '';
      for (var i = 0; i < items.length; i++) {
        inner += box(xs[i], y, w, h, items[i], i === 1);
        if (i < items.length - 1) {
          var left = xs[i] + w;
          var right = xs[i + 1];
          inner += arrow(name, left, cy - 6, right - 2, cy - 6);
          inner += arrow(name, right, cy + 6, left + 2, cy + 6);
        }
      }
      return svg(name, 'Dew computing: cloud, dew layer, edge and IoT devices', 960, 210, inner);
    },

    eVoting: function () {
      var inner = chain('eVoting', 20, 68, 160, 76, 40, [
        ['Voter'],
        ['Encrypted vote'],
        ['Distributed', 'ledger'],
        ['Consensus'],
        ['Verified tally']
      ], [4]);
      return svg('eVoting', 'E-voting: encrypted vote, distributed ledger and verified tally', 1000, 210, inner);
    },

    patentSecurity: function () {
      var inner = chain('patentSecurity', 30, 68, 180, 76, 60, [
        ['Website traffic'],
        ['AI vulnerability', 'detection'],
        ['Threat', 'classification'],
        ['Automated', 'mitigation']
      ], [3]);
      return svg('patentSecurity', 'Patent: AI-driven web vulnerability detection and mitigation', 960, 210, inner);
    },

    educationPath: function () {
      var inner = chain('educationPath', 30, 68, 200, 76, 40, [
        [{ t: '2022', cls: 'dg-label' }, 'B.Tech CSE'],
        [{ t: '2024', cls: 'dg-label' }, 'IEEE Vice Chair'],
        [{ t: '2025', cls: 'dg-label' }, 'CSI Lead'],
        [{ t: '2026', cls: 'dg-label' }, 'Graduate · CGPA 8.47']
      ], [3]);
      return svg('educationPath', 'Education and leadership path from 2022 to 2026', 980, 210, inner);
    },

    anpr: function () {
      var inner = chain('anpr', 10, 68, 150, 76, 32, [
        ['Input frame'],
        ['YOLOv5 ONNX', 'plate detection'],
        ['Crop plate'],
        ['Preprocess'],
        ['Tesseract OCR'],
        ['Plate text']
      ], [5]);
      return svg('anpr', 'ANPR: YOLOv5 ONNX plate detection and Tesseract OCR', 1080, 210, inner);
    }
  };

  root.PORTFOLIO_DIAGRAMS = DIAGRAMS;
  if (typeof module !== 'undefined' && module.exports) module.exports = DIAGRAMS;
})(typeof window !== 'undefined' ? window : globalThis);
