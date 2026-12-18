// Increment this version whenever a shipped asset changes.
const cacheName = "afterbell-v2";
importScripts("offline-files.js");
const urls = new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache = await caches.open(cacheName);
    for(let i=0;i<files.length;i+=6) await cache.addAll(files.slice(i,i+6));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(k=>k.startsWith("afterbell-") && k!==cacheName).map(k=>caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const url=new URL(event.request.url);
  url.search="";
  if(event.request.method==="GET" && urls.has(url.href)){
    event.respondWith(caches.open(cacheName).then(async cache=>
      await cache.match(url.href) || fetch(event.request)));
  }
});
