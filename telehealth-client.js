(function(){
"use strict";
const status=document.getElementById("status"),video=document.getElementById("video"),join=document.getElementById("join"),close=document.getElementById("close");
const params=new URLSearchParams(location.search),sessionId=params.get("session")||"",token=new URLSearchParams(location.hash.replace(/^#/,"")).get("access")||"";
let deviceId="",api=null;
function getDeviceId(){
 const key="ruangteduh_telehealth_device";
 try{deviceId=localStorage.getItem(key)||"";}catch(_){}
 if(!/^[A-Fa-f0-9]{64}$/.test(deviceId)){
  const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
  deviceId=Array.from(bytes,x=>x.toString(16).padStart(2,"0")).join("");
  try{localStorage.setItem(key,deviceId);}catch(_){try{sessionStorage.setItem(key,deviceId);}catch(ignored){}}
 }
 return deviceId;
}
async function request(path){
 const response=await fetch(path,{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json","Accept":"application/json","X-Telehealth-Token":token},body:JSON.stringify({sessionId:sessionId,deviceId:getDeviceId()})});
 const data=await response.json().catch(()=>({}));
 if(!response.ok||!data.ok)throw new Error(data.message||"Akses sesi tidak berhasil.");
 return data;
}
function loadJitsiApi(){
 return new Promise((resolve,reject)=>{
  if(window.JitsiMeetExternalAPI)return resolve(window.JitsiMeetExternalAPI);
  const script=document.createElement("script");script.src="https://meet.jit.si/external_api.js";script.async=true;
  script.onload=()=>window.JitsiMeetExternalAPI?resolve(window.JitsiMeetExternalAPI):reject(new Error("API Jitsi tidak tersedia."));
  script.onerror=()=>reject(new Error("Layanan video Jitsi tidak dapat dimuat."));
  document.head.appendChild(script);
 });
}
async function enter(){
 join.disabled=true;status.textContent="Memverifikasi tautan dan perangkat…";
 try{
  await request("/api/telehealth/claim");
  const data=await request("/api/telehealth/join");
  const ExternalAPI=await loadJitsiApi();
  video.hidden=false;
  api=new ExternalAPI("meet.jit.si",{roomName:data.roomName,parentNode:video,width:"100%",height:"100%",userInfo:{displayName:"Peserta Uji KedaiCerita"},configOverwrite:{prejoinPageEnabled:true,disableDeepLinking:true,startWithAudioMuted:true,startWithVideoMuted:true,subject:"Ruang video uji coba KedaiCerita"},interfaceConfigOverwrite:{APP_NAME:"KedaiCerita — Uji Coba"}});
  api.addEventListener("videoConferenceJoined",()=>status.textContent="Terhubung ke ruang video uji coba.");
  api.addEventListener("readyToClose",leave);
  status.textContent="Ruang video siap. Izinkan kamera dan mikrofon jika diminta.";
 }catch(error){status.textContent=error.message;join.disabled=false;}
}
function leave(){
 if(api){try{api.dispose();}catch(_){}api=null;}
 video.replaceChildren();video.hidden=true;join.disabled=false;status.textContent="Ruang video ditutup.";
}
join.addEventListener("click",enter);close.addEventListener("click",leave);
if(!sessionId||!/^[A-Za-z0-9_-]{24,40}$/.test(sessionId)||!/^[A-Za-z0-9_-]{40,80}$/.test(token)){status.textContent="Tautan sesi tidak lengkap atau tidak valid.";join.disabled=true;}
else status.textContent="Tautan sesi siap diverifikasi. Tekan tombol untuk bergabung.";
window.addEventListener("pagehide",()=>{if(api){try{api.dispose();}catch(_){}api=null;}});
})();