const S={
  "track": "  function track(action, key) {\n    if (!navigator.onLine) return false;\n    let payload;\n    if(action==='installazione')payload={type:'install'};\n    else if(action==='primo-avvio-autonomo')payload={type:'first-launch'};\n    else if(action.startsWith('azione-')&&Object.hasOwn(INTERACTION_KEYS,action.slice(7)))\n      payload={type:'interaction',action:action.slice(7)};\n    else return false;\n    try{d1Send({...payload,id:d1Id()}).catch(()=>{});return true;}catch(_){return false;}\n  }\n\n",
  "visit": "    const source=sourceForVisit();\n    const medium=(new URL(location.href).searchParams.get('utm_medium')||'').trim().toLowerCase();\n    const event={type:'visit',source};\n    if((source==='whatsapp'&&medium==='channel')||(source==='instagram'&&['profile','story','channel'].includes(medium)))event.medium=medium;\n    try{\n      event.id=d1Id();attemptedThisPage=true;\n      d1Send(event).catch(()=>{});\n    }catch(_){}\n  }\n\n",
  "ratingCounter": " if(!historical){\n  const n=Number(actionName.slice(-1)),metric='stelle:'+p+':'+n;\n  if(readOnly){\n   if(newCache.has(metric))return newCache.get(metric);\n   return (await d1Counts([metric]))[metric];\n  }\n  await d1Send({id:d1Id(),type:'rating',article:p,stars:n});\n  try{return (await d1Counts([metric]))[metric];}catch(_){return null;}\n }\n if(!readOnly)throw Error('La serie precedente è di sola lettura');\n const counterKey='perme-20261015-'+actionName+'-'+key(p);",
  "ratingDetail": "async function detail(p){\n if(!historical){\n  const keys=stars.map(n=>'stelle:'+p+':'+n);\n  const c=keys.map(k=>newCache.get(k));\n  if(c.some(n=>!Number.isSafeInteger(n)))return {errors:5,complete:false,known:0,missing:0,total:0,starTotal:0,mean:null};\n  const total=c.reduce((a,b)=>a+b,0),starTotal=c.reduce((a,b,i)=>a+b*(i+1),0);\n  if(!Number.isSafeInteger(total)||!Number.isSafeInteger(starTotal))return {error:true,errors:5,complete:false};\n  return {total,starTotal,missing:0,errors:0,complete:true,known:5,mean:total?starTotal/total:null};\n }",
  "rankingBatch": "    const entry=rows[done];\n    if(!historical&&!newCache.has('stelle:'+entry.path+':1')){\n      const keys=rows.slice(done,done+10).flatMap(r=>stars.map(n=>'stelle:'+r.path+':'+n));\n      try{const counts=await d1Counts(keys);for(const k of keys)newCache.set(k,counts[k]);}\n      catch(_){paused=failed=true;break;}\n    }\n    const row={...entry,...await detail(entry.path)};",
  "rankingIntro": " const intro=document.querySelector('.ranking-intro');\n if(intro){\n  intro.textContent=historical?'Serie precedente, consultata presso il vecchio fornitore. I dati non vengono sommati alla nuova serie.':'Nuova serie Cloudflare: totale delle stelle, poi media. Gli articoli senza voti non sono in classifica.';\n  const link=document.createElement('a');\n  link.href=historical?'gradimento.html':'gradimento.html?serie=storico';\n  link.textContent=historical?'Apri la nuova classifica':'Consulta la classifica precedente';\n  link.style.display='block';link.style.minHeight='48px';intro.append(document.createElement('br'),link);\n }\n const button=document.querySelector('[data-gradimento-avvia]');",
  "panelHtml": "\n<section id=\"d1-section\" aria-labelledby=\"d1-title\" style=\"border:2px solid #234534;padding:16px;margin:20px 0;border-radius:12px;background:white;color:#173027\">\n<h2 id=\"d1-title\">Nuova serie Cloudflare</h2>\n<p>Conteggi della nuova serie, separati da quelli del precedente fornitore. Non sommare le due serie: vecchie copie del sito possono ancora inviare dati al sistema precedente.</p>\n<p id=\"d1-status\" role=\"status\" aria-live=\"polite\">Caricamento…</p>\n<dl id=\"d1-values\" style=\"font-size:1.15rem;line-height:1.6\"></dl>\n<button type=\"button\" id=\"d1-refresh\" style=\"min-height:56px\">Aggiorna nuova serie</button>\n</section>\n<h2 id=\"old-series-label\">Serie precedente — storico</h2>\n<script>\n(()=>{\n'use strict';\n",
  "panelLogic": "\nconst first=document.getElementById('visite');\nconst parent=first?.closest('section')||first?.parentElement;\nif(parent){\n const container=parent.parentElement;\n for(const id of ['d1-section','old-series-label']){\n  const node=document.getElementById(id);\n  if(node&&container)container.insertBefore(node,parent);\n }\n}\nconst list=document.getElementById('d1-values'),status=document.getElementById('d1-status'),button=document.getElementById('d1-refresh');\nconst outputs=new Map();\nfor(const k of metrics){\n const old=document.getElementById(k),label=document.createElement('dt'),value=document.createElement('dd');\n label.textContent=old?.previousElementSibling?.textContent||k;\n value.textContent='N/D';value.style.cssText='margin:0 0 10px;font-weight:800;font-size:1.35em';\n value.dataset.metric=k;list.append(label,value);outputs.set(k,value);\n}\nconst storageKey='perme-d1-last-confirmed-v1';\nfunction show(data){for(const k of metrics)outputs.get(k).textContent=data[k].toLocaleString('it-IT');}\nfunction valid(data){return data&&metrics.every(k=>Object.hasOwn(data,k)&&Number.isSafeInteger(data[k])&&data[k]>=0);}\nlet cached;\ntry{cached=JSON.parse(localStorage.getItem(storageKey)||'null');if(!valid(cached?.data)||!Number.isFinite(Date.parse(cached.at)))cached=null;}catch(_){}\nif(cached){show(cached.data);status.textContent='Ultima lettura confermata: '+new Date(cached.at).toLocaleString('it-IT');}\nlet working=false;\nasync function refresh(){\n if(working)return;working=true;button.disabled=true;\n try{\n  if(navigator.onLine===false)throw Error('Offline');\n  const data=await d1Counts(metrics),at=new Date().toISOString();\n  show(data);cached={data,at};\n  try{localStorage.setItem(storageKey,JSON.stringify(cached));}catch(_){}\n  status.textContent='Dati aggiornati: '+new Date(at).toLocaleString('it-IT');\n }catch(_){\n  status.textContent=cached?'Aggiornamento non riuscito. Ultima lettura confermata: '+new Date(cached.at).toLocaleString('it-IT'):'Dati non disponibili. Riprova quando sei online.';\n }finally{working=false;button.disabled=false;}\n}\nbutton.addEventListener('click',refresh);window.addEventListener('online',refresh);refresh();\n})();\n</script>\n"
};

// Produce un candidato in directory separata. Non modifica il checkout.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const output=process.argv[2],mode=process.argv[3]||'staging';
if(!output||!['staging','production'].includes(mode))throw Error('Uso: node prepare-cutover.mjs directory-nuova staging|production');
const out=path.resolve(output);
if(out===root||out.startsWith(root+path.sep)||fs.existsSync(out))throw Error('Usare directory esterna nuova');
const base='https://perme-contatori-'+(mode==='staging'?'staging':'produzione')+'.cpcpcp106.workers.dev';
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
const put=(p,s)=>{const target=path.join(out,p);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,s);};
const patch=(s,a,b)=>{if(!s.includes(a)||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Sorgente inattesa: '+a.slice(0,100));return s.replace(a,b);};
const replaceBlock=(s,start,end,replacement)=>{const i=s.indexOf(start),j=s.indexOf(end,i+start.length);if(i<0||j<0)throw Error('Blocco mancante '+start);return s.slice(0,i)+replacement+s.slice(j);};
const transport=read('_counter_backend/transport.browser.js').replace('__PERME_D1_URL__',base);
let analytics=read('analytics.js');
analytics=patch(analytics,"  const COUNTER_BASE = 'https://countapi.mileshilliard.com/api/v1/hit/';",transport);
analytics=replaceBlock(analytics,'  function track(action, key) {','  function claimInteraction',S.track);
analytics=replaceBlock(analytics,"    attemptedThisPage = track('visita', VISITS_KEY);","  visit();",S.visit);
put('analytics.js',analytics);
let rating=read('gradimento.js');
rating=patch(rating,"const api='https://countapi.mileshilliard.com/api/v1/';",transport+"\nconst api='https://countapi.mileshilliard.com/api/v1/';\nconst historical=location.pathname.endsWith('/gradimento.html')&&new URL(location.href).searchParams.get('serie')==='storico';\nconst newCache=new Map();");
rating=patch(rating," const counterKey='perme-20261015-'+actionName+'-'+key(p);",S.ratingCounter);
rating=patch(rating,"async function detail(p){",S.ratingDetail);
rating=patch(rating,"summary.textContent='Conteggio confermato: '+count.toLocaleString('it-IT')+' clic da '+n+(n===1?' stella.':' stelle.');","summary.textContent=count===null?'Voto confermato. Il totale aggiornato non è disponibile al momento.':'Conteggio confermato: '+count.toLocaleString('it-IT')+' clic da '+n+(n===1?' stella.':' stelle.');");
rating=patch(rating," sorted.length=0;done=0;"," sorted.length=0;done=0;newCache.clear();");
rating=patch(rating,"    const entry=rows[done];\n    const row={...entry,...await detail(entry.path)};",S.rankingBatch);
rating=patch(rating," const button=document.querySelector('[data-gradimento-avvia]');",S.rankingIntro);
rating=patch(rating,"    add(row);done++;","    if(historical||row.total>0)add(row);done++;");
rating=patch(rating,"const progress=()=>done+' di '+rows.length+' articoli verificati. Dati completi per '+sorted.length+\n  ', incompleti per '+(done-sorted.length)+'.';","const progress=()=>historical?done+' di '+rows.length+' articoli verificati. Dati completi per '+sorted.length+', incompleti per '+(done-sorted.length)+'.':done+' di '+rows.length+' articoli verificati. Articoli con voti: '+sorted.length+'.';");
put('gradimento.js',rating);
for(const p of ['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
 let html=read(p);
 const fields=[...html.matchAll(/<output id="([^"]+)"/g)].map(m=>m[1]);
 if(fields.length!==24)throw Error('Pannello inatteso: '+p+' '+fields.length);
 html=patch(html,'<script>',S.panelHtml+transport+'\nconst metrics='+JSON.stringify(fields)+';\n'+S.panelLogic+'<script>');
 put(p,html);
}
let metodo=read('metodo.html');
metodo=patch(metodo,'Il contatore esterno <code>countapi.mileshilliard.com</code> registra conteggi di aperture, installazioni, provenienze per categoria e voti a stelle.','Il servizio dei contatori Per Me, ospitato su Cloudflare Workers e D1 con database in giurisdizione UE, registra conteggi di aperture, installazioni, provenienze per categoria e voti a stelle. La serie precedente resta consultabile presso <code>countapi.mileshilliard.com</code>, separata dalla nuova. Per evitare duplicati il nuovo servizio conserva una ricevuta con identificativo casuale del singolo evento, categoria e orario per almeno 72 ore; non è un identificativo persistente del lettore. Cloudflare può usare temporaneamente l’indirizzo IP per limitare richieste eccessive.');
metodo=patch(metodo,'Sono inviati soltanto nomi di categoria prestabiliti: queste nuove azioni non trasmettono testo libero, alimenti, quantità, prezzi o risultati del modulo.','Sono inviati un identificativo temporaneo del singolo evento e categorie prestabilite; per il gradimento, anche il codice della guida e il numero di stelle. Le azioni del calcolatore non trasmettono testo libero, alimenti, quantità, prezzi o risultati del modulo.');
put('metodo.html',metodo);
let rankingPage=read('gradimento.html');
rankingPage=patch(rankingPage,'Se manca un contatore, il subtotale comprende soltanto i dati disponibili. Un contatore assente non equivale a zero. La media si calcola solo con cinque conteggi disponibili e almeno un clic.','Per la serie nuova, uno zero confermato indica che non risultano voti in quella categoria; un errore di lettura non equivale a zero. Nella serie precedente, un contatore assente resta non disponibile e il subtotale comprende soltanto i dati disponibili. La media si calcola solo con cinque conteggi disponibili e almeno un clic. Le due serie non sono sommate.');
put('gradimento.html',rankingPage);
const version='d1-20261213-v1';
function walk(dir){for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 if(entry.name.startsWith('.')||entry.name.startsWith('_')||['node_modules','monitoraggio','scripts'].includes(entry.name))continue;
 const full=path.join(dir,entry.name);
 if(entry.isDirectory())walk(full);else if(entry.name.endsWith('.html')){
  const rel=path.relative(root,full);
  const source=fs.existsSync(path.join(out,rel))?fs.readFileSync(path.join(out,rel),'utf8'):read(rel);
  const changed=source.replace(/((?:analytics|gradimento)\.js)\?v=[^"'\s<>]+/g,'$1?v='+version);
  if(changed!==source)put(rel,changed);
 }
}}
walk(root);
for(const p of ['app/sw.js','contatori-personali/sw.js']){
 let sw=read(p);
 sw=sw.replace(/const CACHE='[^']+'/,"const CACHE='"+(p==='app/sw.js'?'perme-reader-':'perme-contatori-shell-')+version+"'");
 if(p==='app/sw.js')sw=sw.replace(/\b(analytics|gradimento)\.js\?v=[^'"]+/g,'$1.js?v='+version);
 if(p==='app/sw.js')sw=patch(sw,"const assets=[...SHELL,MENU,...MENU_ASSETS,...GUIDE_ASSETS].map(asset=>new Request(asset,{cache:'reload'}));","const assets=[...new Set([...SHELL,MENU,...MENU_ASSETS,...GUIDE_ASSETS])].map(asset=>new Request(asset,{cache:'reload'}));");
 put(p,sw);
}
put('RELEASE-NOT-DEPLOYED.txt','Candidato '+mode+'. Non pubblicare prima dei controlli e dell’attivazione coordinata. Nessun dato storico incluso o sommato.\n');
console.log('Candidato generato: '+out+' ('+mode+')');
