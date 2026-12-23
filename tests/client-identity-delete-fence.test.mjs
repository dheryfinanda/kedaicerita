import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";
const worker=fs.readFileSync("worker.js","utf8");

function harness({deleted=false,client=true,index=null}={}) {
  const id="CLI-SYNTHETIC",hash=createHash("sha256").update("nama sintetis").digest("hex"),key="client-identity-name:"+hash;
  const values=new Map();if(client)values.set("client:"+id,JSON.stringify({clientId:id}));if(index!==null)values.set(key,index);
  const writes=[];const kv={async get(k){return values.has(k)?values.get(k):null},async put(k,v){writes.push(k);values.set(k,v)}};
  const start=worker.indexOf('if (body.type === "client_identity_register")'),end=worker.indexOf('if (body.type === "client_notification_eligibility")',start);
  assert.ok(start>=0&&end>start,"client identity DO operation exists");
  const operation=worker.slice(start,end);
  const helperStart=worker.indexOf("async function registerClientIdentity(env, clientId, fullName, source) {");
  const helperEnd=worker.indexOf("\n\nasync function registerClientIdentityGuarded(env, clientId, fullName, source)",helperStart);
  assert.ok(helperStart>=0&&helperEnd>helperStart,"identity index helper exists");
  const helper=worker.slice(helperStart,helperEnd);
  const box={Date,JSON,String,Number,Boolean,Array,Object,RegExp,Response,normalizeClientIdentityName:value=>String(value||"").normalize("NFKC").trim().replace(/\s+/g," ").toLowerCase(),validClientId:value=>/^[A-Za-z0-9_-]{1,100}$/.test(String(value||"")),sha256Hex:async value=>createHash("sha256").update(value).digest("hex")};
  vm.runInNewContext(helper+"\nasync function run(body){"+operation+"return {ok:false,reason:'unhandled'}};globalThis.run=run",box);
  const ctx={storage:{async get(k){return deleted&&k==="client:deleted"?{deletedAt:1}:undefined}},async blockConcurrencyWhile(fn){return fn()}};
  return {values,writes,key,async call(){const r=await box.run.call({ctx,env:{ASESMEN_KV:kv}},{type:"client_identity_register",clientId:id,fullName:"Nama Sintetis",source:"test"});return r instanceof Response?r.json():r}};
}

test("client identity registration updates an index for an active client",async()=>{const h=harness(),r=await h.call();assert.equal(r.ok,true);assert.deepEqual(Array.from(JSON.parse(h.values.get(h.key)).clientIds),["CLI-SYNTHETIC"]);assert.equal(h.writes.length,1)});
test("client identity registration is blocked by deletion tombstone",async()=>{const h=harness({deleted:true}),r=await h.call();assert.equal(r.reason,"client_deleted");assert.equal(h.writes.length,0)});
test("client identity registration requires an existing client record",async()=>{const h=harness({client:false}),r=await h.call();assert.equal(r.reason,"client_not_found");assert.equal(h.writes.length,0)});
test("malformed identity indexes are never overwritten",async()=>{for(const index of ["{broken-json",JSON.stringify({clientIds:"not-an-array"})]){const h=harness({index}),r=await h.call();assert.ok(["client_identity_index_unreadable","client_identity_index_invalid"].includes(r.reason));assert.equal(h.writes.length,0)}});
test("journal identity registration delegates to the per-client deletion fence",()=>{const start=worker.indexOf("async function registerClientIdentityGuarded(env, clientId, fullName, source) {"),end=worker.indexOf("\nfunction validClientId",start),helper=worker.slice(start,end);assert.ok(helper.includes('type:"client_identity_register"'));assert.doesNotMatch(helper,/ASESMEN_KV\.put\(/)});
test("the clinical-assessment DO operation uses the local identity index helper without recursive lock calls",()=>{const i=worker.indexOf('if (body.type === "client_record_clinical_assessment_update")'),j=worker.indexOf('if (body.type === "client_',i+10),chunk=worker.slice(i,j);assert.ok(chunk.includes("await registerClientIdentity(this.env"));assert.doesNotMatch(chunk,/registerClientIdentityGuarded\(this\.env/)});
