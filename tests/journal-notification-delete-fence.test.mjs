import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const opStart=worker.indexOf('if (body.type === "journal_notification_state_mutation")',classStart);
const opEnd=worker.indexOf('if (body.type === "client_record_registration_create")',opStart);
const deleteStart=worker.indexOf('if (body.type === "client_record_delete_claim")',classStart);
const deleteEnd=worker.indexOf('if (body.type === "journal_entry_mutation")',deleteStart);
assert.ok(classStart>=0&&opStart>classStart&&opEnd>opStart);
assert.ok(deleteStart>opEnd&&deleteEnd>deleteStart);
const operations=worker.slice(opStart,opEnd)+worker.slice(deleteStart,deleteEnd);

function harness(options={}) {
  const storageValues=new Map([["active",{tokenHash:"a".repeat(64),expiresAt:999999}],["claim",{tokenHash:"a".repeat(64),deviceHash:"synthetic"}]]);
  const kvValues=new Map([["client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC"})],...Object.entries(options.seed||{})]);
  let queue=Promise.resolve(),failOnce=false;
  const kv={
    async get(key){return kvValues.has(key)?kvValues.get(key):null;},
    async put(key,value){if(options.failPutOnce&&!failOnce){failOnce=true;throw new Error("synthetic KV failure");}kvValues.set(key,value);},
    async delete(key){kvValues.delete(key);}
  };
  const storage={
    async get(key){return storageValues.get(key);},
    async transaction(fn){const tx={async get(key){return storageValues.get(key);},async put(key,value){storageValues.set(key,value);},async delete(key){storageValues.delete(key);}};return fn(tx);}
  };
  const ctx={storage,blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
  let sent=0;
  const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,isAllowedJournalPushEndpoint:value=>typeof value==="string"&&value.startsWith("https://"),localJournalClock:()=>({date:"2026-12-20",hour:21,minute:0}),previousLocalDate:()=> "2026-12-19",sendWebPush:async()=>{sent++;return "sent";},QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3"]};
  vm.runInNewContext("async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv,VAPID_PRIVATE_KEY:"synthetic"}};
  const run=async body=>{const result=await sandbox.dispatch.call(instance,body);return result instanceof Response?result.json():result;};
  const base={clientId:"CLI-SYNTHETIC",tokenHash:"a".repeat(64),now:1000};
  return {run,base,storageValues,kvValues,get sent(){return sent;}};
}
const push={endpoint:"https://push.example.test/subscription",keys:{p256dh:"synthetic-p256dh",auth:"synthetic-auth"}};

test("push and reminder mutations use a deletion tombstone fence",()=>{
  const handlerStart=worker.indexOf("async function handleSaveJournalPushSubscription");
  const handlerEnd=worker.indexOf("\nfunction localJournalClock",handlerStart);
  const handlers=worker.slice(handlerStart,handlerEnd);
  assert.match(handlers,/type:"journal_notification_state_mutation"/);
  assert.doesNotMatch(handlers,/env\.ASESMEN_KV\.put\("journal:push:/);
  assert.doesNotMatch(handlers,/env\.ASESMEN_KV\.put\(key/);
  assert.match(operations,/this\.ctx\.storage\.get\("client:deleted"\)/);
  assert.match(operations,/active\.tokenHash!==tokenHash/);
  assert.match(operations,/claim\.tokenHash!==tokenHash/);
});

test("write-before-delete is cleaned and a delayed authenticated write cannot recreate push state",async()=>{
  const h=harness();
  const saved=await h.run({...h.base,type:"journal_notification_state_mutation",action:"push_save",subscription:push});
  assert.equal(saved.ok,true);
  assert.ok(h.kvValues.has("journal:push:CLI-SYNTHETIC"));
  const deletion=await h.run({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:2000});
  assert.equal(deletion.ok,true);
  await h.kvValues.delete("journal:push:CLI-SYNTHETIC");
  const delayed=await h.run({...h.base,type:"journal_notification_state_mutation",action:"push_save",subscription:push});
  assert.equal(delayed.ok,false);
  assert.equal(delayed.reason,"client_deleted");
  assert.equal(h.kvValues.has("journal:push:CLI-SYNTHETIC"),false);
});

test("delete-before-write rejects both push and reminder mutations",async()=>{
  const h=harness();
  const deletion=await h.run({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:2000});
  assert.equal(deletion.ok,true);
  for(const action of ["push_save","push_delete","reminder_save","reminder_delete"]){
    const result=await h.run({...h.base,type:"journal_notification_state_mutation",action,subscription:push,timeZone:"Asia/Jakarta"});
    assert.equal(result.ok,false);
    assert.equal(result.reason,"client_deleted");
  }
});

test("reminder save requires the matching active push subscription",async()=>{
  const h=harness();
  const result=await h.run({...h.base,type:"journal_notification_state_mutation",action:"reminder_save",timeZone:"Asia/Jakarta"});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"push_missing");
});

test("KV failure is retryable and a subsequent push save converges",async()=>{
  const h=harness({failPutOnce:true});
  const failed=await h.run({...h.base,type:"journal_notification_state_mutation",action:"push_save",subscription:push});
  assert.equal(failed.reason,"storage_unavailable");
  const retried=await h.run({...h.base,type:"journal_notification_state_mutation",action:"push_save",subscription:push});
  assert.equal(retried.ok,true);
  assert.ok(h.kvValues.has("journal:push:CLI-SYNTHETIC"));
});

test("expired or replaced share token cannot mutate notification state",async()=>{
  const h=harness();
  h.storageValues.set("active",{tokenHash:"b".repeat(64),expiresAt:999999});
  const result=await h.run({...h.base,type:"journal_notification_state_mutation",action:"push_save",subscription:push});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"share_token_mismatch");
});

test("scheduled reminder send and state update run behind the deletion fence",async()=>{
  const token="a".repeat(64);
  const h=harness({seed:{
    "journal:reminder:CLI-SYNTHETIC":JSON.stringify({enabled:true,timeZone:"Asia/Jakarta",tokenHash:token,lastSentSlot:null}),
    "journal:push:CLI-SYNTHETIC":JSON.stringify({tokenHash:token,subscription:push}),
    "client-share:CLI-SYNTHETIC":JSON.stringify({tokenHash:token,expiresAt:999999}),
    "journal30:CLI-SYNTHETIC":JSON.stringify({entries:{}})
  }});
  const sent=await h.run({type:"journal_reminder_dispatch",clientId:"CLI-SYNTHETIC",now:1000});
  assert.equal(sent.ok,true);
  assert.equal(sent.sent,true);
  assert.equal(h.sent,1);
  const deletion=await h.run({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:2000});
  assert.equal(deletion.ok,true);
  const delayed=await h.run({type:"journal_reminder_dispatch",clientId:"CLI-SYNTHETIC",now:3000});
  assert.equal(delayed.ok,false);
  assert.equal(delayed.reason,"client_deleted");
  assert.equal(h.sent,1);
});

test("scheduled reminder scanner delegates sends and mutations to ClientAccessLock",()=>{
  const start=worker.indexOf("async function dispatchJournalReminders");
  const end=worker.indexOf("\nasync function notifyClientOfJournalReply",start);
  const scheduler=worker.slice(start,end);
  assert.match(scheduler,/type:"journal_reminder_dispatch"/);
  assert.equal(scheduler.includes("sendWebPush("),false);
  assert.equal(scheduler.includes("ASESMEN_KV.put("),false);
  assert.equal(scheduler.includes("ASESMEN_KV.delete("),false);
});
