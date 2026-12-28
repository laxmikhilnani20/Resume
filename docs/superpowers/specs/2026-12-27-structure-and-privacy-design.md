# Design Addendum: Structure & Privacy Pass

Date: 2026-12-27
Branch: `feat/playable-portfolio`, based on `ccfb4f6` (after the Playable Portfolio build)
Worktree: `/Users/laxmikhilnani/.local/share/opencode/worktree/39ad2e/playable-portfolio`

## 1. Intent and why

Laxmi reviewed the live portfolio and asked for three things:

1. **Remove her phone number** — "my website should not have my phone number into it".
2. **Hero** — she likes the hero, but there are empty spaces; she wants something with more structure.
3. **Cards** in every section ("from The Full Picture to everything") are "not that well defined" — give them structure, something more.

She explicitly delegated the design decisions ("use your creativity and figure it out").

## 2. Non-goals

- No changes to case-study content, diagrams, labs, palette, tour, progress or assistant matching behaviour.
- No backend, no dependencies, no build step.
- Keep all existing tests green (72 at start of this pass).
- Certificates, skills and achievements keep their current interactions (PDF/verify modal, proof modal, plain cards) — no new case-study triggers.

## 3. Phone number removal

| File | Change |
|---|---|
| `sections/contact.html` | Delete the Phone `.contact-item` block (lines with `<i class="fas fa-phone"></i>`, `<h4>Phone</h4>`, `+91 82378 41489`, `tel:+918237841489`). Keep Email, LinkedIn, GitHub, Google Scholar, Résumé, Location. |
| `data/assistant-knowledge.js` | `contact` answer → `"You can reach Laxmi by email at laxmikhilnani04@gmail.com. She is based in Nagpur, India, and is also on LinkedIn, GitHub and Google Scholar."`; `availability` answer → `"Yes. Laxmi is open to full-time roles, internships and research collaborations. You can reach her at laxmikhilnani04@gmail.com, and her résumé is available as a PDF on the portfolio."` Keep the `phone`, `phone number` keywords so phone questions still resolve to the email-only answer. |
| `docs/superpowers/specs/2026-12-26-playable-portfolio-design.md`, `docs/superpowers/plans/2026-12-26-playable-portfolio.md` | Remove the phone number from the resume-facts lines. |
| `Laxmi_Khilnani_Resume.pdf` | Regenerated (see §4) — the old PDF contains the number in its header and as a `tel:` link annotation. |

No other site file contains the number. `tests/privacy.test.js` asserts it is absent from the site code and docs.

## 4. Résumé regeneration

- Create `resume.html` at the repo root: a standalone, print-ready résumé with exactly the latest resume's content (same sections, roles, bullets, projects, research, education, certifications, leadership/awards) and **no phone number**. Contact line: `Nagpur, India · laxmikhilnani04@gmail.com · LinkedIn · GitHub · Portfolio · Google Scholar`, with links:
  - LinkedIn `https://www.linkedin.com/in/laxmi-khilnani20`
  - GitHub `https://github.com/laxmikhilnani20`
  - Portfolio `https://laxmi.dev`
  - Google Scholar `https://scholar.google.com/citations?user=XkvpwXAAAAAJ&hl=en`
- Styling: Editorial Lab (Instrument Serif name, JetBrains Mono uppercase section labels with hairlines, Inter body, navy ink). Print CSS `@page { size: A4; margin: 10mm 12mm; }` targeting **one page**.
- Generate the PDF with Chrome headless:
  `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --no-pdf-header-footer --print-to-pdf="<abs path>/Laxmi_Khilnani_Resume.pdf" "http://127.0.0.1:8766/resume.html"`
- Verify with pypdf: exactly 1 page, text contains "Laxmi Khilnani", "PROFESSIONAL SUMMARY", "LEADERSHIP AND AWARDS", and does not contain "82378" or "+91".
- `tests/privacy.test.js` checks `resume.html` has no phone number and the PDF starts with `%PDF-` and has no phone digits in raw or Flate-decoded streams.

## 5. Hero restructure

`sections/hero.html`:
- Keep eyebrow `AI ENGINEER · DATA ANALYST · RESEARCHER`, `Building useful / AI systems.`, `Hi, I'm Laxmi Khilnani.`, role cycler, description, 3 buttons, `#startTourLink`.
- Remove `<p class="hero-note">…</p>`.
- Replace the `.hero-image` contents with:

```html
      <div class="hero-image">
        <div class="portrait-label"><span>PROFILE · 2026</span><span>AI ENGINEERING / RESEARCH</span></div>
        <div class="profile-ring"><div class="profile-inner"><img src="./images/laxmi.jpg" alt="Laxmi Khilnani"></div></div>
        <div class="portrait-caption"><span>LAXMI KHILNANI</span><span>NAGPUR, INDIA</span></div>
        <dl class="hero-spec">
          <div class="hero-spec-row"><dt>Role</dt><dd>Graduate Engineer Trainee — AI Engineering · NHIT</dd></div>
          <div class="hero-spec-row"><dt>Focus</dt><dd>RAG pipelines · Agentic workflows · Data analytics · Computer vision</dd></div>
          <div class="hero-spec-row"><dt>Status</dt><dd><span class="status-dot" aria-hidden="true"></span>Open to full-time roles</dd></div>
          <div class="hero-spec-row"><dt>Location</dt><dd>Nagpur, Maharashtra, India</dd></div>
        </dl>
      </div>
```

- Before `.hero-stats`, add `<div class="hero-stats-kicker">AT A GLANCE</div>`.
- `.hero-stats` becomes 5 items (in this order):
  1. `8.47` — `CGPA / 10.0`
  2. `6+` — `Engineering roles`
  3. `3` — `Research publications`
  4. `1` — `Published patent`
  5. `200+` — `Students reached as CSI lead`

CSS (`portfolio-refresh.css`):
- `.hero-spec` list: `margin: 1.25rem 0 0; border-top: 1px solid var(--line);` `.hero-spec-row { display:grid; grid-template-columns: 4.6rem 1fr; gap:.75rem; padding:.55rem 0; border-bottom:1px solid var(--line); }` `dt` mono `.62rem` uppercase letter-spacing `.12em` color `var(--accent)`; `dd` `.82rem` line-height 1.45 color `var(--ink)` margin 0.
- `.status-dot { display:inline-block; width:7px; height:7px; border-radius:50%; background:var(--ok); margin-right:.45rem; }`
- `.hero-stats-kicker { font-family: var(--font-mono); font-size: .68rem; letter-spacing: .14em; text-transform: uppercase; color: var(--accent); margin-bottom: .5rem; }`
- `.hero-stats { grid-template-columns: repeat(5, 1fr); }`; `@media (max-width: 768px)`: `.hero-stats { grid-template-columns: repeat(2, 1fr); }`, `.hero-stats .stat-item:last-child { grid-column: 1 / -1; border-right: 0; }`, `.hero-image { width: 100%; max-width: none; }`, `.hero-image .profile-ring { max-width: 300px; }`, `.hero-description { max-width: none; }`.
- Desktop `.hero-image { max-width: 360px; }`.

## 6. Unified card system

New file `cards.css`, linked in `index.html` between `portfolio-refresh.css` and `interactive.css`.

### Shared anatomy

```css
[data-case] { display: flex; flex-direction: column; }
.card-meta { display:flex; align-items:center; justify-content:space-between; gap:.75rem;
  font-family: var(--font-mono); font-size:.66rem; font-weight:500; letter-spacing:.12em;
  text-transform:uppercase; color: var(--accent);
  padding-bottom:.7rem; margin-bottom:1rem; border-bottom:1px solid var(--line); }
.card-index { color: var(--ink); font-weight:600; }
.card-type { color: var(--accent); }
.card-status { color: var(--ink-2); }
.card-definition { font-family: var(--font-sans); font-weight:600; font-size:.92rem;
  line-height:1.45; color: var(--ink); margin:0 0 .9rem; }
.card-facts { display:flex; flex-wrap:wrap; gap:.4rem; margin-top:1rem; }
.card-facts span { font-family: var(--font-mono); font-size:.64rem; letter-spacing:.04em;
  padding:.28rem .5rem; border:1px solid var(--line); border-radius:3px;
  background: var(--surface-2); color: var(--ink-2); }
[data-case] > .detail-trigger { margin-top:auto; padding-top:1rem; border-top:1px solid var(--line);
  display:flex; justify-content:space-between; align-items:center; width:100%;
  font-family: var(--font-mono); font-size:.68rem; letter-spacing:.08em; text-transform:uppercase; }
[data-case] > .detail-trigger span { margin-left:0; }
.project-card > .detail-trigger { margin:auto 1.75rem 1.4rem; width:auto; align-self:stretch; }
.skill-card--featured { grid-column: 1 / -1; }
```

Every card in the affected sections gets a `.card-meta` row: `<span class="card-index">01</span><span class="card-type">…</span>` plus an optional trailing item (`<span class="timeline-date">`, `<span class="achievement-date">`, `<span class="card-status">Published</span>`, `<span class="card-count">10</span>`).

### Per-section structure

| Section / file | Cards | Changes |
|---|---|---|
| `sections/about.html` | 3 | Add `.card-meta` (`01 ABOUT · BUILDER`, `02 ABOUT · TECHNICAL`, `03 ABOUT · LEADERSHIP`), `.card-definition`, `.card-facts` (4 chips each). Definitions: 1 "Turns ideas into shipped AI systems — from RAG and computer vision to dashboards."; 2 "Python, LLMs, data platforms and enterprise automation."; 3 "Leads communities and teams while shipping engineering work." Facts: 1 `8.47 CGPA`, `3 IEEE papers`, `1 patent`, `10+ projects`; 2 `AWS AI Practitioner`, `IBM Data Science`, `ServiceNow CSA + CAD`, `NHIT`; 3 `CSI Lead`, `IEEE Vice Chair`, `Best Student Award`, `120+ volunteer hrs`. |
| `sections/skills.html` | 7 | Move the **Data & Analytics** card to the FIRST position and add class `skill-card--featured` (spans the 3-column grid). Every card gets `.card-meta` (`01`..`07` + `SKILLS` + `<span class="card-count">N</span>`, where N is the number of `data-skill` tags in that card: 10, 8, 6, 5, 16, 11, 8) and a `.card-definition`. Definitions: Data & Analytics "SQL, dashboards and the data stack I use to turn raw data into decisions."; Programming Languages "The languages I write daily, from Python and SQL to TypeScript."; Web Development "Frontend, APIs and the glue that turns models into products."; Database Management "Relational, document and cloud warehouses."; AI & Machine Learning "Models, embeddings, RAG pipelines and LLM workflows."; Tools & Platforms "Automation, cloud and developer tooling."; Specializations "Domains I've researched, published on and shipped in." |
| `sections/experience.html` | 7 | Move `.timeline-date` into a `.card-meta` row (`<span class="card-index">01</span><span class="card-type">Experience</span><span class="timeline-date">…</span>`), remove the date from `.timeline-header`, add a `.card-definition` and a `.card-facts` row with 3 stack chips per role (NHIT: `RAG pipelines`, `LLM orchestration`, `Power Automate`; HCL: `Snowflake`, `PL/SQL`, `Python`; Baseraa: `ALPR`, `OCR`, `Generative AI`; HumanizeIQ: `Project Aura`, `Dify`, `n8n`; Infosys: `RAG`, `Vector DB`, `Streamlit`; First Impression: `Snowflake`, `Python`, `Dashboards`; Meta Craftlab: `SvelteKit`, `REST APIs`, `Git`). Definitions: NHIT "Domain-specific RAG pipelines and Power Automate workflows for highway infrastructure documents."; HCL "Snowflake schema design, query optimisation and PL/SQL automation for production datasets."; Baseraa "End-to-end ALPR for PARKQ plus generative research for ad creatives."; HumanizeIQ "Project Aura, chained LLM outreach and NLP pipelines across applied AI products."; Infosys "End-to-end RAG legal compliance checker with a vector knowledge base and full-stack UI."; First Impression "Snowflake + Python analytics with interactive dashboards for business units."; Meta Craftlab "SvelteKit components, REST integration and Agile delivery." |
| `sections/projects.html` | 6 | Replace the emoji in `.project-icon-area` with a Font Awesome icon: Missing Person `fa-video`, Macro-Economic `fa-chart-line`, Compliance Checker `fa-scale-balanced`, Blockchain Event Verification `fa-link`, License Plate `fa-car`, Quiz `fa-bullseye` (markup `<div class="project-icon-area"><i class="fas fa-…"></i></div>`). Add `.card-meta` at the top of `.project-content` (`01 Project · Computer Vision`, `02 Project · Data Analytics & ML`, `03 Project · RAG & NLP`, `04 Project · Blockchain`, `05 Project · Computer Vision`, `06 Project · Full-Stack`). Restyle `.project-icon-area` as a 44px icon tile (border, radius 6px, surface-2, centered icon). Restyle `.project-tech span` like `.card-facts span`. Keep links + trigger. |
| `sections/research.html` | 4 | Replace `.research-venue` with a `.card-meta` row: `01 Research · ICRITO 2024` / `02 Research · ICSD 2024` / `03 Research · ICECCT 2024` / `04 Patent · Published`, each with `<span class="card-status">Published</span>` (for the patent row: `Patent · Published` + `Published`). Keep icon, title, date, description, link/button. |
| `sections/achievements.html` | 6 | Add `.card-meta` inside `.achievement-content` with `01`..`06`, `Achievement`, and move the existing `.achievement-date` span into the meta row (remove it from the bottom). |
| `sections/education.html` | 3 | Add `.card-meta` to `.edu-card` (`01 · Education · B.Tech`), `.lang-card` (`02 · Languages`), and `.education-highlights` (`03 · Coursework`). |
| `sections/leadership.html` | 2 | Move `.leadership-duration` into a `.card-meta` row (`01 Leadership` + duration), add `.card-meta` to IEEE card too. |
| `sections/volunteering.html` | 1 | Move `.volunteering-duration` into a `.card-meta` row (`01 Volunteering` + duration). |
| `sections/certificates.html` | 22 | Add `.card-meta` to every certificate card: index `01`..`22`, type `Certification` / `Internship` / `Award` matching `cert-type-cert` / `cert-type-intern` / `cert-type-award`. Keep existing title, issuer/date/id lines and buttons. |
| `sections/contact.html` | 6 items + form | Phone removed (Task 1). Change every `<h4>` to `<h3 class="contact-label">` (fixes Lighthouse heading-order). Add `<h3 class="contact-form-title">Send a message</h3>` above the form. Style `.contact-label` and `.contact-form-title` in `cards.css` (mono uppercase `.66rem` accent for labels; display serif 1.6rem for form title). |

### Remaining CSS adjustments (in `cards.css`)

- `.certificate-actions { margin-top: auto; padding-top: 1rem; border-top: 1px solid var(--line); }` so actions align at the bottom of certificate cards.
- Ensure `.achievement-card`, `.leadership-content`, `.volunteering-content` are flex columns where needed so the meta row sits at the top and content fills the card height.
- `.contact-details h3.contact-label` styles (so the old `h4` styling no longer applies).
- `.project-tech span` matches `.card-facts span`.

## 7. Tests and verification

- `tests/privacy.test.js`: phone absent from site code/docs; assistant phone question → `contact` with email-only answer; (Task 2) `resume.html` and regenerated PDF checks.
- `tests/structure.test.js`: hero spec list / AT A GLANCE / 5 stats / no `.hero-note`; `cards.css` order and shared selectors; per-section `.card-meta` counts; featured Data & Analytics first; project icon tiles (no emoji); contact `h3.contact-label` count 6, no `<h4>`, form title; certificate 22 meta rows.
- Full suite `node --test tests/` must pass.
- Browser check (local server on 8766): 1440px and 756px, light + dark; no console errors; no horizontal overflow; card triggers still open case studies; charts/diagrams unaffected; Lighthouse accessibility should reach 100 (heading-order fixed).

## 9. Post-review feedback: contact simplification and Ask Laxmi upgrade

After the card pass was rendered, Laxmi gave two more notes:

1. **Contact left column feels too heavy**: "Management of all these cards are way too much to write. I mean the text behind it. It is too much on the left-hand side and that's where things are not looking good."
2. **"Can we have Ask Laxmi better"**: improve the local assistant.

### 9.1 Contact section

- `.contact-info` becomes a single-column list (override `style.css`'s 2-column grid in `cards.css`: `grid-template-columns: 1fr; gap: 0;`).
- The 6 `.contact-item` rows stay (Email, LinkedIn, GitHub, Google Scholar, Résumé, Location & Status) but lose their filler description lines (`Professional Network`, `Code & Projects`, `Research Publications`, `Latest one-page PDF`). Each row is icon tile + mono `.contact-label` + one line:
  - Email: `.contact-link` `laxmikhilnani04@gmail.com →`
  - LinkedIn: `Connect →`
  - GitHub: `View repos →`
  - Google Scholar: `View profile →`
  - Résumé: `Download PDF →`
  - Location & Status: `<p class="contact-value">Nagpur, Maharashtra, India</p>` + `<span class="availability-status">Available for Full-time Roles</span>`
- `cards.css` overrides: `.contact-icon { flex: 0 0 38px; margin-bottom: 0; }`, `.contact-details` flex column, `.contact-link` `.95rem` 600 `var(--ink)`, `.contact-details .contact-value`, `.contact-info > .contact-item:last-child { border-bottom: 0; }` (the last row has no divider; every row keeps the shared `.contact-item` class).

Exact markup and CSS are in Task 8 of `docs/superpowers/plans/2026-12-27-structure-and-privacy.md`.

### 9.2 Ask Laxmi upgrade

- Header: title + subtitle `Answers from Laxmi's portfolio` + `New chat` reset button (`#assistantReset`) + close. New `reset()` exported in `window.PORTFOLIO_ASSISTANT` (`{ open, close, toggle, ask, match, reset }`).
- Long answers are split on `\n` into multiple `<p class="assistant-msg-text">` paragraphs.
- Link buttons become compact inline pills (`.assistant-link` with `border-radius: 999px`, wrapping, small mono text) instead of stacked full-width blocks.
- Suggestions/chips become more compact.
- Fallback answer adds 3 topic chips (first 3 suggestions, class `.assistant-topic`) that ask that question.
- Knowledge base grows to 32 entries: new `strengths` and `location`, plus extra synonyms for `research`, `experience-list`, `certifications`, `awards` and `data-analyst` (avoiding bare 2-letter keywords like `ai`/`ml` that match inside other words).
- The assistant stays fully local: no network calls, no API key.

Exact test assertions and code are in Task 9 of the plan.
