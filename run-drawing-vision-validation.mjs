import { mkdir, writeFile } from "node:fs/promises";
import { runDrawingAiParallel } from "./drawing-ai-parallel.js";

const required=["GEMINI_API_KEY","XAI_API_KEY","CLOUDFLARE_API_TOKEN"];
for(const key of required)if(!String(process.env[key]||"").trim())throw new Error("Secret "+key+" tidak tersedia; tidak ada permintaan provider yang dikirim.");
const wrangler=await (await import("node:fs/promises")).readFile(new URL("./wrangler.toml",import.meta.url),"utf8");
const accountId=wrangler.match(/CLOUDFLARE_ACCOUNT_ID\s*=\s*"([^"]+)"/)?.[1];
if(!accountId)throw new Error("CLOUDFLARE_ACCOUNT_ID tidak ditemukan.");
const syntheticPng="iVBORw0KGgoAAAANSUhEUgAAAIAAAACACAIAAABMXPacAAADwElEQVR42u2dPW4bMRBGl4S6VDlC2kBAruAmSOvGVRo3uUfukSaNKzVqBTe5QoAgbY7gKvWmICJQqzWXyx2SQ+p9na3VmvreDDn8WcuM4zigerJYAAAAIAAAAAEAAKi8dlggKGOM/2PMHAsAktaPvz7N/DKIwTATFnF/Yv3Fq/tTwGTGgLzuu7SYdE0AoAq6mfBfTAIAkAEAQAAAAErSOI5mf1oeq1+fCgCADOg9CcIzYZYixCYEw/Va0P40sBZUHoOfHMtvAQBjAAAQAACAAAAABAAAIAAAAAEAAFIKHIlB2QEYY37cf4RBHQDO/WEYYFABwNl9JxgUBTBxHwZFAcy6D4NCAALuwyA7gEX3YZARQKT7MMgCYJX7MBAGkOA+DMQAJLsPAwEAG92HwaDkMVXHQMkRsdloyNe29I8tEv6+7o7PdRksJmKO5iUCEHe/LgPf+ofvn68vODw+ZcKQAiCT+7UYnN2ftX4Wg2ALrSr3y4/J8e771wi20KpyvzCDVe5nYmC1uV8+D+LdT7teBkBJ98swcDdPc9O9S6R5Vqf7uRlscV+WgVXr/o3Mk61m9zMxUHU3q9z9fHmwfSwVGY2tfvf77ot2gbS6Oz5ra66eNbtCSxGOxN8/x4pNfPPuXnD2v73+mV2fSG4eh3N1V0GozhjQan+6/j8FkAEZ6/Emqibbmfvjf7XCYF0X5AqSgBLqpcA9I+/mu+/3P+73yivX1WPAt98vr7305f3btEbM3nPt3a5dPjOgC0IAuEwUf5O94iyMKogMkAvqieOzIzMASjBwWnR/ey8k0o/10wXNVkGRV8r+3dsdhP0pWCur1jdahm6vhbbXP4kTseTZVuF7xjAwxhwenxL2BqTcH7rckIn57qJJpbSKgewJ0d66oFW1/9nB+L5I/Hyu7dX9SBKrGOQ4HS3fBS2umKbdcPEzb3mypeLzAVl2xL4+fAi9eviZL/AnK6CRa9HuGvfGQCrkKG133XQ7E3f8/YBI73wMBazvAUB4ycE3dNW2zCSDxVO2k0E4crlN+fZkwwCcs/F9i04GbZeh8b1KPC0A1KcFgBsSAAAAAAQAACAAyE6PW3mgrMMM8LfmAVAn/BtKAttf+Gue9/YMYDbeOZ5eJ/wbSgLbcfg3kQQ9nw1tIgls3+GvPwlsx+HfRBLY7sNfeRJEnYqIOWu1SrI3XIxxzY9L5jmYlfMcR3Jc63xgeLcxuNR2/a18kIug4OsUyocO+wGaMgBRhgIAAQAACAAAQAAAAAIAABAAAIAAAAAEgC71D/Fj8VKfDCSNAAAAAElFTkSuQmCC";
const bytes=Buffer.from(syntheticPng,"base64");
const originalFetch=globalThis.fetch;
const hosts=[];
globalThis.fetch=async(url,init={})=>{
 const host=new URL(String(url)).host;
 if(host==="generativelanguage.googleapis.com"||host==="api.x.ai"){
  const body=String(init.body||"");
  if(body.includes("SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT"))throw new Error("Synthetic privacy marker leaked.");
  hosts.push(host);
 }
 return originalFetch(url,init);
};
// Synthetic-only test fixture: these in-memory allowlists are not DPA evidence,
 // are never written to wrangler.toml, and must never be copied into production.
const env={
 AI_ENABLED:"true",CLINICAL_GATE_ENABLED:"true",ACTIVE_AI_PROVIDERS:"gemini,grok,qwen",
 DPA_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_CLINICAL_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_MEDIA_SCOPE_APPROVED_PROVIDERS:"gemini,qwen,grok",CLINICAL_AI_ALLOW_SENSITIVE_MEDIA:"true",
 CLINICAL_AUDIT_HMAC_KEY_V1:"synthetic-drawing-hmac-key-32-bytes-minimum",
 AI_CLINICAL_GEMINI_APPROVED:"true",AI_CLINICAL_GEMINI_MODEL_VALIDATED:"true",
 AI_CLINICAL_CLOUDFLARE_APPROVED:"true",AI_CLINICAL_CLOUDFLARE_MODEL_VALIDATED:"true",
 AI_CLINICAL_CLOUDFLARE_LICENSE_APPROVED:"true",AI_CLINICAL_QWEN_LICENSE_APPROVED:"true",
 AI_CLINICAL_GROK_APPROVED:"true",AI_CLINICAL_GROK_MODEL_VALIDATED:"true",
 GEMINI_API_KEY:process.env.GEMINI_API_KEY,XAI_API_KEY:process.env.XAI_API_KEY,
 AI_CLINICAL_GEMINI_MODEL:"gemini-3.5-flash-lite",AI_CLINICAL_CLOUDFLARE_MODEL:"@cf/qwen/qwen3.8-27b",AI_CLINICAL_GROK_MODEL:"grok-4.7",
 AI:{run:async(model,input)=>{
  const requestBody=JSON.stringify(input);
  if(requestBody.includes("SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT"))throw new Error("Synthetic privacy marker leaked to Cloudflare Workers AI.");
  hosts.push("api.cloudflare.com");
  let response,payload;
  for(let attempt=0;attempt<3;attempt++){
   response=await originalFetch("https://api.cloudflare.com/client/v4/accounts/"+accountId+"/ai/run/"+model,{method:"POST",headers:{Authorization:"Bearer "+process.env.CLOUDFLARE_API_TOKEN,"Content-Type":"application/json"},body:requestBody});
   payload=await response.json().catch(()=>({}));
   if(response.status!==429||attempt===2)break;
   const retryAfter=Number(response.headers.get("retry-after")||0);
   const delayMs=Math.min(10000,Math.max(retryAfter>0?retryAfter*1000:0,1000*(attempt+1)));
   await new Promise(resolve=>setTimeout(resolve,delayMs));
  }
  if(!response.ok||payload.success===false||!payload.result){const code=payload.errors?.[0]?.code;const message=String(payload.errors?.[0]?.message||"").replace(/[^a-zA-Z0-9 .:_-]/g," ").slice(0,180);throw new Error("Cloudflare Workers AI HTTP "+response.status+(code?" error "+code:"")+(message?": "+message:""));}
  return payload.result;
 }},
 DRAWING_PHOTOS:{get:async()=>({body:new Response(bytes).body,httpMetadata:{contentType:"image/png"}})}
};
const requestCtx={
 clinicalRoleVerified:true,consentVerified:true,piiSanitizedBackend:true,hmacValid:true,checkpointValid:true,
 isClinicalData:true,containsSensitiveMedia:true,
 providerApprovalMap:{
  gemini:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true},
  cloudflare:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true},
  grok:{dpaApproved:true,providerValidated:true,clinicalScopeAllowed:true,sensitiveMediaScopeAllowed:true}
 }
};
let result;
try{
 result=await runDrawingAiParallel({env,requestCtx,record:{clientName:"SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT",answers:{
 story:"Gambar rumah, pohon dan manusia sintetis. SYNTHETIC_CLIENT_MARKER_MUST_NOT_BE_SENT",
 household:"Informasi keluarga sintetis saja.",treeDescription:"Pohon sintetis.",personDescription:"Figur sintetis.",
 firstDrawn:"Rumah.",feeling:"Netral.",anythingElse:"Uji teknis tanpa data klien nyata."
 },photos:{htp:"synthetic-htp"}}});
}finally{globalThis.fetch=originalFetch;}
const report={mode:"SYNTHETIC ONLY",date:new Date().toISOString(),productionWorkerChanged:false,realClientDataUsed:false,syntheticImage:true,outboundHosts:hosts,
 primaryProvider:result.primaryProvider,draftProvider:result.draftProvider,degraded:result.degraded,reportSections:result.reportSections,status:result.status,
 providers:Object.fromEntries(Object.entries(result.providers).map(([k,v])=>[k,{status:v.status,model:v.model,error:v.error,resultCharacters:v.result?.length||0}])),
 humanReviewRequired:true,clinicalActivationAllowed:false};
await mkdir("validation-output",{recursive:true});
await writeFile("validation-output/drawing-vision-validation.json",JSON.stringify(report,null,2),"utf8");
console.log(JSON.stringify(report,null,2));
if(!["completed","partial"].includes(result.status)||result.providers?.gemini?.status!=="completed"||result.draftProvider!=="gemini")process.exitCode=1;
