'use strict';
// Diagnostica reale: letture GET delle serie storiche, più una chiave separata
// di collaudo. Nessun /set/ e nessun /hit/ sulle chiavi del sito o delle guide.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const base='https://countapi.mileshilliard.com/api/v1/';
const origin='https://cpcpcp106-coder.github.io';
const html=fs.readFileSync(path.join(root,'contatori-personali/index.html'),'utf8');
const fields=[...html.matchAll(/\['([^']+)','(perme-[^']+)','([^']+)'\]/g)].map(m=>({name:m[3],key:m[2]}));
assert.equal(fields.length,24);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function request(action,key){
 const response=await fetch(base+action+'/'+encodeURIComponent(key)+'?diagnostica='+Date.now(),{
  headers:{Origin:origin,'Cache-Control':'no-cache'},signal:AbortSignal.timeout(10000),redirect:'error'
 });
 const data=await response.json().catch(()=>null);
 const cors=response.headers.get('access-control-allow-origin');
 if(response.status===429)throw Error('HTTP 429: interrotto per rispettare il limite del fornitore');
 if(cors!=='*'&&cors!==origin)throw Error('CORS non valido: HTTP '+response.status);
 if(action==='get'&&response.status===404&&data?.error==='Key not found')return null;
 if(!response.ok||data?.error||(data?.key!==undefined&&data.key!==key))throw Error('HTTP '+response.status+' o risposta non valida');
 const raw=data?.value;
 if(!(typeof raw==='number'||(typeof raw==='string'&&/^\d+$/.test(raw))))throw Error('Valore non numerico');
 const n=Number(raw);
 if(!Number.isSafeInteger(n)||n<0)throw Error('Conteggio non valido');
 return n;
}
(async()=>{
 const result=[];let errors=0;
 for(const {name,key} of fields){
  try{
   const value=await request('get',key);result.push({name,status:value===null?'assente':'letto',value});
  }catch(e){errors++;result.push({name,status:'errore',message:String(e)});
   if(String(e).includes('HTTP 429'))break;
  }
  await sleep(600);
 }
 console.log(JSON.stringify({series:result,expected:fields.length},null,2));
 if(result.length!==fields.length||errors)throw Error('Letture reali incomplete o fallite; nessun incremento di collaudo.');
 // Una sola chiave dedicata ai test, non riutilizzata dal sito. Un incremento,
 // nessun reset; nessun retry di una scrittura dall'esito incerto.
 const probe='perme-collaudo-affidabilita-20261213';
 const before=await request('get',probe);await sleep(600);
 const hit=await request('hit',probe);await sleep(600);
 const after=await request('get',probe);
 assert.equal(hit,(before??0)+1);assert.equal(after,hit);
 console.log('PASS API reale: incremento confermato solo sulla chiave dedicata al collaudo.');
})().catch(e=>{console.error(e);process.exitCode=1;});
