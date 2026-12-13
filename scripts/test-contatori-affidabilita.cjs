'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const files=['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html'];
const src=file=>fs.readFileSync(path.join(root,file),'utf8');
const keys=s=>[...new Set(s.match(/perme-(?:visite|installazioni|primi-avvii|origine|canale-whatsapp|instagram-(?:profilo|storia|canale)|azione)-[a-z0-9-]+/g)||[])].sort();
test('Le 24 chiavi dei due pannelli coincidono con quelle del tracciamento',()=>{
 const analytics=keys(src('analytics.js'));
 for(const file of files){
  assert.equal(keys(src(file)).length,24);
  assert.deepEqual(keys(src(file)),analytics);
 }
});
function createPanel(file){
 const html=src(file), nodes=new Map(),storage=new Map(), requests=[];
 const button=id=>{
  if(!nodes.has(id))nodes.set(id,{textContent:'',disabled:false,previousElementSibling:{textContent:id},
    classList:{toggle(){},add(){}},setAttribute(){},addEventListener(name,fn){this[name]=fn;}});
  return nodes.get(id);
 };
 let mode='ok', sequence=0;
 const navigator={onLine:true};
 const env={URL,Date,Math,Promise,AbortController,navigator,console,
  location:{href:'https://cpcpcp106-coder.github.io/Per-Me/'+file},
  history:{state:null,replaceState(){}},
  localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
  document:{getElementById:button,addEventListener(){},cookie:''},
  window:{addEventListener(){}},
  setTimeout:(fn,delay)=>{if(delay<2000)queueMicrotask(fn);return 1;},clearTimeout(){},
  fetch:async url=>{
   assert.match(url,/\/api\/v1\/get\//);
   requests.push(url);const n=sequence++;
   const key=decodeURIComponent(new URL(url).pathname.split('/').pop());
   const status=mode==='rate'?429:(n===0&&mode==='missing')?404:(n===0&&mode==='unknown')?404:200;
   return {ok:status===200,status,headers:{get:()=>status===429?'60':null},json:async()=>
    status===429?{error:'limit'}:status===404?{error:mode==='missing'?'Key not found':'Other problem'}:{key,value:n%2?'37':37}};
  }
 };
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
 const legacy=scripts.find(x=>x[1].includes('https://countapi.mileshilliard.com/api/v1/get/'));
 assert.ok(legacy,'Script storico presente');vm.runInNewContext(legacy[1],env);
 async function settle(){
  for(let i=0;i<1000&&button('refresh').disabled;i++)await new Promise(resolve=>setImmediate(resolve));
  assert.equal(button('refresh').disabled,false,'Pannello non sbloccato');
 }
 async function refresh(next){mode=next;sequence=0;requests.length=0;button('refresh').click();await settle();}
 return {button,requests,navigator,settle,refresh};
}
for(const file of files){
 test(file+' — 24 letture, 404 autentico, 404 incerto, offline e HTTP 429',async()=>{
  const p=createPanel(file);
  await p.settle();assert.equal(p.requests.length,24);
  assert.equal(p.button('visite').textContent,'37');
  await p.refresh('missing');
  assert.match(p.button('visite').textContent,/^(N\/D|—)/);
  await p.refresh('ok');assert.equal(p.button('visite').textContent,'37');
  await p.refresh('unknown');
  assert.match(p.button('visite').textContent,/37/);
  p.navigator.onLine=false;await p.refresh('ok');assert.equal(p.requests.length,0);
  assert.match(p.button('visite').textContent,/37/);
  p.navigator.onLine=true;await p.refresh('rate');
  assert.ok(p.requests.length<=3,'Non devono partire altri gruppi dopo HTTP 429');
  assert.match(p.button('visite').textContent,/37/);
  assert.match(p.button('status').textContent,/riprovare dopo le/i);
  await p.refresh('ok');assert.equal(p.requests.length,0,'Retry-After deve impedire nuovi invii');
 });
}
test('Catalogo gradimento: cinque chiavi distinte per ciascuna guida, senza duplicati',()=>{
 const rows=JSON.parse(src('gradimento-articoli.json'));
 const articlePaths=rows.map(r=>r.path);
 assert.equal(new Set(articlePaths).size,articlePaths.length);
 const valid=articlePaths.filter(p=>/^[a-z0-9-]+\.html$/.test(p)&&p!=='gradimento.html');
 assert.equal(valid.length,articlePaths.length);
 const ratingKeys=valid.flatMap(p=>[1,2,3,4,5].map(n=>'perme-20261015-perme-stelle-'+n+'-'+p.replace(/\.html$/,'')));
 assert.equal(new Set(ratingKeys).size,5*rows.length);
 console.log(rows.length+' guide, '+ratingKeys.length+' serie di gradimento potenziali.');
});
