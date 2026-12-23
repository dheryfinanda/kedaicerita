import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const clientRecords = readFileSync("client-records.js", "utf8");
const report = readFileSync("integrated-assessment-report.js", "utf8");
const dashboard = readFileSync("dashboard-ui.js", "utf8");
const recovery = readFileSync("dashboard-recovery.js", "utf8");
const index = readFileSync("index.html", "utf8");
const serviceWorker = readFileSync("sw-v11.js", "utf8");
const worker = readFileSync("worker.js", "utf8");

test("Hasil Asesmen aggregates all twenty-five sessions in canonical order across scores, psychology drafts, and recommendations",()=>{
  assert.match(clientRecords,/function orderedSessionKeys\(\)[\s\S]{0,240}length:25/);
  assert.match(clientRecords,/function canonicalSessionKey\([\s\S]{0,240}sesi/);
  assert.match(clientRecords,/Urutan sesi selalu Sesi 1–25/);
  assert.match(clientRecords,/sessionKeys\.forEach\(sessionKey=>\{[\s\S]{0,500}scoreRowsBySession/);
  assert.match(clientRecords,/const psych=makeCard\("3\. Hasil Asesmen Psikologis"[\s\S]*?sessionKeys\.forEach\(sessionKey=>\{/);
  assert.match(clientRecords,/const rec=makeCard\("7\. Rekomendasi Arah Intervensi Klinis"[\s\S]*?sessionKeys\.forEach\(sessionKey=>\{/);
  assert.match(clientRecords,/Belum diisi/);
  assert.match(clientRecords,/Belum tersedia/);
});

test("Hasil Asesmen refreshes the integrated client list when its tab opens", () => {
  assert.match(clientRecords, /window\.refreshIntegratedClientResults\s*=\s*loadList/);
  assert.match(dashboard, /selected\s*===\s*"documentation"[\s\S]{0,1000}mountIntegratedClientResults/);
  assert.match(dashboard, /refreshIntegratedClientResults/);
  assert.match(dashboard, /integrated-results-mount-status/);
  assert.match(recovery, /integrated-results-mount-status/);
  assert.match(recovery, /selected\s*===\s*"documentation"[\s\S]{0,1000}refreshIntegratedClientResults/);
  assert.match(clientRecords, /request\("\/api\/clients"\)/);
});

test("integrated results keep counselor access and the explicit workspace lock", () => {
  assert.match(clientRecords, /function getCounselorToken\(\)[\s\S]{0,220}asesmen_counselor_token/);
  assert.match(clientRecords, /typeof state!=="undefined" \? String\(state\.counselorToken\|\|""\)/);
  assert.match(clientRecords, /window\.mountIntegratedClientResults=start/);
  assert.match(clientRecords, /async function openWorkspace\(\)\s*\{if\(!counselorToken\(\)\)/);
  assert.match(clientRecords, /document\.addEventListener\("visibilitychange",[\s\S]{0,120}lock\(\)/);
});

test("immutable assessment asset copies stay byte-for-byte synchronized with reviewed source files",()=>{
 for(const [source,versioned] of [
  ["app.js","app-v20261210.js"],
  ["client-journaling.js","client-journaling-v20261210.js"],
  ["client-records.js","client-records-v20261210.js"],
  ["integrated-assessment-report.js","integrated-assessment-report-v20261210.js"],
  ["summary-journaling-card.js","summary-journaling-card-v20261210.js"]
 ]){
  assert.equal(readFileSync(source,"utf8"),readFileSync(versioned,"utf8"),versioned+" must match "+source);
 }
});

test("refreshed dashboard scripts are referenced by both the page and service worker", () => {
  const versions = {"dashboard-ui.js":"20261216-telehealth-legacy-route-v1","dashboard-recovery.js":"20261216-landscape-nav-fix-v8-journal-relocation"};
  for (const [path, version] of Object.entries(versions)) {
    assert.ok(index.includes(path + "?v=" + version));
    assert.ok(serviceWorker.includes("/" + path + "?v=" + version));
  }
  assert.ok(index.includes("client-records-v20261210.js"));
  assert.ok(serviceWorker.includes("/client-records-v20261210.js"));
  assert.ok(index.includes("integrated-assessment-report-v20261210.js"));
  assert.ok(serviceWorker.includes("/integrated-assessment-report-v20261210.js"));
});

test("dashboard recovery relocates an existing Jurnaling Klien panel out of Alat Tes Psikologi", () => {
  assert.match(recovery, /const journalPage = byId\("dashboard-section-client-journaling"\)/);
  assert.match(recovery, /if \(journalPage && journal && journal\.parentElement !== journalPage\) \{\s*journalPage\.appendChild\(journal\);/);
  assert.match(recovery, /mountExaminer\(journal\)/);
  assert.ok(index.includes("dashboard-recovery.js?v=20261216-landscape-nav-fix-v8-journal-relocation"));
  assert.ok(serviceWorker.includes("/dashboard-recovery.js?v=20261216-landscape-nav-fix-v8-journal-relocation"));
});

test("Jurnaling Klien workspace is always mounted and retried when its dashboard tab opens", () => {
  assert.match(dashboard, /let journalPanel = existingJournalPanels\.find/);
  assert.match(dashboard, /journalPanel\.parentElement !== journalPage\) journalPage\.appendChild\(journalPanel\)/);
  assert.doesNotMatch(dashboard, /if \(!journalPanel \|\| !journalPanel\.isConnected\)/);
  assert.match(dashboard, /const mountJournalWorkspace = \(\) =>/);
  assert.match(dashboard, /dashboard-section-client-journaling/);
  assert.match(dashboard, /mountJournalWorkspace\(\);/);
  assert.match(dashboard, /data-section="client-journaling"[^]*?dispatchEvent\(new Event\("counselor:dashboard-ready"\)\)/);
  assert.match(dashboard, /Ruang kerja Jurnaling Klien gagal diinisialisasi:/);
  assert.ok(index.includes("dashboard-ui.js?v=20261216-telehealth-legacy-route-v1-journal-single-owner-v3"));
  assert.ok(serviceWorker.includes("/dashboard-ui.js?v=20261216-telehealth-legacy-route-v1-journal-single-owner-v3"));
});

test("client detail errors are visible instead of looking like an empty report", () => {
  assert.match(clientRecords, /Detail klien belum dapat dimuat:/);
  assert.match(clientRecords, /Belum ada data klien tersimpan pada akun ini\./);
});

test("HIV psychosocial archives remain optional and require explicit, consent-filtered loading", () => {
  assert.match(clientRecords, /Muat arsip HIV\/psikososial \(opsional\)/);
  assert.match(clientRecords, /\/api\/hiv-psychosocial\/results\?clientId=/);
  assert.match(clientRecords, /item\.status==="completed"&&item\.scoringResult&&item\.consent&&item\.consent\.accepted===true/);
  assert.match(report, /Apakah Anda ingin menyertakan arsip asesmen HIV\/psikososial/);
  assert.match(report, /typeof state!==\"undefined\" \? String\(state\.counselorToken\|\|""\)/);
});

test("late client detail responses cannot replace the currently selected client", () => {
  assert.match(clientRecords, /activeClientRequest=0/);
  assert.match(clientRecords, /const requestId=\+\+activeClientRequest/);
  assert.match(clientRecords, /if\(requestId!==activeClientRequest\)return/);
  assert.match(clientRecords, /pending\.then\(cleanup,cleanup\)/);
  assert.match(clientRecords, /function lock\(\)\{activeClientRequest\+\+/);
});

 
test("late client-list responses cannot repopulate private data after the workspace is locked", () => {
  assert.match(clientRecords, /activeListRequest=0/);
  assert.match(clientRecords, /const requestId=\+\+activeListRequest/);
  assert.match(clientRecords, /requestId!==activeListRequest\|\|!unlocked\(\)/);
  assert.match(clientRecords, /function lock\(\)\{activeClientRequest\+\+;activeListRequest\+\+/);
});

test("AI draft preparation errors are visible in the selected client report", () => {
  assert.match(clientRecords, /Draf analisis belum tersedia/);
  assert.match(clientRecords, /const aiErrors=Object\.keys\(selected\.aiAssessmentErrors\|\|\{\}\)\.length/);
  assert.match(clientRecords, /Rincian tersedia pada bagian Hasil Asesmen Psikologis/);
});

test("the selected-client event is emitted once and asynchronous report rendering failures remain visible", () => {
  assert.equal((clientRecords.match(/clinical:client-selected/g)||[]).length, 1);
  assert.match(clientRecords, /Laporan belum dapat dirender lengkap:/);
});

test("PDF generation fails closed when clinical assessment results cannot be loaded", () => {
  assert.match(report, /api\("\/api\/clinical-assessment\/results\?clientId="\+encodeURIComponent\(clientId\)\)/);
  assert.doesNotMatch(report, /api\("\/api\/clinical-assessment\/results\?clientId="\+encodeURIComponent\(clientId\)\)\.catch/);
  assert.ok(report.includes("if(!clinical||String(clinical.clientId||\"\")!==String(clientId)||!Array.isArray(clinical.assessments))"));
  assert.match(report, /String\(client\.record\.clientId\|\|""\)!==String\(clientId\)/);
});

 
test("clinical and journal source failures are visible in the integrated report instead of silently omitted", () => {
  assert.match(clientRecords, /Status Kelengkapan Sumber Data/);
  assert.match(clientRecords, /Hasil asesmen klinis:/);
  assert.match(clientRecords, /Jurnaling klien:/);
});

test("examiner-corrected identity is preserved when questionnaire metadata contains blank or default values", () => {
  assert.match(worker, /const identity = Object\.assign\(\{\}, profile\.identity/);
  assert.ok(worker.includes("!/^klien(?: tanpa nama)?$/i.test(value)"));
  assert.ok(worker.includes("if ((!profileName || /^klien(?: tanpa nama)?$/i.test(profileName)) && questionnaireName) identity.fullName = questionnaireName;"));
  assert.ok(worker.includes("if (!existing && value) identity[field] = value;"));
});

 
test("integrated client view rejects journal, clinical, and HIV archive responses for a different Client ID",()=>{
 assert.match(clientRecords,/String\(journal\.client_id\|\|""\)!==String\(r\.clientId\)/);
 assert.match(clientRecords,/String\(clinical\.clientId\|\|""\)!==String\(r\.clientId\)/);
 assert.match(clientRecords,/String\(data\.clientId\|\|""\)!==String\(r\.clientId\)/);
 assert.match(report,/String\(journal\.client_id\|\|""\)!==String\(clientId\)/);
 assert.match(report,/String\(clinical\.clientId\|\|""\)!==String\(clientId\)/);
 assert.match(report,/String\(hiv\.clientId\|\|""\)!==String\(clientId\)/);
});

 
test("PDF report also validates journal and optional HIV archive Client IDs",()=>{
 assert.ok(report.includes("if(!journal||String(journal.client_id||\"\")!==String(clientId))"));
 assert.ok(report.includes("if(!hiv||String(hiv.clientId||\"\")!==String(clientId)||!Array.isArray(hiv.assessments))"));
});


test("integrated PDF makes drawing-result access restrictions and empty approved results visible", () => {
  assert.match(report, /drawing\.accessDenied === true/);
  assert.match(report, /akses hasil lengkap hanya tersedia bagi Psikolog Klinis atau Psikiater/);
  assert.match(report, /Belum ada hasil Sesi Menggambar yang telah disahkan/);
  assert.match(report, /accessDenied:true/);
  assert.match(readFileSync("integrated-assessment-report-v20261210.js", "utf8"), /drawing\.accessDenied === true/);
});
