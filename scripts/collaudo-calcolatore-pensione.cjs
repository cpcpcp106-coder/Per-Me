'use strict';
/* Integrazione reale del file pubblicato: calcoli, errori, download e riapertura offline. */
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');

module.exports=async function calculatorTest(browser,baseURL,record,axeTest){
 const name='calcolatore-pensione-italia-estero.html';
 const context=await browser.newContext({viewport:{width:390,height:844},acceptDownloads:true});
 const page=await context.newPage();
 const errors=[];
 page.on('pageerror',error=>errors.push(String(error)));
 const text=async key=>(await page.locator('[data-result="'+key+'"]').innerText()).replace(/\s/g,'');
 let temporary;
 try{
  const core=JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'test-calcolatore-pensione.cjs')],{encoding:'utf8'}));
  assert.equal(core.failed,0);
  record('pensione_nucleo_calcoli',true,core);
  await page.goto(baseURL+name,{waitUntil:'domcontentloaded'});
  assert.match(await page.locator('h1').innerText(),/Quanto ti resta della pensione/);
  assert.equal(await text('first-0'),'2900€');
  assert.equal(await text('first-1'),'3840€');
  assert.equal(await text('later-1'),'5240€');
  assert.equal(await text('cash-1'),'2130€');
  assert.equal(await text('first-2'),'2760€');
  record('pensione_tre_esempi',true,'Risultati identici alla guida; 12 mesi di spese e pensione annua comprensiva delle mensilità.');

  await page.locator('#scenario-select').selectOption('1');
  await page.locator('#f-rent').fill('445');
  assert.equal(await text('first-1'),'2880€');
  await page.locator('#f-rent').fill('');
  assert.equal(await page.locator('#invalid-box').isVisible(),true);
  assert.equal(await page.locator('#cards').isVisible(),false);
  await page.locator('#scenario-select').selectOption('2');
  await page.locator('#fix-error').click();
  assert.equal(await page.locator('#scenario-select').inputValue(),'1');
  assert.equal(await page.locator('#f-rent').evaluate(input=>document.activeElement===input),true);
  await page.locator('#f-rent').fill('365');
  assert.equal(await text('first-1'),'3840€');
  record('pensione_modifica_ed_errori',true,'Affitto modificato; campo vuoto sospende i risultati anche cambiando scenario; correzione torna al campo pertinente.');

  await page.locator('#f-pendingBenefits').fill('1000');
  assert.equal(await text('first-1'),'3840€');
  assert.match((await page.locator('#cards .pending').innerText()).replace(/\s/g,''),/4840€/);
  await page.locator('#f-reserve').fill('500');
  assert.equal(await text('cash-1'),'2630€');
  assert.equal(await text('first-1'),'3840€');
  await page.locator('#f-verified').check();
  await page.locator('#f-pensionFirst').fill('17000');
  assert.equal(await page.locator('#f-verified').isChecked(),false);
  record('pensione_ipotesi_separate',true,'Prestazioni da verificare escluse dal margine; riserva separata dai costi; cambio del netto annulla la dichiarazione di verifica.');

  await page.locator('#f-note').fill('Importi fittizi per il collaudo, nessun dato personale reale.');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#save-copy').click();
  const download=await downloadPromise;
  temporary=fs.mkdtempSync(path.join(os.tmpdir(),'perme-pensione-'));
  const downloaded=path.join(temporary,'confronto.html');
  await download.saveAs(downloaded);
  const saved=fs.readFileSync(downloaded,'utf8');
  const savedState=JSON.parse(saved.match(/<script[^>]*id="perme-data"[^>]*>([\s\S]*?)<\/script>/)[1]);
  assert.equal(savedState.scenarios[1].pensionFirst,'17000');
  assert.equal(savedState.scenarios[1].reserve,'500');
  const pictures=[...saved.matchAll(/<img\b[^>]*src="([^"]+)"/g)];
  assert.equal(pictures.length,2);
  assert.equal(pictures.every(match=>match[1].startsWith('data:image/')),true);
  assert.equal(/<(?:script|img|iframe)\b[^>]*src="https?:/i.test(saved),false);
  const offlineHTTP=[];
  page.on('request',request=>{if(/^https?:/.test(request.url()))offlineHTTP.push(request.url())});
  await context.setOffline(true);
  await page.goto('file://'+downloaded,{waitUntil:'load'});
  assert.equal(await text('first-1'),'2640€');
  assert.equal(await text('cash-1'),'2630€');
  await page.locator('.calc-photo img').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.images].every(image=>image.complete&&image.naturalWidth>0));
  assert.equal(offlineHTTP.length,0);
  record('pensione_copia_riaperta_offline',true,{bytes:Buffer.byteLength(saved),picturesEmbedded:pictures.length,networkRequests:offlineHTTP.length,mode:'File HTML realmente scaricato e riaperto in Chromium senza rete, con dati e immagini.'});
  await context.setOffline(false);

  for(const [width,scale] of [[320,1],[390,1],[768,1],[1280,1],[320,2],[390,2]]){
   await page.setViewportSize({width,height:844});
   await page.goto(baseURL+name,{waitUntil:'domcontentloaded'});
   await page.evaluate(scale=>{document.documentElement.style.fontSize=(18*scale)+'px';document.querySelectorAll('details').forEach(detail=>detail.open=true)},scale);
   const dimensions=await page.evaluate(()=>({viewport:innerWidth,document:document.documentElement.scrollWidth}));
   assert.ok(dimensions.document<=dimensions.viewport+2,JSON.stringify({width,scale,...dimensions}));
   record('pensione_larghezza_'+width+'_testo_'+scale*100,true,dimensions);
  }
  await page.setViewportSize({width:390,height:844});
  await page.goto(baseURL+name,{waitUntil:'domcontentloaded'});
  await page.locator('.calc-photo img').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('.calc-photo img').naturalWidth>0);
  const facebook=page.getByRole('link',{name:'Apri la Pagina Facebook',exact:true});
  assert.equal(await facebook.getAttribute('href'),'https://www.facebook.com/PerMeGuide/');
  assert.equal(await facebook.isVisible(),true);
  const target=await facebook.boundingBox();
  assert.ok(target.height>=48);
  await axeTest(page,'calcolatore-pensione-390');
  record('pensione_foto_facebook_accessibilita',true,{photoLoaded:true,facebookTargetHeight:target.height});

  for(const entry of ['index.html','modelli-e-strumenti.html','pensionati-estero.html','pensionati-estero-budget.html']){
   await page.goto(baseURL+entry,{waitUntil:'domcontentloaded'});
   const links=page.locator('main a[href="'+name+'"]');
   assert.ok(await links.count()>0,'Collegamento assente da '+entry);
   await links.first().click();
   assert.equal(new URL(page.url()).pathname.endsWith('/'+name),true);
   record('pensione_percorso_da_'+entry,true,page.url());
  }
  assert.deepEqual(errors,[]);
  record('pensione_javascript_senza_errori',true,errors);
 }catch(error){
  record('pensione_integrazione_completa',false,{error:String(error),stack:error.stack?.slice(0,1600),page:page.url(),javascriptErrors:errors});
 }finally{
  await context.close();
  if(temporary)fs.rmSync(temporary,{recursive:true,force:true});
 }
};
