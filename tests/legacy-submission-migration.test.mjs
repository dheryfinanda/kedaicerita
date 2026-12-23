import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js","utf8");
const start = worker.indexOf("async function handleListSubmittedClients(");
const end = worker.indexOf("\nasync function handleDeleteClient(",start);
assert.ok(start >= 0 && end > start,"client listing handler must exist");
const handlerSource = worker.slice(start,end);

function buildHarness({failClientWrite=false,failLegacyRead=false}={}) {
  const clientId = "CLI-MIGRATION-TEST";
  const legacyKey = "submission:" + clientId + ":sesi1";
  const migrationKey = "system:migration:legacy-submissions-v1";
  const values = new Map([[legacyKey,JSON.stringify({
    sessionKey:"sesi1",
    savedAt:"2026-12-01T00:00:00.000Z",
    submission:{meta:{clientName:"Synthetic Client"},answers:{Q1:1}}
  })]]);
  let clientWriteFailed = false;
  const sandbox = {
    Date,JSON,String,Array,Object,Set,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>typeof value==="string" && /^[A-Z0-9-]+$/.test(value),
    defaultClientRecord:id=>({clientId:id,submissions:{},completedSessions:[]}),
    validateSessionSubmission:()=>({ok:false}),
    callClientAccessLock:async(clientId,env,operation)=>{
      if(operation.type!=="client_record_submission_backfill" || operation.allowIncomplete!==true) return {ok:false,reason:"invalid_operation"};
      const key="client:"+clientId;
      const raw=await env.ASESMEN_KV.get(key);
      const record=raw?JSON.parse(raw):sandbox.defaultClientRecord(clientId);
      const current=record.submissions && record.submissions[operation.sessionKey];
      if(current) return {ok:true,migrated:false,record};
      record.submissions=record.submissions && typeof record.submissions==="object" ? record.submissions : {};
      const validation=sandbox.validateSessionSubmission(operation.sessionKey,operation.submission,true);
      const completed=Boolean(validation && validation.ok);
      if(!completed && !operation.allowIncomplete) return {ok:false,reason:"invalid_submission"};
      record.submissions[operation.sessionKey]={
        meta:operation.submission.meta || {},
        answers:operation.submission.answers,
        bullyingContextAnswers:Array.isArray(operation.submission.bullyingContextAnswers)?operation.submission.bullyingContextAnswers:[],
        savedAt:operation.savedAt,completed
      };
      if(!Array.isArray(record.completedSessions)) record.completedSessions=[];
      if(completed && !record.completedSessions.includes(operation.sessionKey)) record.completedSessions.push(operation.sessionKey);
      if(!completed) record.completedSessions=record.completedSessions.filter(key=>key!==operation.sessionKey);
      const name=String(operation.submission.meta && operation.submission.meta.clientName || operation.submission.clientName || "").trim();
      if(!record.clientName && name) record.clientName=name.slice(0,160);
      record.updatedAt=new Date(operation.now || Date.now()).toISOString();
      await env.ASESMEN_KV.put(key,JSON.stringify(record));
      return {ok:true,migrated:true,completed,record};
    },
    jsonResponse:(body,status=200)=>({body,status})
  };
  vm.runInNewContext(handlerSource + "\nglobalThis.invoke = handleListSubmittedClients;",sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>{
      if(failLegacyRead && key===legacyKey) throw new Error("synthetic KV read failure");
      return values.has(key)?values.get(key):null;
    },
    put:async(key,value)=>{
      if(failClientWrite && key==="client:"+clientId && !clientWriteFailed) {
        clientWriteFailed = true;
        throw new Error("synthetic KV write failure");
      }
      values.set(key,value);
    },
    list:async({prefix})=>({
      keys:[...values.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),
      list_complete:true
    })
  }};
  return {clientId,legacyKey,migrationKey,values,env,invoke:sandbox.invoke};
}

test("legacy migration does not write completion marker after KV client-record write failure",async()=>{
  const h=buildHarness({failClientWrite:true});
  const failed=await h.invoke({},h.env);
  assert.equal(failed.status,503);
  assert.equal(h.values.has(h.migrationKey),false,"failed migration must remain retryable");
  const retried=await h.invoke({},h.env);
  assert.equal(retried.status,200);
  assert.equal(h.values.has(h.migrationKey),true,"completion marker is written only after successful retry");
  const client=JSON.parse(h.values.get("client:"+h.clientId));
  assert.equal(client.submissions.sesi1.completed,false,"incomplete legacy draft remains explicitly incomplete");
});

test("legacy migration does not write completion marker after KV source-read failure",async()=>{
  const h=buildHarness({failLegacyRead:true});
  const failed=await h.invoke({},h.env);
  assert.equal(failed.status,503);
  assert.equal(h.values.has(h.migrationKey),false);
});

test("malformed legacy JSON is skipped without marking a partial migration as a storage failure",async()=>{
  const h=buildHarness();
  h.values.set(h.legacyKey,"{invalid-json");
  const result=await h.invoke({},h.env);
  assert.equal(result.status,200);
  assert.equal(h.values.has(h.migrationKey),true);
  assert.equal(h.values.has("client:"+h.clientId),false);
});
