import test from 'node:test';
import assert from 'node:assert/strict';
import {createCounterClient} from './client.mjs';
test('Retry su risposta persa: ID e payload identici, una sola registrazione',async()=>{
 const payloads=[];
 const client=createCounterClient('https://perme-staging.example.workers.dev/',{fetcher:async(_url,opts)=>{
  payloads.push(opts.body);if(payloads.length===1)throw Error('risposta persa');
  return Response.json({accepted:true,id:JSON.parse(opts.body).id,series:'nuova-v1'});
 }});
 const event=client.newEvent({type:'install'});
 assert.equal((await client.send(event)).accepted,true);
 assert.equal(payloads.length,2);assert.equal(payloads[0],payloads[1]);
});
test('Nessun retry dopo HTTP 429; rifiuta ricevute non corrispondenti',async()=>{
 let count=0;
 const client=createCounterClient('https://perme-staging.example.workers.dev/',{fetcher:async()=>{count++;return Response.json({error:'limite'},{status:429});}});
 await assert.rejects(client.send(client.newEvent({type:'install'})),/429/);assert.equal(count,1);
 const invalid=createCounterClient('https://perme-staging.example.workers.dev/',{fetcher:async()=>Response.json({accepted:true,id:'errato',series:'nuova-v1'})});
 await assert.rejects(invalid.send(invalid.newEvent({type:'install'})),/Ricevuta/);
});
test('Rifiuta indirizzi non ammessi, valori negativi o non interi',async()=>{
 assert.throws(()=>createCounterClient('http://example.workers.dev/'));
 assert.throws(()=>createCounterClient('https://example.workers.dev.evil.example/'));
 for(const value of [-1,0.5,'1']){
  const c=createCounterClient('https://perme-staging.example.workers.dev/',{fetcher:async()=>Response.json({series:'nuova-v1',counts:{visite:value}})});
  await assert.rejects(c.counts());
 }
});
