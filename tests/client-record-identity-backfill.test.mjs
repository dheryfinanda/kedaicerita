import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
const handlerStart = worker.indexOf("async function handleGetClientSession(");
const handlerEnd = worker.indexOf("\nfunction validateSessionSubmission(", handlerStart);
assert.ok(handlerStart >= 0 && handlerEnd > handlerStart, "client session read handler must exist");
const handler = worker.slice(handlerStart, handlerEnd);
const doStart = worker.indexOf("export class ClientAccessLock");
const operationStart = worker.indexOf('if (body.type === "client_record_identity_backfill")', doStart);
const operationEnd = worker.indexOf('if (body.type === "client_record_submission_backfill")', operationStart);
const submissionStart = worker.indexOf('if (body.type === "client_record_submission_backfill")', doStart);
const submissionEnd = worker.indexOf('if (body.type === "client_record_share_update")', submissionStart);
const permissionStart = worker.indexOf('if (body.type === "client_record_permission_update")', doStart);
const permissionEnd = worker.indexOf('if (body.type === "journal_entry_mutation")', permissionStart);
assert.ok(operationStart > doStart && operationEnd > operationStart, "identity backfill DO operation must exist");
assert.ok(submissionStart > doStart && submissionEnd > submissionStart, "submission backfill DO operation must exist");
assert.ok(permissionStart > doStart && permissionEnd > permissionStart, "permission update DO operation must exist");
const operations = worker.slice(operationStart, operationEnd) + worker.slice(submissionStart, submissionEnd) + worker.slice(permissionStart, permissionEnd);

function makeHarness() {
  const values = new Map([["client:CLI-SYNTHETIC", JSON.stringify({
    clientId:"CLI-SYNTHETIC", clientName:"Synthetic Client", allowedQuestionnaires:{hivResearch:false}
  })]]);
  let queue = Promise.resolve();
  const kv = {
    async get(key) { await new Promise(resolve => setTimeout(resolve, 2)); return values.has(key) ? values.get(key) : null; },
    async put(key, value) { await new Promise(resolve => setTimeout(resolve, 2)); values.set(key, value); }
  };
  const ctx = { storage:{async get(){return undefined;}}, blockConcurrencyWhile(fn) { const next=queue.then(fn); queue=next.catch(()=>{}); return next; } };
  const sandbox = {Date,JSON,Number,Array,String,Math,Response,sanitizeClientIdentitySnapshot:identity=>({ok:true,identity}),
    validateSessionSubmission:(sessionKey,submission,requireComplete)=>({ok:requireComplete===true && ["sesi1","sesi2","sesi3","sesi4"].includes(sessionKey) && Boolean(submission.answers) && submission.answers.incomplete!==true}),
    defaultClientRecord:clientId=>({clientId,clientName:"",allowedSession:"sesi1",allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},completedSessions:[],lockedByName:false,updatedAt:new Date().toISOString()})};
  vm.runInNewContext("async function dispatch(body) { "+operations+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance = {ctx,env:{ASESMEN_KV:kv}};
  return {
    async identity(identity, clientId="CLI-SYNTHETIC") {
      const response=await sandbox.dispatch.call(instance,{type:"client_record_identity_backfill",clientId,identity,now:Date.now()});
      return response instanceof Response?await response.json():response;
    },
    async backfill(sessionKey, answers, savedAt, options={}) {
      const clientId=options.clientId||"CLI-SYNTHETIC";
      const response=await sandbox.dispatch.call(instance,{type:"client_record_submission_backfill",clientId,sessionKey,
        submission:{meta:{clientName:"Synthetic Client"},answers},savedAt,allowIncomplete:options.allowIncomplete===true,
        createIfMissing:options.createIfMissing===true,now:Date.now()});
      return response instanceof Response?await response.json():response;
    },
    async permission() {
      const response=await sandbox.dispatch.call(instance,{type:"client_record_permission_update",clientId:"CLI-SYNTHETIC",permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true,now:Date.now()});
      return response instanceof Response?await response.json():response;
    },
    read(clientId="CLI-SYNTHETIC"){return JSON.parse(values.get("client:"+clientId));}
  };
}

test("legacy submission migration delegates writes to the per-client Durable Object",()=>{
  const start=worker.indexOf("// Backfill submissions written by earlier app versions under timestamped keys.");
  const end=worker.indexOf("\nfunction validateSessionSubmission(",start);
  assert.ok(start>=0 && end>start,"legacy submission migration section must exist");
  const section=worker.slice(start,end);
  assert.match(section,/client_record_submission_backfill/);
  assert.doesNotMatch(section,/ASESMEN_KV\.put\(["\x27]client:/);
});

test("dashboard legacy submission migration delegates aggregate writes to the per-client Durable Object",()=>{
  const start=worker.indexOf("async function handleListSubmittedClients(");
  const end=worker.indexOf("\nasync function ",start+20);
  assert.ok(start>=0 && end>start,"submitted-client list handler must exist");
  const section=worker.slice(start,end);
  assert.match(section,/client_record_submission_backfill/);
  assert.match(section,/allowIncomplete:true/);
  assert.match(section,/createIfMissing:true/);
  assert.doesNotMatch(section,/ASESMEN_KV\.put\(clientKey/);
});

test("identity backfill is delegated to the per-client Durable Object, not written from a stale handler snapshot",()=>{
  const section=handler.slice(handler.indexOf("if (!record.clientIdentity"),handler.indexOf('if (accessRole !== "counselor")'));
  assert.match(section,/type:"client_record_identity_backfill"/);
  assert.doesNotMatch(section,/ASESMEN_KV\.put\(["\x27]client:/);
});

test("concurrent identity backfill and permission mutation preserve both fields",async()=>{
  const h=makeHarness();
  const [identity,permission]=await Promise.all([
    h.identity({fullName:"Synthetic Client",initials:"SC"}),
    h.permission()
  ]);
  assert.equal(identity.ok,true);
  assert.equal(permission.ok,true);
  const record=h.read();
  assert.equal(record.clientIdentity.fullName,"Synthetic Client");
  assert.equal(record.allowedQuestionnaires.hivResearch,true);
});

test("legacy submission backfill is serialized and merges separate sessions without dropping permission or identity",async()=>{
  const h=makeHarness();
  const [one,two,identity,permission]=await Promise.all([
    h.backfill("sesi1",{instrumentA:[1,2,3]},"2026-12-01T00:00:00.000Z"),
    h.backfill("sesi2",{instrumentB:[2,3,4]},"2026-12-02T00:00:00.000Z"),
    h.identity({fullName:"Synthetic Client",initials:"SC"}),
    h.permission()
  ]);
  assert.equal(one.ok,true); assert.equal(two.ok,true);
  assert.equal(identity.ok,true); assert.equal(permission.ok,true);
  const record=h.read();
  assert.deepEqual(Object.keys(record.submissions).sort(),["sesi1","sesi2"]);
  assert.deepEqual(record.completedSessions.sort(),["sesi1","sesi2"]);
  assert.equal(record.clientIdentity.fullName,"Synthetic Client");
  assert.equal(record.allowedQuestionnaires.hivResearch,true);
});

test("dashboard migration preserves incomplete legacy responses as drafts without marking sessions complete",async()=>{
  const h=makeHarness();
  const saved=await h.backfill("sesi2",{draftAnswer:"partially answered",incomplete:true},"2026-12-03T00:00:00.000Z",{allowIncomplete:true,createIfMissing:true,clientId:"CLI-LEGACY-ONLY"});
  assert.equal(saved.ok,true);
  assert.equal(saved.migrated,true);
  assert.equal(saved.completed,false);
  const record=h.read("CLI-LEGACY-ONLY");
  assert.equal(record.submissions.sesi2.completed,false);
  assert.deepEqual(record.completedSessions,[]);
  assert.equal(record.clientName,"Synthetic Client");
});

test("incomplete legacy response cannot overwrite an existing session submission",async()=>{
  const h=makeHarness();
  await h.backfill("sesi2",{instrumentB:[1]},"2026-12-10T00:00:00.000Z");
  const stale=await h.backfill("sesi2",{draftAnswer:"old",incomplete:true},"2026-12-11T00:00:00.000Z",{allowIncomplete:true});
  assert.equal(stale.ok,true);
  assert.equal(stale.migrated,false);
  assert.deepEqual(h.read().submissions.sesi2.answers.instrumentB,[1]);
});

test("legacy backfill does not replace a newer stored session submission",async()=>{
  const h=makeHarness();
  await h.backfill("sesi1",{instrumentA:[1]},"2026-12-10T00:00:00.000Z");
  const older=await h.backfill("sesi1",{instrumentA:[0]},"2026-12-01T00:00:00.000Z");
  assert.equal(older.ok,true);
  assert.equal(older.migrated,false);
  assert.deepEqual(h.read().submissions.sesi1.answers.instrumentA,[1]);
});

test("identity backfill never overwrites an identity already stored by a concurrent writer",async()=>{
  const h=makeHarness();
  assert.equal((await h.identity({fullName:"First Identity",initials:"FI"})).ok,true);
  const repeated=await h.identity({fullName:"Stale Identity",initials:"SI"});
  assert.equal(repeated.ok,true);
  assert.equal(repeated.record.clientIdentity.fullName,"First Identity");
});

test("identity backfill fails closed for malformed payloads and missing client records",async()=>{
  const h=makeHarness();
  const missing=await h.identity({fullName:"Synthetic"},"CLI-MISSING");
  assert.equal(missing.ok,false);
  assert.equal(missing.reason,"client_not_found");
  const malformed=await h.identity(null);
  assert.equal(malformed.ok,false);
  assert.equal(malformed.reason,"invalid_payload");
});
