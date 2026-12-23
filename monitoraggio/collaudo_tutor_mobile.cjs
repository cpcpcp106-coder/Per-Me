/* Collaudo browser con emulazione schermo Android: NON equivale a una prova fisica. */
'use strict';
const fs=require('node:fs');
const {spawn}=require('node:child_process');
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const BASE='http://127.0.0.1:8787/';
const OUT='monitoraggio/ultimo-collaudo-tutor-mobile.json';
const expectedPrompts=32;
const tutorTitle="Come usare l’intelligenza artificiale. 30 richieste da copiare";
const extraPromptIds=['prompt-scadenza-fonte-dicembre','prompt-schermata-dicembre'];
const report={date:new Date().toISOString(),environment:'Chromium Linux + viewport 390x844 / 320x720 + touch Android emulato',physical_android_test:false,checks:[],errors:[]};
let server,browser;
const step=async(label,task)=>{
 try{const details=await task();report.checks.push({label,result:'PASS',details:details||'ok'});console.log('PASS '+label);}
 catch(e){report.checks.push({label,result:'FAIL',error:String(e.message||e).slice(0,500)});console.error('FAIL '+label+': '+String(e.message||e).slice(0,300));}
};
function waitServer(){return new Promise(async(resolve,reject)=>{
 for(let i=0;i<30;i++){try{let res=await fetch(BASE+'tutor-ai.html');if(res.ok)return resolve();}catch(e){}await new Promise(r=>setTimeout(r,250));}
 reject(Error('Server HTTP locale non raggiungibile'));
});}
const expectedText=async(page,id)=>{
 const lines=await page.locator('blockquote#'+id+' p').allTextContents();
 return lines.map(x=>x.trim()).join('\n\n');
};
async function checkSavedPrompt(page,id){
 const prompt=page.locator('#reader-content blockquote#'+id);
 const label=await prompt.getAttribute('aria-label');
 const button=prompt.locator('xpath=preceding-sibling::button[contains(@class,"prompt-copy")][1]');
 assert.equal(await button.textContent(),'Copia · '+label);
 await button.click();
 await page.waitForFunction(key=>document.getElementById(key)?.previousElementSibling?.textContent?.startsWith('Copiato ✓'),id);
 const expected=await expectedText(page,id);
 assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
 return expected.length;
}
(async()=>{
 try{
  server=spawn('python3',['-m','http.server','8787','--bind','127.0.0.1'],{stdio:'ignore'});
  await waitServer();
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const context=await browser.newContext({
   viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,
   permissions:['clipboard-read','clipboard-write'],serviceWorkers:'allow'
  });
  const page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(String(e).slice(0,350)));
  await step('Dalla homepage si apre la rubrica Tutor AI',async()=>{
   await page.goto(BASE+'index.html',{waitUntil:'domcontentloaded'});
   await page.locator('.topics a[href="tutor-ai.html"]').first().click();
   await page.waitForURL('**/tutor-ai.html');
   assert.equal((await page.locator('main h1').innerText()).trim(),tutorTitle);
  });
  let ids=[];
  await step('Trenta riquadri base e due esercizi aggiuntivi, tutti con pulsanti distinti',async()=>{
   const values=await page.locator('button[data-copy]').evaluateAll(nodes=>nodes.map(x=>x.getAttribute('data-copy')));
   assert.equal(values.length,expectedPrompts);
   assert.equal(new Set(values).size,expectedPrompts);
   assert.deepEqual(values.filter(id=>extraPromptIds.includes(id)),extraPromptIds);
   assert.equal(values.filter(id=>!extraPromptIds.includes(id)).length,30);
   ids=values;
   for(const id of ids)assert.equal(await page.locator('blockquote#'+id).count(),1);
   return {requests:ids.length};
  });
  await step('Il percorso mensile si apre al tocco dalla prima schermata',async()=>{
   await page.locator('a[href="#mese"]').first().tap();
   await page.waitForURL('**/tutor-ai.html#mese');
   const week=page.locator('#settimana-1');
   const title=week.locator('summary');
   assert.equal(await week.evaluate(d=>d.open),false);
   assert.ok((await title.boundingBox()).height>=56);
   await title.tap();
   assert.ok(await week.locator('button[data-copy]').first().isVisible());
  });
  for(const id of ids)await step('Copia e incolla reale nel clipboard: '+id,async()=>{
   const expected=await expectedText(page,id);
   assert.ok(expected.length>40);
   const btn=page.locator('button[data-copy="'+id+'"]');
   const week=page.locator('#mese details').filter({has:btn});
   if(await week.count() && !await week.evaluate(d=>d.open))await week.locator('summary').click();
   await btn.click();
   await page.waitForFunction(key=>document.querySelector('button[data-copy="'+key+'"]')?.textContent?.startsWith('Copiato ✓'),id);
   const pasted=await page.evaluate(()=>navigator.clipboard.readText());
   assert.equal(pasted,expected);
   assert.match(await page.locator('#copia-stato').innerText(),/copiato/i);
   return {characters:pasted.length};
  });
  await step('Esercizi con soluzioni apribili al tocco',async()=>{
   const guided=page.locator('#richieste-base details').first();
   const solution=guided.locator('details');
   await guided.locator(':scope > summary').tap();
   assert.equal(await solution.evaluate(e=>e.open),false);
   await solution.locator('summary').tap();
   assert.match(await solution.locator('p').innerText(),/martedì/);
   await guided.locator(':scope > summary').tap();
   assert.equal(await guided.evaluate(e=>e.open),false);
   assert.equal(await page.locator('#verifica-apprendimento details:not([open])').count(),4);
  });
  for(const width of [390,320])await step('Leggibilita geometrica a '+width+' px',async()=>{
   await page.setViewportSize({width,height:720});
   let d=await page.evaluate(()=>({inner:innerWidth,scroll:document.documentElement.scrollWidth}));
   assert.ok(d.scroll<=d.inner+3,JSON.stringify(d));
   let bounds=await page.locator('button[data-copy]').first().boundingBox();
   assert.ok(bounds && bounds.height>=56,JSON.stringify(bounds));
   return {width,scrollWidth:d.scroll,copyButtonHeight:bounds.height};
  });
  await page.setViewportSize({width:390,height:844});
  await step('Tutor AI Android: pagina raggiungibile dalla rubrica',async()=>{
   await page.goto(BASE+'tutor-ai.html',{waitUntil:'domcontentloaded'});
   await page.locator('a[href="tutor-ai-android-primi-passi.html"]').first().click();
   await page.waitForURL('**/tutor-ai-android-primi-passi.html');
   assert.match(await page.locator('article h1').innerText(),/Android/);
   assert.equal(await page.locator('blockquote#prompt-avviso').count(),1);
   return {url:page.url()};
  });
  await step('Tutor AI Android: copia reale del nuovo esempio',async()=>{
   const expected=await expectedText(page,'prompt-avviso');
   await page.locator('button#copia-android').click();
   await page.waitForTimeout(100);
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
   assert.match(await page.locator('#copia-stato').innerText(),/copiato/i);
   return {characters:expected.length};
  });
  await step('Tutor AI Android: soluzione toccabile e due larghezze',async()=>{
   const details=page.locator('details').first();
   await details.locator('summary').click();
   assert.equal(await details.evaluate(el=>el.open),true);
   await details.locator('summary').click();
   for(const width of [390,320]){
    await page.setViewportSize({width,height:720});
    const d=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
    assert.ok(d.scroll<=d.width+3,JSON.stringify(d));
    const button=await page.locator('#copia-android').boundingBox();
    assert.ok(button&&button.height>=48);
   }
   await page.setViewportSize({width:390,height:844});
  });
  const nuoviApprofondimenti=[{"path":"tutor-ai-conversazione-correzioni.html","title":"Come continuare una conversazione AI e correggere gli errori"},{"path":"tutor-ai-verifica-fonti-date.html","title":"Verificare date, numeri e fonti citate dall'intelligenza artificiale"},{"path":"tutor-ai-riassumere-confrontare.html","title":"Riassumere e confrontare due testi con l'AI"},{"path":"tutor-ai-privacy-truffe.html","title":"Privacy, truffe e messaggi ingannevoli: usare l'AI in sicurezza"},{"path":"tutor-ai-quando-chiedere-aiuto.html","title":"Quando fermare l'AI e rivolgersi a un professionista"}];
  for (const guida of nuoviApprofondimenti) {
   await step('Sito mobile: '+guida.path,async()=>{
    await page.goto(BASE+'tutor-ai.html',{waitUntil:'domcontentloaded'});
    await page.locator('a[href="'+guida.path+'"]').first().click();
    await page.waitForURL('**/'+guida.path);
    assert.equal((await page.locator('article h1').innerText()).trim(),guida.title);
    assert.equal(await page.locator('button[data-copy]').count(),2);
    assert.ok(await page.locator('details summary').count()>=1);
    const photo=page.locator('.tutor-hero img');
    await photo.waitFor({state:'visible'});
    await photo.evaluate(img=>img.decode());
    const metrics=await photo.evaluate(img=>({complete:img.complete,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight}));
    assert.ok(metrics.naturalWidth>=450 && metrics.naturalHeight>=450,JSON.stringify(metrics));
    for(const width of [390,320]){
      await page.setViewportSize({width,height:740});
      const layout=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
      assert.ok(layout.scroll<=layout.width+3,JSON.stringify(layout));
      const b=await page.locator('button[data-copy]').first().boundingBox(); assert.ok(b&&b.height>=48);
    }
    await page.setViewportSize({width:390,height:844});
    for(const b of await page.locator('button[data-copy]').all()){
      const id=await b.getAttribute('data-copy');
      const expected=await expectedText(page,id);
      await b.click();
      await page.waitForTimeout(60);
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
    }
    return {title:guida.title,photo:metrics,prompts:2};
   });
  }
  await step('Sincronizzazione PWA comprende la pagina Tutor AI',async()=>{
   await page.goto(BASE+'app/',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>{
    let s=localStorage.getItem('perme-app-offline-20261014');
    if(!s)return false;
    try{return JSON.parse(s).guides?.some(g=>g.path==='tutor-ai.html')}catch(e){return false}
   },undefined,{timeout:120000});
   const saved=await page.evaluate(()=>{
    let s=JSON.parse(localStorage.getItem('perme-app-offline-20261014'));
    return {total:s.guides.length,tutor:s.guides.find(g=>g.path==='tutor-ai.html')};
   });
   assert.ok(saved.total>=8);
   assert.equal((saved.tutor.content.match(/<blockquote id="prompt-/g)||[]).length,expectedPrompts);
   assert.ok(saved.tutor.content.includes('aria-label="Agenda della settimana"'));
   return {totalSaved:saved.total,tutorContentLength:saved.tutor.content.length};
  });
  await step('PWA online: 32 tasti di copia, percorso mensile navigabile',async()=>{
   await page.locator('#guide-list .guide-card').filter({has:page.getByText(tutorTitle,{exact:true})}).click();
   assert.equal((await page.locator('#reader-title').innerText()).trim(),tutorTitle);
   assert.equal(await page.locator('#reader-content .prompt-copy').count(),expectedPrompts);
   await page.locator('#reader-content a[href$="#mese"]').first().click();
   await page.locator('#reader-content #settimana-1 summary').click();
   const sample=await checkSavedPrompt(page,'prompt-agenda-settimanale');
   const base=await checkSavedPrompt(page,'prompt-avviso');
   const extra=[]; // copia in sequenza: gli appunti sono condivisi
   for(const id of extraPromptIds)extra.push(await checkSavedPrompt(page,id));
   return {buttons:expectedPrompts,pastedCharacters:[sample,base,...extra]};
  });
  await step('PWA online: nuova guida Android ha copia funzionante',async()=>{
   await page.locator('#back').click();
   await page.locator('#guide-list .guide-card').filter({hasText:'Usare una chat AI sul telefono Android'}).first().click();
   assert.equal(await page.locator('#reader-content .prompt-copy').count(),1);
   const expected=(await page.locator('#reader-content blockquote#prompt-avviso p').allTextContents()).map(x=>x.trim()).join('\n\n');
   await page.locator('#reader-content .prompt-copy').click();
   await page.waitForTimeout(100);
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
   return {characters:expected.length};
  });
  await step('PWA online: cinque nuovi approfondimenti, due prompt ciascuno',async()=>{
   let checked=0;
   for(const g of nuoviApprofondimenti){
    await page.locator('#back').click();
    await page.locator('#guide-list .guide-card').filter({hasText:g.title}).first().click();
    assert.equal(await page.locator('#reader-content .prompt-copy').count(),2,g.path);
    const p=page.locator('#reader-content blockquote[id^="prompt-"]').first();
    const expected=(await p.locator('p').allTextContents()).map(x=>x.trim()).join('\n\n');
    await page.locator('#reader-content .prompt-copy').first().click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected,g.path);
    checked++;
   }
   return {checked,prompts:10};
  });
  await step('PWA offline: riapertura, lettura e copia',async()=>{
   await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
   await page.goto(BASE+'app/',{waitUntil:'domcontentloaded'}); 
   await context.setOffline(true);
   await page.reload({waitUntil:'domcontentloaded',timeout:30000});
   await page.locator('#guide-list .guide-card').filter({has:page.getByText(tutorTitle,{exact:true})}).click();
   assert.equal((await page.locator('#reader-title').innerText()).trim(),tutorTitle);
   assert.equal(await page.locator('#reader-content .prompt-copy').count(),expectedPrompts);
   await page.locator('#reader-content #fine-mese summary').click();
   const sample=await checkSavedPrompt(page,'prompt-riuso-mensile');
   const base=await checkSavedPrompt(page,'prompt-correzione');
   const extra=[];
   for(const id of extraPromptIds)extra.push(await checkSavedPrompt(page,id));
   return {copyOffline:true,pastedCharacters:[sample,base,...extra]};
  });
  await step('PWA offline: nuova guida Android leggibile e copiabile',async()=>{
   await page.locator('#back').click();
   await page.locator('#guide-list .guide-card').filter({hasText:'Usare una chat AI sul telefono Android'}).first().click();
   assert.equal(await page.locator('#reader-content .prompt-copy').count(),1);
   assert.match(await page.locator('#reader-title').innerText(),/Android/);
   const expected=(await page.locator('#reader-content blockquote#prompt-avviso p').allTextContents()).map(x=>x.trim()).join('\n\n');
   await page.locator('#reader-content .prompt-copy').click();
   await page.waitForTimeout(100);
   assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
   return {characters:expected.length};
  });
  await step('PWA offline: cinque nuovi approfondimenti leggibili e copiabili',async()=>{
   let checked=0;
   for(const g of nuoviApprofondimenti){
    await page.locator('#back').click();
    await page.locator('#guide-list .guide-card').filter({hasText:g.title}).first().click();
    assert.equal(await page.locator('#reader-content .prompt-copy').count(),2,g.path);
    const p=page.locator('#reader-content blockquote[id^="prompt-"]').last();
    const expected=(await p.locator('p').allTextContents()).map(x=>x.trim()).join('\n\n');
    await page.locator('#reader-content .prompt-copy').last().click();
    assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected,g.path);
    checked++;
   }
   return {checked,prompts:10};
  });
  await context.setOffline(false);
  await context.close();
 }catch(e){report.errors.push('Fatal: '+String(e.stack||e).slice(0,1000));}
 finally{
  await browser?.close().catch(()=>{});try{server?.kill()}catch(e){}
  report.overall=report.checks.every(x=>x.result==='PASS')&&report.errors.length===0?'PASS':'FAIL';
  fs.mkdirSync('monitoraggio',{recursive:true});
  fs.writeFileSync(OUT,JSON.stringify(report,null,2)+'\n');
  console.log('TUTOR MOBILE REPORT '+JSON.stringify({overall:report.overall,checks:report.checks.length,failures:report.checks.filter(x=>x.result==='FAIL'),errors:report.errors}));
  if(report.overall!=='PASS')process.exitCode=1;
 }
})();
