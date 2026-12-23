import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createDrawingSessionApi, dispatchDrawingPhotoCleanup } from "../drawing-session-worker.js";


function makeHarness(options = {}) {
  const kv = new Map();
  const objects = new Map();
  const notifications = [];
  const audits = [];
  const pending = [];
  const drawingClaims = new Map();
  const drawingFences = new Map();
  const drawingDeletedClients = new Set();
  const auditOperations = new Map();
  let failDrawingReviewPut = false;
  let failPhotoDelete = Boolean(options.photoDeleteFailure);
  let failPhotoPutAfterStore = Boolean(options.photoPutAfterStoreFailure);
  let failAudit = Boolean(options.auditFailure);
  let failAuditCommit = Boolean(options.auditCommitFailure);
  const callClientAccessLock = async (key,_env,operation)=>{
      const current=drawingClaims.get(key);
      if(operation.type==="drawing_review_claim"){
        if(drawingDeletedClients.has(key))return {ok:false,reason:"client_deleted"};
        const now=Number(operation.now)||Date.now();
        if(current&&current.reviewStatus==="processing"&&current.reviewLeaseUntil>now)return {ok:false,reason:"review_in_progress"};
        const fencingToken=(drawingFences.get(key)||0)+1;
        drawingFences.set(key,fencingToken);
        const leaseUntil=now+300000;
        drawingClaims.set(key,{reviewStatus:"processing",reviewSessionId:operation.sessionId,reviewer:operation.reviewer,reviewFencingToken:fencingToken,reviewLeaseUntil:leaseUntil});
        return {ok:true,fencingToken,leaseUntil};
      }
      if(operation.type==="drawing_review_renew"){
        if(drawingDeletedClients.has(key))return {ok:false,reason:"client_deleted"};
        const now=Number(operation.now)||Date.now();
        if(!current||current.reviewStatus!=="processing"||current.reviewSessionId!==operation.sessionId||
          current.reviewer!==operation.reviewer||current.reviewFencingToken!==Number(operation.fencingToken)||current.reviewLeaseUntil<=now)
          return {ok:false,reason:"stale_review_lease"};
        const leaseUntil=now+300000;
        drawingClaims.set(key,{...current,reviewLeaseUntil:leaseUntil});
        return {ok:true,fencingToken:current.reviewFencingToken,leaseUntil};
      }
      if(operation.type==="drawing_review_release"){
        if(current&&current.reviewStatus==="processing"&&current.reviewSessionId===operation.sessionId&&
          current.reviewer===operation.reviewer&&current.reviewFencingToken===Number(operation.fencingToken)){
          drawingClaims.delete(key);
        }
        return {ok:true};
      }
      if(operation.type==="drawing_client_deleted_check")return {ok:true,deleted:drawingDeletedClients.has(key)};
      if(operation.type==="drawing_client_delete_claim"){
        if(current&&current.status==="processing"&&current.leaseUntil>Date.now())return {ok:false,reason:"submission_in_progress"};
        if(current&&current.reviewStatus==="processing"&&current.reviewLeaseUntil>Date.now())return {ok:false,reason:"review_in_progress"};
        drawingDeletedClients.add(key);drawingClaims.delete(key);return {ok:true,deleted:true};
      }
      if(operation.type==="drawing_submission_record_persist"){
        if(drawingDeletedClients.has(key))return {ok:false,reason:"client_deleted"};
        const state=drawingClaims.get(key),now=Number(operation.now)||Date.now();
        if(!state||state.status!=="processing"||state.sessionId!==operation.sessionId||state.leaseUntil<=now)return {ok:false,reason:"submission_lease_stale"};
        if(operation.recordKey!=="drawing-result:"+key+":"+operation.sessionId)return {ok:false,reason:"invalid_record"};
        kv.set(operation.recordKey,JSON.stringify(operation.record));
        if(operation.mode==="initial")kv.set(operation.linkKey,JSON.stringify(operation.linkRecord));
        return {ok:true};
      }
      if(operation.type==="drawing_submit_claim"){
        if(drawingDeletedClients.has(key))return {ok:false,reason:"client_deleted"};
        if(current&&current.status==="completed")return {ok:false,reason:"completed"};
        if(current&&current.status==="processing"&&current.leaseUntil>Date.now())return {ok:false,reason:"processing"};
        drawingClaims.set(key,{status:"processing",sessionId:operation.sessionId,leaseUntil:Date.now()+300000});
        return {ok:true};
      }
      if(operation.type==="drawing_submit_complete"){
        if(!current||current.status!=="processing"||current.sessionId!==operation.sessionId)return {ok:false};
        drawingClaims.set(key,{status:"completed",sessionId:operation.sessionId});return {ok:true};
      }
      if(operation.type==="drawing_submit_release"){
        if(current&&current.status==="processing"&&current.sessionId===operation.sessionId)drawingClaims.delete(key);
        return {ok:true};
      }
      return {ok:false};
  };
  const actorFor = request => {
    const auth = request.headers.get("Authorization");
    if (auth === "Bearer psychologist") return { role:"psychologist", user:"psych-1", name:"Psikolog Uji" };
    if (auth === "Bearer psychiatrist") return { role:"psychiatrist", user:"psy-1", name:"Psikiater Uji" };
    if (auth === "Bearer counselor") return { role:"counselor", user:"owner", name:"Konselor Uji" };
    return null;
  };
  const api = createDrawingSessionApi({
    jsonResponse:(body,status=200)=>({body,status}),
    readJson:async request=>({body:await request.json()}),
    authenticateCounselor:async request=>actorFor(request),
    validClientId:value=>/^[A-Za-z0-9_-]{1,100}$/.test(String(value||"")),
    sha256Hex:async value=>createHash("sha256").update(value).digest("hex"),
    notifyCounselorOfEvent:async (_env,details)=>{notifications.push(details);},
    appendClinicalAudit:async (_env,clientId,actor,event,details,operationId)=>{
      if(failAudit || (failAuditCommit && ["review_committed","submit_drawing_session_committed"].includes(event)))throw new Error("synthetic audit outage");
      if(operationId && auditOperations.has(operationId))return {ok:true,alreadyApplied:true,sequence:auditOperations.get(operationId)};
      const sequence=audits.length+1;
      audits.push({clientId,actor,event,details,operationId,sequence});
      if(operationId)auditOperations.set(operationId,sequence);
      return {ok:true,sequence};
    },
    callClientAccessLock,
  });
  const env={
    ASESMEN_KV:{
      get:async key=>kv.get(key)||null,
      put:async(key,value)=>{
        if(failDrawingReviewPut && key.startsWith("drawing-result:")){failDrawingReviewPut=false;throw new Error("synthetic KV outage");}
        kv.set(key,String(value));
      },
      delete:async key=>kv.delete(key),
      list:async({prefix,limit=100,cursor})=>{
        const names=Array.from(kv.keys()).filter(key=>key.startsWith(prefix)).sort();
        const start=cursor?Number(cursor):0;
        const keys=names.slice(start,start+limit).map(name=>({name}));
        const next=start+keys.length;
        return {keys,list_complete:next>=names.length,cursor:next<names.length?String(next):undefined};
      }
    },
    DRAWING_PHOTOS:{
      put:async(key,stream,options)=>{
        const bytes=await new Response(stream).arrayBuffer();
        objects.set(key,{bytes,contentType:options?.httpMetadata?.contentType||"application/octet-stream"});
        if(failPhotoPutAfterStore){failPhotoPutAfterStore=false;throw new Error("synthetic R2 acknowledgement loss");}
      },
      get:async key=>{
        const stored=objects.get(key);if(!stored)return null;
        return {body:new Response(stored.bytes).body,size:stored.bytes.byteLength,httpMetadata:{contentType:stored.contentType}};
      },
      delete:async key=>{if(failPhotoDelete)throw new Error("synthetic R2 delete outage");objects.delete(key)}
    }
  };
  kv.set("client:CLIENT-1",JSON.stringify({clientId:"CLIENT-1",clientName:"Klien Uji"}));
  kv.set("counselor:profile",JSON.stringify({name:"Konselor Uji",whatsapp:"6281234567890"}));
  const ctx={waitUntil:promise=>pending.push(promise)};
  const call=async(path,options={})=>{
    const request=new Request("https://app.test"+path,options);
    const url=new URL(request.url);
    return api.handle(request,url,env,ctx);
  };
  const createLink=async()=>{
    const result=await call("/api/drawing/link",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer counselor"},body:JSON.stringify({clientId:"CLIENT-1"})});
    return result;
  };
  const makeForm=(feeling="Saya merasa senang saat menggambar.")=>{
    const form=new FormData();
    form.append("consent","true");
    form.append("consentVersion","drawing-consent-2026-12-v3");
    form.append("answers",JSON.stringify({
      story:"Saya menggambar rumah, pohon, dan seseorang.",
      household:"Keluarga tinggal di rumah itu.",
      treeDescription:"Pohon mangga yang sehat.",
      personDescription:"Seseorang sedang duduk dan merasa tenang.",
      firstDrawn:"Saya menggambar rumah terlebih dahulu.",
      feeling,
      anythingElse:"Tidak ada hal lain."
    }));
    const validWebp=Buffer.from("UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEAAUAmJaQAA3AA/v89WAAAAA==","base64").subarray(0,42);
    form.append("photo_htp",new File([validWebp],"htp-composite.webp",{type:"image/webp"}));
    return form;
  };
  return {api,env,kv,objects,notifications,audits,pending,call,createLink,makeForm,drawingClaims,callClientAccessLock,setFailDrawingReviewPut(value){failDrawingReviewPut=value;},setFailPhotoDelete(value){failPhotoDelete=Boolean(value);},setFailAudit(value){failAudit=Boolean(value);},setFailAuditCommit(value){failAuditCommit=value;}};
}


test("drawing result, approved summary, and integrated endpoints paginate beyond the first KV page",async()=>{
  const h=makeHarness();
  for(let i=0;i<205;i++){
    const sessionId=("session_"+String(i).padStart(4,"0")).replace(/[^A-Za-z0-9_-]/g,"");
    const record={
      sessionId,clientId:"CLIENT-1",clientName:"Klien Uji",createdAt:new Date(1700000000000+i).toISOString(),
      status:"approved",approval:{approved:true,approvedAt:new Date(1700000000000+i).toISOString()},
      soapDraft:{subjective:"Subjektif",objective:"Objektif",assessment:"Eksplorasi",plan:"Tindak lanjut"},
      review:{reviewerName:"Psikolog Uji"}
    };
    h.kv.set("drawing-result:CLIENT-1:"+sessionId,JSON.stringify(record));
  }
  const query="?clientId=CLIENT-1";
  const results=await h.call("/api/drawing/results"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(results.status,200);
  assert.equal(results.body.submissions.length,205);
  const summary=await h.call("/api/drawing/summary"+query,{headers:{Authorization:"Bearer counselor"}});
  assert.equal(summary.status,200);
  assert.equal(summary.body.summaries.length,205);
  const integrated=await h.call("/api/drawing/integrated"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(integrated.status,200);
  assert.equal(integrated.body.assessments.length,205);
});

test("drawing links are seven-day, client-scoped, and require counselor WhatsApp",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  assert.equal(link.status,201);
  assert.equal(link.body.clientId,"CLIENT-1");
  assert.match(link.body.url,/sesi-menggambar\.html\?token=/);
  assert.equal(link.body.expiresInDays,7);
  const session=await h.call("/api/drawing/session?token="+encodeURIComponent(link.body.token));
  assert.equal(session.status,200);
  assert.equal(session.body.clientName,"Klien Uji");

  h.kv.set("counselor:profile",JSON.stringify({name:"Konselor Uji",whatsapp:""}));
  const noContact=await h.createLink();
  assert.equal(noContact.status,422);
});


test("drawing permissions expose only role-appropriate actions",async()=>{
  const h=makeHarness();
  const counselor=await h.call("/api/drawing/permissions",{headers:{Authorization:"Bearer counselor"}});
  assert.equal(counselor.status,200);
  assert.equal(counselor.body.canIssueLink,true);
  assert.equal(counselor.body.canReview,true,"owner counselor may read and review results");
  assert.equal(counselor.body.canViewSummary,true);
  assert.equal(counselor.body.aiProcessingAvailable,false,"AI readiness must reflect the closed production gates");
  const psychologist=await h.call("/api/drawing/permissions",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(psychologist.status,200);
  assert.equal(psychologist.body.canIssueLink,false);
  assert.equal(psychologist.body.canReview,true);
  const psychiatrist=await h.call("/api/drawing/permissions",{headers:{Authorization:"Bearer psychiatrist"}});
  assert.equal(psychiatrist.status,200);
  assert.equal(psychiatrist.body.canIssueLink,false);
  assert.equal(psychiatrist.body.canReview,true);
  assert.equal(psychiatrist.body.canViewSummary,false);
  const anonymous=await h.call("/api/drawing/permissions");
  assert.equal(anonymous.status,401);
});

test("synthetic HTP submission runs providers, persists all drafts, and exposes them only to clinical reviewers",async()=>{
  const h=makeHarness();
  Object.assign(h.env,{
    AI_ENABLED:"true",CLINICAL_GATE_ENABLED:"true",ACTIVE_AI_PROVIDERS:"gemini,grok,qwen,openrouter,xai",
    DPA_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_ALLOW_SENSITIVE_MEDIA:"true",
    CLINICAL_AUDIT_HMAC_KEY_V1:"synthetic-drawing-hmac-key-32-bytes-minimum",
    AI_CLINICAL_GEMINI_APPROVED:"true",AI_CLINICAL_GEMINI_MODEL_VALIDATED:"true",
    AI_CLINICAL_CLOUDFLARE_APPROVED:"true",AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED:"true",
    AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED:"true",AI_CLINICAL_QWEN_LICENSE_APPROVED:"true",
    AI_CLINICAL_GROK_APPROVED:"true",AI_CLINICAL_GROK_MODEL_VALIDATED:"true",
    GEMINI_API_KEY:"synthetic-gemini-key",XAI_API_KEY:"synthetic-xai-key",
    AI:{run:async(_model,input)=>{
      assert.equal(input.messages[1].content.some(part=>part.type==="image_url"),true);
      return {response:"Deskripsi visual Qwen: rumah di kiri, pohon di kanan, figur manusia di tengah; tulisan tidak terbaca."};
    }}
  });
  const originalFetch=globalThis.fetch;
  globalThis.fetch=async(url,options)=>{
    const host=new URL(String(url)).host,payload=JSON.parse(options.body);
    if(host==="api.x.ai"){
      assert.equal(payload.store,false);
      assert.doesNotMatch(JSON.stringify(payload),/inlineData|data:image|base64/);
      assert.match(payload.input[1].content,/DRAF UTAMA QWEN/);
      assert.match(payload.input[1].content,/JAWABAN PDI/);
      return new Response(JSON.stringify({output:[{type:"message",content:[{type:"output_text",text:"Pemeriksaan silang Grok selesai; tidak ada klaim di luar data."}]}]}),{status:200});
    }
    throw new Error("Unexpected provider host "+host);
  };
  try{
    const link=await h.createLink();
    const form=h.makeForm();
    form.set("aiConsent","true");
    form.set("aiConsentVersion","drawing-ai-consent-2026-12-v9");
    const submitted=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:form});
    assert.equal(submitted.status,201);
    await Promise.all(h.pending);
    const results=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
    assert.equal(results.status,200);
    const record=results.body.submissions.find(item=>item.sessionId===submitted.body.sessionId);
    const persistedReviewRecord=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+submitted.body.sessionId));
    const separateAnalysis=JSON.parse(h.kv.get("drawing-analysis:CLIENT-1:"+submitted.body.sessionId));
    assert.equal(persistedReviewRecord.analysis.status,"queued","background analysis must not rewrite the canonical submission/review record");
    assert.equal(separateAnalysis.analysis.status,"completed","provider output is stored in an isolated projection");
    assert.equal(record.analysis.status,"completed","results endpoint overlays the isolated analysis projection");
    assert.equal(record.analysis.providers.gemini,undefined);
    assert.equal(record.analysis.providers.cloudflare.status,"completed");
    assert.equal(record.analysis.providers.grok.status,"completed");
    assert.match(record.analysis.providers.cloudflare.result,/tulisan tidak terbaca/i);
    assert.match(record.analysis.providers.grok.result,/Pemeriksaan silang Grok/);
    const counselorResults=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer counselor"}});
    assert.equal(counselorResults.status,200,"owner counselor reads the temporary HTP and graphology drafts");
    assert.equal(counselorResults.body.submissions[0].analysis.providers.cloudflare.status,"completed");
  }finally{globalThis.fetch=originalFetch;}
});

test("late HTP analysis cannot recreate its projection after the invitation is deleted",async()=>{
  const h=makeHarness();
  Object.assign(h.env,{
    AI_ENABLED:"true",CLINICAL_GATE_ENABLED:"true",ACTIVE_AI_PROVIDERS:"gemini,grok,qwen,openrouter,xai",
    DPA_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_ALLOW_SENSITIVE_MEDIA:"true",
    CLINICAL_AUDIT_HMAC_KEY_V1:"synthetic-drawing-hmac-key-32-bytes-minimum",
    AI_CLINICAL_GEMINI_APPROVED:"true",AI_CLINICAL_GEMINI_MODEL_VALIDATED:"true",
    AI_CLINICAL_CLOUDFLARE_APPROVED:"true",AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED:"true",
    AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED:"true",AI_CLINICAL_QWEN_LICENSE_APPROVED:"true",
    AI_CLINICAL_GROK_APPROVED:"true",AI_CLINICAL_GROK_MODEL_VALIDATED:"true",
    GEMINI_API_KEY:"synthetic-gemini-key",XAI_API_KEY:"synthetic-xai-key",
    AI:{run:async()=>({response:"Deskripsi visual sintetis: rumah, pohon, dan figur manusia."})}
  });
  const originalFetch=globalThis.fetch;
  let releaseProvider;
  let providerStarted=false;
  const providerGate=new Promise(resolve=>{releaseProvider=resolve;});
  globalThis.fetch=async(url,options)=>{
    providerStarted=true;
    await providerGate;
    const host=new URL(String(url)).host,payload=JSON.parse(options.body);
    if(host==="api.x.ai") {
      return new Response(JSON.stringify({output:[{type:"message",content:[{type:"output_text",text:"Pemeriksaan silang sintetis."}]}]}),{status:200});
    }
    throw new Error("Unexpected provider host "+host);
  };
  try {
    const link=await h.createLink();
    const form=h.makeForm();
    form.set("aiConsent","true");
    form.set("aiConsentVersion","drawing-ai-consent-2026-12-v9");
    const submitted=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:form});
    assert.equal(submitted.status,201);
    for (let attempt=0; attempt<50 && !providerStarted; attempt++) {
      await new Promise(resolve=>setTimeout(resolve,10));
    }
    assert.equal(providerStarted,true,"synthetic provider work must be pending before deletion");
    const tokenHash=createHash("sha256").update(link.body.token).digest("hex");
    h.kv.delete("drawing-link:"+tokenHash);
    releaseProvider();
    await Promise.all(h.pending);
    assert.equal(h.kv.has("drawing-analysis:CLIENT-1:"+submitted.body.sessionId),false,
      "a late asynchronous AI result must not recreate data after its drawing invitation is deleted");
  } finally {
    releaseProvider();
    globalThis.fetch=originalFetch;
  }
});

test("only counselor accounts may issue drawing links",async()=>{
  const h=makeHarness();
  const psychologist=await h.call("/api/drawing/link",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer psychologist"},body:JSON.stringify({clientId:"CLIENT-1"})});
  assert.equal(psychologist.status,403);
  assert.match(psychologist.body.message,/hanya dapat dilakukan akun Konselor/i);
  const psychiatrist=await h.call("/api/drawing/link",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer psychiatrist"},body:JSON.stringify({clientId:"CLIENT-1"})});
  assert.equal(psychiatrist.status,403);
  const counselor=await h.createLink();
  assert.equal(counselor.status,201);
});

test("drawing endpoint authorization matrix denies anonymous access to result operations",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const sessionId=saved.body.sessionId;
  const query="?clientId=CLIENT-1";
  const photoPath="/api/drawing/photo?clientId=CLIENT-1&sessionId="+sessionId+"&kind=htp";
  const reviewBody={clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:"Subjektif",objective:"Objektif",assessment:"Eksplorasi",plan:"Rencana"}};
  for (const headers of [{}]) {
    assert.equal((await h.call("/api/drawing/results"+query,{headers})).status,403);
    assert.equal((await h.call(photoPath,{headers})).status,403);
    assert.equal((await h.call("/api/drawing/integrated"+query,{headers})).status,403);
    assert.equal((await h.call("/api/drawing/review",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(reviewBody)})).status,403);
  }
  assert.equal((await h.call("/api/drawing/summary"+query)).status,403);
  assert.equal((await h.call("/api/drawing/permissions")).status,401);
});

test("only authenticated counselors or clinical reviewers can change safety flags or approve a drawing record",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm("Saya ingin mengakhiri hidup.")});
  const body={clientId:"CLIENT-1",sessionId:saved.body.sessionId,action:"flag_reviewed"};
  for (const headers of [{}]) {
    const denied=await h.call("/api/drawing/review",{method:"POST",headers:{"Content-Type":"application/json",...headers},body:JSON.stringify(body)});
    assert.equal(denied.status,403);
  }
  const incomplete=await h.call("/api/drawing/review",{method:"POST",headers:{"Authorization":"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal(incomplete.status,422,"a safety flag cannot be cleared by a bare acknowledgement");
  const allowed=await h.call("/api/drawing/review",{method:"POST",headers:{"Authorization":"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({...body,safetyReview:{disposition:"follow_up_required",note:"Klien perlu dihubungi langsung untuk klarifikasi risiko dan penetapan tindak lanjut keselamatan."}})});
  assert.equal(allowed.status,200);
  assert.equal(allowed.body.record.dangerFlagReviewed,true);
  const stored=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+saved.body.sessionId));
  assert.equal(stored.dangerReview.disposition,"follow_up_required");
  assert.match(stored.dangerReview.note,/dihubungi langsung/);
});


test("HTP review lease fencing rejects renewal and release from an expired owner",async()=>{
  const h=makeHarness();
  const lockName="drawing-review:CLIENT-1:session_fence_test_001";
  const sessionId="session_fence_test_001";
  const start=Date.now();
  const first=await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_claim",sessionId,reviewer:"reviewer-old",now:start});
  assert.equal(first.ok,true);
  assert.equal(first.fencingToken,1);
  const blocked=await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_claim",sessionId,reviewer:"reviewer-new",now:start+1000});
  assert.equal(blocked.ok,false);
  const state=h.drawingClaims.get(lockName);
  h.drawingClaims.set(lockName,{...state,reviewLeaseUntil:start+299999});
  const second=await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_claim",sessionId,reviewer:"reviewer-new",now:start+300000});
  assert.equal(second.ok,true);
  assert.equal(second.fencingToken,2);
  const staleRenew=await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_renew",sessionId,reviewer:"reviewer-old",fencingToken:first.fencingToken,now:start+300001});
  assert.equal(staleRenew.ok,false);
  await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_release",sessionId,reviewer:"reviewer-old",fencingToken:first.fencingToken,now:start+300002});
  const current=h.drawingClaims.get(lockName);
  assert.equal(current.reviewer,"reviewer-new","stale release must not remove the replacement owner");
  assert.equal(current.reviewFencingToken,2);
  const renewed=await h.callClientAccessLock(lockName,h.env,{type:"drawing_review_renew",sessionId,reviewer:"reviewer-new",fencingToken:second.fencingToken,now:start+300003});
  assert.equal(renewed.ok,true);
});

test("concurrent HTP review writes are serialized and only one transition succeeds",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const sessionId=saved.body.sessionId;
  const review=(text)=>h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({
    clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:text,objective:"Objektif",assessment:"Assessment",plan:"Plan"}
  })});
  const results=await Promise.all([review("Versi A"),review("Versi B")]);
  assert.equal(results.filter(result=>result.status===200).length,1);
  assert.equal(results.filter(result=>result.status===409).length,1);
  const record=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(record.review.version,1);
  assert.ok(["Versi A","Versi B"].includes(record.soapDraft.subjective));
  assert.equal(h.audits.filter(item=>item.event==="review_attempted").length,1);
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,1);
});

test("HTP review fails closed when audit append is unavailable",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(saved.status,201);
  const sessionId=saved.body.sessionId;
  h.setFailAudit(true);
  const result=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({
    clientId:"CLIENT-1",sessionId,action:"approve",soapDraft:{subjective:"Subjektif",objective:"Objektif",assessment:"Assessment",plan:"Plan"}
  })});
  assert.equal(result.status,503);
  const record=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(record.status,"pending_review");
  assert.equal(record.approval,null);
  assert.equal(h.audits.filter(item=>item.event==="review_attempted").length,0);
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,0);
});

test("HTP review KV failure records one attempted event and retry commits exactly once",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const sessionId=saved.body.sessionId;
  const body={clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:"Subjektif sintetis",objective:"Objektif",assessment:"Assessment",plan:"Plan"}};
  h.setFailDrawingReviewPut(true);
  const first=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal(first.status,503);
  assert.equal(first.body.code,"HTP_REVIEW_PERSIST_FAILED");
  assert.equal(h.audits.filter(item=>item.event==="review_attempted").length,1);
  const retry=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal(retry.status,200);
  assert.equal(h.audits.filter(item=>item.event==="review_attempted").length,1,"attempt event is idempotent across retries");
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,1);
  const record=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(record.status,"reviewed");
  assert.equal(record.auditCommitPending,undefined);
});

test("HTP review reconciles a persisted record when the committed audit append temporarily fails",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const sessionId=saved.body.sessionId;
  h.setFailAuditCommit(true);
  const body={clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:"Subjektif sintetis",objective:"Objektif",assessment:"Assessment",plan:"Plan"}};
  const first=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal(first.status,503);
  assert.equal(first.body.code,"HTP_REVIEW_AUDIT_PENDING");
  const persisted=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(persisted.status,"reviewed");
  assert.equal(persisted.auditCommitPending.action,"save");
  assert.equal(persisted.auditCommitPending.kind,"review");
  // A read projection must not confuse a review marker for a submission event,
  // nor overwrite the durable record while a review audit is pending.
  const readWhilePending=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(readWhilePending.status,200);
  assert.equal(readWhilePending.body.submissions[0].status,"reviewed");
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,1,"the original submission audit remains committed exactly once");
  assert.equal(JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId)).auditCommitPending.kind,"review");
  h.setFailAuditCommit(false);
  const retry=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(body)});
  assert.equal(retry.status,200);
  assert.equal(retry.body.reconciled,true);
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,1);
  const reconciled=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(reconciled.auditCommitPending,undefined);
  assert.equal(reconciled.status,"reviewed");
  assert.equal(reconciled.review.version,1,"reconciliation must not apply the review mutation twice");
});


test("HTP submission audit reconciliation during reads never rewrites the clinical record",async()=>{
  const h=makeHarness({auditCommitFailure:true});
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(saved.status,201);
  const sessionId=saved.body.sessionId;
  const durableKey="drawing-result:CLIENT-1:"+sessionId;
  const before=JSON.parse(h.kv.get(durableKey));
  assert.equal(before.auditCommitPending.kind,"submission");
  h.setFailAuditCommit(false);
  const firstRead=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(firstRead.status,200);
  assert.equal(firstRead.body.submissions[0].auditCommitPending,undefined);
  const afterFirstRead=JSON.parse(h.kv.get(durableKey));
  assert.equal(afterFirstRead.auditCommitPending.kind,"submission","read path must not mutate the authoritative review record");
  assert.ok(h.kv.has("drawing-audit-ack:CLIENT-1:"+sessionId+":"+before.auditCommitPending.operationId));
  const secondRead=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(secondRead.status,200);
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,1,"idempotent reads must not duplicate the audit event");
  const review=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({
    clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:"Subjektif",objective:"Objektif",assessment:"Assessment",plan:"Plan"}
  })});
  assert.equal(review.status,200);
  assert.equal(review.body.status,"reviewed");
  const finalRecord=JSON.parse(h.kv.get(durableKey));
  assert.equal(finalRecord.status,"reviewed");
  assert.equal(finalRecord.auditCommitPending,undefined);
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,1);
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,1);
});

test("HTP review reconciles a pending submission audit before applying the requested review",async()=>{
  const h=makeHarness({auditCommitFailure:true});
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(saved.status,201);
  assert.equal(saved.body.auditPending,true);
  const sessionId=saved.body.sessionId;
  h.setFailAuditCommit(false);
  const result=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({
    clientId:"CLIENT-1",sessionId,action:"save",soapDraft:{subjective:"Subjektif sintetis",objective:"Objektif",assessment:"Assessment",plan:"Plan"}
  })});
  assert.equal(result.status,200);
  assert.equal(result.body.status,"reviewed");
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,1);
  assert.equal(h.audits.filter(item=>item.event==="review_attempted").length,1);
  assert.equal(h.audits.filter(item=>item.event==="review_committed").length,1);
  const record=JSON.parse(h.kv.get("drawing-result:CLIENT-1:"+sessionId));
  assert.equal(record.status,"reviewed");
  assert.equal(record.auditCommitPending,undefined);
});

test("client upload requires consent and one integrated HTP composite photo, stores it privately, and rejects reuse",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const missingConsent=makeHarness().makeForm();
  missingConsent.set("consent","false");
  const rejected=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:missingConsent});
  assert.equal(rejected.status,422);

  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(saved.status,201);
  assert.equal(saved.body.status,"pending_review");
  assert.equal(h.objects.size,1);
  assert.equal(h.notifications.length,1);
  assert.equal(h.notifications[0].eventType,"drawing_session_submitted");
  const duplicate=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(duplicate.status,409);
  const alreadySubmitted=await h.call("/api/drawing/session?token="+encodeURIComponent(link.body.token));
  assert.equal(alreadySubmitted.body.alreadySubmitted,true);
});

test("HTP submission preserves an audit-pending marker and reconciles the committed event on the next reviewer read",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  h.setFailAuditCommit(true);
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  assert.equal(saved.status,201,"durable client submission must not be reported as failed after persistence");
  assert.equal(saved.body.auditPending,true);
  const key="drawing-result:CLIENT-1:"+saved.body.sessionId;
  const pending=JSON.parse(h.kv.get(key));
  assert.equal(pending.auditCommitPending.operationId,"htp-submit:"+saved.body.sessionId);
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_attempted").length,1);
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,0);
  h.setFailAuditCommit(false);
  const read=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(read.status,200);
  const reconciled=JSON.parse(h.kv.get(key));
  assert.equal(reconciled.auditCommitPending.kind,"submission","reviewer read must not rewrite the authoritative record");
  assert.equal(read.body.submissions[0].auditCommitPending,undefined,"the reconciled marker is omitted from the response projection");
  assert.ok(h.kv.has("drawing-audit-ack:CLIENT-1:"+saved.body.sessionId+":"+pending.auditCommitPending.operationId));
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_attempted").length,1);
  assert.equal(h.audits.filter(item=>item.event==="submit_drawing_session_committed").length,1);
});

test("concurrent submissions using one drawing link are atomically limited to one",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const send=()=>h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const results=await Promise.all([send(),send()]);
  assert.equal(results.filter(result=>result.status===201).length,1);
  assert.equal(results.filter(result=>result.status===409).length,1);
  assert.equal(h.objects.size,1);
});

test("drawing uploads reject spoofed image MIME types and malformed answer JSON",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const badImage=h.makeForm();
  badImage.set("photo_htp",new File([new Uint8Array([1,2,3,4,5,6,7,8,9,10,11,12])],"spoof.webp",{type:"image/webp"}));
  const rejectedImage=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:badImage});
  assert.equal(rejectedImage.status,422);
  const badAnswers=h.makeForm();
  badAnswers.set("answers","null");
  const rejectedAnswers=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:badAnswers});
  assert.equal(rejectedAnswers.status,400);
});


test("drawing uploads reject truncated RIFF/WebP and JPEG payloads even when MIME and leading bytes look valid",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const truncatedWebp=h.makeForm();
  truncatedWebp.set("photo_htp",new File([new Uint8Array([82,73,70,70,4,0,0,0,87,69,66,80])],"truncated.webp",{type:"image/webp"}));
  const webpResponse=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:truncatedWebp});
  assert.equal(webpResponse.status,422);
  const truncatedJpeg=h.makeForm();
  truncatedJpeg.set("photo_htp",new File([new Uint8Array([255,216,255,224,0,16,74,70,73,70])],"truncated.jpg",{type:"image/jpeg"}));
  const jpegResponse=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:truncatedJpeg});
  assert.equal(jpegResponse.status,422);
});

test("photos and full results are open to the owner counselor and clinical reviewers only",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const query="?clientId=CLIENT-1";
  assert.equal((await h.call("/api/drawing/results"+query,{headers:{Authorization:"Bearer counselor"}})).status,200);
  assert.equal((await h.call("/api/drawing/results"+query)).status,403);
  assert.equal((await h.call("/api/drawing/results"+query,{headers:{Authorization:"Bearer psychiatrist"}})).status,200);
  const noSummaryYet=await h.call("/api/drawing/summary"+query,{headers:{Authorization:"Bearer counselor"}});
  assert.equal(noSummaryYet.status,200);
  assert.equal(noSummaryYet.body.summaries.length,0);
  assert.equal((await h.call("/api/drawing/summary"+query,{headers:{Authorization:"Bearer psychiatrist"}})).status,403);
  const results=await h.call("/api/drawing/results"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(results.status,200);
  const item=results.body.submissions[0];
  assert.equal(item.sessionId,saved.body.sessionId);
  assert.deepEqual(item.photoKinds,["htp"]);
  const photoPath="/api/drawing/photo?clientId=CLIENT-1&sessionId="+item.sessionId+"&kind=htp";
  assert.equal((await h.call(photoPath,{headers:{Authorization:"Bearer counselor"}})).status,200);
  assert.equal((await h.call(photoPath)).status,403);
  const photo=await h.call(photoPath,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(photo.status,200);
  const psychiatristPhoto=await h.call(photoPath,{headers:{Authorization:"Bearer psychiatrist"}});
  assert.equal(psychiatristPhoto.status,200);
  assert.equal(photo.headers.get("cache-control").includes("no-store"),true);

  const soapDraft={subjective:"Klien menjelaskan gambar.",objective:"Tiga gambar diterima.",assessment:"Perlu eksplorasi lanjutan.",plan:"Diskusikan saat sesi."};
  const review=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({clientId:"CLIENT-1",sessionId:item.sessionId,action:"save",soapDraft})});
  assert.equal(review.status,200);
  const psychiatristSave=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychiatrist","Content-Type":"application/json"},body:JSON.stringify({clientId:"CLIENT-1",sessionId:item.sessionId,action:"save",soapDraft})});
  assert.equal(psychiatristSave.status,200);
  const before=await h.call("/api/drawing/integrated"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(before.body.assessments.length,0);
  const approved=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({clientId:"CLIENT-1",sessionId:item.sessionId,action:"approve",soapDraft})});
  assert.equal(approved.status,200);
  const after=await h.call("/api/drawing/integrated"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(after.body.assessments.length,1);
  const psychiatristIntegrated=await h.call("/api/drawing/integrated"+query,{headers:{Authorization:"Bearer psychiatrist"}});
  assert.equal(psychiatristIntegrated.status,200);
  assert.equal(psychiatristIntegrated.body.assessments.length,1);
  const counselorSummary=await h.call("/api/drawing/summary"+query,{headers:{Authorization:"Bearer counselor"}});
  assert.equal(counselorSummary.status,200);
  assert.equal(counselorSummary.body.summaries.length,1);
  assert.deepEqual(counselorSummary.body.summaries[0].summary,soapDraft);
  for(const forbidden of ["photos","answers","analysis","dangerFlag","approval"]) {
    assert.equal(Object.hasOwn(counselorSummary.body.summaries[0],forbidden),false);
  }
  assert.equal((await h.call("/api/drawing/results"+query,{headers:{Authorization:"Bearer counselor"}})).status,200);
  assert.equal((await h.call(photoPath,{headers:{Authorization:"Bearer counselor"}})).status,200);
  const attemptedMutation=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({clientId:"CLIENT-1",sessionId:item.sessionId,action:"save",soapDraft:{subjective:"Perubahan setelah pengesahan.",objective:"Objektif.",assessment:"Assessment.",plan:"Plan."}})});
  assert.equal(attemptedMutation.status,409);
  const stillApproved=await h.call("/api/drawing/integrated"+query,{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(stillApproved.body.assessments.length,1);
});

test("danger signals trigger urgent notification and require explicit safety review before approval",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm("Saya kadang ingin mengakhiri hidup.")});
  assert.equal(saved.status,201);
  assert.equal(saved.body.dangerFlag,true);
  await Promise.all(h.pending);
  assert.equal(h.notifications[0].severity,"urgent");
  const soapDraft={subjective:"Ada pernyataan risiko.",objective:"Jawaban perlu klarifikasi.",assessment:"Perlu asesmen keselamatan.",plan:"Hubungi klien segera."};
  const approveBody={clientId:"CLIENT-1",sessionId:saved.body.sessionId,action:"approve",soapDraft};
  const denied=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(approveBody)});
  assert.equal(denied.status,422);
  const marked=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify({
    clientId:"CLIENT-1",sessionId:saved.body.sessionId,action:"flag_reviewed",
    safetyReview:{disposition:"urgent_support",note:"Pernyataan memerlukan asesmen keselamatan langsung dan tindak lanjut segera bersama klien."}
  })});
  assert.equal(marked.status,200);
  const approved=await h.call("/api/drawing/review",{method:"POST",headers:{Authorization:"Bearer psychologist","Content-Type":"application/json"},body:JSON.stringify(approveBody)});
  assert.equal(approved.status,200);
});

test("server rejects optional AI processing consent while provider readiness gates are closed",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const form=h.makeForm();
  form.set("aiConsent","true");
  form.set("aiConsentVersion","drawing-ai-consent-2026-12-v9");
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:form});
  assert.equal(saved.status,503,saved.body.message);
  assert.match(saved.body.message,/Pemrosesan otomatis belum tersedia/i);
  assert.equal(h.objects.size,0,"No photos should be stored when the requested processing mode is unavailable");
  assert.equal(h.notifications.length,0,"No submitted-session notification should be emitted for a rejected upload");
  const results=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.deepEqual(results.body.submissions,[],"A rejected upload must not create a session record");
});

test("parallel-processing consent rejects an unsupported consent version",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const form=h.makeForm();
  form.append("aiConsent","true");
  form.append("aiConsentVersion","drawing-ai-consent-2026-12-v6");
  const response=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:form});
  assert.equal(response.status,422);
});


test("client AI readiness requires active provider, clinical scope and media scope allowlists",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const path="/api/drawing/session?token="+encodeURIComponent(link.body.token);
  Object.assign(h.env,{
    AI:{run:async()=>({response:"synthetic"})},
    AI_ENABLED:"true",CLINICAL_GATE_ENABLED:"true",ACTIVE_AI_PROVIDERS:"gemini,grok,qwen,openrouter,xai",
    CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_ALLOW_SENSITIVE_MEDIA:"true",
    CLINICAL_AUDIT_HMAC_KEY_V1:"synthetic-drawing-hmac-key-32-bytes-minimum",
    AI_CLINICAL_GEMINI_APPROVED:"true",AI_CLINICAL_GEMINI_MODEL_VALIDATED:"true",
    AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED:"true",AI_CLINICAL_QWEN_LICENSE_APPROVED:"true",
    AI_CLINICAL_CLOUDFLARE_APPROVED:"true",AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED:"true",
    AI_CLINICAL_GROK_APPROVED:"true",AI_CLINICAL_GROK_MODEL_VALIDATED:"true",
    GEMINI_API_KEY:"synthetic-gemini-key",XAI_API_KEY:"synthetic-xai-key"
  });
  const ready=await h.call(path);
  assert.equal(ready.status,200);
  assert.equal(ready.body.aiProcessingAvailable,true);
  h.env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS="qwen,grok";
  assert.equal((await h.call(path)).body.aiProcessingAvailable,true,"approved Qwen remains usable without Gemini");
  h.env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS="gemini,qwen,grok";
  h.env.XAI_API_KEY=" ";
  assert.equal((await h.call(path)).body.aiProcessingAvailable,true,"Grok is an optional text-only cross-check");
  h.env.XAI_API_KEY="synthetic-xai-key";
  h.env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS="grok";
  assert.equal((await h.call(path)).body.aiProcessingAvailable,false,"Grok alone cannot process the original HTP image");
  h.env.CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS="gemini,qwen,grok";
  h.env.CLINICAL_AI_ALLOW_SENSITIVE_MEDIA="false";
  assert.equal((await h.call(path)).body.aiProcessingAvailable,false);
  h.env.CLINICAL_AI_ALLOW_SENSITIVE_MEDIA="true";
  h.env.CLINICAL_AUDIT_HMAC_KEY_V1="short";
  assert.equal((await h.call(path)).body.aiProcessingAvailable,false,"audit HMAC remains mandatory");
});


test("client deletion fence blocks while HTP submission is active and permanently blocks stale-link claims",async()=>{
  const h=makeHarness();
  const now=Date.now();
  const claim=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_submit_claim",sessionId:"drawing-session-claim-001",now});
  assert.equal(claim.ok,true);
  const blocked=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_client_delete_claim",now:now+1});
  assert.equal(blocked.ok,false);
  assert.equal(blocked.reason,"submission_in_progress");
  const completed=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_submit_complete",sessionId:"drawing-session-claim-001",now:now+2});
  assert.equal(completed.ok,true);
  const deletion=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_client_delete_claim",now:now+3});
  assert.equal(deletion.ok,true);
  const staleClaim=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_submit_claim",sessionId:"drawing-session-claim-002",now:now+4});
  assert.equal(staleClaim.ok,false);
  assert.equal(staleClaim.reason,"client_deleted");
});


test("client deletion fence blocks active HTP review and rejects stale review claims",async()=>{
  const h=makeHarness();
  const now=Date.now();
  const review=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_review_claim",sessionId:"drawing-review-claim-001",reviewer:"psych-1",now});
  assert.equal(review.ok,true);
  const blocked=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_client_delete_claim",now:now+1});
  assert.equal(blocked.ok,false);
  assert.equal(blocked.reason,"review_in_progress");
  await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_review_release",sessionId:"drawing-review-claim-001",reviewer:"psych-1",fencingToken:review.fencingToken,now:now+2});
  const deletion=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_client_delete_claim",now:now+3});
  assert.equal(deletion.ok,true);
  const staleReview=await h.callClientAccessLock("CLIENT-1",h.env,{type:"drawing_review_claim",sessionId:"drawing-review-claim-002",reviewer:"psych-1",now:now+4});
  assert.equal(staleReview.ok,false);
  assert.equal(staleReview.reason,"client_deleted");
});


test("failed HTP submission queues R2 photo cleanup and scheduled retry removes orphaned objects",async()=>{
  const h=makeHarness({auditFailure:true,photoDeleteFailure:true});
  const link=await h.createLink();
  const failed=await h.call("/api/drawing/session",{
    method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()
  });
  assert.equal(failed.status,503);
  assert.equal(h.objects.size,1,"R2 delete outage leaves the uploaded photo for retry");
  const tasks=Array.from(h.kv.entries()).filter(([key])=>key.startsWith("drawing-cleanup-pending:"));
  assert.equal(tasks.length,1,"cleanup intent must be persisted before the first delete attempt");
  const task=JSON.parse(tasks[0][1]);
  assert.equal(task.clientId,"CLIENT-1");
  assert.match(task.keys[0],/^drawing\/CLIENT-1\/[A-Za-z0-9_-]+\/htp\.(?:webp|jpg)$/);
  assert.equal(h.kv.has("drawing-result:CLIENT-1:"+task.sessionId),false);

  h.setFailPhotoDelete(false);
  const retried=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(retried,{processed:1,failed:0});
  assert.equal(h.objects.size,0);
  assert.equal(h.kv.has(tasks[0][0]),false);
});

test("drawing cleanup retry rejects malformed and cross-client object keys without deleting them",async()=>{
  const h=makeHarness();
  const foreignKey="drawing/CLIENT-OTHER/session_1234567890123456/htp.webp";
  h.objects.set(foreignKey,{bytes:new ArrayBuffer(0),contentType:"image/webp"});
  const taskKey="drawing-cleanup-pending:CLIENT-1:session_1234567890123456";
  h.kv.set(taskKey,JSON.stringify({
    schemaVersion:1,clientId:"CLIENT-1",sessionId:"session_1234567890123456",
    keys:[foreignKey],attempts:0
  }));
  const result=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(result,{processed:0,failed:1});
  assert.equal(h.objects.has(foreignKey),true);
  assert.equal(h.kv.has(taskKey),true);
});


test("HTP submission cleans an R2 object when put commits but its acknowledgement fails",async()=>{
  const h=makeHarness({photoPutAfterStoreFailure:true});
  const link=await h.createLink();
  const failed=await h.call("/api/drawing/session",{
    method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()
  });
  assert.equal(failed.status,503);
  assert.equal(h.objects.size,0,"the object committed before the simulated acknowledgement loss must still be cleaned");
  assert.equal(Array.from(h.kv.keys()).some(key=>key.startsWith("drawing-cleanup-pending:")),false);
  assert.equal(Array.from(h.kv.keys()).some(key=>key.startsWith("drawing-result:CLIENT-1:")),false);
});


test("drawing cleanup retry stops safely when KV pagination cursor repeats",async()=>{
  const h=makeHarness();
  const taskKey="drawing-cleanup-pending:CLIENT-1:session_1234567890123456";
  const photoKey="drawing/CLIENT-1/session_1234567890123456/htp.webp";
  h.objects.set(photoKey,{bytes:new ArrayBuffer(0),contentType:"image/webp"});
  h.kv.set(taskKey,JSON.stringify({
    schemaVersion:1,clientId:"CLIENT-1",sessionId:"session_1234567890123456",
    keys:[photoKey],attempts:0
  }));
  h.env.ASESMEN_KV.list=async()=>({
    keys:[{name:taskKey}],list_complete:false,cursor:"stuck-cursor"
  });
  const result=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(result,{processed:1,failed:1});
  assert.equal(h.objects.has(photoKey),false,"a discovered task can still be retried even if later pagination stalls");
  assert.equal(h.kv.has(taskKey),false,"the completed task is removed after its R2 object is deleted");
});


test("drawing cleanup leaves all tasks untouched when KV returns a malformed page",async()=>{
  const h=makeHarness();
  const taskKey="drawing-cleanup-pending:CLIENT-1:session_1234567890123456";
  const photoKey="drawing/CLIENT-1/session_1234567890123456/htp.webp";
  h.objects.set(photoKey,{bytes:new ArrayBuffer(0),contentType:"image/webp"});
  h.kv.set(taskKey,JSON.stringify({
    schemaVersion:1,clientId:"CLIENT-1",sessionId:"session_1234567890123456",
    keys:[photoKey],attempts:0
  }));
  h.env.ASESMEN_KV.list=async()=>({keys:null,list_complete:true});
  const result=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(result,{processed:0,failed:1});
  assert.equal(h.objects.has(photoKey),true,"R2 objects must remain when the task scan is incomplete");
  assert.equal(h.kv.has(taskKey),true,"cleanup intent must remain available for a later retry");
});

test("drawing cleanup rejects malformed or out-of-prefix KV task keys before deleting photos",async()=>{
  const h=makeHarness();
  const taskKey="drawing-cleanup-pending:CLIENT-1:session_1234567890123456";
  const photoKey="drawing/CLIENT-1/session_1234567890123456/htp.webp";
  h.objects.set(photoKey,{bytes:new ArrayBuffer(0),contentType:"image/webp"});
  h.kv.set(taskKey,JSON.stringify({
    schemaVersion:1,clientId:"CLIENT-1",sessionId:"session_1234567890123456",
    keys:[photoKey],attempts:0
  }));
  h.env.ASESMEN_KV.list=async()=>({keys:[{name:"client:CLIENT-1"}],list_complete:true});
  const result=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(result,{processed:0,failed:1});
  assert.equal(h.objects.has(photoKey),true);
  assert.equal(h.kv.has(taskKey),true);
});


test("drawing cleanup aborts safely when KV list throws",async()=>{
  const h=makeHarness();
  h.env.ASESMEN_KV.list=async()=>{throw new Error("synthetic KV outage");};
  const result=await dispatchDrawingPhotoCleanup(h.env);
  assert.deepEqual(result,{processed:0,failed:1});
});

test("submissions consented for psychologist-only review stay hidden from the counselor",async()=>{
  const h=makeHarness();
  const link=await h.createLink();
  const saved=await h.call("/api/drawing/session",{method:"POST",headers:{"X-Drawing-Token":link.body.token},body:h.makeForm()});
  const key="drawing-result:CLIENT-1:"+saved.body.sessionId;
  const record=JSON.parse(h.kv.get(key));
  record.consent.version="drawing-consent-2026-12-v2";
  h.kv.set(key,JSON.stringify(record));
  const headers={Authorization:"Bearer counselor"};
  const list=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers});
  assert.equal(list.body.submissions.length,0);
  assert.equal((await h.call("/api/drawing/photo?clientId=CLIENT-1&sessionId="+saved.body.sessionId+"&kind=htp",{headers})).status,404);
  const review=await h.call("/api/drawing/review",{method:"POST",headers:{...headers,"Content-Type":"application/json"},body:JSON.stringify({clientId:"CLIENT-1",sessionId:saved.body.sessionId,action:"approve",soapDraft:{}})});
  assert.equal(review.status,404);
  const psychologist=await h.call("/api/drawing/results?clientId=CLIENT-1",{headers:{Authorization:"Bearer psychologist"}});
  assert.equal(psychologist.body.submissions.length,1);
});
