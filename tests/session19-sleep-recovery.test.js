const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app-v20261210.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const source = fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8");

const sandbox = { window: {} };
vm.runInNewContext(
  fs.readFileSync("instruments.js", "utf8") +
  fs.readFileSync("communication-instruments.js", "utf8") +
  fs.readFileSync("cognitive-instruments.js", "utf8") +
  fs.readFileSync("session16-personality-instruments.js", "utf8") +
  fs.readFileSync("session17-soft-skills-instruments.js", "utf8") +
  fs.readFileSync("session18-self-protection-instruments.js", "utf8") +
  source +
  fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8") + fs.readFileSync("session21-academic-occupational-instruments.js", "utf8") + "\n" + fs.readFileSync("session22-meaning-values-purpose-instruments.js", "utf8") + fs.readFileSync("session23-digital-wellbeing-instruments.js", "utf8") + fs.readFileSync("session24-social-welfare-instruments.js", "utf8") + "\nglobalThis.__catalog = INSTRUMENTS; globalThis.__s19 = window.PsychologySession19Catalog;",
  sandbox
);

test("IPTP-24 registers 24 original items across four six-item dimensions", () => {
  const instrument = sandbox.__catalog["IPTP-24"];
  assert.ok(instrument);
  assert.equal(instrument.items.length, 24);
  assert.equal(instrument.scale.length, 5);
  assert.equal(instrument.dimensions.length, 4);
  assert.equal(sandbox.__s19.itemCount, 24);
  assert.equal(sandbox.__s19.dimensionCount, 4);
  assert.equal(instrument.standardized, false);
  assert.equal(instrument.diagnosticUse, false);
  assert.equal(instrument.exploratory, true);
  assert.equal(instrument.targetPopulation, "Dewasa (18 tahun ke atas)");
  assert.match(instrument.clientInstruction, /18 tahun ke atas/);
});

test("IPTP-24 client scoring returns descriptive domain summaries and no clinical category", () => {
  const instrument = sandbox.__catalog["IPTP-24"];
  const result = instrument.score(Array(24).fill(2));
  assert.equal(result.total, 48);
  assert.equal(result.totalRange, "0–96");
  assert.equal(result.domains.length, 4);
  assert.ok(result.domains.every(domain => domain.total === 12 && domain.range === "0–24"));
  assert.equal(result.severity, "descriptive");
  assert.match(result.level, /tidak ada norma, cut-off, kategori keparahan, atau diagnosis/i);
  assert.match(result.interpretationNote, /belum tervalidasi/i);
  assert.equal(instrument.score(Array(23).fill(2)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
});

test("IPTP-24 Worker validation and deterministic scores match client results", () => {
  assert.match(worker, /sesi19: \{ "IPTP-24": \{ length:24, min:0, max:4 \} \}/);
  assert.match(worker, /const QUESTIONNAIRE_SESSION_KEYS = Object\.freeze\(\[[^\]]*"sesi25"\]\)/);
  const start = worker.indexOf("function calculateServerClinicalScores(");
  const end = worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits", start);
  assert.ok(start >= 0 && end > start);
  const scoringSandbox = {};
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.__calculate = calculateServerClinicalScores;", scoringSandbox);
  const answers = Array.from({length:24}, (_, index) => index % 5);
  const client = sandbox.__catalog["IPTP-24"].score(answers);
  const server = scoringSandbox.__calculate("sesi19", {"IPTP-24":answers})["IPTP-24"];
  assert.ok(server);
  assert.equal(server.totalDescriptive, client.total);
  assert.deepEqual(
    Array.from(server.domains, d => [d.name,d.total,d.mean]),
    Array.from(client.domains, d => [d.name,d.total,d.mean])
  );
  assert.equal(server.exploratory, true);
  assert.equal(server.assessmentType, "self-report");
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi19", {"IPTP-24":Array(23).fill(2)})), []);
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi19", {"IPTP-24":Array(24).fill(5)})), []);
});

test("Sesi 19 is loaded by the client and PWA shell with its own cache version", () => {
  assert.match(app, /sesi19:\{key:"sesi19",label:"Sesi 19"/);
  assert.match(html, /session19-sleep-recovery-instruments\.js\?v=20261212-sesi19-v1/);
  assert.match(sw, /session19-sleep-recovery-instruments\.js\?v=20261212-sesi19-v1/);
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
});


function extractFunction(source, marker) {
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, "Missing function " + marker);
  const open = source.indexOf("{", start);
  assert.notEqual(open, -1, "Missing function body " + marker);
  let depth = 0;
  let quote = "";
  let escaped = false;
  for (let i = open; i < source.length; i++) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error("Unbalanced function body " + marker);
}

test("IPTP-24 accepts both valid scale endpoints, including zero, without coercion", () => {
  const instrument = sandbox.__catalog["IPTP-24"];
  const zero = instrument.score(Array(24).fill(0));
  const maximum = instrument.score(Array(24).fill(4));
  assert.equal(zero.scoringStatus, "scored");
  assert.equal(zero.total, 0);
  assert.ok(zero.domains.every(domain => domain.total === 0));
  assert.equal(maximum.scoringStatus, "scored");
  assert.equal(maximum.total, 96);
  assert.ok(maximum.domains.every(domain => domain.total === 24));
  assert.equal(instrument.score(Array(24).fill(-1)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(25).fill(2)).scoringStatus, "incomplete");
});

test("Sesi 19 Worker accepts valid draft values but rejects incomplete final submissions", () => {
  const source = extractFunction(worker, "function validateSessionSubmission(");
  const validationSandbox = {};
  vm.runInNewContext("function schemaHasDual(schema) { return schema && schema.type === \"dual\"; }\n" + source + "\nglobalThis.__validate = validateSessionSubmission;", validationSandbox);
  const validZero = { answers: { "IPTP-24": Array(24).fill(0) } };
  const validMax = { answers: { "IPTP-24": Array(24).fill(4) } };
  const partial = { answers: { "IPTP-24": Array(24).fill(null).map((v, i) => i === 0 ? 0 : v) } };
  assert.equal(validationSandbox.__validate("sesi19", validZero, true).ok, true);
  assert.equal(validationSandbox.__validate("sesi19", validMax, true).ok, true);
  assert.equal(validationSandbox.__validate("sesi19", partial, false).ok, true);
  assert.equal(validationSandbox.__validate("sesi19", partial, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi19", { answers: { "IPTP-24": Array(24).fill(5) } }, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi19", { answers: { "IPTP-24": Array(25).fill(2) } }, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi18", validZero, true).ok, false);
});


test("the deployed app bundle builds exactly the 24 IPTP-24 client questions for Sesi 19", () => {
  function between(source, startMarker, endMarker) {
    const start = source.indexOf(startMarker);
    assert.notEqual(start, -1, "Missing start marker: " + startMarker);
    const end = source.indexOf(endMarker, start);
    assert.notEqual(end, -1, "Missing end marker: " + endMarker);
    return source.slice(start, end);
  }
  const configSandbox = {};
  const configSource = between(app, "const SESSION_CONFIG = {", "\n};") +
    "\n};\nglobalThis.__config = SESSION_CONFIG; globalThis.__keys = Object.keys(SESSION_CONFIG);";
  vm.runInNewContext(configSource, configSandbox);
  const sessionConfig = configSandbox.__config;
  const sessionKeys = Array.from(configSandbox.__keys);
  assert.deepEqual(Array.from(sessionConfig.sesi19.instruments), ["IPTP-24"]);
  assert.equal(sessionKeys.length, 25);

  const queueSource = between(app, "function buildQuestionQueue(sessionKey) {", "\nfunction renderCurrentQuestion()");
  const queueSandbox = {
    SESSION_CONFIG: sessionConfig,
    SESSION_KEYS: sessionKeys,
    INSTRUMENTS: sandbox.__catalog,
    state: {
      meta: { activeSessionKey: "sesi19" },
      queueSessionKey: "",
      selectedIds: [],
      timingByInstrument: {},
      answers: {},
      bullyingContextAnswers: [],
      queue: [],
      currentIndex: 0
    }
  };
  vm.runInNewContext(queueSource, queueSandbox);
  queueSandbox.buildQuestionQueue("sesi19");

  const instrument = sandbox.__catalog["IPTP-24"];
  assert.equal(queueSandbox.state.queueSessionKey, "sesi19");
  assert.deepEqual(Array.from(queueSandbox.state.selectedIds), ["IPTP-24"]);
  assert.equal(queueSandbox.state.queue.length, 24);
  assert.deepEqual(
    Array.from(queueSandbox.state.queue, item => item.questionText),
    Array.from(instrument.items)
  );
  assert.ok(queueSandbox.state.queue.every(item =>
    item.sessionKey === "sesi19" &&
    item.instrumentId === "IPTP-24" &&
    item.scale.length === 5 &&
    item.instruction === instrument.clientInstruction
  ));
  assert.throws(() => queueSandbox.buildQuestionQueue("sesi18"), /tidak cocok dengan tautan aktif/);
});

test("client menu guidance names Sesi 19, not the obsolete Sesi 1–18 range", () => {
  assert.match(app, /Minta tautan khusus Sesi 1–25 dari konselor/);
  assert.doesNotMatch(app, /Minta tautan khusus Sesi 1–18 dari konselor/);
});
