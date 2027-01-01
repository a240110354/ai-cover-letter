// The site's recipe — AI Cover Letter.
//
// Design language: the quiet precision of an annotation desk. Cool moss-green
// paper, warm white document surfaces, deep ink, and one amber-ochre accent
// used the way a highlighter is: sparingly, on the line that matters. The
// document voice is a serif (Source Serif 4); the working voice is a plain
// grotesque (Public Sans). Motion is subtle and short — a result arrives, it
// does not perform. Exported as a string literal: the platform's asset emitter
// serves it as a cached stylesheet on every page.

export const recipeStyles = `
:root {
  --paper: #f1f3ea;
  --surface: #fbfcf9;
  --surface-white: #ffffff;
  --surface-deep: #e9ecdf;
  --ink: #20261e;
  --ink-soft: #4c5546;
  --ink-faint: #6d7565;
  --line: #d6dbc8;
  --line-strong: #b9c2a8;
  --accent: #8f6400;
  --accent-deep: #744f00;
  --accent-ink: #6e4c00;
  --accent-soft: #f3e8cf;
  --accent-line: #dcbe82;
  --on-accent: #ffffff;
  --dark: #20261e;
  --dark-deep: #191e17;
  --on-dark: #f1f3ea;
  --on-dark-soft: #c3cab8;
  --dark-line: #3a4236;
  --gold-on-dark: #e2c386;
  --bad: #8c2f1b;
  --bad-soft: #f7e4dc;
  --bad-line: #e0b3a4;
  --ok: #33591f;
  --radius: 8px;
  --radius-small: 6px;
  --font-body: "Public Sans", system-ui, -apple-system, "Segoe UI", sans-serif;
  --font-doc: "Source Serif 4", Georgia, "Times New Roman", serif;
}

html {
  background: var(--paper);
}

body {
  background: var(--paper);
  color: var(--ink);
  font-family: var(--font-body);
  font-size: 1rem;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1, h2, h3, h4, .ss-plan-name, .ss-faq-item summary {
  font-family: var(--font-doc);
  font-weight: 700;
  letter-spacing: 0.005em;
  color: var(--ink);
}

h1 { font-size: clamp(1.95rem, 1.3rem + 2.6vw, 2.7rem); line-height: 1.14; }
h2 { font-size: clamp(1.4rem, 1.1rem + 1.3vw, 1.8rem); line-height: 1.22; }
h3 { font-size: 1.2rem; line-height: 1.3; }
h4 { font-size: 1.02rem; line-height: 1.35; }

p { max-width: 76ch; }
a { color: var(--accent-ink); text-decoration: underline; text-decoration-color: var(--accent-line); text-underline-offset: 2px; }
a:hover { color: var(--accent-deep); text-decoration-color: var(--accent); }

:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 2px;
}

::selection { background: var(--accent-soft); color: var(--ink); }

/* --- skip link ------------------------------------------------------- */

.ss-skip {
  position: absolute;
  left: 12px;
  top: -48px;
  z-index: 60;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: var(--radius-small);
  padding: 10px 16px;
  font-weight: 700;
  transition: top 120ms ease-out;
}
.ss-skip:focus { top: 12px; }

/* --- header ----------------------------------------------------------- */

.ss-header {
  background: var(--paper);
  border-bottom: 1px solid var(--line-strong);
}

.ss-brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
}
.ss-brand:hover { color: var(--ink); }
.brand-logo { display: block; border-radius: 6px; }
.brand-name {
  font-family: var(--font-doc);
  font-weight: 700;
  font-size: 1.16rem;
  letter-spacing: 0.01em;
  white-space: nowrap;
}

.ss-header-nav a {
  color: var(--ink);
  text-decoration: none;
  font-weight: 500;
  padding: 6px 2px;
  border-bottom: 2px solid transparent;
}
.ss-header-nav a:hover { color: var(--accent-ink); border-bottom-color: var(--accent-line); }
.ss-header-nav a[aria-current="page"] {
  color: var(--accent-ink);
  font-weight: 700;
  border-bottom-color: var(--accent);
}

.ss-header-menu {
  color: var(--ink);
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-small);
}
.ss-header-menu:hover { border-color: var(--accent); color: var(--accent-ink); }

.ss-header-drawer {
  background: var(--surface);
  border-bottom: 1px solid var(--line-strong);
}
.ss-header-drawer a {
  display: block;
  padding: 13px 4px;
  color: var(--ink);
  text-decoration: none;
  font-weight: 500;
  border-bottom: 1px solid var(--line);
}
.ss-header-drawer a[aria-current="page"] { color: var(--accent-ink); font-weight: 700; }
.ss-header-drawer a:hover { color: var(--accent-ink); }

/* --- buttons and controls --------------------------------------------- */

.ss-primary,
button.ss-primary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--accent);
  color: var(--on-accent);
  border: 1px solid var(--accent-deep);
  border-radius: var(--radius-small);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 1rem;
  padding: 11px 20px;
  min-height: 44px;
  text-decoration: none;
  cursor: pointer;
  box-shadow: 0 1px 0 rgba(32, 38, 30, 0.12);
  transition: background 120ms ease, transform 80ms ease;
}
.ss-primary:hover { background: var(--accent-deep); color: var(--on-accent); }
.ss-primary:active { transform: translateY(1px); }
.ss-primary[aria-disabled="true"] {
  background: var(--surface-deep);
  color: var(--ink-soft);
  border-color: var(--line-strong);
  box-shadow: none;
}
.ss-primary[aria-disabled="true"]:hover { background: var(--surface-deep); color: var(--ink-soft); }

.ss-secondary,
button.ss-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-small);
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.95rem;
  padding: 10px 16px;
  min-height: 44px;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 120ms ease, background 120ms ease;
}
.ss-secondary:hover { border-color: var(--accent); color: var(--accent-ink); background: var(--surface-white); }
.ss-secondary:active { transform: translateY(1px); }

.ss-quiet, button.ss-quiet {
  background: none;
  border: none;
  color: var(--accent-ink);
  font: inherit;
  font-weight: 500;
  text-decoration: underline;
  text-decoration-color: var(--accent-line);
  text-underline-offset: 2px;
  padding: 10px 6px;
  min-height: 44px;
  cursor: pointer;
}
.ss-quiet:hover { color: var(--accent-deep); text-decoration-color: var(--accent); }

.ss-note {
  background: var(--accent-soft);
  border: 1px solid var(--accent-line);
  border-radius: var(--radius-small);
  color: var(--accent-ink);
  font-size: 0.95rem;
  padding: 10px 14px;
  max-width: 76ch;
}

.ss-error {
  background: var(--bad-soft);
  border: 1px solid var(--bad-line);
  border-radius: var(--radius-small);
  color: var(--bad);
  font-size: 0.95rem;
  font-weight: 500;
  padding: 10px 14px;
  max-width: 76ch;
}

.ss-hint, .cl-hint { color: var(--ink-soft); }

/* --- hero and the tool ------------------------------------------------ */

.ss-hero { background: var(--paper); }
.ss-hero-head h1 { max-width: 24ch; }
.ss-hero-lead, .ss-lede { color: var(--ink-soft); font-size: 1.1rem; max-width: 62ch; }

.cl-tool {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: 0 1px 2px rgba(32, 38, 30, 0.06), 0 8px 24px rgba(32, 38, 30, 0.05);
}

.cl-inputs { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }

.cl-field { display: flex; flex-direction: column; gap: 6px; min-width: 0; }

.cl-label {
  font-weight: 700;
  font-size: 0.98rem;
  color: var(--ink);
}
.cl-hint { font-size: 0.86rem; line-height: 1.45; margin: 0; }

textarea.cl-box {
  width: 100%;
  background: var(--surface-white);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-small);
  padding: 10px 12px;
  font-family: var(--font-body);
  font-size: 0.925rem;
  line-height: 1.55;
  resize: vertical;
  min-height: 148px;
}
textarea.cl-box::placeholder { color: var(--ink-faint); }
textarea.cl-box:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.cl-working {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--accent-ink);
  font-weight: 500;
  font-size: 0.95rem;
  margin: 14px 0 0;
}
.cl-working::before {
  content: "";
  width: 14px;
  height: 14px;
  flex: none;
  border-radius: 50%;
  border: 2px solid var(--accent-line);
  border-top-color: var(--accent);
  animation: cl-spin 0.9s linear infinite;
}
@keyframes cl-spin { to { transform: rotate(360deg); } }

.ss-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; }
.cl-tool .ss-actions { margin-top: 16px; }
.cl-tool .ss-note { margin-top: 12px; }

/* --- the result -------------------------------------------------------- */

.cl-result {
  margin-top: 22px;
  border-top: 1px solid var(--line-strong);
  padding-top: 20px;
  animation: cl-rise 240ms ease-out;
}
@keyframes cl-rise {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}

.cl-result-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 14px;
}
.cl-result-title { margin: 0; }
.cl-count {
  color: var(--ink-soft);
  font-size: 0.9rem;
  font-weight: 500;
  margin: 0;
}
.cl-result-note {
  width: 100%;
  color: var(--ink-soft);
  font-size: 0.88rem;
  margin: 2px 0 0;
}

.cl-editnote {
  display: block;
  color: var(--ink-soft);
  font-size: 0.88rem;
  margin: 14px 0 6px;
}

textarea.cl-letter {
  width: 100%;
  background: var(--surface-white);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-small);
  padding: 18px 20px;
  font-family: var(--font-doc);
  font-size: 1rem;
  line-height: 1.7;
  min-height: 320px;
  resize: vertical;
}
textarea.cl-letter:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}

.cl-result-actions { margin-top: 12px; }

/* --- the sentence map --------------------------------------------------- */

.cl-mapwrap {
  margin-top: 24px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--paper);
  padding: 16px 18px 6px;
}
.cl-map-title { margin: 0 0 4px; }
.cl-map-intro { color: var(--ink-soft); font-size: 0.9rem; margin: 0 0 10px; }

.cl-map { list-style: none; margin: 0; padding: 0; }
.cl-map-line {
  display: grid;
  grid-template-columns: 18px 1fr;
  gap: 4px 12px;
  padding: 10px 0;
  border-top: 1px dashed var(--line);
}
.cl-map-line:first-child { border-top: none; }
.cl-map-mark {
  width: 9px;
  height: 9px;
  margin-top: 8px;
  border-radius: 50%;
  background: var(--accent);
}
.cl-map-quote {
  margin: 0;
  font-family: var(--font-doc);
  font-size: 0.98rem;
  line-height: 1.55;
  color: var(--ink);
}
.cl-map-src {
  grid-column: 2;
  margin: 2px 0 0;
  font-size: 0.84rem;
  color: var(--ink-soft);
}
.cl-map-cite { font-style: normal; color: var(--accent-ink); }

/* --- worked example ledger ---------------------------------------------- */

.cl-ledger {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: var(--radius);
  padding: 22px;
  box-shadow: 0 1px 2px rgba(32, 38, 30, 0.05);
}
.cl-ledger-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  margin-bottom: 8px;
}
.cl-sample-chip {
  display: inline-block;
  background: var(--accent-soft);
  border: 1px solid var(--accent-line);
  color: var(--accent-ink);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 3px 10px;
}
.cl-ledger-title { margin: 0; }

.cl-doc {
  background: var(--surface-white);
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  padding: 18px 20px;
  font-family: var(--font-doc);
  font-size: 0.98rem;
  line-height: 1.7;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  margin: 12px 0 0;
}
.cl-ledger .cl-mapwrap { background: var(--surface-white); }

.cl-raw {
  background: var(--surface-white);
  border: 1px solid var(--line);
  border-radius: var(--radius-small);
  padding: 12px 14px;
  font-family: var(--font-body);
  font-size: 0.875rem;
  line-height: 1.55;
  white-space: pre-wrap;
  overflow-wrap: break-word;
  color: var(--ink-soft);
  margin: 8px 0 0;
}
.cl-ledger details { margin-top: 12px; }
.cl-ledger summary {
  cursor: pointer;
  color: var(--accent-ink);
  font-weight: 500;
  padding: 10px 0;
  min-height: 44px;
  display: flex;
  align-items: center;
}
.cl-ledger summary:hover { color: var(--accent-deep); }
.cl-ledger-btn { margin-top: 14px; }

/* --- inner page heads, sections, points --------------------------------- */

.cl-page-head { padding-top: 8px; }
.cl-page-head h1 { max-width: 26ch; }
.cl-page-head .cl-lede { margin: 12px 0 0; }
.cl-cta-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }

.cl-duo-note, .cl-tool-note {
  color: var(--ink-soft);
  font-size: 0.95rem;
  margin: 14px auto 0;
  max-width: 68ch;
}

.cl-duo {
  display: grid;
  grid-template-columns: minmax(0, 6fr) minmax(0, 7fr);
  gap: 30px;
  align-items: start;
}
.cl-duo-side h2 { margin-top: 0; }

.cl-policy { max-width: 72ch; }

.ss-point-title { font-family: var(--font-doc); font-weight: 700; font-size: 1.05rem; }
.ss-point p, .ss-point { color: var(--ink-soft); }
.ss-point-title + p, .ss-point p { margin-top: 4px; }

.ss-band { background: var(--surface-deep); }

/* --- plans --------------------------------------------------------------- */

.ss-plan {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ss-plan[data-featured] {
  border: 2px solid var(--accent);
  box-shadow: 0 10px 28px rgba(143, 100, 0, 0.12);
}
.ss-plan-rec {
  display: inline-block;
  align-self: flex-start;
  background: var(--accent);
  color: var(--on-accent);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  border-radius: 999px;
  padding: 3px 10px;
}
.ss-plan-name { font-size: 1.2rem; }
.ss-plan-price { font-family: var(--font-doc); font-size: 2.05rem; font-weight: 700; color: var(--ink); line-height: 1.1; }
.ss-plan-period { color: var(--ink-soft); font-size: 0.92rem; }
.ss-plan-terms { color: var(--ink-soft); font-size: 0.92rem; }
.ss-plan-features { margin: 4px 0 0; padding: 0; list-style: none; color: var(--ink-soft); font-size: 0.94rem; }
.ss-plan-features li { padding: 5px 0 5px 20px; position: relative; }
.ss-plan-features li::before {
  content: "";
  position: absolute;
  left: 2px;
  top: 13px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--accent);
}
.ss-plan-action { margin-top: auto; padding-top: 10px; }
.ss-soon-note { color: var(--ink-soft); font-size: 0.92rem; margin: 8px 0 0; }

.ss-plan-periods {
  display: inline-flex;
  gap: 4px;
  background: var(--surface-deep);
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  padding: 4px;
}
.ss-plan-periods label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  padding: 7px 14px;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--ink-soft);
  cursor: pointer;
  min-height: 40px;
}
.ss-plan-periods input { accent-color: var(--accent); margin: 0; }
.ss-plan-periods label:has(input:checked) {
  background: var(--surface);
  color: var(--ink);
  border: 1px solid var(--line-strong);
}
.ss-plan-periods label:has(input:focus-visible) { outline: 2px solid var(--accent); outline-offset: 2px; }

/* --- faq ------------------------------------------------------------------ */

.ss-faq-item { border-top: 1px solid var(--line-strong); }
.ss-faq-item summary {
  list-style: none;
  cursor: pointer;
  padding: 14px 30px 14px 0;
  font-size: 1.05rem;
  position: relative;
  min-height: 44px;
  color: var(--ink);
}
.ss-faq-item summary::-webkit-details-marker { display: none; }
.ss-faq-item summary::after {
  content: "+";
  position: absolute;
  right: 4px;
  top: 10px;
  font-family: var(--font-body);
  font-size: 1.3rem;
  font-weight: 700;
  color: var(--accent);
}
.ss-faq-item[open] summary::after { content: "\\2212"; }
.ss-faq-item summary:hover { color: var(--accent-ink); }
.ss-faq-answer { color: var(--ink-soft); padding: 0 0 16px; max-width: 70ch; }
.ss-faq-answer p { margin: 0 0 10px; }

/* --- tables ----------------------------------------------------------------- */

.ss-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 4px; }
.cl-table { width: 100%; border-collapse: collapse; background: var(--surface); border: 1px solid var(--line-strong); border-radius: var(--radius-small); }
.cl-table caption { text-align: left; color: var(--ink-soft); font-size: 0.9rem; padding: 10px 12px; }
.cl-table th, .cl-table td {
  text-align: left;
  vertical-align: top;
  padding: 10px 14px;
  border-top: 1px solid var(--line);
  font-size: 0.94rem;
}
.cl-table thead th {
  border-top: none;
  background: var(--surface-deep);
  color: var(--ink);
  font-weight: 700;
  font-size: 0.88rem;
}
.cl-table tbody th[scope="row"] { font-weight: 700; color: var(--ink); white-space: nowrap; }
.cl-table td { color: var(--ink-soft); }
.cl-table .cl-tint { background: var(--accent-soft); }
.cl-checked { color: var(--ink-soft); font-size: 0.86rem; margin: 8px 0 0; }

/* --- article / reading prose (legal pages, PageRenderer bodies) ---------------- */

.ss-article { font-size: 1rem; }
.ss-article h2, .ss-article h3 { margin-top: 1.6em; }
.ss-article p, .ss-article li { color: var(--ink-soft); max-width: 72ch; }
.ss-article strong { color: var(--ink); }

/* --- closing and footer -------------------------------------------------------- */

.ss-closing { background: var(--dark); color: var(--on-dark); }
.ss-closing h2, .ss-closing h3 { color: var(--on-dark); }
.ss-closing p { color: var(--on-dark-soft); }
.ss-closing a:not(.ss-primary) { color: var(--gold-on-dark); text-decoration-color: var(--dark-line); }
.ss-closing a:not(.ss-primary):hover { color: var(--on-dark); text-decoration-color: var(--gold-on-dark); }
.ss-closing .ss-primary { box-shadow: none; }
.ss-closing :focus-visible { outline-color: var(--gold-on-dark); }

.ss-footer {
  background: var(--dark-deep);
  color: var(--on-dark-soft);
  border-top: 1px solid var(--dark-line);
}
.ss-footer a { color: var(--on-dark-soft); text-decoration: underline; text-decoration-color: var(--dark-line); text-underline-offset: 2px; }
.ss-footer a:hover { color: var(--gold-on-dark); text-decoration-color: var(--gold-on-dark); }
.ss-footer :focus-visible { outline-color: var(--gold-on-dark); }
.ss-footer h2, .cl-footer-heading {
  font-family: var(--font-body);
  font-weight: 700;
  font-size: 0.8rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--gold-on-dark);
}
.cl-footer-group { display: flex; flex-direction: column; gap: 10px; }
.cl-footer-links { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 8px; }
.ss-footer-small p { color: var(--on-dark-soft); font-size: 0.88rem; margin: 0 0 6px; }

/* --- contact form --------------------------------------------------------------- */

.cl-form {
  background: var(--surface);
  border: 1px solid var(--line-strong);
  border-top: 3px solid var(--accent);
  border-radius: var(--radius);
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 640px;
}
.cl-form .cl-label { margin-bottom: 0; }
.cl-form input[type="email"],
.cl-form textarea {
  width: 100%;
  background: var(--surface-white);
  color: var(--ink);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius-small);
  padding: 10px 12px;
  font: inherit;
  font-size: 0.95rem;
}
.cl-form input[type="email"]:focus,
.cl-form textarea:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.cl-status:empty { display: none; }

/* --- motion discipline ------------------------------------------------------------ */

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}

/* --- narrow screens ------------------------------------------------------------------ */

@media (max-width: 720px) {
  .cl-inputs { grid-template-columns: 1fr; }
  .cl-tool { padding: 16px; }
  .cl-ledger { padding: 16px; }
  .cl-page-head h1 { font-size: 1.75rem; }
  .cl-table tbody th[scope="row"] { white-space: normal; }
  .cl-duo { grid-template-columns: 1fr; }
}
`;
