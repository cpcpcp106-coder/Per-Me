const CACHE='perme-reader-d1-20261213-v1';
const SHELL=['./','./index.html','./app.css?v=15','./catalogo-guide.js?v=13','./main.js?v=26','../analytics.js?v=d1-20261213-v1','../analytics.js?v=d1-20261213-v1','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png'];
const MENU='./menu-mediterraneo.html';
const MENU_ASSETS=['./menu-mediterraneo.css?v=1','./menu-mediterraneo.js?v=1','./ricette-mediterranee.js?v=1','../assets/logo-per-me.png','../assets/dieta-menu-spesa-originale.webp'];
const GUIDE_ASSETS=['../gradimento.js?v=d1-20261213-v1','../gradimento.css?v=5-20261210-canale','../lettura-guide.js?v=2','../instagram.js?v=1-20261212'];
self.addEventListener('install',event=>{
 // La nuova cache deve contenere le risorse pubblicate, anche se il browser ha una copia HTTP precedente.
 const assets=[...new Set([...SHELL,MENU,...MENU_ASSETS,...GUIDE_ASSETS])].map(asset=>new Request(asset,{cache:'reload'}));
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(assets)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('perme-reader-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 const menuAsset=MENU_ASSETS.includes('../assets/'+url.pathname.split('/').pop())&&url.pathname.includes('/assets/');
 const guideAsset=[...GUIDE_ASSETS,'../analytics.js?v=d1-20261213-v1','../analytics.js?v=d1-20261213-v1'].some(asset=>new URL(asset,self.location.href).href===url.href);
 if(!url.pathname.includes('/app/')&&!menuAsset&&!guideAsset)return;
 if(req.mode==='navigate'){
  const entry=url.pathname.endsWith('/menu-mediterraneo.html')?MENU:'./index.html';
  event.respondWith(fetch(req).then(res=>{
   if(res.ok){const copy=res.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(entry,copy)).catch(()=>{}))}
   return res;
  }).catch(async()=>await caches.match(entry)||Response.error()));
  return;
 }
 // In rete prendi le nuove risorse. Offline ripiega sulla cache.
 event.respondWith(fetch(req,{cache:'no-store'}).then(response=>{
  if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(req,copy)).catch(()=>{}))}
  return response;
 }).catch(()=>caches.match(req).then(hit=>hit||Response.error())));
});
