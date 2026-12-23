const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

const app = fs.readFileSync("app.js", "utf8");
const bootstrap = fs.readFileSync("clinical-hub-bootstrap.js", "utf8");
const instrumentsSource = fs.readFileSync("instruments.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const sw = fs.readFileSync("sw-v11.js", "utf8");
const session16Source = fs.readFileSync("session16-personality-instruments.js", "utf8");
const mbtiSource = fs.readFileSync("mbti-instrument.js", "utf8");
const session19Source = fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8");
const session20Source = fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8");
const session21Source = fs.readFileSync("session21-academic-occupational-instruments.js", "utf8");
const session22Source = fs.readFileSync("session22-meaning-values-purpose-instruments.js", "utf8");
const session23Source = fs.readFileSync("session23-digital-wellbeing-instruments.js", "utf8");
const session24Source = fs.readFileSync("session24-social-welfare-instruments.js", "utf8");
const session25TraumaSource = fs.readFileSync("session25-trauma-instruments.js", "utf8");
const session25ClinicalSource = fs.readFileSync("session25-clinical-instruments.js", "utf8");
const session25Source = fs.readFileSync("session25-narrative-exploration.js", "utf8");

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing start marker: " + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing end marker: " + endMarker);
  return source.slice(start, end);
}

const instrumentSandbox = { window: {} };
vm.runInNewContext(instrumentsSource + "\n" + fs.readFileSync("communication-instruments.js", "utf8") + "\n" + fs.readFileSync("cognitive-instruments.js", "utf8") + "\n" + fs.readFileSync("session16-personality-instruments.js", "utf8") + "\n" + mbtiSource + "\n" + fs.readFileSync("session17-soft-skills-instruments.js", "utf8") + "\n" + fs.readFileSync("session18-self-protection-instruments.js", "utf8") + "\n" + session19Source + "\n" + session20Source + "\n" + session21Source + "\n" + session22Source + "\n" + session23Source + "\n" + session24Source + "\n" + session25TraumaSource + "\n" + session25ClinicalSource + "\n" + session25Source + "\nglobalThis.__catalog = INSTRUMENTS;", instrumentSandbox);
const catalog = instrumentSandbox.__catalog;

const configSource = between(app, "const SESSION_CONFIG = {", "\n};") + "\n};";
const configSandbox = {};
vm.runInNewContext(configSource + "\nglobalThis.__config = SESSION_CONFIG; globalThis.__keys = Object.keys(SESSION_CONFIG);", configSandbox);
const sessionConfig = configSandbox.__config;
const sessionKeys = Array.from(configSandbox.__keys);

test("Sesi 1–25 each map to a complete and exclusive question bank", () => {
  assert.equal(sessionKeys.length, 25);
  const instrumentOwners = new Map();
  const contentFingerprints = new Map();

  for (const key of sessionKeys) {
    const config = sessionConfig[key];
    assert.ok(config && Array.isArray(config.instruments) && config.instruments.length > 0, key + " mapping");
    const items = [];
    for (const id of config.instruments) {
      assert.ok(!instrumentOwners.has(id), id + " must not be shared across sessions");
      instrumentOwners.set(id, key);
      assert.ok(catalog[id], key + " instrument " + id);
      assert.ok(Array.isArray(catalog[id].items) && catalog[id].items.length > 0, id + " item bank");
      assert.ok(Array.isArray(catalog[id].scale) && catalog[id].scale.length > 1, id + " answer scale");
      items.push(...catalog[id].items.map(value => String(value).trim()));
    }
    const fingerprint = JSON.stringify(items);
    assert.ok(!contentFingerprints.has(fingerprint), key + " must not duplicate " + contentFingerprints.get(fingerprint));
    contentFingerprints.set(fingerprint, key);
  }
});

test("question queue is built from the explicit active session, not stale selected IDs", () => {
  const queueSource = between(app, "function buildQuestionQueue(sessionKey) {", "\nfunction renderCurrentQuestion()");
  const sandbox = {
    SESSION_CONFIG: sessionConfig,
    SESSION_KEYS: sessionKeys,
    INSTRUMENTS: catalog,
    state: {
      meta: { activeSessionKey: "" },
      timingByInstrument: {},
      answers: {},
      bullyingContextAnswers: [],
      selectedIds: [],
      queue: [],
      currentIndex: 0,
      queueSessionKey: ""
    }
  };
  vm.runInNewContext(queueSource, sandbox);

  for (const key of sessionKeys) {
    sandbox.state.meta.activeSessionKey = key;
    sandbox.state.selectedIds = sessionConfig[sessionKeys[0]].instruments.slice();
    sandbox.buildQuestionQueue(key);
    const expectedIds = Array.from(sessionConfig[key].instruments);
    const expectedItems = expectedIds.reduce((sum, id) => sum + (catalog[id].administrationMode === "examiner-only" ? 0 : catalog[id].items.length) + (catalog[id].type === "bullying" ? 1 : 0), 0);
    assert.equal(sandbox.state.queueSessionKey, key);
    assert.deepEqual(Array.from(sandbox.state.selectedIds), expectedIds, key + " selected instrument IDs");
    assert.equal(sandbox.state.queue.length, expectedItems, key + " question count");
    assert.ok(sandbox.state.queue.every(item => item.sessionKey === key), key + " queue ownership");
    assert.ok(sandbox.state.queue.every(item => expectedIds.includes(item.instrumentId)), key + " contains only its own instruments");
    assert.deepEqual(
      Array.from(sandbox.state.queue.filter(item => item.kind !== "bullying-context").map(item => item.questionText)),
      Array.from(expectedIds.filter(id => catalog[id].administrationMode !== "examiner-only").flatMap(id => catalog[id].items.map(String))),
      key + " prompt order/content"
    );
    expectedIds.filter(id => catalog[id].administrationMode === "examiner-only").forEach(id => {
      assert.equal(sandbox.state.queue.some(item => item.instrumentId === id), false, key + " excludes examiner-only " + id);
      assert.equal(sandbox.state.answers[id].length, catalog[id].items.length, key + " preserves examiner response slots");
    });
  }
});


test("Session 15 shows the non-applicable choice only for sexual-experience items 21–24",()=>{
  const sandbox={
    SESSION_CONFIG:sessionConfig,SESSION_KEYS:sessionKeys,INSTRUMENTS:catalog,
    state:{meta:{activeSessionKey:"sesi15"},timingByInstrument:{},answers:{},bullyingContextAnswers:[],selectedIds:[],queue:[],currentIndex:0,queueSessionKey:""}
  };
  const queueSource=between(app,"function buildQuestionQueue(sessionKey) {","\nfunction renderCurrentQuestion()");
  vm.runInNewContext(queueSource,sandbox);
  sandbox.buildQuestionQueue("sesi15");
  assert.equal(sandbox.state.queue[19].scale.length,4);
  assert.equal(sandbox.state.queue[20].scale.length,5);
  assert.equal(sandbox.state.queue[23].scale.length,5);
  assert.equal(sandbox.state.queue[24].scale.length,4);
});

test("offline queue and encryption key identifiers are unique for each client session", () => {
  const helpers = between(bootstrap, "function isClientSessionKey(sessionKey)", "function storeEncrypted(");
  const sandbox = {
    CLIENT_SESSION_KEYS: sessionKeys,
    CLIENT_QUEUE_PREFIX: "client-queue:",
    QUEUE_PREFIX: "clinical-queue:"
  };
  vm.runInNewContext(helpers + "\nglobalThis.__queueKey = queueKey; globalThis.__encryptionKeyId = encryptionKeyId;", sandbox);
  const queueKeys = sessionKeys.map(key => sandbox.__queueKey("CLI-TEST", "client", key));
  const encryptionKeys = sessionKeys.map(key => sandbox.__encryptionKeyId("CLI-TEST", "client", key));
  assert.equal(new Set(queueKeys).size, 25);
  assert.equal(new Set(encryptionKeys).size, 25);
  assert.equal(sandbox.__queueKey("CLI-TEST", "client"), "client-queue:CLI-TEST");
  assert.equal(sandbox.__encryptionKeyId("CLI-TEST", "client"), "client:CLI-TEST");
});

test("legacy encrypted draft is recovered only into the exact matching session", async () => {
  const activation = between(bootstrap, "function activateClient(context)", "\n  function snapshot()");
  const legacyQueue = {
    clientName: "Klien Uji",
    sessionKey: "sesi1",
    submission: { sessionKey: "sesi1", answers: { "DERS-16": [1] } },
    timingByInstrument: {}
  };
  const recovered = [];
  const migrated = [];
  const cleared = [];
  const flushed = [];
  const sandbox = {
    CLIENT_SESSION_KEYS: sessionKeys,
    clientContext: null,
    isClientSessionKey: key => sessionKeys.includes(key),
    readEncrypted: (_clientId, _kind, sessionKey) => Promise.resolve(sessionKey ? null : legacyQueue),
    storeEncrypted: (...args) => { migrated.push(args); return Promise.resolve(); },
    clearQueue: (...args) => cleared.push(args),
    flushClientQueue: context => flushed.push(context),
    Object,
    Promise
  };
  vm.runInNewContext(activation, sandbox);
  sandbox.activateClient({
    clientId: "CLI-TEST",
    shareToken: "share-token",
    deviceId: "device-token",
    sessionKey: "sesi2",
    onRecover: submission => recovered.push(submission)
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(recovered.length, 0, "a Sesi 1 draft must never be applied to Sesi 2");
  assert.equal(migrated.length, 0, "mismatched legacy drafts must not be migrated or overwritten");
  assert.equal(cleared.length, 0, "mismatched legacy drafts must remain available for their own session");
  assert.equal(flushed.length, 0, "mismatched drafts must never be sent under another session");
});

test("matching legacy encrypted draft migrates without changing its session identity", async () => {
  const activation = between(bootstrap, "function activateClient(context)", "\n  function snapshot()");
  const legacyQueue = {
    clientName: "Klien Uji",
    sessionKey: "sesi7",
    submission: { sessionKey: "sesi7", answers: { "EKSPLORASI-TEMPERAMEN-15": [1] } },
    timingByInstrument: {}
  };
  const recovered = [];
  const migrated = [];
  const cleared = [];
  const flushed = [];
  const sandbox = {
    CLIENT_SESSION_KEYS: sessionKeys,
    clientContext: null,
    isClientSessionKey: key => sessionKeys.includes(key),
    readEncrypted: (_clientId, _kind, sessionKey) => Promise.resolve(sessionKey ? null : legacyQueue),
    storeEncrypted: (...args) => { migrated.push(args); return Promise.resolve(); },
    clearQueue: (...args) => cleared.push(args),
    flushClientQueue: context => flushed.push(context),
    Object,
    Promise
  };
  vm.runInNewContext(activation, sandbox);
  sandbox.activateClient({
    clientId: "CLI-TEST",
    shareToken: "share-token",
    deviceId: "device-token",
    sessionKey: "sesi7",
    onRecover: submission => recovered.push(submission)
  });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(migrated.length, 1);
  assert.equal(migrated[0][3], "sesi7", "encrypted queue migration must use the Sesi 7 namespace");
  assert.equal(recovered.length, 1);
  assert.equal(recovered[0].sessionKey, "sesi7");
  assert.equal(cleared.length, 1);
  assert.equal(cleared[0][1], "client", "only the legacy queue is cleared after successful migration");
  assert.equal(flushed.length, 1);
  assert.equal(flushed[0].sessionKey, "sesi7");
});

test("active client queue flush reads only its own session and refuses mismatched payloads", () => {
  assert.match(bootstrap, /currentQueueRevision\(target\.clientId, "client", sessionKey\)/);
  assert.match(bootstrap, /readEncrypted\(target\.clientId, "client", sessionKey\)/);
  assert.match(bootstrap, /queued\.sessionKey !== sessionKey/);
  assert.match(bootstrap, /target\.submission\.sessionKey !== target\.sessionKey/);
  assert.match(app, /sessionKey: state\.meta\.activeSessionKey/);
  assert.match(app, /item\.sessionKey !== state\.queueSessionKey/);
});

test("completing one session clears only that session's offline draft", () => {
  assert.match(bootstrap, /var sessionsToClear = isClientSessionKey\(sessionKey\) \? \[sessionKey\] : CLIENT_SESSION_KEYS/);
  assert.match(app, /clearClientSubmissionQueue\(requestContext\.clientId, requestContext\.sessionKey\)/);
});

test("service worker and HTML invalidate and pre-cache the isolated session assets", () => {
  assert.match(html, /instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);
  assert.match(html, /communication-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(html, /cognitive-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(html, /session16-personality-instruments\.js\?v=20261212-sesi16-personality-v1/);
  assert.match(html, /session16-counselor-guide\.js\?v=20261212-sesi16-guide-v1/);
  assert.match(html, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(html, /clinical-hub-bootstrap\.js\?v=15-sessions25-narrative/);
  assert.match(sw, /asesmen-klinis-shell-v81-hasil-terpadu-v1-/);
  assert.match(sw, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(sw, /instruments\.js\?v=20261215-sesi25-explicit-skip-v2/);
  assert.match(sw, /communication-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(sw, /cognitive-instruments\.js\?v=20261212-sesi16-v1/);
  assert.match(sw, /session16-personality-instruments\.js\?v=20261212-sesi16-personality-v1/);
  assert.match(sw, /session16-counselor-guide\.js\?v=20261212-sesi16-guide-v1/);
  assert.match(sw, /clinical-hub-bootstrap\.js\?v=15-sessions25-narrative/);
});



test("a signed client link for each session overrides a stale counselor restore to Sesi 13", () => {
  const applySource = between(
    app,
    "function applyServerRecordToState(record) {",
    "\nasync function syncClientSessionFromServer()"
  );
  const sandbox = {
    SESSION_CONFIG: sessionConfig,
    SESSION_KEYS: sessionKeys,
    state: {
      clientId: "CLI-SESSION-RESTORE",
      counselorToken: "stale-counselor-token",
      questionnaireCode: "Q".repeat(43),
      questionnaireLink: null,
      loadedSubmission: false,
      serverRecord: null,
      meta: { clientName: "Klien Uji", normalizedClientName: "klien uji", activeSessionKey: "sesi13", identity: {} },
      allowedQuestionnaires: {},
      timingByInstrument: {},
      consentLog: null,
      soapNote: {},
      completedByClient: {},
      lockedOtherSessionsForClient: false,
      selectedIds: [],
      answers: {},
      bullyingContextAnswers: [],
      sessionAccess: {}
    },
    window: {
      LgbtqHivAwarenessHub: null,
      LgbtqAffirmativeModule: null,
      ClinicalApaExtension: null
    },
    renderQuestionnairePermissionButtons() {},
    normalizeName(value) { return String(value || "").trim().toLowerCase().replace(/\s+/g, " "); },
    el(id) { return id === "client-full-name" ? { value: "Klien Uji" } : { value: "" }; },
    saveClientIdToStorage() {},
    updateShareLinkUI() {}
  };
  vm.runInNewContext(applySource + "\nglobalThis.applyServerRecordToState = applyServerRecordToState;", sandbox);

  const submissions = {};
  sessionKeys.forEach((key, index) => {
    const instrumentId = sessionConfig[key].instruments[0];
    submissions[key] = {
      meta: { activeSessionKey: key, clientName: "Klien Uji" },
      answers: { [instrumentId]: [index + 1] },
      bullyingContextAnswers: ["", "", "", ""]
    };
  });
  const record = {
    clientId: "CLI-SESSION-RESTORE",
    clientName: "Klien Uji",
    allowedSession: "sesi13",
    completedSessions: ["sesi13"],
    submissions,
    allowedQuestionnaires: {},
    timingByInstrument: {},
    consentLog: null,
    soapNote: {},
    lockedByName: true
  };

  for (const key of sessionKeys) {
    sandbox.state.questionnaireCode = "Q".repeat(42) + String(sessionKeys.indexOf(key));
    sandbox.state.questionnaireLink = { module: "session", type: key, sessionKey: key };
    sandbox.state.meta.activeSessionKey = key;
    sandbox.state.selectedIds = [];
    sandbox.state.answers = {};
    sandbox.state.loadedSubmission = false;

    sandbox.applyServerRecordToState(record);

    assert.equal(sandbox.state.meta.activeSessionKey, key, key + " signed link must remain authoritative");
    assert.deepEqual(Array.from(sandbox.state.selectedIds), Array.from(sessionConfig[key].instruments),
      key + " must restore only its own instrument IDs");
    const ownInstrumentId = sessionConfig[key].instruments[0];
    assert.equal(sandbox.state.answers[ownInstrumentId][0], sessionKeys.indexOf(key) + 1,
      key + " must restore only its own saved answers");
  }
});
