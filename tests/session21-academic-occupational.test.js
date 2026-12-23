const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app-v20261210.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const source = fs.readFileSync("session21-academic-occupational-instruments.js", "utf8");

const sandbox = { window: {} };
vm.runInNewContext(
  fs.readFileSync("instruments.js", "utf8") +
  fs.readFileSync("communication-instruments.js", "utf8") +
  fs.readFileSync("cognitive-instruments.js", "utf8") +
  fs.readFileSync("session16-personality-instruments.js", "utf8") +
  fs.readFileSync("session17-soft-skills-instruments.js", "utf8") +
  fs.readFileSync("session18-self-protection-instruments.js", "utf8") +
  fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8") +
  fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8") +
  source + "\nglobalThis.__catalog=INSTRUMENTS; globalThis.__s21=window.PsychologySession21Catalog;",
  sandbox
);

test("FAKP-24 registers 24 original items across four six-item dimensions", () => {
  const instrument = sandbox.__catalog["FAKP-24"];
  assert.ok(instrument);
  assert.equal(instrument.items.length, 24);
  assert.equal(instrument.scale.length, 5);
  assert.equal(instrument.dimensions.length, 4);
  assert.equal(sandbox.__s21.itemCount, 24);
  assert.equal(sandbox.__s21.dimensionCount, 4);
  assert.equal(instrument.standardized, false);
  assert.equal(instrument.diagnosticUse, false);
  assert.equal(instrument.exploratory, true);
  assert.match(instrument.clientInstruction, /30 hari terakhir/);
  assert.match(instrument.clientInstruction, /18 tahun ke atas/);
  assert.match(instrument.clientInstruction, /bukan alat diagnosis/);
});

test("FAKP-24 scoring is descriptive and matches domain boundaries", () => {
  const instrument = sandbox.__catalog["FAKP-24"];
  const result = instrument.score(Array(24).fill(2));
  assert.equal(result.total, 48);
  assert.equal(result.totalRange, "0–96");
  assert.equal(result.domains.length, 4);
  assert.ok(result.domains.every(d => d.total === 12 && d.range === "0–24" && d.itemCount === 6));
  assert.equal(result.severity, "descriptive");
  assert.match(result.level, /tidak ada norma, cut-off, kategori keparahan, atau diagnosis/i);
  assert.match(result.interpretationNote, /belum tervalidasi/i);
  assert.match(result.interpretationNote, /tidak boleh digunakan untuk keputusan penerimaan/i);
  assert.equal(instrument.score(Array(23).fill(2)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
});

test("FAKP-24 accepts endpoints and rejects malformed or out-of-range answers", () => {
  const instrument = sandbox.__catalog["FAKP-24"];
  assert.equal(instrument.score(Array(24).fill(0)).total, 0);
  assert.equal(instrument.score(Array(24).fill(4)).total, 96);
  assert.equal(instrument.score(Array(24).fill(-1)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(25).fill(2)).scoringStatus, "incomplete");
});

test("Sesi 21 is isolated in client routing, Worker validation, and server scoring", () => {
  assert.match(app, /sesi21:\{key:"sesi21",label:"Sesi 21"/);
  assert.match(app, /"FAKP-24"/);
  assert.match(worker, /sesi21:\s*\{\s*"FAKP-24":\s*\{\s*length:\s*24,\s*min:\s*0,\s*max:\s*4\s*\}\s*\}/);
  assert.match(worker, /"sesi25"\]/);
  const start = worker.indexOf("function calculateServerClinicalScores(");
  const end = worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits", start);
  assert.ok(start >= 0 && end > start);
  const scoringSandbox = {};
  vm.runInNewContext(worker.slice(start,end)+"\nglobalThis.__calculate=calculateServerClinicalScores;",scoringSandbox);
  const answers = Array.from({length:24},(_,i)=>i%5);
  const client = sandbox.__catalog["FAKP-24"].score(answers);
  const server = scoringSandbox.__calculate("sesi21",{"FAKP-24":answers})["FAKP-24"];
  assert.ok(server);
  assert.equal(server.totalDescriptive,client.total);
  assert.deepEqual(Array.from(server.domains,d=>[d.name,d.total,d.mean]),Array.from(client.domains,d=>[d.name,d.total,d.mean]));
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi20",{"FAKP-24":answers})),[]);
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi21",{"FAKP-24":Array(23).fill(2)})),[]);
});

test("Sesi 21 instrument is loaded in the client and PWA cache with a new version", () => {
  assert.match(html,/session21-academic-occupational-instruments\.js\?v=20261212-sesi21-v1/);
  assert.match(sw,/session21-academic-occupational-instruments\.js\?v=20261212-sesi21-v1/);
  assert.match(sw,/asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});
