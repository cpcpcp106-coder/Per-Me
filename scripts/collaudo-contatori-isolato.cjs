// No real production requests: local checkout, mock counters, browser DNS fails closed.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'), V='perme-visite-dal-20261018-43bcc26da793',I='perme-installazioni-dal-20261018-43bcc26da793',F='perme-primi-avvii-autonomi-v1';
const values=new Map([[V,839]]), hits=[];let errorKey=null;
let count=0;function check(name,condition){assert.ok(condition,name);console.log('PASS '+(++count)+' '+name);}
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1'),p=url.pathname;
 const end=(status,body,type='text/plain')=>{res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'});res.end(body)};
 if(p.startsWith('/mock/hit/')){const k=decodeURIComponent(p.split('/').pop());hits.push(k);values.set(k,(values.get(k)||0)+1);return end(200,JSON.stringify({key:k,value:values.get(k)}),'application/json')}
 if(p.startsWith('/mock/get/')){const k=decodeURIComponent(p.split('/').pop());return end(k===errorKey?503:values.has(k)?200:404,JSON.stringify(values.has(k)?{key:k,value:values.get(k)}:{error:"Key not found"}),'application/json')}
 if(!p.startsWith('/Per-Me/'))return end(404,'');
 let file=path.resolve(root,p.slice('/Per-Me/'.length));if(p.endsWith('/'))file=path.join(file,'index.html');
 if(!file.startsWith(root+path.sep))return end(403,'');
 try{let data=fs.readFileSync(file),ext=path.extname(file);
 if(file===path.join(root,'analytics.js'))data=data.toString().replace("location.hostname !== 'cpcpcp106-coder.github.io'","location.hostname !== '127.0.0.1'").replace('https://countapi.mileshilliard.com/api/v1/hit/','/mock/hit/').replace(/https:\/\/static\.cloudflareinsights\.com\/beacon\.min\.js\?token=[^']+/,'/mock-beacon.js');
 if(p.endsWith('.html')||p.endsWith('/'))data=data.toString().replaceAll('https://countapi.mileshilliard.com/api/v1/get/','/mock/get/');
 const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml'};
 return end(200,data,mime[ext]||'application/octet-stream');
 }catch(e){return end(404,'')}
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/Per-Me/';
 let b;
 try{b=await chromium.launch({headless:true,executablePath:process.env.PERME_TEST_CHROME||undefined,args:['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const n=k=>hits.filter(x=>x===k).length;
 async function ctx(standalone=false){
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  await c.route('**/*',r=>r.request().url().startsWith(base)||r.request().url().startsWith(base.replace('/Per-Me/','/mock/'))?r.continue():r.abort());
  if(standalone)await c.addInitScript(()=>{const mm=window.matchMedia.bind(window);window.matchMedia=s=>s==='(display-mode: standalone)'?{matches:true,addEventListener(){}}:mm(s)});
  return c;
 }
 async function wait(fn){for(let i=0;i<100&&!fn();i++)await new Promise(r=>setTimeout(r,100));assert.ok(fn(),'timed out')}
 async function panel(p){await p.waitForFunction(()=>!document.getElementById('refresh').disabled);}
 let c=await ctx(),p=await c.newPage();
 await p.goto(base+'app/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);
 check('native service worker active',await p.evaluate(expected=>caches.keys().then(k=>k.includes(expected)),fs.readFileSync(path.join(root,'app/sw.js'),'utf8').match(/const CACHE='([^']+)'/)[1]));
 check('analytics in native cache',await p.evaluate(()=>caches.match(new URL('../analytics.js?v=4',location.href)).then(Boolean)));
 await wait(()=>n(V)===1);
 check('browser visit recorded, no install',n(I)===0&&n(F)===0);
 await p.evaluate(()=>{window.dispatchEvent(new Event('appinstalled'));window.dispatchEvent(new Event('appinstalled'))});
 await wait(()=>n(I)===1);await p.waitForTimeout(300);
 check('duplicate same-page install suppressed',n(I)===1);
 check('install help hidden',await p.locator('#install-help').isHidden());
 await p.goto(base+'app/menu-mediterraneo.html',{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
 await wait(()=>n(I)===2);check('menu manifest install captured',n(I)===2);
 await c.close();
 c=await ctx(true);p=await c.newPage();const v0=n(V);await p.goto(base+'app/',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller);await wait(()=>n(F)===1);
 check('first standalone observed, no visit',n(V)===v0);
 await p.reload({waitUntil:'domcontentloaded'});await p.waitForTimeout(300);check('reload no duplicate',n(F)===1);
 await p.evaluate(()=>localStorage.removeItem('per-me-primo-avvio-autonomo-v1'));await c.setOffline(true);
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>localStorage.getItem('per-me-primo-avvio-autonomo-v1')==='pending');
 check('native offline cache and pending event',n(F)===1);
 await c.setOffline(false);await wait(()=>n(F)===2);check('reconnection flushes pending event',n(F)===2);await c.close();
 c=await ctx();p=await c.newPage();const i0=n(I);
 await p.goto(base+'app/?perme_escludimi=1',{waitUntil:'domcontentloaded'});await p.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));await p.waitForTimeout(350);
 check('owner excluded',n(I)===i0&&n(V)===v0);await c.close();
 c=await ctx();p=await c.newPage();const h0=hits.length;
 for(const f of ['contatori-personali/','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
  values.delete(I);await p.goto(base+f,{waitUntil:'domcontentloaded'});await panel(p);
  check(f+' missing install not zero',(await p.locator('#installazioni').innerText())!=='0');
  check(f+' new first launch count',(await p.locator('#primi-avvii').innerText())==='2');
  values.set(I,0);await p.locator('#refresh').click();await panel(p);check(f+' real zero',(await p.locator('#installazioni').innerText())==='0');
  errorKey=I;await p.locator('#refresh').click();await panel(p);check(f+' error distinguished',/Impossibile|non disponibili/i.test(await p.locator('#status').innerText()));errorKey=null;
 }
 check('panel never increments',hits.length===h0);await c.close();console.log('TOTAL '+count+' PASS, local mock only');
 }finally{if(b)await b.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1});
