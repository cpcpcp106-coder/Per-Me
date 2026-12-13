// Client non ancora collegato al sito. Le funzioni non inviano nulla finché non chiamate.
export function createCounterClient(base,{fetcher=globalThis.fetch,clock=Date.now,uuid=()=>crypto.randomUUID()}={}){
 const endpoint=new URL(base);
 if(endpoint.protocol!=='https:'||endpoint.username||endpoint.password||endpoint.search||endpoint.hash||
    !endpoint.hostname.endsWith('.workers.dev')||endpoint.pathname!=='/')throw Error('Indirizzo Worker non valido');
 const newEvent=event=>({...event,id:clock()+':'+uuid()});
 async function send(event){
  const payload=JSON.stringify(event);
  // Solo ripetizione dello stesso evento, stesso ID, mai un nuovo ID per un retry.
  for(let attempt=0;attempt<2;attempt++){
   let response;
   try{response=await fetcher(new URL('/v1/events',endpoint),{
    method:'POST',headers:{'Content-Type':'application/json'},body:payload,
    credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)
   });}catch(e){if(attempt===0)continue;throw e;}
   if(response.status===503&&attempt===0)continue;
   if(!response.ok)throw Error('HTTP '+response.status);
   const answer=await response.json();
   if(answer.accepted!==true||answer.id!==event.id||answer.series!=='nuova-v1')throw Error('Ricevuta inattesa');
   return answer;
  }
  throw Error('Registrazione non confermata');
 }
 async function counts(metrics=[]){
  if(!Array.isArray(metrics)||metrics.length>50)throw Error('Numero metriche non valido');
  const url=new URL('/v1/counts',endpoint);for(const metric of metrics)url.searchParams.append('metric',metric);
  const response=await fetcher(url,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if(!response.ok)throw Error('HTTP '+response.status);
  const body=await response.json();
  if(body.series!=='nuova-v1'||!body.counts||typeof body.counts!=='object'||
   Object.values(body.counts).some(n=>!Number.isSafeInteger(n)||n<0))throw Error('Risposta non valida');
  return body.counts;
 }
 return Object.freeze({newEvent,send,counts});
}
