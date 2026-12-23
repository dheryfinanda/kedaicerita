import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const worker = fs.readFileSync("worker.js", "utf8");
const start = worker.indexOf("async function handleDeleteClient(");
const end = worker.indexOf("\nasync function handleClientRetention(", start);
assert.ok(start >= 0 && end > start, "client deletion handler must exist");
const handlerSource = worker.slice(start, end);
const helperStart = worker.indexOf("async function deleteClientPhoneIndexes(");
const helperEnd = worker.indexOf("\nasync function handleDeleteClient(",helperStart);
assert.ok(helperStart >= 0 && helperEnd > helperStart, "phone index cleanup helper must exist");
const helperSource = worker.slice(helperStart,helperEnd);

test("client deletion removes two-session assessment records, hashed invitations and session 25 archives", async () => {
  const clientId = "CLI-DELETE-TEST";
  const values = new Map([
    ["client:" + clientId, JSON.stringify({clientId, clientName:"Synthetic Client"})],
    ["clinical-assessment:" + clientId + ":assessment-001", JSON.stringify({clientId,status:"completed",answers:{Q1:1},consent:{signatureDataUrl:"data:image/png;base64,AA=="}})],
    ["clinical-assessment:" + clientId + ":assessment-002", JSON.stringify({clientId,status:"draft",answers:{Q1:0}})],
    ["clinical-assessment-link:hashed-invitation-001", JSON.stringify({clientId,assessmentId:"assessment-001"})],
    ["clinical-assessment-link:hashed-invitation-other", JSON.stringify({clientId:"CLI-OTHER",assessmentId:"assessment-003"})],
    ["session25-tat:" + clientId, JSON.stringify({clientId,slots:[]})],
    ["session25-ssct-review:" + clientId, JSON.stringify({clientId,review:"synthetic"})],
    ["drawing-link:hashed-drawing-001", JSON.stringify({clientId,status:"submitted"})],
    ["drawing-link:hashed-drawing-other", JSON.stringify({clientId:"CLI-OTHER",status:"submitted"})],
    ["drawing-result:" + clientId + ":drawing-session-001", JSON.stringify({clientId,sessionId:"drawing-session-001",photos:{htp:"drawing/"+clientId+"/drawing-session-001/htp.jpg"}})],
    ["drawing-analysis:" + clientId + ":drawing-session-001", JSON.stringify({clientId,sessionId:"drawing-session-001",analysis:{status:"done"}})],
    ["assessment-results-source:record:" + clientId + ":sesi1", JSON.stringify({clientId,sessionKey:"sesi1"})],
    ["assessment-results-source:summary:" + clientId, JSON.stringify({clientId,source:"summary"})],
    ["journal:push:" + clientId, JSON.stringify({clientId,subscription:{endpoint:"https://push.example"}})],
    ["journal:reminder:" + clientId, JSON.stringify({clientId,enabled:true})],
    ["journal:notification-settings:" + clientId, JSON.stringify({clientId,pushEnabled:true})],
    ["journal:messages:" + clientId, JSON.stringify([{id:"synthetic-message"}])],
    ["telehealth-session:TELEHEALTHSESSION000000000000", JSON.stringify({clientId,sessionId:"TELEHEALTHSESSION000000000000",status:"active"})],
    ["telehealth-session:TELEHEALTHOTHER000000000000", JSON.stringify({clientId:"CLI-OTHER",sessionId:"TELEHEALTHOTHER000000000000",status:"active"})]
  ]);
  const deleted = [];
  const r2Objects = new Set([
    "drawing/" + clientId + "/drawing-session-001/htp.jpg",
    "drawing/CLI-OTHER/drawing-session-002/htp.jpg"
  ]);
  const deletedR2 = [];
  const sandbox = {
    Date, JSON, String, Array, Object, URL,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>typeof value==="string" && /^[A-Z0-9-]+$/.test(value),
    callClientAccessLock:async(_name,_env,operation)=>operation?.type==="revoke"?({ok:true,revoked:true}):({ok:true,deleted:true}),
    callReportEditLock:async()=>({ok:true,deleted:true}),
    hivPsychosocialApi:{deleteClientRecords:async()=>{}},
    jsonResponse:(body,status=200)=>({body,status}),
    console:{error:()=>{}}
  };
  vm.runInNewContext(helperSource + "\n" + handlerSource + "\nglobalThis.invoke = handleDeleteClient;", sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>values.has(key)?values.get(key):null,
    put:async(key,value)=>{values.set(key,value);},
    delete:async key=>{deleted.push(key);values.delete(key);},
    list:async({prefix})=>({keys:[...values.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),list_complete:true})
  },DRAWING_PHOTOS:{
    list:async({prefix})=>({objects:[...r2Objects].filter(key=>key.startsWith(prefix)).map(key=>({key})),truncated:false}),
    delete:async key=>{deletedR2.push(key);r2Objects.delete(key);}
  }};
  const request = {};
  const url = new URL("https://internal.test/api/client?clientId="+encodeURIComponent(clientId));
  const result = await sandbox.invoke(request,url,env);
  assert.equal(result.status,200);
  assert.equal(result.body.deleted,true);
  for (const key of [
    "client:"+clientId,
    "clinical-assessment:"+clientId+":assessment-001",
    "clinical-assessment:"+clientId+":assessment-002",
    "clinical-assessment-link:hashed-invitation-001",
    "session25-tat:"+clientId,
    "session25-ssct-review:"+clientId,
    "drawing-result:"+clientId+":drawing-session-001",
    "drawing-analysis:"+clientId+":drawing-session-001",
    "assessment-results-source:record:"+clientId+":sesi1",
    "assessment-results-source:summary:"+clientId,
    "journal:push:"+clientId,
    "journal:reminder:"+clientId,
    "journal:notification-settings:"+clientId,
    "journal:messages:"+clientId,
    "telehealth-session:TELEHEALTHSESSION000000000000"
  ]) assert.equal(values.has(key),false,key+" should be deleted");
  assert.equal(values.has("clinical-assessment-link:hashed-invitation-other"),true,"another client's invitation must remain");
  assert.equal(values.has("drawing-link:hashed-drawing-other"),true,"another client's drawing invitation must remain");
  assert.equal(values.has("telehealth-session:TELEHEALTHOTHER000000000000"),true,"another client's telehealth session must remain");
  assert.equal(r2Objects.has("drawing/" + clientId + "/drawing-session-001/htp.jpg"),false,"client HTP photo must be deleted from R2");
  assert.equal(r2Objects.has("drawing/CLI-OTHER/drawing-session-002/htp.jpg"),true,"another client's HTP photo must remain");
  assert.deepEqual(deletedR2,["drawing/" + clientId + "/drawing-session-001/htp.jpg"]);
});

test("unreadable assessment invitation blocks deletion instead of reporting false success", async () => {
  const clientId = "CLI-DELETE-TEST";
  const values = new Map([
    ["client:"+clientId, JSON.stringify({clientId})],
    ["clinical-assessment-link:hashed-bad","{invalid-json"]
  ]);
  const sandbox = {
    Date, JSON, String, Array, Object, URL,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>value===clientId,
    callClientAccessLock:async()=>({ok:true}),
    callReportEditLock:async()=>({ok:true,deleted:true}),
    hivPsychosocialApi:{deleteClientRecords:async()=>{}},
    jsonResponse:(body,status=200)=>({body,status}),
    console:{error:()=>{}}
  };
  vm.runInNewContext(helperSource + "\n" + handlerSource + "\nglobalThis.invoke = handleDeleteClient;", sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>values.has(key)?values.get(key):null,
    put:async(key,value)=>{values.set(key,value);},
    delete:async key=>{values.delete(key);},
    list:async({prefix})=>({keys:[...values.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),list_complete:true})
  }};
  const result = await sandbox.invoke({},new URL("https://internal.test/api/client?clientId="+clientId),env);
  assert.equal(result.status,503);
  assert.equal(values.has("client:"+clientId),true,"client registry must remain available for retry");
});


test("unreadable questionnaire invitation blocks client deletion and preserves client registry", async () => {
  const clientId = "CLI-DELETE-TEST";
  const values = new Map([
    ["client:" + clientId, JSON.stringify({clientId})],
    ["questionnaire-link:hashed-legacy-invitation", "{invalid-json"]
  ]);
  const sandbox = {
    Date, JSON, String, Array, Object, URL,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1","sesi2","sesi3"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>value===clientId,
    callClientAccessLock:async()=>({ok:true}),
    callReportEditLock:async()=>({ok:true,deleted:true}),
    hivPsychosocialApi:{deleteClientRecords:async()=>{}},
    jsonResponse:(body,status=200)=>({body,status}),
    console:{error:()=>{}}
  };
  vm.runInNewContext(helperSource + "\n" + handlerSource + "\nglobalThis.invoke = handleDeleteClient;", sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>values.has(key)?values.get(key):null,
    put:async(key,value)=>{values.set(key,value);},
    delete:async key=>{values.delete(key);},
    list:async({prefix})=>({keys:[...values.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),list_complete:true})
  }};
  const result = await sandbox.invoke({},new URL("https://internal.test/api/client?clientId="+clientId),env);
  assert.equal(result.status,503);
  assert.equal(values.has("client:"+clientId),true,"client registry must remain for retry");
  assert.equal(values.has("questionnaire-link:hashed-legacy-invitation"),true,"unreadable invitation must not be silently skipped");
});


test("client deletion stops safely when questionnaire-link KV pagination cursor stalls", async () => {
  const clientId = "CLI-DELETE-CURSOR";
  const values = new Map([["client:" + clientId, JSON.stringify({clientId})]]);
  let listCalls = 0;
  const sandbox = {
    Date, JSON, String, Array, Object, URL,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>value===clientId,
    callClientAccessLock:async(_name,_env,operation)=>operation?.type==="revoke"?({ok:true,revoked:true}):({ok:true}),
    callReportEditLock:async()=>({ok:true,deleted:true}),
    hivPsychosocialApi:{deleteClientRecords:async()=>{}},
    jsonResponse:(body,status=200)=>({body,status}),
    console:{error:()=>{}}
  };
  vm.runInNewContext(helperSource + "\n" + handlerSource + "\nglobalThis.invoke = handleDeleteClient;", sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>values.has(key)?values.get(key):null,
    put:async(key,value)=>{values.set(key,value);},
    delete:async key=>{values.delete(key);},
    list:async({prefix})=>{
      if(prefix==="questionnaire-link:"){
        listCalls+=1;
        return {keys:[],list_complete:false,cursor:"stalled-cursor"};
      }
      return {keys:[],list_complete:true};
    }
  },DRAWING_PHOTOS:{list:async()=>({objects:[],truncated:false}),delete:async()=>{}}};
  const result=await sandbox.invoke({},new URL("https://internal.test/api/client?clientId="+clientId),env);
  assert.equal(listCalls,2,"the repeated cursor is detected on the next page");
  assert.equal(result.status,503);
  assert.equal(values.has("client:"+clientId),true,"client registry remains available for a safe retry");
});


test("client deletion preserves malformed identity index instead of deleting unknown client mappings", async () => {
  const clientId = "CLI-DELETE-IDENTITY";
  const indexKey = "client-identity-name:synthetic-hash";
  const values = new Map([
    ["client:" + clientId, JSON.stringify({clientId})],
    [indexKey, JSON.stringify({clientIds:"not-an-array",updatedAt:"synthetic"})]
  ]);
  const sandbox = {
    Date, JSON, String, Array, Object, URL,
    QUESTIONNAIRE_SESSION_KEYS:["sesi1"],
    authenticateCounselor:async()=>({user:"synthetic-reviewer",role:"counselor"}),
    validClientId:value=>value===clientId,
    callClientAccessLock:async()=>({ok:true}),
    callReportEditLock:async()=>({ok:true,deleted:true}),
    hivPsychosocialApi:{deleteClientRecords:async()=>{}},
    jsonResponse:(body,status=200)=>({body,status}),
    console:{error:()=>{}}
  };
  vm.runInNewContext(helperSource + "\n" + handlerSource + "\nglobalThis.invoke = handleDeleteClient;", sandbox);
  const env = {ASESMEN_KV:{
    get:async key=>values.has(key)?values.get(key):null,
    put:async(key,value)=>{values.set(key,value);},
    delete:async key=>{values.delete(key);},
    list:async({prefix})=>({keys:[...values.keys()].filter(key=>key.startsWith(prefix)).map(name=>({name})),list_complete:true})
  },DRAWING_PHOTOS:{list:async()=>({objects:[],truncated:false}),delete:async()=>{}}};
  const result = await sandbox.invoke({},new URL("https://internal.test/api/client?clientId="+clientId),env);
  assert.equal(result.status,503,"invalid identity index must stop destructive cleanup");
  assert.equal(values.has(indexKey),true,"unknown identity mappings must not be deleted");
  assert.equal(values.has("client:"+clientId),true,"client registry must remain available for retry");
});
