const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createHash, webcrypto } = require("node:crypto");

const app = fs.readFileSync("app.js", "utf8");
const html = fs.readFileSync("index.html", "utf8");
const worker = fs.readFileSync("worker.js", "utf8");
const workflow = fs.readFileSync("psych-tools-workflow.js", "utf8");

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing start marker: " + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing end marker: " + endMarker);
  return source.slice(start, end);
}

function createLinkHarness(initialRecord) {
  const createSource = between(worker,
    "async function handleCreateQuestionnaireLink(request, env) {",
    "\nasync function handleResolveQuestionnaireLink");
  const resolveSource = between(worker,
    "async function handleResolveQuestionnaireLink(url, env) {",
    "\nasync function handleAllowSession");
  const keys = Array.from({ length: 16 }, (_, i) => "sesi" + (i + 1));
  const storage = new Map([["client:CLI-IDENTITY-001", JSON.stringify(initialRecord)]]);
  let token = 0;
  const sandbox = {
    QUESTIONNAIRE_SESSION_KEYS: keys,
    PERSONALITY_MODULE_IDS: ["personality-mbti40","personality-big5","personality-hexaco","personality-via","personality-attachment","personality-love-language","personality-disc"],
    crypto: webcrypto,
    btoa: value => Buffer.from(value, "binary").toString("base64"),
    authenticateCounselor: async () => ({ user: "synthetic-counselor" }),
    readJson: async request => ({ body: request.body }),
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    defaultClientRecord: clientId => ({ clientId, allowedSession: "none", completedSessions: [] }),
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
  vm.runInNewContext(createSource + "\n" + resolveSource +
    "\nglobalThis.createLink = handleCreateQuestionnaireLink; globalThis.resolveLink = handleResolveQuestionnaireLink;",
    sandbox);
  const env = {
    ASESMEN_KV: {
      get: async key => storage.get(key) || null,
      put: async (key, value) => storage.set(key, String(value)),
      delete: async key => storage.delete(key)
    }
  };
  return { sandbox, env, storage, keys };
}

const clientId = "CLI-IDENTITY-001";

test("canonical identity is immutable, validated, and shown to later client links without exposing session submissions", () => {
  assert.match(worker, /function sanitizeClientIdentitySnapshot\(raw, expectedName\)/);
  assert.match(worker, /function clientIdentitySnapshotsMatch\(left, right\)/);
  assert.match(worker, /record\.clientIdentity = checkedIdentity\.identity/);
  assert.match(worker, /code:"CLIENT_IDENTITY_LOCKED"/);
  assert.match(worker, /record\.clientIdentity\.fullName/);
  assert.match(worker, /sanitizeClientIdentitySnapshot\(candidate\.meta\.identity/);
  assert.match(app, /state\.clientIdentityLocked = true/);
  assert.match(app, /client-identity-confirmation/);
  assert.match(html, /id="client-identity-confirmation"/);
  assert.match(html, /id="client-identity-fields"/);
  assert.match(app, /state\.clientIdentityLocked && state\.serverRecord && state\.serverRecord\.clientIdentity/);
});

test("all sixteen session links retain exact session ownership while special links use distinct module ownership", async () => {
  const h = createLinkHarness({
    clientId,
    allowedSession: "sesi4",
    completedSessions: [],
    submissions: {},
    allowedQuestionnaires: { lgbtqHivAwareness: true, hivResearch: true }
  });
  const sessionCodes = new Map();
  for (const sessionKey of h.keys) {
    const issued = await h.sandbox.createLink({ body: { clientId, type: sessionKey } }, h.env);
    assert.equal(issued.status, 200, sessionKey + " issuance");
    assert.equal(issued.body.module, "session");
    assert.equal(issued.body.sessionKey, sessionKey);
    const resolved = await h.sandbox.resolveLink(
      new URL("https://app.test/api/questionnaire-link?code=" + encodeURIComponent(issued.body.code)),
      h.env
    );
    assert.equal(resolved.status, 200, sessionKey + " resolution");
    assert.equal(resolved.body.module, "session");
    assert.equal(resolved.body.sessionKey, sessionKey);
    sessionCodes.set(sessionKey, issued.body.code);
  }
  assert.equal(new Set(sessionCodes.values()).size, 16);

  for (const module of ["affirmative", "research"]) {
    const issued = await h.sandbox.createLink({ body: { clientId, type: module } }, h.env);
    assert.equal(issued.status, 200, module + " issuance");
    assert.equal(issued.body.type, module);
    assert.equal(issued.body.module, module);
    assert.equal(issued.body.sessionKey, "");
    const resolved = await h.sandbox.resolveLink(
      new URL("https://app.test/api/questionnaire-link?code=" + encodeURIComponent(issued.body.code)),
      h.env
    );
    assert.equal(resolved.status, 200, module + " resolution");
    assert.equal(resolved.body.module, module);
    assert.equal(resolved.body.type, module);
    assert.equal(resolved.body.sessionKey, "");
  }
  assert.equal(JSON.parse(h.storage.get("client:" + clientId)).allowedSession, "sesi4");
});

test("special module issuance and resolution fail closed when counselor permission is absent or revoked", async () => {
  const h = createLinkHarness({
    clientId,
    allowedSession: "none",
    completedSessions: [],
    allowedQuestionnaires: { lgbtqHivAwareness: false, hivResearch: false }
  });
  const deniedIssue = await h.sandbox.createLink({ body: { clientId, type: "affirmative" } }, h.env);
  assert.equal(deniedIssue.status, 403);

  const storedCode = "X".repeat(48);
  const codeHash = await createHash("sha256").update(storedCode).digest("hex");
  h.storage.set("questionnaire-link:" + codeHash, JSON.stringify({
    clientId, type: "research", module: "research",
    expiresAt: Date.now() + 60_000
  }));
  const deniedResolve = await h.sandbox.resolveLink(
    new URL("https://app.test/api/questionnaire-link?code=" + storedCode), h.env
  );
  assert.equal(deniedResolve.status, 403);
});

test("frontend emits exact module metadata and accepts only a correctly signed session or special-module invitation", () => {
  assert.match(app, /const expectedModule = expectedSessionKey \? "session" : \(\["affirmative","research","personality-mbti40","personality-big5","personality-hexaco","personality-via","personality-attachment","personality-love-language","personality-disc"\]/);
  assert.match(app, /url\.searchParams\.set\("module", expectedModule\)/);
  assert.match(app, /const isSessionLink = resolved\.module === "session"/);
  assert.match(app, /const isSpecialModuleLink = \["affirmative","research"\]/);
  assert.match(app, /questionnaireLink\.type === module/);
  assert.match(app, /state\.meta\.activeSessionKey = isSessionLink \? sessionKey : module/);
});

test("each questionnaire or special module requires its own newly captured signed consent before response content is saved", () => {
  assert.match(app, /state\.consentLog = null;[\s\S]*state\.meta\.consent = null;[\s\S]*resetConsentSignature\(\)/);
  assert.match(worker, /record\.consentsBySession\[sessionKey\] = \{/);
  assert.match(worker, /consent\.signatureMethod !== "touchscreen-or-pointer" \|\| !consentSignatureHash/);
  assert.match(worker, /SESSION_CONSENT_REQUIRED/);
  assert.match(worker, /incomingConsent\.sessionKey === sessionKey/);
  assert.match(worker, /consentSignatureReplay/);
  assert.match(worker, /evidence\.sessionKey !== sessionKey/);
});

test("all later saved session submissions are normalized back to the canonical client identity", () => {
  assert.match(worker, /const submissionMeta = Object\.assign\(\{\}, body\.submission\.meta \|\| \{\}\)/);
  assert.match(worker, /submissionMeta\.identity = Object\.assign\(\{clientId\}, record\.clientIdentity\)/);
  assert.match(worker, /submissionMeta\.clientName = record\.clientIdentity\.fullName/);
});

test("a signed questionnaire link stays client-scoped even when a counselor cookie is present", () => {
  assert.match(worker, /async function authorizeClientRequest\(request, clientId, env, preferClient = false\)/);
  assert.match(worker, /!preferClient && await authenticateCounselor\(request, env\)/);
  assert.match(worker, /const hasSignedQuestionnaireCode =/);
  assert.match(worker, /request, clientId, env, hasSignedQuestionnaireCode/);
  assert.match(app, /headers\["X-Questionnaire-Code"\] = state\.questionnaireCode/);
});

test("special module permission API remains available while retired special questionnaire cards are absent", () => {
  assert.match(app, /async function createAndCopySpecialQuestionnaireLink\(type\)/);
  assert.match(app, /await requestQuestionnairePermission\(questionnaireKey, true\)/);
  assert.match(app, /window\.createAndCopySpecialQuestionnaireLink = createAndCopySpecialQuestionnaireLink/);
  assert.doesNotMatch(workflow, /data-special-questionnaire|createAndCopySpecialQuestionnaireLink|Kuesioner Khusus|LGBTQ\+ dan HIV Awareness|Penelitian HIV, IMS, dan Sikap Sosial/);
});
test("the versioned client bundle and service worker cache key include the unified identity changes", () => {
  const versionedApp = fs.readFileSync("app-v20261210.js", "utf8");
  const sw = fs.readFileSync("sw-v11.js", "utf8");
  assert.equal(versionedApp, app);
  assert.match(html, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.match(sw, /app-v20261210\.js\?v=20261222-hasil-terpadu-v1/);
  assert.ok(html.includes("/psych-tools-workflow-htp-v3.js"));
  assert.ok(sw.includes("/psych-tools-workflow-htp-v3.js"));
});


test("client identity registration fails closed on unreadable or malformed indexes without overwriting them", async () => {
  const start = worker.indexOf("async function registerClientIdentity(env, clientId, fullName, source) {");
  const end = worker.indexOf("\n\nasync function registerClientIdentityGuarded(env, clientId, fullName, source)", start);
  assert.ok(start >= 0 && end > start, "identity registration helper is present");
  const source = worker.slice(start, end);
  const sandbox = {
    normalizeClientIdentityName: value => String(value || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLowerCase(),
    validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
    sha256Hex: async value => createHash("sha256").update(value).digest("hex"),
    String, JSON, Array, Object, Date
  };
  vm.runInNewContext(source + "\nglobalThis.register = registerClientIdentity;", sandbox);
  for (const raw of ["{broken-json", JSON.stringify({clientIds:"not-an-array"})]) {
    let writes = 0;
    const env = {ASESMEN_KV:{get:async()=>raw,put:async()=>{writes++;}}};
    await assert.rejects(() => sandbox.register(env, "CLI-IDENTITY-001", "Nama Sintetis", "test"));
    assert.equal(writes, 0, "malformed identity index must never be overwritten");
  }
});
