'use strict';
const assert=require('node:assert/strict');
module.exports=async function(browser,base,record){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();const errors=[];const hits=[];page.on('pageerror',e=>errors.push(String(e)));
 await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.hostname==='countapi.mileshilliard.com'&&url.pathname.startsWith('/api/v1/hit/perme-20261205-passo-')){hits.push(url.pathname);return route.fulfill({status:200,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:'{"value":1}'});}return url.origin===new URL(base).origin?route.continue():route.abort();});
 try{
 const go=async()=>{const r=await page.goto(base+'un-passo-alla-volta.html',{waitUntil:'domcontentloaded'});assert.equal(r.status(),200);};
 await go();await page.locator('#scelta-soldi').check();await page.locator('#scelta-lettera').check();await page.locator('#scegli-percorso button').click();
 assert.equal(await page.locator('#prossimo-testo').innerText(),"Conserva la lettera, la busta e le prove di ricezione. Cerca subito una scadenza.");
 assert.equal(await page.locator('.percorso-passo:visible').count(),2);
 assert.match(await page.locator('#conteggio-passi').innerText(),/0 di 7/);
 await page.locator('#passo-lettera-1').check();assert.match(await page.locator('#conteggio-passi').innerText(),/1 di 7/);
 assert.equal(await page.evaluate(()=>localStorage.getItem('perme-un-passo-v1')),null);
 await page.locator('#ricorda-piano').check();await go();assert.ok(await page.locator('#passo-lettera-1').isChecked());assert.equal(await page.locator('#prossimo-testo').innerText(),"Controlla chi ti ha scritto usando un recapito ufficiale trovato separatamente.");
 await page.locator('#scelta-soldi').uncheck();await page.locator('#scegli-percorso button').click();assert.match(await page.locator('#conteggio-passi').innerText(),/1 di 4/);
 await page.locator('[data-riscontro-passo="utile"]').click();await page.waitForFunction(()=>document.getElementById('riscontro-stato').textContent.includes('registrato'));
 assert.deepEqual(hits,['/api/v1/hit/perme-20261205-passo-utile']);
 assert.ok(await page.locator('[data-riscontro-passo="ostacolo"]').isDisabled());
 await page.setViewportSize({width:320,height:844});await page.evaluate(()=>document.documentElement.style.setProperty('font-size',parseFloat(getComputedStyle(document.documentElement).fontSize)*2+'px','important'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'reflow 320px 200%');
 page.once('dialog',d=>d.accept());await page.locator('#azzera-piano').click();assert.equal(await page.evaluate(()=>localStorage.getItem('perme-un-passo-v1')),null);assert.ok(await page.locator('#risultato-piano').isHidden());
 assert.deepEqual(errors,[]);
 record('un_passo_alla_volta_funzioni',true,{selection:true,priority:true,progress:true,storage_opt_in:true,restore:true,reset:true,feedback:'simulato, nessun invio reale',reflow:'320px al 200%'});
 }catch(e){record('un_passo_alla_volta_funzioni',false,{error:String(e.stack||e).slice(0,1200),errors});}finally{await context.close();}
};