'use strict';
const assert=require('node:assert/strict');
module.exports=async function(browser,base,record){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();const errors=[];const outside=[];page.on('pageerror',e=>errors.push(String(e)));
 await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin===new URL(base).origin)return route.continue();outside.push(url.href);return route.abort();});
 try{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.testCopied=text;}}});});
 await page.goto(base+'aiutami-ad-aiutarti.html',{waitUntil:'domcontentloaded'});
 await page.locator('#tema-lettera').check();await page.locator('#aiuto-form button').click();
 assert.ok(await page.locator('#anteprima-aiuto').isVisible());
 assert.ok(await page.locator('#copia-aiuto').isDisabled());assert.ok(await page.locator('#whatsapp-aiuto').isHidden());
 const msg=await page.locator('#messaggio-aiuto').inputValue();assert.ok(msg.includes(base+'aiutami-ad-aiutarti.html#scheda-lettera'));assert.ok(!msg.includes('scheda-soldi'));
 await page.locator('#consenso-aiuto').check();await page.locator('#copia-aiuto').click();await page.waitForFunction(()=>!!window.testCopied);assert.equal(await page.evaluate(()=>window.testCopied),msg);
 const wa=new URL(await page.locator('#whatsapp-aiuto').getAttribute('href'));assert.equal(wa.hostname,'wa.me');assert.equal(wa.searchParams.get('text'),msg);
 await page.locator('#tema-digitale').check();assert.ok(await page.locator('#anteprima-aiuto').isHidden());
 await page.goto(base+'aiutami-ad-aiutarti.html#scheda-lettera',{waitUntil:'domcontentloaded'});
 assert.ok(await page.locator('#ricevuto-aiuto').isVisible());assert.equal(await page.locator('.aiuto-scheda:visible').count(),1);assert.ok(await page.locator('#scheda-lettera').isVisible());
 await page.locator('#azione-lettera-0').check();await page.reload({waitUntil:'domcontentloaded'});assert.ok(!(await page.locator('#azione-lettera-0').isChecked()));
 await page.locator('#mostra-schede').click();assert.equal(await page.locator('.aiuto-scheda:visible').count(),6);
 await page.goto(base+'aiutami-ad-aiutarti.html#scheda-ignota',{waitUntil:'domcontentloaded'});assert.equal(await page.locator('.aiuto-scheda:visible').count(),6);assert.ok(await page.locator('#ricevuto-aiuto').isHidden());
 await page.setViewportSize({width:320,height:844});await page.evaluate(()=>document.documentElement.style.setProperty('font-size',parseFloat(getComputedStyle(document.documentElement).fontSize)*2+'px','important'));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+3),'reflow 320px al 200%');
 assert.deepEqual(errors,[]);assert.ok(!outside.some(u=>u.includes('wa.me/')),'nessun invio o apertura WhatsApp reale nel test');
 record('aiutami_ad_aiutarti_funzioni',true,{schede:6,anteprima:true,consenso:true,copia_simulata:true,link_whatsapp:true,ricezione_scheda:true,spunte_non_persistenti:true,fragment_sconosciuto:true,reflow:'320px al 200%',nessun_invio_reale:true});
 }catch(e){record('aiutami_ad_aiutarti_funzioni',false,{error:String(e.stack||e).slice(0,1200),errors});}finally{await context.close();}
};