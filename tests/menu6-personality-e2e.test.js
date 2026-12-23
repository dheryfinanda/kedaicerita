const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { createHash, webcrypto } = require("node:crypto");

const worker = fs.readFileSync("worker.js", "utf8");

function between(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, "Missing start marker: " + startMarker);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1, "Missing end marker: " + endMarker);
  return source.slice(start, end);
}

const configSource = between(
  worker,
  "const PERSONALITY_EXPLORATORY_CONFIGS = Object.freeze({",
  "\nconst PERSONALITY_MODULE_IDS"
);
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
const saveExploratorySource = between(
  worker,
  "async function handleSaveExploratoryPersonalitySubmission(body, env) {",
  "\nasync function handleSavePersonalitySubmission"
);
const savePersonalitySource = between(
  worker,
  "async function handleSavePersonalitySubmission(request, env) {",
  "\nasync function handleGetPersonalitySubmissions"
);
const getPersonalitySource = between(
  worker,
  "async function handleGetPersonalitySubmissions(request,url,env) {",
  "\nasync function handleAllowSession"
);

const values = new Map();
const kv = {
  get: async key => values.has(key) ? values.get(key) : null,
  put: async (key, value) => { values.set(key, String(value)); },
  delete: async key => { values.delete(key); },
  list: async ({ prefix }) => ({
    keys: [...values.keys()].filter(name => name.startsWith(prefix)).map(name => ({ name })),
    list_complete: true
  })
};
const clientId = "SYNTHETIC-MENU6-CLIENT";
values.set("client:" + clientId, JSON.stringify({
  clientId,
  allowedSession: "sesi1",
  completedSessions: [],
  submissions: {}
}));
const env = { ASESMEN_KV: kv };

const sandbox = {
  QUESTIONNAIRE_SESSION_KEYS: Array.from({ length: 25 }, (_, i) => "sesi" + (i + 1)),
  PERSONALITY_MODULE_IDS: [
    "personality-mbti40",
    "personality-big5",
    "personality-hexaco",
    "personality-via",
    "personality-attachment",
    "personality-love-language",
    "personality-disc"
  ],
  crypto: webcrypto,
  btoa: value => Buffer.from(value, "binary").toString("base64"),
  validClientId: value => /^[A-Za-z0-9_-]{1,100}$/.test(String(value || "")),
  sha256Hex: async value => createHash("sha256").update(value).digest("hex"),
  authenticateCounselor: async () => ({ user: "synthetic-counselor" }),
  authorizeClientRequest: async () => "counselor",
  readJson: async request => ({ body: request.body }),
  callClientAccessLock: async (clientId, env, operation) => {
    if(operation.type==="client_questionnaire_link_create"){
      if(!await env.ASESMEN_KV.get("client:"+clientId))return {ok:false,reason:"client_not_found"};
      await env.ASESMEN_KV.put("questionnaire-link:"+operation.codeHash,JSON.stringify(operation.linkRecord));
      return {ok:true};
    }
    return {ok:true};
  },
  persistClientRecordsGuarded: async (clientId,env,writes) => {
    if(!await env.ASESMEN_KV.get("client:"+clientId))return {ok:false,reason:"client_not_found"};
    for(const item of writes){if(item.ifAbsent&&await env.ASESMEN_KV.get(item.key)!==null)return {ok:false,reason:"already_exists"};}
    for(const item of writes)await env.ASESMEN_KV.put(item.key,item.value);
    return {ok:true,written:writes.length};
  },
  appendClinicalAudit: async () => {},
  jsonResponse: (body, status = 200) => ({ body, status })
};

vm.runInNewContext(
  configSource + "\n" +
  "const PERSONALITY_MODULE_IDS = Object.freeze(" +
    JSON.stringify(sandbox.PERSONALITY_MODULE_IDS) + ");\n" +
  createLinkSource + "\n" +
  resolveLinkSource + "\n" +
  saveExploratorySource + "\n" +
  savePersonalitySource + "\n" +
  getPersonalitySource + "\n" +
  "globalThis.__configs = PERSONALITY_EXPLORATORY_CONFIGS;\n" +
  "globalThis.__createLink = handleCreateQuestionnaireLink;\n" +
  "globalThis.__resolveLink = handleResolveQuestionnaireLink;\n" +
  "globalThis.__save = handleSavePersonalitySubmission;\n" +
  "globalThis.__get = handleGetPersonalitySubmissions;",
  sandbox
);

const exploratoryCounts = {
  big5: 30,
  hexaco: 36,
  via: 24,
  attachment: 24,
  "love-language": 25,
  disc: 24
};
const consent = participantName => ({
  accepted: true,
  version: "personality-reflection-consent-v1",
  participantName,
  signatureMethod: "touchscreen-or-pointer",
  signatureDataUrl: "data:image/png;base64,iVBORw0KGgo="
});

async function issueAndResolve(type) {
  const issued = await sandbox.__createLink({ body: { clientId, type } }, env);
  assert.equal(issued.status, 200, type + " link issuance");
  assert.equal(issued.body.ok, true, type + " link issuance response");
  assert.equal(issued.body.type, type);
  assert.equal(issued.body.module, type);
  assert.ok(/^[A-Za-z0-9_-]{40,80}$/.test(issued.body.code), type + " 256-bit invitation code");

  const resolved = await sandbox.__resolveLink(
    new URL("https://asesmenklinis.my.id/api/questionnaire-link?code=" + encodeURIComponent(issued.body.code)),
    env
  );
  assert.equal(resolved.status, 200, type + " link resolution");
  assert.equal(resolved.body.clientId, clientId);
  assert.equal(resolved.body.type, type);
  assert.equal(resolved.body.module, type);
  return issued.body.code;
}

async function submit(instrumentId, code, answers, participantName = "Peserta Sintetis") {
  return sandbox.__save({
    body: {
      clientId,
      code,
      instrumentId,
      participantName,
      consent: consent(participantName),
      answers
    }
  }, env);
}

test("all six exploratory Menu 6 modules issue, resolve, save, replay, and retrieve isolated synthetic submissions", async () => {
  for (const [instrumentId, itemCount] of Object.entries(exploratoryCounts)) {
    const moduleId = "personality-" + instrumentId;
    const code = await issueAndResolve(moduleId);
    const answers = Array(itemCount).fill(3);

    const mismatch = await submit(
      instrumentId === "big5" ? "hexaco" : "big5",
      code,
      instrumentId === "big5" ? Array(36).fill(3) : Array(30).fill(3)
    );
    assert.equal(mismatch.status, 403, moduleId + " rejects cross-module submission");

    const missingSignature = await sandbox.__save({
      body: {
        clientId,
        code,
        instrumentId,
        participantName: "Peserta Sintetis",
        consent: { ...consent("Peserta Sintetis"), signatureDataUrl: "" },
        answers
      }
    }, env);
    assert.equal(missingSignature.status, 400, moduleId + " requires a signature");

    const saved = await submit(instrumentId, code, answers);
    assert.equal(saved.status, 200, moduleId + " save");
    assert.equal(saved.body.ok, true);
    assert.equal(saved.body.result.totalAnswered, itemCount);
    assert.equal(saved.body.result.severity, "descriptive");
    assert.match(saved.body.result.interpretationNote, /Tidak memiliki norma populasi/);

    const replay = await submit(instrumentId, code, answers);
    assert.equal(replay.status, 200);
    assert.equal(replay.body.replayed, true, moduleId + " idempotent replay");

    const conflict = await submit(instrumentId, code, answers.map((value, index) => index === 0 ? 4 : value));
    assert.equal(conflict.status, 409, moduleId + " rejects a different second submission on the same link");

    const wrongClient = await sandbox.__save({
      body: {
        clientId: "OTHER-SYNTHETIC-CLIENT",
        code,
        instrumentId,
        participantName: "Peserta Sintetis",
        consent: consent("Peserta Sintetis"),
        answers
      }
    }, env);
    assert.equal(wrongClient.status, 403, moduleId + " invitation remains client-scoped");

    const retrieved = await sandbox.__get(
      { headers: new Headers() },
      new URL("https://asesmenklinis.my.id/api/personality-submissions?clientId=" +
        encodeURIComponent(clientId) + "&instrumentId=" + encodeURIComponent(instrumentId)),
      env
    );
    assert.equal(retrieved.status, 200, moduleId + " counselor retrieval");
    assert.equal(retrieved.body.submissions.length, 1, moduleId + " result count");
    assert.equal(retrieved.body.submissions[0].instrumentId, instrumentId);
  }
});

test("the supplied 40-item MBTI invitation saves and retrieves independently from exploratory modules", async () => {
  const code = await issueAndResolve("personality-mbti40");
  const answers = Array(40).fill(1);
  const saved = await submit("mbti40", code, answers);
  assert.equal(saved.status, 200);
  assert.equal(saved.body.ok, true);
  assert.equal(saved.body.result.totalAnswered, 40);
  assert.equal(saved.body.result.code, "ESTJ");
  assert.equal(saved.body.result.requiresCounselorReview, false);

  const retrieved = await sandbox.__get(
    { headers: new Headers() },
    new URL("https://asesmenklinis.my.id/api/personality-submissions?clientId=" +
      encodeURIComponent(clientId) + "&instrumentId=mbti40"),
    env
  );
  assert.equal(retrieved.status, 200);
  assert.equal(retrieved.body.submissions.length, 1);
  assert.equal(retrieved.body.submissions[0].source, "menu6-mbti40-pdf-v1");
});

test("Menu 6 invitation records do not mutate the generic client session permission", async () => {
  for (const moduleId of sandbox.PERSONALITY_MODULE_IDS) {
    const issued = await sandbox.__createLink({ body: { clientId, type: moduleId } }, env);
    assert.equal(issued.status, 200, moduleId);
    const record = JSON.parse(await kv.get("client:" + clientId));
    assert.equal(record.allowedSession, "sesi1", moduleId + " must not change generic session access");
  }
});
