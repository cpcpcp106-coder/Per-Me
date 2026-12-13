// Collaudo HTTP del Worker realmente eseguito da workerd/Wrangler locale.
// Nessuna rete Cloudflare remota e nessun dato di produzione.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const base='http://127.0.0.1:8789';
const headers={Origin:'https://cpcpcp106-coder.github.io','Content-Type':'application/json','CF-Connecting-IP':'192.0.2.1'};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
let ready=false;
for(let i=0;i<60;i++){
 try{const r=await fetch(base+'/v1/counts',{headers,signal:AbortSignal.timeout(1000)});if(r.status===200){ready=true;break;}}catch(_){}
 await pause(500);
}
assert.ok(ready,'Worker locale non disponibile');
const counts=async()=>{const r=await fetch(base+'/v1/counts',{headers});assert.equal(r.status,200);return (await r.json()).counts;};
const send=e=>fetch(base+'/v1/events',{method:'POST',headers,body:JSON.stringify(e)});
const initial=await counts();
assert.equal(Object.keys(initial).length,24);
const event={id:Date.now()+':'+randomUUID(),type:'visit',source:'instagram',medium:'profile'};
for(let i=0;i<3;i++){const r=await send(event);assert.equal(r.status,200);assert.equal((await r.json()).accepted,true);}
const end=await counts();
for(const k of ['visite','instagram','instagram-profilo'])assert.equal(end[k],initial[k]+1,k);
assert.equal(end.facebook,initial.facebook);
const reset=await fetch(base+'/set/visite',{headers});assert.equal(reset.status,404);
const forged=await send({id:Date.now()+':'+randomUUID(),type:'install',value:100});
assert.equal(forged.status,400);
console.log('PASS workerd + D1 locale: HTTP, 24 metriche, transazione, replay idempotente, reset rifiutato.');
