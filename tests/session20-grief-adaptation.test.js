const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app-v20261210.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const source = fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8");

const sandbox = { window: {} };
vm.runInNewContext(
  fs.readFileSync("instruments.js", "utf8") +
  fs.readFileSync("communication-instruments.js", "utf8") +
  fs.readFileSync("cognitive-instruments.js", "utf8") +
  fs.readFileSync("session16-personality-instruments.js", "utf8") +
  fs.readFileSync("session17-soft-skills-instruments.js", "utf8") +
  fs.readFileSync("session18-self-protection-instruments.js", "utf8") +
  fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8") +
  source + "\n" + fs.readFileSync("session21-academic-occupational-instruments.js", "utf8") + "\n" + fs.readFileSync("session22-meaning-values-purpose-instruments.js", "utf8") + fs.readFileSync("session23-digital-wellbeing-instruments.js", "utf8") + fs.readFileSync("session24-social-welfare-instruments.js", "utf8") + "\nglobalThis.__catalog = INSTRUMENTS; globalThis.__s20 = window.PsychologySession20Catalog;",
  sandbox
);

test("DKA-24 registers 24 original items across four six-item dimensions", () => {
  const instrument = sandbox.__catalog["DKA-24"];
  assert.ok(instrument);
  assert.equal(instrument.items.length, 24);
  assert.equal(instrument.scale.length, 5);
  assert.equal(instrument.dimensions.length, 4);
  assert.equal(sandbox.__s20.itemCount, 24);
  assert.equal(sandbox.__s20.dimensionCount, 4);
  assert.equal(instrument.standardized, false);
  assert.equal(instrument.diagnosticUse, false);
  assert.equal(instrument.exploratory, true);
  assert.match(instrument.clientInstruction, /30 hari terakhir/);
  assert.match(instrument.clientInstruction, /18 tahun ke atas/);
});

test("DKA-24 client scoring returns descriptive domain summaries only", () => {
  const instrument = sandbox.__catalog["DKA-24"];
  const middle = instrument.score(Array(24).fill(2));
  assert.equal(middle.total, 48);
  assert.equal(middle.totalRange, "0–96");
  assert.equal(middle.domains.length, 4);
  assert.ok(middle.domains.every(domain => domain.total === 12 && domain.range === "0–24"));
  assert.equal(middle.severity, "descriptive");
  assert.match(middle.level, /tidak ada norma, cut-off, kategori keparahan, atau diagnosis/i);
  assert.match(middle.interpretationNote, /belum tervalidasi/i);
  assert.equal(instrument.score(Array(23).fill(2)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
});

test("DKA-24 accepts both valid scale endpoints and rejects invalid values", () => {
  const instrument = sandbox.__catalog["DKA-24"];
  assert.equal(instrument.score(Array(24).fill(0)).total, 0);
  assert.equal(instrument.score(Array(24).fill(4)).total, 96);
  assert.equal(instrument.score(Array(24).fill(-1)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(24).fill(5)).scoringStatus, "incomplete");
  assert.equal(instrument.score(Array(25).fill(2)).scoringStatus, "incomplete");
});

test("Worker schema and session allowlist isolate DKA-24 to Sesi 20", () => {
  assert.match(worker, /sesi20: \{ "DKA-24": \{ length:24, min:0, max:4 \} \}/);
  assert.match(worker, /"sesi19","sesi20","sesi21","sesi22","sesi23","sesi24","sesi25"\]\)/);
  const start = worker.indexOf("function calculateServerClinicalScores(");
  const end = worker.indexOf("\nfunction mergeDeterministicClinicalDraftWithCounselorEdits", start);
  assert.ok(start >= 0 && end > start);
  const scoringSandbox = {};
  vm.runInNewContext(worker.slice(start, end) + "\nglobalThis.__calculate = calculateServerClinicalScores;", scoringSandbox);
  const answers = Array.from({length:24}, (_, index) => index % 5);
  const client = sandbox.__catalog["DKA-24"].score(answers);
  const server = scoringSandbox.__calculate("sesi20", {"DKA-24":answers})["DKA-24"];
  assert.ok(server);
  assert.equal(server.totalDescriptive, client.total);
  assert.deepEqual(
    Array.from(server.domains, d => [d.name,d.total,d.mean]),
    Array.from(client.domains, d => [d.name,d.total,d.mean])
  );
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi19", {"DKA-24":answers})), []);
  assert.deepEqual(Object.keys(scoringSandbox.__calculate("sesi20", {"DKA-24":Array(23).fill(2)})), []);
});

test("Sesi 20 is loaded in the client and PWA shell", () => {
  assert.match(app, /sesi20:\{key:"sesi20",label:"Sesi 20"/);
  assert.match(html, /session20-grief-adaptation-instruments\.js\?v=20261212-sesi20-v1/);
  assert.match(sw, /session20-grief-adaptation-instruments\.js\?v=20261212-sesi20-v1/);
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
    if (ch === "\"" || ch === "'" || ch === "\`") { quote = ch; continue; }
    if (ch === "{") depth++;
    if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error("Unbalanced function body " + marker);
}

test("Worker accepts partial DKA-24 drafts but requires complete valid answers for final submission", () => {
  const source = extractFunction(worker, "function validateSessionSubmission(");
  const validationSandbox = {};
  vm.runInNewContext(
    'function schemaHasDual(schema) { return schema && schema.type === "dual"; }\n' +
    source + "\nglobalThis.__validate = validateSessionSubmission;",
    validationSandbox
  );
  const complete = { answers: { "DKA-24": Array(24).fill(0) } };
  const partial = { answers: { "DKA-24": Array(24).fill(null).map((v, i) => i === 0 ? 0 : v) } };
  assert.equal(validationSandbox.__validate("sesi20", complete, true).ok, true);
  assert.equal(validationSandbox.__validate("sesi20", partial, false).ok, true);
  assert.equal(validationSandbox.__validate("sesi20", partial, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi20", { answers: { "DKA-24": Array(24).fill(5) } }, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi20", { answers: { "DKA-24": Array(25).fill(2) } }, true).ok, false);
  assert.equal(validationSandbox.__validate("sesi19", complete, true).ok, false);
});

test("the client question queue builds exactly the 24 DKA-24 items for Sesi 20", () => {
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
  assert.deepEqual(Array.from(sessionConfig.sesi20.instruments), ["DKA-24"]);
  assert.equal(sessionKeys.length, 25);

  const queueSource = between(app, "function buildQuestionQueue(sessionKey) {", "\nfunction renderCurrentQuestion()");
  const queueSandbox = {
    SESSION_CONFIG: sessionConfig,
    SESSION_KEYS: sessionKeys,
    INSTRUMENTS: sandbox.__catalog,
    state: {
      meta: { activeSessionKey: "sesi20" },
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
  queueSandbox.buildQuestionQueue("sesi20");
  const instrument = sandbox.__catalog["DKA-24"];
  assert.equal(queueSandbox.state.queueSessionKey, "sesi20");
  assert.deepEqual(Array.from(queueSandbox.state.selectedIds), ["DKA-24"]);
  assert.equal(queueSandbox.state.queue.length, 24);
  assert.deepEqual(
    Array.from(queueSandbox.state.queue, item => item.questionText),
    Array.from(instrument.items)
  );
  assert.ok(queueSandbox.state.queue.every(item =>
    item.sessionKey === "sesi20" &&
    item.instrumentId === "DKA-24" &&
    item.scale.length === 5 &&
    item.instruction === instrument.clientInstruction
  ));
  assert.throws(() => queueSandbox.buildQuestionQueue("sesi19"), /tidak cocok dengan tautan aktif/);
});
