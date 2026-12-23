import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source=fs.readFileSync("worker.js","utf8");
const saveStart=source.indexOf('if (body.type === "client_record_hiv_assessment_record_save")');
const saveEnd=source.indexOf('if (body.type === "client_record_hiv_assessment_link_add")',saveStart);
const deleteStart=source.indexOf('if (body.type === "client_record_delete_claim")');
const deleteEnd=source.indexOf('if (body.type === "journal_entry_mutation")',deleteStart);
assert.ok(saveStart>=0&&saveEnd>saveStart&&deleteStart>=0&&deleteEnd>deleteStart);
const saveOperation=source.slice(saveStart,saveEnd);
const deleteOperation=source.slice(deleteStart,deleteEnd);

function makeHarness({deleted=false,seedRecord=true}={}) {
 const data=new Map();
 const values=new Map(deleted?[["client:deleted",{clientId:"CLI-SYNTHETIC",deletedAt:1,version:1}]]:[]);
 let queue=Promise.resolve();
 const ctx={
  storage:{
   async get(key){return values.get(key);},
   async transaction(fn){return fn({
    get:async key=>values.get(key),
    put:async(key,value)=>values.set(key,value),
    delete:async key=>values.delete(key)
   });}
  },
  blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
 };
 const record={schemaVersion:"1.0.0",clientId:"CLI-SYNTHETIC",instrument:"K2",assessmentId:"ASSESSMENT-12345678",status:"draft",updatedAt:"2026-12-20T00:00:00.000Z"};
 data.set("client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC"}));
 if(seedRecord)data.set("hiv-psychosocial:CLI-SYNTHETIC:K2:ASSESSMENT-12345678",JSON.stringify(record));
 const env={ASESMEN_KV:{
  async get(key){return data.has(key)?data.get(key):null;},
  async put(key,value){data.set(key,value);}
 }};
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,QUESTIONNAIRE_SESSION_KEYS:[]};
 vm.runInNewContext("async function dispatch(body){"+saveOperation+deleteOperation+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 const instance={ctx,env};
 return {data,values,instance,async dispatch(body){const result=await sandbox.dispatch.call(instance,body);return result instanceof Response?await result.json():result;},record};
}
const base={clientId:"CLI-SYNTHETIC",assessmentId:"ASSESSMENT-12345678",instrument:"K2",key:"hiv-psychosocial:CLI-SYNTHETIC:K2:ASSESSMENT-12345678",record:{schemaVersion:"1.0.0",clientId:"CLI-SYNTHETIC",instrument:"K2",assessmentId:"ASSESSMENT-12345678",status:"draft",updatedAt:"2026-12-20T00:00:01.000Z"},expectedUpdatedAt:"2026-12-20T00:00:00.000Z"};

test("HIV assessment record writes are rejected after the client deletion tombstone",async()=>{
 const h=makeHarness({deleted:true});
 const result=await h.dispatch({type:"client_record_hiv_assessment_record_save",...base});
 assert.equal(result.ok,false);
 assert.equal(result.reason,"client_deleted");
 assert.equal(h.data.get(base.key),JSON.stringify(h.record));
});

test("HIV assessment writes serialize with deletion claim; no write can pass after the claim",async()=>{
 const h=makeHarness();
 const claimed=await h.dispatch({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:Date.parse("2026-12-20T00:01:00Z")});
 assert.equal(claimed.ok,true);
 const rejected=await h.dispatch({type:"client_record_hiv_assessment_record_save",...base});
 assert.equal(rejected.ok,false);
 assert.equal(rejected.reason,"client_deleted");
 assert.equal(h.data.get(base.key),JSON.stringify(h.record));
});

test("HIV assessment record writes reject stale snapshots instead of overwriting concurrent updates",async()=>{
 const h=makeHarness();
 const current=JSON.parse(h.data.get(base.key));
 current.updatedAt="2026-12-20T00:00:02.000Z";
 h.data.set(base.key,JSON.stringify(current));
 const result=await h.dispatch({type:"client_record_hiv_assessment_record_save",...base});
 assert.equal(result.ok,false);
 assert.equal(result.reason,"record_conflict");
 assert.equal(JSON.parse(h.data.get(base.key)).updatedAt,current.updatedAt);
});

test("HIV assessment write requires a surviving client record and matching scoped key",async()=>{
 const h=makeHarness({seedRecord:false});
 h.data.delete("client:CLI-SYNTHETIC");
 const missing=await h.dispatch({type:"client_record_hiv_assessment_record_save",...base});
 assert.equal(missing.reason,"client_not_found");
 const wrongKey=await h.dispatch({type:"client_record_hiv_assessment_record_save",...base,key:"hiv-psychosocial:CLI-OTHER:K2:ASSESSMENT-12345678"});
 assert.equal(wrongKey.reason,"invalid_payload");
});

const moduleSource=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
test("HIV client draft, submission, safety-alert state and examiner review delegate record writes to the per-client lock",()=>{
 const saveStart=moduleSource.indexOf("async function save(");
 const resultsStart=moduleSource.indexOf("async function results(",saveStart);
 const reviewStart=moduleSource.indexOf("async function review(",resultsStart);
 const deleteStart=moduleSource.indexOf("async function deleteClientRecords(",reviewStart);
 assert.ok(saveStart>=0&&resultsStart>saveStart&&reviewStart>resultsStart&&deleteStart>reviewStart);
 const saveHandler=moduleSource.slice(saveStart,resultsStart);
 const reviewHandler=moduleSource.slice(reviewStart,deleteStart);
 assert.match(saveHandler,/type:"client_record_hiv_assessment_record_save"/);
 assert.match(reviewHandler,/type:"client_record_hiv_assessment_record_save"/);
 assert.doesNotMatch(saveHandler,/ASESMEN_KV\.put\(key/);
 assert.doesNotMatch(reviewHandler,/ASESMEN_KV\.put\(key/);
});
