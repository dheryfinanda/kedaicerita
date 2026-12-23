import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const appendStart=worker.indexOf('if (body.type === "client_notification_eligibility")',classStart);
const appendEnd=worker.indexOf('if (body.type === "clinical_session_save")',appendStart);
const notifyStart=worker.indexOf("async function notifyCounselorOfEvent(");
const notifyEnd=worker.indexOf("\nasync function ",notifyStart+10);
const deleteStart=worker.indexOf("async function handleDeleteClient(");
const deleteEnd=worker.indexOf("\nasync function handleClientRetention(",deleteStart);
assert.ok(classStart>=0&&appendStart>classStart&&appendEnd>appendStart);
assert.ok(notifyStart>=0&&notifyEnd>notifyStart&&deleteStart>=0&&deleteEnd>deleteStart);
const operations=worker.slice(appendStart,appendEnd);
const notifyHandler=worker.slice(notifyStart,notifyEnd);
const deleteHandler=worker.slice(deleteStart,deleteEnd);

function harness(){
 const values=new Map();
 const deleted=new Set();
 let queue=Promise.resolve();
 const kv={
  async get(key){return values.has(key)?values.get(key):null;},
  async put(key,value){values.set(key,value);}
 };
 const ctx={storage:{async get(){return undefined;}},blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,validClientId:id=>/^CLI-[A-Z0-9-]{3,80}$/.test(id),
  callClientAccessLock:async(clientId,_env,action)=>{
   if(action.type!=="client_notification_eligibility")return {ok:false,reason:"unexpected_operation"};
   if(deleted.has(clientId))return {ok:false,reason:"client_deleted"};
   return values.has("client:"+clientId)?{ok:true}:{ok:false,reason:"client_not_found"};
  }};
 vm.runInNewContext("async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 const instance={ctx,env:{ASESMEN_KV:kv}};
 const notification=(id,clientId)=>({id,title:"Pembaruan asesmen",body:"Pembaruan sintetis",clientId,clientName:"Klien sintetis",sessionKey:"SESI1",eventType:"client_update",severity:"normal",urgency:false,createdAt:new Date().toISOString()});
 return {
  values,deleted,
  notification,
  async append(item){const result=await sandbox.dispatch.call(instance,{type:"counselor_notification_append",notification:item});return result instanceof Response?result.json():result;},
  async remove(clientId){const result=await sandbox.dispatch.call(instance,{type:"counselor_notification_remove_client",clientId});return result instanceof Response?result.json():result;},
  history(){return JSON.parse(values.get("notifications:recent")||"[]");},
  addClient(id){values.set("client:"+id,JSON.stringify({clientId:id}));}
 };
}

test("concurrent notification appends from separate clients do not overwrite each other",async()=>{
 const h=harness();h.addClient("CLI-SYN-A");h.addClient("CLI-SYN-B");
 const [a,b]=await Promise.all([
  h.append({id:"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",...h.notification("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","CLI-SYN-A")}),
  h.append({id:"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",...h.notification("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","CLI-SYN-B")})
 ]);
 assert.equal(a.ok,true);assert.equal(b.ok,true);
 assert.equal(h.history().length,2);
});

test("notification append refuses after the client deletion tombstone is active",async()=>{
 const h=harness();h.addClient("CLI-SYN-A");h.deleted.add("CLI-SYN-A");
 const item=h.notification("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","CLI-SYN-A");
 const result=await h.append(item);
 assert.equal(result.ok,false);assert.equal(result.reason,"client_deleted");
 assert.equal(h.history().length,0);
});

test("deletion cleanup and notification append share the same serialized history writer",async()=>{
 const h=harness();h.addClient("CLI-SYN-A");h.addClient("CLI-SYN-B");
 await h.append(h.notification("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","CLI-SYN-A"));
 await h.append(h.notification("bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","CLI-SYN-B"));
 const removed=await h.remove("CLI-SYN-A");
 assert.equal(removed.ok,true);assert.equal(removed.removed,1);
 assert.deepEqual(h.history().map(x=>x.clientId),["CLI-SYN-B"]);
});

test("notification history handlers delegate writes to the shared Durable Object",()=>{
 assert.match(notifyHandler,/type:"counselor_notification_append"/);
 assert.doesNotMatch(notifyHandler,/ASESMEN_KV\.put\("notifications:recent"/);
 assert.match(deleteHandler,/type:"counselor_notification_remove_client"/);
 assert.doesNotMatch(deleteHandler,/ASESMEN_KV\.put\("notifications:recent"/);
});
