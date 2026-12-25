// Mecmûa service worker: çevrimdışı sayfası ve ikonlar.
// Sayfalar her zaman ağdan alınır (yeni sürüm hemen gelir). Ağ yoksa "Bağlantı yok" sayfası gösterilir;
// site giriş ve eşitleme için Firebase'e bağlı olduğundan ana sayfa çevrimdışı açılmaz.
// Firebase, Google ve diğer sitelere giden istekler önbelleğe alınmaz.
const SURUM="20261225215433";const K="mecmua-"+SURUM;
const KABUK=["/offline.html","/manifest.webmanifest","/icon.svg","/ikon/icon-192.png","/ikon/icon-512.png","/ikon/icon-maskable-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(K).then(c=>c.addAll(KABUK)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(L=>Promise.all(L.filter(k=>k.startsWith("mecmua-")&&k!==K).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(r.mode==="navigate"){e.respondWith(fetch(r).catch(()=>caches.match("/offline.html")));return}
  if(KABUK.includes(u.pathname))e.respondWith(caches.match(u.pathname).then(x=>x||fetch(r)))});
