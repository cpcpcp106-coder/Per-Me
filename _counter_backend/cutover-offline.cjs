'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),candidate=path.resolve(process.argv[2]);
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
const server=http.createServer((req,res)=>{
 const pathname=new URL(req.url,'http://127.0.0.1').pathname;
 if(!pathname.startsWith('/Per-Me/')){res.writeHead(404);res.end();return;}
 let rel=decodeURIComponent(pathname.slice('/Per-Me/'.length));
 if(!rel||rel.endsWith('/'))rel+='index.html';
 let file=path.resolve(candidate,rel);
 if(!file.startsWith(candidate+path.sep)){res.writeHead(404);res.end();return;}
 if(!fs.existsSync(file))file=path.resolve(root,rel);
 if(!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 if(req.method==='HEAD')res.end();else fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port,base=origin+'/Per-Me/';
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const c=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
  await c.route('https://**/*',async route=>{
   const u=new URL(route.request().url());
   if(u.hostname==='perme-contatori-staging.cpcpcp106.workers.dev'&&u.pathname==='/v1/counts'&&route.request().method()==='GET'){
    const counts=Object.fromEntries(u.searchParams.getAll('metric').map(k=>[k,k==='visite'?7:0]));
    return route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':origin},json:{series:'nuova-v1',counts}});
   }
   if(u.hostname==='countapi.mileshilliard.com'&&u.pathname.includes('/api/v1/get/'))return route.fulfill({status:404,headers:{'Access-Control-Allow-Origin':'*'},json:{error:'Key not found'}});
   return route.abort();
  });
  const app=await c.newPage();await app.goto(base+'app/',{waitUntil:'domcontentloaded'});
  await app.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});
  const cached=await app.evaluate(async()=>{
   const keys=await caches.keys(),cache=await caches.open(keys.find(k=>k.startsWith('perme-reader-d1-')));
   return (await cache.keys()).map(r=>r.url);
  });
  for(const key of ['analytics.js?v=d1-20261213-v1','gradimento.js?v=d1-20261213-v1','app/main.js?v=26'])assert.ok(cached.some(u=>u.endsWith(key)),key);
  await c.setOffline(true);
  await app.reload({waitUntil:'domcontentloaded'});
  assert.ok(await app.locator('h1').isVisible());
  await app.waitForFunction(()=>document.querySelector('#connection')?.textContent.includes('Offline'));
  assert.ok(await app.evaluate(()=>Boolean(window.PerMeGradimento)));
  console.log('PASS app offline: service worker reale, cache nuova e script gradimento presenti.');
  await c.setOffline(false);
  const panel=await c.newPage();await panel.goto(base+'contatori-personali/',{waitUntil:'domcontentloaded'});
  await panel.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:30000});
  await panel.waitForFunction(()=>document.querySelector('#d1-status')?.textContent.includes('Dati aggiornati'));
  assert.equal(await panel.locator('[data-metric="visite"]').innerText(),'7');
  await c.setOffline(true);
  await panel.reload({waitUntil:'domcontentloaded'});
  await panel.waitForFunction(()=>document.querySelector('#d1-status')?.textContent.includes('Ultima lettura confermata'),{},{timeout:15000});
  assert.equal(await panel.locator('[data-metric="visite"]').innerText(),'7');
  console.log('PASS pannello personale offline: shell aggiornata e ultimo valore confermato, non trasformato in zero.');
  await c.close();
 }finally{await browser.close();await new Promise(r=>server.close(r));}
})().catch(e=>{console.error(e);process.exitCode=1;});
