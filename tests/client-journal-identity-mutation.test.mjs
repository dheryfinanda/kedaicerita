import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker=fs.readFileSync("worker.js","utf8");
const handlerStart=worker.indexOf("async function handleClientJournal30(");
const handlerEnd=worker.indexOf("\nasync function handleJournalAiSummaryConsent(",handlerStart);
const handler=worker.slice(handlerStart,handlerEnd);
const classStart=worker.indexOf("export class ClientAccessLock");
const permissionStart=worker.indexOf('if (body.type === "client_record_permission_update")',classStart);
const journalStart=worker.indexOf('if (body.type === "journal_entry_mutation")',permissionStart);
const journalEnd=worker.indexOf('if (body.type === "journal_ai_summary_consent_update")',journalStart);
assert.ok(handlerStart>=0&&handlerEnd>handlerStart);
assert.ok(permissionStart>classStart&&journalStart>permissionStart&&journalEnd>journalStart);
const operations=worker.slice(permissionStart,journalEnd);
function normalizeClientIdentityName(value){
 return String(value||"").normalize("NFKC").replace(/[\u200B-\u200D\u2060\uFEFF]/g,"").replace(/\p{Cf}/gu,"").trim().replace(/\s+/gu," ").toLocaleLowerCase("id-ID");
}
function harness(initial){
 const values=new Map(Object.entries(initial||{}).map(([k,v])=>[k,JSON.stringify(v)]));
 let queue=Promise.resolve();
 const kv={async get(k){return values.has(k)?values.get(k):null;},async put(k,v){values.set(k,v);}};
 const ctx={storage:{async get(){return undefined;}},blockConcurrencyWhile(fn){const next=queue.then(fn);queue=next.catch(()=>{});return next;}};
 const sandbox={Date,JSON,String,Array,Object,Number,Math,Response,normalizeClientIdentityName,QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3","sesi4"]};
 vm.runInNewContext("async function dispatch(body){"+operations+"return {ok:false,reason:'unhandled'};}globalThis.dispatch=dispatch;",sandbox);
 const instance={ctx,env:{ASESMEN_KV:kv}};
 return {async run(body){const r=await sandbox.dispatch.call(instance,body);return r instanceof Response?await r.json():r;},
  read(k){const raw=values.get(k);return raw?JSON.parse(raw):null;}};
}
const baseClient=()=>({clientId:"CLI-SYNTHETIC",clientName:"",lockedByName:false,allowedQuestionnaires:{lgbtqHivAwareness:false,hivResearch:false},completedSessions:["sesi1"]});
const journalEntry={day_number:1,date:"2026-12-19",submitted_at:"2026-12-19T10:00:00.000Z",observation_metrics:{distress_or_mood_scale:5},counseling_reflection:{reflection_text:"synthetic"}};
const journalArgs=(name="Synthetic Client")=>({type:"journal_entry_mutation",clientId:"CLI-SYNTHETIC",day:1,mode:"entry",entry:journalEntry,clientName:name,schemaVersion:"1.1.0",startDate:"2026-12-19",durationDays:30,now:Date.parse("2026-12-19T10:00:00Z")});

test("journal handler no longer writes a stale client aggregate snapshot",()=>{
 assert.equal(handler.includes("ASESMEN_KV.put(clientKey"),false);
 assert.equal(handler.includes('ASESMEN_KV.put("client:'),false);
 assert.match(handler,/type:"journal_entry_mutation"/);
});

test("journal identity and entry save serialize with a concurrent permission update",async()=>{
 const h=harness({"client:CLI-SYNTHETIC":baseClient()});
 const [journal,permission]=await Promise.all([
  h.run(journalArgs()),
  h.run({type:"client_record_permission_update",clientId:"CLI-SYNTHETIC",permissionType:"questionnaire",questionnaireKey:"hivResearch",enabled:true,now:Date.now()})
 ]);
 assert.equal(journal.ok,true,JSON.stringify(journal));
 assert.equal(permission.ok,true,JSON.stringify(permission));
 const client=h.read("client:CLI-SYNTHETIC");
 assert.equal(client.clientName,"Synthetic Client");
 assert.equal(client.lockedByName,true);
 assert.equal(client.allowedQuestionnaires.hivResearch,true);
 assert.deepEqual(client.completedSessions,["sesi1"]);
 assert.equal(h.read("journal30:CLI-SYNTHETIC").entries["1"].counseling_reflection.reflection_text,"synthetic");
});

test("locked client identity rejects a mismatched journal name without writing journal",async()=>{
 const h=harness({"client:CLI-SYNTHETIC":{...baseClient(),clientName:"Correct Synthetic Name",lockedByName:true}});
 const result=await h.run(journalArgs("Wrong Synthetic Name"));
 assert.equal(result.ok,false);
 assert.equal(result.reason,"identity_mismatch");
 assert.equal(h.read("journal30:CLI-SYNTHETIC"),null);
 assert.equal(h.read("client:CLI-SYNTHETIC").clientName,"Correct Synthetic Name");
});

test("legacy journal data and examiner fields survive a client entry mutation",async()=>{
 const existing={client_id:"CLI-SYNTHETIC",entries:{"1":{day_number:1,practitioner_feedback:{has_feedback:true,client_reply_note:"reply"},private_examiner_observation:{behavioral_note:"private"}}}};
 const h=harness({"client:CLI-SYNTHETIC":baseClient(),"journal30:CLI-SYNTHETIC":existing});
 const result=await h.run(journalArgs());
 assert.equal(result.ok,true);
 const entry=h.read("journal30:CLI-SYNTHETIC").entries["1"];
 assert.equal(entry.practitioner_feedback.client_reply_note,"reply");
 assert.equal(entry.private_examiner_observation.behavioral_note,"private");
});
