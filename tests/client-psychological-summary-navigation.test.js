const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

test("Hasil Asesmen menu mounts one integrated client report instead of two result submenus", () => {
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const index = fs.readFileSync("index.html", "utf8");
  assert.match(index, /id="integrated-results-host"/);
  assert.match(dashboard, /const integratedResultsHost = document\.getElementById\("integrated-results-host"\)/);
  assert.match(dashboard, /id:"documentation",label:"Hasil Asesmen"[\s\S]*?nodes:\[integratedResultsHost\]/);
  assert.doesNotMatch(dashboard, /data-results-tab="psychological"/);
  assert.doesNotMatch(dashboard, /data-results-tab="research"/);
  assert.doesNotMatch(dashboard, /Hasil Alat Test Psikologi/);
  assert.doesNotMatch(dashboard, /Hasil Asesmen Klinis &amp; Psikososial HIV/);
});

test("integrated client report replaces the old psychological and HIV result displays", () => {
  const records = fs.readFileSync("client-records.js", "utf8");
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  for (const heading of [
    "Ringkasan Skor & Hasil Instrumen",
    "Hasil Asesmen Psikologis",
    "Asesmen HIV & Psikososial (Opsional)",
    "Ringkasan Jurnal Klien",
    "Rekomendasi Arah Intervensi Klinis",
    "HASIL SESUAI SOAP"
  ]) assert.ok(records.includes(heading), "integrated view includes "+heading);
  assert.match(records, /request\("\/api\/journal\/30days\?clientId="/);
  assert.match(records, /request\("\/api\/clinical-assessment\/results\?clientId="/);
  assert.match(records, /clinical:client-selected/);
  assert.match(report, /Cetak Laporan Terintegrasi \(PDF A4\)/);
  assert.match(report, /Apakah Anda ingin menyertakan arsip asesmen HIV\/psikososial/);
});

test("HIV/psychosocial archive remains opt-in and is not automatically mounted as a separate result menu", () => {
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const hiv = fs.readFileSync("hiv-psychosocial-dashboard.js", "utf8");
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  assert.doesNotMatch(dashboard, /id = "hiv-psychosocial-results"/);
  assert.match(hiv, /if\(resultsHost\)/);
  assert.match(report, /x\.status==="completed"&&x\.scoringResult&&x\.consent\?\.accepted===true/);
});

test("dashboard recovery does not recreate the retired two-result submenu", () => {
  const recovery = fs.readFileSync("dashboard-recovery.js", "utf8");
  assert.match(recovery, /id:"documentation", label:"Hasil Asesmen"[\s\S]*?nodes:\[integratedResultsHost\]/);
  assert.doesNotMatch(recovery, /ensureResultsSubmenus|nodes:\[integratedResultsHost, affirmative\]/);
  assert.doesNotMatch(recovery, /2\. Hasil Asesmen Klinis &amp; Psikososial HIV/);
  assert.doesNotMatch(recovery, /data-results-tab="psychological"/);
  assert.doesNotMatch(recovery, /data-results-tab="research"/);
});
test("unrelated client summary and clinical documentation menus remain mounted", () => {
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  assert.match(dashboard, /id:"worksheets",label:"Lembar Kerja Ringkasan"[\s\S]*?nodes:\[clientSummaryMenu,clientSummaryWorkspace\]/);
  assert.match(dashboard, /id:"adult-record",label:"Rekam Klien"[\s\S]*?nodes:\[adultRecord,documentation\]/);
});
