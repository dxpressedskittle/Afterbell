// Increment this version whenever a shipped asset changes.
const cacheName = "afterbell-v1";
const files = [
  "./", "index.html", "style.css", "library.js", "player.js",
  "games/drift.js", "games/arcade.js", "games/puzzles.js", "games/sports.js",
  "assets/mark.svg", "assets/outfit.woff2", "assets/racing.woff2",
  "assets/covers.webp", "assets/drift.webp"
];
const urls = new Set(files.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener("install",event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)));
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
