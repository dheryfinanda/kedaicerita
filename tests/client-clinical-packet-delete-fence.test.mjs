import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const opStart=worker.indexOf('if (body.type === "client_record_clinical_packet_save")',classStart);
const opEnd=worker.indexOf('if (body.type === "client_record_share_update")',opStart);
assert.ok(classStart>=0&&opStart>classStart&&opEnd>opStart);
const operation=worker.slice(opStart,opEnd);

function harness(initial={},failPut=false){
 const values=new Map(Object.entries(initial));
 const kv={
  async get(key){return values.has(key)?values.get(key):null;},
  async put(key,value){if(failPut)throw new Error("synthetic KV failure");values.set(key,value);}
 };
 const ctx={storage:{async get(key){return values.get(key);}},async blockConcurrencyWhile(fn){return fn();}};
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response};
 vm.runInNewContext("async function dispatch(body){"+operation+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 return {
  async save(body){const out=await sandbox.dispatch.call({ctx,env:{ASESMEN_KV:kv}},body);return out instanceof Response?await out.json():out;},
  read(key){const v=values.get(key);return typeof v==="string"?JSON.parse(v):v;}
 };
}
const base={type:"client_record_clinical_packet_save",clientId:"CLI-SYNTHETIC",now:1000,updatedBy:"konselor-sintetis"};

test("clinical packet save is fenced after durable client deletion",async()=>{
 const h=harness({"client:deleted":{clientId:"CLI-SYNTHETIC",deletedAt:900}});
 const result=await h.save({...base,mode:"replace",packet:{clinicalReview:{},soapNote:{}}});
 assert.equal(result.ok,false);
 assert.equal(result.reason,"client_deleted");
 assert.equal(h.read("clinical-packet:CLI-SYNTHETIC"),undefined);
});

test("SOAP save merges the latest clinical review under the client lock",async()=>{
 const existing={clinicalReview:{safetyPlan:"rencana sintetis"},soapNote:{subjective:"lama"}};
 const h=harness({"clinical-packet:CLI-SYNTHETIC":JSON.stringify(existing)});
 const result=await h.save({...base,mode:"soap",packet:{soapNote:{subjective:"baru",objective:"o",assessment:"a",plan:"p"}}});
 assert.equal(result.ok,true);
 assert.equal(result.packet.clinicalReview.safetyPlan,"rencana sintetis");
 assert.equal(result.packet.soapNote.subjective,"baru");
 assert.equal(result.packet.updatedBy,"konselor-sintetis");
});

test("full clinical packet replacement writes through the serialized operation",async()=>{
 const h=harness();
 const result=await h.save({...base,mode:"replace",packet:{clinicalReview:{safetyPlan:"aman"},soapNote:{subjective:"s",objective:"o",assessment:"a",plan:"p"}}});
 assert.equal(result.ok,true);
 assert.equal(h.read("clinical-packet:CLI-SYNTHETIC").clinicalReview.safetyPlan,"aman");
});

test("KV failure does not report a clinical packet save as successful",async()=>{
 const h=harness({},true);
 const result=await h.save({...base,mode:"replace",packet:{clinicalReview:{},soapNote:{}}});
 assert.equal(result.ok,false);
 assert.equal(result.reason,"storage_unavailable");
});

test("clinical packet and SOAP request handlers no longer write the packet directly",()=>{
 const start=worker.indexOf("async function handleClientRetention");
 const end=worker.indexOf("\nasync function handleGetClientSession",start);
 const handler=worker.slice(start,end);
 assert.equal((handler.match(/type:"client_record_clinical_packet_save"/g)||[]).length,2);
 assert.doesNotMatch(handler,/await env\.ASESMEN_KV\.put\(packetKey/);
 assert.doesNotMatch(handler,/await env\.ASESMEN_KV\.put\("clinical-packet:"\+clientId/);
});
