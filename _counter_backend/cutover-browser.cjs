'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'),candidate=path.resolve(process.argv[2]);
const origin='https://cpcpcp106-coder.github.io',base=origin+'/Per-Me/';
const worker='https://perme-contatori-staging.cpcpcp106.workers.dev';
const article='come-leggere-busta-paga.html';
const metric='stelle:'+article+':5';
const keys=['visite','installazioni','primi-avvii','instagram','instagram-profilo','sconosciuta','instagram-spesa',...Array.from({length:5},(_,i)=>'stelle:'+article+':'+(i+1))];
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function read(keys){
 const res=await fetch(worker+'/v1/counts?'+keys.map(k=>'metric='+encodeURIComponent(k)).join('&'),{headers:{Origin:origin},signal:AbortSignal.timeout(15000),redirect:'error'});
 assert.equal(res.status,200);return (await res.json()).counts;
}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.ico':'image/x-icon'};
let browser,failReads=false,loseFirst=true;const writes=[],violations=[];
async function context(standalone=false,owner=false){
 const c=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 if(standalone)await c.addInitScript(()=>{const original=matchMedia.bind(window);window.matchMedia=q=>q==='(display-mode: standalone)'?{matches:true,addEventListener(){},removeEventListener(){}}:original(q);});
 if(owner)await c.addInitScript(()=>localStorage.setItem('per-me-non-contare-questo-browser','1'));
 await c.route('**/*',async route=>{
  const u=new URL(route.request().url()),method=route.request().method();
  if(u.origin===worker){
   if(!['/v1/counts','/v1/events'].includes(u.pathname)||!['GET','POST','OPTIONS'].includes(method)){violations.push(u.href);return route.abort();}
   if(failReads&&method==='GET')return route.fulfill({status:503,headers:{'Access-Control-Allow-Origin':origin},body:'{}'});
   const res=await route.fetch({maxRedirects:0,timeout:15000});
   if(method==='POST'){
    const event=JSON.parse(route.request().postData());
    const reply=await res.json();
    writes.push({event,status:res.status(),reply});
    if(loseFirst){loseFirst=false;return route.abort('failed');}
   }
   return route.fulfill({response:res});
  }
  if(u.hostname==='countapi.mileshilliard.com'){
   if(!u.pathname.includes('/api/v1/get/')||method!=='GET'){violations.push(u.href);return route.abort();}
   return route.fulfill({status:404,headers:{'Access-Control-Allow-Origin':'*'},contentType:'application/json',body:'{"error":"Key not found"}'});
  }
  if(u.hostname==='static.cloudflareinsights.com')return route.fulfill({status:200,contentType:'application/javascript',body:''});
  if(u.origin!==origin||!u.pathname.startsWith('/Per-Me/'))return route.abort();
  let rel=decodeURIComponent(u.pathname.slice('/Per-Me/'.length));
  if(!rel||rel.endsWith('/'))rel+='index.html';
  let file=path.resolve(candidate,rel);
  if(!file.startsWith(candidate+path.sep))return route.abort();
  if(!fs.existsSync(file))file=path.resolve(root,rel);
  if(!fs.existsSync(file)||!fs.statSync(file).isFile())return route.fulfill({status:404,body:''});
  let body=fs.readFileSync(file);
  if(rel==='gradimento-articoli.json')body=JSON.stringify(JSON.parse(body).filter(r=>r.path===article));
  return route.fulfill({status:200,contentType:mime[path.extname(file)]||'application/octet-stream',headers:{'Cache-Control':'no-store'},body});
 });
 return c;
}
async function page(c,file){const p=await c.newPage();await goto(p,file);return p;}
async function goto(p,file){assert.equal((await p.goto(base+file,{waitUntil:'domcontentloaded'})).status(),200);}
async function waitWrite(type,n=1){
 for(let i=0;i<200&&writes.filter(w=>w.event.type===type&&w.status===200).length<n;i++)await sleep(100);
 assert.equal(writes.filter(w=>w.event.type===type&&w.status===200).length,n,type);
}
(async()=>{
 const before=await read(keys);
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  let c=await context(),p=await page(c,'instagram.html?utm_source=instagram&utm_medium=profile');
  await waitWrite('visit',2);
  assert.equal(writes[0].event.id,writes[1].event.id);
  assert.deepEqual(writes[0].event,writes[1].event);
  await p.locator('[data-perme-event="instagram-spesa"]').click({noWaitAfter:true});
  await waitWrite('interaction');
  await p.waitForLoadState('domcontentloaded');
  await goto(p,article);
  await p.locator('.perme-rating-stars button').nth(4).click();
  await p.waitForFunction(()=>document.querySelector('.perme-rating-status')?.textContent.includes('Registrato un clic'),{},{timeout:20000});
  await waitWrite('rating');
  await goto(p,'gradimento.html');
  await p.locator('[data-gradimento-avvia]').click();
  await p.waitForFunction(()=>document.querySelector('[data-gradimento-stato]')?.textContent.includes('Controllo terminato'),{},{timeout:20000});
  const votes=keys.filter(k=>k.startsWith('stelle:')).reduce((n,k)=>n+before[k],0)+1;
  assert.ok((await p.locator('.perme-ranking-score').innerText()).includes(votes.toLocaleString('it-IT')+' clic'));
  await c.close();
  c=await context();p=await page(c,'app/');await waitWrite('visit',3);
  await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await waitWrite('install');
  await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await sleep(300);
  assert.equal(writes.filter(w=>w.event.type==='install').length,1);await c.close();
  c=await context(true);p=await page(c,'app/');await waitWrite('first-launch');
  await p.reload({waitUntil:'domcontentloaded'});await sleep(300);
  assert.equal(writes.filter(w=>w.event.type==='first-launch').length,1);await c.close();
  c=await context(false,true);p=await page(c,'index.html');await sleep(300);await c.close();
  const after=await read(keys);
  for(const k of keys){
   const delta=({visite:2,installazioni:1,'primi-avvii':1,instagram:1,'instagram-profilo':1,sconosciuta:1,'instagram-spesa':1,[metric]:1})[k]||0;
   assert.equal(after[k]-before[k],delta,k);
  }
  console.log('PASS browser e API staging: apertura atomica, retry stesso ID, clic, voto, classifica, appinstall/standalone emulati, esclusione curatore.');
  for(const file of ['contatori-personali/','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
   c=await context(false,true);p=await page(c,file);
   await p.waitForFunction(()=>document.querySelector('#d1-status')?.textContent.includes('Dati aggiornati'),{},{timeout:25000});
   for(const k of keys.filter(k=>!k.startsWith('stelle:')))assert.equal(await p.locator('#d1-values [data-metric="'+k+'"]').innerText(),after[k].toLocaleString('it-IT'));
   failReads=true;
   await p.locator('#d1-refresh').click();
   await p.waitForFunction(()=>document.querySelector('#d1-status')?.textContent.includes('Ultima lettura confermata'),{},{timeout:15000});
   assert.equal(await p.locator('#d1-values [data-metric="visite"]').innerText(),after.visite.toLocaleString('it-IT'));
   failReads=false;await c.close();console.log('PASS pannello separato e conservazione dato: '+file);
  }
  assert.deepEqual(violations,[]);
  console.log('PASS nessuna scrittura sul vecchio fornitore o sulla produzione; solo staging.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
