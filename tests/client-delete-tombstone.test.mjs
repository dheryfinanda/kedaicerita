import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const claimStart=worker.indexOf('if (body.type === "client_record_delete_claim")',classStart);
const claimEnd=worker.indexOf('if (body.type === "journal_entry_mutation")',claimStart);
const handlerStart=worker.indexOf("async function handleDeleteClient(");
const handlerEnd=worker.indexOf("\nasync function handleClientRetention(",handlerStart);
assert.ok(classStart>=0&&claimStart>classStart&&claimEnd>claimStart);
assert.ok(handlerStart>=0&&handlerEnd>handlerStart);
const claimOperation=worker.slice(claimStart,claimEnd);
const deleteHandler=worker.slice(handlerStart,handlerEnd);

function harness(initial={}) {
 const values=new Map(Object.entries(initial));
 const storage={
  async get(key){return values.get(key);},
  async transaction(fn){
   const tx={
    async get(key){return values.get(key);},
    async put(key,value){values.set(key,value);},
    async delete(key){values.delete(key);}
   };
   return fn(tx);
  }
 };
 const ctx={storage,async blockConcurrencyWhile(fn){return fn();}};
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3","sesi4"]};
 vm.runInNewContext("async function dispatch(body){"+claimOperation+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 return {
  async claim(now=1000){const result=await sandbox.dispatch.call({ctx}, {type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now});return result instanceof Response?await result.json():result;},
  read(key){return values.get(key);}
 };
}

test("deletion claim writes a durable tombstone and revokes session locks",async()=>{
 const h=harness({
  active:{tokenHash:"synthetic",expiresAt:99999},
  claim:{device:"synthetic"},
  "client-session-write:sesi1":{activeWriters:0,finalizing:false},
  "client-session-write:sesi2":{activeWriters:0,finalizing:false}
 });
 const result=await h.claim(1000);
 assert.equal(result.ok,true);
 assert.equal(h.read("client:deleted").clientId,"CLI-SYNTHETIC");
 assert.equal(h.read("active"),undefined);
 assert.equal(h.read("claim"),undefined);
 assert.equal(h.read("client-session-write:sesi1"),undefined);
 assert.equal(h.read("client-session-write:sesi2"),undefined);
});

test("deletion claim refuses while a client session writer is active",async()=>{
 const h=harness({"client-session-write:sesi1":{activeWriters:1,finalizing:false}});
 const result=await h.claim(1000);
 assert.equal(result.ok,false);
 assert.equal(result.reason,"client_write_in_progress");
 assert.equal(h.read("client:deleted"),undefined);
});

test("deletion claim refuses while a valid finalization lease is active",async()=>{
 const h=harness({"client-session-write:sesi2":{activeWriters:0,finalizing:true,finalizingUntil:2000}});
 const result=await h.claim(1000);
 assert.equal(result.ok,false);
 assert.equal(h.read("client:deleted"),undefined);
});

test("deletion claim is idempotent after a partial cleanup retry",async()=>{
 const h=harness({"client:deleted":{clientId:"CLI-SYNTHETIC",deletedAt:900,version:1}});
 const result=await h.claim(1200);
 assert.equal(result.ok,true);
 assert.equal(result.alreadyClaimed,true);
 assert.equal(result.deletedAt,900);
});

test("delete handler claims tombstone before revocation and keeps client registry deletion last",()=>{
 const claim=deleteHandler.indexOf('type:"client_record_delete_claim"');
 const revoke=deleteHandler.indexOf('type: "revoke"');
 const finalDelete=deleteHandler.lastIndexOf('delete("client:" + clientId)');
 assert.ok(claim>=0&&revoke>claim&&finalDelete>revoke);
});

test("all client aggregate and journal mutation handlers check the tombstone",()=>{
 const required=[
  "client_record_session_progress_save","client_record_identity_backfill",
  "client_record_submission_backfill","client_record_anonymize",
  "client_record_share_update","client_record_permission_update",
  "journal_entry_mutation","journal_ai_summary_consent_update",
  "clinical_session_save","clinical_client_photo_update"
 ];
 for(const type of required){
  const start=worker.indexOf('if (body.type === "'+type+'")',classStart);
  assert.ok(start>=0,"missing "+type);
  const next=worker.indexOf('if (body.type === "',start+20);
  const block=worker.slice(start,next>start?next:start+9000);
  assert.ok(block.includes('this.ctx.storage.get("client:deleted")'),"missing tombstone guard in "+type);
 }
});
