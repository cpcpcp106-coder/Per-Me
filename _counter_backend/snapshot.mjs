// Sola lettura delle chiavi storiche, senza /hit/ o /set/.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const all=process.argv.includes('--all');
const dest=process.env.PERME_SNAPSHOT_FILE||'perme-contatori-snapshot.json';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const panel=read('contatori-personali/index.html');
const fields=[...panel.matchAll(/\['([^']+)','(perme-[^']+)','([^']+)'\]/g)].map(m=>({metric:m[3],key:m[2]}));
assert.equal(fields.length,24);
const catalog=JSON.parse(read('gradimento-articoli.json'));
if(all)for(const {path} of catalog)for(let n=1;n<=5;n++)fields.push({metric:'stelle:'+path+':'+n,key:'perme-20261015-perme-stelle-'+n+'-'+path.replace(/\.html$/,'')});
assert.equal(new Set(fields.map(f=>f.key)).size,fields.length);
const snapshot={format:1,source:'countapi.mileshilliard.com',startedAt:new Date().toISOString(),expected:fields.length,scope:all?'tutte':'24-serie-generali',complete:false,rows:[]};
function save(){writeFileSync(resolve(dest),JSON.stringify(snapshot,null,2)+'\n');}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
let failures=0;
for(const field of fields){
 try{
  const res=await fetch('https://countapi.mileshilliard.com/api/v1/get/'+encodeURIComponent(field.key)+'?snapshot='+Date.now(),{
   signal:AbortSignal.timeout(10000),cache:'no-store',redirect:'error'
  });
  const data=await res.json().catch(()=>null);
  if(res.status===404&&data?.error==='Key not found'&&(!data.key||data.key===field.key))snapshot.rows.push({...field,status:'assente',value:null,at:new Date().toISOString()});
  else if(res.ok&&!data?.error&&(!data?.key||data.key===field.key)&&
   (typeof data?.value==='number'||typeof data?.value==='string'&&/^\d+$/.test(data.value))&&
   Number.isSafeInteger(Number(data.value))&&Number(data.value)>=0)
   snapshot.rows.push({...field,status:'letto',value:Number(data.value),at:new Date().toISOString()});
  else throw Error('HTTP '+res.status+' o risposta non valida');
 }catch(e){failures++;snapshot.rows.push({...field,status:'errore',value:null,at:new Date().toISOString(),reason:String(e)});save();
  if(String(e).includes('HTTP 429')||failures>=3)break;
 }
 save();await wait(600);
}
snapshot.finishedAt=new Date().toISOString();
snapshot.complete=snapshot.rows.length===snapshot.expected&&failures===0;
save();
console.log(JSON.stringify({expected:snapshot.expected,read:snapshot.rows.filter(x=>x.status==='letto').length,absent:snapshot.rows.filter(x=>x.status==='assente').length,errors:failures,complete:snapshot.complete}));
if(!snapshot.complete)process.exitCode=1;
