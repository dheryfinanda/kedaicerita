const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app-v20261210.js", "utf8");
const resultsUi = fs.readFileSync("client-records-v20261210.js", "utf8");
const reportPdf = fs.readFileSync("integrated-assessment-report-v20261210.js", "utf8");

function sessionConfig() {
  const start = app.indexOf("const SESSION_CONFIG = {");
  const end = app.indexOf("\n};", start);
  assert.ok(start >= 0 && end > start, "SESSION_CONFIG must exist");
  const sandbox = {};
  vm.runInNewContext(app.slice(start, end + 3) + "\nglobalThis.config = SESSION_CONFIG;", sandbox);
  return sandbox.config;
}

test("integrated results catalog contains all 25 isolated questionnaire sessions", () => {
  const config = sessionConfig();
  assert.equal(Object.keys(config).length, 25);
  for (let n = 14; n <= 25; n++) {
    const key = "sesi" + n;
    assert.ok(config[key], key + " must be registered");
    assert.equal(config[key].key, key);
    assert.ok(config[key].instruments.length > 0, key + " must expose its instruments");
  }
});

test("integrated results orders sessions 1 through 25 without truncating at session 13", () => {
  const start = resultsUi.indexOf("function orderedSessionKeys(){");
  const end = resultsUi.indexOf("\n    function canonicalSessionKey", start);
  assert.ok(start >= 0 && end > start, "orderedSessionKeys must exist");
  const runtime = { SESSION_CONFIG: sessionConfig() };
  vm.runInNewContext(resultsUi.slice(start, end) + "\nglobalThis.getKeys = orderedSessionKeys;", runtime);
  const keys = Array.from(runtime.getKeys());
  assert.equal(keys.length, 25);
  assert.deepEqual(keys, Array.from({ length: 25 }, (_, i) => "sesi" + (i + 1)));
  assert.deepEqual(keys.slice(13), Array.from({ length: 12 }, (_, i) => "sesi" + (i + 14)));
});

test("score summary consumes stored submissions for every configured session", () => {
  const start = resultsUi.indexOf('const scores=makeCard("2. Ringkasan Skor & Hasil Instrumen"');
  const end = resultsUi.indexOf("shell.append(scores);", start);
  assert.ok(start >= 0 && end > start, "score summary renderer must exist");
  const source = resultsUi.slice(start, end);
  assert.ok(source.includes("Object.entries(r.questionnaires||{})"));
  assert.ok(source.includes("canonicalSessionKey(rawSessionKey)"));
  assert.ok(source.includes("const scoreRowsBySession=new Map(sessionKeys.map"));
  assert.ok(source.includes("sessionKeys.forEach(sessionKey=>"));
  assert.ok(source.includes("submission.completed===true"));
});

test("psychological results and recommendations render one entry per session 1–24", () => {
  const start = resultsUi.indexOf('const psych=makeCard("3. Hasil Asesmen Psikologis"');
  const end = resultsUi.indexOf("shell.append(psych);", start);
  assert.ok(start >= 0 && end > start, "psychological results renderer must exist");
  const source = resultsUi.slice(start, end);
  assert.ok(source.includes("const aiDrafts=r.aiAssessments||{}"));
  assert.ok(source.includes("clinicalAssessments.forEach"));
  assert.ok(source.includes("sessionKeys.forEach(sessionKey=>"));
  assert.ok(source.includes("aiDrafts[sessionKey]"));
  assert.ok(source.includes("clinicalBySession.get(sessionKey)"));

  const recStart = resultsUi.indexOf('const rec=makeCard("7. Rekomendasi Arah Intervensi Klinis"');
  const recEnd = resultsUi.indexOf("shell.append(rec);", recStart);
  assert.ok(recStart >= 0 && recEnd > recStart, "recommendations renderer must exist");
  assert.ok(resultsUi.slice(recStart, recEnd).includes("sessionKeys.forEach(sessionKey=>"));
});

test("integrated PDF summary maps saved questionnaire scores through the 25-session catalog", () => {
  const start = reportPdf.indexOf("function legacyInstrumentRows(record)");
  const end = reportPdf.indexOf("\n  function newAssessmentRows", start);
  assert.ok(start >= 0 && end > start, "legacyInstrumentRows must exist");
  const source = reportPdf.slice(start, end);
  assert.ok(source.includes("Object.entries(record.questionnaires||{})"));
  assert.ok(source.includes("SESSION_CONFIG[sessionKey]"));
  assert.ok(source.includes("inst.score"));
  assert.ok(source.includes("submission.completed!==true"));
});

test("integrated results workspace reads server-authoritative per-session report status and sections", () => {
  assert.ok(resultsUi.includes('/api/report?clientId='));
  assert.ok(resultsUi.includes('const reportSnapshots=reportResults.map'));
  assert.ok(resultsUi.includes('const reportWorkflow=makeCard("4. Status Laporan Klinis per Sesi"'));
  assert.ok(resultsUi.includes('reportStatusLabels[status]'));
  assert.ok(resultsUi.includes('Status Dokumen Terintegrasi: DRAF — Belum Disahkan'));
  assert.doesNotMatch(resultsUi, /Status Laporan: DRAF — Belum Disahkan/);
});

test("integrated PDF includes server-approved seven-section report snapshots per session", () => {
  assert.ok(reportPdf.includes('function buildSessionReportWorkflow(snapshots)'));
  assert.ok(reportPdf.includes('/api/report?clientId='));
  assert.ok(reportPdf.includes('buildSessionReportWorkflow(reportSnapshots)'));
  assert.ok(reportPdf.includes('reportSnapshots=await Promise.all(reportKeys.map'));
});
