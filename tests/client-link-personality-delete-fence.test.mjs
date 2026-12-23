import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const worker=fs.readFileSync("worker.js","utf8");
function extract(startText,endText){const a=worker.indexOf(startText),b=worker.indexOf(endText,a);assert.ok(a>=0&&b>a);return worker.slice(a,b);}
const linkOp=extract('if (body.type === "client_questionnaire_link_create")','if (body.type === "client_record_guarded_put")');
const guardedOp=extract('if (body.type === "client_record_guarded_put")','if (body.type === "client_record_delete_claim")');
function harness({deleted=false}={}){
 const values=new Map([["client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC"})]]),writes=[];
 const kv={async get(k){return values.has(k)?values.get(k):null;},async put(k,v,o){writes.push({key:k,value:v,options:o});values.set(k,v);}};
 const ctx={storage:{async get(k){return deleted&&k==="client:deleted"?{deletedAt:1}:undefined;}},async blockConcurrencyWhile(fn){return fn();}};
 const box={Date,JSON,String,Number,Boolean,Array,Object,RegExp,Response,Math};
 vm.runInNewContext("async function link(body){"+linkOp+"return {ok:false,reason:'unhandled'};}async function guarded(body){"+guardedOp+"return {ok:false,reason:'unhandled'};}globalThis.link=link;globalThis.guarded=guarded;",box);
 return {values,writes,async link(body){const r=await box.link.call({ctx,env:{ASESMEN_KV:kv}},body);return r instanceof Response?r.json():r;},async guarded(body){const r=await box.guarded.call({ctx,env:{ASESMEN_KV:kv}},body);return r instanceof Response?r.json():r;}};
}
const linkRecord={clientId:"CLI-SYNTHETIC",type:"sesi1",module:"session",sessionKey:"sesi1",createdAt:new Date(1000).toISOString(),expiresAt:604801000};
test("questionnaire link creation is serialized and stored only for an existing client",async()=>{
 const h=harness(),r=await h.link({type:"client_questionnaire_link_create",clientId:"CLI-SYNTHETIC",codeHash:"a".repeat(64),linkRecord,now:1000});
 assert.equal(r.ok,true);assert.equal(h.values.has("questionnaire-link:"+"a".repeat(64)),true);
});
test("questionnaire link creation is refused after client deletion",async()=>{
 const h=harness({deleted:true}),r=await h.link({type:"client_questionnaire_link_create",clientId:"CLI-SYNTHETIC",codeHash:"b".repeat(64),linkRecord:{...linkRecord},now:1000});
 assert.equal(r.reason,"client_deleted");assert.equal(h.writes.length,0);
});
test("questionnaire link creation refuses a missing client registry",async()=>{
 const h=harness();h.values.delete("client:CLI-SYNTHETIC");
 const r=await h.link({type:"client_questionnaire_link_create",clientId:"CLI-SYNTHETIC",codeHash:"c".repeat(64),linkRecord,now:1000});
 assert.equal(r.reason,"client_not_found");assert.equal(h.writes.length,0);
});
test("personality submission key uses compare-if-absent under the deletion fence",async()=>{
 const h=harness(),key="personality-submission:CLI-SYNTHETIC:mbti40:"+"d".repeat(64);
 const first=await h.guarded({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[{key,value:"first",ifAbsent:true,expirationTtl:60}]});
 const second=await h.guarded({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[{key,value:"second",ifAbsent:true,expirationTtl:60}]});
 assert.equal(first.ok,true);assert.equal(second.reason,"already_exists");assert.equal(h.values.get(key),"first");
});
test("personality submission is refused after tombstone",async()=>{
 const h=harness({deleted:true}),key="personality-submission:CLI-SYNTHETIC:mbti40:"+"e".repeat(64);
 const r=await h.guarded({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[{key,value:"record",ifAbsent:true}]});
 assert.equal(r.reason,"client_deleted");assert.equal(h.writes.length,0);
});
test("questionnaire and personality handlers no longer write client data directly",()=>{
 const link=extract("async function handleCreateQuestionnaireLink","async function handleResolveQuestionnaireLink");
 const exploratory=extract("async function handleSaveExploratoryPersonalitySubmission","async function handleCreateQuestionnaireLink");
 const mbti=extract("async function handleSavePersonalitySubmission","async function handleGetPersonalitySubmissions");
 const summary=worker.slice(worker.indexOf("async function handleSaveClientPsychologicalSummary"));
 assert.ok(link.includes("client_questionnaire_link_create"));assert.doesNotMatch(link,/ASESMEN_KV\.put\(/);
 assert.ok(exploratory.includes("persistClientRecordsGuarded"));assert.doesNotMatch(exploratory,/ASESMEN_KV\.put\(key/);
 assert.ok(mbti.includes("persistClientRecordsGuarded"));assert.doesNotMatch(mbti,/ASESMEN_KV\.put\(key/);
 assert.ok(summary.includes("persistClientRecordsGuarded"));assert.doesNotMatch(summary,/ASESMEN_KV\.put\("client-psychological-summary/);
});
