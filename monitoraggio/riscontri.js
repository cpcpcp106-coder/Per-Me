(() => {
 'use strict';
 const root=new URL('../',location.href),el=id=>document.getElementById(id);
 const stepPage='un-passo-alla-volta.html';
 let guides=new Map(),sequence=0,reading=false;
 function updateButton(){
  el('leggi').disabled=reading||!navigator.onLine||!guides.has(el('guida').value);
 }
 function invalidate(){
  sequence++;
  el('esito').hidden=true;
  el('stato').textContent=!navigator.onLine?'Serve Internet per leggere i conteggi aggiornati.':
   !el('guida').value?'Nessuna guida corrispondente.':
   el('guida').value===stepPage?'Leggi le tre categorie di problemi e i due riscontri sul percorso.':'Premi «Leggi i riscontri» per la guida scelta.';
  updateButton();
 }
 function options(){
  const query=el('filtro').value.trim().toLocaleLowerCase('it');
  const previous=el('guida').value;
  el('guida').replaceChildren();
  for(const [path,guide]of guides){
   if(query&&!((guide.titolo+' '+path).toLocaleLowerCase('it').includes(query)))continue;
   const option=document.createElement('option');option.value=path;option.textContent=guide.titolo;el('guida').append(option);
  }
  if([...el('guida').options].some(option=>option.value===previous))el('guida').value=previous;
  invalidate();
 }
 const queue=[];
 let active=0;
 async function load(path){
  if(active>=4)await new Promise(resolve=>queue.push(resolve));
  else active++;
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);
  try{
   const response=await fetch(new URL(path,root),{cache:'no-store',signal:controller.signal});
   if(!response.ok)throw Error('Pagina non disponibile');
   return await response.text();
   }finally{
   clearTimeout(timer);
   if(queue.length)queue.shift()();else active--;
  }
 }
 let loading=false;
 async function init(){
  if(loading)return;
  loading=true;
  const pages=new Map();
  let partial=false;
  try{
   const rows=JSON.parse(await load('gradimento-articoli.json'));
   for(const row of rows){
    if(/^[a-z0-9-]+\.html$/.test(row.path)&&typeof row.title==='string')pages.set(row.path,{titolo:row.title});
   }
  }catch(_){partial=true;}
  // Conserva anche le rubriche e le guide che non partecipano alla classifica.
  try{
   const result=await window.PerMeCatalogo.carica(root,async path=>({
    src:new URL(path,root),doc:new DOMParser().parseFromString(await load(path),'text/html')
   }));
   for(const [path,guide] of result.pagine)if(!pages.has(path))pages.set(path,guide);
   if(result.errori.length)partial=true;
  }catch(_){partial=true;}
  loading=false;
  if(!pages.size){el('stato').textContent='Elenco non disponibile. Riprova quando sei online.';return;}
  if(!pages.has(stepPage))pages.set(stepPage,{titolo:'Un passo alla volta'});
  guides=new Map([...pages].sort((a,b)=>a[1].titolo.localeCompare(b[1].titolo,'it')));
  options();
  if(partial)el('stato').textContent='Elenco parziale. Alcune fonti non sono raggiungibili.';
 }
 el('filtro').addEventListener('input',options);
 el('guida').addEventListener('change',invalidate);
 el('leggi').addEventListener('click',async()=>{
  const path=el('guida').value;
  if(reading||!navigator.onLine||!guides.has(path))return;
  const current=++sequence;
  reading=true;updateButton();el('esito').hidden=true;el('stato').textContent='Lettura dei conteggi…';
  try{
   const result=await window.PerMeLettura.readReports(path);
   if(current!==sequence||path!==el('guida').value)return;
   el('conteggi').replaceChildren();
   const labels={...window.PerMeLettura.reportTypes};
   if(path===stepPage)Object.assign(labels,window.PerMeLettura.stepTypes);
   let missing=0;
   el('esito').querySelector('thead th').textContent=path===stepPage?'Tipo di riscontro':'Tipo di problema segnalato';
   for(const [type,name]of Object.entries(labels)){
    const tr=document.createElement('tr'),th=document.createElement('th'),td=document.createElement('td');
    const n=result[type];
    th.scope='row';th.textContent=name;
    if(Number.isSafeInteger(n)&&n>=0)td.textContent=n.toLocaleString('it-IT');
    else{td.textContent='N/D';missing++;}
    tr.append(th,td);el('conteggi').append(tr);
   }
   el('titolo').textContent=guides.get(path).titolo;el('apri').href=new URL(path,root).href;el('esito').hidden=false;
   el('stato').textContent=missing?'N/D indica un dato non disponibile. Non equivale a zero.':'Conteggi letti adesso. Nessuna segnalazione aggiunta.';
  }catch(_){if(current===sequence)el('stato').textContent='Conteggi non disponibili: non sono stati sostituiti con zero.';}
  finally{reading=false;updateButton();}
 });
 window.addEventListener('online',()=>{if(guides.size)options();else init();});
 window.addEventListener('offline',invalidate);
 init();
})();
