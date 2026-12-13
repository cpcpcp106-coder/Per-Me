'use strict';
// GET dei file pubblici senza eseguire JavaScript e dei contatori di produzione in sola lettura.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const base='https://cpcpcp106-coder.github.io/Per-Me/';
const api='https://countapi.mileshilliard.com/api/v1/get/';
const paths=['analytics.js','gradimento.js','contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html','app/index.html','app/manifest.webmanifest','app/sw.js','contatori-personali/sw.js','instagram.html','instagram.js','strumenti/costo-spesa-settimanale.html','gradimento.html'];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 for(const file of paths){
  const res=await fetch(base+file+'?verifica-pubblicazione='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(15000)});
  assert.equal(res.status,200,file);
  const local=fs.readFileSync(path.join(root,file));
  const remote=Buffer.from(await res.arrayBuffer());
  assert.ok(local.equals(remote),'File pubblico diverso dal checkout: '+file);
  console.log('PASS HTTP 200 e file identico: '+file);
 }
 const catalog=JSON.parse(fs.readFileSync(path.join(root,'gradimento-articoli.json'),'utf8'));
 const selected=['come-leggere-busta-paga.html','farine-quale-scegliere.html','agenti-ai-incarichi-risultati.html'];
 for(const file of selected){
  assert.ok(catalog.some(row=>row.path===file),file);
  for(let n=1;n<=5;n++){
   const key='perme-20261015-perme-stelle-'+n+'-'+file.replace('.html','');
   const res=await fetch(api+encodeURIComponent(key)+'?qa-read='+Date.now(),{
    headers:{Origin:'https://cpcpcp106-coder.github.io'},signal:AbortSignal.timeout(10000),redirect:'error'
   });
   const data=await res.json();
   if(res.status===404&&data.error==='Key not found')console.log(file+' '+n+' stelle: assente');
   else{
    assert.equal(res.status,200);assert.ok(!data.error&&(!data.key||data.key===key));
    assert.ok(typeof data.value==='number'||/^\d+$/.test(data.value));
    assert.ok(Number.isSafeInteger(Number(data.value))&&Number(data.value)>=0);
    console.log(file+' '+n+' stelle: '+data.value);
   }
   await wait(600);
  }
 }
 console.log('PASS 12 file pubblici e 15 letture reali del gradimento; nessun incremento.');
})().catch(e=>{console.error(e);process.exitCode=1;});
