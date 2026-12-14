const CACHE='perme-contatori-shell-v11-20261214-attivita';
const PAGE=new URL('./index.html',self.location.href).href;
const ROOT=new URL('./',self.location.href).href;
const ASSETS=['./attivita.js','./manifest.webmanifest','../app/icon-192.png','../app/icon-512.png','../app/icon-maskable-512.png'].map(path=>new URL(path,self.location.href).href);
self.addEventListener('install',e=>{
 e.waitUntil(caches.open(CACHE).then(async cache=>{
  await cache.add(new Request(PAGE,{cache:'reload'}));
  await Promise.allSettled(ASSETS.map(url=>cache.add(new Request(url,{cache:'reload'}))));
  await self.skipWaiting();
 }));
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('perme-contatori-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);
 const path=u.origin+u.pathname;
 if(e.request.mode==='navigate'&&(path===ROOT||path===PAGE)){
  e.respondWith((async()=>{
   let response;
   try{response=await fetch(e.request);}catch(_){}
   if(response&&response.ok&&response.headers.get('content-type')?.includes('text/html')){
    const copy=response.clone();
    e.waitUntil(caches.open(CACHE).then(cache=>cache.put(PAGE,copy)).catch(()=>{}));
   }
   if(response&&response.status<500)return response;
   const previous=await caches.open(CACHE).then(cache=>cache.match(PAGE)).catch(()=>null);
   return previous||response||Response.error();
  })());
 }else if(ASSETS.includes(path)){
  e.respondWith(caches.open(CACHE).then(cache=>cache.match(path)).catch(()=>null).then(hit=>hit||fetch(e.request)));
 }
});
