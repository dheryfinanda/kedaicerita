const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");

const app = fs.readFileSync("app.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
const hub = fs.readFileSync("lgbtq-hiv-awareness-hub.js", "utf8");
const records = fs.readFileSync("client-records.js", "utf8");
const journalPage = fs.readFileSync("jurnal/index.html", "utf8");
const journalClient = fs.readFileSync("client-journaling.js", "utf8");

test("questionnaire link issuance supports all twenty-five implemented sessions with strict session scope", () => {
  assert.match(worker, /\["\/api\/allow-session","\/api\/allow-questionnaire"\]\.includes\(url\.pathname\)/);
  assert.match(worker, /const QUESTIONNAIRE_SESSION_KEYS = Object\.freeze\(\[[^\]]*"sesi25"\]\)/);
  assert.match(worker, /questionnaireLink\.sessionKey !== sessionKey/);
  assert.match(app, /function showQuestionnairesDisabled\(\)/);
  assert.match(app, /SESSION_KEYS\.indexOf\(sessionKey\) !== -1/);
});


test("client questionnaire reads and writes require a valid share token and matching session code", () => {
  const readStart = worker.indexOf("async function handleGetClientSession");
  const readEnd = worker.indexOf("function validateSessionSubmission", readStart);
  const readFn = worker.slice(readStart, readEnd);
  assert.match(readFn, /authorizeClientRequest\(request, clientId, env, hasSignedQuestionnaireCode\)/);
  assert.match(readFn, /questionnaire-link:/);
  assert.match(readFn, /delete safeRecord\.submissions/);
  assert.doesNotMatch(readFn, /accessRole !== "counselor".*410/);
  const writeStart = worker.indexOf("async function handleSaveClientProgress");
  const writeEnd = worker.indexOf("async function handleGetClientPsychologicalSummary", writeStart);
  const writeFn = worker.slice(writeStart, writeEnd);
  assert.match(writeFn, /Kode tautan khusus wajib disertakan/);
  assert.match(writeFn, /questionnaireLink\.sessionKey !== sessionKey/);
  assert.match(writeFn, /X-Questionnaire-Code/);
  assert.match(worker, /const packetRaw = await env\.ASESMEN_KV\.get\("clinical-packet:" \+ clientId\)/);
});


test("new HIV/psychosocial result panel replaces the cluster archive UI and retains the legacy data module", () => {
  const newDashboard = fs.readFileSync("hiv-psychosocial-dashboard.js", "utf8");
  const core = fs.readFileSync("hiv-psychosocial-core.js", "utf8");
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  assert.doesNotMatch(dashboard, /Hasil Asesmen Klinis &amp; Psikososial HIV/);
  assert.doesNotMatch(dashboard, /id = "hiv-psychosocial-results"/);
  assert.ok(report.includes("Apakah Anda ingin menyertakan arsip asesmen HIV/psikososial"));
  assert.doesNotMatch(dashboard, /Arsip Hasil Klaster HIV, IMS & Sikap Sosial/);
  assert.doesNotMatch(dashboard, /resultsOnly:true/);
  assert.doesNotMatch(dashboard, /lgbtq-hiv-awareness-menu-container/);
  assert.doesNotMatch(dashboard, /btn-affirmative-ai-analysis/);
  assert.match(newDashboard, /hiv-psychosocial-link-tools/);
  assert.match(newDashboard, /SESI AKTIF/);
  assert.ok(newDashboard.includes("K1 — ODHIV (21 item) dan K2 — Masyarakat (24 butir)"));
  assert.match(newDashboard, /Buat tautan K1/);
  assert.match(newDashboard, /Buat tautan K2/);
  assert.match(newDashboard, /hiv-k1-human-coverage/);
  assert.match(newDashboard, /\/api\/hiv-psychosocial\/link/);
  assert.match(newDashboard, /hiv-psychosocial-results-ui/);
  assert.match(newDashboard, /renderReportEditor/);
  assert.match(hub, /function resultsHtml\(\)/);
  assert.match(core, /function scoreK1/);
  assert.match(core, /function scoreK2/);
});
test("Jurnaling Klien page, client module, examiner panel and API remain intact", () => {
  assert.match(dashboard, /createExaminerPanel\(\)/);
  assert.match(dashboard, /nodes:\[summary\]/);
  assert.match(dashboard, /id:"client-journaling",label:"Jurnaling Klien"[\s\S]*?nodes:\[journalPanel\]/);
  assert.match(dashboard, /nodes:\[sessionTools\]/);
  assert.match(journalPage, /client-journal-root/);
  assert.match(journalPage, /client-journaling-v20261210\.js/);
  assert.match(journalClient, /window\.ClientJournaling=/);
  assert.match(worker, /\["\/api\/journal\/30days","\/api\/journal\/30days\/feedback","\/api\/journal\/30days\/signal"\]/);
  assert.match(worker, /async function handleClientJournal30\(/);
});

test("clinical workspace remains in Rekam Klien and delete actions remain unchanged", () => {
  assert.match(records, /dashboard-section-adult-record/);
  assert.match(records, /deleteClientFromList\(c\.clientId\)/);
  assert.match(records, /cw-delete-client/);
  assert.match(dashboard, /remove\.textContent="Hapus"/);
  assert.match(dashboard, /method:"DELETE"/);
});
