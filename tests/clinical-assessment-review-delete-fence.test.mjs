import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const reviewStart=worker.indexOf('if (body.type === "client_record_clinical_assessment_review_save")',classStart);
const reviewEnd=worker.indexOf('if (body.type === ',reviewStart+10);
const deleteStart=worker.indexOf('if (body.type === "client_record_delete_claim")',classStart);
const deleteEnd=worker.indexOf('if (body.type === ',deleteStart+10);
assert.ok(classStart>=0&&reviewStart>classStart&&reviewEnd>reviewStart&&deleteStart>classStart&&deleteEnd>deleteStart);
const operations=worker.slice(reviewStart,reviewEnd)+worker.slice(deleteStart,deleteEnd);
const clientId="CLI-0123456789ABCDEF01234567";
const assessmentId="assessment-12345678";
const key="clinical-assessment:"+clientId+":"+assessmentId;
const original={clientId,assessmentId,status:"completed",scoringResult:{total:8},revision:2,updatedAt:"2026-12-20T08:00:00.000Z",review:{status:"draft_for_examiner_review"}};
const next={...original,updatedAt:"2026-12-20T08:01:00.000Z",review:{status:"reviewed_by_examiner",examinerName:"Pemeriksa"}};

function harness({deleted=false,pauseKvGet=false}={}) {
 const state=new Map(deleted?[["client:deleted",{clientId,deletedAt:1,version:1}]]:[]);
 const values=new Map([[key,JSON.stringify(original)]]);
 let queue=Promise.resolve(),releaseGet,enteredGet;
 const getEntered=new Promise(resolve=>enteredGet=resolve);
 const getGate=new Promise(resolve=>releaseGet=resolve);
 const kv={
  async get(name){if(pauseKvGet){pauseKvGet=false;enteredGet();await getGate;}return values.get(name)??null;},
  async put(name,value){values.set(name,value);},
  async delete(name){values.delete(name);}
 };
 const storage={
  async get(name){return state.get(name);},
  async transaction(fn){return fn({
   async get(name){return state.get(name);},
   async put(name,value){state.set(name,value);},
   async delete(name){state.delete(name);}
  });}
 };
 const ctx={storage,blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
 const sandbox={Date,Number,String,Boolean,Object,JSON,Array,Math,Response,QUESTIONNAIRE_SESSION_KEYS:Array.from({length:25},(_,i)=>"sesi"+(i+1))};
 vm.runInNewContext("async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 return {
  async run(body){const result=await sandbox.dispatch.call({ctx,env:{ASESMEN_KV:kv}},body);return result instanceof Response?await result.json():result;},
  state,values,getEntered,releaseGet
 };
}
const saveBody=(record=next,expectedUpdatedAt=original.updatedAt)=>({
 type:"client_record_clinical_assessment_review_save",clientId,assessmentId,
 assessmentKey:key,expectedUpdatedAt,record
});

test("examiner review write is accepted through the per-client Durable Object",async()=>{
 const h=harness();
 const result=await h.run(saveBody());
 assert.equal(result.ok,true);
 assert.equal(result.updatedAt,next.updatedAt);
 assert.equal(JSON.parse(h.values.get(key)).review.status,"reviewed_by_examiner");
});

test("examiner review cannot recreate assessment data after client deletion tombstone",async()=>{
 const h=harness({deleted:true});
 const result=await h.run(saveBody());
 assert.deepEqual(JSON.parse(JSON.stringify(result)),{ok:false,reason:"client_deleted"});
 assert.equal(JSON.parse(h.values.get(key)).updatedAt,original.updatedAt);
});

test("concurrent stale examiner review is rejected instead of overwriting the newer revision",async()=>{
 const h=harness();
 const first=await h.run(saveBody(next));
 const stale={...next,updatedAt:"2026-12-20T08:02:00.000Z",review:{status:"draft_for_examiner_review"}};
 const second=await h.run(saveBody(stale,original.updatedAt));
 assert.equal(first.ok,true);
 assert.deepEqual(JSON.parse(JSON.stringify(second)),{ok:false,reason:"assessment_review_conflict"});
 assert.equal(JSON.parse(h.values.get(key)).review.status,"reviewed_by_examiner");
});

test("delete claim queues behind an in-flight examiner review and then fences later writes",async()=>{
 const h=harness({pauseKvGet:true});
 const saving=h.run(saveBody());
 await h.getEntered;
 const deleting=h.run({type:"client_record_delete_claim",clientId,now:2000});
 h.releaseGet();
 const saved=await saving;
 const deleted=await deleting;
 assert.equal(saved.ok,true);
 assert.equal(deleted.ok,true);
 assert.equal(h.state.get("client:deleted").clientId,clientId);
 const late=await h.run(saveBody({...next,updatedAt:"2026-12-20T08:03:00.000Z"},next.updatedAt));
 assert.equal(late.reason,"client_deleted");
});

test("examiner review HTTP handler delegates persistence to the per-client lock",()=>{
 const start=worker.indexOf("async function handleSaveClinicalAssessmentReview(");
 const end=worker.indexOf("\nasync function handleSession25TatRecord(",start);
 const handler=worker.slice(start,end);
 assert.ok(start>=0&&end>start);
 assert.match(handler,/type:"client_record_clinical_assessment_review_save"/);
 assert.match(handler,/expectedUpdatedAt/);
 assert.doesNotMatch(handler,/ASESMEN_KV\.put\(key,JSON\.stringify\(record\)\)/);
});
