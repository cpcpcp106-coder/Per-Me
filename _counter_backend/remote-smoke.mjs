// Test del database di staging remoto, NON delle statistiche in produzione.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import catalog from '../gradimento-articoli.json' with {type:'json'};
const base='https://perme-contatori-staging.cpcpcp106.workers.dev';
const origin='https://cpcpcp106-coder.github.io';
const headers={Origin:origin,'Content-Type':'application/json'};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function request(path,body,custom=headers){
 const res=await fetch(base+path,{method:body===undefined?'GET':'POST',headers:custom,
  ...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(15000),redirect:'error'});
 const data=await res.json().catch(()=>null);
 return {status:res.status,data,cors:res.headers.get('access-control-allow-origin')};
}
const id=()=>Date.now()+':'+randomUUID();
const actions=['instagram-spesa','instagram-risparmio','instagram-agenti-ai','instagram-agenda','instagram-lettere','instagram-menu','instagram-offline','instagram-aiutami','spesa-calcolo-valido','spesa-calcolo-esempio'];
const sources=['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'];
const article=catalog.find(x=>x.path==='come-leggere-busta-paga.html').path;
const ratings=[1,2,3,4,5].map(n=>'stelle:'+article+':'+n);
const metrics=['visite','installazioni','primi-avvii',...sources,'whatsapp-canale','instagram-profilo','instagram-storia','instagram-canale',...actions];
const all=[...metrics,...ratings];
async function read(){
 const r=await request('/v1/counts?'+all.map(k=>'metric='+encodeURIComponent(k)).join('&'));
 assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.cors,origin);
 assert.equal(r.data.series,'nuova-v1');assert.equal(Object.keys(r.data.counts).length,29);
 for(const k of all)assert.ok(Number.isSafeInteger(r.data.counts[k])&&r.data.counts[k]>=0,k);
 return r.data.counts;
}
const before=await read();console.log('PASS lettura HTTPS, CORS e 29 valori iniziali: '+JSON.stringify(before));
const expected=Object.fromEntries(all.map(k=>[k,0]));
const events=[];
for(const source of sources)events.push([{type:'visit',source},['visite',source]]);
for(const [medium,detail] of [['profile','profilo'],['story','storia'],['channel','canale']])events.push([{type:'visit',source:'instagram',medium},['visite','instagram','instagram-'+detail]]);
events.push([{type:'visit',source:'whatsapp',medium:'channel'},['visite','whatsapp','whatsapp-canale']]);
events.push([{type:'install'},['installazioni']],[{type:'first-launch'},['primi-avvii']]);
for(const action of actions)events.push([{type:'interaction',action},[action]]);
for(let n=1;n<=5;n++)events.push([{type:'rating',article,stars:n},[ratings[n-1]]]);
let first;
for(let i=0;i<events.length;i++){
 // 28 eventi, suddivisi per rispettare il limite di 20 scritture/minuto per IP.
 if(i===14)await wait(65000);
 const [body,keys]=events[i], event={id:id(),...body};
 const r=await request('/v1/events',event);
 assert.equal(r.status,200,JSON.stringify(r.data));assert.equal(r.data.id,event.id);assert.equal(r.data.accepted,true);
 for(const k of keys)expected[k]++;
 if(i===0){first=event;const dup=await request('/v1/events',first);assert.equal(dup.status,200);assert.equal(dup.data.id,first.id);}
 await wait(300);
}
const conflict=await request('/v1/events',{id:first.id,type:'install'});assert.equal(conflict.status,409);
const invalid=await request('/v1/events',{id:id(),type:'install',value:100});assert.equal(invalid.status,400);
const reset=await request('/set/visite');assert.equal(reset.status,404);
const forged=await request('/v1/events',{id:id(),type:'install'},{Origin:'https://example.invalid','Content-Type':'application/json'});assert.equal(forged.status,403);
const after=await read();
for(const k of all)assert.equal(after[k]-before[k],expected[k],k);
console.log('PASS 24/24 serie e 5/5 stelle: incremento esatto nel D1 remoto, nessun duplicato.');
console.log('PASS ID conflittuale, valore arbitrario, reset e origine estranea respinti.');
console.log('PASS ambiente remoto staging; dati pubblici Per Me non utilizzati.');
