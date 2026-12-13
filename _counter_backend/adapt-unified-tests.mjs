import fs from 'node:fs';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8'),write=(p,s)=>fs.writeFileSync(p,s);
function replace(s,a,b){assert.ok(s.includes(a),'Test sorgente inatteso: '+a.slice(0,100));return s.replace(a,b);}
const baseline="const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'..','_counter_backend/history/cumulative-baseline-20261213.json'),'utf8')).baseline;\n";
for(const p of ['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html'])write(p,read(p).replace(/[ \t]+$/gm,''));
let p='scripts/test-origini-contatori.cjs',s=read(p);
const a=s.indexOf("test('I pannelli"),z=s.indexOf("test('Solo memoria",a);
assert.ok(a>=0&&z>a);
s=s.slice(0,a)+baseline+String.raw`
test('Entrambi i pannelli espongono una sola voce per metrica, senza scritture',()=>{
 for(const file of ['contatori-personali/index.html','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
  const html=fs.readFileSync(path.join(__dirname,'..',file),'utf8');
  assert.deepEqual(JSON.parse(html.match(/const historyCounts=(\{[^\n]*\});/)[1]),baseline);
  for(const id of Object.keys(baseline))assert.equal([...html.matchAll(/<output id="([^"]+)"/g)].filter(m=>m[1]===id).length,1,id);
  assert.match(html,/\/v1\/counts/);assert.doesNotMatch(html,/\/v1\/events|api\/v1\/hit\//);
 }
});
`+s.slice(z);
write(p,s);
p='scripts/test-contatori-affidabilita.cjs';s=read(p);
const k=s.indexOf("const keys="),end=s.indexOf("test('Catalogo gradimento",k);assert.ok(k>=0&&end>k);
s=s.slice(0,k)+"require('../_counter_backend/test-unified-counters.cjs');\n"+s.slice(end);
write(p,s);
p='scripts/verifica-contatori-live.cjs';
write(p,[
 "'use strict';",
 "const assert=require('node:assert/strict');",
 "const base='https://perme-contatori-produzione.cpcpcp106.workers.dev';",
 "const headers={Origin:'https://cpcpcp106-coder.github.io','Content-Type':'application/json'};",
 "(async()=>{",
 " const res=await fetch(base+'/v1/counts',{headers,signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(res.status,200);",
 " const data=await res.json();assert.equal(data.series,'nuova-v1');assert.equal(Object.keys(data.counts).length,24);",
 " assert.ok(Object.values(data.counts).every(n=>Number.isSafeInteger(n)&&n>=0));",
 " const blocked=await fetch(base+'/v1/events',{method:'POST',headers,body:'{}',signal:AbortSignal.timeout(15000),redirect:'error'});assert.equal(blocked.status,400);",
 " console.log(JSON.stringify(data));console.log('PASS API D1 reale: 24 valori e payload non valido respinto, nessun incremento.');",
 "})().catch(e=>{console.error(e);process.exitCode=1;});",""
].join('\n'));
p='scripts/test-contatori-browser.cjs';s=read(p);
s=replace(s,"const results=[];",baseline+"const results=[];");
s=replace(s,"let offline=false,missingInstagram=false,panelHits=0;","let offline=false,missingInstagram=false,panelHits=0;");
s=replace(s,"if(offline)return route.abort();\n    const counts=Object.fromEntries(new URL(route.request().url()).searchParams.getAll('metric').map(k=>[k,101]));","if(offline)return route.abort();\n    if(missingInstagram)return route.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'},json:{error:'QA'}});\n    const counts=Object.fromEntries(Object.keys(baseline).map(k=>[k,101]));");
s=s.replace("https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/counts?**","https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/counts**");
const start=s.indexOf("    const panel=await panelCtx.newPage();"),stop=s.indexOf("    row('panels_never_increment'",start);
assert.ok(start>=0&&stop>start);
s=s.slice(0,start)+String.raw`
    const panel=await panelCtx.newPage();
    const expected=id=>((baseline[id]??0)+101).toLocaleString('it-IT');
    async function checkTotals(){
      for(const id of Object.keys(baseline))if(await panel.locator('#'+id).innerText()!==expected(id))return false;
      return true;
    }
    await panel.goto(base+'contatori-personali/',{waitUntil:'networkidle'});
    await panel.waitForFunction(()=>document.getElementById('status').textContent.includes('Aggiornato il'));
    row('social_panel_cumulative',await checkTotals(),{});
    for(const width of [320,390,768]){
      await panel.setViewportSize({width,height:844});
      row('social_panel_width_'+width,await panel.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),{width});
    }
    missingInstagram=true;
    await panel.locator('#refresh').click();
    await panel.waitForFunction(()=>document.getElementById('status').textContent.includes('Impossibile aggiornare'));
    row('error_preserves_cumulative',await checkTotals(),{});
    missingInstagram=false;
    await panel.locator('#refresh').click();
    await panel.waitForFunction(()=>document.getElementById('status').textContent.includes('Aggiornato il'));
    await panel.evaluate(()=>navigator.serviceWorker.ready);
    await panel.reload({waitUntil:'networkidle'});
    row('counter_service_worker_ready',await panel.evaluate(()=>Boolean(navigator.serviceWorker.controller)),{});
    offline=true;await panelCtx.setOffline(true);
    await panel.reload({waitUntil:'domcontentloaded'});
    await panel.waitForFunction(()=>/Senza connessione|Impossibile aggiornare/.test(document.getElementById('status').textContent));
    row('counter_offline_shell_and_saved_values',await checkTotals(),{});
    await panelCtx.setOffline(false);offline=false;
    await panel.goto(base+'contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html',{waitUntil:'networkidle'});
    await panel.waitForFunction(()=>document.getElementById('status').textContent.includes('Aggiornato il'));
    row('legacy_panel_same_cumulative',await checkTotals(),{});
    missingInstagram=true;await panel.locator('#refresh').click();
    await panel.waitForFunction(()=>document.getElementById('status').textContent.includes('Impossibile aggiornare'));
    row('legacy_panel_error_preserves_total',await checkTotals(),{});
`+s.slice(stop);
write(p,s);
p='scripts/collaudo-instagram-percorsi-20261212.cjs';s=read(p);
s=replace(s,"const D1_HOST='perme-contatori-produzione.cpcpcp106.workers.dev';","const D1_HOST='perme-contatori-produzione.cpcpcp106.workers.dev';\n"+baseline);
s=replace(s,"const counts=Object.fromEntries(url.searchParams.getAll('metric').map(k=>[k,0]));","if(t.failReads)return route.fulfill({status:503,headers,json:{error:'QA'}});\n        const counts=Object.fromEntries((url.searchParams.getAll('metric').length?url.searchParams.getAll('metric'):Object.keys(baseline)).map(k=>[k,t.values.get('d1:'+k)??0]));");
const begin=s.indexOf("    for (const file of ['contatori-personali/'"),last=s.indexOf("    await check('regressione offline",begin);assert.ok(begin>=0&&last>begin);
s=s.slice(0,begin)+String.raw`
    for(const file of ['contatori-personali/','contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']){
      await check(file+' totale unico, crescita, errore e accessibilità',()=>withContext({width:320},async t=>{
        const page=await t.ctx.newPage();await page.goto(BASE+file,{waitUntil:'load'});
        await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Aggiornato il'));
        for(const id of Object.keys(baseline)){
          assert.equal(await page.locator('#'+id).count(),1,id);
          assert.equal(await page.locator('#'+id).innerText(),(baseline[id]??0).toLocaleString('it-IT'),id);
        }
        await doubleText(page);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'pannello 320px/200% fuori schermo');
        for(const id of Object.keys(baseline))t.values.set('d1:'+id,3);
        await page.locator('#refresh').click();
        await page.waitForFunction(()=>!document.getElementById('refresh').disabled);
        for(const id of Object.keys(baseline))assert.equal(await page.locator('#'+id).innerText(),((baseline[id]??0)+3).toLocaleString('it-IT'),id);
        t.failReads=true;await page.locator('#refresh').click();
        await page.waitForFunction(()=>document.getElementById('status').textContent.includes('Impossibile aggiornare'));
        assert.equal(await page.locator('#visite').innerText(),(baseline.visite+3).toLocaleString('it-IT'));
        assert.equal(t.hits.length,0);
      }));
    }
`+s.slice(last);
write(p,s);
console.log('PASS test precedenti adeguati ai conteggi cumulativi');
