import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { buildClinicalSessionRevision } from "../clinical-session-history.js";

const worker = fs.readFileSync("worker.js", "utf8");
const handlerStart = worker.indexOf("async function handleClinicalSessionSave(");
const handlerEnd = worker.indexOf("\nasync function handleListSubmittedClients(", handlerStart);
assert.ok(handlerStart >= 0 && handlerEnd > handlerStart, "clinical session save handler must exist");
const handlerSource = worker.slice(handlerStart, handlerEnd);

const doStart = worker.indexOf("export class ClientAccessLock");
const saveStart = worker.indexOf('if (body.type === "clinical_session_save")', doStart);
const saveEnd = worker.indexOf("const result = await this.ctx.storage.transaction", saveStart);
assert.ok(doStart >= 0 && saveStart > doStart && saveEnd > saveStart, "Durable Object save branch must exist");
const doSaveBranch = worker.slice(saveStart, saveEnd);

async function invokeHandler(lockResult) {
  let call;
  const sandbox = {
    Date, JSON, Number, Array, String, Math,
    verifyClinicalUnlock: async () => ({
      ok: true,
      counselor: { user: "synthetic-reviewer", role: "counselor", profession: "psychologist" }
    }),
    validClientId: value => value === "CLI-SYNTHETIC",
    readJson: async () => ({ body: { label: "Synthetic session", clinicalDraft: { soap: {} } } }),
    jsonResponse: (body, status = 200) => ({ body, status }),
    appendClinicalAudit: async () => {},
    callClientAccessLock: async (clientId, _env, op) => {
      call = { clientId, op };
      return lockResult;
    }
  };
  vm.runInNewContext(handlerSource + "\nglobalThis.invoke = handleClinicalSessionSave;", sandbox);
  return { result: await sandbox.invoke({}, {}, "CLI-SYNTHETIC", 14), call };
}

function makeDurableObjectHarness() {
  const values = new Map([
    ["client:CLI-SYNTHETIC", JSON.stringify({ clientId: "CLI-SYNTHETIC" })],
    ["clinical-sessions:CLI-SYNTHETIC", "[]"],
    ["clinical-profile:CLI-SYNTHETIC", "{}"]
  ]);
  let queue = Promise.resolve();
  const kv = {
    async get(key) {
      await new Promise(resolve => setTimeout(resolve, 3));
      return values.has(key) ? values.get(key) : null;
    },
    async put(key, value) {
      await new Promise(resolve => setTimeout(resolve, 3));
      values.set(key, value);
    }
  };
  const ctx = {
    storage: { async get() { return undefined; } },
    blockConcurrencyWhile(fn) {
      const next = queue.then(fn);
      queue = next.catch(() => {});
      return next;
    }
  };
  const sandbox = { Date, JSON, Number, Array, String, Math, Response, buildClinicalSessionRevision };
  vm.runInNewContext(
    "async function dispatch(body) { " + doSaveBranch +
    " return { ok:false, reason:'unhandled' }; } globalThis.dispatch = dispatch;",
    sandbox
  );
  const instance = { ctx, env: { ASESMEN_KV: kv } };
  return {
    async save(sessionNumber, payload) {
      return await sandbox.dispatch.call(instance, {
        type: "clinical_session_save",
        clientId: "CLI-SYNTHETIC",
        sessionNumber,
        payload: { label: "Sesi " + sessionNumber, clinicalDraft: { soap: { S: payload } } },
        counselor: { user: "synthetic-reviewer", role: "counselor", profession: "psychologist" },
        now: Date.now()
      });
    },
    async updatePhoto(photo) {
      const response = await sandbox.dispatch.call(instance, {
        type:"clinical_client_photo_update", clientId:"CLI-SYNTHETIC", photo, now:Date.now()
      });
      return response instanceof Response ? await response.json() : response;
    },
    readProfile() { return JSON.parse(values.get("clinical-profile:CLI-SYNTHETIC")); },
    readPhoto() { return values.get("clinical-photo:CLI-SYNTHETIC"); },
    readSessions() { return JSON.parse(values.get("clinical-sessions:CLI-SYNTHETIC")); }
  };
}

test("handler routes clinical session writes through the client-scoped Durable Object", async () => {
  const { result, call } = await invokeHandler({ ok: true, session: { sessionNumber: 14, revision: 3 } });
  assert.equal(result.status, 200);
  assert.equal(result.body.ok, true);
  assert.equal(call.clientId, "CLI-SYNTHETIC");
  assert.equal(call.op.type, "clinical_session_save");
  assert.equal(call.op.clientId, "CLI-SYNTHETIC");
  assert.equal(call.op.sessionNumber, 14);
  assert.equal(call.op.counselor.user, "synthetic-reviewer");
});

test("lock/storage failure is retryable and never reported as a successful save", async () => {
  const { result } = await invokeHandler({ ok: false, reason: "storage_unavailable" });
  assert.equal(result.status, 503);
  assert.equal(result.body.ok, false);
  assert.equal(result.body.code, "CLINICAL_SESSION_SAVE_FAILED");
});

test("parallel saves to different sessions preserve both snapshots", async () => {
  const harness = makeDurableObjectHarness();
  const [a, b] = await Promise.all([
    harness.save(14, "session-14-note"),
    harness.save(15, "session-15-note")
  ]);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  const sessions = harness.readSessions();
  assert.deepEqual(sessions.map(item => item.sessionNumber), [14, 15]);
  assert.equal(sessions.find(item => item.sessionNumber === 14).clinicalDraft.soap.S, "session-14-note");
  assert.equal(sessions.find(item => item.sessionNumber === 15).clinicalDraft.soap.S, "session-15-note");
});

test("parallel edits to one session produce monotonic revisions without losing either revision", async () => {
  const harness = makeDurableObjectHarness();
  const [a, b] = await Promise.all([
    harness.save(16, "edit-A"),
    harness.save(16, "edit-B")
  ]);
  assert.equal(a.ok, true);
  assert.equal(b.ok, true);
  const [saved] = harness.readSessions();
  assert.equal(saved.revision, 2);
  assert.equal(saved.revisionHistory.length, 1);
  assert.equal(saved.revisionHistory[0].revision, 1);
  assert.ok(["edit-A", "edit-B"].includes(saved.clinicalDraft.soap.S));
  assert.ok(["edit-A", "edit-B"].includes(saved.revisionHistory[0].snapshot.clinicalDraft.soap.S));
  assert.notEqual(saved.clinicalDraft.soap.S, saved.revisionHistory[0].snapshot.clinicalDraft.soap.S);
});


const permissionStart = worker.indexOf('if (body.type === "client_record_permission_update")', doStart);
const permissionEnd = worker.indexOf("const result = await this.ctx.storage.transaction", permissionStart);
assert.ok(permissionStart > doStart && permissionEnd > permissionStart, "client permission mutation branch must exist");
const permissionBranch = worker.slice(permissionStart, permissionEnd);


const shareStart = worker.indexOf('if (body.type === "client_record_share_update")', doStart);
const shareEnd = worker.indexOf('if (body.type === "client_record_permission_update")', shareStart);
assert.ok(shareStart > doStart && shareEnd > shareStart, "client share metadata mutation branch must exist");
const shareBranch = worker.slice(shareStart, shareEnd);

function makeClientMetadataHarness() {
  const tokenHash = "a".repeat(64);
  const values = new Map([
    ["client:CLI-SYNTHETIC", JSON.stringify({clientId:"CLI-SYNTHETIC",allowedQuestionnaires:{hivResearch:false}})],
    ["client-share:CLI-SYNTHETIC", JSON.stringify({tokenHash,createdAt:new Date().toISOString(),expiresAt:Date.now()+86400000,claimPolicy:"first-device"})]
  ]);
  let queue = Promise.resolve();
  let active = {tokenHash,expiresAt:Date.now()+86400000};
  const kv = {
    async get(key) { await new Promise(resolve => setTimeout(resolve, 2)); return values.has(key) ? values.get(key) : null; },
    async put(key,value) { await new Promise(resolve => setTimeout(resolve, 2)); values.set(key,value); }
  };
  const ctx = {
    storage:{
      async get(key) { return key === "active" ? active : undefined; },
      async put(key,value) { if (key === "active") active = value; }
    },
    blockConcurrencyWhile(fn) { const next=queue.then(fn); queue=next.catch(() => {}); return next; }
  };
  const sandbox = {Date,JSON,Number,Array,String,Math,Response};
  vm.runInNewContext(
    "async function dispatch(body) { "+shareBranch+permissionBranch+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",
    sandbox
  );
  const instance = {ctx,env:{ASESMEN_KV:kv}};
  return {
    async mutate(body) {
      const result = await sandbox.dispatch.call(instance,{clientId:"CLI-SYNTHETIC",now:Date.now(),...body});
      return result instanceof Response ? await result.json() : result;
    },
    read() { return JSON.parse(values.get("client:CLI-SYNTHETIC")); }
  };
}

test("parallel share metadata and permission updates preserve both client record changes", async () => {
  const harness = makeClientMetadataHarness();
  const [share,permission] = await Promise.all([
    harness.mutate({type:"client_record_share_update",daysValid:14,expiresAt:Date.now()+14*86400000}),
    harness.mutate({type:"client_record_permission_update",permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true})
  ]);
  assert.equal(share.ok,true);
  assert.equal(permission.ok,true);
  const record = harness.read();
  assert.equal(record.linkDaysValid,14);
  assert.ok(Number.isFinite(Date.parse(record.linkExpiresAt)));
  assert.equal(record.allowedQuestionnaires.hivResearch,true);
});

test("share metadata mutation validates expiry and rejects unknown clients", async () => {
  const harness = makeClientMetadataHarness();
  const invalid = await harness.mutate({type:"client_record_share_update",daysValid:31,expiresAt:Date.now()+86400000});
  assert.equal(invalid.ok,false);
  assert.equal(invalid.reason,"invalid_payload");
  const missing = await harness.mutate({type:"client_record_share_update",clientId:"UNKNOWN",daysValid:7,expiresAt:Date.now()+7*86400000});
  assert.equal(missing.ok,false);
  assert.equal(missing.reason,"client_not_found");
});

test("client share handler delegates client record metadata writes to Durable Object", () => {
  const handler = worker.slice(worker.indexOf("async function handleCreateClientShare("),worker.indexOf("\nasync function handleClaimClientAccess("));
  assert.match(handler,/type:"client_record_share_update"/);
  assert.equal(handler.includes('ASESMEN_KV.put("client:'),false);
});

function makePermissionHarness() {
  const values = new Map([["client:CLI-SYNTHETIC", JSON.stringify({clientId:"CLI-SYNTHETIC", allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false}})]]);
  let queue = Promise.resolve();
  const kv = {
    async get(key) { await new Promise(resolve => setTimeout(resolve, 2)); return values.has(key) ? values.get(key) : null; },
    async put(key,value) { await new Promise(resolve => setTimeout(resolve, 2)); values.set(key,value); }
  };
  const ctx = { storage:{async get(){return undefined;}}, blockConcurrencyWhile(fn) { const next=queue.then(fn); queue=next.catch(()=>{}); return next; } };
  const sandbox = {Date,JSON,Number,Array,String,Math,Response};
  vm.runInNewContext("async function dispatch(body) { "+permissionBranch+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv}};
  return {
    async mutate(body) {
      const response=await sandbox.dispatch.call(instance,{type:"client_record_permission_update",clientId:"CLI-SYNTHETIC",now:Date.now(),...body});
      return response instanceof Response ? await response.json() : response;
    },
    read() { return JSON.parse(values.get("client:CLI-SYNTHETIC")); }
  };
}

test("parallel questionnaire and session permission updates preserve both fields", async () => {
  const harness=makePermissionHarness();
  const [questionnaire,session]=await Promise.all([
    harness.mutate({permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true}),
    harness.mutate({permissionType:"session",targetSession:"sesi14"})
  ]);
  assert.equal(questionnaire.ok,true);
  assert.equal(session.ok,true);
  const record=harness.read();
  assert.equal(record.allowedQuestionnaires.hivResearch,true);
  assert.equal(record.allowedSession,"sesi14");
});

test("permission mutation rejects unsupported fields and unknown clients", async () => {
  const harness=makePermissionHarness();
  const invalid=await harness.mutate({permissionType:"questionnaire",questionnaireKey:"unexpected",enabled:true});
  assert.equal(invalid.ok,false);
  assert.equal(invalid.reason,"invalid_payload");
  const missing=await harness.mutate({clientId:"UNKNOWN",permissionType:"session",targetSession:"sesi1"});
  assert.equal(missing.ok,false);
  assert.equal(missing.reason,"client_not_found");
});

test("permission handlers delegate writes to the client Durable Object", () => {
  const questionnaireHandler=worker.slice(worker.indexOf("async function handleAllowQuestionnaire("),worker.indexOf("\nconst QUESTIONNAIRE_SESSION_KEYS"));
  const sessionHandler=worker.slice(worker.indexOf("async function handleAllowSession("),worker.indexOf("\n\nconst GEMINI_CLIENT_AI_CONSENT_VERSION"));
  assert.match(questionnaireHandler,/callClientAccessLock\(clientId, env, \{/);
  assert.match(sessionHandler,/callClientAccessLock\(clientId, env, \{/);
  assert.doesNotMatch(questionnaireHandler,/ASESMEN_KV\.put\(["']client:/);
  assert.doesNotMatch(sessionHandler,/ASESMEN_KV\.put\(["']client:/);
});


test("parallel clinical photo update and session save preserve both profile fields", async () => {
  const harness = makeDurableObjectHarness();
  const photo = "data:image/png;base64," + "A".repeat(64);
  const [saved, photoResult] = await Promise.all([
    harness.save(18, "session-18-note"),
    harness.updatePhoto(photo)
  ]);
  assert.equal(saved.ok, true);
  assert.equal(photoResult.ok, true);
  assert.equal(harness.readProfile().currentSession, 18);
  assert.ok(harness.readProfile().photoUpdatedAt);
  assert.equal(harness.readPhoto(), photo);
});

test("clinical photo mutation rejects invalid payload without changing stored photo", async () => {
  const harness = makeDurableObjectHarness();
  const result = await harness.updatePhoto("not-an-image");
  assert.equal(result.ok, false);
  assert.equal(result.reason, "invalid_payload");
  assert.equal(harness.readPhoto(), undefined);
});


const journalStart = worker.indexOf('if (body.type === "journal_entry_mutation")', doStart);
const journalEnd = worker.indexOf("const result = await this.ctx.storage.transaction", journalStart);
assert.ok(journalStart > doStart && journalEnd > journalStart, "journal mutation branch must exist");
const journalBranch = worker.slice(journalStart, journalEnd);

function makeJournalHarness() {
  const values = new Map([
    ["client:CLI-SYNTHETIC", JSON.stringify({clientId:"CLI-SYNTHETIC"})],
    ["journal30:CLI-SYNTHETIC", JSON.stringify({client_id:"CLI-SYNTHETIC",privacy_consent:{accepted:true,version:"journal30-privacy-2026-12-v1"},entries:{
      "1":{day_number:1,observation_metrics:{main_event_or_trigger:"old"},practitioner_feedback:{has_feedback:false,client_reply_note:""},private_examiner_observation:{behavioral_note:""}}
    }})]
  ]);
  let queue=Promise.resolve();
  const kv={
    async get(key){await new Promise(resolve=>setTimeout(resolve,2));return values.has(key)?values.get(key):null;},
    async put(key,value){await new Promise(resolve=>setTimeout(resolve,2));values.set(key,value);}
  };
  const ctx={storage:{async get(){return undefined;}},blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
  const sandbox={Date,JSON,Number,Array,String,Math,Response};
  vm.runInNewContext("async function dispatch(body) { "+journalBranch+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv}};
  return {
    async mutate(body){
      const response=await sandbox.dispatch.call(instance,{type:"journal_entry_mutation",clientId:"CLI-SYNTHETIC",day:1,now:Date.now(),...body});
      return response instanceof Response?await response.json():response;
    },
    read(){return JSON.parse(values.get("journal30:CLI-SYNTHETIC"));}
  };
}

test("parallel daily journal mutations on different days preserve both entries",async()=>{
  const h=makeJournalHarness();
  const [one,two]=await Promise.all([
    h.mutate({day:1,mode:"entry",entry:{day_number:1,observation_metrics:{main_event_or_trigger:"day-one"}}}),
    h.mutate({day:2,mode:"entry",entry:{day_number:2,observation_metrics:{main_event_or_trigger:"day-two"}}})
  ]);
  assert.equal(one.ok,true,JSON.stringify(one));assert.equal(two.ok,true,JSON.stringify(two));
  const saved=h.read();
  assert.equal(saved.entries["1"].observation_metrics.main_event_or_trigger,"day-one");
  assert.equal(saved.entries["2"].observation_metrics.main_event_or_trigger,"day-two");
});

test("daily entry update cannot erase a concurrently saved counselor reply or private note",async()=>{
  const h=makeJournalHarness();
  const [entry,feedback]=await Promise.all([
    h.mutate({mode:"entry",entry:{day_number:1,observation_metrics:{main_event_or_trigger:"client update"}}}),
    h.mutate({mode:"feedback",entry:{practitioner_feedback:{has_feedback:true,client_reply_note:"Balasan konselor"},private_examiner_observation:{behavioral_note:"Catatan rahasia"}}})
  ]);
  assert.equal(entry.ok,true,JSON.stringify(entry));assert.equal(feedback.ok,true,JSON.stringify(feedback));
  const saved=h.read().entries["1"];
  assert.equal(saved.observation_metrics.main_event_or_trigger,"client update");
  assert.equal(saved.practitioner_feedback.client_reply_note,"Balasan konselor");
  assert.equal(saved.private_examiner_observation.behavioral_note,"Catatan rahasia");
});

test("journal mutation handler delegates day-entry writes to the per-client Durable Object",()=>{
  const handler=worker.slice(worker.indexOf("async function handleClientJournal30("),worker.indexOf("\n\nconst TELEHEALTH_PREFIX"));
  assert.match(handler,/type:"journal_entry_mutation"/);
  const serializedStart=handler.indexOf("const saved = await callClientAccessLock");
  const serializedEnd=handler.indexOf("if (role ===",serializedStart);
  const serializedWrite=handler.slice(serializedStart,serializedEnd);
  assert.match(serializedWrite,/type:"journal_entry_mutation"/);
  assert.doesNotMatch(serializedWrite,/ASESMEN_KV[.]put[(]key,JSON[.]stringify[(]store[)]/);
});


const journalConsentStart=worker.indexOf('if (body.type === "journal_ai_summary_consent_update")',doStart);
const journalConsentEnd=worker.indexOf("const result = await this.ctx.storage.transaction",journalConsentStart);
assert.ok(journalConsentStart>doStart && journalConsentEnd>journalConsentStart,"journal AI consent mutation branch must exist");
const journalConsentBranch=worker.slice(journalConsentStart,journalConsentEnd);
const journalEntryStart=worker.indexOf('if (body.type === "journal_entry_mutation")',doStart);
const journalEntryEnd=worker.indexOf('if (body.type === "journal_ai_summary_consent_update")',journalEntryStart);
const journalEntryBranch=worker.slice(journalEntryStart,journalEntryEnd);

function makeJournalConsentHarness(privacyAccepted=true) {
  const values=new Map([
    ["client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC",clientName:"Klien Sintetis"})],
    ["journal30:CLI-SYNTHETIC",JSON.stringify({client_id:"CLI-SYNTHETIC",privacy_consent:{accepted:privacyAccepted,version:"journal30-privacy-2026-12-v1"},entries:{
      "1":{day_number:1,observation_metrics:{main_event_or_trigger:"existing"}}
    }})]
  ]);
  let queue=Promise.resolve();
  const kv={
    async get(key){await new Promise(resolve=>setTimeout(resolve,2));return values.has(key)?values.get(key):null;},
    async put(key,value){await new Promise(resolve=>setTimeout(resolve,2));values.set(key,value);}
  };
  const ctx={storage:{async get(){return undefined;}},blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
  const sandbox={Date,JSON,Number,Array,String,Math,Response,normalizeClientIdentityName:v=>String(v||"").normalize("NFKC").trim().toLowerCase().replace(/\\s+/g," ")};
  vm.runInNewContext("async function dispatch(body) { "+journalConsentBranch+journalEntryBranch+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv}};
  return {
    async mutate(body){const response=await sandbox.dispatch.call(instance,body);return response instanceof Response?await response.json():response;},
    read(){return JSON.parse(values.get("journal30:CLI-SYNTHETIC"));}
  };
}

test("journal AI consent update is serialized with journal entries and preserves privacy consent",async()=>{
  const h=makeJournalConsentHarness();
  const [consent,entry]=await Promise.all([
    h.mutate({type:"journal_ai_summary_consent_update",clientId:"CLI-SYNTHETIC",clientName:"Klien Sintetis",accepted:true,version:"journal30-ai-summary-consent-2026-12-v1",acknowledgedAt:new Date().toISOString(),clientNameHash:"synthetic-hash",now:new Date().toISOString()}),
    h.mutate({type:"journal_entry_mutation",clientId:"CLI-SYNTHETIC",day:2,mode:"entry",entry:{day_number:2,observation_metrics:{main_event_or_trigger:"new entry"}},now:Date.now()})
  ]);
  assert.equal(consent.ok,true,JSON.stringify(consent));assert.equal(entry.ok,true,JSON.stringify(entry));
  const saved=h.read();
  assert.equal(saved.ai_summary_consent.accepted,true);
  assert.equal(saved.privacy_consent.accepted,true);
  assert.equal(saved.entries["1"].observation_metrics.main_event_or_trigger,"existing");
  assert.equal(saved.entries["2"].observation_metrics.main_event_or_trigger,"new entry");
});

test("journal AI consent cannot be accepted before the separate journal privacy consent",async()=>{
  const h=makeJournalConsentHarness(false);
  const result=await h.mutate({type:"journal_ai_summary_consent_update",clientId:"CLI-SYNTHETIC",clientName:"Klien Sintetis",accepted:true,version:"journal30-ai-summary-consent-2026-12-v1",acknowledgedAt:new Date().toISOString(),clientNameHash:"synthetic-hash",now:new Date().toISOString()});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"privacy_consent_required");
  assert.equal(h.read().ai_summary_consent,undefined);
});
