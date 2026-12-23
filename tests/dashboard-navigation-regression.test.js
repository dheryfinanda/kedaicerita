const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const html = fs.readFileSync("index.html", "utf8");
const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
const recovery = fs.readFileSync("dashboard-recovery.js", "utf8");
const cleanWorkspaceCss = fs.readFileSync("clinical-workspace-clean.css", "utf8");
const psychTools = fs.readFileSync("psych-tools-workflow.js", "utf8");

test("counselor dashboard retains all seven primary workspaces", () => {
  for (const label of [
    "Ringkasan",
    "Alat Tes Psikologi",
    "Jurnaling Klien",
    "Hasil Asesmen",
    "Lembar Kerja Ringkasan",
    "Rekam Klien",
    "Telehealth Session",
  ]) assert.ok(dashboard.includes('label:"' + label + '"'), "Missing dashboard tab: " + label);

  for (const id of [
    "clinician-session-access",
    "clinician-documentation",
    "dashboard-summary-view",
    "adult-record-panel",
    "client-summary-menu",
    "client-summary-workspace"
  ]) assert.ok(html.includes('id="' + id + '"'), "Missing workspace node: " + id);

  assert.ok(dashboard.includes("nodes:[summary]"));
  assert.ok(dashboard.includes("nodes:[journalPanel]"));
  assert.ok(dashboard.includes('id:"client-journaling",label:"Jurnaling Klien"'));
  assert.ok(dashboard.includes("nodes:[integratedResultsHost]"));
  assert.doesNotMatch(dashboard,/affirmativeTools|clinician-lgbtq-tools/);
  assert.doesNotMatch(recovery,/clinician-lgbtq-tools|nodes:\[integratedResultsHost, affirmative\]/);
  assert.doesNotMatch(html,/id="clinician-lgbtq-tools"/);
  assert.doesNotMatch(psychTools,/Kuesioner Khusus|data-special-questionnaire|createAndCopySpecialQuestionnaireLink/);
  assert.match(psychTools,/Pengisian Sesi 1–24 tersedia melalui tautan khusus klien; Sesi 25 dikeluarkan dari pengisian klien\./);
  assert.match(psychTools,/K1 dan K2 tersedia pada bagian Khusus HIV/);
  assert.ok(dashboard.includes("nodes:[clientSummaryMenu,clientSummaryWorkspace]"));
  assert.ok(dashboard.includes("nodes:[adultRecord,documentation]"));
  assert.ok(dashboard.includes('data-overview-section="worksheets"'));
  assert.ok(!dashboard.includes("Agenda konseling"));
  assert.ok(!dashboard.includes("overview-awareness-count"));
  assert.ok(dashboard.includes("nodes:[clientSummaryMenu,clientSummaryWorkspace]"));
  assert.ok(dashboard.includes("nodes:[adultRecord,documentation]"));
  assert.ok(dashboard.includes("panel.appendChild(nav)"));
  assert.ok(dashboard.includes("nodes:[integratedResultsHost]"));
  assert.doesNotMatch(dashboard,/affirmativeTools|clinician-lgbtq-tools/);
  assert.doesNotMatch(recovery,/clinician-lgbtq-tools|nodes:\[integratedResultsHost, affirmative\]/);
  assert.doesNotMatch(html,/id="clinician-lgbtq-tools"/);
  assert.doesNotMatch(psychTools,/Kuesioner Khusus|data-special-questionnaire|createAndCopySpecialQuestionnaireLink/);
  assert.match(psychTools,/Pengisian Sesi 1–24 tersedia melalui tautan khusus klien; Sesi 25 dikeluarkan dari pengisian klien\./);
  assert.match(psychTools,/K1 dan K2 tersedia pada bagian Khusus HIV/);
  assert.ok(dashboard.includes('id:"documentation",label:"Hasil Asesmen"'));
  assert.doesNotMatch(dashboard,/data-results-tab="psychological"|data-results-tab="research"/);
  assert.doesNotMatch(dashboard,/Hasil Alat Tes Psikologi|Hasil Asesmen Klinis &amp; Psikososial HIV/);
  assert.ok(!dashboard.includes('documentation.classList.add("hidden")'));
  const journalMountAt = dashboard.indexOf("window.ClientJournaling.mountExaminer(journalPanel);");
  const contentAttachAt = dashboard.indexOf("main.replaceChildren(content);");
  assert.ok(contentAttachAt >= 0 && journalMountAt > contentAttachAt, "Jurnaling must mount after its form controls are attached to the live DOM.");
  assert.ok(dashboard.includes('journalPanel.dataset.examinerMounted = "true"'));
  assert.ok(dashboard.includes('"dashboard-section-panel"+(index===0'));
  assert.match(cleanWorkspaceCss, /body\.counselor-dashboard-active \.dashboard-section-panel\[hidden\]\s*\{\s*display:none!important/);
  assert.match(cleanWorkspaceCss, /body\.counselor-dashboard-active \.dashboard-section-panel\.is-active:not\(\[hidden\]\)\s*\{\s*display:block!important/);
  assert.match(recovery, /const activePage = existingPages\.find\(page => page\.id === selectedPageId\)/);
  assert.match(recovery, /page\.classList\.toggle\("is-active",active\)/);
  assert.match(recovery, /tab\.setAttribute\("aria-selected",active\?"true":"false"\)/);
  assert.match(dashboard, /page\.hidden=!active/);
  assert.match(dashboard, /page\.setAttribute\("aria-hidden",active\?"false":"true"\)/);
  assert.match(dashboard, /nav\.setAttribute\("role","tablist"\)/);
  assert.match(dashboard, /page\.setAttribute\("aria-labelledby",button\.id\)/);
  assert.match(dashboard, /button\.tabIndex=index===0\?0:-1/);
  assert.match(dashboard, /const activateDashboardSection = selected =>/);
  assert.match(dashboard, /if\(!activeTab\|\|!activePage\)/);
  assert.match(dashboard, /nav\.addEventListener\("keydown"/);
  assert.match(recovery, /page\.hidden=!active/);
  assert.match(recovery, /page\.setAttribute\("aria-hidden",active\?"false":"true"\)/);
  assert.match(recovery, /function setActiveDashboardSection\(nav, content, selected\)/);
  assert.match(recovery, /function ensureDashboardTabSemantics\(nav, content\)/);
  assert.match(recovery, /function bindDashboardKeyboardNavigation\(nav\)/);
  assert.doesNotMatch(recovery, /grid-template-columns:repeat\(6,minmax\(0,1fr\)\)/);
  assert.match(cleanWorkspaceCss, /--ak-shell-sidebar:256px/);
  assert.match(cleanWorkspaceCss, /display:flex!important/);
  assert.doesNotMatch(recovery, /grid-template-columns:repeat\(7,minmax\(0,1fr\)\)/);
});

test("desktop and landscape layouts use the clean shell without a bottom dock", () => {
  const cleanWorkspace = fs.readFileSync("clinical-workspace-clean.css", "utf8");
  const drawer = fs.readFileSync("dashboard-drawer-navigation.js", "utf8");
  const manifest = JSON.parse(fs.readFileSync("manifest.webmanifest", "utf8"));
  const serviceWorker = fs.readFileSync("sw-v11.js", "utf8");
  assert.match(cleanWorkspace, /--ak-shell-sidebar:256px/);
  assert.match(cleanWorkspace, /@media \(min-width:600px\) and \(max-width:899px\) and \(orientation:landscape\)/);
  assert.match(cleanWorkspace, /position:fixed!important; inset:0 auto 0 0!important/);
  assert.match(cleanWorkspace, /width:calc\(100% - var\(--ak-shell-sidebar\)\)/);
  assert.match(drawer, /const isMobileDrawer = \(\) => window\.innerWidth < 900;/);
  assert.doesNotMatch(dashboard, /dashboard-section-layout-style/);
  assert.equal(manifest.orientation, "any");
  assert.match(html, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(html, /dashboard-ui\.js\?v=20261216-telehealth-legacy-route-v1/);
  assert.match(serviceWorker, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.match(serviceWorker, /dashboard-drawer-navigation\.js\?v=20261216-desktop-slide-v7/);
});

test("dashboard overview refresh is explicitly triggered after counselor authentication", () => {
  const app = fs.readFileSync("app.js", "utf8");
  assert.match(dashboard, /counselor:dashboard-ready/);
  assert.match(app, /dispatchEvent\(new Event\("counselor:dashboard-ready"\)\)/);
  assert.match(dashboard, /loadSubmittedClients\(\)/);
  assert.ok(dashboard.includes('id="clients-results-status"'), "Overview must mount the client list status element.");
  assert.ok(dashboard.includes('id="clients-results-list"'), "Overview must mount the client list host.");
  assert.ok(dashboard.includes('id="client-result-detail"'), "Overview must mount the client result detail host.");
  assert.match(dashboard, /if\(!detail\)\{console\.error\("Panel detail hasil klien tidak tersedia\."\);return;\}/);
  assert.match(html, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.match(cleanWorkspaceCss, /orientation:landscape/);
  assert.match(cleanWorkspaceCss, /display:flex!important;[\s\S]*?flex-direction:column!important/);
  assert.match(cleanWorkspaceCss, /width:calc\(100% - var\(--ak-shell-sidebar\)\)/);
  assert.match(cleanWorkspaceCss, /height:100dvh!important/);
});

test("dashboard and floating AI Copilot scripts remain loaded by the main app", () => {
  assert.match(html, /dashboard-ui\.js\?v=20/);
  assert.match(html, /dashboard-recovery\.js\?v=20261216-landscape-nav-fix-v8-journal-relocation/);
  assert.match(html, /assistant-floating\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(html, /assistant-floating\.css\?v=20261222-hasil-terpadu-v1/);
  assert.ok(dashboard.includes('nav.id = "counselor-bottom-nav"'));
  assert.ok(dashboard.includes('nav.dataset.dashboardNavigationBound = "true"'));
  assert.ok(recovery.includes('function bindExistingNavigation(nav, content)'));
  assert.ok(recovery.includes('bindExistingNavigation(nav, content);'));
  assert.ok(recovery.includes('nav.querySelectorAll("[data-section]").length >= 6 && existingPages.length >= 6'));
  assert.ok(!recovery.includes('nav.querySelectorAll("[data-section]").length >= 7'));
});

test("AI Copilot floating launcher is mounted and not removed by dashboard navigation", () => {
  const assistant = fs.readFileSync("assistant-floating.js", "utf8");
  const recovery = fs.readFileSync("dashboard-recovery.js", "utf8");
  assert.ok(assistant.includes('root.id = "general-ai-assistant-root"'));
  assert.ok(assistant.includes('id="general-ai-assistant-toggle"'));
  assert.ok(!dashboard.includes('removeChild(document.getElementById("assistant-floating-button"))'));
  assert.ok(recovery.includes('id:"overview", label:"Ringkasan"'));
  assert.ok(recovery.includes('id:"psych-tests", label:"Alat Tes Psikologi"'));

  assert.ok(recovery.includes("nodes:[summary]"));
  assert.ok(recovery.includes("nodes:[journal]"));
  assert.ok(recovery.includes('id:"client-journaling", label:"Jurnaling Klien"'));
  assert.ok(recovery.includes("nodes:[sessionTools]"));
  assert.ok(dashboard.includes("nodes:[summary]"));
  assert.ok(dashboard.includes("nodes:[journalPanel]"));
  assert.ok(dashboard.includes('id:"client-journaling",label:"Jurnaling Klien"'));
  assert.ok(dashboard.includes("nodes:[sessionTools]"));
  assert.ok(!recovery.includes('data-psych-tools-tab="journal"'));
  assert.ok(!dashboard.includes('data-psych-tools-tab="journal"'));
  assert.ok(recovery.includes('id:"documentation", label:"Hasil Asesmen"'));
  assert.ok(recovery.includes('id:"adult-record", label:"Rekam Klien"'));
  assert.ok(recovery.includes('id:"worksheets", label:"Lembar Kerja Ringkasan"'));
  assert.match(dashboard,/dashboardSection:selected/);
  assert.match(dashboard,/restoringDashboardHistory/);
  assert.match(recovery,/restoringFallbackHistory/);
});


test("RuangTeduh login branding, minimal controls and horizontal back gestures are explicit",()=>{
  const loginStart=html.indexOf('<section id="view-clinician"');
  const loginEnd=html.indexOf('id="clinician-report-panel"',loginStart);
  const loginMarkup=html.slice(loginStart,loginEnd);
  assert.ok(loginMarkup.includes("KedaiCerita"));
  assert.ok(loginMarkup.includes("Ruang tenang untuk bercerita dan menjaga dirimu."));
  assert.ok(loginMarkup.includes('placeholder="User"'));
  assert.ok(loginMarkup.includes('placeholder="Password"'));
  assert.ok(!loginMarkup.includes('placeholder="Dhery.Finanda"'));
  assert.ok(!loginMarkup.includes("Masuk ke Workspace Konselor"));
  assert.ok(!loginMarkup.includes("Mendengarkan, Memahami dengan Empati"));
  assert.ok(!loginMarkup.includes("Privasi dilindungi."));
  assert.ok(!loginMarkup.includes("Lupa kata sandi"));
  assert.ok(!loginMarkup.includes("Daftar"));
  assert.match(html,/overscroll-behavior-x:\s*none/);
  assert.match(html,/touch-action:\s*pan-y pinch-zoom/);
  const app=fs.readFileSync("app.js","utf8");
  assert.match(app,/function installAsesmenAppBackNavigation\(\)/);
  assert.match(app,/Math\.abs\(dx\)<76/);
  assert.match(app,/history\.back\(\)/);
  assert.match(app,/installAsesmenAppBackNavigation\(\);/);
});

test("mobile dashboard navigation keeps readable labels in a seven-item navigation dock", () => {
  const copilotCss = fs.readFileSync("assistant-floating.css", "utf8");
  const recovery = fs.readFileSync("dashboard-recovery.js", "utf8");
  assert.match(copilotCss, /@media\(max-width:600px\) and \(orientation:portrait\)/);
  assert.match(copilotCss, /display:flex!important;flex-flow:row nowrap!important/);
  assert.match(copilotCss, /overflow-x:auto!important/);
  assert.match(copilotCss, /scroll-snap-type:x mandatory!important/);
  assert.match(copilotCss, /\.dashboard-nav-label[\s\S]*white-space:normal!important/);
  assert.match(recovery, /dashboard-nav-icon dashboard-recovery-icon/);
  assert.match(recovery, /dashboard-nav-label/);
  assert.match(copilotCss, /\.dashboard-telecounseling-link/);
});
