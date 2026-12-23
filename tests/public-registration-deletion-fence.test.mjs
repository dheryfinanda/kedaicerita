import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const claimStart=worker.indexOf('if (body.type === "public_client_registration_claim")',classStart);
const drawingStart=worker.indexOf('if (body.type === "drawing_review_claim")',claimStart);
assert.ok(classStart>=0&&claimStart>classStart&&drawingStart>claimStart);
const registrationOperations=worker.slice(claimStart,drawingStart);

function harness(initial={}) {
  const values=new Map(Object.entries(initial));
  const sandbox={Date,Number,String,Boolean,Object,JSON,Array,Math};
  vm.runInNewContext(
    "async function dispatch(body){return await this.ctx.storage.transaction(async txn=>{"+
      registrationOperations+
      "return {ok:false,reason:'unhandled'};});}globalThis.dispatch=dispatch;",
    sandbox
  );
  const ctx={storage:{async transaction(fn){return fn({
    async get(key){return values.get(key);},
    async put(key,value){values.set(key,value);}
  });}}};
  return {
    async run(body){return sandbox.dispatch.call({ctx},body);},
    read(key){return values.get(key);}
  };
}

const phoneHash="a".repeat(64);
const nameHash="b".repeat(64);
const clientId="CLI-0123456789ABCDEF01234567";
const now=1000;

test("deletion cannot pass while public registration is incomplete",async()=>{
  const h=harness();
  const claim=await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:clientId,now});
  assert.equal(claim.ok,true);
  const deletion=await h.run({type:"public_client_registration_delete_claim",phoneHash,clientId,now:now+1});
  assert.equal(deletion.ok,false);
  assert.equal(deletion.reason,"registration_in_progress");
  assert.equal(h.read("public:registration").deleted,undefined);
});

test("completed registration is permanently fenced by its deletion claim",async()=>{
  const h=harness();
  const claim=await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:clientId,now});
  assert.equal(claim.ok,true);
  const complete=await h.run({type:"public_client_registration_complete",phoneHash,nameHash,clientId,now:now+2});
  assert.equal(complete.ok,true);
  const deletion=await h.run({type:"public_client_registration_delete_claim",phoneHash,clientId,now:now+3});
  assert.equal(deletion.ok,true);
  assert.equal(h.read("public:registration").deleted,true);
  const retry=await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:"CLI-FFFFFFFFFFFFFFFFFFFFFFFF",now:now+4});
  assert.equal(retry.ok,false);
  assert.equal(retry.reason,"client_deleted");
  const lateComplete=await h.run({type:"public_client_registration_complete",phoneHash,nameHash,clientId,now:now+5});
  assert.equal(lateComplete.ok,false);
});

test("completed registration cannot be claimed again as a new submission",async()=>{
  const h=harness();
  await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:clientId,now});
  await h.run({type:"public_client_registration_complete",phoneHash,nameHash,clientId,now:now+1});
  const retry=await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:"CLI-FFFFFFFFFFFFFFFFFFFFFFFF",now:now+2});
  assert.equal(retry.ok,false);
  assert.equal(retry.reason,"registration_completed");
});

test("deleting a legacy public registration without a DO claim creates a deletion fence",async()=>{
  const h=harness();
  const deletion=await h.run({type:"public_client_registration_delete_claim",phoneHash,clientId,now});
  assert.equal(deletion.ok,true);
  assert.equal(h.read("public:registration").deleted,true);
  const claim=await h.run({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId:clientId,now:now+1});
  assert.equal(claim.ok,false);
  assert.equal(claim.reason,"client_deleted");
});

test("client deletion acquires the phone-registration fence before the client tombstone",()=>{
  const start=worker.indexOf("async function handleDeleteClient(");
  const end=worker.indexOf("\nasync function handleClientRetention(",start);
  const handler=worker.slice(start,end);
  const registrationFence=handler.indexOf('type:"public_client_registration_delete_claim"');
  const clientTombstone=handler.indexOf('type:"client_record_delete_claim"');
  assert.ok(registrationFence>=0&&clientTombstone>registrationFence);
});

test("dangling phone indexes stop public registration before acquiring a new claim",()=>{
  const start=worker.indexOf("async function handlePublicClientRegistration(");
  const end=worker.indexOf("\nasync function handleRegisterClient(",start);
  const handler=worker.slice(start,end);
  const danglingIndexComment=handler.indexOf("A dangling phone index is ambiguous");
  const claim=handler.indexOf('type:"public_client_registration_claim"');
  const orphanedIndexRejection=handler.indexOf('["phone_index_conflict","phone_index_orphaned"]');
  assert.ok(danglingIndexComment>=0&&claim>danglingIndexComment&&orphanedIndexRejection>claim);
});
