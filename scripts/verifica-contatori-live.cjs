'use strict';
const assert=require('node:assert/strict');
const base='https://perme-contatori-produzione.cpcpcp106.workers.dev';
const headers={Origin:'https://cpcpcp106-coder.github.io','Content-Type':'application/json'};
(async()=>{
 const res=await fetch(base+'/v1/counts',{headers,signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(res.status,200);
 const data=await res.json();assert.equal(data.series,'nuova-v1');assert.equal(Object.keys(data.counts).length,24);
 assert.ok(Object.values(data.counts).every(n=>Number.isSafeInteger(n)&&n>=0));
 const blocked=await fetch(base+'/v1/events',{method:'POST',headers,body:'{}',signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(blocked.status,400);
 console.log(JSON.stringify(data));console.log('PASS API D1 reale: 24 valori e payload non valido respinto, nessun incremento.');
})().catch(e=>{console.error(e);process.exitCode=1;});
