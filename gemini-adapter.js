export const GEMINI_API_BASE="https://generativelanguage.googleapis.com/v1beta/models/";
export const GEMINI_DEFAULT_MODEL="gemini-3.5-flash-lite";
export function geminiProviderStatus(env={},options={}) {
 if(String(env.AI_CLINICAL_EXTERNAL_PROVIDERS_ENABLED||"false")!=="true") return "blocked_external_providers_disabled";
 if(String(env.AI_GEMINI_CLINICAL_APPROVED||"false")!=="true") return "blocked_pending_clinical_data_processing_approval";
 if(String(env.AI_GEMINI_MODEL_VALIDATED||"false")!=="true") return "blocked_pending_model_validation";
 if(options.allowParallel!==true&&String(env.AI_CLINICAL_PRIMARY_PROVIDER||"").toLowerCase()!=="gemini") return "blocked_not_selected_as_provider";
 if(typeof env.GEMINI_API_KEY!=="string"||!env.GEMINI_API_KEY.trim()) return "blocked_missing_credential";
 return "ready_client_consent_still_required";
}
export async function callGeminiClinicalModel(env,systemInstruction,userContent,options={}) {
 const status=geminiProviderStatus(env,{allowParallel:options.allowParallel===true});
 if(status!=="ready_client_consent_still_required"){const e=new Error("Provider Gemini belum memenuhi gerbang aktivasi.");e.code="GEMINI_PROVIDER_NOT_READY";e.detail=status;throw e;}
 const model=String(env.GEMINI_MODEL||GEMINI_DEFAULT_MODEL).trim();
 if(!/^[a-zA-Z0-9._-]{1,100}$/.test(model)){const e=new Error("Model Gemini tidak valid.");e.code="GEMINI_MODEL_INVALID";throw e;}
 const parts=[];
 if(Array.isArray(userContent)) for(const item of userContent){
  if(item?.type==="image"&&item.source?.type==="base64") parts.push({inlineData:{mimeType:item.source.media_type,data:item.source.data}});
  else if(item?.type==="text") parts.push({text:String(item.text||"")});
 } else parts.push({text:typeof userContent==="string"?userContent:JSON.stringify(userContent)});
 const controller=new AbortController(), timeout=Math.min(55000,Math.max(10000,Number(options.timeoutMs)||45000));
 const timer=setTimeout(()=>controller.abort(),timeout);
 try {
  let response;
  try {response=await fetch(GEMINI_API_BASE+encodeURIComponent(model)+":generateContent",{method:"POST",headers:{"content-type":"application/json","x-goog-api-key":env.GEMINI_API_KEY.trim()},body:JSON.stringify({systemInstruction:{parts:[{text:String(systemInstruction||"")}]},contents:[{role:"user",parts}],generationConfig:{temperature:0.2,maxOutputTokens:Number.isFinite(options.maxOutputTokens)?Math.min(8192,Math.max(256,options.maxOutputTokens)):3000}}),signal:controller.signal});}
  catch(cause){const e=new Error(cause?.name==="AbortError"?"Provider Gemini melewati batas waktu.":"Tidak dapat menghubungi Gemini.");e.code=cause?.name==="AbortError"?"GEMINI_TIMEOUT":"GEMINI_NETWORK_ERROR";throw e;}
  if(!response.ok){let providerMessage="";try{providerMessage=String((await response.json())?.error?.message||"").toLowerCase();}catch(_){}
   let code="GEMINI_REQUEST_REJECTED",message="Permintaan ditolak Gemini.",httpStatus=502;
   if(response.status===400){code="GEMINI_INVALID_REQUEST";message="Format permintaan Gemini tidak diterima.";}
   else if(response.status===401||response.status===403){code="GEMINI_KEY_OR_PERMISSION";message="API key atau izin Gemini ditolak.";}
   else if(response.status===429){code="GEMINI_RATE_LIMITED";message="Batas penggunaan Gemini tercapai.";httpStatus=429;}
   else if(response.status>=500){code="GEMINI_UNAVAILABLE";message="Layanan Gemini tidak tersedia.";}
   else if(providerMessage.includes("api key not valid")){code="GEMINI_KEY_INVALID";message="API key Gemini tidak valid.";}
   const e=new Error(message);e.code=code;e.httpStatus=httpStatus;throw e;
  }
  let data;try{data=await response.json();}catch(_){const e=new Error("Respons Gemini bukan JSON valid.");e.code="GEMINI_INVALID_RESPONSE";throw e;}
  const candidate=data?.candidates?.[0];
  if(["SAFETY","BLOCKLIST","PROHIBITED_CONTENT"].includes(candidate?.finishReason)){const e=new Error("Gemini menolak permintaan berdasarkan kebijakan keamanan.");e.code="GEMINI_SAFETY_BLOCK";throw e;}
  if(candidate?.finishReason==="MAX_TOKENS"){const e=new Error("Keluaran Gemini terpotong.");e.code="GEMINI_OUTPUT_TRUNCATED";throw e;}
  const text=(candidate?.content?.parts||[]).map(p=>String(p?.text||"")).join("\n").trim();
  if(!text){const e=new Error("Gemini tidak mengembalikan teks.");e.code="GEMINI_EMPTY_OUTPUT";throw e;}
  return {text,model:data.modelVersion||model,usage:data.usageMetadata||null};
 } finally {clearTimeout(timer);}
}