// Inserito dal generatore nei client; endpoint fissato a compilazione.
const D1_URL = '__PERME_D1_URL__';
let d1BlockedUntil = 0;
function d1Id(){
  if(!globalThis.crypto?.randomUUID)throw Error('Generatore eventi non disponibile');
  return Date.now()+':'+crypto.randomUUID();
}
async function d1Fetch(path,options){
  if(Date.now()<d1BlockedUntil)throw Error('Servizio temporaneamente limitato');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
    const res=await fetch(D1_URL+path,{...options,signal:controller.signal,credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer',mode:'cors'});
    if(res.status===429){
      const seconds=Number(res.headers.get('Retry-After'));
      d1BlockedUntil=Date.now()+((Number.isFinite(seconds)&&seconds>0)?seconds*1000:60000);
    }
    return res;
  }finally{clearTimeout(timer);}
}
async function d1Send(event){
  const payload=JSON.stringify(event);
  for(let i=0;i<2;i++){
    let res;
    try{
      res=await d1Fetch('/v1/events',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true});
    }catch(error){if(i===0&&Date.now()>=d1BlockedUntil)continue;throw error;}
    if(res.status===503&&i===0)continue;
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();
    if(data?.accepted!==true||data.id!==event.id||data.series!=='nuova-v1')throw Error('Ricevuta inattesa');
    return data;
  }
  throw Error('Registrazione non confermata');
}
async function d1Counts(metrics){
  if(!Array.isArray(metrics)||metrics.length>50||new Set(metrics).size!==metrics.length)throw Error('Metriche non valide');
  const query=metrics.map(k=>'metric='+encodeURIComponent(k)).join('&');
  const res=await d1Fetch('/v1/counts'+(query?'?'+query:''),{method:'GET'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json(),counts=data?.counts;
  if(data?.series!=='nuova-v1'||!counts||typeof counts!=='object'||Array.isArray(counts)||
     Object.keys(counts).length!==metrics.length||
     metrics.some(k=>!Object.hasOwn(counts,k)||!Number.isSafeInteger(counts[k])||counts[k]<0))
    throw Error('Risposta contatori non valida');
  return counts;
}
