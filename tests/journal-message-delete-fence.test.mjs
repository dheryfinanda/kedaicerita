import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const opStart=worker.indexOf('if (body.type === "journal_messages_mutation")',classStart);
const opEnd=worker.indexOf('if (body.type === "client_record_registration_create")',opStart);
const deleteStart=worker.indexOf('if (body.type === "client_record_delete_claim")',classStart);
const deleteEnd=worker.indexOf('if (body.type === "journal_entry_mutation")',deleteStart);
assert.ok(classStart>=0&&opStart>classStart&&opEnd>opStart);
assert.ok(deleteStart>opEnd&&deleteEnd>deleteStart);
const operations=worker.slice(opStart,opEnd)+worker.slice(deleteStart,deleteEnd);

function harness(options={}) {
  const token="a".repeat(64);
  const storageValues=new Map([
    ["active",{tokenHash:token,expiresAt:999999}],
    ["claim",{tokenHash:token,deviceHash:"synthetic"}]
  ]);
  const kvValues=new Map([
    ["client:CLI-SYNTHETIC",JSON.stringify({clientId:"CLI-SYNTHETIC"})],
    ["client-share:CLI-SYNTHETIC",JSON.stringify({tokenHash:token,expiresAt:999999})],
    ...Object.entries(options.seed||{})
  ]);
  let queue=Promise.resolve(),failOnce=false,putCount=0,sent=0;
  const kv={
    async get(key){return kvValues.has(key)?kvValues.get(key):null;},
    async put(key,value){putCount++;if(options.failPutAt===putCount||options.failPutOnce&&!failOnce){failOnce=true;throw new Error("synthetic KV failure");}kvValues.set(key,value);},
    async delete(key){kvValues.delete(key);}
  };
  const storage={
    async get(key){return storageValues.get(key);},
    async transaction(fn){const tx={async get(key){return storageValues.get(key);},async put(key,value){storageValues.set(key,value);},async delete(key){storageValues.delete(key);}};return fn(tx);}
  };
  const ctx={storage,blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
  const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,
    sendWebPush:async()=>{sent++;return "sent";},QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3"]};
  vm.runInNewContext("async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv,VAPID_PRIVATE_KEY:"synthetic"}};
  const run=async body=>{const result=await sandbox.dispatch.call(instance,body);return result instanceof Response?result.json():result;};
  const base={clientId:"CLI-SYNTHETIC",tokenHash:token,now:1000};
  return {run,base,storageValues,kvValues,get sent(){return sent;}};
}

test("journal message and preference handlers no longer write KV directly",()=>{
  const a=worker.indexOf("async function handleJournalClientMessages");
  const b=worker.indexOf("\nasync function handleJournalNotificationSettings",a);
  const c=worker.indexOf("async function handleJournalNotificationSettings");
  const d=worker.indexOf("\nasync function counselorNotificationReadKey",c);
  const e=worker.indexOf("async function notifyClientOfJournalReply");
  const f=worker.indexOf("\nasync function handleJournalClientMessages",e);
  assert.match(worker.slice(a,b),/type:"journal_messages_mutation"/);
  assert.doesNotMatch(worker.slice(a,b),/ASESMEN_KV\.put\(/);
  assert.match(worker.slice(c,d),/type:"journal_messages_mutation"/);
  assert.doesNotMatch(worker.slice(c,d),/ASESMEN_KV\.put\(/);
  assert.match(worker.slice(e,f),/type:"journal_messages_mutation"/);
  assert.doesNotMatch(worker.slice(e,f),/ASESMEN_KV\.put\(/);
});

test("mark-read mutation is serialized and rejected after deletion",async()=>{
  const h=harness({seed:{"journal:messages:CLI-SYNTHETIC":JSON.stringify([{id:"abcdef12-3456-7890-abcd-ef1234567890",message:"synthetic",readAt:null}])}});
  const before=await h.run({...h.base,type:"journal_messages_mutation",action:"mark_read",ids:["abcdef12-3456-7890-abcd-ef1234567890"]});
  assert.equal(before.ok,true);
  assert.equal(before.markedCount,1);
  const deletion=await h.run({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:2000});
  assert.equal(deletion.ok,true);
  const delayed=await h.run({...h.base,type:"journal_messages_mutation",action:"mark_read",ids:["abcdef12-3456-7890-abcd-ef1234567890"]});
  assert.equal(delayed.ok,false);
  assert.equal(delayed.reason,"client_deleted");
});

test("notification preferences require active share and reject stale token",async()=>{
  const h=harness();
  const saved=await h.run({...h.base,type:"journal_messages_mutation",action:"preferences_save",previewEnabled:true,pushEnabled:false});
  assert.equal(saved.ok,true);
  assert.equal(saved.previewEnabled,true);
  assert.equal(saved.pushEnabled,false);
  const stale=await h.run({...h.base,tokenHash:"b".repeat(64),type:"journal_messages_mutation",action:"preferences_save",previewEnabled:false});
  assert.equal(stale.ok,false);
  assert.equal(stale.reason,"share_token_mismatch");
});

test("counselor reply message and push are idempotent under the deletion fence",async()=>{
  const h=harness({seed:{
    "journal:push:CLI-SYNTHETIC":JSON.stringify({tokenHash:"a".repeat(64),subscription:{endpoint:"https://push.example.test"}}),
    "journal:notification-settings:CLI-SYNTHETIC":JSON.stringify({previewEnabled:true,pushEnabled:true})
  }});
  const payload={type:"journal_messages_mutation",action:"reply_dispatch",clientId:"CLI-SYNTHETIC",
    id:"jr-0123456789abcdef0123456789abcdef",dayNumber:2,reply:"Balasan sintetis",respondedAt:"2026-12-20T08:00:00.000Z",now:1000};
  const first=await h.run(payload);
  assert.equal(first.ok,true);
  assert.equal(first.pushSent,true);
  assert.equal(h.sent,1);
  const second=await h.run(payload);
  assert.equal(second.ok,true);
  assert.equal(second.alreadySent,true);
  assert.equal(h.sent,1);
  const saved=JSON.parse(h.kvValues.get("journal:messages:CLI-SYNTHETIC"));
  assert.equal(saved.length,1);
  assert.equal(saved[0].message,"Balasan sintetis");
});

test("delayed counselor reply cannot recreate message or send push after deletion",async()=>{
  const h=harness({seed:{"journal:push:CLI-SYNTHETIC":JSON.stringify({tokenHash:"a".repeat(64),subscription:{endpoint:"https://push.example.test"}})}});
  const deletion=await h.run({type:"client_record_delete_claim",clientId:"CLI-SYNTHETIC",now:2000});
  assert.equal(deletion.ok,true);
  const result=await h.run({type:"journal_messages_mutation",action:"reply_dispatch",clientId:"CLI-SYNTHETIC",
    id:"jr-0123456789abcdef0123456789abcdef",dayNumber:2,reply:"Balasan sintetis",respondedAt:"2026-12-20T08:00:00.000Z",now:3000});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"client_deleted");
  assert.equal(h.sent,0);
  assert.equal(h.kvValues.has("journal:messages:CLI-SYNTHETIC"),false);
});

test("message write KV failure is retryable without duplicating the message",async()=>{
  const h=harness({failPutOnce:true});
  const payload={type:"journal_messages_mutation",action:"reply_dispatch",clientId:"CLI-SYNTHETIC",
    id:"jr-0123456789abcdef0123456789abcdef",dayNumber:2,reply:"Balasan sintetis",respondedAt:"2026-12-20T08:00:00.000Z",now:1000};
  const failed=await h.run(payload);
  assert.equal(failed.reason,"storage_unavailable");
  const retry=await h.run(payload);
  assert.equal(retry.ok,true);
  assert.equal(JSON.parse(h.kvValues.get("journal:messages:CLI-SYNTHETIC")).length,1);
});


test("ambiguous Web Push send followed by message-state KV failure does not duplicate on retry",async()=>{
  const h=harness({failPutAt:3,seed:{
    "journal:push:CLI-SYNTHETIC":JSON.stringify({tokenHash:"a".repeat(64),subscription:{endpoint:"https://push.example.test"}}),
    "journal:notification-settings:CLI-SYNTHETIC":JSON.stringify({previewEnabled:false,pushEnabled:true})
  }});
  const payload={type:"journal_messages_mutation",action:"reply_dispatch",clientId:"CLI-SYNTHETIC",
    id:"jr-0123456789abcdef0123456789abcdef",dayNumber:2,reply:"Balasan sintetis",respondedAt:"2026-12-20T08:00:00.000Z",now:1000};
  const first=await h.run(payload);
  assert.equal(first.reason,"storage_unavailable");
  assert.equal(h.sent,1);
  const stored=JSON.parse(h.kvValues.get("journal:messages:CLI-SYNTHETIC"));
  assert.ok(stored[0].pushAttemptedAt);
  assert.equal(stored[0].pushSentAt,undefined);
  const retry=await h.run(payload);
  assert.equal(retry.ok,true);
  assert.equal(retry.pushAttempted,true);
  assert.equal(h.sent,1);
});
