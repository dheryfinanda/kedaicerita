"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { webcrypto } = require("node:crypto");
const { TextEncoder, TextDecoder } = require("node:util");

const worker = fs.readFileSync("worker.js", "utf8");
const instrumentsSource = fs.readFileSync("instruments.js", "utf8");
const app = fs.readFileSync("app.js", "utf8");
const appRelease = fs.readFileSync("app-v20261210.js", "utf8");
const recordsUi = fs.readFileSync("client-records.js", "utf8");
const workflowUi = fs.readFileSync("psych-tools-workflow.js", "utf8");

function extract(startMarker, endMarker) {
  const start = worker.indexOf(startMarker);
  assert.notEqual(start, -1, "missing worker declaration: " + startMarker);
  const end = worker.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, "missing end marker after: " + startMarker);
  return worker.slice(start, end);
}

function buildInstrumentHarness() {
  const sandbox = { window: {} };
  vm.runInNewContext(instrumentsSource + "\n" + fs.readFileSync("communication-instruments.js", "utf8") + "\n" + fs.readFileSync("cognitive-instruments.js", "utf8") + "\n" + fs.readFileSync("session16-personality-instruments.js", "utf8") + "\n" + fs.readFileSync("session17-soft-skills-instruments.js", "utf8") + "\n" + fs.readFileSync("session18-self-protection-instruments.js", "utf8") + "\n" + fs.readFileSync("session19-sleep-recovery-instruments.js", "utf8") + "\n" + fs.readFileSync("session20-grief-adaptation-instruments.js", "utf8") + "\n" + fs.readFileSync("session21-academic-occupational-instruments.js", "utf8") + "\nglobalThis.__instruments = INSTRUMENTS;", sandbox);
  return sandbox.__instruments;
}

test("Sesi 5–13 have complete original exploratory forms and descriptive-only results", () => {
  const instruments = buildInstrumentHarness();
  const cases = [
    ["EKSPLORASI-AFEK-15",15],
    ["EKSPLORASI-MOOD-16",16],
    ["EKSPLORASI-TEMPERAMEN-15",15],
    ["EKSPLORASI-KEPRIBADIAN-15",15],
    ["EKSPLORASI-RELASI-15",15],
    ["EKSPLORASI-DUKUNGAN-16",16],
    ["EKSPLORASI-INTERPERSONAL-16",16],
    ["EKSPLORASI-KELUARGA-16",16],
    ["EKSPLORASI-RENCANA-DUKUNGAN-16",16]
  ];
  for (const [id,count] of cases) {
    const instrument = instruments[id];
    assert.ok(instrument, id+" should exist in the client bank");
    assert.equal(instrument.exploratory,true,id+" must be labelled exploratory");
    assert.equal(instrument.items.length,count,id+" must render every item");
    assert.equal(instrument.scale.length,4,id+" must expose four response options");
    const result=instrument.score(Array(count).fill(2));
    assert.equal(result.scoringStatus,"scored",id+" complete answers should be accepted");
    assert.ok(Array.isArray(result.domains)&&result.domains.length>=4,id+" should report descriptive domains");
    assert.equal(result.total,undefined,id+" must not invent a clinical total score");
    assert.match(result.interpretationNote,/Formulir eksploratif buatan aplikasi/);
  }
  const family=instruments["EKSPLORASI-KELUARGA-16"];
  assert.equal(family.score(Array(16).fill(0)).safetyFollowUp,false);
  assert.equal(family.score([1,...Array(15).fill(0)]).safetyFollowUp,true);
});

test("Sesi 15 exposes 28 original inclusive exploratory items across seven descriptive domains",()=>{
  const instruments=buildInstrumentHarness(),id="EKSPLORASI-RELASI-SEKSUAL-28";
  const instrument=instruments[id];
  assert.ok(instrument);
  assert.equal(instrument.items.length,28);
  assert.equal(instrument.scale.length,5);
  assert.deepEqual(Array.from(instrument.notApplicableIndexes),[20,21,22,23]);
  const answers=Array(28).fill(2);
  [20,21,22,23].forEach(index=>{answers[index]=4;});
  const result=instrument.score(answers);
  assert.equal(result.scoringStatus,"scored");
  assert.equal(result.domains.length,7);
  const sexual=result.domains.find(domain=>domain.name==="Kualitas pengalaman keintiman seksual");
  assert.equal(sexual.average,null);
  assert.equal(sexual.notApplicableCount,4);
  assert.equal(result.total,undefined);
  assert.match(result.interpretationNote,/belum tervalidasi secara psikometrik/);
  const invalid=answers.slice();invalid[0]=4;
  assert.equal(instrument.score(invalid).scoringStatus,"incomplete");
});

test("Sesi 14 exposes seven original 20-item communication forms as descriptive-only material",()=>{
  const instruments=buildInstrumentHarness();
  const ids=["PK-KKI-01","PK-KK-02","PK-KD-03","PK-AK-04","PK-HKI-05","PK-PIR-06","PK-KKD-07"];
  assert.equal(ids.length,7);
  for(const id of ids){
    const instrument=instruments[id];
    assert.ok(instrument,id+" is registered");
    assert.equal(instrument.items.length,20,id+" has 20 items");
    assert.equal(instrument.scale.length,5,id+" uses five response options");
    assert.equal(instrument.exploratory,true,id+" is exploratory");
    const result=instrument.score(Array(20).fill(3));
    assert.equal(result.scoringStatus,"scored");
    assert.equal(result.total,60);
    assert.equal(result.domains.length,4);
    assert.match(result.interpretationNote,/belum divalidasi secara psikometrik/);
  }
});

function buildWorkerHarness() {
  const declarations = [
    extract("function securityHeaders()", "\nfunction jsonResponse"),
    extract("function jsonResponse(", "\nasync function readJson"),
    extract("async function readJson(", "\nasync function sha256Hex"),
    extract("async function sha256Hex(", "\nfunction safeEqual"),
    extract("const QUESTIONNAIRE_SESSION_KEYS", "\nasync function handleCreateQuestionnaireLink"),
    extract("async function handleCreateQuestionnaireLink(", "\nasync function handleResolveQuestionnaireLink"),
    extract("async function handleResolveQuestionnaireLink(", "\nasync function handleAllowSession"),
    extract("async function buildClientRecordMutationPatch(", "\nasync function handlePublicClientRegistration"),
    extract("async function handleSaveClientProgress(", "\nconst CLINICAL_DOCUMENTATION_FIELDS"),
    extract("async function handleGetClientSession(", "\nfunction validateSessionSubmission"),
    extract("function validateSessionSubmission(", "\nfunction schemaHasDual"),
    extract("function schemaHasDual(", "\nasync function readClientGeminiConsent"),
    extract("function calculateServerClinicalScores(", "\nfunction mergeDeterministicClinicalDraftWithCounselorEdits"),
    extract("async function handleClinicalClientDetail(", "\nasync function handleClinicalClientPhoto")
  ].join("\n\n");

  const setup = [
    'const GEMINI_CLIENT_AI_CONSENT_VERSION = "gemini-client-ai-consent-2026-12-v1";',
    "const auditEvents = [];",
    "function normalizeClientIdentityName(value) { return String(value || \"\").normalize(\"NFKC\").replace(/[\\u200B-\\u200D\\u2060\\uFEFF]/g,\"\").replace(/\\p{Cf}/gu,\"\").trim().replace(/\\s+/gu,\" \").toLocaleLowerCase(\"id-ID\"); }",
    "async function authenticateCounselor(request) {",
    '  return request.headers.get("Authorization") === "Bearer test-counselor-token" ? { user: "synthetic-counselor" } : null;',
    "}",
    "async function authorizeClientRequest(request, clientId) {",
    '  return request.headers.get("X-Client-Share-Token") === "test-share-token" && request.headers.get("X-Client-Device-ID") === "test-device-token" ? "client" : null;',
    "}",
    "async function callClientAccessLock(clientId, env, operation) {",
    '  if (operation.type === "client_questionnaire_link_create") { const raw = await env.ASESMEN_KV.get("client:" + clientId); if (!raw) return { ok:false, reason:"client_not_found" }; await env.ASESMEN_KV.put("questionnaire-link:" + operation.codeHash, JSON.stringify(operation.linkRecord)); return { ok:true }; }',
    '  if (operation.type === "client_record_session_progress_save") {',
    '    const key = "client:" + clientId;',
    '    const raw = await env.ASESMEN_KV.get(key);',
    '    const record = raw ? JSON.parse(raw) : defaultClientRecord(clientId);',
    '    const wasCompleted = Array.isArray(record.completedSessions) && record.completedSessions.includes(operation.sessionKey);',
    '    for (const patch of operation.patches || []) {',
    '      let parent = record;',
    '      for (const part of patch.path.slice(0,-1)) { if (!parent[part] || typeof parent[part] !== "object") parent[part] = {}; parent = parent[part]; }',
    '      const leaf = patch.path[patch.path.length-1];',
    '      if (patch.remove) delete parent[leaf]; else parent[leaf] = patch.value;',
    '    }',
    '    if (operation.completed) { if (!Array.isArray(record.completedSessions)) record.completedSessions = []; if (!record.completedSessions.includes(operation.sessionKey)) record.completedSessions.push(operation.sessionKey); record.allowedSession = "none"; }',
    '    record.updatedAt = new Date(operation.now || Date.now()).toISOString();',
    '    await env.ASESMEN_KV.put(key, JSON.stringify(record));',
    '    return { ok:true, record, newCompletion:operation.completed && !wasCompleted };',
    '  }',
    '  if (operation.type === "client_session_finalize_begin") return { ok:true, activeWriters:0 };',
    '  if (operation.type === "client_session_finalize_commit") return { ok:true, completed:true };',
    '  if (operation.type === "client_session_draft_begin" || operation.type === "client_session_draft_end" || operation.type === "client_session_finalize_abort") return { ok:true, activeWriters:0 };',
    '  return { ok:true };',
    "}",
    'function validClientId(value) { return typeof value === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value); }',
    "function defaultClientRecord(clientId) {",
    '  return { clientId, clientName: "", lockedByName: false, submissions: {}, completedSessions: [], allowedSession: "none", allowedQuestionnaires: { lgbtqHivAwareness: false, hivResearch: false } };',
    "}",
    "async function appendClinicalAudit(env, clientId, actor, action, fields) { auditEvents.push({ clientId, action, fields }); }",
    "async function registerClientIdentity(env, clientId, clientName, source) {}",
    "async function verifyClinicalUnlock(request, env) {",
    "  const counselor = await authenticateCounselor(request, env);",
    '  return counselor ? { ok: true, counselor } : { ok: false, status: 401, message: "Autentikasi konselor diperlukan." };',
    "}"
  ].join("\n");
  const apiExport = [
    "globalThis.api = {",
    "  handleCreateQuestionnaireLink,",
    "  handleResolveQuestionnaireLink,",
    "  handleSaveClientProgress,",
    "  handleGetClientSession,",
    "  handleClinicalClientDetail,",
    "  validateSessionSubmission,",
    "  calculateServerClinicalScores",
    "};"
  ].join("\n");

  const sandbox = {
    callClientAccessLock: async (clientId, env, operation) => {
      if(operation.type==="client_questionnaire_link_create"){if(!await env.ASESMEN_KV.get("client:"+clientId))return {ok:false,reason:"client_not_found"};await env.ASESMEN_KV.put("questionnaire-link:"+operation.codeHash,JSON.stringify(operation.linkRecord));return {ok:true};}

      if (operation.type === "client_record_session_progress_save") {
        const key="client:"+clientId;
        const raw=await env.ASESMEN_KV.get(key);
        const record=raw?JSON.parse(raw):{clientId,clientName:"",completedSessions:[],submissions:{}};
        const wasCompleted=Array.isArray(record.completedSessions)&&record.completedSessions.includes(operation.sessionKey);
        for(const patch of operation.patches||[]){
          let parent=record;
          for(const part of patch.path.slice(0,-1)){if(!parent[part]||typeof parent[part]!=="object")parent[part]={};parent=parent[part];}
          const leaf=patch.path[patch.path.length-1];if(patch.remove)delete parent[leaf];else parent[leaf]=patch.value;
        }
        if(operation.completed){if(!Array.isArray(record.completedSessions))record.completedSessions=[];if(!record.completedSessions.includes(operation.sessionKey))record.completedSessions.push(operation.sessionKey);record.allowedSession="none";}
        record.updatedAt=new Date(operation.now||Date.now()).toISOString();
        await env.ASESMEN_KV.put(key,JSON.stringify(record));
        return {ok:true,record,newCompletion:operation.completed&&!wasCompleted};
      }
      if (operation.type === "client_session_finalize_begin") return { ok:true, activeWriters:0 };
      if (operation.type === "client_session_finalize_commit") return { ok:true, completed:true };
      if (["client_session_draft_begin","client_session_draft_end","client_session_finalize_abort"].includes(operation.type)) return { ok:true, activeWriters:0 };
      return { ok:true };
    },
    crypto: webcrypto,
    TextEncoder,
    TextDecoder,
    Request,
    Response,
    Headers,
    URL,
    URLSearchParams,
    btoa: value => Buffer.from(value, "binary").toString("base64"),
    console
  };
  vm.runInNewContext(setup + "\n" + declarations + "\n" + apiExport, sandbox);
  return sandbox.api;
}

function makeKv() {
  const store = new Map();
  return {
    store,
    namespace: {
      async get(key) { return store.has(key) ? store.get(key) : null; },
      async put(key, value) { store.set(key, String(value)); },
      async delete(key) { store.delete(key); },
      async list() { return { keys: [], list_complete: true }; }
    }
  };
}

function jsonRequest(url, method, body, headers) {
  return new Request(url, {
    method,
    headers: Object.assign({ "Content-Type": "application/json" }, headers || {}),
    body: body === undefined ? undefined : JSON.stringify(body)
  });
}

const SESSION_CASES = {
  sesi1: {"DERS-16":[16,1,5],"LEC-5":[17,0,5],"PCL-5":[20,0,4]},
  sesi2: {"ACES":[10,0,1],"POLA-ASUH":[10,0,3,"dual"],"BULLYING":[5,0,3]},
  sesi3: {"PANAS-20":[20,1,5],"WHO-5":[5,0,5],"PHQ-9":[9,0,3],"GAD-7":[7,0,3],"DASS-21":[21,0,3],"WHODAS-2-12":[12,0,4]},
  sesi4: {"KONDISI-TERKINI-25":[25,0,3]},
  sesi5: {"EKSPLORASI-AFEK-15":[15,0,3]},
  sesi6: {"EKSPLORASI-MOOD-16":[16,0,3]},
  sesi7: {"EKSPLORASI-TEMPERAMEN-15":[15,0,3]},
  sesi8: {"EKSPLORASI-KEPRIBADIAN-15":[15,0,3]},
  sesi9: {"EKSPLORASI-RELASI-15":[15,0,3]},
  sesi10: {"EKSPLORASI-DUKUNGAN-16":[16,0,3]},
  sesi11: {"EKSPLORASI-INTERPERSONAL-16":[16,0,3]},
  sesi12: {"EKSPLORASI-KELUARGA-16":[16,0,3]},
  sesi13: {"EKSPLORASI-RENCANA-DUKUNGAN-16":[16,0,3]},
  sesi14: {"PK-KKI-01":[20,1,5],"PK-KK-02":[20,1,5],"PK-KD-03":[20,1,5],"PK-AK-04":[20,1,5],"PK-HKI-05":[20,1,5],"PK-PIR-06":[20,1,5],"PK-KKD-07":[20,1,5]},
  sesi15: {"EKSPLORASI-RELASI-SEKSUAL-28":[28,0,4]},
  sesi16: {
    "KOG-MK-01":[20,1,5],"KOG-PS-02":[20,1,5],"KOG-KI-03":[20,1,5],
    "KOG-FK-04":[20,1,5],"KOG-PP-05":[20,1,5],"KOG-PPN-06":[20,1,5],
    "KOG-PL-07":[20,1,5],"KOG-PM-08":[20,1,5],"KOG-MT-09":[20,1,5],
    "KOG-BK-10":[20,1,5],"KOG-PA-11":[20,1,5],"KOG-DK-12":[20,1,5],
    "KOG-RK-13":[20,1,5],"KOG-PK-14":[20,1,5],"KOG-PR-15":[20,1,5],
    "PREF-KEPRIBADIAN-32":[32,1,5],"IPIP-BIG5-50-ID":[50,1,5],
    "EKSPLORASI-ENAM-DIMENSI-36":[36,1,5],"EKSPLORASI-KEKUATAN-KARAKTER-24":[24,1,5]
  },
  sesi17: {"S17-EI-01":[20,1,5],"S17-EMP-02":[20,1,5],"S17-PS-03":[20,1,5],"S17-AM-04":[20,1,5]},
  sesi18: {"S18-DMA-01":[25,1,5],"S18-CSA-02":[25,1,5],"S18-PRA-03":[25,1,5],"S18-AA-04":[25,1,5],"S18-PBA-05":[25,1,5],"S18-ISPA-06":[30,1,5],"S18-CRA-07":[25,1,5]},
  sesi19: {"IPTP-24":[24,0,4]},
  sesi20: {"DKA-24":[24,0,4]},
  sesi21: {"FAKP-24":[24,0,4]},
  sesi22: {"PMNT-24":[24,0,4]},
  sesi23: {"KSD-24":[24,0,4]},
  sesi24: {"KSM-24":[24,1,5]}
};

function makeSubmission(key) {
  const answers = {};
  for (const [id,schema] of Object.entries(SESSION_CASES[key])) {
    answers[id] = schema[3] === "dual"
      ? Array.from({length:schema[0]},()=>({ibu:1,ayah:2}))
      : Array(schema[0]).fill(Math.max(schema[1],1));
  }
  return {meta:{clientName:"Klien Uji Integrasi",activeSessionKey:key},answers,bullyingContextAnswers:["","","",""]};
}

test("server-side summaries are generated for Sesi 5–13 without clinical cutoffs", () => {
  const api=buildWorkerHarness();
  const ids=Object.fromEntries(Object.entries(SESSION_CASES).map(([key,schemas])=>[key,Object.keys(schemas)[0]]));
  for(let n=5;n<=13;n++){
    const key="sesi"+n,answers=makeSubmission(key).answers;
    const scores=api.calculateServerClinicalScores(key,answers);
    assert.ok(scores[ids[key]],key+" should have a server-calculated result");
    assert.equal(scores[ids[key]].source,"server_calculated");
    assert.match(scores[ids[key]].level,/bukan skala tervalidasi/);
    assert.equal(Object.hasOwn(scores[ids[key]],"total"),false,key+" must not create a clinical total");
  }
  assert.equal(api.calculateServerClinicalScores("sesi12",makeSubmission("sesi12").answers)["EKSPLORASI-KELUARGA-16"].safetyFollowUp,true);
});


test("Worker scores Session 15 descriptively and excludes non-applicable sexual-experience items",()=>{
  const api=buildWorkerHarness(),answers=makeSubmission("sesi15").answers;
  [20,21,22,23].forEach(index=>{answers["EKSPLORASI-RELASI-SEKSUAL-28"][index]=4;});
  const result=api.calculateServerClinicalScores("sesi15",answers)["EKSPLORASI-RELASI-SEKSUAL-28"];
  assert.ok(result);
  assert.equal(result.source,"server_calculated");
  assert.match(result.display,/Kualitas pengalaman keintiman seksual: belum dapat diringkas \(0\/4 butir berlaku\)/);
  assert.match(result.interpretationNote,/Nilai 4/);
  const invalid=makeSubmission("sesi15").answers;
  invalid["EKSPLORASI-RELASI-SEKSUAL-28"][0]=4;
  assert.equal(api.validateSessionSubmission("sesi15",{sessionKey:"sesi15",answers:invalid},true).ok,false);
});

test("Worker recalculates Sesi 14 instrument totals and dimensions from validated stored responses",()=>{
  const api=buildWorkerHarness();
  const answers=makeSubmission("sesi14").answers;
  for(const id of Object.keys(answers)) answers[id]=Array(20).fill(3);
  const results=api.calculateServerClinicalScores("sesi14",answers);
  const ids=["PK-KKI-01","PK-KK-02","PK-KD-03","PK-AK-04","PK-HKI-05","PK-PIR-06","PK-KKD-07"];
  for(const id of ids){
    assert.ok(results[id],id+" server result exists");
    assert.equal(results[id].source,"server_calculated");
    assert.equal(results[id].totalDescriptive,60);
    assert.equal(results[id].domainSummaries.length,4);
    assert.match(results[id].level,/tanpa norma, cut-off/);
    assert.match(results[id].interpretationNote,/belum divalidasi secara psikometrik/);
  }
  const invalid=makeSubmission("sesi14").answers;
  invalid["PK-KKI-01"][0]=6;
  assert.equal(api.validateSessionSubmission("sesi14",{sessionKey:"sesi14",answers:invalid},true).ok,false);
});

test("Worker recalculates all Sesi 16 cognitive scores from persisted answers without clinical cut-offs",()=>{
  const api=buildWorkerHarness();
  const answers=makeSubmission("sesi16").answers;
  for(const id of Object.keys(answers)) answers[id]=Array(20).fill(3);
  answers["KOG-MK-01"][3]=5;
  const results=api.calculateServerClinicalScores("sesi16",answers);
  const ids=Object.keys(SESSION_CASES.sesi16).filter(id=>id.startsWith("KOG-"));
  assert.equal(ids.length,15);
  for(const id of ids){
    assert.ok(results[id],id+" server result exists");
    assert.equal(results[id].source,"server_calculated");
    assert.equal(results[id].assessmentType,"self-report");
    assert.equal(results[id].totalDescriptive,id==="KOG-MK-01"?58:60);
    assert.equal(results[id].domainSummaries.length,4);
    assert.equal(results[id].reverseScoredItems.join(","),"4,9,14,19");
    assert.match(results[id].level,/tanpa norma, cut-off/);
    assert.match(results[id].interpretationNote,/bukan performa kognitif objektif/);
  }
  assert.match(results["KOG-MK-01"].display,/MK-D1 — Mempertahankan Informasi: 13\/25/);
  const invalid=makeSubmission("sesi16").answers;
  invalid["KOG-MK-01"][0]=6;
  assert.equal(api.validateSessionSubmission("sesi16",{sessionKey:"sesi16",answers:invalid},true).ok,false);
});

test("Sesi 1–25 can each be issued, resolved, completed, and reviewed independently", async () => {
  const api=buildWorkerHarness(),kv=makeKv(),env={ASESMEN_KV:kv.namespace};
  const clientId="CLIENT-E2E-001",keys=Array.from({length:24},(_,index)=>"sesi"+(index+1)),links={};
  // Synthetic client fixture: one canonical identity and a separately signed
  // consent record for every session, as required before questionnaire writes.
  const canonicalName = "Klien Uji Integrasi";
  const syntheticConsents = Object.fromEntries(keys.map(key => [key, {
    accepted:true, sessionKey:key, clientNameAtConsent:canonicalName,
    signatureMethod:"touchscreen-or-pointer", signatureHash:"a".repeat(64),
    acceptedAt:new Date().toISOString(), version:"synthetic-test-consent-v1"
  }]));
  await kv.namespace.put("client:"+clientId, JSON.stringify({
    clientId, clientName:canonicalName, lockedByName:true,
    clientIdentity:{fullName:canonicalName},
    submissions:{}, completedSessions:[], allowedSession:"none",
    allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},
    consentsBySession:syntheticConsents
  }));
  const unauthorized=await api.handleCreateQuestionnaireLink(
    jsonRequest("https://app.test/api/questionnaire-link","POST",{clientId,type:"sesi1"}),env
  );
  assert.equal(unauthorized.status,401);

  for (const key of keys) {
    const response=await api.handleCreateQuestionnaireLink(
      jsonRequest("https://app.test/api/questionnaire-link","POST",{clientId,type:key},{
        Authorization:"Bearer test-counselor-token"
      }),env
    );
    assert.equal(response.status,200,key+" link should issue");
    links[key]=await response.json();
    assert.equal(links[key].sessionKey,key);
    assert.equal(links[key].code.length,43);
    const resolved=await api.handleResolveQuestionnaireLink(
      new URL("https://app.test/api/questionnaire-link?code="+encodeURIComponent(links[key].code)),env
    );
    assert.equal(resolved.status,200);
    assert.equal((await resolved.json()).sessionKey,key);
  }

  const headersFor=key=>({
    "X-Client-Share-Token":"test-share-token",
    "X-Client-Device-ID":"test-device-token",
    "X-Questionnaire-Code":links[key].code
  });

  const crossSession=await api.handleSaveClientProgress(
    jsonRequest("https://app.test/api/client-session","POST",{
      clientId,sessionKey:"sesi2",completed:false,submission:makeSubmission("sesi2")
    },headersFor("sesi1")),env,null
  );
  assert.equal(crossSession.status,403,"a session link must not write another session");

  const invalid=makeSubmission("sesi4");
  invalid.answers["KONDISI-TERKINI-25"][0]=4;
  const invalidAnswer=await api.handleSaveClientProgress(
    jsonRequest("https://app.test/api/client-session","POST",{
      clientId,sessionKey:"sesi4",completed:true,submission:invalid
    },headersFor("sesi4")),env,null
  );
  assert.equal(invalidAnswer.status,400);

  // All four links are issued first. A link to Sesi 1 must still open Sesi 1
  // after issuing Sesi 2–4, regardless of the last-issued session on the record.
  for (const key of keys) {
    const submission=makeSubmission(key);
    assert.equal(api.validateSessionSubmission(key,submission,true).ok,true,key+" should validate");
    const response=await api.handleSaveClientProgress(
      jsonRequest("https://app.test/api/client-session","POST",{
        clientId,clientName:"Klien Uji Integrasi",sessionKey:key,completed:true,submission
      },headersFor(key)),env,null
    );
    assert.equal(response.status,200,key+" should save: "+JSON.stringify(await response.clone().json().catch(()=>({body:"unreadable"}))));
    assert.equal((await response.json()).record.submissions,undefined);
  }

  const stored=JSON.parse(await kv.namespace.get("client:"+clientId));
  assert.deepEqual(Array.from(stored.completedSessions).sort(),keys.slice().sort());
  for (const key of keys) assert.equal(stored.submissions[key].completed,true);

  const duplicate=await api.handleSaveClientProgress(
    jsonRequest("https://app.test/api/client-session","POST",{
      clientId,clientName:"Klien Uji Integrasi",sessionKey:"sesi4",completed:true,submission:makeSubmission("sesi4")
    },headersFor("sesi4")),env,null
  );
  assert.equal(duplicate.status,200,"an identical retry must acknowledge the already-saved completion");
  const duplicateData=await duplicate.json();
  assert.equal(duplicateData.ok,true);
  assert.equal(duplicateData.idempotent,true);
  assert.equal(duplicateData.record.submissions,undefined,"client response must not expose stored answers");

  const altered=makeSubmission("sesi4");
  altered.answers["KONDISI-TERKINI-25"][0]=2;
  const changedReplay=await api.handleSaveClientProgress(
    jsonRequest("https://app.test/api/client-session","POST",{
      clientId,clientName:"Klien Uji Integrasi",sessionKey:"sesi4",completed:true,submission:altered
    },headersFor("sesi4")),env,null
  );
  assert.equal(changedReplay.status,409,"a changed answer snapshot must remain locked after completion");

  const completedReissue=await api.handleCreateQuestionnaireLink(
    jsonRequest("https://app.test/api/questionnaire-link","POST",{clientId,type:"sesi4"},{
      Authorization:"Bearer test-counselor-token"
    }),env
  );
  assert.equal(completedReissue.status,409);

  const clientRead=await api.handleGetClientSession(
    new Request("https://app.test/api/client-session?clientId="+clientId,{headers:headersFor("sesi1")}),
    new URL("https://app.test/api/client-session?clientId="+clientId),env
  );
  assert.equal(clientRead.status,200);
  const safe=await clientRead.json();
  assert.equal(safe.record.submissions,undefined);
  assert.deepEqual(Array.from(safe.record.completedSessions).sort(),keys.slice().sort());

  const reviewer=await api.handleClinicalClientDetail(
    new Request("https://app.test/api/clients/"+clientId,{
      headers:{Authorization:"Bearer test-counselor-token"}
    }),env,clientId
  );
  assert.equal(reviewer.status,200);
  const review=await reviewer.json();
  for (const key of keys) assert.equal(review.record.questionnaires[key].completed,true);
});

test("issuing several session links extends one active share token without invalidating older links", async () => {
  const start=app.indexOf("async function ensureClientShareToken()");
  const end=app.indexOf("async function createAndCopyQuestionnaireLink",start);
  assert.notEqual(start,-1);
  assert.notEqual(end,-1);
  const shareHelpers=app.slice(start,end);
  const token="T".repeat(43);
  const calls=[];
  const state={
    clientId:"CLIENT-E2E-001",
    counselorToken:"test-counselor-token",
    clientShareToken:token,
    serverRecord:{linkExpiresAt:new Date(Date.now()+60000).toISOString()}
  };
  const sandbox={
    state,
    fetch:async(url,options)=>{
      calls.push({url,body:JSON.parse(options.body)});
      return {
        ok:true,status:200,
        json:async()=>({ok:true,record:{
          clientId:state.clientId,linkDaysValid:7,
          linkExpiresAt:new Date(Date.now()+7*24*60*60*1000).toISOString()
        }})
      };
    }
  };
  vm.runInNewContext(shareHelpers+"\nglobalThis.ensureToken=ensureClientShareToken;",sandbox);
  const first=await sandbox.ensureToken();
  const second=await sandbox.ensureToken();
  const third=await sandbox.ensureToken();
  assert.equal(first,token);
  assert.equal(second,token);
  assert.equal(third,token);
  assert.equal(calls.length,1);
  assert.ok(calls.every(call=>call.url==="/api/client-retention"));
  assert.ok(calls.every(call=>call.body.action==="set_ttl"));
  assert.ok(calls.every(call=>call.body.clientId==="CLIENT-E2E-001"));
});

test("browser opens the exact session encoded in the signed invitation", () => {
  assert.match(app,/SESSION_KEYS\.indexOf\(signedLink\.sessionKey\) !== -1/);
  assert.match(app,/var linkedSession = state\.questionnaireCode[\s\S]*state\.questionnaireLink\.sessionKey/);
  assert.match(app,/state\.serverRecord\.completedSessions\.includes\(sessionKey\)[\s\S]*showView\("done"\)/);
  assert.ok(workflowUi.includes("/^sesi(?:[1-9]|1[0-9]|2[0-5])$/.test(item.key)"));
  assert.ok(workflowUi.includes("/^sesi(?:[1-9]|1[0-9]|2[0-5])$/.test(item.key)"));
  assert.match(recordsUi,/Object\.entries\(r\.questionnaires\s*\|\|\s*\{\}\)/);
  assert.match(recordsUi,/inst\.score/);
  assert.equal(appRelease,app,"versioned app must be identical to app.js");
});

test("twenty-five implemented sessions are shareable, while HIV-specific K1/K2 links remain separate", () => {
  assert.match(worker, /const QUESTIONNAIRE_SESSION_KEYS = Object\.freeze\(\[[^\]]*"sesi25"\]\)/);
  assert.match(worker,/questionnaireLink\.sessionKey !== sessionKey/);
  assert.doesNotMatch(worker,/const sessionKeys = \["sesi4"\]/);
  assert.ok(workflowUi.includes("/^sesi(?:[1-9]|1[0-9]|2[0-5])$/.test(item.key)"));
  assert.doesNotMatch(workflowUi,/ECR-R/);
  assert.doesNotMatch(app,/ECR-RS?/i);
  assert.match(worker,/Ringkasan eksploratif per domain; bukan skala tervalidasi/);
  assert.match(worker,/safetyFollowUp/);
  assert.match(worker,/url\.pathname === "\/api\/hiv-psychosocial\/link"/);
});
