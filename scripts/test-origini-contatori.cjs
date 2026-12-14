'use strict';
// Esegue il tracciamento con rete simulata: nessun contatore reale viene incrementato.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const source=fs.readFileSync(path.join(__dirname,'..','analytics.js'),'utf8');
const root='https://cpcpcp106-coder.github.io/Per-Me/';

function simulate({query='',referrer='',owner=false,cookie='',online=true,standalone=false,last=0,origin=root,storage=null,sessionOnly=false,locks,app=false,storageDisabled=false,silentStorage=false,fetchThrows=false}={}){
 const events={},hits=[],appended=[],store=storage||new Map();
 if(owner)store.set('per-me-non-contare-questo-browser','1');
 if(last)store.set('per-me-ultima-visita-30min-v1',String(last));
 const location=new URL(origin+query);
 const navigator={onLine:online,locks};
 const storeApi={getItem:k=>store.get(k)||null,setItem:(k,v)=>{if(!silentStorage)store.set(k,v)}};
 const env={URL,Date,Math,location,navigator,console,AbortController,setTimeout:()=>0,clearTimeout(){},crypto:{randomUUID},
  localStorage:sessionOnly||storageDisabled?undefined:storeApi,
  sessionStorage:storageDisabled?undefined:storeApi,
  history:{state:null,replaceState(){}},
  document:{referrer,cookie,head:{appendChild:x=>appended.push(x)},
   createElement:()=>({style:{},setAttribute(){}}),querySelector:()=>app?{href:root+"app/manifest.webmanifest"}:{prepend(){}}},
  window:{matchMedia:()=>({matches:standalone}),addEventListener:(name,fn)=>{const previous=events[name];events[name]=(...args)=>{previous?.(...args);fn(...args);};}},
  fetch:(url,opts)=>{if(fetchThrows)throw Error('fetch non disponibile');assert.equal(url,'https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/events');assert.equal(opts.method,'POST');const e=JSON.parse(opts.body);hits.push(e);return Promise.resolve({ok:true,status:200,json:()=>Promise.resolve({accepted:true,id:e.id,series:'nuova-v1'})});}
 };
 vm.runInNewContext(source,env);
 return {hits,events,navigator,appended,store,env};
}

for(const [name,options,expected] of [
 ['link Pinterest senza referrer',{query:'?utm_source=pinterest&utm_medium=organic_social'},'pinterest'],
 ['campagna Pinterest normalizzata e prioritaria su fbclid',{query:'?utm_source=%20Pinterest%20&fbclid=prova'},'pinterest'],
 ['campagna Pinterest prevale sul referrer Facebook',{query:'?utm_source=pinterest',referrer:'https://www.facebook.com/'},'pinterest'],
 ['referrer Pinterest italiano',{referrer:'https://it.pinterest.com/pin/123/'},'pinterest'],
 ['referrer Pinterest principale',{referrer:'https://pinterest.com/'},'pinterest'],
 ['dominio italiano Pinterest',{referrer:'https://www.pinterest.it/'},'pinterest'],
 ['link breve Pinterest',{referrer:'https://pin.it/esempio'},'pinterest'],
 ['dominio ingannevole non attribuito a Pinterest',{referrer:'https://pinterest.com.example.org/'},'altri'],
 ['nome simile non attribuito a Pinterest',{referrer:'https://notpinterest.com/'},'altri'],
 ['parametro non riconosciuto conservato tra altri',{query:'?utm_source=esempio',referrer:'https://it.pinterest.com/'},'altri'],
 ['Instagram conserva la propria attribuzione',{query:'?utm_source=ig'},'instagram'],
 ['Facebook conserva la propria attribuzione',{query:'?fbclid=esempio'},'facebook'],
 ['Google conserva la propria attribuzione',{query:'?utm_source=google'},'google'],
 ['referrer WhatsApp conserva la propria attribuzione',{referrer:'https://web.whatsapp.com/'},'whatsapp'],
 ['campagna Google esplicita prevale su fbclid',{query:'?utm_source=google&fbclid=1'},'google'],
 ['campagna esterna esplicita prevale su gclid',{query:'?utm_source=lettera&gclid=1'},'altri'],
 ['gclid senza campagna identifica Google',{query:'?gclid=1'},'google'],
 ['accesso diretto resta sconosciuto',{},'sconosciuta']
])test(name,()=>{
 const result=simulate(options);
 assert.equal(result.hits.length,1);
 assert.equal(result.hits[0].type,'visit');assert.equal(result.hits[0].source,expected);
});

test('Il canale WhatsApp mantiene totale e dettaglio, senza attribuzione Pinterest',()=>{
 const result=simulate({query:'?utm_source=whatsapp&utm_medium=channel',referrer:'https://it.pinterest.com/'});
 assert.equal(result.hits.length,1);assert.equal(result.hits[0].source,'whatsapp');assert.equal(result.hits[0].medium,'channel');
});

for(const [medium,detail] of [['profile','profilo'],['story','storia'],['%20PROFILE%20','profilo'],['channel','canale']])
test('Instagram '+medium+': una visita, un totale e il solo dettaglio corretto',()=>{
 const result=simulate({query:'?utm_source=instagram&utm_medium='+medium+'&utm_campaign=instagram_perme_20261211'});
 assert.equal(result.hits.length,1);assert.equal(result.hits[0].type,'visit');assert.equal(result.hits[0].source,'instagram');assert.equal(result.hits[0].medium,({profilo:'profile',storia:'story',canale:'channel'})[detail]);
});

test('Il passaggio dalla pagina Instagram a una guida non aggiunge una seconda visita',()=>{
 const first=simulate({origin:root+'instagram.html',query:'?utm_source=instagram&utm_medium=profile&utm_campaign=instagram_perme_20261211'});
 const next=simulate({origin:root+'strumenti/costo-spesa-settimanale.html',query:'?utm_source=instagram&utm_medium=profile&utm_campaign=instagram_perme_20261211',storage:first.store});
 assert.equal(first.hits.length,1);
 assert.equal(next.hits.length,0);
});

for(const query of ['?utm_source=instagram&utm_medium=bio','?utm_source=facebook&utm_medium=story','?utm_source=whatsapp&utm_medium=profile'])
test('Nessun dettaglio Instagram assegnato a un medium o una provenienza diversi: '+query,()=>{
 const result=simulate({query});
 assert.equal(result.hits.length,1);assert.equal(result.hits[0].medium,undefined);
});

for(const [name,options] of [
 ['Curatore escluso tramite memoria',{owner:true}],
 ['Curatore escluso tramite cookie',{cookie:'perme_no_count=1'}],
 ['Richiesta di esclusione immediata',{query:'?perme_escludimi=1&utm_source=pinterest'}],
 ['Nessun conteggio senza rete',{online:false}],
 ['App installata esclusa dalle visite al sito',{standalone:true}],
 ['Nessun doppione nei trenta minuti',{last:Date.now()-60000}],
 ['Anteprima locale esclusa',{origin:'http://localhost/Per-Me/'}]
])test(name,()=>assert.equal(simulate(options).hits.length,0));

test('Ritorno online: una sola visita Pinterest e una sola provenienza',()=>{
 const result=simulate({query:'?utm_source=pinterest',online:false});
 assert.equal(result.hits.length,0);
 result.navigator.onLine=true;
 result.events.online();result.events.online();
 assert.equal(result.hits.length,1);assert.equal(result.hits[0].source,'pinterest');
});

const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'..','_counter_backend/history/cumulative-baseline-20261213.json'),'utf8')).baseline;

test('Entrambi i pannelli espongono una sola voce per metrica, senza scritture',()=>{
 for(const file of ['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  assert.deepEqual(JSON.parse(html.match(/const historyCounts=(\{[^\n]*\});/)[1]),baseline);
  for(const id of Object.keys(baseline))assert.equal([...html.matchAll(/<output id="([^"]+)"/g)].filter(m=>m[1]===id).length,1,id);
  assert.match(html,/\/v1\/counts/);assert.doesNotMatch(html,/\/v1\/events|api\/v1\/hit\//);
 }
});
test('Solo memoria di sessione: nuova apertura dopo 30 minuti, poi nessun doppione',()=>{
 const options={sessionOnly:true,query:'?utm_source=instagram&utm_medium=story'};
 const first=simulate({...options,last:Date.now()-31*60000});
 assert.equal(first.hits.length,1);
 assert.equal(simulate({...options,storage:first.store}).hits.length,0);
});

test('Due schede simultanee condividono la prenotazione della visita',async()=>{
 const storage=new Map(),names=[];
 let queue=Promise.resolve();
 const locks={request(name,fn){names.push(name);return queue=queue.then(fn);}};
 const a=simulate({storage,locks}),b=simulate({storage,locks});
 await queue;
 assert.equal(names.length,2);
 assert.equal(names[0],names[1]);
 assert.equal(a.hits.length+b.hits.length,1);
});

for(const [name,request] of [
 ['eccezione immediata',()=>{throw Error('lock negato');}],
 ['rifiuto asincrono',()=>Promise.reject(Error('lock negato'))],
 ['rifiuto dopo esecuzione',(_,fn)=>{fn();return Promise.reject(Error('già eseguito'));}]
])test('Web Locks, '+name+': un solo invio per visita, installazione e primo avvio',async()=>{
 const options={locks:{request},app:true,origin:root+'app/'};
 const page=simulate(options);
 page.events.appinstalled();
 const standalone=simulate({...options,standalone:true});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(page.hits.filter(e=>e.type==='install').length,1);
 assert.equal(page.hits.length,2);
 assert.equal(standalone.hits.length,1);
 assert.equal(standalone.hits[0].type,'first-launch');
});


test('Orologio riportato indietro: nessun secondo conteggio',()=>{
 const result=simulate({last:Date.now()+3600000});
 assert.equal(result.hits.length,0);
});
test('Storage totalmente bloccato o silenziosamente non scrivibile: nessuna visita non deduplicabile',()=>{
 for(const options of [{storageDisabled:true},{silentStorage:true}])assert.equal(simulate(options).hits.length,0);
});
test('Doppia inclusione dello script: un solo beacon e due sole richieste',()=>{
 const result=simulate();vm.runInNewContext(source,result.env);
 assert.equal(result.appended.length,1);assert.equal(result.hits.length,1);
});
test('Eccezione sincrona di fetch: lo script resta operativo senza reinvio',()=>{
 const result=simulate({fetchThrows:true});assert.equal(result.hits.length,0);
 assert.equal(typeof result.env.window.PerMeAnalytics.trackInteraction,'function');
 result.events.online();assert.equal(result.hits.length,0);
});

test('Scelte consentite, esclusione dei nomi arbitrari, retry idempotente',()=>{
 const p=simulate();assert.equal(p.env.window.PerMeAnalytics.trackInteraction('instagram-spesa'),true);
 assert.equal(p.env.window.PerMeAnalytics.trackInteraction('instagram-spesa'),false);
 assert.equal(p.env.window.PerMeAnalytics.trackInteraction('__proto__'),false);
 assert.equal(p.hits.length,2);assert.equal(p.hits[1].type,'interaction');assert.equal(p.hits[1].action,'instagram-spesa');
});
