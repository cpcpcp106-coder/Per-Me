// In produzione le scritture sono disabilitate fino al passaggio controllato.
import worker from './worker.mjs';
export default {
 async fetch(request,env,ctx){
  if(request.method==='POST' && env.PERME_WRITES_ENABLED!=='true'){
   return new Response(JSON.stringify({error:'Registrazione non ancora attivata'}),{status:503,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Access-Control-Allow-Origin':'https://cpcpcp106-coder.github.io','Vary':'Origin'}});
  }
  return worker.fetch(request,env,ctx);
 },
 async scheduled(event,env,ctx){if(env.PERME_WRITES_ENABLED==='true')return worker.scheduled(event,env,ctx);}
};
