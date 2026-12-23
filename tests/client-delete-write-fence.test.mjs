import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const classStart=worker.indexOf("export class ClientAccessLock");
const operationStart=worker.indexOf('if (body.type === "client_record_guarded_put")',classStart);
const operationEnd=worker.indexOf('if (body.type === "client_record_delete_claim")',operationStart);
assert.ok(classStart>=0&&operationStart>classStart&&operationEnd>operationStart);
const operation=worker.slice(operationStart,operationEnd);

function harness({deleted=false,clientExists=true}={}) {
  const values=new Map();
  const writes=[];
  const kv={
    async get(key){return key==="client:CLI-SYNTHETIC"&&clientExists?JSON.stringify({clientId:"CLI-SYNTHETIC"}):null;},
    async put(key,value,options){writes.push({key,value,options});values.set(key,value);}
  };
  const storage={async get(key){return key==="client:deleted"&&deleted?{clientId:"CLI-SYNTHETIC",deletedAt:100}:undefined;}};
  const ctx={storage,async blockConcurrencyWhile(fn){return fn();}};
  const sandbox={Date,JSON,String,Number,Boolean,Array,Object,Response,validClientId:value=>/^[A-Za-z0-9_-]{1,100}$/.test(value)};
  vm.runInNewContext("async function dispatch(body){"+operation+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
  return {dispatch:async body=>{const response=await sandbox.dispatch.call({ctx,env:{ASESMEN_KV:kv}},body);return response instanceof Response?await response.json():response;},writes,values};
}

test("guarded multi-record write persists only for an existing non-deleted client",async()=>{
  const h=harness();
  const result=await h.dispatch({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[
    {key:"adult-clinical-record:CLI-SYNTHETIC:sesi1",value:"record"},
    {key:"assessment-results-source:record:CLI-SYNTHETIC:sesi1",value:"projection"}
  ]});
  assert.equal(result.ok,true);
  assert.equal(result.written,2);
  assert.equal(h.writes.length,2);
});

test("guarded write refuses after deletion tombstone without writing",async()=>{
  const h=harness({deleted:true});
  const result=await h.dispatch({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[
    {key:"clinical-documentation:CLI-SYNTHETIC",value:"record"}
  ]});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"client_deleted");
  assert.equal(h.writes.length,0);
});

test("guarded write refuses when client registry no longer exists",async()=>{
  const h=harness({clientExists:false});
  const result=await h.dispatch({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[
    {key:"clinical-documentation:CLI-SYNTHETIC",value:"record"}
  ]});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"client_not_found");
  assert.equal(h.writes.length,0);
});

test("guarded write rejects cross-client or unapproved KV keys",async()=>{
  const h=harness();
  const result=await h.dispatch({type:"client_record_guarded_put",clientId:"CLI-SYNTHETIC",writes:[
    {key:"clinical-documentation:CLI-OTHER",value:"record"}
  ]});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"invalid_key");
  assert.equal(h.writes.length,0);
});

test("high-risk clinical record handlers use the deletion fence instead of direct KV writes",()=>{
  const checks=[
    ["async function handleSession25TatRecord","async function handleSession25SsctReview"],
    ["async function handleSession25SsctReview","async function handleClientJournal30"],
    ["async function handleSaveClinicalDocumentation","async function handleAllowQuestionnaire"],
    ["async function handleSaveAdultClinicalRecord","// Atomic single-device claim."]
  ];
  for(const [startName,endName] of checks){
    const start=worker.indexOf(startName);
    const end=worker.indexOf(endName,start+startName.length);
    assert.ok(start>=0&&end>start,startName+" boundaries");
    const block=worker.slice(start,end);
    assert.ok(block.includes("persistClientRecordsGuarded"),startName+" must use guarded persistence");
    assert.ok(!block.includes("env.ASESMEN_KV.put("),startName+" must not write directly to KV");
  }
});
