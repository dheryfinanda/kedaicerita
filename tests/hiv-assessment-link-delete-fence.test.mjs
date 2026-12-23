import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const moduleSource=fs.readFileSync("hiv-psychosocial-worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const branchStart=worker.indexOf('if (body.type === "client_record_hiv_assessment_link_add")',classStart);
const branchEnd=worker.indexOf('if (body.type === "client_record_permission_update")',branchStart);
assert.ok(classStart>=0&&branchStart>classStart&&branchEnd>branchStart);

function harness(options={}) {
 const values=new Map();
 let writes=0,failed=false,queue=Promise.resolve();
 const kv={
  async get(key){return values.has(key)?values.get(key):null;},
  async put(key,value){writes++;if(options.failPutOnce&&!failed){failed=true;throw new Error("synthetic KV outage");}values.set(key,value);}
 };
 const ctx={
  storage:{async get(key){return key==="client:deleted"&&options.deleted?{deletedAt:1}:undefined;}},
  blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}
 };
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response,defaultClientRecord:id=>({clientId:id,hivPsychosocialAssessmentIds:[]})};
 vm.runInNewContext("async function dispatch(body){"+worker.slice(branchStart,branchEnd)+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 const instance={ctx,env:{ASESMEN_KV:kv}};
 return {
  async add(overrides={}){const result=await sandbox.dispatch.call(instance,{type:"client_record_hiv_assessment_link_add",clientId:"CLI-SYNTHETIC",assessmentId:"ASSESSMENT-12345678",instrument:"K2",now:Date.parse("2026-12-20T00:00:00Z"),...overrides});return result instanceof Response?await result.json():result;},
  read(){const raw=values.get("client:CLI-SYNTHETIC");return raw?JSON.parse(raw):null;},
  writes:()=>writes
 };
}

test("HIV assessment link metadata write is blocked by client deletion tombstone",async()=>{
 const h=harness({deleted:true});
 const result=await h.add();
 assert.equal(result.ok,false);
 assert.equal(result.reason,"client_deleted");
 assert.equal(h.writes(),0);
 assert.equal(h.read(),null);
});

test("HIV assessment link metadata update is idempotent and does not duplicate assessment IDs",async()=>{
 const h=harness();
 const first=await h.add();
 const replay=await h.add();
 assert.equal(first.ok,true);
 assert.equal(replay.ok,true);
 assert.equal(replay.idempotent,true);
 assert.equal(h.read().hivPsychosocialAssessmentIds.length,1);
 assert.equal(h.read().hivPsychosocialAssessmentIds[0].instrument,"K2");
});

test("HIV assessment link metadata retries after partial KV failure",async()=>{
 const h=harness({failPutOnce:true});
 const failed=await h.add();
 assert.equal(failed.reason,"storage_unavailable");
 const retried=await h.add();
 assert.equal(retried.ok,true);
 assert.equal(h.read().hivPsychosocialAssessmentIds.length,1);
});

test("HIV link issuer delegates client aggregate mutation to ClientAccessLock",()=>{
 const createStart=moduleSource.indexOf("async function createLink(");
 const createEnd=moduleSource.indexOf("async function claim(",createStart);
 assert.ok(createStart>=0&&createEnd>createStart);
 const handler=moduleSource.slice(createStart,createEnd);
 assert.match(handler,/type:"client_record_hiv_assessment_link_add"/);
 assert.match(handler,/callClientAccessLock\(clientId,env/);
 assert.doesNotMatch(handler,/ASESMEN_KV\.put\("client:"\+clientId/);
});
