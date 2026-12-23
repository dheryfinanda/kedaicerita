const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const source = fs.readFileSync("lgbtq-hiv-awareness-hub.js", "utf8");
const sandbox = { window: {} };
vm.runInNewContext(source, sandbox);
const hub = sandbox.window.LgbtqHivAwarenessHub;

test("historical HIV/IMS scoring reverses unfavorable items and returns the saved domains", () => {
  const score = hub.scoreResearch(Array(30).fill(4));
  assert.equal(score.answeredCount, 30);
  assert.equal(score.complete, true);
  assert.equal(score.totalScore, 84);
  assert.equal(score.secII.score, 31);
  assert.equal(score.secIII.score, 25);
  assert.equal(score.secIV.score, 28);
});

test("historical counselor notes remain score-derived and descriptive", () => {
  const answers = Array(30).fill(4);
  answers.splice(0, 10, ...Array(10).fill(1));
  const score = hub.scoreResearch(answers);
  const note = hub.buildCounselorNote(score);
  assert.match(note, /Catatan otomatis berbasis skoring lokal \(bukan keluaran AI\)/);
  assert.match(note, /Pemahaman HIV & IMS/);
  assert.match(note, /Area dengan persentase skor relatif paling rendah: Pemahaman HIV & IMS/);
  assert.match(note, /bukan sebagai kelemahan atau karakteristik tetap klien/);
});

test("incomplete historical answers produce no domain conclusion or priority ranking", () => {
  const score = hub.scoreResearch([4, 4, null, ...Array(27).fill(null)]);
  const note = hub.buildCounselorNote(score);
  assert.equal(score.complete, false);
  assert.match(note, /Pengisian belum lengkap/);
  assert.match(note, /Jangan menyimpulkan profil domain dari data parsial/);
  assert.doesNotMatch(note, /Area dengan persentase skor relatif paling rendah/);
});

test("historical result rendering retains client identity, answer scoring and editable counselor notes", () => {
  const results = source.slice(source.indexOf("function resultsHtml(){"), source.indexOf("function reportText(){"));
  assert.match(results, /1\. Identitas Klien/);
  assert.match(results, /2\. Jawaban dan Skoring Klien/);
  assert.match(results, /3\. Hasil Akhir Sementara dan Observasi Lanjutan/);
  assert.match(results, /affirmative-counselor-conclusion/);
  assert.match(results, /dapat diedit konselor/);
  assert.match(results, /scoreAffirmativeQuestionnaire/);
  assert.match(results, /scoreResearch/);
});

test("new independent HIV results replace the old panel without deleting historical assessment definitions", () => {
  const app = fs.readFileSync("app.js", "utf8");
  const html = fs.readFileSync("index.html", "utf8");
  const dashboard = fs.readFileSync("dashboard-ui.js", "utf8");
  const newDashboard = fs.readFileSync("hiv-psychosocial-dashboard.js", "utf8");
  const report = fs.readFileSync("integrated-assessment-report.js", "utf8");
  assert.match(app, /function showQuestionnairesDisabled\(\)/);
  assert.match(app, /SESSION_KEYS\.indexOf\(signedLink\.sessionKey\) !== -1/);
  assert.match(html, /id="questionnaires-disabled-notice"/);
  assert.match(newDashboard, /\/api\/hiv-psychosocial\/link/);
  assert.ok(report.includes("Apakah Anda ingin menyertakan arsip asesmen HIV/psikososial"));
  assert.ok(report.includes('x.status==="completed"&&x.scoringResult&&x.consent?.accepted===true'));
  assert.doesNotMatch(dashboard, /Arsip Hasil Klaster HIV, IMS & Sikap Sosial/);
  assert.doesNotMatch(dashboard, /resultsOnly:true/);
  assert.doesNotMatch(dashboard, /lgbtq-hiv-awareness-menu-container/);
  assert.doesNotMatch(dashboard, /btn-affirmative-ai-analysis/);
  assert.match(newDashboard, /SESI AKTIF/);
  assert.match(newDashboard, /\/api\/hiv-psychosocial\/link/);
  assert.match(newDashboard, /renderReportEditor/);
  assert.match(source, /function resultsHtml\(\)/);
  assert.match(source, /function scoreResearch\(/);
});
test("the four implemented questionnaire sessions use independent signed links", () => {
  const worker = fs.readFileSync("worker.js", "utf8");
  assert.ok(worker.includes('const sessionKeys = QUESTIONNAIRE_SESSION_KEYS;'));
  assert.doesNotMatch(worker, /record\.allowedSession = type/);
  assert.match(worker, /sessionKey:\s*type/);
  assert.match(worker, /A signed invitation carries its own immutable sessionKey/);
  assert.match(worker, /sessionKey:\s*type/);
  assert.match(worker, /questionnaireLink.sessionKey !== sessionKey/);
  assert.match(worker, /Kode tautan khusus wajib disertakan/);
  assert.match(worker, /Seluruh kuisioner sedang dinonaktifkan untuk penggantian/);
  assert.match(worker, /\/api\/allow-questionnaire/);
});
