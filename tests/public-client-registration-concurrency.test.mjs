import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const handlerStart=worker.indexOf("async function handlePublicClientRegistration(");
const handlerEnd=worker.indexOf("\nasync function ",handlerStart);
const handler=worker.slice(handlerStart,handlerEnd);
const classStart=worker.indexOf("export class ClientAccessLock");
const claimStart=worker.indexOf('if (body.type === "public_client_registration_claim")',classStart);
const claimEnd=worker.indexOf('if (body.type === "drawing_review_claim")',claimStart);
assert.ok(handlerStart>=0&&handlerEnd>handlerStart);
assert.ok(claimStart>classStart&&claimEnd>claimStart);
const registrationOps=worker.slice(claimStart,claimEnd);

function harness(){
 const values=new Map();
 let queue=Promise.resolve();
 const storage={
  async transaction(fn){
   const next=queue.then(()=>fn({
    async get(key){return values.get(key);},
    async put(key,value){values.set(key,structuredClone(value));},
    async delete(key){values.delete(key);}
   }));
   queue=next.catch(()=>{});
   return next;
  }
 };
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,structuredClone};
 vm.runInNewContext(
  "async function dispatch(body){return await this.ctx.storage.transaction(async txn=>{"+registrationOps+"return {ok:false,reason:'unhandled'};});}globalThis.dispatch=dispatch;",
  sandbox
 );
 const instance={ctx:{storage}};
 return {
  run(body){return sandbox.dispatch.call(instance,body);},
  read(){return values.get("public:registration");}
 };
}
const phoneHash="a".repeat(64),nameHash="b".repeat(64);
const claim=(candidateClientId,extra={})=>({type:"public_client_registration_claim",phoneHash,nameHash,candidateClientId,now:1000,...extra});

test("simultaneous registrations for one normalized phone resolve to one client ID",async()=>{
 const h=harness();
 const [a,b]=await Promise.all([
  h.run(claim("CLI-AAAAAAAAAAAAAAAAAAAAAAAA")),
  h.run(claim("CLI-BBBBBBBBBBBBBBBBBBBBBBBB"))
 ]);
 assert.equal(a.ok,true);
 assert.equal(b.ok,true);
 assert.equal(a.clientId,b.clientId);
 assert.equal(["CLI-AAAAAAAAAAAAAAAAAAAAAAAA","CLI-BBBBBBBBBBBBBBBBBBBBBBBB"].includes(a.clientId),true);
 assert.equal(h.read().phoneHash,phoneHash);
 assert.equal(h.read().nameHash,nameHash);
});

test("same phone with a different normalized name hash is rejected",async()=>{
 const h=harness();
 const first=await h.run(claim("CLI-AAAAAAAAAAAAAAAAAAAAAAAA"));
 const second=await h.run(claim("CLI-BBBBBBBBBBBBBBBBBBBBBBBB",{nameHash:"c".repeat(64)}));
 assert.equal(first.ok,true);
 assert.equal(second.ok,false);
 assert.equal(second.reason,"registration_conflict");
 assert.equal(h.read().clientId,first.clientId);
});

test("registration completion is bound to the exact phone, name hash and client ID",async()=>{
 const h=harness();
 const claimed=await h.run(claim("CLI-AAAAAAAAAAAAAAAAAAAAAAAA"));
 const completed=await h.run({type:"public_client_registration_complete",phoneHash,nameHash,clientId:claimed.clientId,now:2000});
 assert.equal(completed.ok,true);
 assert.equal(h.read().completed,true);
 assert.equal(h.read().completedAt,2000);
 const wrong=await h.run({type:"public_client_registration_complete",phoneHash,nameHash:"c".repeat(64),clientId:claimed.clientId,now:3000});
 assert.equal(wrong.ok,false);
 assert.equal(wrong.reason,"registration_claim_mismatch");
});

test("public registration uses the per-phone Durable Object and idempotent KV recovery",()=>{
 assert.match(handler,/public_client_registration_claim/);
 assert.match(handler,/public_client_registration_complete/);
 assert.match(handler,/existingRecord\.whatsappHash !== phoneHash/);
 assert.match(handler,/currentPhoneId !== clientId/);
 assert.doesNotMatch(registrationOps,/body\.phone\b/);
});
