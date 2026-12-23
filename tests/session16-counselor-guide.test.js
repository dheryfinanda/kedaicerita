const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const guideSource = fs.readFileSync("session16-counselor-guide.js", "utf8");
const personalitySource = fs.readFileSync("session16-personality-instruments.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const app = fs.readFileSync("app-v20261210.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const mainDoc = fs.readFileSync("docs/SESI16-PSIKOLOGI-KOGNITIF.md", "utf8");
const guideDoc = fs.readFileSync("docs/SESI16-PANDUAN-INTERPRETASI-KONSELOR.md", "utf8");

const expectedIds = [
  "KOG-MK-01","KOG-PS-02","KOG-KI-03","KOG-FK-04","KOG-PP-05",
  "KOG-PPN-06","KOG-PL-07","KOG-PM-08","KOG-MT-09","KOG-BK-10",
  "KOG-PA-11","KOG-DK-12","KOG-RK-13","KOG-PK-14","KOG-PR-15",
  "PREF-KEPRIBADIAN-32","IPIP-BIG5-50-ID",
  "EKSPLORASI-ENAM-DIMENSI-36","EKSPLORASI-KEKUATAN-KARAKTER-24"
];

test("counselor guide covers all 19 Session 16 instruments exactly once", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(guideSource, sandbox);
  const ids = sandbox.window.Session16CounselorGuide.entries.map(entry => entry.id);
  assert.equal(ids.length, 19);
  assert.equal(new Set(ids).size, 19);
  assert.deepEqual(Array.from(ids), expectedIds);
  for (const entry of sandbox.window.Session16CounselorGuide.entries) {
    assert.ok(entry.title && entry.focus && entry.caution, entry.id + " guide fields");
    assert.ok(entry.domains.length >= 4, entry.id + " domains");
    assert.ok(entry.prompts.length >= 2, entry.id + " interview prompts");
  }
});

test("guide rendering uses descriptive-only safeguards and includes each instrument", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(guideSource, sandbox);
  const html = sandbox.window.Session16CounselorGuide.render({}, value => String(value));
  for (const id of expectedIds) assert.ok(html.includes(id), id + " visible in rendered guide");
  assert.match(html, /bukan ukuran performa, IQ, atau kapasitas neurokognitif/);
  assert.match(html, /belum memiliki norma\/cut-off klinis/);
  assert.match(html, /Konselor tetap memegang kewenangan interpretasi akhir/);
});

test("IPIP item 4 is reverse-scored consistently in browser and Worker", () => {
  const sandbox = { window: {} };
  vm.runInNewContext(
    fs.readFileSync("instruments.js", "utf8") +
    fs.readFileSync("communication-instruments.js", "utf8") +
    fs.readFileSync("cognitive-instruments.js", "utf8") +
    personalitySource +
    "\nglobalThis.__catalog = INSTRUMENTS;",
    sandbox
  );
  const instrument = sandbox.__catalog["IPIP-BIG5-50-ID"];
  assert.ok(instrument);
  assert.ok(instrument.reverseItems.includes(3), "zero-based index 3 is item 4");
  const answers = Array(50).fill(3);
  answers[3] = 5;
  const result = instrument.score(answers);
  const stability = result.domains.find(domain => domain.name === "Stabilitas emosional");
  assert.equal(stability.total, 28);
  assert.equal(stability.mean, 2.8);
  const workerLine = worker.split("\n").find(line => line.includes('id:"IPIP-BIG5-50-ID"'));
  assert.ok(workerLine);
  const match = workerLine.match(/rev:\[([^\]]+)\]/);
  assert.ok(match);
  const workerReverse = match[1].split(",").map(Number);
  assert.ok(workerReverse.includes(4), "Worker uses one-based item number 4 for reverse scoring");
});

test("Sesi 16 guide is mounted only in the counselor's active Sesi 16 results and cached by PWA", () => {
  assert.match(app, /state\.meta\.activeSessionKey === "sesi16" && window\.Session16CounselorGuide/);
  assert.match(app, /Session16CounselorGuide\.render\(scores, escapeHtml\)/);
  const guideIndex = html.indexOf("session16-counselor-guide.js?v=20261212-sesi16-guide-v1");
  const appIndex = html.indexOf("app-v20261210.js?v=20261222-hasil-terpadu-v1");
  assert.ok(guideIndex >= 0 && appIndex > guideIndex);
  assert.match(sw, /session16-counselor-guide\.js\?v=20261212-sesi16-guide-v1/);
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});

test("Session 16 docs describe 19 instruments, 442 items, and responsible interpretation", () => {
  assert.match(mainDoc, /19 instrumen dan 442 butir/);
  assert.match(mainDoc, /belum menjalani adaptasi bahasa\/budaya atau validasi lokal/);
  assert.match(guideDoc, /Tidak tersedia norma populasi/);
  assert.match(guideDoc, /Konselor memegang kewenangan/);
  for (const id of expectedIds) assert.ok(guideDoc.includes(id), id + " in counselor guide documentation");
});
