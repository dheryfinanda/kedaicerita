const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createHash, webcrypto } = require("node:crypto");

const app = fs.readFileSync("app.js", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const instrumentsSource = fs.readFileSync("instruments.js", "utf8");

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

const instrumentSandbox = { window: {} };
vm.runInNewContext(instrumentsSource + "\n" + fs.readFileSync("communication-instruments.js", "utf8") + "\n" + fs.readFileSync("cognitive-instruments.js", "utf8") + "\n" + fs.readFileSync("session16-personality-instruments.js", "utf8") + "\n" + fs.readFileSync("mbti-instrument.js", "utf8") + "\n" + fs.readFileSync("session17-soft-skills-instruments.js", "utf8") + "\n" + fs.readFileSync("session18-self-protection-instruments.js", "utf8") + "\n" + fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8") + "\n" + fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8") + "\n" + fs.readFileSync("session21-academic-occupational-instruments.js", "utf8") + "\n" + fs.readFileSync("session22-meaning-values-purpose-instruments.js", "utf8") + "\n" + fs.readFileSync("session23-digital-wellbeing-instruments.js", "utf8") + "\n" + fs.readFileSync("session24-social-welfare-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-trauma-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-clinical-instruments.js", "utf8") + "\n" + fs.readFileSync("session25-narrative-exploration.js", "utf8") + "\nglobalThis.__catalog = INSTRUMENTS;", instrumentSandbox);
const catalog = instrumentSandbox.__catalog;

const createLinkSource = between(
  worker,
  "async function handleCreateQuestionnaireLink(request, env) {",
  "\nasync function handleResolveQuestionnaireLink"
);
const resolveLinkSource = between(
  worker,
  "async function handleResolveQuestionnaireLink(url, env) {",
  "\nasync function handleAllowSession"
);
const workerSandbox = {
  QUESTIONNAIRE_SESSION_KEYS: sessionKeys,
  PERSONALITY_MODULE_IDS: ["personality-mbti40","personality-big5","personality-hexaco","personality-via","personality-attachment","personality-love-language","personality-disc"],
  crypto: webcrypto,
  btoa: value => Buffer.from(value, "binary").toString("base64"),
  authenticateCounselor: async () => ({ user: "synthetic-counselor" }),
  readJson: async request => ({ body: request.body }),
  validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
  defaultClientRecord: clientId => ({ clientId, allowedSession: "sesi4", completedSessions: [] }),
  callClientAccessLock: async (clientId,env,operation) => {
    if(operation.type==="client_questionnaire_link_create"){
      if(!await env.ASESMEN_KV.get("client:"+clientId))return {ok:false,reason:"client_not_found"};
      await env.ASESMEN_KV.put("questionnaire-link:"+operation.codeHash,JSON.stringify(operation.linkRecord));
      return {ok:true};
    }
    return {ok:true};
  },
  sha256Hex: async value => createHash("sha256").update(value).digest("hex"),
  appendClinicalAudit: async () => {},
  jsonResponse: (body, status = 200) => ({ body, status })
};
vm.runInNewContext(
  createLinkSource + "\n" + resolveLinkSource +
  "\nglobalThis.__createLink = handleCreateQuestionnaireLink; globalThis.__resolveLink = handleResolveQuestionnaireLink;",
  workerSandbox
);

const clientId = "CLI-SESSION-LINK-ROUTING";
const initialRecord = {
  clientId,
  allowedSession: "sesi4",
  completedSessions: [],
  submissions: {},
  allowedQuestionnaires: {}
};
const kvValues = new Map([["client:" + clientId, JSON.stringify(initialRecord)]]);
const kv = {
  get: async key => kvValues.has(key) ? kvValues.get(key) : null,
  put: async (key, value) => { kvValues.set(key, String(value)); },
  delete: async key => { kvValues.delete(key); }
};
const env = { ASESMEN_KV: kv };

const issuedBySession = new Map();
const resolvedBySession = new Map();
const clientRecordAfterIssuance = [];

test("publishing a per-session invitation never changes the generic client session permission", async () => {
  assert.equal(sessionKeys.length, 25, "The application must define exactly 25 sessions");
  for (const sessionKey of sessionKeys) {
    const issued = await workerSandbox.__createLink({
      body: { clientId, type: sessionKey }
    }, env);
    assert.equal(issued.status, 200, sessionKey + " link issue status");
    assert.equal(issued.body.ok, true, sessionKey + " link issue response");
    assert.equal(issued.body.type, sessionKey, sessionKey + " issued type");
    assert.equal(issued.body.module, "session", sessionKey + " issued module");
    assert.equal(issued.body.sessionKey, sessionKey, sessionKey + " issued session key");
    assert.ok(issued.body.code, sessionKey + " code");

    issuedBySession.set(sessionKey, issued.body);
    const resolved = await workerSandbox.__resolveLink(
      new URL("https://asesmenklinis.my.id/api/questionnaire-link?code=" + encodeURIComponent(issued.body.code)),
      env
    );
    assert.equal(resolved.status, 200, sessionKey + " resolve status");
    assert.equal(resolved.body.ok, true, sessionKey + " resolve response");
    assert.equal(resolved.body.type, sessionKey, sessionKey + " resolved type");
    assert.equal(resolved.body.sessionKey, sessionKey, sessionKey + " resolved session");
    resolvedBySession.set(sessionKey, resolved.body);

    const storedClientRecord = JSON.parse(kvValues.get("client:" + clientId));
    clientRecordAfterIssuance.push(storedClientRecord.allowedSession);
    assert.equal(
      storedClientRecord.allowedSession,
      "sesi4",
      "Issuing " + sessionKey + " must not overwrite the independent generic-link permission"
    );
  }
  assert.equal(new Set(Array.from(issuedBySession.values()).map(value => value.code)).size, 25,
    "Each session must receive a distinct invitation code");
});

test("the counsellor UI fails closed before issuing questionnaire URLs while general intake is paused", async () => {
  const creatorSource = between(
    app,
    "async function createAndCopyQuestionnaireLink(type, shouldCopy) {",
    "\nwindow.createAndCopyQuestionnaireLink = createAndCopyQuestionnaireLink;"
  );
  const frontEndSandbox = {
    state: { counselorToken: "synthetic-token", clientId },
    SESSION_KEYS: sessionKeys,
    SESSION_CONFIG: sessionConfig,
    ensureClientShareToken: async () => {
      throw new Error("The paused questionnaire flow must not request a client share token.");
    },
    fetch: async () => {
      throw new Error("The paused questionnaire flow must not call the link API.");
    }
  };
  vm.runInNewContext(
    "const getQuestionnaireSessionPolicy = () => ({ enabled:false, reason:'Sesi belum diizinkan' });\n" +
      creatorSource + "\nglobalThis.__createClientUrl = createAndCopyQuestionnaireLink;",
    frontEndSandbox
  );
  await assert.rejects(
    () => frontEndSandbox.__createClientUrl("sesi1", false),
    /Sesi belum diizinkan/
  );
});

test("a resolved session link builds only that session's question queue", () => {
  const queueSource = between(
    app,
    "function buildQuestionQueue(sessionKey) {",
    "\nfunction renderCurrentQuestion()"
  );
  for (const sessionKey of sessionKeys) {
    const sandbox = {
      SESSION_CONFIG: sessionConfig,
      SESSION_KEYS: sessionKeys,
      INSTRUMENTS: catalog,
      state: {
        meta: { activeSessionKey: resolvedBySession.get(sessionKey).sessionKey },
        timingByInstrument: {},
        answers: {},
        bullyingContextAnswers: [],
        selectedIds: [],
        queue: [],
        currentIndex: 0,
        queueSessionKey: ""
      }
    };
    vm.runInNewContext(queueSource + "\nglobalThis.__build = buildQuestionQueue;", sandbox);
    sandbox.__build(resolvedBySession.get(sessionKey).sessionKey);
    const expectedIds = Array.from(sessionConfig[sessionKey].instruments);
    assert.equal(sandbox.state.queueSessionKey, sessionKey);
    assert.deepEqual(Array.from(sandbox.state.selectedIds), expectedIds, sessionKey + " selected instruments");
    assert.ok(sandbox.state.queue.length > 0, sessionKey + " queue is not empty");
    assert.ok(sandbox.state.queue.every(item => item.sessionKey === sessionKey), sessionKey + " queue session ownership");
    assert.ok(sandbox.state.queue.every(item => expectedIds.includes(item.instrumentId)),
      sessionKey + " queue contains only its own instruments");
    assert.equal(sandbox.state.queue[0].instrumentId, expectedIds[0], sessionKey + " first instrument");
    assert.equal(
      sandbox.state.queue[0].questionText,
      catalog[expectedIds[0]].items[0],
      sessionKey + " first question text"
    );
  }
});

test("legacy generic client link cannot select the last globally active session after all 24 invitations are issued", () => {
  const shareSource = between(
    app,
    "function getClientShareUrl() {",
    "\nfunction updateShareLinkUI()"
  );
  const shareSandbox = {
    state: {
      clientId,
      serverRecord: JSON.parse(kvValues.get("client:" + clientId)),
      meta: { activeSessionKey: "sesi13" },
      clientShareToken: "synthetic-share-token"
    },
    SESSION_KEYS: sessionKeys,
    window: { location: { href: "https://asesmenklinis.my.id/", origin: "https://asesmenklinis.my.id", pathname: "/" } },
    URL
  };
  vm.runInNewContext(shareSource + "\nglobalThis.__getShareUrl = getClientShareUrl;", shareSandbox);
  const genericUrl = new URL(shareSandbox.__getShareUrl());
  assert.equal(genericUrl.searchParams.has("session"), false);
  assert.equal(genericUrl.searchParams.has("module"), false);
  assert.match(shareSource, /Gunakan tautan khusus per sesi yang diterbitkan konselor/);
  assert.equal(JSON.parse(kvValues.get("client:" + clientId)).allowedSession, "sesi4");
});
