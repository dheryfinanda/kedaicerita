const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("clinical-workspace-clean.css", "utf8");
const ruangTeduhCss = fs.readFileSync("ruangteduh-dashboard.css", "utf8");
const loginCss = fs.readFileSync("counselor-login-glass.css", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const billingCss = fs.readFileSync("billing.css", "utf8");
const workflow = fs.readFileSync(".github/workflows/main.yml", "utf8");
const dashboardRecovery = fs.readFileSync("dashboard-recovery.js", "utf8");
const assistantCss = fs.readFileSync("assistant-floating.css", "utf8");

test("the clean counselor workspace is the final dashboard stylesheet and replaces retired layout layers", () => {
  const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
  const cleanIndex = links.findIndex(href => href.startsWith("clinical-workspace-clean.css?"));
  const ruangTeduhIndex = links.findIndex(href => href.startsWith("ruangteduh-dashboard.css?"));
  const loginIndex = links.findIndex(href => href.startsWith("counselor-login-glass.css?"));
  const billingIndex = links.findIndex(href => href.startsWith("billing.css?"));
  assert.ok(cleanIndex >= 0 && ruangTeduhIndex > cleanIndex && billingIndex === links.length - 1, "RuangTeduh CSS must follow the clean shell; Billing styles may follow only as a scoped module.");
  assert.ok(billingCss.includes("body.rt-billing-public-page"));
  assert.ok(billingCss.includes(".rt-billing,.rt-billing *"));
  assert.ok(!billingCss.includes("body{margin:0}"));
  assert.ok(loginIndex >= 0 && cleanIndex > loginIndex && ruangTeduhIndex > cleanIndex, "Dashboard CSS must load after the isolated login CSS.");
  for (const retired of ["counselor-ui-polish.css", "ui-ux-consistency.css", "reference-workspace-design.css", "dashboard-landscape-authority.css", "dashboard-fullscreen-layout.css", "clinical-workspace-ui.css", "theme-modern-lavender-counselor.css"]) {
    assert.ok(!html.includes(retired), "Retired stylesheet must not be linked: " + retired);
    assert.ok(!sw.includes("/" + retired), "Retired stylesheet must not be precached: " + retired);
  }
  assert.ok(sw.includes("/clinical-workspace-clean.css?v=20261216-clean-shell-v1"));
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.ok(workflow.includes("clinical-workspace-clean.css?v=20261216-clean-shell-v1"));
  assert.ok(workflow.includes("asesmen-klinis-shell-v81-hasil-terpadu-v1-"));
});

test("every first-party stylesheet linked by the app shell is precached at its exact version", () => {
  const stylesheetUrls = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(match => match[1]);
  for (const url of stylesheetUrls) {
    const cacheUrl = url.startsWith("/") ? url : "/" + url;
    assert.ok(sw.includes(JSON.stringify(cacheUrl)), "PWA shell must precache the exact stylesheet URL: " + cacheUrl);
  }
});

test("desktop and tablet landscape use a fixed vertical sidebar and full-width remaining content", () => {
  assert.match(css, /--ak-shell-sidebar:256px/);
  assert.match(css, /position:fixed!important; inset:0 auto 0 0!important/);
  assert.match(css, /width:var\(--ak-shell-sidebar\)!important/);
  assert.match(css, /width:calc\(100% - var\(--ak-shell-sidebar\)\)!important/);
  assert.match(css, /@media \(min-width:600px\) and \(max-width:899px\) and \(orientation:landscape\)/);
  assert.match(css, /height:100dvh!important/);
  assert.match(css, /overflow-y:auto!important/);
});

test("portrait mobile uses an accessible off-canvas drawer without a bottom dock", () => {
  assert.match(css, /@media \(max-width:899px\) and \(orientation:portrait\)/);
  assert.match(css, /transform:translateX\(-105%\)!important/);
  assert.match(css, /counselor-drawer-open #counselor-bottom-nav/);
  assert.match(css, /overflow-x:clip!important/);
  assert.match(css, /env\(safe-area-inset-top\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
  assert.doesNotMatch(css, /left:50%|translateX\(-50%\)|grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
});

test("clinical form controls remain full-width, readable and keyboard-visible", () => {
  assert.match(css, /#clinician-report-panel input:not\(\[type=checkbox\]\)/);
  assert.match(css, /width:100%; max-width:100%; min-width:0/);
  assert.match(css, /min-height:42px!important/);
  assert.match(css, /textarea \{ min-height:104px!important; \}/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:reduce/);
});

test("RuangTeduh login is isolated, responsive and retains the existing authentication handler", () => {
  assert.ok(!html.includes('<button id="btn-cancel-pin"'), "No clear/reset control is shown on the login screen");
  assert.ok(html.includes('<span id="btn-cancel-pin" hidden'), "The hidden compatibility anchor remains for the legacy listener");
  assert.ok(html.includes('id="btn-verify-pin"'), "The existing backend login action remains connected");
  assert.ok(html.includes('id="clinician-username-input"'));
  assert.ok(html.includes('id="clinician-password-input"'));
  assert.ok(html.includes('<span id="btn-toggle-login-password" hidden'), "Only a hidden compatibility anchor remains; no visible password-toggle control is shown");
  assert.ok(!html.includes('<button id="btn-toggle-login-password"'));
  assert.ok(html.includes('class="rt-brand-panel"'));
  assert.ok(html.includes('class="ruangteduh-auth-box"'));
  assert.ok(loginCss.includes("grid-template-columns:minmax(0,1fr) minmax(0,1fr)"));
  assert.ok(loginCss.includes("background:#5B3FA0"));
  assert.ok(loginCss.includes("backdrop-filter:none !important"));
  assert.ok(loginCss.includes("@media (max-width:899px)"));
  assert.ok(workflow.includes("counselor-login-glass.css?v=20261216-ruangteduh-v1"));
  assert.ok(sw.includes("/counselor-login-glass.css?v=20261216-ruangteduh-v1"));
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

test("dashboard stylesheet is scoped away from login and protected client views", () => {
  assert.match(ruangTeduhCss, /body\.counselor-dashboard-active/);
  assert.doesNotMatch(ruangTeduhCss, /body\.auth-login-active/);
  assert.doesNotMatch(ruangTeduhCss, /#client-journal-root|#client-share-link-input|#client-research-qr/);
  assert.match(css, /#view-clinician > \.login-visual-panel/);
});

test("the new workspace keeps the six workspaces, client results and clinical panels available", () => {
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  assert.match(dashboard, /id:"overview"/);
  assert.match(dashboard, /id:"psych-tests"/);
  assert.match(dashboard, /id:"documentation"/);
  assert.match(dashboard, /id:"worksheets"/);
  assert.match(dashboard, /id:"adult-record"/);
  assert.match(dashboard, /id:"telehealth-session"/);
  assert.match(dashboard, /id="clients-results-list"/);
  assert.match(dashboard, /id="client-result-detail"/);
  assert.match(css, /dashboard-section-panel\[hidden\]/);
  assert.match(css, /overview-stat/);
});

test("AI Copilot and dashboard recovery remain independent of the replaced shell styles", () => {
  assert.match(assistantCss, /#general-ai-assistant-root/);
  assert.match(assistantCss, /z-index:2147483000!important/);
  const start = dashboardRecovery.indexOf("function makeStyles()");
  const end = dashboardRecovery.indexOf("function createResultsPanel", start);
  assert.ok(start >= 0 && end > start);
  const recoveryStyles = dashboardRecovery.slice(start, end);
  assert.ok(recoveryStyles.includes("#dashboard-recovery-content"));
  assert.ok(!recoveryStyles.includes("#counselor-bottom-nav"));
  assert.ok(html.includes("assistant-floating.js?v=20261222-hasil-terpadu-v1"));
  assert.ok(html.includes("dashboard-recovery.js?v=20261216-landscape-nav-fix-v8-journal-relocation"));
});
