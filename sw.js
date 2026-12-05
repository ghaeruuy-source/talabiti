// يخلي طلبيتي ينثبت كتطبيق. الصفحات دائماً من الشبكة حتى ما يطلع إصدار قديم.
const CACHE="talabiti-v1";
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(["./","style.css?v=9","icons/icon-192.png"])).catch(()=>{}))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET"||new URL(r.url).origin!==location.origin)return;
  if(r.mode==="navigate")e.respondWith(fetch(r).catch(()=>caches.match("./")));
});
