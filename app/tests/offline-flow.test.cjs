'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const app=path.resolve(__dirname,'..');
const catalogue=fs.readFileSync(path.join(app,'catalogo-guide.js'),'utf8');
const main=fs.readFileSync(path.join(app,'main.js'),'utf8');
const sw=fs.readFileSync(path.join(app,'sw.js'),'utf8');
const ROOT='https://cpcpcp106-coder.github.io/Per-Me/';

function makeReader(online=false,seed=null,overrides={}){
 const store=new Map();
 if(seed)store.set('perme-app-offline-20261014',JSON.stringify(seed));
 const nodes=new Map();
 const element=id=>{
  if(!nodes.has(id))nodes.set(id,{
   hidden:false,disabled:false,textContent:'',innerHTML:'',children:[],
   replaceChildren(){this.children=[]},
   appendChild(x){this.children.push(x)},
   prepend(...x){this.children.unshift(...x)},
   setAttribute(name,value){this[name]=value},
   addEventListener(){},
   append(...x){this.children.push(...x)}
  });
  return nodes.get(id);
 };
 const ctx=vm.createContext({
  URL,AbortController,setTimeout,clearTimeout,DOMParser:class {parseFromString(){return {}}},location:{href:ROOT+'app/',pathname:'/Per-Me/app/',hash:''},
  navigator:{onLine:online},localStorage:{
   getItem:key=>store.get(key)||null,
   setItem:(key,value)=>store.set(key,value)
  },
  document:{
   getElementById:element,
   addEventListener(){},
   createElement:()=>({className:'',textContent:'',type:'',dataset:{},append(){},addEventListener(){}})
  },
  history:{replaceState(){}},window:{scrollTo(){}},console,...overrides
 });
 vm.runInContext(catalogue,ctx);
 vm.runInContext(main+'\nthis.__api={model,restore,persist,openGuide,sync,compareGuides,downloadPage};',ctx);
 return {ctx,store,nodes,element,api:ctx.__api};
}

test('Una copia precedentemente salvata si apre senza rete',()=>{
 const old={path:'debiti-guida-04-rateizzazione.html',category:'Debiti e cartelle',title:'Rateizzazione',summary:'Come rateizzare',content:'<p>Testo salvato prima della disconnessione.</p>'};
 const env=makeReader(false,{guides:[old],favorites:[],updated:'2026-10-15T08:00:00.000Z'});
 env.api.restore();
 env.api.openGuide(old.path,false);
 assert.equal(env.element('reader-title').textContent,'Rateizzazione');
 assert.match(env.element('reader-content').innerHTML,/Testo salvato/);
 assert.equal(env.element('reader-warning').hidden,false);
 assert.match(env.element('reader-warning').textContent,/offline/i);
});

test('Un archivio parzialmente invalido non blocca le guide sane né conserva preferiti inesistenti',()=>{
 const valid={path:'debiti-guida-04-rateizzazione.html',category:'Debiti e cartelle',title:'Rateizzazione',content:'<p>Copia valida conservata.</p>'};
 const env=makeReader(false,{guides:[null,{},valid,{...valid,title:17},valid],favorites:[null,valid.path,valid.path,'rimossa.html'],updated:'data-corrossa'});
 env.api.restore();
 assert.equal(env.api.model.guides.length,1);
 assert.equal(env.api.model.guides[0].title,'Rateizzazione');
 assert.equal(env.api.model.favorites.length,1);
 assert.equal(env.api.model.favorites[0],valid.path);
 assert.equal(env.api.model.updated,null);
 assert.doesNotThrow(()=>env.api.openGuide(valid.path,false));
});

test('Un download che non riceve risposta viene interrotto per consentire di riprovare',async()=>{
 let signal;
 const env=makeReader(true,null,{
  setTimeout:(callback,delay)=>setTimeout(callback,Math.min(delay,5)),
  fetch:async(_url,options)=>{
   signal=options.signal;
   return new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('rete senza risposta')),{once:true}));
  }
 });
 await assert.rejects(env.api.downloadPage('debiti-cartelle.html'),/rete senza risposta/);
 assert.equal(signal.aborted,true);
});

test('Il timeout interrompe anche un corpo HTML fermo dopo le intestazioni HTTP',async()=>{
 let signal;
 const env=makeReader(true,null,{
  setTimeout:(callback,delay)=>setTimeout(callback,Math.min(delay,5)),
  fetch:async(_url,options)=>{
   signal=options.signal;
   return {ok:true,text:()=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>reject(new Error('corpo HTML incompleto')),{once:true}))};
  }
 });
 await assert.rejects(env.api.downloadPage('debiti-cartelle.html'),/corpo HTML incompleto/);
 assert.equal(signal.aborted,true);
});

test('Un calcolatore salvato indica come aprire i comandi completi online',()=>{
 const calculator={path:'calcolatore-pensione-italia-estero.html',category:'Pensionati all’estero',title:'Quanto resta',content:'<p>Spiegazione del calcolo salvata.</p>',interactive:true};
 const env=makeReader(false,{guides:[calculator],favorites:[]});
 env.api.restore();env.api.openGuide(calculator.path,false);
 const notice=env.element('reader-content').children[0];
 assert.match(notice.textContent,/versione da leggere/);
 assert.match(notice.textContent,/pagina completa online/);
});

test('L esito della sincronizzazione resta salvato dopo la riapertura',()=>{
 const a=makeReader(true);
 a.api.model.guides=[{path:'a.html',category:'Rubrica',title:'A',content:'Testo'}];
 a.api.model.updated='2026-10-15T08:30:00Z';
 a.api.model.lastSync={added:1,modified:0,unchanged:0,removed:0,failed:0,checkedAt:a.api.model.updated};
 assert.equal(a.api.persist(),true);
 const seed=JSON.parse(a.store.get('perme-app-offline-20261014'));
 const b=makeReader(false,seed);b.api.restore();
 assert.equal(b.api.model.guides.length,1);
 assert.equal(b.api.model.lastSync.added,1);
});

test('Errore di rete su una rubrica: preserva la guida precedente come copia da verificare',async()=>{
 const old={path:'debiti-guida-04-rateizzazione.html',category:'Debiti e cartelle',title:'Vecchia copia',summary:'',content:'<p>Non cancellare</p>'};
 const env=makeReader(true,{guides:[old],favorites:[],updated:'2026-10-14T12:00:00Z'});
 env.api.restore();
 vm.runInContext(`
  downloadPage=async path=>{
   if(path==='debiti-cartelle.html')throw Error('rete interrotta');
   return {doc:{querySelectorAll(){return []}}};
  };
  fetchGuide=async (p,category)=>({path:p,category,title:category,summary:'',content:'<p>Nuovo contenuto</p>'});
 `,env.ctx);
 await env.api.sync();
 const saved=env.api.model.guides.find(g=>g.path===old.path);
 assert.ok(saved,'copia esistente non cancellata');
 assert.equal(saved.stale,true);
 assert.match(saved.content,/Non cancellare/);
 assert.ok(env.api.model.lastSync.failed>0);
 assert.match(env.element('sync-summary-note').textContent,/parziale/i);
});

test('Service worker: navigazione offline usa la pagina in cache',async()=>{
 const handlers={};
 const cacheHit={ok:true,source:'pagina in cache'};
 const shell=[];
 const environment={
  URL,Request:class extends Request{
   constructor(input,options){super(new URL(input,ROOT+'app/sw.js'),options)}
  },self:{
   location:new URL(ROOT+'app/sw.js'),
   addEventListener:(event,handler)=>{handlers[event]=handler},
   skipWaiting:async()=>{},
   clients:{claim:async()=>{}}
  },
  caches:{
   open:async()=>({addAll:async urls=>{shell.push(...urls)},put:async()=>{}}),
   keys:async()=>[],
   delete:async()=>true,
   match:async request=>request==='./index.html'?cacheHit:null
  },
  fetch:async()=>{throw Error('offline')},
  Response:{error:()=>({ok:false})}
 };
 vm.runInNewContext(sw,environment);
 assert.equal(typeof handlers.install,'function');
 let installed;handlers.install({waitUntil:p=>{installed=p}});
 await installed;
 const cachedURLs=shell.map(request=>request.url);
 assert.ok(cachedURLs.includes(ROOT+'app/index.html'));
 const catalogueScript=fs.readFileSync(path.join(app,'index.html'),'utf8').match(/src="(catalogo-guide\.js\?v=\d+)"/)?.[1];
 assert.ok(catalogueScript && cachedURLs.includes(ROOT+'app/'+catalogueScript));
 assert.ok(cachedURLs.some(url=>url.includes('main.js')));
 assert.ok(cachedURLs.some(url=>url.startsWith(ROOT+'gradimento.js?')));
 assert.ok(cachedURLs.some(url=>url.startsWith(ROOT+'gradimento.css?')));
 assert.ok(shell.every(request=>request.cache==='reload'),'La nuova cache non riutilizza risorse HTTP precedenti');
 let fallback;handlers.fetch({
  request:{method:'GET',mode:'navigate',url:ROOT+'app/'},
  respondWith:p=>{fallback=p}
 });
 const result=await fallback;
 assert.equal(result.source,'pagina in cache');
});
