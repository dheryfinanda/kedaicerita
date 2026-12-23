"use strict";
const CACHE_PREFIX = "jurnaling-harianku-shell-v5-";
const SHELL_URLS = [
  "/jurnal/",
  "/jurnal/journal.webmanifest",
  "/client-journaling-v20261210.js",
  "/jurnal/update-ui.js",
  "/assets/logo-asesmen-klinis.png"
];
async function currentCacheName() {
  try {
    const response = await fetch("/api/version", {cache:"no-store"});
    if (response.ok) {
      const data = await response.json();
      if (data && data.version) return CACHE_PREFIX + data.version;
    }
  } catch (_) {}
  return CACHE_PREFIX + "offline";
}
self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(await currentCacheName());
    await Promise.allSettled(SHELL_URLS.map(url => cache.add(url)));
  })());
});
self.addEventListener("message", event => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const current = await currentCacheName();
    const names = await caches.keys();
    await Promise.all(names.filter(name => (name.startsWith(CACHE_PREFIX) || name.startsWith("jurnaling-harianku-shell-v1-")) && name !== current).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith("/api/")) return;
  const journalAsset = url.pathname.startsWith("/jurnal/") || url.pathname === "/client-journaling.js" || url.pathname === "/assets/logo-asesmen-klinis.png";
  if (!journalAsset) return;
  if (request.mode === "navigate") {
    event.respondWith((async () => {
      const cache = await caches.open(await currentCacheName());
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
        return response;
      } catch (_) {
        return (await cache.match(request)) || (await cache.match("/jurnal/")) || Response.error();
      }
    })());
    return;
  }
  if (["script","style","image","font"].includes(request.destination) || /\.(?:webmanifest|js|css)(?:$|\?)/.test(url.pathname)) {
    event.respondWith((async () => {
      const cache = await caches.open(await currentCacheName());
      try {
        const response = await fetch(request, {cache:"no-store"});
        if (response && response.ok) cache.put(request, response.clone()).catch(() => {});
        if (response) return response;
      } catch (_) {}
      return (await cache.match(request)) || Response.error();
    })());
  }
});
self.addEventListener("push", event => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (_) {}
  const safeUrl = typeof payload.url === "string" && payload.url.startsWith("/jurnal/") ? payload.url : "/jurnal/";
  const options = {
    body: typeof payload.body === "string" ? payload.body.slice(0,240) : "Konselormu telah mengirim pembaruan. Buka Jurnaling Harianku untuk membacanya.",
    icon: "/assets/logo-asesmen-klinis.png",
    badge: "/assets/logo-asesmen-klinis.png",
    tag: payload.id || "jurnaling-harianku-update",
    renotify: false,
    data: {url:safeUrl,eventType:payload.eventType || ""},
    vibrate: [120,60,120]
  };
  if (payload.eventType === "daily_journal_reminder") {
    options.actions = [{action:"later",title:"Nanti dulu"}];
    options.tag = payload.id || "daily-journal-reminder";
    options.renotify = true;
    options.navigate = new URL(safeUrl, self.location.origin).href;
  }
  if (payload.eventType === "counselor_journal_reply") {
    options.navigate = new URL(safeUrl, self.location.origin).href;
  }
  const notificationTitle = payload.eventType === "counselor_journal_reply"
    ? (payload.title === "Balasan dari Konselor" ? "Balasan dari Konselor" : "Pesan baru dari Konselor")
    : "Jurnaling Harianku";
  event.waitUntil(self.registration.showNotification(notificationTitle, options));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  if (event.action === "later") return;
  const data = event.notification.data || {};
  const targetUrl = new URL(typeof data.url === "string" ? data.url : "/jurnal/", self.location.origin);
  if (!targetUrl.pathname.startsWith("/jurnal/")) targetUrl.pathname = "/jurnal/";
  targetUrl.search = "";
  if (data.eventType === "daily_journal_reminder") targetUrl.searchParams.set("reminder","1");
  if (data.eventType === "counselor_journal_reply") {
    const messageId = new URL(data.url || "/jurnal/", self.location.origin).searchParams.get("message");
    if (messageId && /^[A-Fa-f0-9-]{8,100}$/.test(messageId)) targetUrl.searchParams.set("message",messageId);
  }
  targetUrl.hash = "";
  event.waitUntil((async () => {
    const windows = await self.clients.matchAll({type:"window", includeUncontrolled:true});
    for (const client of windows) {
      if ("focus" in client) {
        await client.focus();
        if ("navigate" in client) await client.navigate(targetUrl.href);
        return;
      }
    }
    if (self.clients.openWindow) await self.clients.openWindow(targetUrl.href);
  })());
});
