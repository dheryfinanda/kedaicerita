import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const handlerStart=worker.indexOf("async function handleClientRetention(");
const handlerEnd=worker.indexOf("\nasync function ",handlerStart+30);
assert.ok(handlerStart>=0 && handlerEnd>handlerStart,"client retention handler must exist");
const handler=worker.slice(handlerStart,handlerEnd);
const doStart=worker.indexOf("export class ClientAccessLock");
const anonymizeStart=worker.indexOf('if (body.type === "client_record_anonymize")',doStart);
const shareStart=worker.indexOf('if (body.type === "client_record_share_update")',anonymizeStart);
const permissionStart=worker.indexOf('if (body.type === "client_record_permission_update")',shareStart);
const journalStart=worker.indexOf('if (body.type === "journal_entry_mutation")',permissionStart);
assert.ok(anonymizeStart>doStart && shareStart>anonymizeStart,"anonymization DO operation must exist");
assert.ok(permissionStart>shareStart && journalStart>permissionStart,"permission DO operation must exist");
const operations=worker.slice(anonymizeStart,shareStart)+worker.slice(permissionStart,journalStart);

function harness(initial,options={}) {
  const values=new Map([["client:CLI-SYNTHETIC",JSON.stringify(initial)],...Object.entries(options.sideEffects||{})]);
  let queue=Promise.resolve();
  let failedPut=false;
  const kv={
    async get(key){return values.has(key)?values.get(key):null;},
    async put(key,value){
      if(options.failPutOnceKey===key&&!failedPut){failedPut=true;throw new Error("SYNTHETIC_KV_PUT_FAILURE");}
      values.set(key,value);
    },
    async delete(key){values.delete(key);}
  };
  const summary={entry:{summary:{header_meta:{client_display_name:"Synthetic Name"}}},revision:1};
  const ctx={storage:{async get(){return options.deleted?{clientId:"CLI-SYNTHETIC",deletedAt:1}:undefined;}},blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
  const sandbox={Date,JSON,String,Array,Object,Number,Math,Response,
    callReportEditLock:async(_clientId,_section,_env,operation)=>{
      if(operation.type==="client_summary_load") return options.summaryMissing?null:summary;
      if(operation.type==="client_summary_save") {
        if(options.summaryFail) return {ok:false};
        summary.entry={summary:operation.summary};summary.revision+=1;
        return {ok:true,entry:summary.entry,revision:summary.revision};
      }
      return {ok:false};
    }};
  vm.runInNewContext("async function dispatch(body) { "+operations+" return {ok:false,reason:'unhandled'}; } globalThis.dispatch=dispatch;",sandbox);
  const instance={ctx,env:{ASESMEN_KV:kv}};
  return {
    async run(body){const result=await sandbox.dispatch.call(instance,body);return result instanceof Response?await result.json():result;},
    read(){return JSON.parse(values.get("client:CLI-SYNTHETIC"));},
    values,summary
  };
}

const initialRecord=()=>({
  clientId:"CLI-SYNTHETIC",
  clientName:"Synthetic Name",
  lockedByName:true,
  allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},
  completedSessions:["sesi1"],
  consentLog:{clientNameAtConsent:"Synthetic Name",signedAt:"2026-12-01T00:00:00.000Z"},
  submissions:{
    sesi1:{completed:true,meta:{clientName:"Synthetic Name",identity:{fullName:"Synthetic Name",age:"30"}},answers:{Q1:1},savedAt:"2026-12-01T00:00:00.000Z"}
  },
  aiConsentsBySession:{sesi1:{clientNameAtConsent:"Synthetic Name",accepted:true}},
  lgbtqAffirmative:{clientConsent:{clientName:"Synthetic Name",accepted:true},notes:"Keep clinical notes unchanged"},
  otherConcurrentField:{revision:7}
});

test("retention handler delegates client aggregate writes and does not write stale snapshots",()=>{
  assert.match(handler,/type:"client_record_anonymize"/);
  assert.match(handler,/type:"client_record_share_update"/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\(key,JSON\.stringify\(record\)\)/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\(profileKey/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\(["\x27]notifications:recent/);
  assert.doesNotMatch(handler,/ASESMEN_KV\.put\(["']client:/);
});

test("anonymization serializes profile, notifications, summary and aggregate against concurrent permission changes",async()=>{
  const profileKey="clinical-profile:CLI-SYNTHETIC";
  const notificationKey="notifications:recent";
  const h=harness(initialRecord(),{sideEffects:{
    [profileKey]:JSON.stringify({identity:{fullName:"Synthetic Name",initials:"SN"}}),
    [notificationKey]:JSON.stringify([{clientId:"CLI-SYNTHETIC",sessionKey:"sesi1",body:"Synthetic Name selesai."},{clientId:"CLI-OTHER",body:"Other client"}]),
    "ai-journal-summary:CLI-SYNTHETIC":JSON.stringify({summary:"synthetic"})
  }});
  const [anonymized,permission]=await Promise.all([
    h.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.parse("2026-12-19T12:00:00.000Z")}),
    h.run({type:"client_record_permission_update",clientId:"CLI-SYNTHETIC",permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true,now:Date.parse("2026-12-19T12:00:01.000Z")})
  ]);
  assert.equal(anonymized.ok,true);
  assert.equal(permission.ok,true);
  const record=h.read();
  assert.equal(record.clientName,"Klien Anonim");
  assert.equal(record.consentLog.clientNameAtConsent,"Klien Anonim");
  assert.equal(record.submissions.sesi1.meta.clientName,"Klien Anonim");
  assert.equal(record.submissions.sesi1.meta.identity.fullName,"Klien Anonim");
  assert.equal(record.submissions.sesi1.meta.identity.age,"30");
  assert.equal(record.aiConsentsBySession.sesi1.clientNameAtConsent,"Klien Anonim");
  assert.equal(record.lgbtqAffirmative.clientConsent.clientName,"Klien Anonim");
  assert.equal(record.lgbtqAffirmative.notes,"Keep clinical notes unchanged");
  assert.equal(record.allowedQuestionnaires.hivResearch,true);
  assert.deepEqual(record.completedSessions,["sesi1"]);
  assert.deepEqual(record.otherConcurrentField,{revision:7});
  assert.equal(record.anonymizedAt,"2026-12-19T12:00:00.000Z");
  assert.equal(JSON.parse(h.values.get(profileKey)).identity.fullName,"Klien Anonim");
  const notifications=JSON.parse(h.values.get(notificationKey));
  assert.equal(notifications[0].clientName,"Klien Anonim");
  assert.equal(notifications[1].clientId,"CLI-OTHER");
  assert.equal(JSON.parse(h.values.get("client-psychological-summary:CLI-SYNTHETIC")).summary.header_meta.client_display_name,"Klien Anonim");
  assert.equal(h.values.has("ai-journal-summary:CLI-SYNTHETIC"),false);
});


test("deletion tombstone blocks anonymization before any related-key side effect",async()=>{
  const profileKey="clinical-profile:CLI-SYNTHETIC";
  const notificationKey="notifications:recent";
  const h=harness(initialRecord(),{deleted:true,sideEffects:{
    [profileKey]:JSON.stringify({identity:{fullName:"Synthetic Name"}}),
    [notificationKey]:JSON.stringify([{clientId:"CLI-SYNTHETIC",body:"Synthetic Name"}])
  }});
  const result=await h.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.now()});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"client_deleted");
  assert.equal(JSON.parse(h.values.get(profileKey)).identity.fullName,"Synthetic Name");
  assert.equal(JSON.parse(h.values.get(notificationKey))[0].body,"Synthetic Name");
  assert.equal(h.read().clientName,"Synthetic Name");
});

test("summary synchronization failure stops anonymization and preserves client registry",async()=>{
  const h=harness(initialRecord(),{summaryFail:true});
  const result=await h.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.now()});
  assert.equal(result.ok,false);
  assert.equal(result.reason,"summary_sync_failed");
  assert.equal(h.read().clientName,"Synthetic Name");
});

test("anonymization fails closed on malformed aggregate data and missing clients",async()=>{
  const malformed=harness({...initialRecord(),submissions:[]});
  const rejected=await malformed.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.now()});
  assert.equal(rejected.ok,false);
  assert.equal(rejected.reason,"invalid_client_record");
  assert.equal(malformed.read().clientName,"Synthetic Name");
  const missing=harness(initialRecord());
  const absent=await missing.run({type:"client_record_anonymize",clientId:"CLI-MISSING",now:Date.now()});
  assert.equal(absent.ok,false);
  assert.equal(absent.reason,"client_not_found");
});


test("share TTL mutation serializes share metadata and client expiry behind the deletion fence",()=>{
  const doStart=worker.indexOf("export class ClientAccessLock");
  const shareStart=worker.indexOf('if (body.type === "client_record_share_update")',doStart);
  const permissionStart=worker.indexOf('if (body.type === "client_record_permission_update")',shareStart);
  assert.ok(shareStart>doStart && permissionStart>shareStart,"share update DO operation must exist");
  const shareOperation=worker.slice(shareStart,permissionStart);
  assert.match(shareOperation,/this\.ctx\.storage\.get\("client:deleted"\)/);
  assert.match(shareOperation,/this\.ctx\.storage\.get\("active"\)/);
  assert.match(shareOperation,/kv\.put\(shareKey, JSON\.stringify\(share\)/);
  assert.match(shareOperation,/kv\.put\(key, JSON\.stringify\(record\)\)/);
  assert.match(shareOperation,/share_token_mismatch/);
  const ttlBranch=handler.slice(handler.indexOf('action==="set_ttl"'),handler.indexOf('action==="save_clinical_packet"'));
  assert.match(ttlBranch,/type:"client_record_share_update"/);
  assert.doesNotMatch(ttlBranch,/ASESMEN_KV\.put\(shareKey/);
  const createStart=worker.indexOf("async function handleCreateClientShare(");
  const createEnd=worker.indexOf("\nasync function ",createStart+30);
  const createHandler=worker.slice(createStart,createEnd);
  assert.match(createHandler,/type:"client_record_share_update"[\s\S]*tokenHash/);
  assert.doesNotMatch(createHandler,/ASESMEN_KV\.put\("client-share:"/);
});


test("anonymization partial KV failure is retryable and converges without restoring identifiers",async()=>{
  const profileKey="clinical-profile:CLI-SYNTHETIC";
  const notificationKey="notifications:recent";
  const h=harness(initialRecord(),{failPutOnceKey:notificationKey,sideEffects:{
    [profileKey]:JSON.stringify({identity:{fullName:"Synthetic Name",initials:"SN"}}),
    [notificationKey]:JSON.stringify([{clientId:"CLI-SYNTHETIC",sessionKey:"sesi1",body:"Synthetic Name selesai."}]),
    "ai-journal-summary:CLI-SYNTHETIC":JSON.stringify({summary:"synthetic"})
  }});
  const first=await h.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.parse("2026-12-19T12:00:00.000Z")});
  assert.equal(first.ok,false);
  assert.equal(first.reason,"storage_unavailable");
  assert.equal(JSON.parse(h.values.get(profileKey)).identity.fullName,"Klien Anonim");
  assert.equal(h.read().clientName,"Synthetic Name");
  const retry=await h.run({type:"client_record_anonymize",clientId:"CLI-SYNTHETIC",now:Date.parse("2026-12-19T12:00:01.000Z")});
  assert.equal(retry.ok,true);
  assert.equal(h.read().clientName,"Klien Anonim");
  assert.equal(JSON.parse(h.values.get(profileKey)).identity.fullName,"Klien Anonim");
  assert.equal(JSON.parse(h.values.get(notificationKey))[0].clientName,"Klien Anonim");
  assert.equal(JSON.parse(h.values.get("client-psychological-summary:CLI-SYNTHETIC")).summary.header_meta.client_display_name,"Klien Anonim");
  assert.equal(h.values.has("ai-journal-summary:CLI-SYNTHETIC"),false);
});
