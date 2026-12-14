'use strict';
// Nessuna rete: orologio, storage, eventi e risposte sono tutti simulati.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {randomUUID}=require('node:crypto');
const root=path.resolve(__dirname,'..');
const source=fs.readFileSync(path.join(root,'analytics.js'),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function page({webdriver=false,userAgent='Mozilla/5.0 Chrome/131',hidden=false,prerendering=false,online=true,owner=false,store=new Map(),sessionOnly=false,storageBlocked=false,query='',locks}={}){
 let elapsed=0,wallOffset=0,nextTimer=0;
 const timers=new Map(),events={},windowEvents={},hits=[],beacons=[];
 const listen=(target,name,fn)=>(target[name]??=[]).push(fn);
 const storage={getItem:key=>store.has(key)?store.get(key):null,setItem:(key,value)=>store.set(key,String(value))};
 if(owner)store.set('per-me-non-contare-questo-browser','1');
 const document={visibilityState:hidden?'hidden':'visible',prerendering,cookie:'',referrer:'',
  head:{appendChild:node=>beacons.push(node)},createElement:()=>({style:{},setAttribute(){}}),querySelector:()=>({prepend(){}}),
  addEventListener:(name,fn)=>listen(events,name,fn)};
 const navigator={onLine:online,webdriver,userAgent,locks};
 class ClockDate extends Date{static now(){return Date.UTC(2026,11,14,8)+elapsed+wallOffset;}}
 const env={document,navigator,location:new URL('https://cpcpcp106-coder.github.io/Per-Me/index.html'+query),
  window:{matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener:(name,fn)=>listen(windowEvents,name,fn)},
  Date:ClockDate,performance:{now:()=>elapsed},URL,Math,crypto:{randomUUID},AbortController,
  setTimeout:(fn,delay)=>{const id=++nextTimer;timers.set(id,{fn,at:elapsed+delay});return id;},clearTimeout:id=>timers.delete(id),
  history:{replaceState(){},state:null},
  fetch:async(url,options)=>{
   assert.equal(url,'https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/events');
   const event=JSON.parse(options.body);hits.push(event);
   return {ok:true,status:200,json:async()=>({accepted:true,id:event.id,series:'nuova-v1'})};
  }};
 if(!sessionOnly&&!storageBlocked)env.localStorage=storage;
 if(!storageBlocked)env.sessionStorage=storage;
 vm.runInNewContext(source,env);
 async function advance(ms){
  const until=elapsed+ms;
  for(;;){
   const next=[...timers].filter(([,timer])=>timer.at<=until).sort((a,b)=>a[1].at-b[1].at)[0];
   if(!next)break;
   elapsed=next[1].at;timers.delete(next[0]);next[1].fn();await flush();
  }
  elapsed=until;await flush();
 }
 function emit(name,isTrusted=true){for(const fn of events[name]||[])fn({isTrusted,button:0,target:null});}
 function win(name){for(const fn of windowEvents[name]||[])fn();}
 return {document,navigator,env,store,hits,beacons,advance,emit,win,shiftWall:ms=>wallOffset+=ms,
  active:()=>hits.filter(event=>event.type==='active-visit')};
}
test('Automazioni dichiarate escluse da visite, azioni e beacon',async()=>{
 for(const options of [{webdriver:true},{userAgent:'Mozilla/5.0 HeadlessChrome/131'},{userAgent:'Google-InspectionTool/1.0'},{userAgent:'facebookexternalhit/1.1'}]){
  const p=page(options);p.emit('keydown');await p.advance(20000);
  assert.equal(p.hits.length,0);assert.equal(p.beacons.length,0);
  assert.equal(p.env.window.PerMeAnalytics.trackInteraction('instagram-spesa'),false);
 }
});
test('Caricamento e gesti sintetici non bastano',async()=>{
 const p=page();await flush();await p.advance(20000);
 assert.equal(p.hits.length,1);assert.equal(p.active().length,0);
 for(const name of ['click','pointerdown','touchstart','keydown','wheel'])p.emit(name,false);
 await p.advance(10000);assert.equal(p.active().length,0);
});
test('Dieci secondi visibili più tastiera: un solo evento separato',async()=>{
 const p=page({query:'?utm_source=facebook'});await flush();p.emit('keydown');
 await p.advance(9999);assert.equal(p.active().length,0);
 await p.advance(1);assert.equal(p.active().length,1);assert.equal(p.active()[0].source,'facebook');
 p.emit('touchstart');await p.advance(10000);assert.equal(p.active().length,1);
 assert.equal(p.hits.filter(event=>event.type==='visit').length,1);
});
test('Tempo in background e gesti fuori vista esclusi',async()=>{
 const p=page();await flush();await p.advance(4000);p.emit('wheel');
 p.document.visibilityState='hidden';p.emit('visibilitychange');await p.advance(30000);
 p.emit('click');assert.equal(p.active().length,0);
 p.document.visibilityState='visible';p.emit('visibilitychange');await p.advance(5999);
 assert.equal(p.active().length,0);await p.advance(1);assert.equal(p.active().length,1);
});
test('Prerender non conta fino all’attivazione della pagina',async()=>{
 const p=page({hidden:true,prerendering:true});await flush();
 p.emit('click');await p.advance(20000);assert.equal(p.hits.length,0);
 p.document.prerendering=false;p.document.visibilityState='visible';p.emit('prerenderingchange');p.emit('keydown');
 await p.advance(10000);assert.equal(p.active().length,1);
});
test('Il tempo offline non diventa attività alla riconnessione',async()=>{
 const p=page();await flush();p.emit('touchstart');await p.advance(3000);
 p.navigator.onLine=false;p.win('offline');await p.advance(30000);assert.equal(p.active().length,0);
 p.navigator.onLine=true;p.win('online');await p.advance(6999);assert.equal(p.active().length,0);
 await p.advance(1);assert.equal(p.active().length,1);
});
test('La provenienza sopravvive al passaggio interno anche con solo sessionStorage',async()=>{
 for(const sessionOnly of [false,true]){
  const first=page({query:'?utm_source=instagram',sessionOnly});await flush();
  const next=page({store:first.store,sessionOnly});await flush();next.emit('keydown');await next.advance(10000);
  assert.equal(next.active().length,1);assert.equal(next.active()[0].source,'instagram');
  const third=page({store:first.store,sessionOnly});await flush();third.emit('keydown');await third.advance(10000);
  assert.equal(third.active().length,0);
 }
});
test('Esclusione dal pannello efficace anche in una guida già aperta',async()=>{
 const p=page();await flush();p.emit('pointerdown');await p.advance(4000);
 p.store.set('per-me-non-contare-questo-browser','1');await p.advance(10000);
 assert.equal(p.active().length,0);assert.equal(p.env.window.PerMeAnalytics.trackInteraction('instagram-spesa'),false);
});
test('Senza storage non si inventano nuove attività; il cambio dell’orologio non anticipa la soglia',async()=>{
 const p=page({storageBlocked:true});p.emit('keydown');await p.advance(20000);assert.equal(p.active().length,0);
 const q=page();await flush();q.emit('keydown');q.shiftWall(3600000);await q.advance(1000);
 assert.equal(q.active().length,0);await q.advance(9000);assert.equal(q.active().length,1);
});
test('Due schede simultanee: una sola attività per archivio',async()=>{
 let queue=Promise.resolve();const locks={request:(_,fn)=>queue=queue.then(fn)};
 const store=new Map(),a=page({store,locks}),b=page({store,locks});await queue;
 a.emit('click');b.emit('click');await Promise.all([a.advance(10000),b.advance(10000)]);await queue;
 assert.equal(a.active().length+b.active().length,1);
});

const panelSource=fs.readFileSync(path.join(root,'contatori-personali/attivita.js'),'utf8');
const activeMetrics=['visite-attive-v1',...['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'].map(key=>'attive-'+key+'-v1')];
function panel({offline=false,store=new Map(),mode='ok',count=0}={}){
 const nodes=new Map(),events={},requests=[];
 for(const id of ['active-status','active-total','owner-status','refresh',...['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'].map(key=>'active-'+key)])
  nodes.set(id,{textContent:'',addEventListener:(name,fn)=>(events[name]??=[]).push(fn)});
 const env={navigator:{onLine:!offline},AbortController,Date,JSON,Number,URL,
  document:{getElementById:id=>nodes.get(id),cookie:'',addEventListener(){},hidden:false},window:{addEventListener(){}},
  setTimeout:()=>0,clearTimeout(){},setInterval(){},
  localStorage:{getItem:key=>store.get(key)||null,setItem:(key,value)=>store.set(key,value)},
  fetch:async(url,options)=>{
   assert.equal(options.method,'GET');requests.push(url);
   assert.deepEqual(new URL(url).searchParams.getAll('metric'),activeMetrics);
   const counts=Object.fromEntries(activeMetrics.map(key=>[key,0]));counts['visite-attive-v1']=count;counts['attive-facebook-v1']=count;
   if(mode==='error')throw Error('offline');
   if(mode==='malformed')counts['visite-attive-v1']=count+1;
   return {ok:mode!=='unsupported',status:mode==='unsupported'?400:200,
    json:async()=>({series:'nuova-v1',activityVersion:mode==='old'?'precedente':'attivita-v1',counts})};
  }};
 vm.runInNewContext(panelSource,env);
 return {nodes,store,requests,env,setMode:value=>mode=value,setCount:value=>count=value,refresh:async()=>{for(const fn of events.click||[])await fn();}};
}
test('Pannello di sola lettura: zero solo se confermato e browser escluso automaticamente',async()=>{
 const p=panel();assert.equal(p.nodes.get('active-total').textContent,'N/D');await flush();
 assert.equal(p.nodes.get('active-total').textContent,'0');assert.equal(p.requests.length,1);
 assert.equal(p.store.get('per-me-non-contare-questo-browser'),'1');
 p.setCount(2);await p.refresh();assert.equal(p.nodes.get('active-total').textContent,'2');
 p.setCount(1);await p.refresh();assert.equal(p.nodes.get('active-total').textContent,'2');
 assert.match(p.nodes.get('active-status').textContent,/Impossibile aggiornare/);
});
test('API vecchia, dato incoerente o errore non diventano zero',async()=>{
 for(const mode of ['unsupported','old','malformed','error']){
  const p=panel({mode});await flush();assert.equal(p.nodes.get('active-total').textContent,'N/D');
  assert.match(p.nodes.get('active-status').textContent,/non disponibile/);
 }
});
test('Offline: data precedente esplicita, senza richieste o zeri inventati',async()=>{
 const p=panel({count:3});await flush();
 const q=panel({offline:true,store:p.store});await flush();assert.equal(q.requests.length,0);
 assert.equal(q.nodes.get('active-total').textContent,'3');assert.match(q.nodes.get('active-status').textContent,/Senza connessione/);
 const empty=panel({offline:true});await flush();assert.equal(empty.nodes.get('active-total').textContent,'N/D');
});
