import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const drawing=fs.readFileSync("drawing-session-worker.js","utf8");
const operationStart=worker.indexOf('if (body.type === "drawing_submission_record_persist")');
const operationEnd=worker.indexOf('const result = await this.ctx.storage.transaction(async (txn) => {',operationStart);
assert.ok(operationStart>=0&&operationEnd>operationStart);
const operation=worker.slice(operationStart,operationEnd);

function makeHarness({deleted=false,leaseUntil=Date.now()+60000,failLinkPut=false}={}) {
 const state=new Map([["drawing:submission",{status:"processing",sessionId:"SESSION-SYNTHETIC-0001",leaseUntil}]]);
 if(deleted)state.set("drawing:client_deleted",{deletedAt:Date.now()});
 const values=new Map(),writes=[];
 const ctx={storage:{async get(key){return state.get(key);}},blockConcurrencyWhile:fn=>fn()};
 const env={ASESMEN_KV:{
  async put(key,value,options){writes.push(key);if(failLinkPut&&key.startsWith("drawing-link:"))throw new Error("synthetic KV failure");values.set(key,value);},
  async get(key){return values.get(key)||null;},
  async delete(key){values.delete(key);}
 }};
 const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Math,Response};
 vm.runInNewContext("async function dispatch(body){"+operation+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 return {state,values,writes,async dispatch(body){const result=await sandbox.dispatch.call({ctx,env},body);return result instanceof Response?await result.json():result;}};
}
const record={schemaVersion:1,clientId:"CLI-SYNTHETIC",sessionId:"SESSION-SYNTHETIC-0001",status:"pending_review"};
const linkRecord={schemaVersion:1,clientId:"CLI-SYNTHETIC",sessionId:"SESSION-SYNTHETIC-0001",status:"submitted"};
const base={type:"drawing_submission_record_persist",mode:"initial",clientId:"CLI-SYNTHETIC",sessionId:record.sessionId,now:Date.now(),recordKey:"drawing-result:CLI-SYNTHETIC:"+record.sessionId,record,linkKey:"drawing-link:"+"a".repeat(64),expectedLinkKey:"drawing-link:"+"a".repeat(64),linkRecord,linkTtlSeconds:3600};

test("drawing submission result and invitation are persisted only while the client-scoped lease is active",async()=>{
 const h=makeHarness();
 const result=await h.dispatch(base);
 assert.equal(result.ok,true);
 assert.equal(h.values.has(base.recordKey),true);
 assert.equal(h.values.has(base.linkKey),true);
 assert.deepEqual(h.writes,[base.recordKey,base.linkKey]);
});

test("drawing submission persistence is rejected after the deletion tombstone",async()=>{
 const h=makeHarness({deleted:true});
 const result=await h.dispatch(base);
 assert.equal(result.ok,false);
 assert.equal(result.reason,"client_deleted");
 assert.equal(h.values.size,0);
 assert.equal(h.writes.length,0);
});

test("drawing submission persistence rejects an expired lease before writing KV",async()=>{
 const h=makeHarness({leaseUntil:Date.now()-60000});
 const result=await h.dispatch(base);
 assert.equal(result.ok,false);
 assert.equal(result.reason,"submission_lease_stale");
 assert.equal(h.writes.length,0);
});

test("audit-commit persistence updates only the result record under the same lease fence",async()=>{
 const h=makeHarness();
 const auditRecord={...record,auditCommitPending:undefined};
 const result=await h.dispatch({...base,mode:"audit_commit",record:auditRecord});
 assert.equal(result.ok,true);
 assert.equal(h.values.has(base.recordKey),true);
 assert.equal(h.values.has(base.linkKey),false);
 assert.deepEqual(h.writes,[base.recordKey]);
});

test("drawing submission route delegates initial and audit-commit KV writes to the client lock",()=>{
 const start=drawing.indexOf('if (url.pathname === "/api/drawing/session"');
 const end=drawing.indexOf('if (url.pathname === "/api/drawing/summary"',start);
 assert.ok(start>=0&&end>start);
 const handler=drawing.slice(start,end);
 assert.match(handler,/type:"drawing_submission_record_persist"/);
 assert.doesNotMatch(handler,/ASESMEN_KV\.put\(RESULT_PREFIX/);
});
