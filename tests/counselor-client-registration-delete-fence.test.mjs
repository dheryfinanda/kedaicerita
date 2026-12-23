import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const createStart=worker.indexOf('if (body.type === "client_record_registration_create")',classStart);
const deleteStart=worker.indexOf('if (body.type === "client_record_delete_claim")',createStart);
const journalStart=worker.indexOf('if (body.type === "journal_entry_mutation")',deleteStart);
assert.ok(classStart>=0&&createStart>classStart&&deleteStart>createStart&&journalStart>deleteStart);
const operations=worker.slice(createStart,journalStart);
const clientId="CLI-0123456789ABCDEF01234567";
const record={clientId,clientName:"",createdByCounselor:true,createdAt:"2026-12-20T00:00:00.000Z"};

function harness({pauseKvGet=false,deleted=false}={}) {
 const state=new Map(deleted?[["client:deleted",{clientId,deletedAt:1,version:1}]]:[]);
 const kvValues=new Map();
 let queue=Promise.resolve(),releaseGet,enteredGet;
 const getEntered=new Promise(resolve=>enteredGet=resolve);
 const getGate=new Promise(resolve=>releaseGet=resolve);
 const kv={
  async get(key){
   if(pauseKvGet){enteredGet();await getGate;}
   return kvValues.get(key)??null;
  },
  async put(key,value){kvValues.set(key,value);}
 };
 const storage={
  async get(key){return state.get(key);},
  async transaction(fn){return fn({
   async get(key){return state.get(key);},
   async put(key,value){state.set(key,value);},
   async delete(key){state.delete(key);}
  });}
 };
 const ctx={
  storage,
  blockConcurrencyWhile(fn){
   const next=queue.then(fn);
   queue=next.catch(()=>{});
   return next;
  }
 };
 const sandbox={Date,Number,String,Boolean,Object,JSON,Array,Math,Response,QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3","sesi4","sesi5","sesi6","sesi7","sesi8","sesi9","sesi10","sesi11","sesi12","sesi13","sesi14","sesi15","sesi16","sesi17","sesi18","sesi19","sesi20","sesi21","sesi22","sesi23","sesi24","sesi25"]};
 vm.runInNewContext(
  "async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",
  sandbox
 );
 return {
  async run(body){const result=await sandbox.dispatch.call({ctx,env:{ASESMEN_KV:kv}},body);return result instanceof Response?await result.json():result;},
  state,kvValues,getEntered,releaseGet
 };
}

test("counselor registration creates the KV record inside the per-client deletion lock",async()=>{
 const h=harness();
 const result=await h.run({type:"client_record_registration_create",clientId,record});
 assert.equal(result.ok,true);
 assert.equal(result.created,true);
 assert.equal(JSON.parse(h.kvValues.get("client:"+clientId)).clientId,clientId);
});

test("concurrent duplicate registration for one client ID cannot overwrite the first record",async()=>{
 const h=harness();
 const first={...record,clientName:"first"};
 const second={...record,clientName:"second"};
 const [a,b]=await Promise.all([
  h.run({type:"client_record_registration_create",clientId,record:first}),
  h.run({type:"client_record_registration_create",clientId,record:second})
 ]);
 assert.equal(a.ok,true);
 assert.equal(b.ok,false);
 assert.equal(b.reason,"client_exists");
 assert.equal(JSON.parse(h.kvValues.get("client:"+clientId)).clientName,"first");
});

test("delete claim waits for an in-flight registration write, then leaves the tombstone",async()=>{
 const h=harness({pauseKvGet:true});
 const creating=h.run({type:"client_record_registration_create",clientId,record});
 await h.getEntered;
 const deleting=h.run({type:"client_record_delete_claim",clientId,now:2000});
 h.releaseGet();
 const created=await creating;
 const deleted=await deleting;
 assert.equal(created.ok,true);
 assert.equal(deleted.ok,true);
 assert.equal(h.state.get("client:deleted").clientId,clientId);
});

test("a registration arriving after deletion cannot recreate the client record",async()=>{
 const h=harness({deleted:true});
 const result=await h.run({type:"client_record_registration_create",clientId,record});
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{ok:false,reason:"client_deleted"});
 assert.equal(h.kvValues.has("client:"+clientId),false);
});

test("counselor registration handler delegates durable creation to the same per-client lock",()=>{
 const start=worker.indexOf("async function handleRegisterClient(");
 const end=worker.indexOf("\nasync function handleCreateClientShare(",start);
 const handler=worker.slice(start,end);
 assert.match(handler,/type:"client_record_registration_create"/);
 assert.doesNotMatch(handler,/ASESMEN_KV\.put\(key,\s*JSON\.stringify\(record\)\)/);
});
