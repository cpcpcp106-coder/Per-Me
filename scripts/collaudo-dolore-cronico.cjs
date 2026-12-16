'use strict';
// Verifica mirata della guida e del suo salvataggio nel lettore reale.
// Il collaudo usa una copia locale del sito: non invia visite o voti ai servizi pubblici.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const PAGE='salute-guida-09-dolore-cronico-terapia.html';
const HUB='salute-autonomia.html';
const RELATED='diabete-guida-12-neuropatie-periferiche-piede-sensibilita.html';
const CANONICAL='https://cpcpcp106-coder.github.io/Per-Me/'+PAGE;
const STORE='perme-app-offline-20261014';
const PROBES=['Le due situazioni possono coesistere.','L’attesa della visita specialistica non sospende le cure.','DOLORE — APPUNTI PER LA VISITA','Chi contattare se peggioro o compaiono effetti indesiderati?'];
const OUTPUT=path.join(root,'monitoraggio/dolore-cronico-collaudo.json');
const staticOnly=process.argv.includes('--static');
const report={checked_at_utc:new Date().toISOString(),mode:staticOnly?'static':'browser',status:'RUNNING',static:{},pages:[],copy:[],offline:[],network:{blocked_external:0,completed_external:[],blocked_writes:0},errors:[],limits:['Emulazione Chromium a 320 e 390 pixel, non Samsung fisico','Ingrandimento CSS di ogni carattere, non zoom nativo','I controlli axe incompleti sono registrati, non certificati come superati','Le fonti esterne sono conservate come collegamenti; il collaudo non ne valuta il contenuto clinico','Il lettore conserva il testo della scheda, non i comandi della pagina online']};
const read=file=>fs.readFileSync(path.join(root,file),'utf8');
const normal=text=>String(text).replace(/\s+/g,' ').trim();
const decode=text=>String(text).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&#39;/g,"'");
const attrs=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(["'])([\s\S]*?)\2/g)].map(m=>[m[1].toLowerCase(),decode(m[3])]));
const tagWith=(html,tag,key,value)=>[...html.matchAll(new RegExp('<'+tag+'\\b[^>]*>','gi'))].map(m=>attrs(m[0])).find(a=>a[key]===value);
const save=()=>{fs.mkdirSync(path.dirname(OUTPUT),{recursive:true});fs.writeFileSync(OUTPUT,JSON.stringify(report,null,2)+'\n');};
function staticChecks(){
 const html=read(PAGE),main=html.match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0];
 assert.ok(main,'La guida contiene main');
 assert.equal((main.match(/<h1\b/gi)||[]).length,1,'Un solo titolo H1');
 assert.equal(tagWith(html,'link','rel','canonical')?.href,CANONICAL,'Canonical della guida');
 const robots=tagWith(html,'meta','name','robots')?.content||'';
 assert.match(robots,/(?:^|[\s,])index(?:$|[\s,])/i,'Indicizzazione consentita');
 assert.doesNotMatch(robots,/noindex|nofollow/i,'Nessun blocco robots involontario');
 const sitemap=read('sitemap.xml');
 assert.equal((sitemap.match(new RegExp(CANONICAL.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'g'))||[]).length,1,'Guida presente una sola volta nella sitemap');
 const hubMain=read(HUB).match(/<main\b[^>]*>[\s\S]*?<\/main>/i)?.[0]||'';
 assert.ok([...hubMain.matchAll(/<a\b[^>]*>/gi)].some(m=>(attrs(m[0]).href||'').split('#')[0]===PAGE),'Collegamento nel contenuto dell’indice Salute');
 const catalog=JSON.parse(read('gradimento-articoli.json'));
 assert.equal(catalog.filter(g=>g.path===PAGE).length,1,'Registrazione univoca nel catalogo articoli');
 assert.match(main,/\bid\s*=\s*["']scheda-dolore["']/i,'Scheda semantica presente');
 assert.match(main,/\bdata-copia\s*=\s*["']scheda-dolore["']/i,'Comando Copia collegato alla scheda');
 assert.match(main,/\bid\s*=\s*["']fonti["']/i,'Fonti presenti nel testo dell’articolo');
 for(const probe of PROBES)assert.ok(normal(main.replace(/<[^>]*>/g,' ')).includes(probe),'Testo nuovo presente: '+probe);
 const photo=[...main.matchAll(/<img\b[^>]*>/gi)].map(m=>attrs(m[0])).find(a=>a.src&&!/brand-logo/.test(a.class||''));
 assert.ok(photo?.alt?.trim(),'Fotografia con testo alternativo');
 assert.ok(!/^(?:https?:|data:|\/\/)/i.test(photo.src),'La foto editoriale è locale');
 const photoPath=decodeURIComponent(photo.src.split(/[?#]/)[0]).replace(/^\.\//,'');
 const imageFile=path.resolve(root,photoPath);assert.ok(imageFile.startsWith(root+path.sep),'Foto interna al progetto');
 const image=fs.readFileSync(imageFile);
 assert.ok(image.length>1000,'Foto non vuota');
 const registry=JSON.parse(read('FONTI/registro-diritti-immagini.json'));
 const record=registry.local.find(item=>item.file===photoPath);
 assert.ok(record,'Foto nel registro di provenienza');
 const blob=crypto.createHash('sha1').update(Buffer.from('blob '+image.length+'\0')).update(image).digest('hex');
 assert.equal(record.git_blob_sha,blob,'Foto identica al file documentato nel registro');
 assert.ok((record.provenance_evidence||'').trim(),'Evidenza della provenienza documentata');
 assert.ok((record.license_or_ownership||'').trim(),'Condizioni d’uso documentate');
 // Controlla le destinazioni locali della nuova guida, comprese le ancore verso altre guide.
 const checked=[];
 for(const match of main.matchAll(/<a\b[^>]*>/gi)){
  const href=attrs(match[0]).href;if(!href||/^(?:tel:|mailto:)/i.test(href))continue;
  const url=new URL(href,CANONICAL);
  if(url.origin!=='https://cpcpcp106-coder.github.io'||!url.pathname.startsWith('/Per-Me/'))continue;
  let local=decodeURIComponent(url.pathname.slice('/Per-Me/'.length))||'index.html';
  if(local.endsWith('/'))local+='index.html';
  assert.ok(fs.existsSync(path.join(root,local)),'Destinazione locale: '+href);
  if(url.hash){
   const id=decodeURIComponent(url.hash.slice(1));
   assert.ok([...read(local).matchAll(/\bid\s*=\s*(["'])(.*?)\1/gi)].some(m=>m[2]===id),'Ancora locale: '+href);
  }
  checked.push(href);
 }
 report.static={status:'PASS',page:PAGE,canonical:CANONICAL,photo:photoPath,photo_bytes:image.length,photo_git_blob_sha:blob,local_links:checked.length,new_text_probes:PROBES.length};
 save();
}
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 if(!['GET','HEAD'].includes(req.method)){report.network.blocked_writes++;res.writeHead(405);return res.end();}
 let pathname;try{pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);}catch{res.writeHead(400);return res.end();}
 if(!pathname.startsWith('/Per-Me/')){res.writeHead(404);return res.end();}
 let file=path.resolve(root,pathname.slice('/Per-Me/'.length)||'index.html');
 if(!file.startsWith(root+path.sep)){res.writeHead(403);return res.end();}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);return res.end();}
 res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
 if(req.method==='HEAD')return res.end();
 fs.createReadStream(file).pipe(res);
});
let browser;
async function blockExternal(context,origin){
 context.on('requestfinished',request=>{
  if(new URL(request.url()).origin!==origin)report.network.completed_external.push(new URL(request.url()).origin);
 });
 await context.route('**/*',route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin!==origin){report.network.blocked_external++;return route.abort();}
  if(!['GET','HEAD'].includes(request.method())){report.network.blocked_writes++;return route.abort();}
  return route.continue();
 });
}
function captureErrors(page,where){page.on('pageerror',error=>report.errors.push({where,error:String(error)}));}
async function browserChecks(){
 const {chromium}=require('playwright'),axe=require('axe-core');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port,base=origin+'/Per-Me/';
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.PERME_BROWSER_CHANNEL?{channel:process.env.PERME_BROWSER_CHANNEL}:{})});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await blockExternal(context,origin);
 await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
 const page=await context.newPage();captureErrors(page,PAGE);
 let source;
 for(const width of [320,390]){
  await page.setViewportSize({width,height:844});
  const response=await page.goto(base+PAGE,{waitUntil:'networkidle'});assert.equal(response.status(),200,'Pagina caricata');
  await page.locator('main figure img,main img').first().scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>{const img=document.querySelector('main figure img,main img');return img?.complete&&img.naturalWidth>0;},null,{timeout:15000});
  const structure=await page.evaluate(()=>{
   const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
   return {duplicates:ids.length-new Set(ids).size,missing:[...document.querySelectorAll('a[href^="#"]')].filter(a=>a.hash.length>1&&!document.getElementById(decodeURIComponent(a.hash.slice(1)))).map(a=>a.hash)};
  });
  assert.equal(structure.duplicates,0,'ID univoci');assert.deepEqual(structure.missing,[],'Ancore valide');
  source=await page.evaluate(html=>{
   const doc=new DOMParser().parseFromString(html,'text/html'),article=doc.querySelector('main article')||doc.querySelector('main');
   return {title:article.querySelector('h1').textContent.trim(),headings:[...article.querySelectorAll('h2,h3')].map(e=>e.textContent.trim()),schema:article.querySelector('#scheda-dolore')?.textContent.replace(/\s+/g,' ').trim(),sources:[...article.querySelectorAll('#fonti a[href]')].map(a=>a.getAttribute('href'))};
  },read(PAGE));
  const onlineText=normal(await page.locator('main article').textContent());
  for(const probe of PROBES)assert.ok(onlineText.includes(probe),'Testo nuovo nel browser: '+probe);
  assert.ok(source.schema?.length>=150,'La scheda contiene campi leggibili senza comandi');
  assert.ok(source.sources.filter(href=>/^https:\/\//.test(href)).length>=5,'Fonti esterne esplicite');
  const layout=[];
  for(const zoom of [1,2]){
   if(zoom===2)await page.evaluate(()=>{
    const snapshot=[...document.querySelectorAll('body *')].map(e=>[e,parseFloat(getComputedStyle(e).fontSize)]);
    for(const [element,size] of snapshot)if(Number.isFinite(size)&&size>0)element.style.setProperty('font-size',size*2+'px','important');
   });
   const dim=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
   layout.push({zoom,...dim});assert.ok(dim.scroll<=dim.viewport+1,'Reflow '+width+'px '+zoom+'x: '+JSON.stringify(dim));
  }
  await page.goto(base+PAGE,{waitUntil:'networkidle'});await page.addScriptTag({content:axe.source});
  const a11y=await page.evaluate(async()=>{
   const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
   return {violations:r.violations.map(v=>({id:v.id,impact:v.impact,nodes:v.nodes.map(n=>n.target)})),incomplete:r.incomplete.map(v=>({id:v.id,nodes:v.nodes.length}))};
  });
  const buttons=await page.locator('main [data-copia="scheda-dolore"]:visible,main a[href^="https://www.facebook.com/PerMeGuide/"]:visible').evaluateAll(nodes=>nodes.map(e=>({label:e.textContent.trim(),height:e.getBoundingClientRect().height})));
  assert.ok(buttons.length>=2,'Copia e Facebook presenti nel contenuto');
  for(const button of buttons)assert.ok(button.height>=44,'Comando facile da toccare: '+button.label);
  report.pages.push({width,layout,a11y,buttons});save();assert.deepEqual(a11y.violations,[],'Accessibilità automatica '+width+'px');
 }
 // Il primo percorso usa davvero gli appunti di Chromium; il secondo nega entrambe le API.
 await page.goto(base+PAGE,{waitUntil:'networkidle'});
 const expected=normal(await page.locator('#scheda-dolore').innerText());
 await page.locator('[data-copia="scheda-dolore"]').click();
 await page.waitForFunction(expected=>navigator.clipboard.readText().then(text=>text.replace(/\s+/g,' ').trim()===expected),expected,{timeout:5000});
 report.copy.push({clipboard_denied:false,status:'PASS',method:'Chromium Clipboard API'});save();
 await page.goto(base+PAGE,{waitUntil:'networkidle'});
 await page.evaluate(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('Appunti negati dal collaudo');}}});document.execCommand=()=>false;});
 await page.locator('[data-copia="scheda-dolore"]').click();
 await page.waitForFunction(expected=>window.getSelection().toString().replace(/\s+/g,' ').trim()===expected,expected,{timeout:5000});
 report.copy.push({clipboard_denied:true,status:'PASS',method:'Selezione del testo quando entrambe le API sono negate'});save();
 await context.close();
 // Sincronizzazione dell’app senza sostituire catalogo, estrattore, archivio o service worker.
 const offlineContext=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow'});
 await blockExternal(offlineContext,origin);
 let reader=await offlineContext.newPage();captureErrors(reader,'app online');
 await reader.goto(base+'app/',{waitUntil:'networkidle'});
 await reader.waitForFunction(({key,page})=>{const s=JSON.parse(localStorage.getItem(key)||'{}');return s.updated&&s.guides?.some(g=>g.path===page);},{key:STORE,page:PAGE},{timeout:120000});
 await reader.evaluate(()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Service worker non pronto entro 20 secondi')),20000))]));
 await reader.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
 const stored=await reader.evaluate(({key,page,related})=>{const s=JSON.parse(localStorage.getItem(key)||'{}');return {guide:s.guides.find(g=>g.path===page),related:s.guides.find(g=>g.path===related),updated:s.updated,failed:s.lastSync?.failed};},{key:STORE,page:PAGE,related:RELATED});
 assert.equal(stored.guide.title,source.title,'Titolo nuovo presente nell’archivio');assert.ok(stored.related,'Guida collegata disponibile nel catalogo reale');
 const saved=await reader.evaluate(html=>{const doc=new DOMParser().parseFromString(html,'text/html');return {text:doc.body.textContent.replace(/\s+/g,' ').trim(),schema:doc.querySelector('#scheda-dolore')?.textContent.replace(/\s+/g,' ').trim(),sources:[...doc.querySelectorAll('#fonti a[href]')].map(a=>a.href)};},stored.guide.content);
 assert.equal(saved.schema,source.schema,'Scheda conservata integralmente nell’archivio');
 for(const probe of PROBES)assert.ok(saved.text.includes(probe),'Testo nuovo nell’archivio: '+probe);
 for(const href of source.sources.filter(h=>/^https:\/\//.test(h)))assert.ok(saved.sources.includes(href),'Fonte conservata nell’archivio: '+href);
 await offlineContext.setOffline(true);await reader.close();
 reader=await offlineContext.newPage();captureErrors(reader,'app offline');
 await reader.goto(base+'app/',{waitUntil:'domcontentloaded'});
 await reader.locator('#search').fill('dolore cronico');
 const card=reader.locator('#guide-list .guide-card').filter({hasText:source.title});
 assert.equal(await card.count(),1,'Nuova guida trovata dal catalogo senza rete');await card.click();
 assert.equal(await reader.locator('#reader-title').innerText(),source.title,'Titolo dopo riapertura senza rete');
 assert.equal(normal(await reader.locator('#reader-content #scheda-dolore').textContent()),source.schema,'Scheda leggibile dopo chiusura e riapertura offline');
 assert.ok(await reader.locator('#reader-warning').isVisible(),'Avviso della copia offline visibile');
 const offlineText=normal(await reader.locator('#reader-content').textContent());
 for(const probe of PROBES)assert.ok(offlineText.includes(probe),'Testo nuovo dopo riapertura offline: '+probe);
 for(const heading of source.headings)assert.ok(offlineText.includes(normal(heading)),'Sezione preservata offline: '+heading);
 const offlineLinks=await reader.locator('#reader-content #fonti a[href]').evaluateAll(nodes=>nodes.map(a=>a.href));
 for(const href of source.sources.filter(h=>/^https:\/\//.test(h)))assert.ok(offlineLinks.includes(href),'Fonte disponibile come link offline: '+href);
 const beforeUrl=reader.url();
 const index=reader.locator('#reader-content details').filter({hasText:'In questa guida'}).first();
 assert.equal(await index.count(),1,'Indice della guida conservato offline');
 if(await index.getAttribute('open')===null)await index.locator('summary').first().click();
 const sourcesAnchor=reader.locator('#reader-content a[href$="#fonti"]').first();
 assert.equal(await sourcesAnchor.count(),1,'Ancora alle fonti conservata offline');
 await sourcesAnchor.click();assert.equal(await reader.locator('#reader-title').innerText(),source.title,'L’ancora fonti non lascia il lettore offline');assert.equal(reader.url(),beforeUrl,'Nessuna navigazione in rete per l’ancora interna');
 const relatedLink=reader.locator('#reader-content a[href*="'+RELATED+'"]').first();
 assert.equal(await relatedLink.count(),1,'Collegamento alla guida sulle neuropatie nel testo');await relatedLink.click();
 assert.equal(await reader.locator('#reader-title').innerText(),stored.related.title,'Navigazione alla guida collegata senza rete');
 await reader.locator('#back').click();await reader.locator('#search').fill('dolore cronico');await reader.locator('#guide-list .guide-card').filter({hasText:source.title}).click();
 assert.equal(normal(await reader.locator('#reader-content #scheda-dolore').textContent()),source.schema,'Ritorno alla nuova guida senza perdita della scheda');
 report.offline.push({path:PAGE,status:'PASS',stored_at:stored.updated,related_navigation:RELATED,preserved_headings:source.headings.length,preserved_source_links:source.sources.filter(h=>/^https:\/\//.test(h)).length,sync_failures:stored.failed});save();
 await offlineContext.close();
 assert.deepEqual(report.network.completed_external,[],'Nessuna richiesta esterna completata');
 assert.equal(report.errors.length,0,'Nessun errore JavaScript');
}
async function run(){staticChecks();if(!staticOnly)await browserChecks();report.status=staticOnly?'PASS_STATIC':'PASS';}
run().catch(error=>{report.status='FAIL';report.error=String(error.stack||error);process.exitCode=1;}).finally(async()=>{
 try{await browser?.close();}finally{if(server.listening)await new Promise(resolve=>server.close(resolve));save();console.log(JSON.stringify({status:report.status,mode:report.mode,photo:report.static.photo,widths:report.pages.map(p=>p.width),copy:report.copy.length,offline:report.offline.length,error:report.error},null,2));}
});
