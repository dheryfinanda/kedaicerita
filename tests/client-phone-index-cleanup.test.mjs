import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const helperStart=worker.indexOf("async function deleteClientPhoneIndexes(");
const helperEnd=worker.indexOf("\nasync function handleDeleteClient(",helperStart);
const handlerStart=worker.indexOf("async function handleDeleteClient(");
const handlerEnd=worker.indexOf("\nasync function handleClientRetention(",handlerStart);
assert.ok(helperStart>=0&&helperEnd>helperStart);
assert.ok(handlerStart>=0&&handlerEnd>handlerStart);
const helper=worker.slice(helperStart,helperEnd);
const handler=worker.slice(handlerStart,handlerEnd);
const sandbox={String,Error,Set,validClientId:id=>/^CLI-[A-Za-z0-9_-]{1,100}$/.test(String(id||""))};
vm.runInNewContext(helper+"\nglobalThis.deleteClientPhoneIndexes=deleteClientPhoneIndexes;",sandbox);

function makeKv(entries,pages){
 const values=new Map(Object.entries(entries));
 return {
  values,
  async get(key){return values.has(key)?values.get(key):null;},
  async delete(key){values.delete(key);},
  async list({prefix,cursor}){
   const page=cursor?pages[cursor]:pages.first;
   return {keys:page.keys.filter(name=>name.startsWith(prefix)).map(name=>({name})),list_complete:page.complete,cursor:page.cursor};
  }
 };
}

test("phone index cleanup removes only keys mapped to the exact client ID",async()=>{
 const own="client-phone:"+"a".repeat(64);
 const other="client-phone:"+"b".repeat(64);
 const kv=makeKv({[own]:"CLI-SYNTHETIC",[other]:"CLI-OTHER"},{
  first:{keys:[own],complete:false,cursor:"next"},
  next:{keys:[other],complete:true}
 });
 const result=await sandbox.deleteClientPhoneIndexes({ASESMEN_KV:kv},"CLI-SYNTHETIC");
 assert.equal(result.ok,true);
 assert.equal(result.removed,1);
 assert.equal(kv.values.has(own),false);
 assert.equal(kv.values.get(other),"CLI-OTHER");
});

test("phone index cleanup fails closed on malformed matching index keys",async()=>{
 const invalid="client-phone:not-a-sha256";
 const kv=makeKv({[invalid]:"CLI-SYNTHETIC"},{first:{keys:[invalid],complete:true}});
 await assert.rejects(()=>sandbox.deleteClientPhoneIndexes({ASESMEN_KV:kv},"CLI-SYNTHETIC"),/CLIENT_PHONE_INDEX_KEY_INVALID/);
 assert.equal(kv.values.get(invalid),"CLI-SYNTHETIC");
});

test("phone index cleanup validates pagination and does not silently stop early",async()=>{
 const kv=makeKv({}, {first:{keys:[],complete:false,cursor:""}});
 await assert.rejects(()=>sandbox.deleteClientPhoneIndexes({ASESMEN_KV:kv},"CLI-SYNTHETIC"),/CLIENT_PHONE_INDEX_CURSOR_INVALID/);
});

test("client deletion marks the per-phone registration tombstone and cleans KV index before final registry deletion",()=>{
 const tombstone=handler.indexOf("public_client_registration_delete_claim");
 const cleanup=handler.indexOf("deleteClientPhoneIndexes(env,clientId)");
 const finalDelete=handler.lastIndexOf('delete("client:" + clientId)');
 assert.ok(tombstone>=0&&cleanup>tombstone&&finalDelete>cleanup);
 assert.doesNotMatch(handler,/public_client_registration_release/);
 assert.match(worker,/if \(existing\.deleted===true\) return \{ok:false,reason:"client_deleted"\}/);
});
