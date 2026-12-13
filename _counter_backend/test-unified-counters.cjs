'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),test=require('node:test');
const baseline=JSON.parse(fs.readFileSync('_counter_backend/history/cumulative-baseline-20261213.json','utf8')).baseline;
const ids=Object.keys(baseline);
const files=['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html'];
const flush=()=>new Promise(r=>setImmediate(r));
function mount(file,{offline=false,store=new Map(),mode='ok',delta=3}={}){
 const html=fs.readFileSync(file,'utf8');
 const nodes=new Map();
 for(const [,id] of html.matchAll(/id="([^"]+)"/g))nodes.set(id,{textContent:'',disabled:false,addEventListener(name,fn){this[name]=fn;}});
 const requests=[],events={},navigator={onLine:!offline};
 let count=delta;
 const env={document:{getElementById:id=>nodes.get(id),addEventListener(){},hidden:false},window:{addEventListener:(name,fn)=>events[name]=fn},
 location:{href:'https://cpcpcp106-coder.github.io/Per-Me/'+file},URL,Date,AbortController,navigator,
 localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)},
 setTimeout:()=>0,clearTimeout(){},setInterval(){},
 fetch:async(url,opts)=>{
  assert.equal(url,'https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/counts');
  assert.equal(opts.method,'GET');requests.push(url);
  if(mode==='error')throw Error('offline');
  const data=Object.fromEntries(ids.map(id=>[id,count]));
  if(mode==='malformed')delete data.visite;
  return {ok:true,status:200,json:async()=>({series:'nuova-v1',counts:data})};
 }};
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 assert.equal(scripts.length,1);vm.runInNewContext(scripts[0][1],env);
 return {nodes,store,requests,navigator,events,setMode:m=>mode=m,setCount:n=>count=n};
}
for(const file of files)test(file+' — totale unico, crescita, errore, offline, zero non inventato',async()=>{
 const p=mount(file);
 assert.equal(p.nodes.get('visite').textContent,baseline.visite.toLocaleString('it-IT'));
 await flush();
 assert.equal(p.requests.length,1);
 for(const id of ids)assert.equal(p.nodes.get(id).textContent,((baseline[id]??0)+3).toLocaleString('it-IT'));
 assert.equal(p.nodes.has('d1-section'),false);assert.equal(p.nodes.has('d1-refresh'),false);
 p.setCount(5);await p.nodes.get('refresh').click();
 assert.equal(p.nodes.get('visite').textContent,(baseline.visite+5).toLocaleString('it-IT'));
 p.setCount(0);await p.nodes.get('refresh').click();
 assert.equal(p.nodes.get('visite').textContent,(baseline.visite+5).toLocaleString('it-IT'));
 p.setMode('malformed');await p.nodes.get('refresh').click();
 assert.equal(p.nodes.get('visite').textContent,(baseline.visite+5).toLocaleString('it-IT'));
 p.setMode('error');await p.nodes.get('refresh').click();
 assert.equal(p.nodes.get('visite').textContent,(baseline.visite+5).toLocaleString('it-IT'));
 const q=mount(file,{offline:true,store:p.store});await flush();
 assert.equal(q.requests.length,0);assert.equal(q.nodes.get('visite').textContent,(baseline.visite+5).toLocaleString('it-IT'));
 const first=mount(file,{offline:true});await flush();
 assert.equal(first.nodes.get('visite').textContent,baseline.visite.toLocaleString('it-IT'));
 assert.equal(first.nodes.get('installazioni').textContent,baseline.installazioni===null?'N/D':baseline.installazioni.toLocaleString('it-IT'));
});
test('Una sola classifica e voto storico preservato',()=>{
 const s=fs.readFileSync('gradimento.js','utf8');
 const m=s.match(/const historicalVotes=(\{[^\n]*\});/);assert.ok(m);
 const votes=JSON.parse(m[1]);assert.equal(votes['stelle:debiti-guida-09-a-chi-rivolgersi.html:5'],1);
 assert.ok(s.includes('newCache.set(k,cumulative(k,counts[k]))'));
 assert.ok(!s.includes('countapi.mileshilliard.com'));
 assert.ok(!s.includes('serie=storico'));
});
