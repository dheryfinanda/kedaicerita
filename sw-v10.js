"use strict";
const CACHE_PREFIX = "asesmen-klinis-shell-v11-";
let cacheNamePromise = null;
const SHELL_URLS = ["/","/psych-tools-workflow.js?v=20261211-client-id-cards-v1","/assessment.html","/hiv-assessment.html","/dashboard-ui.js?v=20261210-results-mount5","/summary-journaling-card-v20261210.js","/dashboard-recovery.js?v=20261210-results-mount5","/client-records-v20261210.js","/integrated-assessment-report-v20261210.js","/hiv-psychosocial-core.js","/hiv-psychosocial-client.js?v=20261211-k1-k2-intake-v1","/hiv-psychosocial-dashboard.js?v=20261211-k1-k2-intake-v1","/questionnaire-ui.css","/questionnaire-ui.js","/jurnal.html","/client-journaling-v20261210.js","/manifest.webmanifest","/journal.webmanifest","/assets/logo-asesmen-klinis.png","/clinical-assessment-schema.js","/clinical-assessment-scoring.js","/clinical-assessment-dashboard.js"];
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
