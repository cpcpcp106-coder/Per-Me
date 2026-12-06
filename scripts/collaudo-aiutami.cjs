'use strict';
const assert=require('node:assert/strict');
module.exports=async function(browser,base,record){
 const context=await browser.newContext({viewport:{width:390,height:844}});
 const page=await context.newPage();const errors=[];const outside=[];page.on('pageerror',e=>errors.push(String(e)));
 await context.route('**/*',route=>{const url=new URL(route.request().url());if(url.origin===new URL(base).origin)return route.continue();outside.push(url.href);return route.abort();});
 const go=async(hash='')=>{const r=await page.goto(base+'aiutami-ad-aiutarti.html'+hash,{waitUntil:'domcontentloaded'});if(r)assert.equal(r.status(),200);};
 const wide=async()=>{
  await page.setViewportSize({width:320,height:844});
  const result=await page.evaluate(()=>{
   const root=document.documentElement;
   const prior=root.style.getPropertyValue('font-size'),priority=root.style.getPropertyPriority('font-size');
   root.style.removeProperty('font-size');
   const normal=parseFloat(getComputedStyle(root).fontSize);
   root.style.setProperty('font-size',(normal*2)+'px','important');
   try{return {normal,actual:parseFloat(getComputedStyle(root).fontSize),viewport:innerWidth,scrollWidth:root.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+3).slice(0,8).map(e=>({tag:e.tagName,id:e.id,className:String(e.className).slice(0,80)}))};}
   finally{if(prior)root.style.setProperty('font-size',prior,priority);else root.style.removeProperty('font-size');}
  });
  assert.ok(Math.abs(result.actual-result.normal*2)<0.1,'zoom effettivo al 200%');
  assert.ok(result.scrollWidth<=result.viewport+3,'reflow 320px al 200%: '+JSON.stringify(result));
 };
 try{
 await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>{window.testCopied=text;}}});Object.defineProperty(navigator,'share',{configurable:true,value:async data=>{window.testShared=data;}});});
 await go();
 assert.ok(await page.locator('#aiuto-form').isVisible());
 assert.ok(await page.locator('#ruolo-chiedo').isChecked());
 const ids=['lettera','digitale','soldi','appuntamento','autonomia','pensione'];
 for(const role of ['chiedo','offro']){
  await page.locator('#ruolo-'+role).check();
  for(const id of ids){
   await page.locator('#tema-'+id).check();await page.locator('#aiuto-form button').click();
   assert.ok(await page.locator('#anteprima-aiuto').isVisible());
   assert.ok(await page.locator('#copia-aiuto').isDisabled());assert.ok(await page.locator('#whatsapp-aiuto').isHidden());
   const msg=await page.locator('#messaggio-aiuto').inputValue();
   assert.ok(msg.includes(base+'aiutami-ad-aiutarti.html#scheda-'+id));
   assert.ok(msg.includes('tre passi concreti'));
   assert.ok(msg.startsWith(role==='offro'?'Ciao, se ti va posso darti una mano.':'Ciao, mi daresti una mano?'));
   await page.locator('#consenso-aiuto').check();await page.locator('#copia-aiuto').click();await page.waitForFunction(m=>window.testCopied===m,msg);
   const wa=new URL(await page.locator('#whatsapp-aiuto').getAttribute('href'));assert.equal(wa.hostname,'wa.me');assert.equal(wa.searchParams.get('text'),msg);
   await page.locator('#condividi-aiuto').click();await page.waitForFunction(m=>window.testShared?.text===m,msg);
   await page.locator('#consenso-aiuto').uncheck();assert.ok(await page.locator('#whatsapp-aiuto').isHidden());
  }
 }
 await page.locator('#tema-digitale').check();assert.ok(await page.locator('#anteprima-aiuto').isHidden());
 await page.locator('#aiuto-form button').click();await page.locator('#vedi-scheda-aiuto').click();
 await page.waitForFunction(()=>location.hash==='#scheda-digitale'&&document.getElementById('ricevuto-aiuto').hidden===false);
 assert.ok(await page.locator('#richiesta-aiuto').isHidden());assert.ok(await page.locator('#aiuto-intro').isHidden());
 assert.equal(await page.locator('.aiuto-scheda:visible').count(),1);assert.ok(await page.locator('#scheda-digitale').isVisible());
 assert.equal(await page.locator('#scheda-digitale #risposta-aiuto').count(),1);
 await page.locator('#risposta-si').click();const yes=await page.locator('#risposta-testo').inputValue();assert.ok(yes.startsWith('Certo'));await page.locator('#copia-risposta').click();await page.waitForFunction(m=>window.testCopied===m,yes);
 await page.locator('#risposta-dopo').click();const later=await page.locator('#risposta-testo').inputValue();assert.ok(later.startsWith('Adesso'));await page.locator('#copia-risposta').click();await page.waitForFunction(m=>window.testCopied===m,later);
 await page.locator('#mostra-schede').click();assert.equal(await page.locator('.aiuto-scheda:visible').count(),6);assert.ok(await page.locator('#risposta-aiuto').isHidden());assert.ok(await page.locator('#richiesta-aiuto').isVisible());
 await page.locator('#prova-aiuto a').click();await page.waitForFunction(()=>location.hash==='#scheda-lettera'&&document.getElementById('ricevuto-aiuto').hidden===false);assert.equal(await page.locator('.aiuto-scheda:visible').count(),1);
 await page.locator('#azione-lettera-0').check();await page.reload({waitUntil:'domcontentloaded'});assert.ok(!(await page.locator('#azione-lettera-0').isChecked()));
 await page.locator('#risposta-si').click();await wide();
 await go('#scheda-ignota');assert.equal(await page.locator('.aiuto-scheda:visible').count(),6);assert.ok(await page.locator('#ricevuto-aiuto').isHidden());
 await page.locator('#tema-pensione').check();await page.locator('#aiuto-form button').click();await wide();
 assert.deepEqual(errors,[]);assert.ok(!outside.some(u=>u.includes('wa.me/')),'nessun invio o apertura WhatsApp reale nel test');
 const nojs=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 try{await nojs.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());const p=await nojs.newPage();await p.goto(base+'aiutami-ad-aiutarti.html#scheda-lettera',{waitUntil:'domcontentloaded'});assert.ok(await p.locator('#aiuto-form').isHidden());assert.equal(await p.locator('.aiuto-scheda:visible').count(),6);assert.ok(await p.locator('#scheda-lettera').isVisible());}finally{await nojs.close();}
 record('aiutami_ad_aiutarti_funzioni',true,{schede:6,richiesta_e_offerta:12,anteprima:true,consenso:true,copia_simulata:true,link_whatsapp:true,condivisione_simulata:true,ricezione_scheda:true,risposta_destinatario:2,prova_senza_invio:true,spunte_non_persistenti:true,fragment_sconosciuto:true,nojs:true,reflow:'320px al 200% destinatario e mittente',nessun_invio_reale:true});
 }catch(e){record('aiutami_ad_aiutarti_funzioni',false,{error:String(e.stack||e).slice(0,1400),errors});}finally{await context.close();}
};