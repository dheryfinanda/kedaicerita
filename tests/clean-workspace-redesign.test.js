const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");

const html=fs.readFileSync("index.html","utf8");
const dashboard=fs.readFileSync("dashboard-ui.js","utf8");
const shell=fs.readFileSync("clinical-workspace-clean.css","utf8");
const app=fs.readFileSync("app.js","utf8");
const journalHtml=fs.readFileSync("jurnal/index.html","utf8");
const journalManifest=JSON.parse(fs.readFileSync("jurnal/journal.webmanifest","utf8"));
const journalSw=fs.readFileSync("jurnal/sw.js","utf8");

test("dashboard uses one clean workspace stylesheet instead of the retired CSS stack",()=>{
  assert.match(html,/clinical-workspace-clean\.css\?v=20261216-clean-shell-v1/);
  for(const legacy of [
    "counselor-workspace-redesign.css",
    "clinical-workspace-ui.css",
    "counselor-ui-polish.css",
    "theme-modern-lavender-counselor.css",
    "dashboard-drawer-navigation.css",
    "dashboard-fullscreen-layout.css",
    "ui-ux-consistency.css",
    "reference-workspace-design.css",
    "dashboard-landscape-authority.css"
  ]) assert.doesNotMatch(html,new RegExp(legacy.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));
});

test("dashboard layout no longer injects a competing fixed bottom dock at runtime",()=>{
  assert.doesNotMatch(dashboard,/dashboard-section-layout-style/);
  assert.doesNotMatch(dashboard,/left:\s*50%\s*!important[\s\S]{0,180}bottom:/);
  assert.match(shell,/body\.counselor-dashboard-active #counselor-bottom-nav\.dashboard-section-nav/);
  assert.match(shell,/@media \(min-width:600px\) and \(max-width:899px\) and \(orientation:landscape\)/);
  assert.match(shell,/translateX\(-105%\)/);
});

test("new workspace stylesheet is scoped to the authenticated counselor dashboard",()=>{
  assert.match(shell,/body\.counselor-dashboard-active/);
  assert.doesNotMatch(shell,/#client-journal-root|#client-journaling-panel|#client-share-link-input|#client-research-qr/);
});

test("Jurnaling Harianku remains a separate unchanged client PWA entry point",()=>{
  assert.equal(journalManifest.id,"/jurnal/");
  assert.equal(journalManifest.start_url,"/jurnal/");
  assert.equal(journalManifest.scope,"/jurnal/");
  assert.match(journalHtml,/<div id="client-journal-root"><\/div>/);
  assert.match(journalHtml,/client-journaling-v20261210\.js/);
  assert.match(journalHtml,/\/jurnal\/update-ui\.js/);
  assert.match(journalSw,/jurnaling-harianku-shell-v1-/);
});

test("client questionnaire link issuance and QR flow remain intact",()=>{
  assert.match(app,/async function createAndCopyQuestionnaireLink\(type, shouldCopy\)/);
  assert.match(app,/fetch\("\/api\/questionnaire-link"/);
  assert.match(app,/client-share-link-input/);
  assert.match(app,/renderQuestionnaireQr\("client-research-qr", value\)/);
  assert.match(app,/window\.createAndCopyQuestionnaireLink = createAndCopyQuestionnaireLink/);
});
