'use strict';
// Checkout locale, Chromium, API simulata: ogni richiesta esterna viene bloccata.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const baseline=JSON.parse(fs.readFileSync(path.join(root,'_counter_backend/history/cumulative-baseline-20261213.json'),'utf8')).baseline;
const sources=['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'];
const activeMetrics=['visite-attive-v1',...sources.map(source=>'attive-'+source+'-v1')];
const values=new Map(),receipts=new Set(),writes=[],checks=[],errors=[];
let origin,failReads=false,browser;
const total=type=>writes.filter(event=>event.type===type).length;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{
 const url=new URL(req.url,origin),send=(status,body,type='application/json')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store'});res.end(body);};
 if(url.pathname==='/__qa/v1/events'){
  assert.equal(req.method,'POST');let body='';for await(const chunk of req)body+=chunk;
  const event=JSON.parse(body);assert.ok(['visit','active-visit','interaction','install','first-launch'].includes(event.type));
  if(!receipts.has(event.id)){
   receipts.add(event.id);writes.push(event);
   const keys=event.type==='active-visit'?['visite-attive-v1','attive-'+event.source+'-v1']:
    event.type==='visit'?['visite',event.source]:event.type==='interaction'?[event.action]:[event.type==='install'?'installazioni':'primi-avvii'];
   for(const key of keys)values.set(key,(values.get(key)||0)+1);
  }
  return send(200,JSON.stringify({series:'nuova-v1',accepted:true,id:event.id}));
 }
 if(url.pathname==='/__qa/v1/counts'){
  if(failReads)return send(503,'{}');
  const selected=url.searchParams.getAll('metric');const keys=selected.length?selected:Object.keys(baseline);
  return send(200,JSON.stringify({series:'nuova-v1',...(keys.some(key=>activeMetrics.includes(key))?{activityVersion:'attivita-v1'}:{}),counts:Object.fromEntries(keys.map(key=>[key,values.get(key)||0]))}));
 }
 if(req.method!=='GET'&&req.method!=='HEAD')return send(405,'');
 if(!url.pathname.startsWith('/Per-Me/'))return send(404,'');
 let relative=decodeURIComponent(url.pathname.slice('/Per-Me/'.length));if(!relative||relative.endsWith('/'))relative+='index.html';
 const file=path.resolve(root,relative);if(!file.startsWith(root+path.sep))return send(403,'');
 if(!fs.existsSync(file)||!fs.statSync(file).isFile())return send(404,'');
 let body=fs.readFileSync(file);
 if(/\.(html|js)$/.test(file))body=body.toString()
  .replaceAll('https://perme-contatori-produzione.cpcpcp106.workers.dev',origin+'/__qa')
  .replace("location.hostname !== 'cpcpcp106-coder.github.io'","location.hostname !== '127.0.0.1'");
 send(200,req.method==='HEAD'?'':body,mime[path.extname(file)]||'application/octet-stream');
});
const ua='Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
async function context({reader=true,serviceWorkers='block',width=390}={}){
 const ctx=await browser.newContext({viewport:{width,height:844},serviceWorkers,...(reader?{userAgent:ua}:{})});
 // La simulazione di lettore avviene solo su questo server e con rete esterna negata.
 if(reader)await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
 await ctx.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort('blockedbyclient'));
 ctx.on('page',page=>page.on('pageerror',error=>errors.push(String(error))));
 return ctx;
}
async function check(name,run){await run();checks.push({name,pass:true});console.log('PASS '+name);}
async function waitFor(fn){for(let i=0;i<100&&!fn();i++)await new Promise(resolve=>setTimeout(resolve,20));assert.ok(fn(),'Richiesta locale non osservata');}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,executablePath:process.env.PERME_TEST_CHROME||undefined,args:['--no-sandbox','--disable-background-networking']});
 try{
  await check('Browser automatizzato reale: nessun evento, nessun beacon',async()=>{
   const ctx=await context({reader:false}),p=await ctx.newPage(),before=writes.length;
   await p.goto(origin+'/Per-Me/');await p.keyboard.press('PageDown');await p.waitForTimeout(250);
   assert.equal(await p.evaluate(()=>navigator.webdriver),true);assert.equal(writes.length,before);
   assert.equal(await p.locator('script[src*="cloudflareinsights"]').count(),0);await ctx.close();
  });
  const ctx=await context(),p=await ctx.newPage();await p.clock.install();
  await p.goto(origin+'/Per-Me/?utm_source=facebook');await waitFor(()=>total('visit')===1);
  await check('Il caricamento e dispatchEvent non producono attività',async()=>{
   await p.evaluate(()=>document.dispatchEvent(new Event('click',{bubbles:true})));
   await p.clock.fastForward(20000);assert.equal(total('active-visit'),0);
  });
  await check('Gesto da tastiera dopo il tempo visibile: una attività Facebook',async()=>{
   await p.keyboard.press('PageDown');await waitFor(()=>total('active-visit')===1);
   assert.equal(writes.find(event=>event.type==='active-visit').source,'facebook');
   await p.reload();await p.keyboard.press('PageDown');await p.clock.fastForward(11000);
   assert.equal(total('active-visit'),1);assert.equal(total('visit'),1);
  });
  await check('Il pannello esclude anche la guida già aperta e non scrive eventi',async()=>{
   const before=writes.length,panel=await ctx.newPage();await panel.goto(origin+'/Per-Me/contatori-personali/');
   await panel.waitForFunction(()=>document.getElementById('active-total').textContent==='1');
   assert.match(await panel.locator('#owner-status').innerText(),/escluso/);
   assert.equal(writes.length,before);await p.keyboard.press('PageDown');await p.clock.fastForward(31*60000);
   assert.equal(writes.length,before);await panel.close();
  });
  await ctx.close();
  for(const file of ['contatori-personali/','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
   await check(file+' — due serie distinte, 320 px e testo ingrandito',async()=>{
    const c=await context({width:320}),page=await c.newPage();await page.goto(origin+'/Per-Me/'+file);
    await page.waitForFunction(()=>document.getElementById('active-total').textContent==='1');
    assert.equal(await page.locator('#visite').innerText(),(baseline.visite+1).toLocaleString('it-IT'));
    const before=writes.length;await page.locator('#active-section summary').click();
    await page.evaluate(()=>{
     const targets=[...document.querySelectorAll('h1,h2,h3,h4,p,output,span,summary,button,small,a')];
     const sizes=targets.map(el=>parseFloat(getComputedStyle(el).fontSize));
     targets.forEach((el,i)=>{el.style.fontSize=sizes[i]*2+'px';});
    });
    const bounds=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(bounds.scroll<=bounds.width+1,JSON.stringify(bounds));assert.equal(writes.length,before);
    failReads=true;await page.locator('#refresh').click();await page.waitForFunction(()=>document.getElementById('active-status').textContent.includes('Impossibile'));
    assert.equal(await page.locator('#active-total').innerText(),'1');failReads=false;await c.close();
   });
  }
  await check('Pannello installabile: nuovo script disponibile offline, valore precedente esplicito',async()=>{
   const c=await context({serviceWorkers:'allow'}),page=await c.newPage();await page.goto(origin+'/Per-Me/contatori-personali/');
   await page.waitForFunction(()=>navigator.serviceWorker.controller);
   await page.waitForFunction(()=>caches.match(new URL('./attivita.js',location.href)).then(Boolean));
   await page.waitForFunction(()=>document.getElementById('active-total').textContent==='1');
   const before=writes.length;await c.setOffline(true);await page.reload();
   await page.waitForFunction(()=>document.getElementById('active-status').textContent.includes('Senza connessione'));
   assert.equal(await page.locator('#active-total').innerText(),'1');assert.equal(writes.length,before);await c.close();
  });
  await check('App guide: nuova cache analytics e apertura offline senza invii',async()=>{
   const c=await context({serviceWorkers:'allow'}),page=await c.newPage();await page.goto(origin+'/Per-Me/app/');
   await page.waitForFunction(()=>navigator.serviceWorker.controller);
   await page.waitForFunction(()=>caches.match(new URL('../analytics.js?v=d1-20261213-v1',location.href)).then(Boolean));
   await waitFor(()=>total('visit')===2);const before=writes.length;
   await c.setOffline(true);await page.reload();await page.keyboard.press('PageDown');
   await page.waitForFunction(()=>window.PerMeAnalytics);assert.equal(writes.length,before);await c.close();
  });
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({pass:true,checks:checks.length,network:'solo localhost; rete esterna bloccata',writes:writes.map(({type,source})=>({type,source}))}));
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
})().catch(error=>{console.error(error);process.exitCode=1;server.close();});
