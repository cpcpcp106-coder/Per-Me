/* Browser integration test: Chromium emulated Android 390px; not a physical-device certification. */
const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const axe=require('axe-core');
const {collectEvidence,summarizeEvidence}=require('../scripts/collaudo-contrasto-assistivo.cjs');
const {collectPseudoEvidence}=require('../scripts/collaudo-pseudo-assistivo.cjs');
const URL='http://127.0.0.1:8765/';
const out=path.join('monitoraggio','ultimo-collaudo-browser.json');
const report={checked_at_utc:new Date().toISOString(),engine:'Playwright Chromium Linux, viewport 390x844, touch emulated; NOT real Android',status:'STARTED',tests:[],axe:[],assistiveEvidence:[],pseudoEvidence:[],page_errors:[],limitations:['Non certifica installazione di icona PWA su telefono Samsung','Non certifica WCAG 2.2 AA con lettore schermo e tastiera fisica','Non verifica semanticamente ogni fonte normativa']};
const record=(name,ok,details)=>report.tests.push({name,result:ok?'PASS':'FAIL',details});
function save(){report.assistiveSummary=summarizeEvidence(report.assistiveEvidence);report.pseudoEvidenceSummary=report.pseudoEvidence.flatMap(p=>p.nodes||[]).reduce((out,n)=>(out[n.status]=(out[n.status]||0)+1,out),{});fs.mkdirSync('monitoraggio',{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n')}
let server,browserInstance;
async function axeTest(page,label){
try{await page.addScriptTag({content:axe.source});let r=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}}));
report.axe.push({page:label,violations:r.violations.map(x=>({id:x.id,impact:x.impact,description:x.description,help:x.help,affected:x.nodes.map(n=>n.target).slice(0,10),total:x.nodes.length})),passes:r.passes.length,incomplete:r.incomplete.length,incompleteDetails:r.incomplete.map(x=>({id:x.id,impact:x.impact,description:x.description,help:x.help,helpUrl:x.helpUrl,nodes:x.nodes.map(n=>({target:n.target,failureSummary:n.failureSummary,any:n.any.map(c=>({id:c.id,message:c.message})),all:n.all.map(c=>({id:c.id,message:c.message})),none:n.none.map(c=>({id:c.id,message:c.message}))}))}))});
const evidence=await collectEvidence(page,r,label);
// Conserva le misure e le incertezze senza modificare il risultato axe originale.
for(const check of evidence.checks||[])for(const node of check.nodes||[]){
 if(node.matches)node.matches=node.matches.map(m=>({matchesTextElements:m.matchesTextElements,measurements:m.measurements.map(({layers,...v})=>v)}));
}
report.assistiveEvidence.push(evidence);
report.pseudoEvidence.push(await collectPseudoEvidence(page,r,label));}

catch(e){report.axe.push({page:label,error:String(e).slice(0,300)})}}
async function ratingAccessibleNumbersTest(browser){
 const ctx=await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 const page=await ctx.newPage();
 try{
  // Nessun voto o evento di visita al servizio pubblico durante questa prova.
  await ctx.route('https://perme-contatori-produzione.cpcpcp106.workers.dev/**',r=>r.abort());
  await page.goto(URL+'acquisti-contratti.html',{waitUntil:'domcontentloaded'});
  const group=page.getByRole('group',{name:'Seleziona le stelle'});
  await group.waitFor({state:'visible'});
  assert.equal(await group.getByRole('button').count(),5);
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   await page.evaluate(()=>{document.documentElement.style.fontSize='200%'});
   for(let n=1;n<=5;n++){
    const name=n+(n===1?' stella':' stelle')+': aggiungi un clic';
    const b=group.getByRole('button',{name,exact:true});
    assert.equal(await b.innerText(),String(n));
    const box=await b.boundingBox();
    assert.ok(box&&box.width>0&&box.height>=44);
    assert.ok(await b.evaluate(el=>el.scrollWidth<=el.clientWidth+1&&el.scrollHeight<=el.clientHeight+1),'Numero leggibile '+n);
   }
   assert.ok(await group.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Gruppo senza overflow');
  }
  await group.getByRole('button',{name:'1 stella: aggiungi un clic',exact:true}).focus();
  await page.keyboard.press('Tab');
  assert.ok(await group.getByRole('button',{name:'2 stelle: aggiungi un clic',exact:true}).evaluate(el=>el===document.activeElement));
  record('rating_visible_numbers_accessible_names',true,{numbers:[1,2,3,4,5],widths:[320,390],textZoom:'200%',keyboard:'Chromium Tab',liveVotes:0});
 }catch(e){record('rating_visible_numbers_accessible_names',false,{error:String(e.stack||e).slice(0,900)});}
 finally{await ctx.close();}
}
async function homeSearchTest(context){
 const page=await context.newPage();
 page.on('pageerror',err=>report.page_errors.push(String(err).slice(0,280)));
 const routes=[
  ['cauzione','agevolazioni-guida-09-locazioni-abitative.html#cauzione'],
  ['verbale','strumenti/verbale-riconsegna-locazione.html'],
  ['busta paga','come-leggere-busta-paga.html'],
  ['prenotare una visita','salute-guida-07-cup-prenotazioni-liste-attesa.html']
 ];
 try{
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   for(const [query,destination] of routes){
    await page.goto(URL,{waitUntil:'domcontentloaded'});
    if(width===320)await page.evaluate(()=>{
     const root=document.documentElement;
     root.style.fontSize=(parseFloat(getComputedStyle(root).fontSize)*2)+'px';
    });
    const field=page.getByRole('searchbox',{name:'Cerca una guida'});
    assert.ok(await field.isVisible(),'Ricerca disponibile nella homepage');
    assert.ok(await page.locator('.hero').evaluate(hero=>!!(hero.compareDocumentPosition(document.querySelector('#cerca-guide'))&Node.DOCUMENT_POSITION_FOLLOWING)),'Ricerca dopo l’ingresso principale');
    await field.fill(query);
    const result=page.locator('#risultati-guide a').first();
    await result.waitFor({state:'visible'});
    assert.equal(await result.getAttribute('href'),URL+destination,query);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),query);
    if(query==='busta paga'){
     assert.ok(await page.locator('#risultati-guide a[href$="controllare-cedolino-cassa-integrazione-solidarieta.html"]').isVisible());
    }
    await Promise.all([page.waitForURL(URL+destination),result.click()]);
   }
  }
  for(const guide of [routes[0][1].split('#')[0],routes[3][1],'inps-prestazione-sospesa-respinta-cosa-fare.html']){
   await page.goto(URL+guide,{waitUntil:'domcontentloaded'});
   assert.match(await page.locator('#primo-passo').innerText(),/^Il primo passo\./);
  }
  record('home_search_and_first_steps',true,{routes:routes.length,widths:[320,390],textZoom320:'200%',firstSteps:3});
 }catch(err){
  record('home_search_and_first_steps',false,{error:String(err.stack||err).slice(0,950)});
 }finally{await page.close();}
}
async function readersTest(page){
 await page.getByRole('link',{name:'Prova le guide',exact:true}).click();
 const inviteWorks=page.url()===URL+'prova-lettori.html';
 let clipboardDenied=false;
 await page.exposeFunction('writeTestReaderClipboard',()=>{
  if(clipboardDenied) throw new Error('Appunti non disponibili');
 });
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{
   async writeText(message){
    await window.writeTestReaderClipboard();
    window.testReaderClipboard=message;
   }
  }});
 });
 for(const denied of [false,true]){
  clipboardDenied=denied;
  await page.setViewportSize({width:denied?320:390,height:844});
  await page.goto(URL+'prova-lettori.html',{waitUntil:'domcontentloaded'});
  const direct=page.getByRole('link',{name:'Segnala una difficoltà su Facebook',exact:true});
  assert.equal(await direct.getAttribute('href'),'https://www.facebook.com/PerMeGuide/');
  assert.ok(await direct.isVisible(),'Riscontro diretto disponibile senza compilare le prove');
  await page.getByRole('link',{name:'Scegli una prova',exact:true}).click();
  const startWorks=page.url().endsWith('#inizia');
  const feedback=page.locator('#risultato');
  const copy=feedback.getByRole('button',{name:'Copia il messaggio'});
  const status=feedback.getByRole('status');
  const preview=feedback.locator('#tester-preview');
  const message=feedback.getByRole('textbox',{name:'Il tuo messaggio'});
  const send=feedback.getByRole('link',{name:'Apri la pagina Facebook Per Me'});
  const notes=feedback.locator('#tester-notes');
  await copy.click();
  const emptyBlocked=(await status.textContent()).includes('Scegli almeno una risposta')&&!(await preview.isVisible());
  if(denied){
   await notes.fill('Ho trovato il link dopo aver scorso la pagina.');
  }else{
   await page.getByRole('radio',{name:'Ho dovuto rileggere'}).check();
   await notes.fill('Cercherei le ore indicate in busta paga.');
  }
  await copy.click();
  await page.waitForFunction(()=>Boolean(document.getElementById('tester-out').value)&&!document.getElementById('tester-copy').hasAttribute('aria-disabled'));
  const value=await message.inputValue();
  const facebookLink=await send.getAttribute('href');
  const state=await message.evaluate(input=>({
   overflow:document.documentElement.scrollWidth>innerWidth+3,
   selected:document.activeElement===input&&input.selectionStart===0&&input.selectionEnd===input.value.length,
   clipboard:window.testReaderClipboard
  }));
  let feedbackWorks;
  if(denied){
   feedbackWorks=state.selected&&(await status.textContent()).includes('Copia il testo dal riquadro')&&value.endsWith('Osservazioni: Ho trovato il link dopo aver scorso la pagina.');
  }else{
   feedbackWorks=state.clipboard===value&&value.includes('2. Busta paga: Ho dovuto rileggere')&&value.endsWith('Osservazioni: Cercherei le ore indicate in busta paga.');
  }
  await notes.fill('Testo modificato.');
  const staleHidden=!(await preview.isVisible());
  record(denied?'reader_test_manual_copy':'reader_test_copy_and_preview',
   inviteWorks&&startWorks&&emptyBlocked&&feedbackWorks&&staleHidden&&!state.overflow&&facebookLink==='https://www.facebook.com/PerMeGuide/'&&!value.includes('Non indicato'),
   {inviteWorks,startWorks,emptyBlocked,feedbackWorks,staleHidden,overflow:state.overflow,facebookLink});
 }
}
async function mediterraneanMenuTest(browser){
 const context=await browser.newContext({
  viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'allow',
  permissions:['clipboard-read','clipboard-write']
 });
 const page=await context.newPage();
 page.on('pageerror',err=>report.page_errors.push(String(err).slice(0,280)));
 const menu=URL+'app/menu-mediterraneo.html';
 const row=id=>page.locator('[data-ingrediente="'+id+'"]');
 const verify=async(id,expected)=>{
  assert.ok((await row(id).locator('.acquisto').innerText()).includes(expected),id+' '+expected);
 };
 try{
  await page.goto(URL+'app/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem('perme-app-offline-20261014')||'{}').guides?.some(g=>g.path==='dieta-ricette-pesce.html'));
  await page.waitForFunction(()=>Boolean(navigator.serviceWorker.controller));
  await page.getByRole('link',{name:'Menu mediterraneo e lista della spesa',exact:true}).click();
  await page.waitForURL(menu);
  await page.locator('#persone').selectOption('2');
  await page.locator('#esempio').selectOption('autunno');
  await page.getByRole('button',{name:'Carica l’esempio'}).click();
  assert.match(await page.locator('#copertura').innerText(),/14 pranzi e cene scelti su 14 · 7 colazioni scelte su 7/);
  await verify('olio','280 g');
  await verify('ceci:cotti','520 g');
  await page.locator('#porzioni-1').selectOption('1');
  await verify('olio','270 g');
  await verify('ceci:cotti','390 g');
  await page.locator('#legumi').selectOption('secchi');
  await verify('ceci:secchi','135 g');
  await page.locator('#scorta-ceci-secchi').fill('40');
  await verify('ceci:secchi','95 g');
  await row('olio').getByRole('checkbox').check();
  await verify('olio','Già disponibile');
  await page.locator('#ingrediente-extra').selectOption('mele');
  await page.locator('#quantita-extra').fill('150');
  await page.getByRole('button',{name:'Aggiungi alla settimana'}).click();
  await verify('mele','750 g');
  await page.getByRole('button',{name:'Copia la lista'}).click();
  await page.waitForFunction(()=>document.getElementById('esito-copia').textContent.startsWith('Lista copiata'));
  const copied=await page.evaluate(()=>navigator.clipboard.readText());
  assert.match(copied,/Ceci — circa 95 g/);
  assert.match(copied,/Mele — 750 g/);
  assert.doesNotMatch(copied,/Olio extravergine/);
  await page.emulateMedia({media:'print'});
  assert.equal(await page.locator('#menu-titolo').isVisible(),false);
  assert.equal(await row('olio').isVisible(),false);
  assert.equal(await row('mele').isVisible(),true);
  await page.emulateMedia({media:'screen'});
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const geometry=await page.evaluate(()=>({
    width:innerWidth,scrollWidth:document.documentElement.scrollWidth,copy:document.getElementById('copia').getBoundingClientRect().height
   }));
   assert.ok(geometry.scrollWidth<=geometry.width+3,JSON.stringify(geometry));
   assert.ok(geometry.copy>=56,JSON.stringify(geometry));
  }
  await axeTest(page,'menu mediterraneo');
  await context.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#persone').inputValue(),'2');
  await verify('ceci:secchi','95 g');
  await verify('mele','750 g');
  assert.equal(await page.locator('#lista [data-ingrediente="riso"]').count(),1);
  await page.getByRole('link',{name:/Leggi la ricetta Merluzzo al forno/}).click();
  await page.waitForFunction(()=>document.getElementById('reader-title')?.textContent.includes('Merluzzo'));
  await page.goto(menu+'#ricetta=sgombro-patate-broccoli',{waitUntil:'domcontentloaded'});
  await page.locator('#scelta-posto').selectOption('2');
  await page.getByRole('button',{name:'Metti nel menu'}).click();
  assert.equal(await page.locator('#pasto-2').inputValue(),'sgombro-patate-broccoli');
  await page.getByRole('link',{name:/Leggi la ricetta Sgombro al forno/}).first().click();
  await page.waitForFunction(()=>Boolean(document.querySelector('#reader-content #sgombro-patate-broccoli')));
  record('mediterranean_menu_and_shopping_list',true,{pasti:21,manualStock:true,copied:true,print:true,offlineRecipes:true,widths:[320,390]});
 }catch(err){
  record('mediterranean_menu_and_shopping_list',false,{error:String(err.stack||err).slice(0,950)});
 }finally{await context.close();}
}
async function start(){
const http=require('node:http');
let serverFailure=null,serverStderr='',lastProbe='nessuna risposta HTTP';
server=spawn('python3',['-m','http.server','8765','--bind','127.0.0.1'],{stdio:['ignore','ignore','pipe']});
server.stderr?.on('data',chunk=>{serverStderr=(serverStderr+chunk.toString()).slice(-1600)});
server.once('error',error=>{serverFailure='Impossibile avviare python3: '+error.message});
server.once('exit',(code,signal)=>{serverFailure='Server HTTP locale terminato: codice '+code+', segnale '+(signal||'nessuno')});
const serverError=reason=>new Error(reason+'; ultimo controllo: '+lastProbe+(serverStderr.trim()?'\n'+serverStderr.trim():''));
const startupDeadline=Date.now()+30000;
let ready=false;
while(!ready&&Date.now()<startupDeadline){
 if(serverFailure)throw serverError(serverFailure);
 ready=await new Promise(resolve=>{
  const request=http.get(URL+'index.html',{agent:false},response=>{
   lastProbe='HTTP '+response.statusCode;
   response.resume();
   response.once('end',()=>resolve(response.statusCode===200));
   response.once('error',error=>{lastProbe=error.message;resolve(false)});
  });
  request.setTimeout(1000,()=>request.destroy(new Error('Timeout della richiesta HTTP locale')));
  request.once('error',error=>{lastProbe=error.code||error.message;resolve(false)});
 });
 if(serverFailure)throw serverError(serverFailure);
 if(!ready)await new Promise(resolve=>setTimeout(resolve,150));
}
if(!ready)throw serverError('Il server HTTP locale non è pronto entro 30 secondi');
browserInstance=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.PERME_BROWSER_CHANNEL?{channel:process.env.PERME_BROWSER_CHANNEL}:{})});
const context=await browserInstance.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2,serviceWorkers:'allow'});
// I collaudi del sito pubblicato non sono visite di lettori.
// Usa l'esclusione già riconosciuta da analytics.js prima di aprire le pagine.
await context.addCookies([{name:'perme_no_count',value:'1',domain:'cpcpcp106-coder.github.io',path:'/Per-Me/',secure:true,sameSite:'Lax'}]);
const page=await context.newPage();
page.on('pageerror',err=>report.page_errors.push(String(err).slice(0,280)));
await page.goto(URL+'index.html',{waitUntil:'domcontentloaded'});
record('home_load',await page.locator('h1').count()===1,await page.title());
record('home_overflow_mobile',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})));
await axeTest(page,'home');
await homeSearchTest(context);
await ratingAccessibleNumbersTest(browserInstance);
const readersPage=await context.newPage();
readersPage.on('pageerror',err=>report.page_errors.push(String(err).slice(0,280)));
await readersPage.goto(URL+'index.html',{waitUntil:'domcontentloaded'});
try{
 await readersTest(readersPage);
}finally{
 await readersPage.close();
}
let htmls=fs.readdirSync('.').filter(x=>x.endsWith('.html')&&!x.startsWith('google'));
const practicalGuides=htmls.filter(name=>/^(lavoro-guida-(0[7-9]|1[0-3])|salute-guida-0[6-8])-/.test(name));
const practicalGuideIssues=[];
const pensionerGuides=htmls.filter(name=>/^pensionati-estero(?:-budget|-mete|-trasferimento)?\.html$/.test(name));
const pensionerGuideIssues=[];
let failures=[];
for(let name of htmls){let resp=await context.request.get(URL+name,{timeout:15000});if(!resp.ok())failures.push({page:name,status:resp.status()});}
record('published_html_http_local',failures.length===0,{count:htmls.length,failures});
const allPageOverflow=[],allPageBrowserErrors=[];
for (const name of htmls){
try{
 await page.goto(URL+name,{waitUntil:'domcontentloaded',timeout:25000});
 const width390=await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));
 await page.setViewportSize({width:320,height:820});
 const width320=await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));
 if(width390.scroll>width390.inner+3 || width320.scroll>width320.inner+3)
  allPageOverflow.push({name,width390,width320});
 await page.setViewportSize({width:390,height:844});
 if(name==='aiutami-ad-aiutarti.html'){
  const contrast=[];
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const links=await page.locator('.aiuto-box a.aiuto-link').evaluateAll(nodes=>nodes.map(el=>{
    const css=getComputedStyle(el);
    const luminance=color=>{
     const v=color.match(/[0-9.]+/g).slice(0,3).map(Number).map(n=>n/255).map(n=>n<=0.04045?n/12.92:Math.pow((n+0.055)/1.055,2.4));
     return v[0]*0.2126+v[1]*0.7152+v[2]*0.0722;
    };
    const f=luminance(css.color),b=luminance(css.backgroundColor);
    return {href:el.getAttribute('href'),text:el.textContent.trim(),color:css.color,background:css.backgroundColor,ratio:(Math.max(f,b)+0.05)/(Math.min(f,b)+0.05)};
   }));
   contrast.push({width,links});
  }
  record('aiutami_link_contrast',contrast.every(x=>x.links.length>=4&&x.links.every(a=>a.ratio>=4.5)),contrast);
  await page.setViewportSize({width:390,height:844});
 }
 if(name==='menu-mediterraneo-30-novembre-6-dicembre-2026.html'){
  const measurements=[];
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   measurements.push(await page.locator('#settimana-descrizione').evaluate(el=>{
    const rect=el.getBoundingClientRect(),parent=el.parentElement.getBoundingClientRect();
    const lineHeight=parseFloat(getComputedStyle(el).lineHeight);
    return {viewport:innerWidth,width:rect.width,height:rect.height,parentWidth:parent.width,lineHeight,
     readable:rect.width>=parent.width*0.9&&rect.height<=lineHeight*5};
   }));
  }
  record('weekly_menu_description_mobile_readability',measurements.every(x=>x.readable),measurements);
  await page.setViewportSize({width:390,height:844});
 }
 if(name==='diabete-guida-20-fegato-masld-mash-fibrosi-cirrosi.html'){
  const photo=await page.locator('.photo20 img').evaluate(async image=>({
   loaded:await image.decode().then(()=>image.naturalWidth===1200&&image.naturalHeight===800,()=>false),
   local:new URL(image.src).origin===location.origin,
   alt:image.alt,
   caption:image.closest('figure').querySelector('figcaption').textContent
  }));
  const facebook=page.locator('article .perme-facebook-contact a.perme-facebook-button');
  await facebook.waitFor({state:'visible'});
  const facebookAvailable=await facebook.count()===1&&await facebook.isVisible();
  record('guide20_photo_and_facebook',photo.loaded&&photo.local&&photo.alt.trim().length>0&&
   photo.caption.includes('intelligenza artificiale')&&facebookAvailable,{...photo,facebookAvailable});
 }
 if(pensionerGuides.includes(name)){
  await page.locator('article details').evaluateAll(details=>{for(const detail of details)detail.open=true;});
  for(const width of [320,390]){
   await page.setViewportSize({width,height:844});
   const overflow=await page.evaluate(()=>({
    page:document.documentElement.scrollWidth>innerWidth+3,
    tables:[...document.querySelectorAll('article .sample-pay')]
     .filter(table=>table.scrollWidth>table.clientWidth+3)
     .map(table=>({
      caption:table.querySelector('caption')?.textContent.trim(),
      available:table.clientWidth,
      used:table.scrollWidth
     }))
   }));
   if(overflow.page || overflow.tables.length)pensionerGuideIssues.push({name,width,...overflow});
  }
 }
 await axeTest(page,name);
 if(practicalGuides.includes(name)){
  const contents=page.locator('details.indice-guida');
  await contents.locator('summary').click();
  const problems=await page.evaluate(async()=>{
   const issues=[];
   const image=document.querySelector('article .foto-guida img');
   const loaded=image && await image.decode().then(()=>image.naturalWidth>0,()=>false);
   if(!loaded || !image.alt.trim())issues.push('Foto o testo alternativo mancante');
   const facebook=[...document.querySelectorAll('article .perme-facebook-contact a[href]')];
   if(facebook.length!==1 || !/^https:\/\/www\.facebook\.com\/PerMeGuide\/?$/.test(facebook[0].href) || facebook[0].getBoundingClientRect().height<56)issues.push('Pulsante Facebook mancante, duplicato, errato o troppo piccolo');
   const links=[...document.querySelectorAll('.indice-guida[open] a[href^="#"]')];
   if(!links.length || links.some(link=>!document.getElementById(link.hash.slice(1))))issues.push('Indice o destinazione mancante');
   return issues;
  });
  await page.setViewportSize({width:320,height:820});
  if(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+3))problems.push('Scorrimento orizzontale con indice aperto');
  await page.setViewportSize({width:390,height:844});
  if(problems.length)practicalGuideIssues.push({name,problems});
 }
}catch(e){allPageBrowserErrors.push({name,error:String(e).slice(0,260)})}
}
record('all_root_html_mobile_reflow',allPageOverflow.length===0,{checked:htmls.length,violations:allPageOverflow});
record('pensioner_guides_open_details_mobile_reflow',pensionerGuides.length===4 && !pensionerGuideIssues.length &&
 !allPageBrowserErrors.some(error=>pensionerGuides.includes(error.name)),
 {checked:pensionerGuides.length,widths:[320,390],violations:pensionerGuideIssues});
record('all_root_html_axe_wcag_auto',!report.axe.some(x=>x.error||(x.violations||[]).length) && !allPageBrowserErrors.length,{checked:htmls.length,failed:report.axe.filter(x=>x.error||(x.violations||[]).length).map(x=>({page:x.page,violations:x.violations?.map(y=>({id:y.id,nodes:y.total})),error:x.error})),errors:allPageBrowserErrors});
record('practical_guides_photo_contents_and_facebook',practicalGuides.length===10 && !practicalGuideIssues.length,{checked:practicalGuides.length,issues:practicalGuideIssues});

await page.goto(URL+'debiti-guida-09-a-chi-rivolgersi.html',{waitUntil:'domcontentloaded'});
record('guide_09_load',await page.locator('article h1').count()===1,await page.locator('article h1').textContent());
record('guide09_overflow_mobile',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth})));
await axeTest(page,'guida09');
await page.goto(URL+'app/',{waitUntil:'domcontentloaded'});
const manifest=await page.evaluate(async()=>{let u=document.querySelector('link[rel="manifest"]')?.href;return u?await (await fetch(u)).json():null});
record('manifest_and_app_id',!!(manifest&&manifest.id&&manifest.start_url&&manifest.icons?.length>=2),manifest&&{id:manifest.id,start:manifest.start_url,icons:manifest.icons.length});
await page.waitForFunction(()=>{let x=document.getElementById('sync-status');return x&&/pagine salvate|NON sono state salvate|Impossibile aggiornare/.test(x.textContent||'')},{timeout:90000}).catch(()=>{});
const status=await page.locator('#sync-status').innerText();
let stored=await page.evaluate(()=>{let k=Object.keys(localStorage).find(x=>x.startsWith('perme-app-offline'));let o=k?JSON.parse(localStorage.getItem(k)):{};return {guides:o.guides?.length||0,updated:o.updated,bytes:k?localStorage.getItem(k).length:0,includesNew09:!!o.guides?.some(g=>g.path==='debiti-guida-09-a-chi-rivolgersi.html')}});
record('sync_and_persist_localStorage',stored.guides>=23 && stored.includesNew09,{status,stored});
await axeTest(page,'app-catalogue');
const reg=await page.evaluate(async()=>{await navigator.serviceWorker.ready;return !!(await navigator.serviceWorker.getRegistration('./'))});
record('service_worker_registration',reg,reg);
await context.setOffline(true);
await page.reload({waitUntil:'domcontentloaded',timeout:30000}).catch(e=>report.page_errors.push('Offline reload: '+String(e).slice(0,180)));
await page.waitForTimeout(500);
const offlinePage=await page.locator('#guide-list .guide-card').count();
record('offline_shell_and_catalogue',offlinePage>=23,{count:offlinePage});
if(offlinePage){await page.locator('#guide-list .guide-card').first().click();record('offline_guide_readable',(await page.locator('#reader-content').innerText()).trim().length>250,{title:await page.locator('#reader-title').innerText(),chars:(await page.locator('#reader-content').innerText()).length})}
const offlineGuideIssues=[];
for(const name of practicalGuides){
 try{
  await page.evaluate(path=>{location.hash='guida='+encodeURIComponent(path)},name);
  await page.waitForFunction(path=>{
   const contents=[...document.querySelectorAll('#reader-content details')].find(detail=>detail.querySelector('summary')?.textContent.trim()==='In questa guida');
   const link=contents?.querySelector('a[href]');
   return link && new URL(link.href).pathname.endsWith('/'+path);
  },name,{timeout:3000});
  const contents=page.locator('#reader-content details').filter({has:page.getByText('In questa guida',{exact:true})});
  await contents.locator('summary').click();
  const link=contents.locator('a').first();
  const id=await link.evaluate(a=>a.hash.slice(1));
  await link.click();
  const heading=page.locator('#reader-content').locator('#'+id);
  await heading.waitFor({state:'visible',timeout:3000});
  await page.waitForFunction(id=>{
   const top=document.getElementById(id).getBoundingClientRect().top;
   return top>=-5 && top<innerHeight;
  },id,{timeout:3000});
  // Confronta la nota reale del sorgente: il suo aggiornamento non richiede una formula fissa.
  const expectedRevision=await page.evaluate(source=>{
   const doc=new DOMParser().parseFromString(source,'text/html');
   const section=doc.querySelector('#fonti');
   const note=section?.querySelector('p')||(section?.matches('h2')?section.nextElementSibling:null);
   return (note?.textContent||'').replace(/\s+/g,' ').trim();
  },fs.readFileSync(name,'utf8'));
  const offlineRevision=(await page.locator('#reader-content').innerText()).replace(/\s+/g,' ').trim();
  if(expectedRevision.length<30||!offlineRevision.includes(expectedRevision)){
   offlineGuideIssues.push({name,error:'Nota di revisione del sorgente non preservata offline',expected:expectedRevision});
  }
 }catch(e){offlineGuideIssues.push({name,error:String(e).slice(0,260)})}
}
record('practical_guides_updated_and_readable_offline',practicalGuides.length===10 && !offlineGuideIssues.length,{checked:practicalGuides.length,issues:offlineGuideIssues});
try{
 await page.evaluate(()=>{location.hash='guida=diabete-guida-20-fegato-masld-mash-fibrosi-cirrosi.html'});
 await page.waitForFunction(()=>document.getElementById('reader-title').textContent.includes('fegato'));
 const liverText=await page.locator('#reader-content').innerText();
 record('guide20_text_updated_and_readable_offline',liverText.length>1000&&
  liverText.includes('La scena non rappresenta un caso clinico documentato')&&liverText.includes('MASLD'),
  {characters:liverText.length,mode:'Testi salvati; il lettore offline non conserva le fotografie delle guide'});
}catch(e){record('guide20_text_updated_and_readable_offline',false,{error:String(e).slice(0,260)})}
const caregiverOfflineIssues=[];
for(const name of ['caregiver-familiari-anziani-disabilita-legge-104.html','caregiver-familiari-fvg-contributi.html']){
 try{
  await page.evaluate(path=>{location.hash='guida='+encodeURIComponent(path)},name);
  await page.waitForFunction(path=>{
   const title=document.getElementById('reader-title')?.textContent||'';
   return path.includes('fvg')?title.includes('Friuli Venezia Giulia'):title.trim()==='Legge 104 e assistenza familiare. Permessi, congedo e aiuti';
  },name,{timeout:5000});
  const text=await page.locator('#reader-content').innerText();
  const expected=name.includes('-fvg-')?'Fondo per l’autonomia possibile':'INPS';
  if(text.length<1000 || !text.includes('23 novembre 2026') || !text.includes(expected)) caregiverOfflineIssues.push({name,error:'Testo o riferimenti aggiornati assenti'});
 }catch(e){caregiverOfflineIssues.push({name,error:String(e).slice(0,260)})}
}
record('caregiver_guides_updated_and_readable_offline',!caregiverOfflineIssues.length,{checked:2,issues:caregiverOfflineIssues,mode:'Testi salvati; fotografie non conservate nel lettore offline'});
try{
 await page.evaluate(()=>{location.hash='guida='+encodeURIComponent('italia-turchia-previdenza-distacco-contributi.html')});
 await page.waitForFunction(()=>document.getElementById('reader-title')?.textContent.includes('Italia e Turchia'),{timeout:5000});
 const text=await page.locator('#reader-content').innerText();
 const tables=await page.locator('#reader-content table').count();
 record('italia_turchia_guide_readable_offline',text.length>4000&&tables===2&&text.includes('DI01')&&text.includes('denuncia di regolarizzazione'),{characters:text.length,tables,mode:'Testo e tabelle salvati; foto richiede Internet'});
}catch(e){record('italia_turchia_guide_readable_offline',false,{error:String(e).slice(0,260)})}
try{
 await page.evaluate(()=>{location.hash='guida='+encodeURIComponent('inps-send-indebiti-notifiche-2027.html')});
 await page.waitForFunction(()=>document.getElementById('reader-title')?.textContent.includes('INPS e SEND'),{timeout:5000});
 const text=await page.locator('#reader-content').innerText();
 const facebook=page.locator('#reader-content a[href="https://www.facebook.com/PerMeGuide/"]');
 record('send_indebiti_guide_readable_offline',text.length>5000&&text.includes('24 novembre 2026')&&text.includes('più di 75 anni')&&text.includes('invalidità civile')&&await facebook.count()>0,{characters:text.length,mode:'Testo e collegamento Facebook salvati; foto e destinazioni esterne richiedono Internet'});
}catch(e){record('send_indebiti_guide_readable_offline',false,{error:String(e).slice(0,260)})}
await context.setOffline(false);
await page.reload({waitUntil:'domcontentloaded'});
await page.waitForTimeout(800);
record('app_back_online_after_offline',(await page.locator('h1').count())>=1,'App reopened after offline test');
await mediterraneanMenuTest(browserInstance);
await require('../scripts/collaudo-calcolatore-pensione.cjs')(browserInstance,URL,record,axeTest);
await require('../scripts/collaudo-strumenti-quotidiani.cjs')(browserInstance,URL,record);
await require('../scripts/collaudo-un-passo.cjs')(browserInstance,URL,record);
await require('../scripts/collaudo-aiutami.cjs')(browserInstance,URL,record);
await require('../scripts/collaudo-donne-rete.cjs')(browserInstance,URL,record,axeTest);

const deployed=await context.newPage();
for (const [label,remote,locator] of [
 ['published_home','https://cpcpcp106-coder.github.io/Per-Me/','main h1'],
 ['published_debt_guide09','https://cpcpcp106-coder.github.io/Per-Me/debiti-guida-09-a-chi-rivolgersi.html','article h1'],
 ['published_guide_01','https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-01-isee-corrente.html','article h1'],
 ['published_guide_02','https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-02-bonus-sociali.html','article h1'],
 ['published_guide_03','https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-03-trasporti-fvg.html','article h1'],
 ['published_guide_04','https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-04-esenzioni-ticket-fvg.html','article h1'],
 ['published_guide_05','https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-05-comune-servizi-sociali-italia.html','article h1'],
 ['published_app','https://cpcpcp106-coder.github.io/Per-Me/app/','#catalogue-title'],
 ['published_bilancio','https://cpcpcp106-coder.github.io/Per-Me/strumenti/bilancio-familiare.html','main h1'],
 ['published_vivere_soli','https://cpcpcp106-coder.github.io/Per-Me/vivere-soli-dopo-60-anni.html','main h1'],
 ['published_lettera','https://cpcpcp106-coder.github.io/Per-Me/ho-ricevuto-una-lettera.html','main h1'],
 ['published_agenda','https://cpcpcp106-coder.github.io/Per-Me/agenda-personale.html','main h1'],
 ['published_ascoltare','https://cpcpcp106-coder.github.io/Per-Me/per-me-da-ascoltare.html','main h1'],
 ['published_domande','https://cpcpcp106-coder.github.io/Per-Me/una-domanda-una-soluzione.html','main h1'],
 ['published_un_passo','https://cpcpcp106-coder.github.io/Per-Me/un-passo-alla-volta.html','main h1'],
 ['published_aiutami','https://cpcpcp106-coder.github.io/Per-Me/aiutami-ad-aiutarti.html','main h1']
]){
 try{
 const res=await deployed.goto(remote,{waitUntil:'domcontentloaded',timeout:30000});
 const ok=!!res&&res.status()===200&&await deployed.locator(locator).count()>=1;
 record(label,ok,{http:res?.status(),title:await deployed.title(),url:deployed.url()});
 }catch(e){record(label,false,{error:String(e).slice(0,280),url:remote})}
}
await deployed.close();
await browserInstance.close();browserInstance=null;
report.status='COMPLETED';
} 
(async()=>{try{await start()}catch(e){report.status='ERROR';report.error=String(e.stack||e).slice(0,1800)}
finally{try{await browserInstance?.close()}catch(e){};try{server?.kill()}catch(e){};save();console.log(JSON.stringify({status:report.status,error:report.error,tests:report.tests,axe:report.axe.map(x=>({page:x.page,violations:x.violations?.length,error:x.error})),errors:report.page_errors},null,2));
const failed=report.status!=='COMPLETED'||report.tests.some(x=>x.result!=='PASS')||report.axe.some(x=>x.error||(x.violations&&x.violations.length>0))||report.page_errors.length>0;
if(failed){console.error('COLLAUDO NON SUPERATO: esiti FAIL o violazioni axe presenti nel rapporto');process.exitCode=1;}}})();


