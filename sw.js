"use strict";
const CACHE_PREFIX = "asesmen-klinis-shell-v47-htp-readiness-consent-v7-";
let cacheNamePromise = null;
const SHELL_URLS = ["/","/qrcodejs.js?v=20261211-k2-qr-v1","/app-v20261210.js?v=20261216-release136","/instruments.js?v=20261212-sesi16-v1","/communication-instruments.js?v=20261212-sesi16-v1","/cognitive-instruments.js?v=20261212-sesi16-v1","/session16-personality-instruments.js?v=20261212-sesi16-personality-v1","/session16-counselor-guide.js?v=20261212-sesi16-guide-v1","/session17-soft-skills-instruments.js?v=20261212-sesi17-v1","/session18-self-protection-instruments.js?v=20261212-sesi18-v1","/session19-sleep-recovery-instruments.js?v=20261212-sesi19-v1","/session20-grief-adaptation-instruments.js?v=20261212-sesi20-v1","/session21-academic-occupational-instruments.js?v=20261212-sesi21-v1","/session22-meaning-values-purpose-instruments.js?v=20261213-sesi22-v1","/session23-digital-wellbeing-instruments.js?v=20261213-sesi23-v1","/clinical-hub-bootstrap.js?v=13-session19-isolation","/psych-tools-workflow-htp-v3.js","/drawing-session-client-v7.js","/mbti-instrument.js?v=menu6-mbti40-v2","/personality.html","/personality-client.js?v=menu6-mbti40-v1","/assessment.html","/hiv-assessment.html","/dashboard-ui.js?v=20261216-telehealth-session-v1","/summary-journaling-card-v20261210.js","/dashboard-recovery.js?v=20261211-lgbtq-menu-v1","/client-records-v20261210.js","/integrated-assessment-report-v20261210.js","/hiv-psychosocial-core.js?v=20261212-no-prev-v1","/hiv-psychosocial-client.js?v=20261212-no-prev-v1","/hiv-psychosocial-dashboard.js?v=20261211-k2-qr-popup-v1","/questionnaire-ui.css?v=20261212-no-prev-v1","/questionnaire-ui.js?v=20261212-no-prev-v1","/jurnal.html","/client-journaling-v20261210.js?v=20261216-dashboard-auth-refresh-v1","/manifest.webmanifest","/journal.webmanifest","/assets/logo-asesmen-klinis.png","/clinical-assessment-schema.js","/clinical-assessment-scoring.js","/clinical-assessment-dashboard.js","/theme-modern-lavender-counselor.css?v=20261212-counselor-palette-v2","/assistant-floating.css?v=20261212-copilot-v3","/assistant-floating.js?v=20261212-copilot-v3","/counselor-workspace-redesign.css?v=20261212-palette2","/theme-glass-light.css?v=20261213-glass-light-v1","/counselor-workspace-redesign.js?v=20261212-layout2","/telehealth-dashboard.js?v=5","/telehealth-dashboard.css?v=2","/telehealth-client.html","/telehealth-client.js?v=1","/telehealth-client.css?v=1"];
async function currentCacheName() {
  if (!cacheNamePromise) {
    cacheNamePromise = (async () => {
      try {
        const response = await fetch("/api/version",{cache:"no-store"});
        if (response.ok) {
          const data = await response.json();
          if (data && data.version) return CACHE_PREFIX + data.version;
        }
      } catch (_) {}
      const names = await caches.keys();
      const existing = names.filter(name=>name.startsWith(CACHE_PREFIX)).sort();
      return existing[existing.length-1] || CACHE_PREFIX + "offline";
    })();
  }
  return cacheNamePromise;
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const name=await currentCacheName();
    const cache=await caches.open(name);
    await Promise.allSettled(SHELL_URLS.map(url=>cache.add(url)));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const current=await currentCacheName(), names=await caches.keys();
    await Promise.all(names.filter(name=>name.startsWith("asesmen-klinis-shell-")&&name!==current).map(name=>caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request=event.request;
  if(request.method!=="GET")return;
  const url=new URL(request.url);
  if(url.origin!==self.location.origin||url.pathname.startsWith("/api/")||url.pathname.startsWith("/jurnal/"))return;
  if(request.mode==="navigate"){
    event.respondWith((async()=>{
      const cache=await caches.open(await currentCacheName());
      try{
        // Network-first keeps the installed PWA shell current after deployments.
        const response=await fetch(request,{cache:"no-store"});
        if(response&&response.ok)cache.put(request,response.clone()).catch(()=>{});
        return response;
      }catch(_){
        const exact=await cache.match(request);
        const pathOnly=await cache.match(url.origin+url.pathname);
        return exact||pathOnly||(await cache.match("/"))||Response.error();
      }
    })());
    return;
  }
  if(["script","style","image","font"].includes(request.destination)||/\.(?:webmanifest|js|css)(?:$|\?)/.test(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(await currentCacheName());
      // Online assets are network-first; the Cache API is only an offline fallback.
      // This prevents old dashboard scripts from masking a newly deployed fix.
      try{
        const response=await fetch(request,{cache:"no-store"});
        if(response&&response.ok)cache.put(request,response.clone()).catch(()=>{});
        if(response)return response;
      }catch(_){}
      return (await cache.match(request))||Response.error();
    })());
  }
});
self.addEventListener("push",event=>{
  let payload={};
  try{payload=event.data?event.data.json():{};}catch(_){}
  const urgent=payload.urgency===true||payload.severity==="urgent";
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    const visibleWindows=windows.filter(client=>client.visibilityState==="visible");
    if(visibleWindows.length){
      visibleWindows.forEach(client=>{
        try{client.postMessage({type:"asesmen-push-notification",notificationId:payload.id||""});}catch(_){}
      });
      return;
    }
    const options={
      body:urgent?"Ada sinyal yang memerlukan perhatian. Buka aplikasi untuk meninjau dengan aman.":"Ada aktivitas baru dari klien. Buka aplikasi untuk meninjau dengan aman.",
      icon:"/assets/logo-asesmen-klinis.png",badge:"/assets/logo-asesmen-klinis.png",
      tag:payload.id||(urgent?"asesmen-klinis-urgent":"asesmen-klinis-update"),
      data:{url:payload.url||"/?notification=1",eventType:payload.eventType||"client_update",notificationId:payload.id||""},
      renotify:false,silent:false,
      vibrate:urgent?[250,100,250,100,400]:[120,60,120],
      requireInteraction:urgent
    };
    await self.registration.showNotification(urgent?"Pemberitahuan Penting — Asesmen Klinis":"Asesmen Klinis",options);
  })());
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const data=event.notification.data||{};
  const targetUrl=new URL(data.url||"/",self.location.origin);
  if(data.notificationId)targetUrl.searchParams.set("notificationId",data.notificationId);
  const target=targetUrl.href;
  event.waitUntil((async()=>{
    const windows=await self.clients.matchAll({type:"window",includeUncontrolled:true});
    for(const client of windows){
      if("focus" in client){
        await client.focus();
        if("navigate" in client)await client.navigate(target);
        try{client.postMessage({type:"asesmen-notification-opened",notificationId:data.notificationId||""});}catch(_){}
        return;
      }
    }
    if(self.clients.openWindow){
      const opened=await self.clients.openWindow(target);
      if(opened&&data.notificationId){
        try{opened.postMessage({type:"asesmen-notification-opened",notificationId:data.notificationId});}catch(_){}
      }
    }
  })());
});
