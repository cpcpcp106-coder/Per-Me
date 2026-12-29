import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {randomUUID} from 'node:crypto';
import worker from './worker.mjs';
import catalog from '../gradimento-articoli.json' with {type:'json'};
const origin='https://cpcpcp106-coder.github.io';
const id=(time=Date.now())=>time+':'+randomUUID();
function setup(){
 const sqlite=new DatabaseSync(':memory:');
 sqlite.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
 function prepare(sql,args=[]){
  return {sql,args,bind(...a){return prepare(sql,a);},
   async all(){return {results:sqlite.prepare(sql).all(...args)};},
   async run(){return sqlite.prepare(sql).run(...args);}};
 }
 const DB={prepare,async batch(statements){
  sqlite.exec('BEGIN');
  try{
   const result=statements.map(({sql,args})=>sql.startsWith('SELECT')?{results:sqlite.prepare(sql).all(...args)}:sqlite.prepare(sql).run(...args));
   sqlite.exec('COMMIT');return result;
  }catch(e){sqlite.exec('ROLLBACK');throw e;}
 }};
 const limit={limit:async()=>({success:true})};
 const env={DB,WRITE_LIMIT:limit,GLOBAL_LIMIT:limit,READ_LIMIT:limit};
 function call(path='/v1/events',body,options={}){
  const method=options.method??(body===undefined?'GET':'POST');
  const headers={'Origin':origin,'CF-Connecting-IP':'192.0.2.1','Content-Type':'application/json',...options.headers};
  return worker.fetch(new Request('https://staging.example'+path,{method,headers,
   ...(body!==undefined?{body:typeof body==='string'?body:JSON.stringify(body)}:{})}),env);
 }
 const send=x=>call('/v1/events',x);
 const counts=async()=> (await (await call('/v1/counts')).json()).counts;
 return {sqlite,env,call,send,counts};
}
test('Tutte le 24 serie accettano eventi e rispettano totali e sottoinsiemi',async()=>{
 const t=setup();
 for(const source of ['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'])
  assert.equal((await t.send({id:id(),type:'visit',source})).status,200);
 for(const medium of ['profile','story','channel'])
  assert.equal((await t.send({id:id(),type:'visit',source:'instagram',medium})).status,200);
 assert.equal((await t.send({id:id(),type:'visit',source:'whatsapp',medium:'channel'})).status,200);
 for(const type of ['install','first-launch'])assert.equal((await t.send({id:id(),type})).status,200);
 for(const action of ['instagram-spesa','instagram-risparmio','instagram-agenti-ai','instagram-agenda','instagram-lettere','instagram-menu','instagram-offline','instagram-aiutami','spesa-calcolo-valido','spesa-calcolo-esempio'])
  assert.equal((await t.send({id:id(),type:'interaction',action})).status,200);
 const c=await t.counts();
 assert.equal(Object.keys(c).length,24);
 assert.ok(Object.values(c).every(x=>x>0));
 assert.equal(c.visite,11);
 assert.equal(['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'].reduce((n,k)=>n+c[k],0),c.visite);
 assert.equal(c.instagram,4);
 assert.equal(c.whatsapp,2);
});
test('Ripetizioni anche concorrenti: una sola ricevuta e un solo incremento per serie',async()=>{
 const t=setup(),event={id:id(),type:'visit',source:'instagram',medium:'profile'};
 const r=await Promise.all(Array.from({length:20},()=>t.send(event)));
 assert.ok(r.every(x=>x.status===200));
 const c=await t.counts();
 assert.equal(c.visite,1);assert.equal(c.instagram,1);assert.equal(c['instagram-profilo'],1);
 assert.equal((await t.send({...event,source:'facebook',medium:undefined})).status,409);
 assert.equal((await t.counts()).facebook,0);
});
test('Cinque voti su articolo noto; articolo inventato o stelle fuori intervallo respinti',async()=>{
 const t=setup(),article=catalog[0].path;
 for(let stars=1;stars<=5;stars++)assert.equal((await t.send({id:id(),type:'rating',article,stars})).status,200);
 for(let stars=1;stars<=5;stars++){
  const metric='stelle:'+article+':'+stars;
  const r=await t.call('/v1/counts?metric='+encodeURIComponent(metric));
  assert.equal((await r.json()).counts[metric],1);
 }
 for(const [a,s] of [['inventato-qa.html',5],[article,0],[article,6],[article,1.5]])
  assert.equal((await t.send({id:id(),type:'rating',article:a,stars:s})).status,400);
});
test('Nessuna API pubblica di reset, scrittura arbitraria o incremento con GET',async()=>{
 const t=setup();
 for(const p of ['/set/visite','/hit/visite','/v1/reset','/v1/admin'])assert.equal((await t.call(p)).status,404);
 assert.equal((await t.call('/v1/events')).status,405);
 assert.equal((await t.call('/v1/counts',{value:999})).status,405);
 assert.equal((await t.send({id:id(),type:'install',value:9000})).status,400);
 assert.equal((await t.send({id:id(),type:'interaction',action:'__proto__'})).status,400);
 assert.equal((await t.send({id:id(),type:'visit',source:'facebook',medium:'profile'})).status,400);
 assert.equal((await t.call('/v1/counts?metric='+encodeURIComponent("' OR 1=1"))).status,400);
 assert.equal((await t.counts()).visite,0);
});
test('CORS, origine mancante, corpo troppo grande, contenuto non JSON, ID scaduto',async()=>{
 const t=setup();
 assert.equal((await t.call('/v1/events',{id:id(),type:'install'},{headers:{Origin:'https://evil.example'}})).status,403);
 assert.equal((await t.call('/v1/events',{id:id(),type:'install'},{headers:{'Content-Type':'text/plain'}})).status,400);
 assert.equal((await t.call('/v1/events','x'.repeat(1025))).status,400);
 assert.equal((await t.call('/v1/events','{')).status,400);
 assert.equal((await t.send({id:id(Date.now()-86400001),type:'install'})).status,400);
 assert.equal((await t.send({id:id(Date.now()+3000010),type:'install'})).status,400);
 const pre=await t.call('/v1/events',undefined,{method:'OPTIONS'});
 assert.equal(pre.status,200);assert.equal(pre.headers.get('Access-Control-Allow-Origin'),origin);
});
test('Limite scritture, limite globale, limite letture; database non configurato',async()=>{
 const t=setup(),e={id:id(),type:'install'};
 for(const name of ['WRITE_LIMIT','GLOBAL_LIMIT']){
  const old=t.env[name];t.env[name]={limit:async()=>({success:false})};
  const r=await t.send(e);assert.equal(r.status,429);assert.equal(r.headers.get('Retry-After'),'60');t.env[name]=old;
 }
 assert.equal((await t.counts()).installazioni,0);
 t.env.READ_LIMIT={limit:async()=>({success:false})};assert.equal((await t.call('/v1/counts')).status,429);
 delete t.env.DB;assert.equal((await t.send(e)).status,503);
});
test('Transazione: un overflow annulla anche totale e ricevuta',async()=>{
 const t=setup();
 t.sqlite.prepare('INSERT INTO counters(metric,value) VALUES(?,?)').run('facebook',Number.MAX_SAFE_INTEGER);
 const event={id:id(),type:'visit',source:'facebook'};
 assert.equal((await t.send(event)).status,503);
 assert.equal((await t.counts()).visite,0);
 assert.equal(t.sqlite.prepare('SELECT COUNT(*) AS n FROM receipts').get().n,0);
});
test('Eliminazione delle ricevute scadute senza azzerare le serie',async()=>{
 const t=setup(),event={id:id(),type:'install'};
 assert.equal((await t.send(event)).status,200);
 t.sqlite.prepare('UPDATE receipts SET received_at=?').run(Date.now()-4*86400000);
 await worker.scheduled(null,t.env);
 assert.equal(t.sqlite.prepare('SELECT COUNT(*) AS n FROM receipts').get().n,0);
 assert.equal((await t.counts()).installazioni,1);
});
test('Attività separata: nessun incremento dei vecchi contatori, API precedente compatibile',async()=>{
 const t=setup(),event={id:id(),type:'active-visit',source:'facebook'};
 const replies=await Promise.all(Array.from({length:10},()=>t.send(event)));
 assert.ok(replies.every(response=>response.status===200));
 const legacy=await t.counts();assert.equal(Object.keys(legacy).length,24);assert.equal(legacy.visite,0);assert.equal(legacy.facebook,0);
 const response=await t.call('/v1/counts?metric=visite-attive-v1&metric=attive-facebook-v1');
 const data=await response.json();assert.equal(data.activityVersion,'attivita-v1');
 assert.equal(data.counts['visite-attive-v1'],1);assert.equal(data.counts['attive-facebook-v1'],1);
 assert.equal((await t.send({...event,id:id(),medium:'profile'})).status,400);
 assert.equal((await t.send({...event,id:id(),source:'arbitraria'})).status,400);
});
test('Automazioni riconoscibili rifiutate anche sul server senza creare ricevute',async()=>{
 const t=setup();
 for(const agent of ['HeadlessChrome/131','Googlebot/2.1','facebookexternalhit/1.1','Google-InspectionTool/1.0'])
  for(const type of ['visit','active-visit']){
   const response=await t.call('/v1/events',{id:id(),type,source:'facebook'},{headers:{'User-Agent':agent}});
   assert.equal(response.status,200);assert.equal((await response.json()).accepted,false);
  }
 assert.equal(t.sqlite.prepare('SELECT COUNT(*) AS n FROM receipts').get().n,0);
 assert.equal((await t.counts()).visite,0);
 const human=await t.call('/v1/events',{id:id(),type:'active-visit',source:'facebook'},{headers:{'User-Agent':'Mozilla/5.0 Chrome/131'}});
 assert.equal((await human.json()).accepted,true);
});
test('Guide, provenienza, attività e voti restano separati. Ripetizioni e tempi parziali',async()=>{
 const {send,call,counts,sqlite,env}=setup();
 const probe=await (await call('/v1/counts?guide=probe')).json();
 assert.equal(probe.guideVersion,'guide-v1');
 const page=probe.pages[0],start=Date.now()-120000;
 assert.ok(probe.pages.includes('turesta-fvg.html'));
 const open={id:id(),page,start,type:'guide-open',first:true};
 const before=await counts();
 for(const event of [open,open,{...open,id:id(),first:false},{...open,id:id(),first:null},
     {id:id(),page,start,type:'guide-time',initial:true,seconds:15},
     {id:id(),page,start,type:'guide-time',initial:false,seconds:47},
     {id:id(),page,start,type:'guide-time',initial:true,seconds:0}])
  assert.equal((await send(event)).status,200);
 const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome'}).format(start);
 const report=await (await call('/v1/counts?guide=day&date='+date)).json();
 assert.deepEqual(report.rows[page],{opens:3,first:1,unknown:1,timed:2,seconds:62});
 assert.deepEqual(await counts(),before);
 assert.equal((await call('/v1/counts?guide=day',{},{method:'POST'})).status,405);
 for(const change of [{page:'abc?test=1'},{first:1},{start:0},{other:0},{type:'guide-time',seconds:1801}])
  assert.equal((await send({...open,...change,id:id()})).status,400);
 assert.equal((await call('/v1/counts?guide=day&date=2026-02-31')).status,400);
 sqlite.exec("INSERT INTO counters VALUES('g1:2000-01-01:old:opens',3)");
 await worker.scheduled({},env);
 assert.equal(sqlite.prepare("SELECT count(*) n FROM counters WHERE metric LIKE 'g1:2000%'").get().n,0);
 assert.deepEqual(await counts(),before);
});
