"use strict";
// 2026-12-16: force the installed PWA shell to refresh cached dashboard assets for the Jurnaling Klien workspace.
const CACHE_PREFIX = "asesmen-klinis-shell-v81-hasil-terpadu-v1-";
let cacheNamePromise = null;
const SHELL_URLS = ["/","/qrcodejs.js?v=20261211-k2-qr-v1","/app-v20261210.js?v=20261222-hasil-terpadu-v1","/instruments.js?v=20261215-sesi25-explicit-skip-v2","/communication-instruments.js?v=20261212-sesi16-v1","/cognitive-instruments.js?v=20261212-sesi16-v1","/session16-personality-instruments.js?v=20261212-sesi16-personality-v1","/mbti-instrument.js?v=menu6-mbti40-v4","/session16-counselor-guide.js?v=20261212-sesi16-guide-v1","/session17-soft-skills-instruments.js?v=20261212-sesi17-v1","/session18-self-protection-instruments.js?v=20261212-sesi18-v1","/session19-sleep-recovery-instruments.js?v=20261212-sesi19-v1","/session20-grief-adaptation-instruments.js?v=20261212-sesi20-v1","/session21-academic-occupational-instruments.js?v=20261212-sesi21-v1","/session22-meaning-values-purpose-instruments.js?v=20261213-sesi22-v1","/session23-digital-wellbeing-instruments.js?v=20261213-sesi23-v1","/session24-social-welfare-instruments.js?v=20261213-sesi24-v1","/session25-trauma-instruments.js?v=20261215-sesi25-explicit-skip-v2","/session25-clinical-instruments.js?v=20261215-sesi25-ssct60-v1","/session25-narrative-exploration.js?v=20261214-sesi25-v2","/clinical-hub-bootstrap.js?v=15-sessions25-narrative","/psych-tools-workflow-htp-v3.js?v=20261222-hasil-terpadu-v1", "/drawing-session-client-v7.js","/mbti-instrument.js?v=menu6-mbti40-v4","/personality.html","/personality-client.js?v=menu6-mbti40-v4","/personality-assessment.html","/personality-assessments.js?v=menu6-assessments-v1","/personality-assessment-client.js?v=menu6-assessments-v2","/assessment.html","/hiv-assessment.html","/billing-dashboard.js?v=1.33","/billing.html","/client-registration.html","/billing.css?v=1.33","/billing-public.js?v=1.33","/dashboard-ui.js?v=20261216-telehealth-legacy-route-v1-journal-single-owner-v3","/summary-journaling-card-v20261210.js","/dashboard-recovery.js?v=20261216-landscape-nav-fix-v8-journal-relocation","/client-records-v20261210.js?v=20261222-hasil-terpadu-v1","/integrated-assessment-report-v20261210.js?v=20261222-hasil-terpadu-v1","/hiv-psychosocial-core.js?v=20261221-k1-q09-na-v1","/hiv-psychosocial-client.js?v=20261221-k1-q09-na-v1","/hiv-psychosocial-dashboard.js?v=20261211-k2-qr-popup-v1","/questionnaire-ui.css?v=20261213-responsive-v1","/telehealth-dashboard.css?v=3","/telehealth-dashboard.js?v=7","/telecounseling.html","/telehealth-client.html","/telehealth-client.js?v=1","/telehealth-client.css?v=1","/questionnaire-ui.js?v=20261213-responsive-v1","/jurnal.html","/client-journaling-v20261210.js","/manifest.webmanifest","/journal.webmanifest","/assets/logo-asesmen-klinis.png","/clinical-assessment-dashboard.js?v=20261214-session25-examiner-panels-v1&catalog=20261210-active-readiness1","/session25-tat-examiner.js?v=20261214-tat-examiner-v1","/theme-glass-violet-blue.css?v=20261206-consent-v1","/assistant-floating.css?v=20261222-hasil-terpadu-v1","/assistant-floating.js?v=20261222-hasil-terpadu-v1","/theme-glass-light.css?v=20261213-glass-light-v1","/hasil-asesmen-responsive.css?v=20261219-fullwidth-flat-v5","/counselor-workspace-redesign.js?v=20261214-layout3","/assets/counseling-illustration.svg","/counselor-login-glass.css?v=20261216-ruangteduh-v1","/clinical-workspace-clean.css?v=20261216-clean-shell-v1","/ruangteduh-dashboard.css?v=20261216-responsive-layout-v4","/ruangteduh-dashboard.js?v=20261216-rt-dashboard-v1","/professional-accounts-dashboard.js?v=20261216-multi-account-v1","/dashboard-drawer-navigation.js?v=20261216-desktop-slide-v7"];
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
    await self.registration.showNotification(urgent?"Pemberitahuan Penting — KedaiCerita":"KedaiCerita",options);
  })());
});
function safeNotificationTarget(rawUrl) {
  try {
    const candidate = new URL(typeof rawUrl === "string" ? rawUrl : "/", self.location.origin);
    // Push payloads are data, not trusted navigation instructions. Never leave this origin.
    if (candidate.origin !== self.location.origin) return new URL("/?notification=1", self.location.origin);
    return candidate;
  } catch (_) {
    return new URL("/?notification=1", self.location.origin);
  }
}
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const data=event.notification.data||{};
  const targetUrl=safeNotificationTarget(data.url);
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
