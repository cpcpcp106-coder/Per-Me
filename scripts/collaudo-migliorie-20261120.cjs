'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript;charset=utf-8','.css':'text/css;charset=utf-8','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.json':'application/json'};
const server=http.createServer((req,res)=>{
 const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
 let file=path.resolve(root,'.'+pathname);
 if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
 if(fs.existsSync(file)&&fs.statSync(file).isDirectory())file=path.join(file,'index.html');
 if(!fs.existsSync(file)){res.writeHead(404);res.end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});fs.createReadStream(file).pipe(res);
});
let passed=0;
function check(ok,message){assert.ok(ok,message);passed++;console.log('PASS MIGLIORIE',message);}
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 try{
  const basket=JSON.parse(fs.readFileSync(path.join(root,'FONTI/paniere-mediterraneo-2026-11-20.json'),'utf8'));
  const quantities=Object.fromEntries(basket.prodotti.map(p=>[p.id,0]));
  for(const group of ['colazione_quotidiana','spuntini_quotidiani'])for(const [id,q]of Object.entries(basket[group]))quantities[id]+=q*7;
  for(const day of basket.settimana)for(const slot of ['pranzo','cena'])for(const [id,q]of Object.entries(day[slot].ingredienti))quantities[id]+=q;
  check(basket.settimana.length===7&&basket.prodotti.length===22&&new Set(basket.prodotti.map(p=>p.id)).size===22,'paniere con sette giorni e 22 prodotti distinti');
  check(basket.prodotti.every(p=>p.quantita_settimana===quantities[p.id]),'nessun ingrediente del menu omesso dalla spesa');
  let used=0,paid=0;
  for(const p of basket.prodotti){used+=Number(p.prezzo_confezione)*100*p.quantita_settimana/p.confezione;paid+=Number(p.prezzo_confezione)*100*Math.ceil(p.quantita_settimana/p.confezione);}
  check(Math.round(used)===11519&&Math.round(paid)===14906,'conto indipendente del paniere: 115,19 usati e 149,06 in confezioni');
  check(basket.prodotti.every(p=>p.fonte.startsWith('https://www.cicalia.com/it/')&&p.disponibilita_osservata==='AGGIUNGI AL CARRELLO'),'fonte diretta e disponibilità osservata per tutti i prodotti');
  for(const width of [320,390]){
   const context=await browser.newContext({viewport:{width,height:850}});
   const hits=[];let failCounters=false;
   await context.route('**/*',async route=>{
    const url=route.request().url();
    if(url.startsWith(origin))return route.continue();
    if(url.includes('countapi.mileshilliard.com')){
     if(url.includes('/hit/'))hits.push(url);
     if(failCounters)return route.fulfill({status:503,body:'Temporaneamente non disponibile'});
     return route.fulfill({status:200,contentType:'application/json',body:'{"value":3}'});
    }
    return route.abort();
   });
   await context.addInitScript(()=>{
    window.__voice={calls:[],cancels:0,pauses:0,resumes:0};
    window.SpeechSynthesisUtterance=function(text){this.text=text;};
    Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{
     getVoices:()=>[{lang:'it-IT',localService:true}],
     speak:utterance=>{window.__voice.calls.push(utterance.text);window.__voice.last=utterance;},
     cancel:()=>window.__voice.cancels++,pause:()=>window.__voice.pauses++,resume:()=>window.__voice.resumes++
    }});
   });
   const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   for(const [file,label]of [
    ['caregiver-familiari-anziani-disabilita-legge-104.html','Il primo passo'],
    ['menu-mediterraneo-30-novembre-6-dicembre-2026.html','Come usare il menù']
   ]){
    await page.goto(origin+'/'+file);
    const first=page.locator('[aria-label="'+label+'"]');
    check(await first.isVisible(),'apertura operativa della guida: '+label+' '+width);
    for(const href of await first.locator('a').evaluateAll(links=>links.map(a=>a.getAttribute('href')))){
     await first.locator('a[href="'+href+'"]').press('Enter');
     await page.waitForURL('**/'+file+href);
     check(await page.locator(href).isVisible(),'collegamento iniziale raggiunge '+file+href+' '+width);
    }
    const base=await page.evaluate(()=>({root:parseFloat(getComputedStyle(document.documentElement).fontSize),body:parseFloat(getComputedStyle(document.body).fontSize)}));
    await page.evaluate(size=>document.documentElement.style.fontSize=(size*2)+'px',base.root);
    check(await page.evaluate(size=>Math.abs(parseFloat(getComputedStyle(document.body).fontSize)-size*2)<0.1,base.body),'testo del corpo effettivamente raddoppiato: '+label+' '+width);
    const geometry=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,outliers:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,id:e.id,cls:e.className,left:Math.round(e.getBoundingClientRect().left),right:Math.round(e.getBoundingClientRect().right),text:e.textContent.trim().slice(0,65)})).filter(e=>e.right>innerWidth+2&&e.left>=0).slice(0,15)}));
    if(geometry.scroll>geometry.width+2)console.log('DETTAGLI GUIDA 200%',file,JSON.stringify(geometry));
    check(geometry.scroll<=geometry.width+2,'apertura e guida senza overflow al 200%: '+label+' '+width);
    await page.evaluate(()=>document.documentElement.style.fontSize='');
   }
   await page.goto(origin+'/agevolazioni-guida-09-locazioni-abitative.html');
   await page.locator('.perme-lettura').waitFor();
   const base=await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize));
   const grow=page.getByRole('button',{name:'Ingrandisci la dimensione del testo',exact:true});
   for(let i=0;i<4;i++)await grow.click();
   check(Math.abs(await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))-base*2)<0.1,'testo raddoppiato '+width);
   check(await grow.isDisabled?.()??!(await grow.isEnabled()),'limite massimo del testo '+width);
   await page.locator('.perme-riscontro summary').click();
   const overflow=await page.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth,outliers:[...document.querySelectorAll('body *')].map(e=>({tag:e.tagName,cls:e.className,id:e.id,left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,text:e.textContent.slice(0,70)})).filter(e=>e.right>innerWidth+2&&e.left>-5).slice(0,12)}));
   if(overflow.scroll>width+2)console.log('DETTAGLI LETTURA 200%',JSON.stringify(overflow));
   check(overflow.scroll<=width+2,'guida e riscontri senza scorrimento orizzontale al 200% '+width);
   await page.reload();await page.locator('.perme-lettura').waitFor();
   check((await page.locator('.perme-lettura').innerText()).includes('Testo 200%'),'preferenza di lettura conservata '+width);
   await page.getByRole('button',{name:'Normale: ripristina la dimensione iniziale del testo',exact:true}).click();
   check(Math.abs(await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize))-base)<0.1,'ripristino del testo '+width);
   await page.getByRole('button',{name:'Ascolta la guida ad alta voce',exact:true}).click();
   check(await page.evaluate(()=>__voice.calls.length===1&&__voice.calls[0].length>10),'avvio della voce verificato con simulazione API '+width);
   await page.getByRole('button',{name:'Pausa',exact:true}).click();
   await page.getByRole('button',{name:'Riprendi',exact:true}).click();
   check(await page.evaluate(()=>__voice.pauses===1&&__voice.resumes===1),'pausa e ripresa della voce '+width);
   await page.getByRole('button',{name:'Interrompi la lettura vocale',exact:true}).click();
   const calls=await page.evaluate(()=>__voice.calls.length);
   await page.evaluate(()=>__voice.last.onend());
   check(await page.evaluate(()=>__voice.calls.length)===calls,'interruzione annulla la coda della voce '+width);
   await page.locator('.perme-riscontro summary').click();
   await page.getByRole('button',{name:'Passaggio poco chiaro',exact:true}).click();
   await page.getByText('Segnalazione registrata per questa categoria.',{exact:false}).waitFor();
   check(hits.length===1&&hits[0].includes('riscontro-chiarezza-agevolazioni-guida-09'),'riscontro classificato e senza voto aggiunto '+width);
   await page.locator('.perme-riscontro input').fill('Il secondo collegamento della sezione Durante');
   check((await page.locator('.perme-riscontro textarea').inputValue()).includes('Durante'),'messaggio pronto con il punto segnalato '+width);
   await page.getByRole('button',{name:'Passaggio poco chiaro',exact:true}).click();
   check(hits.length===1,'evitato il doppio invio immediato '+width);
   check(await page.locator('.perme-rating-stars button').count()===5,'stelle esistenti conservate '+width);
   await page.goto(origin+'/strumenti/costo-spesa-settimanale.html');
   await page.evaluate(()=>{window.__printCalls=0;window.print=()=>window.__printCalls++;});
   await page.locator('#stampa').click();
   check(await page.evaluate(()=>__printCalls)===0,'riepilogo vuoto non stampato '+width);
   for(const [key,value]of [['nome','Pasta prova'],['prezzo','2'],['quantita','500'],['confezione','500']])await page.locator('[data-key='+key+']').fill(value);
   await page.locator('#f button[type=submit]').click();
   await page.locator('[data-key=quantita]').fill('750');
   await page.locator('#stampa').click();
   check(await page.evaluate(()=>__printCalls)===1,'stampa sintetica invocata '+width);
   const summary=await page.locator('#perme-riepilogo-stampa').innerText();
   check(summary.includes('1,50')&&summary.includes('2,00'),'riepilogo usa le quantità attuali e confezioni intere '+width);
   check(await page.locator('#perme-riepilogo-stampa tbody tr').count()===1,'tabella sintetica con un ingrediente '+width);
   await page.emulateMedia({media:'print'});
   check(!(await page.locator('main').isVisible())&&await page.locator('#perme-riepilogo-stampa').isVisible(),'stampa contiene il solo riepilogo '+width);
   const pdf=await page.pdf({format:'A4',preferCSSPageSize:true});
   check((pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length===1,'riepilogo semplice in una pagina PDF '+width);
   await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   check(await page.locator('main').isVisible(),'ritorno alla pagina dopo stampa '+width);
   await page.goto(origin+'/');
   const order=await page.evaluate(()=>{
    const hero=document.querySelector('.hero'),search=document.querySelector('#cerca-guide'),invite=document.querySelector('.reader-invite'),situations=document.querySelector('#situazioni');
    return{heroFirst:!!(hero.compareDocumentPosition(search)&Node.DOCUMENT_POSITION_FOLLOWING),inviteLater:!!(situations.compareDocumentPosition(invite)&Node.DOCUMENT_POSITION_FOLLOWING),mainLinks:document.querySelectorAll('.hero .actions a[href="da-dove-cominciare.html"]').length};
   });
   check(order.heroFirst&&order.inviteLater&&order.mainLinks===1,'home con ingresso unico e invito alle prove spostato '+width);
   check(await page.locator('#rubriche').evaluate(e=>!!(e.compareDocumentPosition(document.querySelector('#ultime-guide'))&Node.DOCUMENT_POSITION_FOLLOWING)),'rubriche prima dell’archivio delle novità '+width);
   check(await page.locator('.home-accessi a[href="#rubriche"]').isVisible(),'accesso immediato a tutte le rubriche '+width);
   check((await page.locator('#situazioni a[href="salute-guida-01-preparare-visita.html"]').innerText()).includes('diabete o cuore'),'visita descritta secondo il contenuto della guida '+width);
   const domestic='contributi-colf-badanti-pagamenti-2026.html';
   for(const query of ['badante','badanti','contributo colf','contributi colf']){
    await page.locator('#parole-guida').fill(query);
    await page.locator('#risultati-guide a[href$="'+domestic+'"]').waitFor();
    check(await page.locator('#risultati-guide a[href$="'+domestic+'"]').isVisible(),'ricerca trova la guida domestici: '+query+' '+width);
   }
   await page.locator('#parole-guida').fill('busta paga');
   await page.locator('#risultati-guide a').first().waitFor();
   check((await page.locator('#risultati-guide a').first().getAttribute('href')).endsWith('come-leggere-busta-paga.html'),'busta paga mantiene il risultato prioritario '+width);
   for(const [query,file] of [
    ['ingrandire le scritte','digitale-telefono-leggibile.html'],['cellulare','digitale-telefono-leggibile.html'],['samsung','digitale-telefono-leggibile.html'],
    ['come ingrandire le scritte su Samsung','digitale-telefono-leggibile.html'],['come allargare le lettere','digitale-telefono-leggibile.html'],['scrittura sul cellulare','digitale-telefono-leggibile.html'],
    ['SPID','digitale-spid-cie-accesso-recupero.html'],['come aprire spid','digitale-spid-cie-accesso-recupero.html'],['fare spid','digitale-spid-cie-accesso-recupero.html'],
    ['prestazione occasionale','libretto-famiglia-aiuti-occasionali.html']
   ]){
    await page.locator('#parole-guida').fill(query);
    check((await page.locator('#risultati-guide a').first().getAttribute('href')).endsWith(file),'ricerca colloquiale trova prima la guida giusta: '+query+' '+width);
   }
   check(await page.locator('.hero-copy #cerca-guide').evaluate(e=>e.getBoundingClientRect().top<document.querySelector('.hero-copy .actions').getBoundingClientRect().top),'ricerca visibile prima dei pulsanti iniziali '+width);
   await page.locator('#parole-guida').fill('nessunarisorsaxyz');
   check(await page.locator('#risultati-guide a').count()===0&&await page.locator('#aiuto-ricerca a').isVisible(),'ricerca vuota propone il percorso per situazioni '+width);
   await page.locator('#parole-guida').fill('');
   for(const destination of ['app/menu-mediterraneo.html','strumenti/costo-spesa-settimanale.html','modelli-e-strumenti.html']){
    const action=page.locator('.home-strumenti a.button[href="'+destination+'"]');
    check(await action.isVisible()&&await action.evaluate(a=>a.getBoundingClientRect().height>=54),'accesso allo strumento leggibile e facile da toccare '+destination+' '+width);
    await action.click();
    await page.waitForURL(origin+'/'+destination);
    check(await page.locator('main h1').isVisible(),'strumento raggiungibile dalla home '+destination+' '+width);
    await page.goto(origin+'/');
   }
   const news=page.locator('.home-notizie'),newsSummary=news.locator('summary');
   check(!(await news.getAttribute('open'))&&!(await news.locator('.notizia-home').first().isVisible()),'notizie raccolte nel riepilogo chiuso '+width);
   await newsSummary.focus();await page.keyboard.press('Enter');
   check(await news.locator('a[href="inps-malattia-pagamento-diretto-sr212.html"]').isVisible()&&await news.locator('a[href="inps-mobile-5-novita.html"]').isVisible(),'entrambe le notizie raggiungibili con la tastiera '+width);
   const baseHome=await page.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).fontSize));
   await page.evaluate(size=>document.documentElement.style.fontSize=(size*2)+'px',baseHome);
   const reflow=await page.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,overflow:[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&e.getBoundingClientRect().width>0).slice(0,12).map(e=>({tag:e.tagName,id:e.id,cls:e.getAttribute('class'),right:Math.round(e.getBoundingClientRect().right)}))}));
   check(reflow.scrollWidth<=reflow.width+2,'home, strumenti e notizie aperte senza scorrimento orizzontale al 200% '+width+' '+JSON.stringify(reflow));
   check(await page.locator('.hero-copy h1').evaluate(h=>h.scrollWidth<=h.clientWidth+2),'titolo della home interamente leggibile al 200%, senza testo tagliato '+width);
   // La larghezza del documento non rivela il testo ritagliato dentro i riquadri.
   const clippedTexts=await page.evaluate(()=>{
    const main=document.querySelector('.home-main'),clipped=[];
    const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT);
    for(let node;(node=walker.nextNode());){
     const element=node.parentElement;
     if(!node.textContent.trim()||element.closest('script,style')||!element.getClientRects().length)continue;
     const range=document.createRange();range.selectNodeContents(node);
     for(let ancestor=element;ancestor&&main.contains(ancestor);ancestor=ancestor.parentElement){
      const style=getComputedStyle(ancestor),box=ancestor.getBoundingClientRect();
      const clipsX=['hidden','clip'].includes(style.overflowX),clipsY=['hidden','clip'].includes(style.overflowY);
      if(!clipsX&&!clipsY)continue;
      if([...range.getClientRects()].some(rect=>(clipsX&&(rect.left<box.left-2||rect.right>box.right+2))||(clipsY&&(rect.top<box.top-2||rect.bottom>box.bottom+2)))){
       clipped.push({text:node.textContent.trim().slice(0,100),container:ancestor.className});break;
      }
     }
    }
    return clipped;
   });
   check(clippedTexts.length===0,'testi della home interamente visibili nei riquadri al 200% '+width+' '+JSON.stringify(clippedTexts));
   await page.evaluate(()=>document.documentElement.style.fontSize='');
   await newsSummary.focus();await page.keyboard.press('Space');
   check(!(await news.locator('.notizia-home').first().isVisible()),'riepilogo richiudibile con la tastiera '+width);
   for(const fragment of ['notizia-sr212-titolo','notizia-inps-titolo']){
    await page.goto(origin+'/?notizia='+fragment+'#'+fragment);
    check(await page.locator('#'+fragment).isVisible(),'collegamento diretto alla notizia apre il riepilogo '+fragment+' '+width);
   }
   await page.goto(origin+'/');
   await page.locator('#parole-guida').fill('paniere');
   await page.locator('#risultati-guide a').first().waitFor();
   check((await page.locator('#risultati-guide a').first().getAttribute('href')).endsWith('#spesa-settimana-documentata'),'ricerca della home trova il paniere documentato '+width);
   await page.goto(origin+'/dieta-guida-08-ricette-mediterranee-economiche-valori.html#spesa-settimana-documentata');
   check(await page.locator('.paniere-prodotto').count()===22&&await page.locator('.paniere-giorno').count()===7,'menu e lista completi leggibili nella guida '+width);
   check((await page.locator('#paniere-totali').innerText()).includes('149,06')&&(await page.locator('#paniere-totali').innerText()).includes('Spedizione esclusa'),'esborso e spese escluse visibili '+width);
   for(let i=0;i<4;i++)await page.getByRole('button',{name:'Ingrandisci la dimensione del testo',exact:true}).click();
   await page.locator('.paniere-giorno summary').first().click();
   check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'paniere leggibile al 200% senza overflow '+width);
   await page.getByRole('button',{name:'Normale: ripristina la dimensione iniziale del testo',exact:true}).click();
   await page.locator('#importa-paniere').click();
   await page.waitForURL('**/strumenti/costo-spesa-settimanale.html?origine=paniere');
   check(await page.locator('.riga').count()===22,'trasferiti tutti gli ingredienti senza ricopiare '+width);
   check(await page.locator('#data-prezzi').inputValue()==='2026-11-20'&&(await page.locator('#fonte-prezzi').inputValue()).includes('Cicalia'),'fonte e data trasferite '+width);
   const imported=await page.locator('.riga').evaluateAll(rows=>rows.map(row=>Object.fromEntries([...row.querySelectorAll('[data-key]')].map(el=>[el.dataset.key,el.value]))));
   const oil=imported.find(r=>r.nome==='Olio extravergine di oliva'),eggs=imported.find(r=>r.nome==='Uova');
   check(oil.unita==='ml'&&Number(oil.quantita)===280&&Number(oil.prezzo)===23.18&&Number(eggs.confezione)===10&&Math.abs(Number(eggs.prezzo)-0.379)<1e-10,'millilitri e pezzi mantengono unità e precisione '+width);
   await page.locator('#f button[type=submit]').click();
   check((await page.locator('#totale').innerText()).includes('115,19')&&(await page.locator('#cassa').innerText()).includes('149,06'),'calcolatore concorda con il conto documentato '+width);
   await page.evaluate(()=>window.print=()=>{});await page.locator('#stampa').click();
   check(await page.locator('#perme-riepilogo-stampa tbody tr').count()===22,'PDF completo con tutti i 22 ingredienti '+width);
   await page.emulateMedia({media:'print'});
   const basketPdf=await page.pdf({format:'A4',preferCSSPageSize:true});
   const basketPages=(basketPdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
   check(basketPages<=2,'paniere stampato in massimo due pagine: '+basketPages+' '+width);
   await page.emulateMedia({media:'screen'});await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
   await page.goto(origin+'/monitoraggio/riscontri.html');
   await page.waitForFunction(()=>document.getElementById('guida').options.length>2);
   await page.locator('#filtro').fill('locazioni');
   check(await page.locator('#leggi').isEnabled(),'pannello riscontri pronto alla lettura '+width);
   await page.locator('#leggi').click();
   await page.locator('#esito').waitFor();
   check(await page.locator('#conteggi tr').count()===3&&hits.length===1,'pannello legge tre categorie senza aggiungere segnalazioni '+width);
   failCounters=true;await page.locator('#leggi').click();
   await page.getByText('Conteggi non disponibili: non sono stati sostituiti con zero.',{exact:true}).waitFor();
   check(!(await page.locator('#esito').isVisible()),'errore del servizio distinto da zero segnalazioni '+width);failCounters=false;
   check(errors.length===0,'nessun errore JavaScript '+width+': '+errors.join(' | '));
   await context.close();
  }
  const context=await browser.newContext({viewport:{width:390,height:850}});
  const page=await context.newPage();
  await page.goto(origin+'/app/');
  await page.evaluate(()=>navigator.serviceWorker.ready);
  await page.locator('#refresh').click();
  await page.waitForFunction(()=>/pagine salvate per la lettura offline/.test(document.getElementById('sync-status').textContent),{},{timeout:120000});
  await page.locator('.guide-card').first().click();
  check(await page.locator('#reader-content .perme-lettura').count()===1,'comandi di lettura presenti nella PWA');
  await context.setOffline(true);await page.reload();
  await page.locator('#reader-content .perme-lettura').waitFor();
  check(await page.locator('#reader-content .perme-lettura').count()===1,'comandi conservati dopo riapertura offline');
  await page.getByRole('button',{name:'Ingrandisci la dimensione del testo',exact:true}).click();
  check((await page.locator('.perme-lettura').innerText()).includes('125%'),'ingrandimento utilizzabile offline');
  await page.locator('.perme-riscontro summary').click();
  await page.getByRole('button',{name:'Informazione da aggiornare',exact:true}).click();
  check((await page.locator('.perme-riscontro').innerText()).includes('conteggio non è stato inviato'),'riscontro offline non dichiarato inviato');
  await page.locator('#back').click();
  for(const query of ['badante colf','badanti contributi']){
   await page.locator('#search').fill(query);
   const domestic=page.locator('.guide-card').filter({hasText:'Contributi per colf e badanti'});
   check(await domestic.count()===1&&await domestic.isVisible(),'ricerca al singolare e plurale disponibile offline: '+query);
  }
  await page.locator('.guide-card').filter({hasText:'Contributi per colf e badanti'}).click();
  check((await page.locator('#reader-content').innerText()).includes('codice del rapporto'),'guida trovata e aperta senza rete');
  await page.locator('#back').click();
  await page.locator('#search').fill('Ricette mediterranee semplici');
  await page.locator('.guide-card').first().click();
  check(await page.locator('#reader-content #spesa-settimana-documentata').isVisible()&&(await page.locator('#reader-content #paniere-totali').innerText()).includes('149,06'),'menu, prezzi e totali del paniere conservati offline');
  await context.close();
  console.log('MIGLIORIE RISULTATO',passed,'superati, 0 falliti');
 }finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
}
main().catch(error=>{console.error(error);server.close();process.exitCode=1;});
