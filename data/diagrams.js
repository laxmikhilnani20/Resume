/* Inline SVG architecture diagrams for case studies.
 * Exposes window.PORTFOLIO_DIAGRAMS = { name: () => svgString }.
 */
(function (root) {
  'use strict';

  var VIEW_W = 780;

  function esc(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function svg(name, title, width, height, inner) {
    return '<svg class="diagram" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-labelledby="dg-title-' + name + '" xmlns="http://www.w3.org/2000/svg">' +
      '<title id="dg-title-' + name + '">' + esc(title) + '</title>' +
      '<defs><marker id="dg-arrow-' + name + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)"/></marker></defs>' +
      inner + '</svg>';
  }

  function textLines(cx, cy, lines) {
    var out = '';
    var lineHeight = 16;
    var start = cy - ((lines.length - 1) * lineHeight) / 2;
    for (var i = 0; i < lines.length; i++) {
      var item = lines[i];
      var text = typeof item === 'string' ? item : item.t;
      var cls = typeof item === 'string' ? 'dg-text' : (item.cls || 'dg-text');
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

  // Grid of boxes (up to perRow per row) with arrows between neighbours and
  // wrap-around connectors that continue the flow from one row to the next.
  function grid(name, items, opts) {
    opts = opts || {};
    var width = opts.width || VIEW_W;
    var perRow = opts.perRow || Math.min(4, items.length);
    var boxW = opts.boxW != null ? opts.boxW : (perRow >= 4 ? 172 : 224);
    var gap = opts.gap != null ? opts.gap : (perRow >= 4 ? 20 : 24);
    var cols = Math.min(perRow, items.length);
    var startX = opts.startX != null ? opts.startX : Math.round((width - (cols * boxW + (cols - 1) * gap)) / 2);
    var y0 = opts.y0 != null ? opts.y0 : 32;
    var boxH = opts.boxH || 72;
    var rowGap = opts.rowGap != null ? opts.rowGap : 48;
    var accent = opts.accent || [];
    var danger = opts.danger || [];
    var rows = Math.ceil(items.length / perRow);
    var out = '';

    for (var r = 0; r < rows; r++) {
      var rowItems = items.slice(r * perRow, (r + 1) * perRow);
      var y = y0 + r * (boxH + rowGap);
      for (var i = 0; i < rowItems.length; i++) {
        var x = startX + i * (boxW + gap);
        var index = r * perRow + i;
        out += box(x, y, boxW, boxH, rowItems[i], accent.indexOf(index) !== -1, danger.indexOf(index) !== -1);
        if (i < rowItems.length - 1) {
          out += arrow(name, x + boxW, y + boxH / 2, x + boxW + gap - 2, y + boxH / 2);
        }
      }
      if (r < rows - 1) {
        var lastX = startX + (rowItems.length - 1) * (boxW + gap) + boxW / 2;
        var firstX = startX + boxW / 2;
        var midY = y + boxH + rowGap / 2;
        var nextY = y + boxH + rowGap;
        out += '<path class="dg-arrow" d="M ' + lastX + ' ' + (y + boxH) + ' L ' + lastX + ' ' + midY + ' L ' + firstX + ' ' + midY + ' L ' + firstX + ' ' + nextY + '" marker-end="url(#dg-arrow-' + name + ')"/>';
      }
    }
    return out;
  }

  var DIAGRAMS = {
    nhitRag: function () {
      var inner = grid('nhitRag', [
        ['Highway docs', 'contracts', 'regulations'],
        ['Ingest & chunk'],
        ['Embed'],
        ['Vector index'],
        ['Retrieve + rank'],
        ['LLM orchestration'],
        ['Validated', 'operational', 'metrics'],
        ['Power Automate', 'workflows']
      ], { accent: [7] });
      return svg('nhitRag', 'NHIT: domain-specific RAG pipeline with Power Automate', VIEW_W, 248, inner);
    },

    hclData: function () {
      var inner = grid('hclData', [
        ['Source systems'],
        ['Snowflake', 'staging'],
        ['Schemas &', 'warehouses'],
        ['PL/SQL procedures', '· triggers'],
        ['Python validation'],
        ['Production', 'datasets']
      ], { perRow: 3, accent: [5] });
      return svg('hclData', 'HCL: Snowflake data warehouse and validation pipeline', VIEW_W, 248, inner);
    },

    baseraaAlpr: function () {
      var name = 'baseraaAlpr';
      var inner = grid(name, [
        ['Camera / video'],
        ['Detect plate', '(YOLO)'],
        ['Crop +', 'preprocess'],
        ['OCR', '(Tesseract)'],
        ['Plate text'],
        ['PARKQ parking flow']
      ], { perRow: 3, accent: [5] });
      inner += labelStart(30, 256, 'Ad creatives');
      inner += box(30, 272, 224, 72, ['Product brief']);
      inner += arrow(name, 254, 308, 276, 308);
      inner += box(278, 272, 224, 72, ['Generative', 'ad creatives'], true);
      return svg(name, 'Baseraa: ANPR plate recognition and generative ad creatives', VIEW_W, 368, inner);
    },

    humanizeiq: function () {
      var name = 'humanizeiq';
      var inner = labelStart(30, 22, 'AI tutor');
      inner += grid(name, [
        ['Student'],
        ['3D AI tutor', '"Aura"'],
        ['Google GenAI Studio', '+ HF Transformers']
      ], { perRow: 3, accent: [1] });
      inner += labelStart(30, 148, 'Outreach');
      inner += grid(name, [
        ['Product +', 'LinkedIn profile'],
        ['Chained LLM', 'pipeline'],
        ['Tailored message'],
        ['Dify + n8n'],
        ['Outreach sent']
      ], { perRow: 3, y0: 160, accent: [4] });
      return svg(name, 'HumanizeIQ: 3D AI tutor and chained LLM outreach pipeline', VIEW_W, 376, inner);
    },

    infosysRag: function () {
      var inner = grid('infosysRag', [
        ['Legal documents'],
        ['Chunk + embed'],
        ['Vector', 'knowledge base'],
        ['Retriever'],
        ['Prompt + LLM'],
        ['Compliance check'],
        ['Streamlit UI']
      ], { accent: [6] });
      return svg('infosysRag', 'Infosys: RAG pipeline for legal and compliance documents', VIEW_W, 248, inner);
    },

    firstImpression: function () {
      var inner = grid('firstImpression', [
        ['Raw business data'],
        ['Python cleaning'],
        ['Snowflake'],
        ['Interactive', 'dashboards'],
        ['Business units']
      ], { perRow: 3, accent: [4] });
      return svg('firstImpression', 'First Impression: business analytics dashboard pipeline', VIEW_W, 248, inner);
    },

    metaCraftlab: function () {
      var inner = grid('metaCraftlab', [
        ['SvelteKit', 'components'],
        ['REST APIs'],
        ['Backend services']
      ], { perRow: 3, accent: [2] });
      inner += label(390, 132, 'Git workflow · Agile');
      return svg('metaCraftlab', 'Meta Craftlab: SvelteKit frontend and backend services', VIEW_W, 152, inner);
    },

    missingPerson: function () {
      var inner = grid('missingPerson', [
        ['IP cameras · RTSP'],
        ['Frame capture'],
        ['MTCNN face', 'detection'],
        ['FaceNet', 'embeddings'],
        ['Match vs', 'missing-person DB'],
        ['Alert + Flask', 'dashboard']
      ], { perRow: 3, accent: [5] });
      inner += label(638, 244, 'Dockerized · multi-threaded');
      return svg('missingPerson', 'Missing person identification: face detection, embeddings and matching', VIEW_W, 260, inner);
    },

    macroForecast: function () {
      var inner = grid('macroForecast', [
        ['African trade', 'datasets'],
        ['EDA & feature', 'engineering'],
        ['35+ ensemble', 'models'],
        ['Best model'],
        ['Streamlit app'],
        ['Scenario simulation']
      ], { perRow: 3, accent: [5] });
      return svg('macroForecast', 'Macro forecast: African trade data and ensemble models', VIEW_W, 248, inner);
    },

    complianceRag: function () {
      var inner = grid('complianceRag', [
        ['Legal documents'],
        ['Vector', 'knowledge base'],
        ['Retrieval'],
        ['Generation prompts'],
        ['Compliance answer'],
        ['Full-stack UI']
      ], { perRow: 3, accent: [5] });
      return svg('complianceRag', 'Compliance RAG: legal retrieval and answer generation', VIEW_W, 248, inner);
    },

    blockchainEvents: function () {
      var name = 'blockchainEvents';
      var inner = grid(name, [
        ['Event record'],
        ['Hash'],
        ['Block'],
        ['Chain'],
        ['Verify portal']
      ], { perRow: 3, accent: [4] });
      inner += labelStart(30, 256, 'Tampered path');
      inner += box(30, 272, 224, 72, ['Tampered record'], false, true);
      inner += arrow(name, 254, 308, 276, 308, true);
      inner += box(278, 272, 224, 72, ['Hash mismatch'], false, true);
      return svg(name, 'Blockchain event verification: hash chain and tamper detection', VIEW_W, 368, inner);
    },

    quizApp: function () {
      var inner = grid('quizApp', [
        ['React frontend'],
        ['REST API'],
        ['Python backend'],
        ['SQL schemas'],
        ['Live scoring +', 'leaderboards']
      ], { perRow: 3, accent: [4] });
      return svg('quizApp', 'Quiz app: React frontend, Python backend and live leaderboards', VIEW_W, 248, inner);
    },

    aiFinance: function () {
      var inner = grid('aiFinance', [
        ['AI models'],
        ['Trading & risk', 'signals'],
        ['Risk control'],
        ['Business outcomes']
      ], { y0: 44, accent: [3] });
      inner += '<path class="dg-arrow" d="M 678 116 C 678 172, 102 172, 102 120" marker-end="url(#dg-arrow-aiFinance)"/>';
      inner += label(390, 198, 'Governance feedback');
      return svg('aiFinance', 'AI finance: models, risk control and governance feedback', VIEW_W, 220, inner);
    },

    dewComputing: function () {
      var name = 'dewComputing';
      var y = 44;
      var h = 72;
      var w = 172;
      var gap = 20;
      var x0 = 16;
      var cy = y + h / 2;
      var items = [['Cloud'], ['Dew layer'], ['Edge'], ['IoT devices']];
      var inner = '';
      for (var i = 0; i < items.length; i++) {
        var x = x0 + i * (w + gap);
        inner += box(x, y, w, h, items[i], i === 1);
        if (i < items.length - 1) {
          inner += arrow(name, x + w, cy - 6, x + w + gap - 2, cy - 6);
          inner += arrow(name, x + w + gap, cy + 6, x + w + 2, cy + 6);
        }
      }
      return svg(name, 'Dew computing: cloud, dew layer, edge and IoT devices', VIEW_W, 160, inner);
    },

    eVoting: function () {
      var inner = grid('eVoting', [
        ['Voter'],
        ['Encrypted vote'],
        ['Distributed', 'ledger'],
        ['Consensus'],
        ['Verified tally']
      ], { perRow: 3, accent: [4] });
      return svg('eVoting', 'E-voting: encrypted vote, distributed ledger and verified tally', VIEW_W, 248, inner);
    },

    patentSecurity: function () {
      var inner = grid('patentSecurity', [
        ['Website traffic'],
        ['AI vulnerability', 'detection'],
        ['Threat', 'classification'],
        ['Automated', 'mitigation']
      ], { accent: [3] });
      return svg('patentSecurity', 'Patent: AI-driven web vulnerability detection and mitigation', VIEW_W, 140, inner);
    },

    educationPath: function () {
      var inner = grid('educationPath', [
        [{ t: '2022', cls: 'dg-label' }, 'B.Tech CSE'],
        [{ t: '2024', cls: 'dg-label' }, 'IEEE Vice Chair'],
        [{ t: '2025', cls: 'dg-label' }, 'CSI Lead'],
        [{ t: '2026', cls: 'dg-label' }, 'Graduate ·', 'CGPA 8.47']
      ], { accent: [3] });
      return svg('educationPath', 'Education and leadership path from 2022 to 2026', VIEW_W, 140, inner);
    },

    anpr: function () {
      var inner = grid('anpr', [
        ['Input frame'],
        ['YOLOv5 ONNX', 'plate detection'],
        ['Crop plate'],
        ['Preprocess'],
        ['Tesseract OCR'],
        ['Plate text']
      ], { perRow: 3, accent: [5] });
      return svg('anpr', 'ANPR: YOLOv5 ONNX plate detection and Tesseract OCR', VIEW_W, 248, inner);
    }
  };

  root.PORTFOLIO_DIAGRAMS = DIAGRAMS;
  if (typeof module !== 'undefined' && module.exports) module.exports = DIAGRAMS;
})(typeof window !== 'undefined' ? window : globalThis);
