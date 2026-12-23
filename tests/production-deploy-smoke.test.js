const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const workflow = fs.readFileSync(".github/workflows/main.yml", "utf8");
const deployWorkflow = fs.readFileSync(".github/workflows/deploy-cloudflare.yml", "utf8");

test("production smoke test waits for the new Worker API release on both custom domains", () => {
  assert.match(workflow, /wait_for_api_release\(\)/);
  assert.match(workflow, /wait_for_page_content\(\)/);
  assert.doesNotMatch(workflow, /expected_build_id/);
  assert.match(workflow, /for attempt in \$\(seq 1 90\)/);
  assert.match(workflow, /sleep 2/);
  assert.match(workflow, /wait_for_api_release "\$base" "1\.44" "apex domain"/);
  assert.match(workflow, /wait_for_api_release "https:\/\/kedaicerita\.dheryfnanda\.workers\.dev" "1\.44" "www domain"/);
  assert.match(workflow, /wait_for_page_content "\$base\/" 'psych-tools-workflow-htp-v3\.js\?v=20261222-hasil-terpadu-v1'/);
  assert.match(workflow, /wait_for_page_content "\$base\/sw-v11\.js" '\/clinical-workspace-clean\.css\?v=20261216-clean-shell-v1'/);
  assert.match(workflow, /wait_for_page_content "https:\/\/kedaicerita\.dheryfnanda\.workers\.dev\/" 'psych-tools-workflow-htp-v3\.js\?v=20261222-hasil-terpadu-v1'/);
  assert.match(workflow, /did not expose API release/);
  assert.doesNotMatch(workflow, /d\.get\("version"\) == "1\.22"/);
});

test("production smoke verifies the exact integrated results scripts and Service Worker cache", () => {
  assert.match(workflow, /dashboard-ui\.js\?v=20261216-telehealth-legacy-route-v1/);
  assert.match(workflow, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  assert.ok(workflow.includes("clinical-workspace-clean.css?v=20261216-clean-shell-v1"));
  assert.ok(workflow.includes("dashboard-ui.js?v=20261216-telehealth-legacy-route-v1"));
  assert.match(workflow, /clinical-workspace-clean\.css\?v=20261216-clean-shell-v1.*www_html/);
  assert.match(workflow, /dashboard-recovery\.js\?v=20261216-landscape-nav-fix-v8-journal-relocation/);
  assert.match(workflow, /psych-tools-workflow-htp-v3\.js/);
  assert.match(deployWorkflow, /drawingPermissionsPromiseToken/);
  assert.match(deployWorkflow, /latest\.counselorToken === token/);
  assert.ok(deployWorkflow.includes('drawing-session-client-v7.js'));
  assert.ok(workflow.includes('drawing-session-client-v7.js'));
  assert.ok(deployWorkflow.includes("/api/drawing/session?token=invalid"));
  assert.ok(deployWorkflow.includes("/api/drawing/results?clientId=CLI-TEST"));
  assert.ok(deployWorkflow.includes("/api/drawing/permissions"));
  assert.match(workflow, /Retired special questionnaire UI is still present in production assets/);
  assert.match(workflow, /summary-journaling-card-v20261210\.js/);
  assert.match(workflow, /client-records-v20261210\.js/);
  assert.match(workflow, /Katalog memuat 25 sesi kuesioner; Sesi 1–24 dapat dibagikan melalui tautan khusus klien; Sesi 25 dikeluarkan dari pengisian klien\./);
  assert.match(workflow, /createAndCopyQuestionnaireLink\(item.key, true\)/);
  assert.ok(workflow.includes("grep -Fq '2[0-5]' <<< \"$workflow_js\""));
  assert.ok(workflow.includes("grep -Fq 'KSD-24' <<< \"$workflow_js\""));
  assert.match(workflow, /questionnaire_issue_status/);
  assert.match(workflow, /questionnaire_resolve_status/);
  assert.match(workflow, /wait_for_page_content "\$base\/sw-v11\.js"/);
  assert.ok(workflow.includes("client-journaling-v20261210.js"));
  assert.match(workflow, /session18-self-protection-instruments\.js\?v=20261212-sesi18-v1/);
  assert.ok(workflow.includes("session19-sleep-recovery-instruments.js?v=20261212-sesi19-v1"));
  assert.ok(workflow.includes("session20-grief-adaptation-instruments.js?v=20261212-sesi20-v1"));
  assert.ok(workflow.includes("session22-meaning-values-purpose-instruments.js?v=20261213-sesi22-v1"));
  assert.ok(workflow.includes("session23-digital-wellbeing-instruments.js?v=20261213-sesi23-v1"));
  assert.ok(workflow.includes("session24-social-welfare-instruments.js?v=20261213-sesi24-v1"));
  assert.ok(workflow.includes("session25-narrative-exploration.js?v=20261214-sesi25-v2"));
  assert.ok(workflow.includes("session25-clinical-instruments.js?v=20261215-sesi25-ssct60-v1"));
  assert.ok(workflow.includes("session24-social-welfare-instruments.js?v=20261213-sesi24-v1"));
  assert.match(workflow, /25 ordered sessions, 73 instruments, 1572 prompts/);
  assert.match(workflow, /printf '%s' "\$session21_instruments_js" > \/tmp\/production-session21-instruments\.js/);
  assert.match(workflow, /printf '%s' "\$session25_instruments_js" > \/tmp\/production-session25-instruments\.js/);
  assert.match(workflow, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.ok(workflow.includes("counselor-login-glass.css?v=20261216-ruangteduh-v1"));
  assert.ok(workflow.includes("assets/counseling-illustration.svg"));
  assert.ok(workflow.includes("grid-template-columns:repeat(4,minmax(0,1fr))!important"));
  assert.ok(workflow.includes('navigator.serviceWorker.register("/sw-v11.js"'));
  assert.match(workflow, /window\.mountIntegratedClientResults\(\)/);
  assert.match(workflow, /window\.mountIntegratedClientResults=start/);
  assert.match(workflow, /typeof state!==\"undefined\"/);
});

test("production smoke verifies RuangTeduh split-screen login, clean workspace, and removal of the clear button", () => {
  assert.ok(workflow.includes("grid-template-columns:minmax(0,1fr) minmax(0,1fr)"));
  assert.ok(workflow.includes("clinical-workspace-clean.css?v=20261216-clean-shell-v1"));
  assert.ok(workflow.includes('<button id="btn-cancel-pin"'));
  assert.ok(workflow.includes("asesmen-klinis-shell-v81-hasil-terpadu-v1-"));
  assert.ok(workflow.includes("counselor-login-glass.css?v=20261216-ruangteduh-v1"));
  assert.ok(workflow.includes("Ruang tenang untuk bercerita dan menjaga dirimu."));
});

test("production smoke verifies optional HIV archive and integrated PDF assets", () => {
  assert.match(workflow, /client-records-v20261210\.js/);
  assert.match(workflow, /integrated_report_js=.*integrated-assessment-report-v20261210\.js/);
  assert.match(workflow, /integrated_report_js=.*integrated-assessment-report-v20261210\.js/);
  assert.match(workflow, /Muat arsip HIV/);
  assert.match(workflow, /consent\.accepted===true/);
});

 
test("production smoke reports the exact failing command instead of an opaque exit code", () => {
  assert.match(workflow, /trap .*Production smoke verification failed.*BASH_COMMAND.* ERR/);
  assert.match(workflow, /set -x/);
});

const html = fs.readFileSync("index.html", "utf8");
const serviceWorker = fs.readFileSync("sw-v11.js", "utf8");

test("Menu 6 personality client asset is synchronized across HTML, PWA, and production smoke", () => {
  const personalityHtml = fs.readFileSync("personality-assessment.html", "utf8");
  assert.ok(personalityHtml.includes("personality-assessment-client.js?v=menu6-assessments-v2"));
  assert.ok(serviceWorker.includes("/personality-assessment-client.js?v=menu6-assessments-v2"));
  assert.ok(workflow.includes("personality-assessment-client.js?v=menu6-assessments-v2"));
  assert.ok(workflow.includes("personality-client.js?v=menu6-mbti40-v4"), "Production smoke must verify the current standalone MBTI client URL");
  assert.ok(workflow.includes("signatureDrawn=true"), "Production smoke must verify the deployed signature stroke guard");
  assert.ok(workflow.includes("/personality-client.js?v=menu6-mbti40-v4"), "Production smoke must verify the current PWA MBTI asset URL");
});

test("Sesi 25 application asset version is consistent across HTML, Service Worker, and production smoke", () => {
  const appSrcStart = html.indexOf('src="app-v20261210.js?v=');
  assert.ok(appSrcStart >= 0, "Sesi 25 app script must be present in index.html");
  const appSrcEnd = html.indexOf('"', appSrcStart + 5);
  const appScriptUrl = html.slice(appSrcStart + 5, appSrcEnd);
  assert.ok(serviceWorker.includes("/" + appScriptUrl), "Service Worker must precache the exact app script URL");
  assert.ok(workflow.includes(appScriptUrl), "Production smoke must request and verify the exact app script URL");
  assert.ok(html.includes("session25-trauma-instruments.js?v=20261215-sesi25-explicit-skip-v2"));
  assert.ok(html.includes("session25-clinical-instruments.js?v=20261215-sesi25-ssct60-v1"));
  assert.ok(html.includes("session25-narrative-exploration.js?v=20261214-sesi25-v2"));
  assert.ok(html.includes("communication-instruments.js?v=20261212-sesi16-v1"));
  assert.ok(html.includes("cognitive-instruments.js?v=20261212-sesi16-v1"));
  assert.ok(html.includes("session25-narrative-exploration.js?v=20261214-sesi25-v2"));
  assert.ok(serviceWorker.includes("/session25-trauma-instruments.js?v=20261215-sesi25-explicit-skip-v2"));
  assert.ok(serviceWorker.includes("/session25-clinical-instruments.js?v=20261215-sesi25-ssct60-v1"));
  assert.ok(serviceWorker.includes("/session25-narrative-exploration.js?v=20261214-sesi25-v2"));
  assert.ok(serviceWorker.includes("/communication-instruments.js?v=20261212-sesi16-v1"));
  assert.ok(serviceWorker.includes("/cognitive-instruments.js?v=20261212-sesi16-v1"));
  assert.ok(serviceWorker.includes("/session25-narrative-exploration.js?v=20261214-sesi25-v2"));
});

test("RuangTeduh dashboard assets and release are wired into the PWA shell", () => {
  const index = fs.readFileSync("index.html", "utf8");
  const shell = fs.readFileSync("sw-v11.js", "utf8");
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const drawer = fs.readFileSync("dashboard-drawer-navigation.js", "utf8");
  assert.ok(index.includes("ruangteduh-dashboard.css?v=20261216-responsive-layout-v4"));
  assert.ok(index.includes("ruangteduh-dashboard.js?v=20261216-rt-dashboard-v1"));
  assert.ok(shell.includes("/ruangteduh-dashboard.css?v=20261216-responsive-layout-v4"));
  assert.ok(shell.includes("/ruangteduh-dashboard.js?v=20261216-rt-dashboard-v1"));
  assert.match(drawer, /window\.innerWidth < 900/);
  assert.ok(dashboard.includes('displayLabel:"Dashboard"'));
  assert.ok(dashboard.includes('displayLabel:"Alat Test Psikologi"'));
  assert.ok(dashboard.includes('label:"Jurnaling Klien"'));
  assert.ok(dashboard.includes('displayLabel:"Telehealth Session"'));
  assert.ok(dashboard.includes('data-section="billing"'));
  assert.ok(dashboard.includes('aria-current","page"'));
});
