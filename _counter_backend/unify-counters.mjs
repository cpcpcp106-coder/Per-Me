const panelLogic="\n(()=>{\n'use strict';\nconst base='https://perme-contatori-produzione.cpcpcp106.workers.dev';\nconst $=id=>document.getElementById(id);\nconst ids=Object.keys(historyCounts);\nconst storageKey='perme-contatori-unificati-v1';\nconst button=$('refresh'),status=$('status');\nconst valid=n=>Number.isSafeInteger(n)&&n>=0;\nlet saved=null,busy=false,blockedUntil=0;\nfunction dateText(at){return new Date(at).toLocaleString('it-IT');}\nfunction render(data,at){\n for(const id of ids){\n  const previous=historyCounts[id],current=data?.[id];\n  const known=valid(previous),fresh=valid(current);\n  const sum=(known?previous:0)+(fresh?current:0);\n  const el=$(id),note=$('state-'+id);\n  if(!el)continue;\n  el.textContent=(known||fresh)&&valid(sum)?sum.toLocaleString('it-IT'):'N/D';\n  if(note)note.textContent=!fresh?(known?'Storico confermato; aggiornamento in attesa.':'Dato non disponibile.') : !known?'Storico non disponibile; conteggio dal nuovo sistema.':'';\n }\n}\nfunction good(data){return data&&typeof data==='object'&&Object.keys(data).length===ids.length&&ids.every(id=>Object.hasOwn(data,id)&&valid(data[id])&&valid(data[id]+(historyCounts[id]??0)));}\ntry{\n const cache=JSON.parse(localStorage.getItem(storageKey)||'null');\n if(good(cache?.data)&&Number.isFinite(Date.parse(cache.at)))saved=cache;\n}catch(_){}\nrender(saved?.data,saved?.at);\nstatus.textContent=saved?'Ultimo aggiornamento: '+dateText(saved.at):'Storico recuperato. Lettura dei nuovi eventi in corso…';\nasync function refresh(){\n if(busy)return;\n if(navigator.onLine===false){\n  status.textContent=saved?'Senza connessione. Ultimo aggiornamento: '+dateText(saved.at):'Senza connessione. Mostro solo lo storico disponibile.';\n  return;\n }\n if(Date.now()<blockedUntil){status.textContent='Aggiornamento temporaneamente limitato. '+(saved?'Ultimo aggiornamento: '+dateText(saved.at):'Mostro lo storico disponibile.');return;}\n busy=true;button.disabled=true;\n const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),10000);\n try{\n  const response=await fetch(base+'/v1/counts',{method:'GET',mode:'cors',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});\n  if(response.status===429){const raw=response.headers.get('Retry-After');const ms=raw&&/^\\d+$/.test(raw)?Number(raw)*1000:Date.parse(raw||'')-Date.now();blockedUntil=Date.now()+(Number.isFinite(ms)&&ms>0?ms:60000);}\n  if(!response.ok)throw Error('HTTP '+response.status);\n  const json=await response.json();if(json.series!=='nuova-v1'||!good(json.counts))throw Error('Risposta inattesa');\n  if(saved&&ids.some(id=>json.counts[id]<saved.data[id]))throw Error('Conteggio diminuito: verifica necessaria');\n  saved={data:json.counts,at:new Date().toISOString()};\n  render(saved.data,saved.at);\n  try{localStorage.setItem(storageKey,JSON.stringify(saved));}catch(_){}\n  status.textContent='Aggiornato il '+dateText(saved.at)+'.';\n }catch(_){\n  render(saved?.data,saved?.at);\n  status.textContent=saved?'Impossibile aggiornare. Ultimo aggiornamento: '+dateText(saved.at):'Impossibile aggiornare. Mostro solo lo storico disponibile.';\n }finally{clearTimeout(timer);button.disabled=false;busy=false;}\n}\nconst opt=new URL(location.href);\nif(opt.searchParams.get('perme_escludimi')==='1'){\n try{localStorage.setItem('per-me-non-contare-questo-browser','1');}catch(_){}\n try{document.cookie='perme_no_count=1; Max-Age=31536000; Path=/Per-Me/; SameSite=Lax; Secure';}catch(_){}\n opt.searchParams.delete('perme_escludimi');try{history.replaceState(history.state,'',opt.pathname+opt.search+opt.hash);}catch(_){}\n}\nbutton.addEventListener('click',refresh);\nwindow.addEventListener('online',refresh);\nwindow.addEventListener('offline',()=>{if(!busy)refresh();});\ndocument.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh();});\nsetInterval(()=>{if(!document.hidden)refresh();},60000);\nif($('install')){\n let installPrompt=null;\n window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event;$('install').hidden=false;});\n $('install').addEventListener('click',async()=>{if(!installPrompt)return;const prompt=installPrompt;installPrompt=null;try{await prompt.prompt();await prompt.userChoice;}catch(_){}$('install').hidden=true;});\n window.addEventListener('appinstalled',()=>{$('install').hidden=true;});\n if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});\n}\nrefresh();\n})();\n";

import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
const archive=JSON.parse(read('_counter_backend/history/snapshot-20261213.json'));
assert.equal(archive.expected,1054);assert.equal(archive.rows.length,1054);
const original=read('contatori-personali/index.html');
const fields=[...original.matchAll(/\['([^']+)','(perme-[^']+)','([^']+)'\]/g)].map(m=>({metric:m[3],key:m[2]}));
assert.equal(fields.length,24);
write('_counter_backend/history/legacy-metrics.json',JSON.stringify(fields,null,2)+'\n');
const history=new Map(archive.rows.map(r=>[r.metric,r]));
const refresh=JSON.parse(read(process.argv[2]));
assert.equal(refresh.expected,24);assert.equal(refresh.complete,true);assert.equal(refresh.rows.length,24);
for(const row of refresh.rows){
 const old=history.get(row.metric);
 assert.ok(old);
 if(row.status==='letto'){
  assert.ok(Number.isSafeInteger(row.value)&&row.value>=0);
  if(old.status==='letto'&&row.value<old.value){
   console.log('ATTENZIONE valore storico diminuito, mantengo archivio: '+row.metric);
   continue;
  }
  history.set(row.metric,{metric:row.metric,status:row.status,value:row.value,at:row.at});
 }
 // Un 404 successivo non cancella mai un valore storico confermato.
}
const baseline=Object.fromEntries(fields.map(({metric})=>[metric,history.get(metric).status==='letto'?history.get(metric).value:null]));
const ratings=Object.fromEntries([...history.values()].filter(r=>r.metric.startsWith('stelle:')&&r.status==='letto').map(r=>[r.metric,r.value]));
write('_counter_backend/history/cumulative-baseline-20261213.json',JSON.stringify({source:'Archivio storico e rilettura generale in sola lettura',checkedAt:refresh.finishedAt,baseline,ratings},null,2)+'\n');
console.log('STORICO UTILIZZATO '+JSON.stringify(baseline));
for(const file of ['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
 let html=read(file);
 assert.ok(html.includes('<section id="d1-section"'));
 html=html.slice(0,html.indexOf('<section id="d1-section"'));
 html=html.replace(/<p[^>]*>[^<]*<strong>Nuova serie dal 18 ottobre 2026:<\/strong>[\s\S]*?<\/p>/,'<p>I conteggi mostrati comprendono lo storico recuperato e gli eventi del nuovo sistema. Per le voci senza storico disponibile sono mostrati gli eventi registrati nel nuovo sistema.</p>');
 html=html.replace(/<p class="note"><strong>Nuovo periodo di rilevazione:<\/strong>[\s\S]*?<\/p>/,'<p class="note">I conteggi mostrati comprendono lo storico recuperato e gli eventi del nuovo sistema. Dove lo storico manca, si contano gli eventi disponibili dal nuovo sistema.</p>');
 html=html.replaceAll('Gli invii non vengono ripetuti automaticamente.','Un ritentativo automatico riutilizza lo stesso identificativo per evitare duplicati.');
 html=html.replace('Totale, provenienza e dettagli dei link richiedono registrazioni separate: i numeri possono differire se una richiesta fallisce.','I nuovi eventi registrano insieme apertura, provenienza e dettaglio. Le differenze storiche restano possibili.');
 html=html.replace('I totali possono differire anche perché ogni numero viene inviato separatamente.','I totali possono differire per i limiti delle rilevazioni storiche.');
 html=html.replace('Dati tecnici dal 18 ottobre 2026.','Conteggi cumulativi dal 18 ottobre 2026.');
 html=html.replace('I valori mostrati sono quelli restituiti dal fornitore;','I valori mostrati sono la somma dei conteggi storici disponibili e dei nuovi eventi;');
 html=html.replace('I valori qui mostrati sono quelli restituiti dal fornitore;','I valori qui mostrati comprendono lo storico disponibile e i nuovi eventi;');
 if(!file.startsWith('contatori-personali/')){
  html=html.replace(/(<output id="([^"]+)"[^>]*>[^<]*<\/output>)/g,'$1<small id="state-$2" style="display:block;font-size:1rem;line-height:1.45"></small>');
  // Stato vicino all'intestazione anche nel vecchio indirizzo.
  const m=html.match(/<p id="status"[^>]*>[^<]*<\/p>/);assert.ok(m);
  html=html.replace(m[0],'').replace('<h1>Per Me — Conteggi</h1>','<h1>Per Me — Conteggi</h1>'+m[0]);
 }
 assert.equal([...html.matchAll(/<output id="([^"]+)"/g)].length,24);
 assert.ok(!html.includes('d1-section'));
 // Baseline inclusa nella shell: disponibile anche senza rete e senza richieste al vecchio fornitore.
 html+='<script>\n(()=>{const historyCounts='+JSON.stringify(baseline)+';\n'+panelLogic+'\n})();\n</script>\n</body>\n</html>\n';
 write(file,html);
}
let rating=read('gradimento.js');
const start=rating.indexOf("const api='https://countapi.mileshilliard.com/api/v1/';");
const stop=rating.indexOf('function mount(host,p){',start);
assert.ok(start>0&&stop>start);
const ratingLogic=[
 'const historicalVotes='+JSON.stringify(ratings)+';',
 'const newCache=new Map();',
 'const stars=[1,2,3,4,5];',
 "const css=document.createElement('link');css.rel='stylesheet';css.href=new URL('gradimento.css?v=5-20261210-canale',root).href;document.head.append(css);",
 "const valid=p=>/^[a-z0-9-]+\\.html$/.test(p)&&p!=='gradimento.html';",
 "const action=n=>'perme-stelle-'+n;",
 'const blockedUntil=0;',
 "const cumulative=(k,n)=>{const total=n+(historicalVotes[k]??0);if(!Number.isSafeInteger(total)||total<0)throw Error('Conteggio non valido');return total;};",
 'async function counter(actionName,p,readOnly){',
 " if(!/^perme-stelle-[1-5]$/.test(actionName)||!valid(p))throw Error('Contatore non valido');",
 " const n=Number(actionName.slice(-1)),metric='stelle:'+p+':'+n;",
 " if(!readOnly)await d1Send({id:d1Id(),type:'rating',article:p,stars:n});",
 ' try{return cumulative(metric,(await d1Counts([metric]))[metric]);}catch(e){if(readOnly)throw e;return null;}',
 '}',
 'async function detail(p){',
 " const keys=stars.map(n=>'stelle:'+p+':'+n);",
 ' const c=keys.map(k=>newCache.get(k));',
 ' if(c.some(n=>!Number.isSafeInteger(n)))return {errors:5,complete:false,known:0,missing:0,total:0,starTotal:0,mean:null};',
 ' const total=c.reduce((a,b)=>a+b,0),starTotal=c.reduce((a,b,i)=>a+b*(i+1),0);',
 ' if(!Number.isSafeInteger(total)||!Number.isSafeInteger(starTotal))return {error:true,errors:5,complete:false};',
 ' return {total,starTotal,missing:0,errors:0,complete:true,known:5,mean:total?starTotal/total:null};',
 '}',''
].join('\n');
rating=rating.slice(0,start)+ratingLogic+rating.slice(stop);
const i=rating.indexOf(" if(intro){"),j=rating.indexOf(" const button=document.querySelector('[data-gradimento-avvia]');",i);
assert.ok(i>=0&&j>i);
rating=rating.slice(0,i)+" if(intro)intro.textContent='Classifica unica dei voti documentati: comprende lo storico recuperato e i nuovi voti. Gli articoli senza voti documentati non compaiono.';\n"+rating.slice(j);
rating=rating.replace(/const progress=\(\)=>historical\?[\s\S]*?:done\+' di '\+rows.length\+' articoli verificati. Articoli con voti: '\+sorted.length\+'\.';/,"const progress=()=>done+' di '+rows.length+' articoli verificati. Articoli con voti: '+sorted.length+'.';");
rating=rating.replace("if(!historical&&!newCache.has(","if(!newCache.has(").replace("newCache.set(k,counts[k])","newCache.set(k,cumulative(k,counts[k]))").replace("if(historical||row.total>0)","if(row.total>0)");
assert.ok(!/\bhistorical\b/.test(rating));
rating=rating.replace('Servizio esterno (v2): countapi.mileshilliard.com. Può ricevere dati tecnici HTTP.','Contatori cumulativi: storico archiviato + Cloudflare D1. Il fornitore può ricevere dati tecnici HTTP.');
write('gradimento.js',rating);
let ranking=read('gradimento.html');
ranking=ranking.replace('Per la serie nuova, uno zero confermato indica che non risultano voti in quella categoria; un errore di lettura non equivale a zero. Nella serie precedente, un contatore assente resta non disponibile e il subtotale comprende soltanto i dati disponibili. La media si calcola solo con cinque conteggi disponibili e almeno un clic. Le due serie non sono sommate.','La classifica comprende tutti i voti documentati: quelli recuperati dallo storico e quelli del nuovo sistema. Una serie storica assente non viene inventata. La media è calcolata sui voti documentati; un errore di lettura non equivale a zero.');
write('gradimento.html',ranking);
let privacy=read('metodo.html').replace('La serie precedente resta consultabile presso <code>countapi.mileshilliard.com</code>, separata dalla nuova.','I pannelli mostrano un unico conteggio: lo storico disponibile, conservato in archivio, più gli eventi del nuovo servizio. Le voci con storico non disponibile non sono ricostruite.');
write('metodo.html',privacy);
let sw=read('contatori-personali/sw.js').replace(/const CACHE='[^']+'/,"const CACHE='perme-contatori-shell-v10-20261213-unificati'");
write('contatori-personali/sw.js',sw);
sw=read('app/sw.js').replace(/const CACHE='[^']+'/,"const CACHE='perme-reader-v53-20261213-unificati'").replaceAll('gradimento.js?v=d1-20261213-v1','gradimento.js?v=d1-20261213-v2');
write('app/sw.js',sw);
function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 if(e.name.startsWith('.')||e.name.startsWith('_')||['node_modules','monitoraggio','scripts'].includes(e.name))continue;
 const full=path.join(dir,e.name);
 if(e.isDirectory())walk(full);else if(e.name.endsWith('.html')){
  const old=read(full),s=old.replace(/gradimento\.js\?v=[^"'\s<>]+/g,'gradimento.js?v=d1-20261213-v2');
  if(s!==old)write(full,s);
 }
}}
walk('.');
const gen='scripts/genera-ricette-mediterranee.cjs';
write(gen,read(gen).replace(/analytics\.js\?v=[^"'\s<>]+/g,'analytics.js?v=d1-20261213-v1').replace(/gradimento\.js\?v=[^"'\s<>]+/g,'gradimento.js?v=d1-20261213-v2'));
const snapshot='_counter_backend/snapshot.mjs';
let snap=read(snapshot);
const a=snap.indexOf("const panel=read("),z=snap.indexOf("assert.equal(fields.length,24);",a);
assert.ok(a>=0&&z>a);
snap=snap.slice(0,a)+"const fields=JSON.parse(read('_counter_backend/history/legacy-metrics.json'));\n"+snap.slice(z);
write(snapshot,snap);
console.log('PASS generazione pannelli unificati, classifica, cache e ricette');
