'use strict';
// Prova reale in Chromium locale al runner: testo aggiornato, reflow e salvataggio offline.
// Non certifica un Samsung fisico né la correttezza clinica/giuridica delle fonti.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const axe=require('axe-core');
const root=path.resolve(__dirname,'..');
const manifest=JSON.parse(fs.readFileSync(path.join(root,'monitoraggio/approfondimenti-2026-12-15-manifest.json'),'utf8'));
const report={checked_at_utc:new Date().toISOString(),status:'RUNNING',pages:[],offline:[],copy:[],errors:[],limits:['Emulazione 320 e 390 px, non Samsung fisico','Ingrandimento CSS di ogni carattere, non zoom nativo','axe può lasciare controlli incompleti','Nessun invio, voto o accesso a servizi reali']};
const output=path.join(root,'monitoraggio/approfondimenti-2026-12-15-collaudo.json');
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 if(!pathname.startsWith('/Per-Me/')){res.writeHead(404);return res.end();}
 let file=path.resolve(root,pathname.slice('/Per-Me/'.length)||'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
let browser;
const save=()=>fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const base=origin+'/Per-Me/';
 const allowedImages=new Set((manifest.external_images||[]).map(u=>{const x=new URL(u);return x.origin+x.pathname;}));
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await context.route('**/*',route=>{
  const u=new URL(route.request().url());
  // Le reti esterne, incluse metriche e moduli, sono bloccate salvo le foto dichiarate.
  if(u.origin!==origin){
   if(route.request().resourceType()==='image'&&allowedImages.has(u.origin+u.pathname))return route.continue();
   return route.abort();
  }
  return route.continue();
 });
 for(const target of manifest.targets){
  const page=await context.newPage();
  page.on('pageerror',err=>report.errors.push({path:target.path,error:String(err)}));
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const response=await page.goto(base+target.path,{waitUntil:'networkidle'});
   assert.equal(response.status(),200,target.path);
   assert.equal(await page.locator('main h1').count(),1,target.path+' H1');
   assert.ok(await page.locator('main img[alt]').count(),target.path+' foto');
   assert.ok(await page.locator('a[href^="https://www.facebook.com/PerMeGuide"]').count(),target.path+' Facebook');
   await page.locator('main figure img,main img').first().scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const img=document.querySelector('main figure img,main img');return img?.complete&&img.naturalWidth>0;},null,{timeout:15000});
   const online=(await page.locator('main').textContent()).replace(/\s+/g,' ').trim();
   assert.ok(target.offline_probes?.length,target.path+' ha un riscontro nuovo nel manifest');
   for(const probe of target.offline_probes)assert.ok(online.includes(probe),target.path+' nuovo testo online: '+probe.slice(0,70));
   const idResult=await page.evaluate(()=>{
    const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
    const missing=[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash.length>1&&!document.getElementById(decodeURIComponent(a.hash.slice(1)))).map(a=>a.hash);
    return {duplicates:ids.length-new Set(ids).size,missing};
   });
   assert.equal(idResult.duplicates,0,target.path+' ID');assert.deepEqual(idResult.missing,[],target.path+' ancore');
   const layout=[];
   for(const zoom of [1,2]){
    if(zoom===2)await page.evaluate(()=>{
     // Raddoppia ogni font calcolato: include anche le dimensioni fissate in px.
     const snapshot=[...document.querySelectorAll('body *')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);
     for(const [el,size] of snapshot)if(Number.isFinite(size)&&size>0)el.style.setProperty('font-size',size*2+'px','important');
    });
    const dims=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    layout.push({zoom,...dims});assert.ok(dims.scroll<=dims.viewport+1,target.path+' reflow '+width+' '+zoom+'x: '+JSON.stringify(dims));
   }
   await page.goto(base+target.path,{waitUntil:'networkidle'});
   await page.addScriptTag({content:axe.source});
   const a11y=await page.evaluate(async()=>{
    const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
    return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))};
   });
   report.pages.push({path:target.path,width,layout,a11y});save();
   assert.deepEqual(a11y.violations,[],target.path+' axe '+width);
  }
  // Esercita gli eventuali nuovi pulsanti Copia, inclusa la selezione di ripiego.
  for(const denied of [false,true]){
   await page.goto(base+target.path,{waitUntil:'networkidle'});
   await page.evaluate(fail=>{
    Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{if(fail)throw Error('Appunti negati');window.__copied=text;}}});
    if(fail)document.execCommand=()=>false;
   },denied);
   for(const button of await page.locator('[data-copia]:visible,[data-copy]:visible').all()){
    const id=await button.getAttribute('data-copia')||await button.getAttribute('data-copy');
    const expected=(await page.locator('[id="'+id+'"]').innerText()).trim();
    await button.click();
    await page.waitForFunction(({denied,expected})=>(denied?window.getSelection().toString().trim():window.__copied)===expected,{denied,expected},{timeout:3000});
    const result=await page.evaluate(()=>({copied:window.__copied,selected:window.getSelection().toString()}));
    assert.equal(denied?result.selected.trim():result.copied,expected,target.path+' copia '+denied);
    report.copy.push({path:target.path,target:id,clipboard_denied:denied,status:'PASS'});
   }
  }
  await page.close();
 }
 // Una sincronizzazione reale dalla copia del sito; poi apertura senza connessione.
 const offlineContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 await offlineContext.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 const reader=await offlineContext.newPage();
 await reader.goto(base+'app/',{waitUntil:'networkidle'});
 await reader.waitForFunction(()=>Boolean(JSON.parse(localStorage.getItem('perme-app-offline-20261014')||'{}').updated),null,{timeout:120000});
 await reader.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Installazione service worker non completata entro 20 secondi')),20000))]));
 await reader.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
 const expected=await reader.evaluate(paths=>{
  const store=JSON.parse(localStorage.getItem('perme-app-offline-20261014')||'{}');
  const guides=paths.map(path=>store.guides.find(g=>g.path===path)).filter(Boolean);
  return {missing:paths.filter(path=>!guides.some(g=>g.path===path)),guides:guides.map(g=>({path:g.path,content:g.content,title:g.title})),updated:store.updated};
 },manifest.targets.map(t=>t.path));
 assert.deepEqual(expected.missing,[],'Tutte le guide modificate sono entrate nel lettore');
 for(const g of expected.guides){
  const saved=await reader.evaluate(content=>new DOMParser().parseFromString(content,'text/html').body.textContent.replace(/\s+/g,' ').trim(),g.content);
  for(const probe of manifest.targets.find(t=>t.path===g.path).offline_probes)assert.ok(saved.includes(probe),g.path+' nuovo testo nell’archivio: '+probe.slice(0,70));
 }
 await offlineContext.setOffline(true);
 await reader.reload({waitUntil:'domcontentloaded'});
 assert.equal(await reader.locator('h1').count(),1,'App riaperta dalla cache senza rete');
 for(const g of expected.guides){
  // openGuide è la funzione del prodotto: il browser usa l’archivio effettivamente persistito.
  await reader.evaluate(path=>openGuide(path,false),g.path);
  assert.equal(await reader.locator('#reader-title').innerText(),g.title,g.path+' titolo offline');
  const content=await reader.locator('#reader-content').innerHTML();
  assert.ok(content.length>100,g.path+' testo offline');
  const offlineText=(await reader.locator('#reader-content').textContent()).replace(/\s+/g,' ').trim();
  for(const probe of manifest.targets.find(t=>t.path===g.path).offline_probes)assert.ok(offlineText.includes(probe),g.path+' nuovo testo dopo riapertura offline: '+probe.slice(0,70));
  assert.ok(await reader.locator('#reader-warning').isVisible(),g.path+' avviso offline');
  const missingHeadings=await reader.evaluate(saved=>{
   const doc=new DOMParser().parseFromString(saved,'text/html');
   const expected=[...doc.querySelectorAll('h2,h3')].map(e=>e.textContent.trim()).filter(Boolean);
   const actual=document.getElementById('reader-content').textContent;
   return expected.filter(t=>!actual.includes(t));
  },g.content);
  assert.deepEqual(missingHeadings,[],g.path+' sezioni preservate offline');
  report.offline.push({path:g.path,title:g.title,status:'PASS'});
 }
 await offlineContext.setOffline(false);await offlineContext.close();await context.close();
 assert.equal(report.errors.length,0,'Errori JavaScript');report.status='PASS';
}
run().catch(error=>{report.status='FAIL';report.error=String(error.stack||error);process.exitCode=1;}).finally(async()=>{
 try{await browser?.close()}finally{server.close();save();console.log(JSON.stringify({status:report.status,pages:report.pages.length,offline:report.offline.length,copy:report.copy.length,error:report.error},null,2));}
});
