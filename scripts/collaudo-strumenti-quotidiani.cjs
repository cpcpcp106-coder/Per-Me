'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
module.exports=async function(browser,base,record){
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];page.on('pageerror',err=>errors.push(String(err)));
 const routes=[
 ['bilancio familiare','strumenti/bilancio-familiare.html'],
 ['vivere soli','vivere-soli-dopo-60-anni.html'],
 ['ho ricevuto una lettera','ho-ricevuto-una-lettera.html'],
 ['agenda personale','agenda-personale.html'],
 ['ascoltare','per-me-da-ascoltare.html'],
 ['una domanda una soluzione','una-domanda-una-soluzione.html']];
 const go=async path=>{const r=await page.goto(base+path,{waitUntil:'domcontentloaded'});assert.equal(r.status(),200,path);};
 const check=async(name,fn)=>{try{await fn();record('strumenti_quotidiani_'+name,true,{mode:'Chromium simulato'});}catch(e){record('strumenti_quotidiani_'+name,false,{error:String(e.stack||e).slice(0,1200)});}};
 try{
 await context.route('**/*',route=>new URL(route.request().url()).origin===new URL(base).origin?route.continue():route.abort());
 await check('ricerca_e_home',async()=>{
  await go('');
  for(const [query,path] of routes){
   assert.equal(await page.locator('#strumenti-quotidiani a[href="'+path+'"]').count(),1);
   await page.locator('#parole-guida').fill(query);
   const target=page.locator('#risultati-guide a[href$="'+path+'"]');
   await target.waitFor({state:'visible',timeout:20000});
  }
 });
 await check('bilancio',async()=>{
  await go(routes[0][1]);
  await page.locator('#pensione').fill('1500');
  await page.locator('#casa').fill('500');
  await page.locator('#utenze').fill('150');
  await page.locator('#spesa').fill('300');
  await page.locator('#salute').fill('50');
  await page.locator('#trasporti').fill('100');
  await page.locator('#debiti').fill('100');
  await page.locator('#telefono').fill('30');
  await page.locator('#tempo').fill('70');
  await page.locator('#autoAnnua').fill('600');
  await page.locator('#casaAnnua').fill('600');
  await page.locator('#risparmio').fill('50');
  await page.locator('#bilancio button[type=submit]').click();
  assert.match(await page.locator('#out-finale').innerText(),/50,00/);
  await page.locator('#salva').click();
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#pensione').inputValue(),'1500');
  await page.locator('#bilancio button[type=submit]').click();
  assert.match(await page.locator('#out-finale').innerText(),/50,00/);
  page.once('dialog',d=>d.accept());await page.locator('#ripristina').click();
  assert.equal(await page.locator('#pensione').inputValue(),'');
  assert.equal(await page.evaluate(()=>localStorage.getItem('perme-bilancio-familiare-v1')),null);
 });
 await check('scheda_settimanale',async()=>{
  await go(routes[1][1]);await page.locator('#azione-0').check();await page.locator('#azione-1').check();
  assert.match(await page.locator('#conteggio').innerText(),/2 azioni/);
  await page.locator('#piano button[type=reset]').click();
  await page.waitForFunction(()=>document.getElementById('conteggio').textContent.startsWith('0 '));
 });
 await check('lettera',async()=>{
  await go(routes[2][1]);
  await page.locator('#mittente').selectOption('inps');await page.locator('#tipo').selectOption('pagamento');
  await page.locator('#termine').selectOption('oggi');await page.locator('#sospetto').selectOption('si');
  await page.locator('#orientatore-lettera button[type=submit]').click();
  assert.ok(await page.locator('#risultato-lettera').isVisible());
  assert.match(await page.locator('#r-sicurezza').innerText(),/autenticità/);
  assert.match(await page.locator('#r-termine').innerText(),/oggi stesso/);
  assert.equal(await page.locator('#r-links a[href="inps-contatti-telefono-richieste-appuntamenti.html"]').count(),1);
  await page.locator('#orientatore-lettera button[type=reset]').click();assert.ok(await page.locator('#risultato-lettera').isHidden());
 });
 await check('agenda',async()=>{
  await go(routes[3][1]);await page.locator('#titolo').fill('Visita di prova, controllo');
  await page.locator('#data').fill('2026-12-10');await page.locator('#ora').fill('10:30');
  await page.locator('#submit-agenda').click();
  assert.equal(await page.locator('#eventi article').count(),1);
  await page.reload({waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#eventi article').count(),1);
  await page.getByRole('button',{name:'Modifica',exact:true}).click();await page.locator('#titolo').fill('Controllo di prova');
  await page.locator('#submit-agenda').click();
  assert.match(await page.locator('#eventi h3').innerText(),/Controllo di prova/);
  const [dl]=await Promise.all([page.waitForEvent('download'),page.locator('#export-ics').click()]);
  const ics=await fs.readFile(await dl.path(),'utf8');assert.match(ics,/DTSTART:20261210T103000/);assert.match(ics,/SUMMARY:Controllo di prova/);
  await page.getByRole('button',{name:'Segna completato',exact:true}).click();
  await page.locator('#filtro').selectOption('fatti');assert.equal(await page.locator('#eventi article').count(),1);
  page.once('dialog',d=>d.accept());await page.locator('#cancella-agenda').click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('perme-agenda-v1')),null);
 });
 await check('audio_comandi_simulati',async()=>{
  await page.addInitScript(()=>{
   let paused=false,spoken=0;
   Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[],cancel:()=>{},speak:()=>{spoken++},pause:()=>{paused=true},resume:()=>{paused=false}}});
   window.testSpeech=()=>({paused,spoken});
  });
  await go(routes[4][1]);assert.equal(await page.locator('.episodio').count(),4);
  assert.equal(await page.locator('#bilancio audio source').count(),1);
  await page.locator('#autonomia .leggi').click();assert.equal((await page.evaluate(()=>window.testSpeech())).spoken,1);
  await page.locator('#autonomia .pausa').click();assert.ok((await page.evaluate(()=>window.testSpeech())).paused);
  await page.locator('#autonomia .pausa').click();assert.ok(!(await page.evaluate(()=>window.testSpeech())).paused);
  await page.locator('#autonomia .stop').click();assert.ok(await page.locator('#autonomia .stop').isHidden());
  await page.locator('#autonomia summary').click();assert.ok(await page.locator('#testo-autonomia').isVisible());
 });
 await check('domande',async()=>{
  await go(routes[5][1]);await page.locator('#filtro-domande').selectOption('Digitale');
  assert.equal(await page.locator('.qa-risposta:visible').count(),1);
  await page.locator('#tema').selectOption('Digitale');await page.locator('#quesito').fill('Come ingrandire il testo?');
  await page.locator('#domanda-form button[type=submit]').click();
  assert.match(await page.locator('#testo-pronto').inputValue(),/Come ingrandire il testo/);
  assert.match(await page.locator('#stato-domanda').innerText(),/non ancora inviato/);
 });
 await check('reflow_320_200',async()=>{
  await page.setViewportSize({width:320,height:844});
  const bad=[];
  for(const [,path] of routes){
   await go(path);await page.evaluate(()=>document.documentElement.style.setProperty('font-size',parseFloat(getComputedStyle(document.documentElement).fontSize)*2+'px','important'));
   if(!await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3))bad.push(path);
  }
  assert.deepEqual(bad,[]);
 });
 record('strumenti_quotidiani_errori_js',errors.length===0,{errors});
 }finally{await context.close();}
};