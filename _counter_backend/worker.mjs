// Cloudflare D1 di Per Me: serie cumulative e attività restano distinte.
import catalog from '../gradimento-articoli.json' with {type:'json'};
const origin='https://cpcpcp106-coder.github.io';
const sources=new Set(['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta']);
const actions=new Set(['instagram-spesa','instagram-risparmio','instagram-agenti-ai','instagram-agenda','instagram-lettere','instagram-menu','instagram-offline','instagram-aiutami','spesa-calcolo-valido','spesa-calcolo-esempio']);
const articles=new Set(catalog.map(x=>x.path).filter(x=>/^[a-z0-9-]+\.html$/.test(x)&&x!=='gradimento.html'));
const metrics=new Set(['visite','installazioni','primi-avvii',...sources,'whatsapp-canale','instagram-profilo','instagram-storia','instagram-canale',...actions]);
const activeMetrics=new Set(['visite-attive-v1',...[...sources].map(source=>'attive-'+source+'-v1')]);
const automation=/HeadlessChrome|PhantomJS|Googlebot|Google-InspectionTool|bingbot|Baiduspider|YandexBot|DuckDuckBot|facebookexternalhit|Facebot|Twitterbot|Pinterestbot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Bytespider|PetalBot|Lighthouse|PageSpeed|Pingdom|UptimeRobot/i;
const rating=(article,stars)=>'stelle:'+article+':'+stars;
const allMetrics=[...metrics,...activeMetrics,...[...articles].flatMap(a=>[1,2,3,4,5].map(n=>rating(a,n)))];
const allowed=new Set(allMetrics);
const day=86400000;
function response(body,status=200,extra={}){
 return new Response(JSON.stringify(body),{status,headers:{
  'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
  'Access-Control-Allow-Origin':origin,'Vary':'Origin','X-Content-Type-Options':'nosniff',...extra
 }});
}
const bad=()=>response({error:'Richiesta non valida'},400);
const rate=()=>response({error:'Troppe richieste'},429,{'Retry-After':'60'});
function ownKeys(x,keys){return Object.keys(x).every(k=>keys.includes(k));}
// Misure per pagina. Nessun identificativo comune tra gli eventi di uno stesso lettore.
const pages=new Set([...articles,...["app/menu-mediterraneo.html", "assegno-sociale-redditi-domanda-inps.html", "calcolatore-pensione-italia-estero.html", "chi-siamo.html", "coltivaitalia-terreni-incolti.html", "da-dove-cominciare.html", "digitale-memoria-telefono-foto.html", "donne-che-fanno-rete.html", "dove-chiedere-aiuto.html", "gradimento.html", "instagram.html", "menu-mediterraneo-21-27-dicembre-2026.html", "metodo.html", "modelli-e-strumenti.html", "monitoraggio.html", "prova-lettori.html", "scadenze-del-mese.html", "strumenti/bilancio-familiare.html", "strumenti/costo-pasto-mediterraneo.html", "strumenti/costo-spesa-settimanale.html", "strumenti/orientamento-benefici.html", "strumenti/verbale-riconsegna-locazione.html", "turesta-fvg.html"]]);
const rome=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'});
const dateAt=t=>rome.format(new Date(t));
function guideEvent(x,now){
 if(!pages.has(x.page)||!Number.isSafeInteger(x.start)||x.start>now+300000||x.start<now-day)return null;
 const prefix='g1:'+dateAt(x.start)+':'+x.page+':';
 if(x.type==='guide-open'&&ownKeys(x,['type','id','page','start','first'])&&[true,false,null].includes(x.first)){
  const keys=[prefix+'opens'];
  if(x.first===null)keys.push(prefix+'unknown');
  if(x.first===true)keys.push(prefix+'first');
  return keys;
 }
 if(x.type!=='guide-time'||!ownKeys(x,['type','id','page','start','seconds','initial'])||
    typeof x.initial!=='boolean'||!Number.isInteger(x.seconds)||x.seconds<0||x.seconds>1800||
    (!x.initial&&!x.seconds)||x.seconds*1000>now-x.start+300000)return null;
 // Il trigger D1 aggiunge 1 per chiave. Scomposizione binaria per evitare una scrittura al secondo.
 const keys=x.initial?[prefix+'timed']:[];
 for(let bit=1;bit<=x.seconds;bit*=2)if(x.seconds&bit)keys.push(prefix+'s'+bit);
 return keys;
}
async function guideCounts(db,url){
 const today=dateAt(Date.now());
 const date=url.searchParams.get('date')||today;
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||
    new Date(date).toISOString().slice(0,10)!==date||date>today||date<new Date(Date.parse(today)-27*day).toISOString().slice(0,10))return bad();
 const prefix='g1:'+date+':';
 const {results}=await db.prepare('SELECT metric,value FROM counters WHERE metric>=? AND metric<?').bind(prefix,'g1:'+date+';').all();
 const rows=Object.create(null);
 for(const {metric,value} of results){
  const [page,key]=metric.slice(prefix.length).split(':');
  const row=rows[page]??={opens:0,first:0,unknown:0,timed:0,seconds:0};
  if(/^s\d+$/.test(key))row.seconds+=Number(key.slice(1))*value;
  else if(Object.hasOwn(row,key))row[key]=value;
 }
 return response({version:'guide-v1',today,date,rows});
}
function validate(x,now){
 if(!x||typeof x!=='object'||Array.isArray(x)||typeof x.id!=='string')return null;
 const match=/^(\d{13}):[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.exec(x.id);
 if(!match||+match[1]<now-day||+match[1]>now+300000)return null;
 if(x.type==='guide-open'||x.type==='guide-time')return guideEvent(x,now);
 if(x.type==='active-visit'&&ownKeys(x,['id','type','source'])&&sources.has(x.source))
  return ['visite-attive-v1','attive-'+x.source+'-v1'];
 if(x.type==='visit'&&ownKeys(x,['id','type','source','medium'])&&sources.has(x.source)){
  const result=['visite',x.source];
  if(x.medium!==undefined){
   if(x.source==='whatsapp'&&x.medium==='channel')result.push('whatsapp-canale');
   else if(x.source==='instagram'&&['profile','story','channel'].includes(x.medium))result.push('instagram-'+({profile:'profilo',story:'storia',channel:'canale'}[x.medium]));
   else return null;
  }
  return result;
 }
 if(x.type==='install'&&ownKeys(x,['id','type']))return ['installazioni'];
 if(x.type==='first-launch'&&ownKeys(x,['id','type']))return ['primi-avvii'];
 if(x.type==='interaction'&&ownKeys(x,['id','type','action'])&&actions.has(x.action))return [x.action];
 if(x.type==='rating'&&ownKeys(x,['id','type','article','stars'])&&articles.has(x.article)&&Number.isInteger(x.stars)&&x.stars>=1&&x.stars<=5)
  return [rating(x.article,x.stars)];
 return null;
}
async function boundedJSON(request){
 if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')throw Error('type');
 const reader=request.body?.getReader();
 if(!reader)throw Error('body');
 const chunks=[];let total=0;
 try{
  for(;;){
   const {done,value}=await reader.read();if(done)break;
   total+=value.byteLength;
   if(total>1024){await reader.cancel();throw Error('size');}
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const data=new Uint8Array(total);let at=0;
 for(const chunk of chunks){data.set(chunk,at);at+=chunk.byteLength;}
 return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(data));
}
async function fetchHandler(request,env){
 const url=new URL(request.url);
 // L'origine è una protezione per il browser, NON un'autenticazione.
 if(request.headers.get('Origin')!==origin)return response({error:'Origine non ammessa'},403);
 if(url.pathname!=='/v1/events'&&url.pathname!=='/v1/counts')return response({error:'Percorso inesistente'},404);
 if(request.method==='OPTIONS')return response(null,200,{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Access-Control-Max-Age':'600'});
 const write=url.pathname==='/v1/events';
 if(request.method!==(write?'POST':'GET'))return response({error:'Metodo non ammesso'},405,{'Allow':write?'POST, OPTIONS':'GET, OPTIONS'});
 // Fallisce in modo sicuro se non sono presenti database e protezioni.
 if(!env.DB||!env.WRITE_LIMIT||!env.GLOBAL_LIMIT||!env.READ_LIMIT)return response({error:'Servizio non configurato'},503);
 try{
  const ip=request.headers.get('CF-Connecting-IP');
  if(!ip)return response({error:'Rete non identificabile'},403);
  if(!write){
   if(!(await env.READ_LIMIT.limit({key:ip})).success)return rate();
   if(url.searchParams.get('guide')==='day')return await guideCounts(env.DB,url);
   if(url.searchParams.get('guide')==='probe'){
    return response({guideVersion:'guide-v1',pages:[...pages]});
   }
   const requested=url.searchParams.getAll('metric');
   if(requested.length>50||requested.some(k=>!allowed.has(k)))return bad();
   const selected=requested.length?[...new Set(requested)]:[...metrics];
   // Limite 50, ben sotto il limite D1 di parametri per query.
   const rows=await env.DB.prepare('SELECT metric,value FROM counters WHERE metric IN ('+selected.map(()=>'?').join(',')+')').bind(...selected).all();
   const data=Object.fromEntries(selected.map(k=>[k,0]));
   for(const row of rows.results)data[row.metric]=row.value;
   return response({series:'nuova-v1',counts:data,...(selected.some(k=>activeMetrics.has(k))?{activityVersion:'attivita-v1'}:{})});
  }
  const now=Date.now();
  let payload;try{payload=await boundedJSON(request);}catch(_){return bad();}
  const event=validate(payload,now);
  if(!event)return bad();
  // Solo filtro delle automazioni dichiarate: non autentica persone.
  if(automation.test(request.headers.get('User-Agent')||''))
   return response({accepted:false,reason:'automazione-riconosciuta'});
  if(!(await env.WRITE_LIMIT.limit({key:ip})).success||!(await env.GLOBAL_LIMIT.limit({key:'all'})).success)return rate();
  const encoded=JSON.stringify(event);
  // INSERT con trigger atomico: tutti gli incrementi o nessuno.
  const [,receipt]=await env.DB.batch([
   env.DB.prepare('INSERT INTO receipts(id,received_at,payload) VALUES(?,?,?) ON CONFLICT(id) DO NOTHING').bind(payload.id,now,encoded),
   env.DB.prepare('SELECT payload FROM receipts WHERE id=?').bind(payload.id)
  ]);
  if(receipt.results[0]?.payload!==encoded)return response({error:'Identificativo già usato per un altro evento'},409);
  return response({accepted:true,id:payload.id,series:'nuova-v1'});
 }catch(_){return response({error:'Servizio temporaneamente non disponibile'},503);}
}
export default {
 fetch:fetchHandler,
 async scheduled(_event,env){
  // ID validi al massimo 24 ore: conservare ricevute per almeno 72 ore
  // impedisce duplicati da ritentativi tardivi. Pulizia limitata a 1000 per ora.
  await env.DB.prepare('DELETE FROM counters WHERE metric IN (SELECT metric FROM counters WHERE metric>=? AND metric<? LIMIT 1000)').bind('g1:', 'g1:'+dateAt(Date.now()-30*day)+':').run();
  await env.DB.prepare('DELETE FROM receipts WHERE id IN (SELECT id FROM receipts WHERE received_at < ? ORDER BY received_at LIMIT 1000)').bind(Date.now()-3*day).run();
 }
};
