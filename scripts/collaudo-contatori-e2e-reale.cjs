'use strict';
// Browser reale Chromium, file del checkout, API reale esclusivamente su chiavi QA.
// Non esegue il sito di produzione, non incrementa statistiche o voti reali.
// Tutte le richieste esterne sono bloccate salvo GET di chiavi di prova ammesse.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const origin='https://cpcpcp106-coder.github.io';
const base=origin+'/Per-Me/';
const api='https://countapi.mileshilliard.com/api/v1/';
const prefix='perme-qa-e2e-20261213-';
const panel='contatori-personali/index.html';
const legacy='contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const fields=[...read(panel).matchAll(/\['([^']+)','(perme-[^']+)','([^']+)'\]/g)].map(m=>({name:m[3],key:m[2]}));
assert.equal(fields.length,24);
const mapping=new Map(fields.map(({name,key})=>[key,prefix+name]));
const ratingPath='come-leggere-busta-paga.html';
const ratingKeys=[1,2,3,4,5].map(n=>prefix+'rating-perme-stelle-'+n+'-'+ratingPath.replace('.html',''));
const allowed=new Set([...mapping.values(),...ratingKeys]);
assert.equal(allowed.size,29);
const keyFor=name=>prefix+name;
const pause=ms=>new Promise(r=>setTimeout(r,ms));
const counts=new Map(),initial=new Map(),errors=[];
let tail=Promise.resolve(),blocked=false;
function serialized(fn){
 const operation=tail.then(async()=>{if(blocked)throw Error('API limitata, collaudo interrotto');await pause(350);return fn();});
 tail=operation.catch(()=>{});
 return operation;
}
function parse(status,data,key){
 if(status===429){blocked=true;throw Error('HTTP 429: sospensione, nessun reinvio');}
 if(status===404&&data?.error==='Key not found')return null;
 assert.equal(status,200,'HTTP '+status+' '+key);
 assert.ok(!data.error&&(!data.key||data.key===key),'Risposta non valida '+key);
 assert.ok(typeof data.value==='number'||/^\d+$/.test(data.value));
 const n=Number(data.value);
 assert.ok(Number.isSafeInteger(n)&&n>=0);return n;
}
async function liveRead(key){
 return serialized(async()=>{
  assert.ok(allowed.has(key));
  const res=await fetch(api+'get/'+encodeURIComponent(key)+'?qa='+Date.now(),{
   headers:{Origin:origin},signal:AbortSignal.timeout(10000),redirect:'error'
  });
  const cors=res.headers.get('access-control-allow-origin');
  assert.ok(cors==='*'||cors===origin,'CORS non valido');
  return parse(res.status,await res.json(),key);
 });
}
function replaceKeys(s){
 for(const [from,to] of mapping)s=s.split(from).join(to);
 return s;
}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css',
 '.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp',
 '.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
let browser;
async function context(standalone=false){
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 if(standalone)await ctx.addInitScript(()=>{
  const original=window.matchMedia.bind(window);
  window.matchMedia=q=>q==='(display-mode: standalone)'?
    {matches:true,media:q,addEventListener(){},removeEventListener(){}}:original(q);
 });
 await ctx.route('**/*',async route=>{
  const u=new URL(route.request().url());
  if(u.href.startsWith(api)){
   const match=u.pathname.match(/^\/api\/v1\/(get|hit)\/([^/]+)$/);
   if(!match||route.request().method()!=='GET'||!allowed.has(decodeURIComponent(match[2]))){
    errors.push('Richiesta non ammessa: '+u.pathname);return route.abort();
   }
   const [,op,encoded]=match,key=decodeURIComponent(encoded);
   try{
    await serialized(async()=>{
     const res=await route.fetch({maxRedirects:0,timeout:12000});
     const data=await res.json();
     const value=parse(res.status(),data,key);
     if(op==='hit'){
      assert.notEqual(value,null);
      counts.set(key,(counts.get(key)||0)+1);
      console.log('HIT confermato '+key+' = '+value);
     }
     await route.fulfill({response:res});
    });
   }catch(e){errors.push(String(e));await route.abort().catch(()=>{});}
   return;
  }
  if(u.hostname==='static.cloudflareinsights.com')return route.fulfill({status:200,contentType:'application/javascript',body:''});
  if(u.origin!==origin||!u.pathname.startsWith('/Per-Me/'))return route.abort();
  let relative=decodeURIComponent(u.pathname.slice('/Per-Me/'.length));
  if(!relative||relative.endsWith('/'))relative+='index.html';
  const file=path.resolve(root,relative);
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  let body=fs.readFileSync(file);
  if(relative==='analytics.js'||relative===panel||relative===legacy)body=replaceKeys(body.toString('utf8'));
  if(relative==='gradimento.js')body=body.toString('utf8').replace("const counterKey='perme-20261015-'","const counterKey='"+prefix+"rating-'");
  if(relative==='gradimento-articoli.json')body=JSON.stringify(JSON.parse(body).filter(x=>x.path===ratingPath));
  return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',
   headers:{'Cache-Control':'no-store'},body});
 });
 return ctx;
}
async function waitCount(name,n=1){
 const key=keyFor(name);
 for(let i=0;i<200&&(counts.get(key)||0)<n&&!errors.length;i++)await pause(100);
 assert.deepEqual(errors,[]);
 assert.equal(counts.get(key),n,'Evento non confermato: '+name);
}
async function withPage(run,standalone=false){
 const ctx=await context(standalone);
 try{const p=await ctx.newPage();return await run(p,ctx);}finally{await ctx.close();}
}
async function goto(p,file){const res=await p.goto(base+file,{waitUntil:'domcontentloaded'});assert.equal(res.status(),200);}
async function visit(source,medium,detail){
 await withPage(async p=>{
  const label=source||'sconosciuta';
  const before=counts.get(keyFor(label))||0;
  const total=(counts.get(keyFor('visite'))||0)+1;
  await goto(p,'index.html'+(source?'?utm_source='+source+(medium?'&utm_medium='+medium:''):''));
  await waitCount('visite',total);
  await waitCount(label,before+1);
  if(detail)await waitCount(detail);
 });
}
(async()=>{
 // Baseline delle sole chiavi QA: consente di ripetere il collaudo senza azzerare niente.
 for(const key of allowed)initial.set(key,await liveRead(key));
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  for(const [s,m,d] of [['facebook'],['pinterest'],['google'],['altri'],[null],
    ['whatsapp','channel','whatsapp-canale'],['instagram','profile','instagram-profilo'],
    ['instagram','story','instagram-storia'],['instagram','channel','instagram-canale']])
   await visit(s,m,d);
  // App installabile: evento appinstalled sintetico e primo avvio standalone emulato.
  await withPage(async p=>{
   const total=(counts.get(keyFor('visite'))||0)+1;
   await goto(p,'app/');await waitCount('visite',total);
   await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
   await waitCount('installazioni');
   await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
   await pause(500);assert.equal(counts.get(keyFor('installazioni')),1);
  });
  await withPage(async p=>{
   await goto(p,'app/');await waitCount('primi-avvii');
   await p.reload({waitUntil:'domcontentloaded'});await pause(500);
   assert.equal(counts.get(keyFor('primi-avvii')),1);
  },true);
  // Tutti gli otto pulsanti reali, non un richiamo diretto alla funzione analytics.
  await withPage(async p=>{
   const names=fields.map(x=>x.name).filter(n=>n.startsWith('instagram-')&&!['instagram-profilo','instagram-storia','instagram-canale'].includes(n));
   for(const name of names){
    await goto(p,'instagram.html?utm_source=instagram&utm_medium=profile');
    await p.locator('[data-perme-event="'+name+'"]').click({noWaitAfter:true});
    await waitCount(name);
    await p.waitForLoadState('domcontentloaded');
   }
   await goto(p,'strumenti/costo-spesa-settimanale.html');
   if(await p.locator('#esempio-inventato').getAttribute('open')===null)await p.locator('#esempio-inventato summary').click();
   await p.locator('#prova-esempio').click();await waitCount('spesa-calcolo-esempio');
   for(const [k,v] of [['nome','Ingrediente QA'],['prezzo','1'],['quantita','50'],['confezione','100']])
    await p.locator('#righe [data-key='+k+']').first().fill(v);
   await p.locator('#porzioni').fill('1');
   await p.locator('#fonte-prezzi').fill('Dati inventati QA');
   await p.locator('#data-prezzi').fill('2026-12-13');
   await p.locator('#f button[type=submit]').click();await waitCount('spesa-calcolo-valido');
  });
  // Cinque voti da interfaccia su una guida di collaudo virtuale; conferma in classifica.
  await withPage(async p=>{
   await goto(p,ratingPath);
   for(let n=1;n<=5;n++){
    await p.locator('.perme-rating-stars button').nth(n-1).click();
    await p.waitForFunction(()=>document.querySelector('.perme-rating-status')?.textContent.includes('Registrato un clic'));
    assert.equal(counts.get(ratingKeys[n-1]),1);
   }
   await goto(p,'gradimento.html');
   await p.locator('[data-gradimento-avvia]').click();
   await p.waitForFunction(()=>document.querySelector('[data-gradimento-stato]')?.textContent.includes('Controllo terminato'),{},{timeout:30000});
   const expected=ratingKeys.map(k=>(initial.get(k)||0)+1);
   const stars=expected.reduce((a,n,i)=>a+n*(i+1),0);
   const votes=expected.reduce((a,n)=>a+n,0);
   const score=await p.locator('.perme-ranking-score').innerText();
   assert.ok(score.includes(stars.toLocaleString('it-IT')+' stelle')&&score.includes(votes.toLocaleString('it-IT')+' clic'),score);
   console.log('PASS cinque stelle: classifica reale sul namespace QA, '+votes+' clic / '+stars+' stelle');
  });
  // Entrambi i pannelli: 24 valori effettivi pari a baseline + eventi confermati.
  for(const file of [panel,legacy])await withPage(async p=>{
   await goto(p,file);
   await p.waitForFunction(()=>!document.getElementById('refresh').disabled,{},{timeout:60000});
   for(const {name} of fields){
    assert.ok((counts.get(keyFor(name))||0)>0,'Serie non esercitata: '+name);
    const expected=(initial.get(keyFor(name))||0)+counts.get(keyFor(name));
    assert.equal((await p.locator('#'+name).innerText()).trim(),expected.toLocaleString('it-IT'),file+' '+name);
   }
   console.log('PASS 24/24 valori letti e visualizzati: '+file);
  });
  assert.deepEqual(errors,[]);
  console.log('PASS 24/24 serie con eventi e API reali su chiavi QA; 5/5 stelle e classifica; nessuna chiave storica modificata.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
