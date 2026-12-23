const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const mainManifest = JSON.parse(fs.readFileSync("manifest.webmanifest","utf8"));
const journalManifest = JSON.parse(fs.readFileSync("jurnal/journal.webmanifest","utf8"));
const journalSw = fs.readFileSync("jurnal/sw.js","utf8");
const sw = fs.readFileSync("sw-v11.js","utf8");
const worker = fs.readFileSync("worker.js","utf8");
const app = fs.readFileSync("app.js","utf8");
const journalApp = fs.readFileSync("client-journaling.js","utf8");
const wrangler = fs.readFileSync("wrangler.toml","utf8");
const androidBuild = fs.readFileSync("android/app/build.gradle","utf8");

test("main and client journaling have separate installable PWA identities",()=>{
 assert.equal(mainManifest.start_url,"/");
 assert.equal(mainManifest.display,"standalone");
 assert.equal(journalManifest.start_url,"/jurnal/");
 assert.equal(journalManifest.scope,"/jurnal/");
 assert.equal(journalManifest.id,"/jurnal/");
 assert.equal(journalManifest.display,"standalone");
 assert.notEqual(mainManifest.id,journalManifest.id);
});
test("client and counselor PWAs have disjoint Service Worker scopes and caches",()=>{
 assert.match(journalSw,/jurnaling-harianku-shell-v1-/);
 assert.match(journalSw,/url\.pathname\.startsWith\("\/jurnal\/"\)/);
 assert.doesNotMatch(journalSw,/asesmen-klinis-shell/);
 assert.match(fs.readFileSync("jurnal/index.html","utf8"),/href="\/jurnal\/journal\.webmanifest"/);
 assert.match(fs.readFileSync("jurnal/index.html","utf8"),/client-journaling-v20261210\.js/);
 assert.match(journalSw,/jurnaling-harianku-shell-v1-/);
});



test("PWA service worker caches the app shell and displays urgent web push",()=>{
 assert.match(sw,/addEventListener\("install"/);
 assert.match(sw,/SHELL_URLS/);
 assert.match(sw,/event\.data\.json/);
 assert.ok(sw.includes("requireInteraction:urgent"));
 assert.ok(sw.includes("vibrate:urgent"));
});
test("questionnaire links keep client identity and generate independent opaque access codes",()=>{
 assert.match(app,/body:JSON\.stringify\(\{clientId:state\.clientId,type:type\}\)/);
 assert.match(app,/url\.searchParams\.set\("q", data\.code\)/);
 assert.match(worker,/questionnaire-link:" \+ codeHash/);
 assert.match(worker,/clientId, type, module:/);
});
test("all questionnaire and journal completion events use shared push pipeline",()=>{
 assert.match(worker,/lgbtq_hiv_awareness_completed/);
 assert.match(worker,/hiv_ims_social_research_completed/);
 assert.match(worker,/questionnaire_completion/);
 assert.match(worker,/journal_entry_completed/);
 assert.match(worker,/journal_urgent_signal/);
 assert.match(worker,/notifyCounselorOfEvent/);
});
test("automatic Worker version metadata is enabled and exposed",()=>{
 assert.match(wrangler,/\[version_metadata\]/);
 assert.match(wrangler,/binding = "CF_VERSION_METADATA"/);
 assert.match(worker,/url\.pathname === "\/api\/version"/);
 assert.match(worker,/function appVersionInfo\(env\)/);
 assert.match(app,/fetch\("\/api\/version"/);
});
test("live notifications have polling, foreground toast, badge, sound and vibration",()=>{
 assert.match(app,/12000/);
 assert.match(app,/counselor-live-toast/);
 assert.match(app,/setAppBadge/);
 assert.match(app,/AudioContext/);
 assert.match(app,/navigator\.vibrate/);
});

test("installed PWA fetches current deployed scripts before using offline cache",()=>{
 assert.match(sw,/const CACHE_PREFIX = "asesmen-klinis-shell-v81-hasil-terpadu-v1-"/);
 assert.ok(sw.includes('/dashboard-ui.js?v=20261216-telehealth-legacy-route-v1'));
 assert.ok(sw.includes('/psych-tools-workflow-htp-v3.js'));
 assert.ok(sw.includes('/dashboard-recovery.js?v=20261216-landscape-nav-fix-v8-journal-relocation'));
 assert.ok(sw.includes('/clinical-workspace-clean.css?v=20261216-clean-shell-v1'));
 assert.ok(!sw.includes('/theme-modern-lavender-counselor.css?v=20261212-counselor-palette-v2'));
 assert.ok(sw.includes('/assistant-floating.css?v=20261222-hasil-terpadu-v1'));
 assert.ok(sw.includes('/assistant-floating.js?v=20261222-hasil-terpadu-v1'));
 assert.ok(!sw.includes('/counselor-workspace-redesign.css?v=20261214-profile-profession-v1'));
 assert.ok(sw.includes('/counselor-workspace-redesign.js?v=20261214-layout3'));
 assert.match(sw,/fetch\(request,\{cache:"no-store"\}\)/);
 assert.doesNotMatch(sw,/return cached\|\|\(await network\)\|\|Response\.error\(\)/);
 assert.ok(fs.readFileSync("index.html","utf8").includes("app-v20261210.js?v=20261222-hasil-terpadu-v1"));
 assert.ok(sw.includes("/app-v20261210.js?v=20261222-hasil-terpadu-v1"));
 assert.match(app,/updateViaCache:"none"/);
});

test("counselor profile stays at the top-left without an intrusive install control",()=>{
 const index = fs.readFileSync("index.html","utf8");
 assert.ok(index.indexOf('id="counselor-profile-avatar"') < index.indexOf('id="btn-counselor-notifications"'));
 assert.match(index,/w-full px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3/);
 assert.ok(!index.includes('id="app-version-label"'));
 assert.ok(app.includes('textContent="AsesmenKlinisApp v."+String(data.version).replace(/^v\\.?/i,"")'));
 assert.ok(app.includes('textContent="AsesmenKlinisApp v.1.44"'));
 assert.ok(app.includes('replace(/^v\\.?/i,"")'));
 assert.doesNotMatch(app,/btn-install-asesmen-pwa|deferredAsesmenInstallPrompt/);
 assert.ok(app.includes('navigator.serviceWorker.register("/sw-v11.js"'));
 assert.ok(worker.includes('version:"1.44"'));
 assert.match(androidBuild,/versionCode 25/);
 assert.match(androidBuild,/versionName '1.44'/);
});

test("push is delivered once: foreground uses app refresh, background uses a non-renotifying OS alert",()=>{
 assert.match(sw,/visibleWindows\.length/);
 assert.match(sw,/asesmen-push-notification/);
 assert.match(sw,/renotify:false/);
 assert.match(sw,/asesmen-notification-opened/);
 assert.match(app,/notificationId/);
 assert.match(worker,/duplicateWindowMs/);
 assert.match(worker,/\/api\/notifications\/read/);
});

test("PWA uses a path-versioned service worker and rotates its offline cache",()=>{
 assert.ok(fs.existsSync("sw-v11.js"));
 assert.ok(sw.includes('CACHE_PREFIX = "asesmen-klinis-shell-v81-hasil-terpadu-v1-"'));
 assert.ok(sw.includes('client-journaling-v20261210.js'));
 assert.ok(app.includes('navigator.serviceWorker.register("/sw-v11.js"'));
 assert.ok(journalApp.includes('navigator.serviceWorker.register("/jurnal/sw.js"'));
});


test("counselor push notification clicks cannot navigate outside the application origin",()=>{
 assert.match(sw,/function safeNotificationTarget\(rawUrl\)/);
 assert.match(sw,/candidate\.origin !== self\.location\.origin/);
 assert.match(sw,/targetUrl=safeNotificationTarget\(data\.url\)/);
 assert.match(sw,/new URL\("\/\?notification=1", self\.location\.origin\)/);
});
