'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const root = path.resolve(__dirname, '..');
const file = 'agenti-ai-incarichi-risultati.html';
const key = 'per-me-agenti-ai-progress-v1';
const report = {date:new Date().toISOString(), method:'Chromium con smartphone emulato, desktop e copie offline. Nessun dispositivo fisico e nessuna richiesta ai contatori di produzione.', checks:[], errors:[]};
const record = (name, details) => report.checks.push({name, result:'PASS', details});
const output = path.join(root, 'monitoraggio/agenti-ai-schermate');
fs.mkdirSync(output, {recursive:true});
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.pdf':'application/pdf','.docx':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'};
const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let pathname = decodeURIComponent(url.pathname).replace(/^\/Per-Me\//, '/');
  let source = path.resolve(root, '.' + pathname);
  if(source !== root && !source.startsWith(root+path.sep)){response.writeHead(403);return response.end();}
  if(path.basename(source)==='analytics.js'){response.writeHead(200, {'Content-Type':'text/javascript'});return response.end('/* contatori disattivati nel collaudo */');}
  if(fs.existsSync(source) && fs.statSync(source).isDirectory())source=path.join(source,'index.html');
  if(!fs.existsSync(source)){response.writeHead(404);return response.end();}
  response.writeHead(200, {'Content-Type':types[path.extname(source)] || 'application/octet-stream'});
  fs.createReadStream(source).pipe(response);
});

async function checkLayout(page, label){
  const result = await page.evaluate(() => ({
    width:innerWidth, documentWidth:document.documentElement.scrollWidth,
    buttons:[...document.querySelectorAll('main .course-button')].filter(e=>e.getClientRects().length).map(e=>({label:e.textContent.trim(),height:e.getBoundingClientRect().height,color:getComputedStyle(e).color,background:getComputedStyle(e).backgroundColor})),
    textSize:getComputedStyle(document.querySelector('.article')).fontSize
  }));
  assert.ok(result.documentWidth<=result.width+1, label+' scorrimento orizzontale: '+JSON.stringify(result));
  assert.ok(result.buttons.every(b=>b.height>=55.5), label+' altezza pulsanti');
  assert.ok(result.buttons.every(b=>b.color==='rgb(255, 255, 255)'), label+' testo bianco pulsanti');
  record(label, result);
}

(async()=>{
  let browser;
  try{
    await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
    const origin='http://127.0.0.1:'+server.address().port;
    const base=origin+'/Per-Me/';
    browser=await chromium.launch({headless:true,...(process.env.PERME_BROWSER_EXECUTABLE?{executablePath:process.env.PERME_BROWSER_EXECUTABLE}:process.env.PERME_BROWSER_CHANNEL?{channel:process.env.PERME_BROWSER_CHANNEL}:{})});
    const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
    await context.route('**/*',route=>route.request().url().startsWith(origin) ? route.continue() : route.abort());
    await context.grantPermissions(['clipboard-read','clipboard-write'],{origin});
    const page=await context.newPage();
    const errors=[];page.on('pageerror',error=>errors.push(String(error)));
    assert.equal((await page.goto(base+file)).status(),200);
    await page.locator('.perme-lettura').waitFor({state:'visible'});
    await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
    const accessibility=await page.evaluate(async()=>{
      const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
      return result.violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))}));
    });
    assert.deepEqual(accessibility,[],'Controllo automatico accessibilità della guida');
    record('Accessibilità automatizzata axe WCAG',{violations:0,notACertification:true});
    assert.equal(await page.locator('h1').count(),1);
    assert.equal(await page.locator('section.lab').count(),12);
    assert.equal(await page.locator('h3').filter({hasText:/^Lezione /}).count(),36);
    assert.equal(await page.locator('[data-copy]').count(),23);
    const missing=await page.locator('a[href^="#"]').evaluateAll(links=>links.filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash));
    assert.deepEqual(missing,[]);
    record('Contenuto completo e indice navigabile',{labs:12,lessons:36,instructions:23});
    for(const width of [320,390,1280]){
      await page.setViewportSize({width,height:900});await checkLayout(page,'Layout '+width+'px');
      await page.locator('h1').scrollIntoViewIfNeeded();
      await page.screenshot({path:path.join(output,'guida-'+width+'.png')});
    }
    await page.setViewportSize({width:320,height:900});
    assert.equal(await page.locator('#bigger-text').isVisible(),false);
    for(let i=0;i<4;i++)await page.getByRole('button',{name:'Ingrandisci la dimensione del testo',exact:true}).click();
    assert.ok(parseFloat(await page.locator('.article').evaluate(e=>getComputedStyle(e).fontSize))>=43.9);
    await checkLayout(page,'Comando condiviso: corpo del testo al 200% su 320px');
    await page.getByRole('button',{name:'Normale: ripristina la dimensione iniziale del testo',exact:true}).click();
    // Se il componente condiviso non è disponibile, restano utilizzabili i comandi locali.
    await page.locator('.perme-lettura').evaluate(e=>e.remove());
    for(let i=0;i<4;i++)await page.locator('#bigger-text').click();
    assert.equal(await page.locator('.article').evaluate(e=>getComputedStyle(e).fontSize),'30px');
    await checkLayout(page,'Testo a 30px su 320px');
    await page.locator('body').evaluate(e=>e.style.setProperty('--reading-size','44px'));
    await checkLayout(page,'Testo al 200% su 320px');
    await page.locator('body').evaluate(e=>e.style.setProperty('--reading-size','22px'));
    for(const button of await page.locator('[data-copy]').all()){
      const id=await button.getAttribute('data-copy');
      const expected=await page.locator('#'+id).textContent();
      await button.click();
      await page.waitForFunction(()=>document.querySelector('#course-status').textContent.startsWith('Istruzione copiata'));
      assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),expected);
    }
    record('Copia negli appunti reali del browser',{instructions:23});
    const answer=page.locator('details.answer').first();
    if(await answer.evaluate(e=>e.open))await answer.locator('summary').click();
    await answer.locator('summary').click();
    assert.equal(await answer.getAttribute('open'),'');
    record('Soluzione espandibile',{nativeDetails:true});
    const done=page.locator('[data-done]').last();await done.click();
    await page.reload();assert.equal(await done.getAttribute('aria-pressed'),'true');
    assert.match(await page.locator('#progress-text').innerText(),/su 12\.$/);
    assert.ok((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).done.length===1);
    await page.locator('.course-navigation a[href^="#laboratorio-"]').nth(11).click();
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).last,key);
    await page.reload();await page.locator('#resume-reading').click();
    assert.equal(await page.evaluate(()=>document.activeElement.closest('section.lab').id),saved);
    await page.locator('#reset-progress').click();
    assert.deepEqual((await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)).done,[]);
    record('Completamento, salvataggio, ripresa e azzeramento',{persistent:true});
    await page.goto(base+file);
    await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').textContent(),'Vai al contenuto');
    await page.keyboard.press('Enter');assert.equal(new URL(page.url()).hash,'#contenuto');
    record('Tastiera e salto al contenuto',{pass:true});
    for(const name of ['Per-Me-manuale-agenti-AI.pdf','Per-Me-manuale-agenti-AI.docx','agenti-ai-avviso-esercizio.txt','agenti-ai-esempio-svolto.zip']){
      const response=await context.request.get(base+'download/'+name);assert.equal(response.status(),200);assert.ok((await response.body()).length>100);
      assert.equal(await page.locator('a[href="download/'+name+'"]').count(),1);
    }
    record('Download PDF, Word e materiali di esercizio',{count:4});
    const app=await context.newPage();await app.goto(base+'app/');
    await app.waitForFunction(()=>{try{return JSON.parse(localStorage.getItem('perme-app-offline-20261014')).guides.some(g=>g.path==='agenti-ai-incarichi-risultati.html')}catch{return false}},null,{timeout:120000});
    await app.locator('#search').fill('Agenti AI: dal primo incarico');
    await app.locator('.guide-card').filter({hasText:'Agenti AI: dal primo incarico al risultato controllato'}).click();
    assert.equal(await app.locator('#reader-content h3').filter({hasText:/^Lezione /}).count(),36);
    assert.equal(await app.locator('#reader-content pre').count(),23);
    const content=await app.locator('#reader-content').innerText();
    await app.evaluate(()=>navigator.serviceWorker.ready);
    await app.waitForFunction(()=>!!navigator.serviceWorker.controller);
    await context.setOffline(true);await app.reload({waitUntil:'domcontentloaded'});
    // L'app riapre direttamente la guida indicata nell'hash, anche senza rete.
    await app.locator('#reader-title').waitFor({state:'visible'});
    assert.equal(await app.locator('#reader-title').innerText(),'Agenti AI: dal primo incarico al risultato controllato');
    assert.equal(await app.locator('#reader-content').innerText(),content);
    assert.match(await app.locator('#reader-warning').innerText(),/offline/i);
    record('Nuova guida sincronizzata e riaperta nella PWA senza rete',{lessons:36,instructions:23,identicalText:true});
    assert.deepEqual(errors,[]);record('Nessun errore JavaScript nella guida',{count:0});
    await context.close();
  }catch(error){report.errors.push(String(error.stack||error));process.exitCode=1;
  }finally{
    if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));
    fs.writeFileSync(path.join(root,'monitoraggio/ultimo-collaudo-agenti-ai.json'),JSON.stringify(report,null,2)+'\n');
    console.log(JSON.stringify(report,null,2));
  }
})();
