import test from "node:test";
import assert from "node:assert/strict";
import { runDrawingAiParallel } from "../drawing-ai-parallel.js";
import { readFile } from "node:fs/promises";

function environment(aiRun){
 return {
  AI_ENABLED:"true",CLINICAL_GATE_ENABLED:"true",ACTIVE_AI_PROVIDERS:"gemini,grok,qwen,openrouter,xai",
  CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_ALLOW_SENSITIVE_MEDIA:"true",
  CLINICAL_AUDIT_HMAC_KEY_V1:"synthetic-drawing-hmac-key-32-bytes-minimum",
  AI_CLINICAL_GEMINI_APPROVED:"true",AI_CLINICAL_GEMINI_MODEL_VALIDATED:"true",
  AI_CLINICAL_CLOUDFLARE_APPROVED:"true",AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED:"true",
  AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED:"true",AI_CLINICAL_QWEN_LICENSE_APPROVED:"true",
  AI_CLINICAL_GROK_APPROVED:"true",AI_CLINICAL_GROK_MODEL_VALIDATED:"true",
  GEMINI_API_KEY:"synthetic-gemini-key",XAI_API_KEY:"synthetic-xai-key",
  AI:{run:aiRun},
  DRAWING_PHOTOS:{get:async()=>({body:new Response(new Uint8Array([255,216,255,217])).body,httpMetadata:{contentType:"image/jpeg"}})}
 };
}

function requestCtx(){
 return {
  clinicalRoleVerified:true,consentVerified:true,piiSanitizedBackend:true,hmacValid:true,checkpointValid:true,
  isClinicalData:true,containsSensitiveMedia:true,
  providerApprovalMap:{
   gemini:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true},
   cloudflare:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true},
   grok:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true}
  }
 };
}

test("one HTP composite is loaded once and Qwen drafts from it without Gemini",async()=>{
 const original=globalThis.fetch;
 globalThis.fetch=async(url)=>{
  assert.equal(new URL(url).host,"api.x.ai");
  return new Response(JSON.stringify({output:[{type:"message",content:[{type:"output_text",text:"Grok cross-check"}]}]}),{status:200});
 };
 try{
  let getCount=0,qwenCount=0;
  const env=environment(async(_model,input)=>{qwenCount++;assert.ok(input.messages[1].content.some(part=>part.type==="image_url"));assert.doesNotMatch(JSON.stringify(input),/Synthetic Client/);return {response:"Draf HTP Qwen"};});
  env.DRAWING_PHOTOS.get=async key=>{getCount++;assert.equal(key,"htp-composite");return {body:new Response(new Uint8Array([255,216,255,217])).body,httpMetadata:{contentType:"image/jpeg"}};};
  const result=await runDrawingAiParallel({env,requestCtx:requestCtx(),record:{clientName:"Synthetic Client",answers:{story:"synthetic"},photos:{htp:"htp-composite"}}});
  assert.equal(result.status,"completed");assert.equal(getCount,1);assert.equal(qwenCount,1);
  assert.equal(result.primaryProvider,"cloudflare");
  assert.equal(result.providers.gemini,undefined);
 }finally{globalThis.fetch=original;}
});

test("Qwen/Cloudflare AI is approved by the owner in production only; preview stays closed",async()=>{
 const wrangler=await readFile(new URL("../wrangler.toml",import.meta.url),"utf8");
 const count=(re)=>(wrangler.match(re)||[]).length;
 assert.equal(count(/AI_CLINICAL_QWEN_LICENSE_APPROVED = "true"/g),1);
 assert.equal(count(/AI_CLINICAL_QWEN_LICENSE_APPROVED = "false"/g),1);
 for(const key of ["CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS","CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS"]){
  assert.equal(count(new RegExp(key+' = "qwen(,openrouter)?(,grok)?(,xai)?"',"g")),1);
  assert.equal(count(new RegExp(key+' = ""',"g")),1);
 }
 assert.equal(count(/CLINICAL_AI_ALLOW_SENSITIVE_MEDIA = "true"/g),1);
 assert.equal(count(/CLINICAL_AI_ALLOW_SENSITIVE_MEDIA = "false"/g),1);
 assert.equal(count(/AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED = "true"/g),1);
 assert.equal(count(/AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED = "false"/g),1);
 for(const other of ["GROK","XAI"]) assert.equal(count(new RegExp("AI_CLINICAL_"+other+'_APPROVED = "true"',"g")),1);
 assert.equal(count(/AI_CLINICAL_GROQ_APPROVED = "true"/g),0);
});

test("client consent discloses Qwen and Grok processing and no longer names Gemini",async()=>{
 const client=await readFile(new URL("../sesi-menggambar.html",import.meta.url),"utf8");
 assert.match(client,/foto komposisi HTP dan tujuh jawaban PDI dikirim ke Qwen/i);
 assert.match(client,/xAI Grok menerima draf teks Qwen dan jawaban PDI, tetapi tidak menerima foto/i);
 assert.doesNotMatch(client,/Gemini/);
});


test("counselor HTP review UI displays Gemini, Qwen and Grok results including fallback draft status",async()=>{
 const ui=await readFile(new URL("../psych-tools-workflow.js",import.meta.url),"utf8");
 assert.match(ui,/providerLabels=\{gemini:"Google Gemini",cloudflare:"Cloudflare Workers AI \/ Qwen",grok:"xAI Grok"\}/);
 assert.match(ui,/analysis\.draftProvider/);
 assert.match(ui,/analysis\.degraded===true/);
 assert.match(ui,/provider\.role==="fallback_draft"/);
 assert.match(ui,/provider\.result/);
 assert.match(ui,/element\("pre","ptw-muted",provider\.result\)/);
 assert.doesNotMatch(ui,/providerLabels=\{cloudflare:"Cloudflare Workers AI",openai:"OpenAI"\}/);
});
