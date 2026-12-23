import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";

const worker=fs.readFileSync("worker.js","utf8");
const helperStart=worker.indexOf("async function buildClientRecordMutationPatch(");
const helperEnd=worker.indexOf("\nasync function handlePublicClientRegistration(",helperStart);
assert.ok(helperStart>=0&&helperEnd>helperStart,"client record patch builder must exist");
const helperSource=worker.slice(helperStart,helperEnd);
const handlerStart=worker.indexOf("async function handleSaveClientProgress(");
const handlerEnd=worker.indexOf("\nconst CLINICAL_DOCUMENTATION_FIELDS",handlerStart);
assert.ok(handlerStart>=0&&handlerEnd>handlerStart,"client progress handler must exist");
const handler=worker.slice(handlerStart,handlerEnd);
const doStart=worker.indexOf("export class ClientAccessLock");
const saveStart=worker.indexOf('if (body.type === "client_record_session_progress_save")',doStart);
const saveEnd=worker.indexOf('if (body.type === "client_record_identity_backfill")',saveStart);
const permissionStart=worker.indexOf('if (body.type === "client_record_permission_update")',saveEnd);
const permissionEnd=worker.indexOf('if (body.type === "journal_entry_mutation")',permissionStart);
assert.ok(saveStart>doStart&&saveEnd>saveStart,"serialized session progress operation must exist");
assert.ok(permissionStart>saveEnd&&permissionEnd>permissionStart,"permission mutation operation must exist");
const operations=worker.slice(saveStart,saveEnd)+worker.slice(permissionStart,permissionEnd);

async function sha256Hex(value){return createHash("sha256").update(String(value)).digest("hex");}
function clone(value){return JSON.parse(JSON.stringify(value));}
const sessionKeys=["sesi1","sesi2","sesi3","sesi4","sesi5","sesi6","sesi7","sesi8","sesi9","sesi10","sesi11","sesi12","sesi13","sesi14","sesi15","sesi16","sesi17","sesi18","sesi19","sesi20","sesi21","sesi22","sesi23","sesi24","sesi25"];

function makeHarness(initial=initialRecord(),storageSeed={},failPut=false) {
  const values=new Map([["client:CLI-SYNTHETIC",JSON.stringify(initial)]]);
  const storage=new Map(Object.entries(storageSeed));
  let queue=Promise.resolve();
  const kv={
    async get(key){await new Promise(resolve=>setTimeout(resolve,2));return values.has(key)?values.get(key):null;},
    async put(key,value){await new Promise(resolve=>setTimeout(resolve,2));if(failPut)throw new Error("synthetic KV write failure");values.set(key,value);}
  };
  const ctx={
    blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;},
    storage:{async get(key){return storage.get(key);}}
  };
  const sandbox={
    Date,JSON,String,Array,Object,Number,Math,Response,
    QUESTIONNAIRE_SESSION_KEYS:sessionKeys,
    sha256Hex,
    defaultClientRecord:id=>({clientId:id,clientName:"",allowedSession:"sesi1",allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},completedSessions:[],lockedByName:false,updatedAt:new Date().toISOString()})
  };
  vm.runInNewContext(helperSource+"\nglobalThis.makePatch=buildClientRecordMutationPatch;",sandbox);
  vm.runInNewContext("async function dispatch(body) { "+operations+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv}};
  return {
    async patch(base,next){return await sandbox.makePatch(base,next,["completedSessions","updatedAt"]);},
    async run(body){const response=await sandbox.dispatch.call(instance,body);return response instanceof Response?await response.json():response;},
    read(){return JSON.parse(values.get("client:CLI-SYNTHETIC"));},
    values
  };
}
function initialRecord(){
  return {
    clientId:"CLI-SYNTHETIC",clientName:"Synthetic Client",lockedByName:true,
    allowedSession:"sesi1",allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},
    completedSessions:[],submissions:{},consentsBySession:{},aiConsentsBySession:{},
    timingByInstrument:{},updatedAt:"2026-12-19T00:00:00.000Z"
  };
}
function saveArgs(patches,sessionKey,extra={}){
  return {
    type:"client_record_session_progress_save",clientId:"CLI-SYNTHETIC",sessionKey,patches,
    completed:false,accessRole:"counselor",usesClientSessionWriteLock:false,
    createIfMissing:false,now:Date.now(),...extra
  };
}

test("client progress handler uses a field-level Durable Object mutation, not a stale aggregate KV put",()=>{
  assert.match(handler,/buildClientRecordMutationPatch\(baseRecord,record/);
  assert.match(handler,/type:"client_record_session_progress_save"/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\(["']client:/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\("client:" \+ clientId/);
});

test("parallel progress saves to different sessions preserve both answer snapshots and permissions",async()=>{
  const base=initialRecord();
  const nextOne=clone(base);nextOne.submissions.sesi1={answers:{Q1:1},savedAt:"2026-12-19T01:00:00.000Z",completed:true};
  const nextTwo=clone(base);nextTwo.submissions.sesi2={answers:{Q2:2},savedAt:"2026-12-19T01:01:00.000Z",completed:true};
  const h=makeHarness(base);
  const [patchOne,patchTwo]=await Promise.all([h.patch(base,nextOne),h.patch(base,nextTwo)]);
  const [one,two]=await Promise.all([
    h.run(saveArgs(patchOne,"sesi1",{completed:true})),
    h.run(saveArgs(patchTwo,"sesi2",{completed:true}))
  ]);
  assert.equal(one.ok,true,JSON.stringify(one));
  assert.equal(two.ok,true,JSON.stringify(two));
  const saved=h.read();
  assert.deepEqual(saved.completedSessions.sort(),["sesi1","sesi2"]);
  assert.deepEqual(saved.submissions.sesi1.answers,{Q1:1});
  assert.deepEqual(saved.submissions.sesi2.answers,{Q2:2});
  assert.equal(saved.clientName,"Synthetic Client");
});

test("parallel progress save and questionnaire permission update preserve both changes",async()=>{
  const base=initialRecord();
  const next=clone(base);next.submissions.sesi3={answers:{Q3:3},completed:false};
  const h=makeHarness(base);
  const patches=await h.patch(base,next);
  const [saved,permission]=await Promise.all([
    h.run(saveArgs(patches,"sesi3")),
    h.run({type:"client_record_permission_update",clientId:"CLI-SYNTHETIC",permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true,now:Date.now()})
  ]);
  assert.equal(saved.ok,true,JSON.stringify(saved));
  assert.equal(permission.ok,true,JSON.stringify(permission));
  assert.deepEqual(h.read().submissions.sesi3.answers,{Q3:3});
  assert.equal(h.read().allowedQuestionnaires.hivResearch,true);
});

test("concurrent edits to the same client field conflict instead of overwriting one another",async()=>{
  const base=initialRecord();
  const one=clone(base);one.clientName="Synthetic Name One";
  const two=clone(base);two.clientName="Synthetic Name Two";
  const h=makeHarness(base);
  const [p1,p2]=await Promise.all([h.patch(base,one),h.patch(base,two)]);
  const [a,b]=await Promise.all([h.run(saveArgs(p1,"sesi1")),h.run(saveArgs(p2,"sesi1"))]);
  assert.equal(a.ok,true);
  assert.equal(b.ok,false);
  assert.equal(b.reason,"conflict");
  assert.equal(h.read().clientName,"Synthetic Name One");
});

test("client save commit revalidates current access token, device claim, and session writer lock",async()=>{
  const tokenHash="a".repeat(64),deviceHash="b".repeat(64);
  const seed={
    active:{tokenHash,expiresAt:Date.now()+60000},
    claim:{tokenHash,deviceHash},
    "client-session-write:sesi1":{activeWriters:1,writerFence:1,writerExpiresAt:Date.now()+60000,finalizing:false,completed:false,finalizingUntil:0,finalizationHash:""}
  };
  const h=makeHarness(initialRecord(),seed);
  const base=h.read(),next=clone(base);next.submissions.sesi1={answers:{Q1:1},completed:false};
  const patches=await h.patch(base,next);
  const saved=await h.run(saveArgs(patches,"sesi1",{
    accessRole:"client",usesClientSessionWriteLock:true,sessionWriteFence:1,accessTokenHash:tokenHash,accessDeviceHash:deviceHash
  }));
  assert.equal(saved.ok,true,JSON.stringify(saved));
  assert.deepEqual(h.read().submissions.sesi1.answers,{Q1:1});
});

test("completed client submission requires the matching active finalization hash",async()=>{
  const tokenHash="a".repeat(64),deviceHash="b".repeat(64),finalizationHash="c".repeat(64);
  const base=initialRecord(),next=clone(base);
  next.submissions.sesi1={answers:{Q1:1},completed:true};
  const patches=await makeHarness(base).patch(base,next);
  const storageSeed={
    active:{tokenHash,expiresAt:Date.now()+60000},
    claim:{tokenHash,deviceHash},
    "client-session-write:sesi1":{activeWriters:0,finalizing:true,completed:false,finalizingUntil:Date.now()+10000,finalizationHash}
  };
  const h=makeHarness(base,storageSeed);
  const committed=await h.run(saveArgs(patches,"sesi1",{
    completed:true,accessRole:"client",usesClientSessionWriteLock:true,finalizationHash,
    accessTokenHash:tokenHash,accessDeviceHash:deviceHash
  }));
  assert.equal(committed.ok,true,JSON.stringify(committed));
  assert.deepEqual(h.read().completedSessions,["sesi1"]);
  const stale=makeHarness(base,{...storageSeed,"client-session-write:sesi1":{...storageSeed["client-session-write:sesi1"],finalizationHash:"d".repeat(64)}});
  const rejected=await stale.run(saveArgs(patches,"sesi1",{
    completed:true,accessRole:"client",usesClientSessionWriteLock:true,finalizationHash,
    accessTokenHash:tokenHash,accessDeviceHash:deviceHash
  }));
  assert.equal(rejected.ok,false);
  assert.equal(rejected.reason,"session_finalization_lost");
});

test("revoked access or missing session writer lock prevents a client progress commit",async()=>{
  const tokenHash="a".repeat(64),deviceHash="b".repeat(64);
  const base=initialRecord(),next=clone(base);next.submissions.sesi1={answers:{Q1:1}};
  const patches=await makeHarness(base).patch(base,next);
  const revoked=makeHarness(base,{"client-session-write:sesi1":{activeWriters:1,writerFence:1,writerExpiresAt:Date.now()+60000,finalizing:false,completed:false,finalizingUntil:0,finalizationHash:""}});
  const revokedResult=await revoked.run(saveArgs(patches,"sesi1",{accessRole:"client",usesClientSessionWriteLock:true,sessionWriteFence:1,accessTokenHash:tokenHash,accessDeviceHash:deviceHash}));
  assert.equal(revokedResult.ok,false);assert.equal(revokedResult.reason,"access_revoked");
  assert.equal(revoked.read().submissions.sesi1,undefined);
  const noLock=makeHarness(base,{active:{tokenHash,expiresAt:Date.now()+60000},claim:{tokenHash,deviceHash}});
  const noLockResult=await noLock.run(saveArgs(patches,"sesi1",{accessRole:"client",usesClientSessionWriteLock:true,sessionWriteFence:1,accessTokenHash:tokenHash,accessDeviceHash:deviceHash}));
  assert.equal(noLockResult.ok,false);assert.equal(noLockResult.reason,"session_locked");
  assert.equal(noLock.read().submissions.sesi1,undefined);
});
test("an expired or superseded draft writer fence cannot commit even with a valid client token",async()=>{
  const tokenHash="a".repeat(64),deviceHash="b".repeat(64);
  const base=initialRecord(),next=clone(base);next.submissions.sesi1={answers:{Q1:9}};
  const patches=await makeHarness(base).patch(base,next);
  const now=Date.now();
  for (const writerState of [
    {activeWriters:1,writerFence:2,writerExpiresAt:now+60000,finalizing:false,completed:false,finalizingUntil:0,finalizationHash:""},
    {activeWriters:1,writerFence:1,writerExpiresAt:now-1,finalizing:false,completed:false,finalizingUntil:0,finalizationHash:""}
  ]) {
    const h=makeHarness(base,{
      active:{tokenHash,expiresAt:now+60000},claim:{tokenHash,deviceHash},
      "client-session-write:sesi1":writerState
    });
    const result=await h.run(saveArgs(patches,"sesi1",{
      now,accessRole:"client",usesClientSessionWriteLock:true,sessionWriteFence:1,
      accessTokenHash:tokenHash,accessDeviceHash:deviceHash
    }));
    assert.equal(result.ok,false);
    assert.equal(result.reason,"session_locked");
    assert.equal(h.read().submissions.sesi1,undefined);
  }
});

test("client progress mutation rechecks special-module permission after initial request authorization",async()=>{
  const base=initialRecord();
  const next=clone(base);next.lgbtqAffirmative={clientConsent:{accepted:true},responses:{Q1:1}};
  const tokenHash="a".repeat(64),deviceHash="b".repeat(64);
  const h=makeHarness(base,{active:{tokenHash,expiresAt:Date.now()+60000},claim:{tokenHash,deviceHash}});
  const patches=await h.patch(base,next);
  const denied=await h.run(saveArgs(patches,"affirmative",{
    accessRole:"client",usesClientSessionWriteLock:false,
    accessTokenHash:tokenHash,accessDeviceHash:deviceHash
  }));
  assert.equal(denied.ok,false);
  assert.equal(denied.reason,"permission_revoked");
  assert.equal(h.read().lgbtqAffirmative,undefined);
});

test("malformed patches and KV failures fail closed without claiming a successful save",async()=>{
  const h=makeHarness();
  const malformed=await h.run(saveArgs([{path:["__proto__","polluted"],expectedExists:false,expectedHash:"",remove:false,value:true}],"sesi1"));
  assert.equal(malformed.ok,false);
  assert.equal(malformed.reason,"invalid_payload");
  const base=initialRecord(),next=clone(base);next.submissions.sesi1={answers:{Q1:1}};
  const failing=makeHarness(base,{},true);
  const patches=await failing.patch(base,next);
  const failed=await failing.run(saveArgs(patches,"sesi1"));
  assert.equal(failed.ok,false);
  assert.equal(failed.reason,"storage_unavailable");
  assert.equal(failing.read().submissions.sesi1,undefined);
});
