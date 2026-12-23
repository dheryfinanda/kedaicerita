import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const worker=fs.readFileSync("worker.js","utf8");
const aiStart=worker.indexOf("async function handleAiClinicalAssistant"),aiEnd=worker.indexOf("\nasync function ",aiStart+30);
const ai=worker.slice(aiStart,aiEnd);
test("all clinical draft persistence branches use the deletion fence",()=>{
 assert.equal((ai.match(/persistClientRecordsGuarded\(clientId,env/g)||[]).length,5);
 assert.doesNotMatch(ai,/ASESMEN_KV\.put\(storageKey/);
});
const reportStart=worker.indexOf("async function handleUpdateClinicalReportStatus"),reportEnd=worker.indexOf("\nasync function ",reportStart+30),report=worker.slice(reportStart,reportEnd);
test("clinical report status and content mirrors use the client deletion fence",()=>{
 assert.equal((report.match(/persistClientRecordsGuarded\(clientId,env/g)||[]).length,4);
 assert.doesNotMatch(report,/ASESMEN_KV\.put\(/);
});
const bgStart=worker.indexOf("async function generateAutomaticDeterministicClinicalDraft"),bgEnd=worker.indexOf("\nasync function ",bgStart+30),bg=worker.slice(bgStart,bgEnd);
test("background deterministic draft generation also uses the deletion fence",()=>{assert.ok(bg.includes("persistClientRecordsGuarded(clientId,env"));assert.doesNotMatch(bg,/ASESMEN_KV\.put\(draftKey/);});
const opStart=worker.indexOf('if (body.type === "client_record_guarded_put")'),opEnd=worker.indexOf('if (body.type === "client_record_delete_claim")',opStart);
assert.ok(opStart>=0&&opEnd>opStart);
const operation=worker.slice(opStart,opEnd);
function harness(deleted=false){
 const values=new Map([["client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC"})]]),writes=[];
 const kv={async get(k){return values.has(k)?values.get(k):null;},async put(k,v,o){writes.push({k,v,o});values.set(k,v);}};
 const ctx={storage:{async get(k){return deleted&&k==="client:deleted"?{deletedAt:1}:undefined;}},async blockConcurrencyWhile(fn){return fn();}};
 const box={Date,JSON,String,Number,Boolean,Array,Object,Response};
 vm.runInNewContext("async function run(body){"+operation+"return {ok:false,reason:'unhandled'};}globalThis.run=run;",box);
 return {writes,async run(body){const r=await box.run.call({ctx,env:{ASESMEN_KV:kv}},body);return r instanceof Response?r.json():r;}};
}
test("guarded client-draft write accepts the AI draft key namespace",async()=>{
 const h=harness(),r=await h.run({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[{key:"ai-clinical-draft:CLI-SYNTHETIC:sesi1",value:"draft"}]});
 assert.equal(r.ok,true);assert.equal(h.writes.length,1);
});
test("guarded client-draft write refuses after deletion tombstone",async()=>{
 const h=harness(true),r=await h.run({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[{key:"ai-clinical-draft:CLI-SYNTHETIC:sesi1",value:"draft"}]});
 assert.equal(r.ok,false);assert.equal(r.reason,"client_deleted");assert.equal(h.writes.length,0);
});
