/* Gradimento Per Me: solo numeri aggregati di clic, senza dati dei visitatori salvati nel sito.
 * Servizio esterno (v2): countapi.mileshilliard.com. Può ricevere dati tecnici HTTP.
 */
(()=>{'use strict';
const root=new URL('./',document.currentScript.src);
if(!window.PerMeLettura&&!document.querySelector('script[data-perme-lettura]')){
 const reading=document.createElement('script');reading.src=new URL('lettura-guide.js?v=2',root).href;reading.dataset.permeLettura='true';document.head.append(reading);
}
// Inserito dal generatore nei client; endpoint fissato a compilazione.
const D1_URL = 'https://perme-contatori-produzione.cpcpcp106.workers.dev';
let d1BlockedUntil = 0;
function d1Id(){
  if(!globalThis.crypto?.randomUUID)throw Error('Generatore eventi non disponibile');
  return Date.now()+':'+crypto.randomUUID();
}
async function d1Fetch(path,options){
  if(Date.now()<d1BlockedUntil)throw Error('Servizio temporaneamente limitato');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
    const res=await fetch(D1_URL+path,{...options,signal:controller.signal,credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer',mode:'cors'});
    if(res.status===429){
      const seconds=Number(res.headers.get('Retry-After'));
      d1BlockedUntil=Date.now()+((Number.isFinite(seconds)&&seconds>0)?seconds*1000:60000);
    }
    return res;
  }finally{clearTimeout(timer);}
}
async function d1Send(event){
  const payload=JSON.stringify(event);
  for(let i=0;i<2;i++){
    let res;
    try{
      res=await d1Fetch('/v1/events',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true});
    }catch(error){if(i===0&&Date.now()>=d1BlockedUntil)continue;throw error;}
    if(res.status===503&&i===0)continue;
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();
    if(data?.accepted!==true||data.id!==event.id||data.series!=='nuova-v1')throw Error('Ricevuta inattesa');
    return data;
  }
  throw Error('Registrazione non confermata');
}
async function d1Counts(metrics){
  if(!Array.isArray(metrics)||metrics.length>50||new Set(metrics).size!==metrics.length)throw Error('Metriche non valide');
  const query=metrics.map(k=>'metric='+encodeURIComponent(k)).join('&');
  const res=await d1Fetch('/v1/counts'+(query?'?'+query:''),{method:'GET'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json(),counts=data?.counts;
  if(data?.series!=='nuova-v1'||!counts||typeof counts!=='object'||Array.isArray(counts)||
     Object.keys(counts).length!==metrics.length||
     metrics.some(k=>!Object.hasOwn(counts,k)||!Number.isSafeInteger(counts[k])||counts[k]<0))
    throw Error('Risposta contatori non valida');
  return counts;
}

const api='https://countapi.mileshilliard.com/api/v1/';
const historical=location.pathname.endsWith('/gradimento.html')&&new URL(location.href).searchParams.get('serie')==='storico';
const newCache=new Map();
const stars=[1,2,3,4,5];
const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('gradimento.css?v=5-20261210-canale',root).href;document.head.append(css);
const valid=p=>/^[a-z0-9-]+\.html$/.test(p)&&p!=='gradimento.html';
const key=p=>p.replace(/\.html$/,'');
const action=n=>'perme-stelle-'+n;
let blockedUntil=0;
async function counter(actionName,p,readOnly){
 // Solo 5 contatori numerici per articolo; nessuna informazione sull'utente.
 if(!/^perme-stelle-[1-5]$/.test(actionName)||!valid(p))throw Error('Contatore non valido');
 if(Date.now()<blockedUntil)throw Error('Servizio temporaneamente limitato');
 if(!historical){
  const n=Number(actionName.slice(-1)),metric='stelle:'+p+':'+n;
  if(readOnly){
   if(newCache.has(metric))return newCache.get(metric);
   return (await d1Counts([metric]))[metric];
  }
  await d1Send({id:d1Id(),type:'rating',article:p,stars:n});
  try{return (await d1Counts([metric]))[metric];}catch(_){return null;}
 }
 if(!readOnly)throw Error('La serie precedente è di sola lettura');
 const counterKey='perme-20261015-'+actionName+'-'+key(p);
 const endpoint=api+(readOnly?'get/':'hit/')+encodeURIComponent(counterKey);
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
 try{
  const response=await fetch(endpoint,{
   method:'GET',mode:'cors',credentials:'omit',cache:'no-store',
   referrerPolicy:'no-referrer',signal:controller.signal
  });
  if(response.status===429){
   const raw=response.headers.get('Retry-After');
   const seconds=raw&&/^\d+$/.test(raw)?Number(raw)*1000:Date.parse(raw||'')-Date.now();
   blockedUntil=Math.max(blockedUntil,Date.now()+(Number.isFinite(seconds)&&seconds>0?seconds:60000));
   throw Error('Servizio temporaneamente limitato');
  }
  if(readOnly&&response.status===404){
   const missing=await response.json();
   if(missing?.error==='Key not found')return null;
   throw Error('Risposta 404 inattesa');
  }
  if(!response.ok)throw Error('Servizio di voto HTTP '+response.status);
  const data=await response.json(),raw=data?.value;
  if((data?.key!==undefined&&data.key!==counterKey)||data?.error||
     !(typeof raw==='number'||(typeof raw==='string'&&/^\d+$/.test(raw))))
    throw Error('Risposta non valida');
  const n=Number(raw);
  if(!Number.isSafeInteger(n)||n<(readOnly?0:1))throw Error('Valore del contatore non valido');
  return n;
 }finally{clearTimeout(timer)}
}
// Un unico avvio ogni 110 ms per pagina, anche dopo una pausa o una scheda sospesa.
let nextRead=0;
async function detail(p){
 if(!historical){
  const keys=stars.map(n=>'stelle:'+p+':'+n);
  const c=keys.map(k=>newCache.get(k));
  if(c.some(n=>!Number.isSafeInteger(n)))return {errors:5,complete:false,known:0,missing:0,total:0,starTotal:0,mean:null};
  const total=c.reduce((a,b)=>a+b,0),starTotal=c.reduce((a,b,i)=>a+b*(i+1),0);
  if(!Number.isSafeInteger(total)||!Number.isSafeInteger(starTotal))return {error:true,errors:5,complete:false};
  return {total,starTotal,missing:0,errors:0,complete:true,known:5,mean:total?starTotal/total:null};
 }
 const reads=[];
 for(const n of stars){
  while(performance.now()<nextRead)
   await new Promise(resolve=>setTimeout(resolve,Math.ceil(nextRead-performance.now())));
  nextRead=performance.now()+110;
  reads.push(counter(action(n),p,true).catch(()=>undefined));
 }
 const counts=await Promise.all(reads);
 const available=counts.filter(Number.isSafeInteger);
 const total=available.reduce((a,b)=>a+b,0);
 const starTotal=counts.reduce((a,b,i)=>a+(b??0)*(i+1),0);
 if(!Number.isSafeInteger(starTotal))return {error:true};
 const missing=counts.filter(n=>n===null).length;
 const errors=counts.length-available.length-missing;
 const complete=available.length===stars.length;
 return {total,starTotal,missing,errors,complete,known:available.length,
  mean:complete&&total?starTotal/total:null};
}
function mount(host,p){
 if(!host||!valid(p))return;
 // Elimina esclusivamente una vecchia annotazione locale del sistema precedente.
 // Da questa versione nessun voto viene scritto o letto dallo storage del browser.
 try{localStorage.removeItem('per-me-voto-locale-v1:'+p)}catch(_){}
 const section=document.createElement('section');section.className='perme-rating';section.setAttribute('aria-label','Gradimento articolo');
 const heading=document.createElement('h2');heading.textContent='Quanto ti è stato utile questo articolo?';
 const intro=document.createElement('p');intro.textContent='Scegli da 1 a 5 stelle. Ogni pressione registra un clic, senza identificare il lettore.';
 const group=document.createElement('div');group.className='perme-rating-stars';group.setAttribute('role','group');group.setAttribute('aria-label','Seleziona le stelle');
 const status=document.createElement('p');status.className='perme-rating-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 status.textContent=navigator.onLine?'Seleziona una stella per registrare un clic.':'Per registrare un clic serve una connessione Internet.';
 const summary=document.createElement('p');summary.className='perme-rating-summary';
 summary.textContent='Il conteggio aggiornato è disponibile nella classifica.';
 const note=document.createElement('p');note.className='perme-rating-note';
 note.textContent='Il sistema di voto non conserva preferenze, profili o identificativi dei lettori. I soli risultati conservati sono i conteggi per articolo e numero di stelle. Il servizio esterno può comunque ricevere dati tecnici della connessione.';
 const link=document.createElement('a');link.className='perme-rating-link';link.href=new URL('gradimento.html',root).href;link.textContent='Classifica di tutti gli articoli →';
 const btns=stars.map(n=>{const b=document.createElement('button');b.type='button';b.textContent='★';b.title=n+(n===1?' stella':' stelle');b.setAttribute('aria-label','Aggiungi un clic: '+n+(n===1?' stella':' stelle'));group.append(b);return b});
 section.append(heading,intro,group,status,summary,note,link);host.replaceChildren(section);
 let busy=false;
 function buttons(){btns.forEach(b=>b.disabled=busy||!navigator.onLine)}
 btns.forEach((b,i)=>b.addEventListener('click',async()=>{
  if(busy||!navigator.onLine)return;
  const n=i+1;busy=true;buttons();status.textContent='Registrazione del clic in corso…';
  try{
   const count=await counter(action(n),p,false);
   summary.textContent=count===null?'Voto confermato. Il totale aggiornato non è disponibile al momento.':'Conteggio confermato: '+count.toLocaleString('it-IT')+' clic da '+n+(n===1?' stella.':' stelle.');
   status.textContent='Registrato un clic nel contatore condiviso da '+n+(n===1?' stella.':' stelle.');
  }catch(_){status.textContent='Registrazione non confermata. Ripetendo il clic potresti conteggiarlo due volte.'}
  finally{busy=false;buttons()}
 }));
 window.addEventListener('online',()=>{buttons();if(!busy)status.textContent='Puoi selezionare una stella.'});
 window.addEventListener('offline',()=>{buttons();if(!busy)status.textContent='Per registrare un clic serve Internet.'});
 buttons();
}
async function ranking(){
 const target=document.querySelector('[data-gradimento-classifica]');if(!target)return;
 const state=document.querySelector('[data-gradimento-stato]');
 const report=s=>{if(state)state.textContent=s};
 let rows;
 try{
  const res=await fetch(new URL('gradimento-articoli.json',root),{cache:'no-store'});
  if(!res.ok)throw Error('Catalogo');
  const data=await res.json();if(!Array.isArray(data))throw Error('Catalogo');
  rows=data.filter(x=>x&&valid(x.path)&&typeof x.title==='string').map(x=>({path:x.path,title:x.title,category:x.category}));
 }catch(_){report('Non riesco a caricare gli articoli. Controlla la connessione.');return}
 if(!rows.length){report('Nessun articolo disponibile.');return}
 const intro=document.querySelector('.ranking-intro');
 if(intro){
  intro.textContent=historical?'Serie precedente, consultata presso il vecchio fornitore. I dati non vengono sommati alla nuova serie.':'Nuova serie Cloudflare: totale delle stelle, poi media. Gli articoli senza voti non sono in classifica.';
  const link=document.createElement('a');
  link.href=historical?'gradimento.html':'gradimento.html?serie=storico';
  link.textContent=historical?'Apri la nuova classifica':'Consulta la classifica precedente';
  link.style.display='block';link.style.minHeight='48px';intro.append(document.createElement('br'),link);
 }
 const button=document.querySelector('[data-gradimento-avvia]');
 if(!button){report('Ricarica la pagina per usare la nuova classifica.');return}
 const completeList=document.createElement('ol'),partialList=document.createElement('ul');
 const groups=[completeList,partialList];
 for(const list of groups){
  const heading=document.createElement('h2');
  heading.textContent=list===completeList?'Classifica con dati completi':'Fuori classifica · dati incompleti';
  list.className='perme-ranking-list';
  list.hidden=heading.hidden=true;
  target.append(heading,list);
 }
 const fmt=n=>n.toLocaleString('it-IT');
 function score(row){
  if(row.error)return 'Conteggio non valido.';
  const sum=fmt(row.starTotal)+(row.starTotal===1?' stella':' stelle')+' · '+fmt(row.total)+' clic';
  if(row.complete)return sum+(row.mean===null?'':' · Media '+row.mean.toFixed(1).replace('.',',')+' / 5');
  const reason=[];
  if(row.missing)reason.push('contatori assenti: '+row.missing);
  if(row.errors)reason.push('errori di lettura: '+row.errors);
  return (row.known?'Subtotale su '+row.known+' di 5 contatori · '+sum:'Dati non disponibili')+
   ' ('+reason.join(', ')+').';
 }
 const sorted=[];
 function add(row){
  const list=row.complete?completeList:partialList;
  list.hidden=list.previousElementSibling.hidden=false;
  const li=document.createElement('li'),box=document.createElement('article');
  const a=document.createElement('a'),cat=document.createElement('p'),vote=document.createElement('p');
  a.href=new URL(row.path,root).href;a.textContent=row.title;
  cat.textContent=row.category;vote.className='perme-ranking-score';vote.textContent=score(row);
  box.append(a,cat,vote);li.append(box);
  if(!row.complete){list.append(li);return}
  const index=sorted.findIndex(r=>row.starTotal>r.starTotal||
   (row.starTotal===r.starTotal&&(row.mean??0)>(r.mean??0)));
  if(index<0){sorted.push(row);list.append(li)}
  else{sorted.splice(index,0,row);list.insertBefore(li,list.children[index])}
 }
 let done=0,running=false,paused=false,failed=false;
 const progress=()=>historical?done+' di '+rows.length+' articoli verificati. Dati completi per '+sorted.length+', incompleti per '+(done-sorted.length)+'.':done+' di '+rows.length+' articoli verificati. Articoli con voti: '+sorted.length+'.';
 report(rows.length+' articoli. Puoi leggere i primi risultati mentre il controllo prosegue.');
 button.hidden=false;
 button.addEventListener('click',async()=>{
  if(running){
   paused=true;button.disabled=true;report('Termino l’articolo in corso…');return;
  }
  if(done===rows.length){
   for(const list of groups){list.replaceChildren();list.hidden=list.previousElementSibling.hidden=true}
   sorted.length=0;done=0;newCache.clear();
  }
  running=true;paused=false;failed=false;button.textContent='Metti in pausa';
  report('Controllo in corso. '+progress());
  try{
   while(done<rows.length&&!paused){
    const entry=rows[done];
    if(!historical&&!newCache.has('stelle:'+entry.path+':1')){
      const keys=rows.slice(done,done+10).flatMap(r=>stars.map(n=>'stelle:'+r.path+':'+n));
      try{const counts=await d1Counts(keys);for(const k of keys)newCache.set(k,counts[k]);}
      catch(_){paused=failed=true;break;}
    }
    const row={...entry,...await detail(entry.path)};
    // Una lettura fallita per l'intero articolo non deve farlo saltare.
    // Riprendendo si rilegge lo stesso articolo, senza incrementare alcun contatore.
    if(row.errors===5||!navigator.onLine||Date.now()<blockedUntil){paused=failed=true;break;}
    if(historical||row.total>0)add(row);done++;
    if(done===1||done%5===0)report('Controllo in corso. '+progress());
   }
  }finally{
   running=false;button.disabled=false;
   const finished=done===rows.length;
   button.textContent=finished?'Aggiorna la classifica':'Riprendi il controllo';
   report((finished?'Controllo terminato. ':failed?'Letture fallite. Controllo sospeso. ':'In pausa. ')+progress()+(Date.now()<blockedUntil?' Il servizio limita le richieste: riprova dopo le '+new Date(blockedUntil).toLocaleTimeString('it-IT')+'.':''));

  }
 });
}
function whatsappLink(page,title){
 const guide=new URL(page,root);
 guide.search='';
 guide.hash='';
 guide.searchParams.set('utm_source','whatsapp');
 const share=new URL('https://wa.me/');
 share.searchParams.set('text',(title?.trim()||'Guida')+' · Per Me\n'+guide.href);
 const link=document.createElement('a');
 link.className='perme-whatsapp-share';
 link.href=share.href;
 link.target='_blank';
 link.rel='noopener noreferrer';
 link.textContent='Condividi questa guida su WhatsApp';
 return link;
}
window.PerMeGradimento=Object.freeze({mount,whatsappLink});

// Seguire il canale è distinto dalla condivisione della singola guida.
function whatsappChannel(article){
 if(!article||article.id==='reader-content'||article.querySelector('.perme-whatsapp-channel'))return;
 const box=document.createElement('section');box.className='perme-whatsapp-channel';box.setAttribute('aria-label','Segui le nuove guide sul canale WhatsApp');
 const title=document.createElement('h2');title.textContent='Le nuove guide, anche su WhatsApp';
 const intro=document.createElement('p');intro.textContent='Nel canale Per Me Guide trovi gli avvisi sulle nuove guide gratuite e i collegamenti per leggerle.';
 const link=document.createElement('a');link.className='perme-whatsapp-channel-button';link.href='https://whatsapp.com/channel/0029VbDxWTg4dTnMxrqamP3J';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Segui gratis Per Me Guide su WhatsApp';
 const help=document.createElement('p');help.className='perme-whatsapp-channel-help';help.textContent='Apri il canale e premi Segui. Per aprirlo serve una connessione Internet.';
 box.append(title,intro,link,help);article.append(box);
}

// Collegamento alla pagina Facebook ufficiale di Per Me, presente anche su smartphone.
function facebookContact(article){
 if(!article||article.querySelector('.perme-facebook-contact'))return;
 const styleId='perme-facebook-contact-style';
 if(!document.getElementById(styleId)){
  const style=document.createElement('style');style.id=styleId;
  style.textContent=`
   main .article .perme-facebook-contact{margin:30px 0 28px;padding:22px 20px;border:2px solid #8ba998;border-radius:12px;background:#f0f6f1;color:#1d3529;clear:both}
   main .article .perme-facebook-contact h2{margin:0 0 9px;padding:0;border:0;font-size:clamp(1.35rem,4vw,1.7rem);line-height:1.35;color:#183c2b}
   main .article .perme-facebook-contact p{margin:0 0 17px;font-size:1.06rem;line-height:1.6;color:#243e30;max-width:68ch}
   .pagina-interna .article .perme-facebook-contact a.perme-facebook-button,
   main .article .perme-facebook-contact a.perme-facebook-button{display:inline-flex;align-items:center;justify-content:center;min-height:58px;max-width:100%;padding:13px 20px;border:2px solid #214333;border-radius:9px;background:#214333;color:#fff;text-align:center;text-decoration:none;font-family:inherit;font-size:1.13rem;font-weight:800;line-height:1.35;overflow-wrap:anywhere}
   main .article .perme-facebook-contact a.perme-facebook-button:hover{background:#153125;color:#fff}
   main .article .perme-facebook-contact a.perme-facebook-button:focus-visible{outline:4px solid #a9652b;outline-offset:4px}
   @media(max-width:600px){main .article .perme-facebook-contact{padding:18px 14px}main .article .perme-facebook-contact a.perme-facebook-button{display:flex;width:100%;font-size:1.12rem}}
  `;
  document.head.append(style);
 }
 const box=document.createElement('section');box.className='perme-facebook-contact';box.setAttribute('aria-label','Commenti sulla pagina Facebook di Per Me');
 const title=document.createElement('h2');title.textContent='Vuoi fare una domanda su questa guida?';
 const intro=document.createElement('p');intro.textContent='Apri la pagina Facebook di Per Me e scrivi un commento sotto uno dei post. Indica il titolo della guida a cui ti riferisci. Non pubblicare documenti o dati personali e sanitari.';
 const link=document.createElement('a');link.className='perme-facebook-button';link.href='https://www.facebook.com/PerMeGuide';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Vai su Facebook e commenta →';
 box.append(title,intro,link);
 article.append(box);
}
function boot(){
 const target=document.querySelector('main article');
 if(target&&!document.querySelector('[data-gradimento-classifica]')){
  const p=decodeURIComponent(location.pathname.split('/').pop());
  if(valid(p)){
   const canonical=document.querySelector('link[rel="canonical"]')?.href||location.href;
   const title=target.querySelector('h1')?.textContent||document.title;
   whatsappChannel(target);
   target.append(whatsappLink(canonical,title));
   facebookContact(target);
   const slot=document.createElement('div');slot.id='valuta-articolo';target.append(slot);mount(slot,p);
  }
 }
 ranking();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
