(()=>{
 const by=id=>document.getElementById(id);
 const date=by('gdate'),search=by('gfind'),state=by('gstate'),list=by('glist');
 const endpoint='https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/counts?guide=day';
 const titles=new Map();
 let rows=null,seq=0,follow=true;
 const fmt=n=>Math.floor(n/60)+' min '+n%60+' s';
 function line(node,tag,value){
  const child=document.createElement(tag);child.textContent=value;node.append(child);
 }
 function show(){
  list.replaceChildren();if(!rows)return;
  const query=search.value.toLowerCase().trim();
  const items=Object.entries(rows).sort((a,b)=>b[1].opens-a[1].opens);
  for(const [key,r] of items){
   const title=titles.get(key)||key.replace(/\.html$/,'').replace(/[-/]/g,' ');
   if(!(title+' '+key).toLowerCase().includes(query))continue;
   const box=document.createElement('article');
   line(box,'h3',title);
   line(box,'p','Aperture registrate · '+r.opens);
   line(box,'p','Browser diversi stimati · '+(r.first||'N/D'));
   if(r.unknown)line(box,'p','Aperture senza stima · '+r.unknown);
   const usable=r.timed>0&&r.timed<=r.opens&&r.seconds<=1800*r.timed;
   line(box,'strong','Tempo medio visibile · '+(usable?fmt(Math.round(r.seconds/r.timed)):'N/D'));
   line(box,'p','Tempi ricevuti · '+r.timed+' su '+r.opens);
   list.append(box);
  }
  state.textContent=!items.length?'Nessuna registrazione disponibile per la giornata.':list.childElementCount?('Pagine con dati · '+list.childElementCount):'Nessuna pagina corrispondente con dati.';
 }
 async function load(){
  const current=++seq;rows=null;list.replaceChildren();
  state.textContent='Aggiornamento in corso…';
  try{
   if(!navigator.onLine)throw Error();
   const res=await fetch(endpoint+(follow?'':'&date='+encodeURIComponent(date.value)),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(10000)});
   if(current!==seq)return;
   if(!res.ok)throw Error();
   const data=await res.json();if(current!==seq)return;
   if(data.version!=='guide-v1'){state.textContent='Il servizio per singola guida non è ancora attivo.';return;}
   if(!data.rows||!Object.values(data.rows).every(r=>['first','opens','timed','seconds','unknown'].every(k=>Number.isSafeInteger(r[k])&&r[k]>=0)))throw Error();
   date.value=data.date;date.max=data.today;
   date.min=new Date(Date.parse(data.today)-27*86400000).toISOString().slice(0,10);
   rows=data.rows;show();
  }catch{if(current===seq)state.textContent='Dati non disponibili. Verifica la connessione o scegli Oggi.';}
 }
 date.onchange=()=>{follow=!date.value;load();};
 by('gtoday').onclick=()=>{follow=true;load();};
 by('refresh').addEventListener('click',load);
 search.oninput=show;
 window.addEventListener('online',load);
 window.addEventListener('offline',load);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)load();});
 fetch('../gradimento-articoli.json',{credentials:'omit'}).then(r=>r.json()).then(data=>{
  for(const row of data)titles.set(row.path,row.title);
  if(rows)show();
 }).catch(()=>{});
 load();
})();
