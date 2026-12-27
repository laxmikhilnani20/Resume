# Design: Playable Portfolio + Ask Laxmi Assistant (Editorial Lab)

Date: 2026-12-26
Repo: `/Users/laxmikhilnani/Documents/Resume` (main checkout)
Implementation worktree: `/Users/laxmikhilnani/.local/share/opencode/worktree/39ad2e/playable-portfolio` (branch `feat/playable-portfolio`)
Base commit: `e4ca4f4 feat: editorial refresh, detail dialog, resume rename and updated content` (on `dev`, parent `9215b14`)

## 1. Intent and why

Laxmi Khilnani's personal portfolio (`laxmi.dev`) is shown to HR and to anyone watching her present it. Today it is a static, editorial, "click to reveal" document. The goal is to make visitors stay longer, interact repeatedly, and remember her — while making the site beautiful and personal, and bringing it fully in line with her latest resume.

This is a project-sized change: full design + implementation plan + staged build.

## 2. Goals

- **Playable**: 4 client-side interactive labs embedded in project case studies.
- **Real depth**: every project, experience role, research paper, patent, education entry, leadership role, volunteering entry and about card opens a full case study with context, inline SVG architecture diagrams, metrics, stack, links and proofs.
- **Guided engagement**: guided tour, command palette, and exploration progress (localStorage) with a completion CTA.
- **"Ask Laxmi" local assistant**: curated knowledge base, keyword matching, links into the site; no LLM, no network calls.
- **Data Analyst as a first-class identity** everywhere (hero, title/meta, about, skills, footer, case studies).
- **Content aligned to the latest resume** and the decisions in §6.
- **Editorial Lab look**: paper/ink editorial typography, dark mode toggle, motion, accessible interactions.
- **Static & robust**: no backend, no build step, no npm runtime dependencies; works on GitHub Pages, the Docker/nginx image, and `file://`.

## 3. Non-goals / anti-goals

- No backend, serverless functions, LLM API keys, or per-message cost.
- No analytics, tracking, or data leaving the browser.
- No build step, framework, or runtime npm dependency (vanilla HTML/CSS/JS stays).
- No invented metrics or fabricated claims; labs are labelled simulations.
- No removal of existing certificates, PDF proofs, or working interactions.
- No sound effects.
- Failure looks like: an HR visitor blocked by a modal/chat, slow load, broken PDF links, or claims that conflict with the resume.

## 4. Constraints (current repo reality)

- Static site. `index.html` loads `style.css`, `portfolio-refresh.css` and previously `script.js` + `portfolio-refresh.js`.
- `script.js` (1,609 lines): section loader fetches 12 files from `sections/*.html` into `#mainContent` and dispatches a `sectionsLoaded` event; all features register inside `document.addEventListener('sectionsLoaded', ...)`. `file://` is supported via synchronous XHR — must not break.
- Sections and ids (in order): `home` (hero), `about`, `skills`, `experience`, `projects`, `research`, `education`, `achievements`, `leadership`, `certificates`, `volunteering`, `contact`.
- Existing components: theme logic (button hidden), mobile nav, smooth scroll, scroll-spy, scroll-to-top, simulated contact form, role typewriter (`#roleCycler`), stat counters, button ripple, certificate filter + PDF modal (`#pdfModal`), skill proof modal (`#skillModal` + `skillProofs` map with 44 keys covering all 40 current tags), Esc/outside-click close.
- `portfolio-refresh.js` (38 lines): adds "Explore details  +" buttons to `.project-card, .timeline-content, .research-card, .about-card, .leadership-card, .volunteering-card` and clones the card into `<dialog id="detailDialog">`.
- `portfolio-refresh.css` (77 lines): editorial light theme; line 12 hides `#themeToggle`; `:root, [data-theme="dark"]` forces the light palette, so dark mode cannot work.
- Known defects to fix:
  - `script.js` ~line 484: `keydown` handler calls `e.preventDefault()` for every Enter key outside textareas — breaks any new input (palette, assistant).
  - `.fade-in` has no reveal behavior; timeline items are hidden inline until a scroll event (`script.js` ~336–361).
  - `skillProofs` has no entries for the new resume skills; opening them shows an empty modal.
  - `skillProofs["IoT"]` has `file: "proofs/AI and Blockchain.pdf"` (double prefix → `proofs/proofs/...`).
  - Hero stat says `200+` CSI students while `sections/leadership.html` says `300+`.
  - `sections/certificates.html` subtitle says "every one backed by a PDF" though AWS/IBM cards will have no PDF.
- Hosting: GitHub Pages (`CNAME` = `laxmi.dev`) and `Dockerfile` (nginx:alpine, static) + `nginx.conf`. No server-side code. `.dockerignore` exists.
- Fonts: Plus Jakarta Sans + Inter via Google Fonts in `style.css` line 1.
- Proof PDFs live in `proofs/` (23 PDFs + `.DS_Store`). `Proof Submission - Laxmi/` is gitignored duplicates (4 deleted duplicate files were committed as deleted in `e4ca4f4`; identical copies remain in `proofs/`).
- Committed baseline `e4ca4f4` contains: untracked→tracked `portfolio-refresh.css`, `portfolio-refresh.js`, `Laxmi_Khilnani_Resume.pdf` (renamed from `Laxmi_khilnani_resume (2).pdf`), modified `index.html`, `script.js`, `sections/{about,education,experience,hero,skills}.html`, 4 deleted duplicate PDFs.

## 5. Approaches considered

- **A. Deep Dossier** (content-first): case studies + diagrams + polish.
- **B. Playable Portfolio** (A + labs + tour + palette + progress) — recommended.
- **C. AI Concierge** (A + "Ask Laxmi" chat).

Laxmi chose **B and C**, so the design is A + B + C.

- Look options: (1) **Editorial Lab** ← chosen, (2) Dark AI Lab.
- Assistant options: (a) **Local assistant** ← chosen, (b) Real LLM via serverless, (c) Hybrid.

## 6. Decisions made by Laxmi (source of truth; override anything else)

| Topic | Decision |
|---|---|
| Look | Editorial Lab (option 1) with a dark mode toggle |
| Assistant | Local assistant — no LLM, no API key |
| CSI students | **200+** |
| IEEE "+40% participation" | Include (it is in the latest resume) |
| Meta Craftlab role | Keep on site |
| Patent | Include; status **published** — "System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation" |
| AWS Certified AI Practitioner | Include with verify link `https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url` |
| IBM Data Science Professional | Mention the name only — no verify link, no PDF proof |
| Blockchain project | Keep existing site wording ("Blockchain Event Verification") and current repo link `https://github.com/laxmikhilnani20/Code_bros_unstop_web3` |
| Résumé | File named `Laxmi_Khilnani_Resume.pdf`; add Download Résumé buttons |
| Working-tree refresh | Preserved (committed as `e4ca4f4`) and used as the base |

## 7. The design

### 7.1 Identity & content updates

- `<title>Laxmi Khilnani — AI Engineer &amp; Data Analyst</title>`.
- Meta description includes "AI Engineer, Data Analyst and Researcher"; meta keywords include `Data Analyst`.
- Hero:
  - Eyebrow: `AI ENGINEER · DATA ANALYST · RESEARCHER`.
  - Role cycler (`#roleCycler`) roles: `["AI Engineer", "Data Analyst", "Full-Stack Developer", "Researcher"]`.
  - Actions: `Explore my work` (primary → `#projects`), `Download résumé` (secondary → `Laxmi_Khilnani_Resume.pdf`, `download`), `Let's connect` (secondary → `#contact`); plus text link `#startTourLink` "Take the 2-minute tour →".
  - Note: `Graduate Engineer Trainee · National Highways Infra Trust · Nagpur, India`.
  - Stats: `8.47` CGPA / 10.0 · `6+` Engineering roles · `3` Research publications · `200+` Students reached as CSI lead.
- About:
  - Card 1 ("Innovation-Driven Builder"): mention AI Engineer + Data Analyst + researcher; CGPA 8.47; 3 IEEE publications + 1 published patent.
  - Card 2 ("Technical Depth"): include `AWS Certified AI Practitioner` and `IBM Data Science Professional`; current NHIT role.
  - Card 3 ("Leadership & Impact"): CSI Lead & IEEE Vice Chair; Best Student Award AY 2025–26; 120+ volunteering hours.
- Skills: new tags/groups (§7.4).
- Experience: keep 7 roles incl. Meta Craftlab; NHIT, HCL dates and HumanizeIQ location already updated in `e4ca4f4`.
- Research: 3 papers + a 4th card for the **patent** (`Patent · Published`, SIT Nagpur, inventors Laxmi Khilnani, Dr. Latika Pinjarkar, Abbas Jabalpurwala, Abdullah Master as listed on SIT Nagpur's patents page).
- Achievements: mention the published patent, AWS AI Practitioner, IBM Data Science Professional.
- Leadership: `300+` → `200+`; add `+40%` for IEEE Vice Chair.
- Certificates: add AWS Certified AI Practitioner card (verify link, no PDF) and IBM Data Science Professional card (no verify, no PDF); update subtitle.
- Contact: add a Résumé item linking to `Laxmi_Khilnani_Resume.pdf`.
- Footer: tagline `AI Engineer · Data Analyst · Full-Stack Developer`; add `Download résumé` link in the Connect list.
- `_config.yml`: title `Laxmi Khilnani — AI Engineer & Data Analyst`.

### 7.2 Case studies — ids, schema, behaviour

**Ids (24):**

Projects (6): `project:missing-person`, `project:macro-forecast`, `project:compliance-checker`, `project:blockchain-verification`, `project:license-plate`, `project:quiz-app`
Experience (7): `experience:nhit`, `experience:hcl`, `experience:baseraa`, `experience:humanizeiq`, `experience:infosys`, `experience:first-impression`, `experience:meta-craftlab`
Research (3): `research:ai-finance`, `research:dew-computing`, `research:e-voting`
Patent (1): `patent:website-security`
Education (1): `education:sit`
Leadership (2): `leadership:csi`, `leadership:ieee`
Volunteering (1): `volunteering:kara`
About (3): `about:builder`, `about:technical`, `about:leadership`

**File:** `data/case-studies.js` → `window.PORTFOLIO_CASES` (and `module.exports` in Node).

**Schema (per case):**

```js
{
  id: "project:missing-person",
  kind: "project",              // project | experience | research | patent | education | leadership | volunteering | about
  title: "Real-Time Missing Person Detection",
  kicker: "Project · Computer Vision",
  summary: "One-line summary for palette/search previews.",
  meta: [ { label: "Role", value: "Project builder" } ],   // non-empty
  links: [ { label: "GitHub", href: "https://..." } ],    // optional
  stack: ["Python", "OpenCV"],                            // non-empty
  blocks: [ /* block objects, see below, at least 2 */ ]
}
```

**Block types:**

- `{ type: "prose", heading, text }`
- `{ type: "bullets", heading, items: [String, ...] }`
- `{ type: "diagram", heading, diagram: "<diagram name>", caption }` — diagram name must exist in `data/diagrams.js`.
- `{ type: "metrics", heading, items: [ { value, label }, ... ] }`
- `{ type: "lab", heading, lab: "rag" | "ledger" | "forecast" | "alpr" }`
- `{ type: "links", heading, items: [ { label, href } ] }`

Every case must have at least one `prose` or `bullets` block, no `TODO`/`Lorem ipsum`.

**Renderer:** `case-studies.js` (replaces `portfolio-refresh.js`; `index.html` script tag `portfolio-refresh.js` is removed and `case-studies.js` added). Exposes `window.PortfolioUI`:

- `openCase(id) -> boolean` — renders the case into `#detailDialog` (`<dialog>`), calls `showModal()`, sets `location.hash = "#case/" + id` (via `history.replaceState`), dispatches `portfolio:case-open` `{detail:{id}}`, stores opener focus target.
- `closeCase()` — closes dialog, strips `#case/...` from the URL, restores focus.
- `goTo(sectionId) -> boolean` — scrolls to section accounting for the 72px navbar.
- `toast(message, options)` — shows a message in `#toastRegion` for ~4s (`role="status"`).
- `getCaseIds() -> string[]` — case ids in definition order.
- `parseCaseHash(hash) -> string|null` — `"#case/project:missing-person"` → `"project:missing-person"`.
- `getCaseNeighbors(id) -> { prev, next }`.

Dialog structure: sticky header (`#detailKicker`, `#detailTitle`, close `#detailClose`), meta list, body (`#detailBody`), footer with previous/next buttons (`#detailPrev`, `#detailNext`) and a copy-link button (`#detailCopyLink`). Deep links: if `location.hash` starts with `#case/` on load, open that case after sections load; `hashchange` opens/closes accordingly. Backdrop click and Esc close (native dialog + click handling).

Card triggers: elements carry `data-case="<id>"`; on sections load, `case-studies.js` appends a `<button type="button" class="detail-trigger" data-case-trigger="<id>">Explore details <span aria-hidden="true">+</span></button>` to every `[data-case]` whose id exists in `PORTFOLIO_CASES`, and binds click → `PortfolioUI.openCase(id)`.

`data-case` placement:

| File | Element | Case id |
|---|---|---|
| `sections/about.html` | `.about-card.ac-1` | `about:builder` |
| `sections/about.html` | `.about-card.ac-2` | `about:technical` |
| `sections/about.html` | `.about-card.ac-3` | `about:leadership` |
| `sections/experience.html` | 7 `.timeline-content` in order | `experience:nhit`, `experience:hcl`, `experience:baseraa`, `experience:humanizeiq`, `experience:infosys`, `experience:first-impression`, `experience:meta-craftlab` |
| `sections/projects.html` | 6 `.project-card` in order | `project:missing-person`, `project:macro-forecast`, `project:compliance-checker`, `project:blockchain-verification`, `project:license-plate`, `project:quiz-app` |
| `sections/research.html` | 3 `.research-card` + new patent card | `research:ai-finance`, `research:dew-computing`, `research:e-voting`, `patent:website-security` |
| `sections/education.html` | `.edu-card` | `education:sit` |
| `sections/leadership.html` | 2 `.leadership-content` | `leadership:csi`, `leadership:ieee` |
| `sections/volunteering.html` | `.volunteering-content` | `volunteering:kara` |

### 7.3 Diagrams — `data/diagrams.js`

`window.PORTFOLIO_DIAGRAMS` (and `module.exports`) mapping name → `function () => svgString`. Every SVG: `viewBox`, `role="img"`, a `<title>`, unique element ids (e.g. marker ids prefixed with `dg-arrow-<name>`), colors via CSS custom properties (`--ink`, `--ink-2`, `--accent`, `--accent-soft`, `--line`, `--surface`), responsive width 100%.

Required names and node flows:

1. `nhitRag`: Highway docs · contracts · regulations → Ingest & chunk → Embed → Vector index → Retrieve + rank → LLM orchestration → Validated operational metrics → Power Automate workflows
2. `hclData`: Source systems → Snowflake staging → Schemas & warehouses → PL/SQL procedures · triggers → Python validation → Production datasets
3. `baseraaAlpr`: Camera / video → Detect plate (YOLO) → Crop + preprocess → OCR (Tesseract) → Plate text → PARKQ parking flow; branch: Product brief → Generative ad creatives
4. `humanizeiq`: Row 1: Student → 3D AI tutor "Aura" → Google GenAI Studio + HF Transformers. Row 2: Product + LinkedIn profile → Chained LLM pipeline → Tailored message → Dify + n8n → Outreach sent
5. `infosysRag`: Legal documents → Chunk + embed → Vector knowledge base → Retriever → Prompt + LLM → Compliance check → Streamlit UI
6. `firstImpression`: Raw business data → Python cleaning → Snowflake → Interactive dashboards → Business units
7. `metaCraftlab`: SvelteKit components → REST APIs → Backend services; label "Git workflow · Agile"
8. `missingPerson`: IP cameras · RTSP → Frame capture → MTCNN face detection → FaceNet embeddings → Match vs missing-person DB → Alert + Flask dashboard; label "Dockerized · multi-threaded"
9. `macroForecast`: African trade datasets → EDA & feature engineering → 35+ ensemble models → Best model → Streamlit app → Scenario simulation
10. `complianceRag`: Legal documents → Vector knowledge base → Retrieval → Generation prompts → Compliance answer → Full-stack UI
11. `blockchainEvents`: Event record → Hash → Block → Chain → Verify portal; branch: Tampered record → Hash mismatch
12. `quizApp`: React frontend → REST API → Python backend → SQL schemas → Live scoring + leaderboards
13. `aiFinance`: AI models → Trading & risk signals → Risk control → Business outcomes; plus Governance
14. `dewComputing`: Cloud ↔ Dew layer ↔ Edge ↔ IoT devices
15. `eVoting`: Voter → Encrypted vote → Distributed ledger → Consensus → Verified tally
16. `patentSecurity`: Website traffic → AI vulnerability detection → Threat classification → Automated mitigation
17. `educationPath`: 2022 B.Tech CSE → 2024 IEEE Vice Chair → 2025 CSI Lead → 2026 Graduate · CGPA 8.47
18. `anpr`: Input frame → YOLOv5 ONNX plate detection → Crop plate → Preprocess → Tesseract OCR → Plate text

### 7.4 Skills & certificates

**New skill tags** (existing 40 tags stay):

- Programming Languages: add `TypeScript`, `PL/SQL`.
- Web Development: add `REST APIs`.
- Database Management: add `Snowflake`.
- AI & Machine Learning: add `RAG Pipelines`, `Agentic Workflows`, `LLM Chaining`, `Prompt Engineering`, `Hugging Face Transformers`, `LangChain`, `Dify`, `n8n`.
- Tools & Platforms: add `GCP`, `Streamlit`.
- New card **"Data & Analytics"** (icon class `ic-cyan`): `SQL`, `PL/SQL`, `Pandas`, `NumPy`, `PowerBI`, `Tableau`, `Snowflake`, `Streamlit`, `Microsoft Excel`, `IBM SPSS`.
- Specializations unchanged.

**`skillProofs` entries for new tags** (each non-empty; backed by real evidence):

| Tag | Evidence |
|---|---|
| TypeScript | Meta Craftlab (SvelteKit front-end, JavaScript/TypeScript) — resume lists TypeScript as a language |
| PL/SQL | Cert: Oracle Database Foundations (`Oracle- database foundations.pdf`); Experience: HCL (PL/SQL procedures, functions, triggers) |
| RAG Pipelines | Cert: Infosys Springboard AI (`infosys.pdf`); Project: Compliance Checker; Experience: NHIT (domain-specific RAG pipelines), Infosys (legal compliance RAG) |
| Agentic Workflows | Experience: HumanizeIQ (multi-agent AI systems — 3D tutor, outreach bots; Dify, n8n, HF Transformers) |
| LLM Chaining | Experience: HumanizeIQ (chained LLM pipeline: product + LinkedIn profile → tailored message) |
| Prompt Engineering | Project: Compliance Checker (retrieval + generation prompts); Experience: NHIT (LLM orchestration), Infosys |
| Hugging Face Transformers | Cert: Machine Learning Specialization (`machine_learning_8HI3GLH0P7Q4.pdf`); Experience: HumanizeIQ (Project Aura) |
| LangChain | Project: Compliance Checker; Experience: Infosys |
| Dify | Experience: HumanizeIQ |
| n8n | Experience: HumanizeIQ |
| GCP | Cert: GDG Code Vipassana (`code_vipasana.pdf`); Experience: HumanizeIQ (Google GenAI Studio) |
| Snowflake | Experience: HCL (schema design, virtual warehouses, optimisation), First Impression (datasets + dashboards) |
| REST APIs | Project: Full-Stack Quiz Application; Experience: Meta Craftlab (frontend ↔ backend APIs) |
| Streamlit | Project: Compliance Checker; Project: Macro-Economic Predictive Engine |

Fix `skillProofs["IoT"].certificates[0].file`: `"proofs/AI and Blockchain.pdf"` → `"AI and Blockchain.pdf"`.

**Certificates (`sections/certificates.html`):**

- Add after ServiceNow CAD: card `cert-type-cert`, `data-title="AWS Certified AI Practitioner"`, `data-issuer="Amazon Web Services (AWS)"`, `data-verify="https://www.credly.com/badges/28deaea5-5c03-424c-8662-c705d5feebd3/public_url"`, **no** `data-pdf`; icon `fab fa-aws`; actions: only the Verify link.
- Add after IBM Python cert: card `cert-type-cert`, `data-title="IBM Data Science Professional"`, `data-issuer="IBM"`, **no** `data-verify`, **no** `data-pdf`; icon `fab fa-python`; no action buttons.
- Subtitle: "Official credentials, internships, awards, and paper presentations — backed by PDFs or verification links".
- All existing 20 `data-pdf` values must keep resolving to files in `proofs/`.

### 7.5 Interactive labs — `labs.js` (+ `interactive.css`)

Exports `window.PORTFOLIO_LABS = { rag, ledger, forecast, alpr }` (DOM mount functions taking a container element) and `window.PORTFOLIO_LAB_LOGIC` (also `module.exports`) with pure functions and sample data:

- `sha256Hex(text) -> Promise<string>` — hex SHA-256 via `crypto.subtle` with pure-JS fallback (works on `file://`).
- `buildChain(events) -> Promise<blocks>` — block `{ index (1-based), event, prevHash, hash }`, genesis `prevHash = "0000000000"`, `hash = sha256Hex(`${index}|${event}|${prevHash}`)`.
- `verifyChain(blocks) -> Promise<{valid, brokenAt}>` — checks prev-hash links and recomputed hashes; `brokenAt` is the 1-based index of the first broken block, else `null`.
- `forecastValue({gdp, inflation, demand}) -> number` — clamps gdp to [-2,8], inflation to [0,20], demand to [50,150]; returns `round1(100 * (1 + 0.04*gdp - 0.012*inflation) * (demand/100))`.
- `alprConfidence(blur) -> number` — `round2(clamp(0.99 - 0.6*blur, 0, 1))`.
- `alprRead(text, blur) -> string` — returns upper-trimmed text unchanged when `blur <= 0.45`; otherwise replaces some non-space characters with `?` deterministically (at least one when blur is high).
- `rankChunks(question, chunks) -> [{index, id, score}]` — lowercases question, counts matching keywords per chunk from `chunk.keywords`, sorts by score desc then index asc.
- `RAG_CHUNKS` — the 4 sample clauses used by the RAG lab (below).

Lab UI (all: framed block with a `INTERACTIVE SIMULATION` badge, short description, and a link to the real project; each fires `document.dispatchEvent(new CustomEvent('portfolio:lab-run', { detail: { lab: name } }))` on first run):

**RAG lab** (inside `project:compliance-checker`):
- 4 clauses:
  - `c1` Payment Terms: "The Client shall pay each invoice within 15 days of receipt. Late payments accrue interest at 1.5% per month." keywords: `payment, invoice, pay, due, late, interest, 15 days`
  - `c2` Data Protection: "The Provider shall process personal data only on documented instructions and shall notify the Client of any breach within 72 hours." keywords: `data, personal, breach, privacy, security, 72`
  - `c3` Termination: "Either party may terminate this Agreement on 30 days' written notice. Termination does not relieve the Client of fees already incurred." keywords: `termination, terminate, notice, end, cancel, 30 days`
  - `c4` Limitation of Liability: "Each party's aggregate liability is capped at the total fees paid in the 12 months preceding the claim. Liability for gross negligence is excluded from the cap." keywords: `liability, cap, damages, negligence, limit, risk`
- Question input + 3 suggested questions:
  - "What is the notice period for termination?" → "Either party may terminate with 30 days' written notice. [Clause 3]"
  - "When is payment due?" → "Invoices are payable within 15 days of receipt. [Clause 1]"
  - "What is the liability cap?" → "Liability is capped at the total fees paid in the previous 12 months. [Clause 4]"
- On Ask: animated steps `Retrieve → Rank → Generate` (~500ms each, skipped under reduced motion), top clauses with score bars, answer with citation; arbitrary questions fall back to "The most relevant clause is Clause N: …" using `rankChunks`.

**Ledger lab** (inside `project:blockchain-verification`):
- 3 blocks: `Tech Fest 2026 · Registration #1042`, `IEEE Workshop · Attendee #778`, `CSI Hackathon · Winner #204`.
- Shows truncated hashes and the prev-hash links; the Block 2 event text is editable; buttons `Verify chain` and `Reset`.
- Tampering with Block 2 and verifying → Block 2 and 3 marked broken, message e.g. `✗ Chain broken at Block 2 — stored hash no longer matches the event data.`; untouched → `✓ Chain valid — all 3 blocks match.` Uses `buildChain`/`verifyChain`.

**Forecast lab** (inside `project:macro-forecast`):
- Sliders: GDP growth (`-2..8`, step `0.5`, default `4.5`), Inflation (`0..20`, step `0.5`, default `6`), Import demand (`50..150`, step `5`, default `100`).
- SVG chart with fixed illustrative history (2019–2026: `62, 68, 71, 66, 78, 85, 92, 98`) + 2027 forecast point from `forecastValue` with a ±8% confidence band; readout of the forecast value; model chips `Random Forest · Gradient Boosting · XGBoost · Ridge · SVR · +30 more`; note "Illustrative simplified model — the full project is on Streamlit"; link `https://ds-mini-project.streamlit.app`.

**ALPR lab** (inside `project:license-plate`):
- Text input default `MH 31 AB 2024` (maxlength 13 — the default plate is 13 characters), blur slider `0..1` step `0.05` default `0.1`, `Run detection` button.
- SVG plate + animated detection box; readouts: confidence (`alprConfidence`) and OCR text (`alprRead`); warning when confidence < 0.6.

### 7.6 Command palette — `palette.js`

`window.PORTFOLIO_PALETTE = { open, close, toggle }` and pure `filterCommands(query, items)` (also `module.exports`).

- Opens with `⌘K`/`Ctrl+K`, `/` when focus is not in an input/textareas/contenteditable, or `#paletteTrigger` nav button.
- Items:
  - **Go to** — the 12 sections.
  - **Case studies** — all 24 (`PortfolioUI.openCase(id)`).
  - **Try** — the 4 labs (opens the owning project case).
  - **Actions** — Start the tour, Ask Laxmi, Download résumé (`Laxmi_Khilnani_Resume.pdf`), Toggle theme, Copy email, Open GitHub, Open LinkedIn, Open Google Scholar.
- `filterCommands(query, items)`: empty query returns all in order; otherwise match `label` (score 2) or `keywords` (score 1) case-insensitively, sorted score desc then original order.
- DOM: `<dialog id="paletteDialog">` with `<input id="paletteInput">` and `<ul id="paletteList" role="listbox">`; ArrowUp/ArrowDown/Enter/Escape; focus trap via native dialog; restore focus on close.

### 7.7 Guided tour — `tour.js`

`window.PORTFOLIO_TOUR = { start, stop, next, prev, steps }`; pure `module.exports = { STEPS, nextIndex, prevIndex, STEP_COUNT }`.

9 steps:
1. `home` — "Meet Laxmi"
2. `about` — "AI Engineer · Data Analyst · Researcher"
3. `experience` + open `experience:nhit` — "Current role: NHIT"
4. `projects` + open `project:missing-person` — "Real-time computer vision"
5. `projects` + open `project:compliance-checker` — "RAG compliance checker + lab"
6. `projects` + open `project:blockchain-verification` — "Tamper-proof events + lab"
7. `research` — "Research & patent"
8. `certificates` — "Certificates & proofs"
9. `contact` — "Get in touch · résumé"

UI: fixed bar `#tourBar` with text `Tour 3 of 9 · <title>`, buttons `#tourPrev`, `#tourNext`, `#tourExit`; ArrowLeft/ArrowRight/Escape shortcuts when the tour is active and focus is not in an input; each step scrolls to the section (`PortfolioUI.goTo`), opens the case if the step has one, closes it when the next step has none. Completing the last step fires `portfolio:tour-complete` and calls `PortfolioUI.toast`. Entry points: `#startTourLink` in the hero, palette action "Start the tour".

### 7.8 Exploration progress — `progress.js`

`window.PORTFOLIO_PROGRESS = { state, reset, markSection, markCase, markLab, isComplete, SECTIONS, LABS }`; pure `module.exports = { SECTIONS, LABS, STORAGE_KEY, normalizeState, countSections, isComplete }`.

- `STORAGE_KEY = "lk-explore-v1"`; state `{ sections: [], cases: [], labs: [], tourDone: false, completed: false }`.
- `SECTIONS` = the 12 section ids; `LABS` = `['rag','ledger','forecast','alpr']`.
- `normalizeState(raw)` returns a valid state from any input (null, invalid JSON, wrong types).
- `isComplete(state)` = all 12 sections and all 4 labs present.
- Tracking: IntersectionObserver on `section[id]` (threshold 0.5) for 1000ms → mark section; `portfolio:case-open` → mark case; `portfolio:lab-run` → mark lab; `portfolio:tour-complete` → tourDone.
- Navbar chip `#progressChip` shows `Explored N/12` and opens `#progressPopover` with a checklist (sections ✓/○; cases opened count; labs tried; Reset button; when complete: "You've seen it all" + Download résumé / Get in touch buttons).
- Completing fires one toast and sets `completed: true` (no repeat).
- localStorage access wrapped in try/catch.

### 7.9 "Ask Laxmi" local assistant — `data/assistant-knowledge.js` + `assistant.js`

**KB file:** `window.ASSISTANT_KB` (and `module.exports`), array of:
```js
{ id, question, keywords: [ ... ], answer: "…", links: [ { label, case | section | href } ] }
```

At least 28 entries, ids: `intro`, `nhit`, `hcl`, `baseraa`, `humanizeiq`, `infosys`, `first-impression`, `meta-craftlab`, `experience-list`, `education`, `data-analyst`, `ai-ml-skills`, `programming`, `tools`, `projects`, `project-missing-person`, `project-forecast`, `project-compliance`, `project-blockchain`, `project-alpr`, `project-quiz`, `research`, `patent`, `certifications`, `leadership`, `volunteering`, `awards`, `contact`, `availability`, `resume`.

Facts to use are drawn from §7.11 (content map). `data-analyst` entry must say she works as a Data Analyst and give data evidence: SQL, PL/SQL, Pandas, NumPy, Power BI, Tableau, Snowflake, Streamlit, IBM SPSS; Macro-Economic Predictive Engine (35+ ensemble models, Streamlit); First Impression dashboards; HCL Snowflake/PL-SQL.

**Matching (`assistant.js`, pure `match(query, kb)` also `module.exports = { match }`):**

```js
normalize(text) → lowercase, keep [a-z0-9+\-\s], collapse spaces, trim
score(entry, q) = sum over entry.keywords: if q includes keyword → (keyword contains space ? 3 : 2)
match(query, kb) → best entry with score >= 2 (first wins ties), otherwise null
```

Required outcomes (tested):
| Query | Entry id |
|---|---|
| `what does she do at nhit` | `nhit` |
| `is she a data analyst` | `data-analyst` |
| `how can i contact her` | `contact` |
| `what has she researched` | `research` |
| `what are her certifications` | `certifications` |
| `download resume` | `resume` |
| `who is laxmi khilnani` | `intro` |
| `qwerty uiop` | `null` |
| `` (empty) | `null` |

**UI:** floating button `#assistantToggle` ("Ask Laxmi"), panel `#assistantPanel` (right drawer 380px on desktop, bottom sheet on mobile; `role="dialog"`, `aria-labelledby="assistantTitle"`), close `#assistantClose`, messages `#assistantMessages` (`aria-live="polite"`), suggestions `#assistantSuggestions` with 5 chips:
- "What does Laxmi do at NHIT?"
- "Is Laxmi a good fit for a data analyst role?"
- "What are her strongest projects?"
- "What has she researched?"
- "How can I contact her?"

Form `#assistantForm` with `#assistantInput` (Enter sends) and submit button. Typing indicator ~450ms (skipped under reduced motion). Answer links are buttons that close the panel and open the case/section. Fallback: "I don't have that in Laxmi's portfolio yet. Try asking about her experience, projects, skills, research, certifications or contact details." plus links to Contact and résumé. Footer note: `Local assistant · answers come from Laxmi's portfolio content`. No network calls; no persistence across reloads.

### 7.10 Editorial Lab design system

**Fonts (Google Fonts in `index.html`):** `Instrument Serif` (400, italic) for display; `JetBrains Mono` (400/500/600) for labels and figures; keep `Plus Jakarta Sans` (headings/UI) and `Inter` (body) from `style.css`.

**Tokens (light default):**

```css
--paper: #faf7f0;
--surface: #ffffff;
--surface-2: #f3efe6;
--ink: #10233a;
--ink-2: #4b5d6e;
--ink-3: #6b7785;
--line: #e2ddd2;
--line-strong: #c9c2b4;
--accent: #1d5c86;
--accent-soft: #e9f1f6;
--accent-2: #b45309;
--accent-2-soft: #fbeedd;
--ok: #1a7f4b;
--danger: #b3261e;
--font-display: 'Instrument Serif', Georgia, 'Times New Roman', serif;
--font-sans: 'Plus Jakarta Sans', 'Inter', sans-serif;
--font-body: 'Inter', sans-serif;
--font-mono: 'JetBrains Mono', ui-monospace, 'SF Mono', Menlo, monospace;
--max-w: 1180px;
```

**Dark (`[data-theme="dark"]`):**

```css
--paper: #0b1622;
--surface: #101e2d;
--surface-2: #16263a;
--ink: #edf3f8;
--ink-2: #a9b9c9;
--ink-3: #7f90a1;
--line: #223548;
--line-strong: #33495f;
--accent: #82b7da;
--accent-soft: #14293b;
--accent-2: #e8a15e;
--accent-2-soft: #2d2013;
```

Legacy variables used by `style.css` (`--bg-primary`, `--bg-secondary`, `--bg-tertiary`, `--border`, `--text-primary`, `--text-secondary`, `--primary`, `--accent`, `--accent-hover`, `--accent-light`, `--card-accent-1..3`) must be mapped to the new tokens in both light and dark blocks so existing components keep working. The combined selector `:root, [data-theme="dark"]` must be split into `:root { light }` then `[data-theme="dark"] { dark }`.

**Typography rules:**

- Body: background `var(--paper)`, color `var(--ink-2)`, `var(--font-body)`.
- `.hero-title`: `var(--font-display)`, weight 400, `clamp(3.6rem, 8.4vw, 7rem)`, line-height `.98`, letter-spacing `-.02em`, color `var(--ink)`; the highlighted span (`.name-gradient`) is italic, color `var(--accent)`, no underline.
- `.hero-eyebrow`: mono, `.74rem`, uppercase, letter-spacing `.16em`, color `var(--accent)`.
- `.hero-role-line`: mono, `var(--accent-2)`.
- `.hero-intro`: sans 700, 1.2rem, `var(--ink)`.
- `.section-eyebrow`: mono, `.72rem`, uppercase, `.16em`, `var(--accent)`; CSS counters number sections `01`–`12` via `.section-eyebrow::before { content: counter(sec, decimal-leading-zero) " / "; }` (counter-reset on `main`, increment on `section:not(.hero)`).
- `.section-title`: `var(--font-display)`, weight 400, `clamp(2.4rem, 4.6vw, 3.8rem)`, color `var(--ink)`.
- Section headers left-aligned, top hairline rule, generous spacing; sections `padding: 112px 0` desktop, `72px 0` mobile.
- Labels/figures: mono, `.7rem`, uppercase, letter-spacing `.12em`.
- Buttons: `.btn` radius 4px, min-height 46px; `.btn-primary` ink fill; `.btn-secondary` transparent with `--line-strong` border; `.text-link` for arrow links.

**Nav:** fixed 68px, translucent paper background + blur, hairline bottom; brand `LK` in Instrument Serif italic; active link underline in `--accent-2`; right side: progress chip, palette trigger (`⌘K`), theme toggle (`#themeToggle`, visible), résumé link; mobile toggle stays.

**Layout & new UI components (`interactive.css`):** case-study dialog (sticky header, meta, blocks, figures with `FIG. 01` captions, prev/next footer), labs frame, palette dialog, assistant drawer, tour bar, progress chip + popover, toast region, skip link. Also `.fade-in { opacity: 0; transform: translateY(14px); transition: opacity .45s ease, transform .45s ease; } .fade-in.is-visible { opacity: 1; transform: none; }`.

**Motion (`motion.js`):**
- `computeProgress(scrollTop, scrollHeight, innerHeight)` → clamped 0..1 (`0` when no scroll room); drives `#scrollProgress` bar (2px, `--accent-2`).
- IntersectionObserver adds `.is-visible` to `.fade-in` elements (fallback: show all).
- Hero canvas `#heroCanvas` inside `.hero-bg`: ~60 drifting nodes, lines between nodes closer than ~120px, subtle cursor influence; skipped when `prefers-reduced-motion: reduce`; paused when the hero is offscreen.
- Remove the old inline timeline hiding code in `script.js` (~336–361).

**Accessibility:** skip link to `#mainContent`; `:focus-visible { outline: 3px solid var(--accent); outline-offset: 3px; }`; dialogs use native `<dialog>`/roles + labels; `prefers-reduced-motion` disables animations; contrast AA (ink on paper, ink-2 on paper, accent on paper); all interactive controls reachable by keyboard.

### 7.11 Content map (facts to write from)

**Latest resume facts:** CS graduate, CGPA 8.47/10.0, 6 engineering roles, Nagpur, India, laxmikhilnani04@gmail.com (phone removed from the public site).

**Experience (site has 7; resume has 6 + Meta Craftlab kept):**

1. **National Highways Infra Trust (NHIT)** — Graduate Engineer Trainee (AI Engineering), India, Oct 2026 – Present. Domain-specific RAG pipelines across highway infrastructure documentation, regulatory compliances, contracts; Power Automate workflows integrating LLM orchestration to extract and validate operational metrics.
2. **HCL Technologies** — Academic Trainee (Data Engineering), Nagpur, India, Mar 2026 – Oct 2026. Snowflake schemas, virtual warehouses, query optimisation; PL/SQL stored procedures, functions, triggers; Python scripts for extraction, transformation, validation.
3. **Baseraa** — Part-time AI Intern, Bengaluru, India (Remote), Dec 2025 – Mar 2026. End-to-end ALPR for PARKQ with custom OCR pipelines; research on generative models for ad creative generation.
4. **HumanizeIQ** — AI Engineer Intern, New Jersey, USA (Remote), Jul 2025 – Oct 2025. Interactive 3D AI tutor (Project Aura) with Google GenAI Studio + HF Transformers; sales outreach tool with chained LLM pipeline sent via Dify and n8n; sequential LLM pipelines; ATS resume parser.
5. **Infosys (Springboard)** — Springboard Intern, Remote, Dec 2024 – Feb 2025. End-to-end RAG legal compliance checker: vector knowledge base, retrieval + generation prompts, full-stack interface.
6. **First Impression Technologies** — Data Science Intern, Nagpur, India, Jul 2024 – Aug 2024. Large datasets in Snowflake/Python; interactive Snowflake dashboards for business trend identification.
7. **Meta Craftlab** — Front-End Engineer Intern, Remote, Jun 2024 – Jul 2024. SvelteKit components in an Agile team; frontend ↔ backend APIs; Git-managed workflows. Proof `proofs/metacraftlab.pdf`.

**Projects:**

1. **Real-Time Missing Person Detection** — GitHub `https://github.com/laxmikhilnani20/Finding_Missing_Person`; README: production-ready Flask web app, multi-camera (IP cameras/RTSP), **MTCNN + FaceNet**, PyTorch, Docker. Site card should replace "DeepFace" with MTCNN/FaceNet.
2. **Macro-Economic Predictive Engine** — GitHub `https://github.com/laxmikhilnani20/DS_Mini_Project`, live `https://ds-mini-project.streamlit.app`; README: African countries import analytics, EDA with 15+ visualization types, 35+ models, interactive filters, Streamlit dashboard.
3. **AI-Powered Compliance Checker** — GitHub `https://github.com/laxmikhilnani20/RAG-Based-Technical-Documentation-Assistant`; keep site wording (Infosys Springboard, RAG, vector knowledge base, retrieval + generation prompts, full-stack UI). Do not mention the repo README's "Express Analytics" wording.
4. **Blockchain Event Verification** — GitHub `https://github.com/laxmikhilnani20/Code_bros_unstop_web3`; keep site wording (decentralized verification platform for SIT Nagpur, immutability, 2000+ students, reduced verification fraud). Do not describe it as DeVote.
5. **License Plate Detection (ALPR)** — GitHub `https://github.com/laxmikhilnani20/Automatic-License-Plate-Detection`; README: YOLOv5 ONNX detection + Tesseract OCR, OpenCV DNN, notebook.
6. **Full-Stack Quiz Application** — GitHub `https://github.com/laxmikhilnani20/ifsd-project`; ReactJS, Python, SQL, REST APIs, 1000+ concurrent users, real-time scoring, dynamic leaderboards.

**Research:**

1. **Effect of AI on the Financial Sector: Risk Control and Business Outcome** — ICRITO 2024, Amity University, Noida, Mar 14–15, 2024. Scholar: `https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u-x6o8ySG0sC`. PDF `proofs/AI in Finance.pdf`.
2. **Advanced Technology in Energy-Efficient Dew Computing** — IEEE ICSD 2024, Uttaranchal University, May 2–3, 2024. Scholar: `https://scholar.google.com/citations?view_op=view_citation&hl=en&user=XkvpwXAAAAAJ&citation_for_view=XkvpwXAAAAAJ:u5HHmVD_uO8C`.
3. **AI and Blockchain for Decentralised E-Voting** — IEEE ICECCT 2024, CSVTU Bhilai, Jun 26–28, 2024. PDF `proofs/AI and Blockchain.pdf`.

**Patent:** `patent:website-security` — "System and Method for Automated Website Security Vulnerability Detection with Artificial Intelligence Based Threat Mitigation"; status Published; SIT Nagpur; listed with Dr. Latika Pinjarkar, Abbas Jabalpurwala, Abdullah Master on the SIT patents page.

**Education:** Symbiosis International University, Nagpur; B.Tech CSE; 2022–2026; CGPA 8.47/10.0; graduated. Coursework: DSA, OS, Computer Networks, DBMS, Machine Learning, Web Technologies, Software Engineering, Artificial Intelligence, Data Science. Languages: Hindi (Native), English (Professional).

**Leadership:** CSI Lead (CSI, SIT Nagpur, 2024–2025) — technical events, workshops, hackathons; trained 200+ students. IEEE Vice Chair (IEEE Student Chapter, SIT Nagpur, 2023–2024) — competitions, club coordination, industry-academia links; +40% student participation across regional events.

**Volunteering:** Kara Foundation, Nagpur, Jul–Nov 2024 — 120+ hours; Fight Against Drugs, Women Safety & Empowerment, Food Donation Drive. Proof `proofs/kara_foundation.pdf`.

**Awards:** Best Student Award, SIT Nagpur, AY 2025–26; ACM Hack-O-Week 3.0 — 1st position (Session 2024–25); Tech-Kruti 2K25 Krutiverse Hackathon participation (Mar 28–29, 2025).

**Certifications (resume):** AWS Certified AI Practitioner; Machine Learning Specialization (DeepLearning.AI & Stanford); IBM Data Science Professional; ServiceNow CSA, CAD.

### 7.12 Evidence & accuracy rules

- Every factual claim about Laxmi traces to: latest resume, existing site copy, her public GitHub repos/READMEs, or §6 decisions.
- Resume beats site on conflicts, except where §6 overrides (CSI 200+).
- Patent: status published; exact title; inventor list as listed on the SIT Nagpur patents page.
- IBM Data Science Professional: name only; no verify link, no PDF.
- Labs are labelled "Interactive simulation" and link to the real project.
- No fabricated percentages or metrics; use qualitative statements where numbers are unknown.

### 7.13 Testing & verification

- Unit/data tests with Node's built-in runner: `node --test tests/` (no dependencies). Data/logic modules export via `module.exports` for tests.
- Local server: `python3 -m http.server 8765` in the repo root; verify with the browser tools (console errors, screenshots, clicks).
- Browser E2E checklist: all 12 sections load with zero console errors; every `[data-case]` opens a case study with content, diagram and links; prev/next; deep link `#case/...`; Esc/backdrop close; focus restored; each lab runs with mouse and keyboard; reset works; tour runs start→finish; palette opens with all triggers and filters; assistant answers every suggested question and handles unknown input; progress persists across reload; theme toggle works and persists; all `data-pdf` links resolve; AWS Credly link and résumé download work; mobile 375px and tablet 768px have no horizontal scroll; Lighthouse accessibility/best-practices/SEO no regressions; `file://` still loads; content audit against the latest resume line by line.

### 7.14 Left to the builder

Exact SVG drawings, case-study prose, lab formulas and sample text (pinned in §7.5), KB wording, tour steps (pinned in §7.7), schema field names, final design token values, and performance tuning.

## 8. Builder check resolutions

Three questions came back from a fresh builder review; all were settled by the author (these are calls, not Laxmi's):

1. **Case-study triggers on achievements / certificates / skills:** No. Only the 24 cases in §7.2 get the `[data-case]` trigger and deep case study. `sections/achievements.html`, `sections/certificates.html` and `sections/skills.html` keep their existing interactions (certificate cards keep the PDF/verify modal; skill tags keep the `#skillModal` proof modal; achievement cards stay plain cards). Education (`education:sit`) gets a trigger.
2. **Theme on first visit:** Keep the existing `script.js` logic — a saved `localStorage.theme` choice wins; otherwise follow `prefers-color-scheme`; otherwise light. Toggling persists to `localStorage.theme`. The refresh CSS must simply stop forcing light.
3. **RAG lab placement:** Only inside `project:compliance-checker` (block `{ type: "lab", lab: "rag" }`). The NHIT case study has the `nhitRag` diagram but no lab. The tour's step 5 opens `project:compliance-checker`, and the RAG lab counts once in `lk-explore-v1`.
