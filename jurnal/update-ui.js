(function(){
"use strict";
let dirty=false,updateShown=false,reloading=false;
function hasUnsavedJournal(){
  if(dirty)return true;
  return false;
}
function showUpdate(registration){
  if(updateShown||!registration.waiting)return;
  const root=document.getElementById("client-journal-root");
  if(!root)return;
  updateShown=true;
  const card=document.createElement("section");
  card.id="j30-update-banner";
  card.setAttribute("role","status");
  card.style.cssText="display:flex;align-items:center;gap:12px;margin:0 auto 14px;padding:14px 16px;border:1px solid #c7d2fe;border-radius:18px;background:linear-gradient(120deg,#eef2ff,#f5f3ff);color:#1e1b4b;box-shadow:0 5px 18px rgba(49,46,129,.08);font:14px/1.45 system-ui";
  const copy=document.createElement("div");
  copy.style.flex="1";
  const title=document.createElement("strong");
  title.textContent="Versi baru tersedia";
  title.style.display="block";
  const desc=document.createElement("span");
  desc.textContent="Nikmati peningkatan fitur dan perbaikan aplikasi. Jurnaling tetap bisa digunakan selama pembaruan disiapkan.";
  desc.style.fontSize="12px";
  copy.append(title,desc);
  const button=document.createElement("button");
  button.type="button";
  button.textContent="Perbarui sekarang";
  button.style.cssText="flex:none;border:0;border-radius:12px;padding:11px 13px;background:#6951d8;color:#fff;font-weight:800;font-size:12px";
  button.addEventListener("click",()=>{
    if(hasUnsavedJournal()){
      desc.textContent="Ada catatan yang belum tersimpan. Simpan jurnal terlebih dahulu agar tulisanmu tidak hilang, lalu pilih Perbarui sekarang.";
      const first=root.querySelector("#j30-send");
      if(first)first.scrollIntoView({behavior:"smooth",block:"center"});
      return;
    }
    button.disabled=true;
    button.textContent="Memperbarui…";
    registration.waiting.postMessage({type:"SKIP_WAITING"});
  });
  card.append(copy,button);
  root.insertBefore(card,root.firstChild);
}
function showReminderFallback(){
  const params=new URLSearchParams(window.location.search);
  if(params.get("reminder")!=="1")return;
  const root=document.getElementById("client-journal-root");
  if(!root||document.getElementById("j30-reminder-fallback"))return;
  const card=document.createElement("section");
  card.id="j30-reminder-fallback";
  card.setAttribute("role","status");
  card.style.cssText="display:flex;align-items:center;gap:12px;margin:0 auto 14px;padding:14px 16px;border:1px solid #c7d2fe;border-radius:18px;background:linear-gradient(120deg,#eef2ff,#f5f3ff);color:#1e1b4b;font:14px/1.45 system-ui";
  const copy=document.createElement("div");
  copy.style.flex="1";
  const title=document.createElement("strong");
  title.textContent="Waktunya mengisi jurnal harianmu";
  title.style.display="block";
  const message=document.createElement("span");
  message.textContent="Luangkan waktu sejenak untuk memahami perasaanmu hari ini. 💙";
  message.style.fontSize="12px";
  copy.append(title,message);
  const later=document.createElement("button");
  later.type="button";
  later.textContent="Nanti dulu";
  later.style.cssText="flex:none;border:1px solid #6951d8;border-radius:12px;padding:10px 13px;background:#fff;color:#4f3bb0;font-weight:800;font-size:12px";
  later.addEventListener("click",()=>{
    card.remove();
    const cleanUrl=window.location.pathname+window.location.hash;
    window.history.replaceState({},document.title,cleanUrl);
  });
  card.append(copy,later);
  root.insertBefore(card,root.firstChild);
}
function init(){
  showReminderFallback();
  if(!("serviceWorker" in navigator))return;
  navigator.serviceWorker.getRegistration("/jurnal/").then(registration=>{
    if(!registration)return;
    if(registration.waiting)showUpdate(registration);
    registration.addEventListener("updatefound",()=>{
      const installing=registration.installing;
      if(!installing)return;
      installing.addEventListener("statechange",()=>{
        if(installing.state==="installed"&&navigator.serviceWorker.controller)showUpdate(registration);
      });
    });
    registration.update().catch(()=>{});
    window.setInterval(()=>{if(document.visibilityState==="visible")registration.update().catch(()=>{});},30*60*1000);
    document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")registration.update().catch(()=>{});});
    navigator.serviceWorker.addEventListener("controllerchange",()=>{
      if(reloading)return;
      reloading=true;
      window.location.reload();
    });
  }).catch(()=>{});
  document.addEventListener("input",event=>{
    if(event.target&&event.target.matches("#j30-t,#j30-f,#j30-x"))dirty=true;
  },true);
  document.addEventListener("change",event=>{
    if(event.target&&event.target.matches("#j30-sleep,[data-emotion]"))dirty=true;
  },true);
  window.addEventListener("jurnaling:entry-saved",()=>{dirty=false;});
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();