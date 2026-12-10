'use strict';
/* Test reali del percorso pubblicato: leggibilità, calcolatore e testi offline.
 * Usa Playwright e axe-core, già previsti dal collaudo browser del progetto.
 * PERME_CHROMIUM e PERME_AXE_PATH permettono dipendenze esterne al repository.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const {chromium} = require('playwright');
const axe = require(process.env.PERME_AXE_PATH || 'axe-core');
const root = path.resolve(__dirname, '..');
const files = ['spendere-meno-vivere-meglio.html', 'risparmio-telefono-internet.html', 'risparmio-spesa-una-due-persone.html', 'risparmio-bollette.html'];
const types = {'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.webmanifest':'application/manifest+json'};
const report = {checked_at_utc:new Date().toISOString(), scope:'Chromium Linux simulato; non certifica Samsung fisico o lettore schermo', checks:[], errors:[]};
const record = (name, details) => report.checks.push({name, result:'PASS', details});
const server = http.createServer((request, response) => {
  const url = new URL(request.url, 'http://localhost');
  let file = path.resolve(root, '.' + decodeURIComponent(url.pathname));
  if(file !== root && !file.startsWith(root + path.sep)){response.writeHead(403);return response.end();}
  if(fs.existsSync(file) && fs.statSync(file).isDirectory())file = path.join(file, 'index.html');
  if(!fs.existsSync(file)){response.writeHead(404);return response.end();}
  response.writeHead(200, {'Content-Type':types[path.extname(file)] || 'application/octet-stream'});
  fs.createReadStream(file).pipe(response);
});

async function buttonContrastChecks(browser, base, file){
  const context = await browser.newContext({viewport:{width:390,height:844}});
  await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await context.newPage();
  await page.goto(base+file, {waitUntil:'domcontentloaded'});
  // :visited viene nascosto da getComputedStyle per privacy. Riproduciamo quindi
  // l'intera cascata con un attributo della stessa specificita, senza modificare
  // il CSS sorgente o affidarci alla cronologia del browser di collaudo.
  await page.evaluate(() => {
    const sheets = [...document.styleSheets];
    const css = sheets.map(sheet => [...sheet.cssRules].map(rule => rule.cssText).join('\n')).join('\n');
    sheets.forEach(sheet => sheet.disabled = true);
    const copy = document.createElement('style');
    copy.textContent = css.replace(/:visited\b/g, '[data-qa-visited]').replace(/:link\b/g, ':not([data-qa-visited])');
    document.head.appendChild(copy);
    document.querySelectorAll('main .risparmio-button').forEach((button,index) => button.setAttribute('data-qa-button', String(index)));
  });
  await page.mouse.move(0,0);
  const cdp = await context.newCDPSession(page);
  await cdp.send('DOM.enable');
  await cdp.send('CSS.enable');
  const {root:documentRoot} = await cdp.send('DOM.getDocument');
  const buttons = page.locator('main .risparmio-button');
  const results = [];
  try{
    for(let index=0;index<await buttons.count();index++){
      const button = buttons.nth(index);
      const {nodeId} = await cdp.send('DOM.querySelector', {nodeId:documentRoot.nodeId,selector:'[data-qa-button="'+index+'"]'});
      const isLink = await button.evaluate(element => element.tagName==='A');
      for(const visited of isLink ? [false,true] : [false]){
        await button.evaluate((element,visited) => element.toggleAttribute('data-qa-visited', visited), visited);
        for(const [state,pseudos] of [['normal',[]],['hover',['hover']],['focus',['focus']],['focus-visible',['focus','focus-visible']],['active',['active']]]){
          await cdp.send('CSS.forcePseudoState', {nodeId,forcedPseudoClasses:pseudos});
          const value = await button.evaluate(element => {
            const rgba = text => {const a=text.match(/[\d.]+/g).map(Number);return [a[0],a[1],a[2],a.length>3?a[3]:1];};
            const blend=(foreground,background)=>foreground.slice(0,3).map((value,index)=>value*foreground[3]+background[index]*(1-foreground[3]));
            let background=[255,255,255];
            const chain=[];for(let node=element;node;node=node.parentElement)chain.unshift(node);
            for(const node of chain)background=blend(rgba(getComputedStyle(node).backgroundColor),background);
            const foreground=blend(rgba(getComputedStyle(element).color),background);
            const luminance=rgb=>rgb.map(v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4);}).reduce((sum,value,index)=>sum+value*[.2126,.7152,.0722][index],0);
            const a=luminance(foreground),b=luminance(background);
            const style=getComputedStyle(element);
            return {label:element.textContent.trim(),color:style.color,background:style.backgroundColor,ratio:(Math.max(a,b)+.05)/(Math.min(a,b)+.05),outline:style.outlineStyle,outlineWidth:parseFloat(style.outlineWidth)};
          });
          results.push({state,visitedSimulated:visited,...value});
          if(value.ratio<4.5){
            await button.scrollIntoViewIfNeeded();
            await button.screenshot({path:'/tmp/perme-risparmio-button-failure.png'});
          }
          assert.ok(value.ratio>=4.5,'Contrasto pulsante '+file+' '+JSON.stringify({state,visitedSimulated:visited,...value}));
          if(state==='focus-visible')assert.ok(value.outline!=='none'&&value.outlineWidth>=2,'Focus visibile: '+file+' '+value.label);
        }
      }
      await cdp.send('CSS.forcePseudoState', {nodeId,forcedPseudoClasses:[]});
    }
    record('contrasto_pulsanti_stati_'+file, {buttons:await buttons.count(),states:results.length,minRatio:Math.min(...results.map(result=>result.ratio)),visited:'Simulazione della cascata con attributo di pari specificita; non getComputedStyle del vero :visited'});
  }finally{await cdp.detach();await context.close();}
}

async function pageChecks(browser, base){
  const context = await browser.newContext({viewport:{width:390,height:844}});
  await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await context.newPage();
  const titles = new Map(), photos = new Map(), jsErrors = [];
  page.on('pageerror', error => jsErrors.push(String(error)));
  try{
    for(const file of files){
      const response = await page.goto(base + file, {waitUntil:'domcontentloaded'});
      assert.equal(response.status(), 200, file);
      const title = await page.locator('h1').innerText();
      titles.set(file, title);
      assert.equal(await page.locator('h1').count(), 1, file);
      assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'), 'https://cpcpcp106-coder.github.io/Per-Me/' + file);
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'index,follow');
      const photo = page.locator('main img').first();
      assert.ok(await photo.count() > 0, 'Foto editoriale: ' + file);
      await photo.scrollIntoViewIfNeeded();
      await photo.evaluate(image => image.decode());
      assert.ok((await photo.getAttribute('alt') || '').trim().length > 0, 'Alt foto: ' + file);
      photos.set(file, await photo.getAttribute('src'));
      const facebook = page.locator('main a[href="https://www.facebook.com/PerMeGuide/"]').first();
      assert.ok(await facebook.count() > 0, 'Pulsante Facebook: ' + file);
      assert.ok((await facebook.boundingBox()).height >= 56, 'Facebook minimo 56px: ' + file);
      await buttonContrastChecks(browser, base, file);
      for(const width of [320,390]){
        for(const scale of [1,2]){
          await page.setViewportSize({width,height:844});
          await page.goto(base + file, {waitUntil:'domcontentloaded'});
          await page.evaluate(scale => {
            document.querySelectorAll('details').forEach(detail => detail.open = true);
            if(scale === 2){const h=document.documentElement;h.style.setProperty('font-size', parseFloat(getComputedStyle(h).fontSize)*2+'px', 'important');}
          }, scale);
          const dimensions = await page.evaluate(() => ({width:innerWidth, scroll:document.documentElement.scrollWidth}));
          assert.ok(dimensions.scroll <= dimensions.width + 2, 'Scorrimento orizzontale: '+file+' '+width+' '+scale+' '+JSON.stringify(dimensions));
          record('reflow_'+file+'_'+width+'_'+scale, dimensions);
        }
      }
      await page.goto(base + file, {waitUntil:'domcontentloaded'});
      await page.setViewportSize({width:390,height:844});
      await page.addScriptTag({content:axe.source});
      const violations = await page.evaluate(async () => (await axe.run(document, {runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}})).violations.map(item => ({id:item.id,impact:item.impact,nodes:item.nodes.map(node=>node.target)})));
      assert.deepEqual(violations, [], 'axe: ' + file + ' ' + JSON.stringify(violations));
      record('pagina_foto_facebook_metadata_axe_'+file, {title,photo:photos.get(file),violations});
    }
    assert.equal(new Set(photos.values()).size, files.length, 'Ogni pagina deve avere una fotografia distinta');
    record('fotografie_distinte', Object.fromEntries(photos));
    assert.deepEqual(jsErrors, [], 'Errori JavaScript');
    await page.goto(base, {waitUntil:'domcontentloaded'});
    const home = page.locator('main a[href="spendere-meno-vivere-meglio.html"]').first();
    assert.ok(await home.count() > 0, 'La rubrica è raggiungibile dalla home');
    await home.click();
    assert.equal(new URL(page.url()).pathname, '/spendere-meno-vivere-meglio.html');
    for(const file of files.slice(1))assert.ok(await page.locator('main a[href="'+file+'"]').count() > 0, 'Guida raggiungibile dalla rubrica: ' + file);
    record('navigazione_home_rubrica_guide', files);
    return titles;
  }finally{await context.close();}
}

async function offlineChecks(browser, base, titles){
  const context = await browser.newContext({viewport:{width:390,height:844}});
  await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await context.newPage();
  try{
    await page.goto(base + 'app/', {waitUntil:'domcontentloaded'});
    await page.waitForFunction(() => !document.getElementById('refresh').disabled, undefined, {timeout:90000});
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('perme-app-offline-20261014') || 'null'));
    assert.ok(saved && Array.isArray(saved.guides), 'Guide sincronizzate nel lettore');
    for(const file of files){
      const guide = saved.guides.find(guide => guide.path === file);
      assert.ok(guide && guide.content.length > 200, 'Guida salvata: ' + file);
      assert.ok(guide.content.includes('https://'), 'Collegamenti conservati: ' + file);
    }
    await context.setOffline(true);
    await page.reload({waitUntil:'domcontentloaded'});
    for(const file of files){
      await page.locator('#search').fill(titles.get(file));
      await page.locator('.guide-card').filter({hasText:titles.get(file)}).first().click();
      assert.equal(await page.locator('#reader-title').innerText(), titles.get(file));
      const content = await page.locator('#reader-content').innerText();
      assert.ok(content.length > 200, 'Testo leggibile offline: ' + file);
      assert.ok(await page.locator('#reader-content a[href^="https://"]').count() > 0, 'Fonti/link visibili offline: ' + file);
      assert.equal(await page.locator('#reader-content #confronto-telefono, #reader-content input[id^="telefono-"]').count(), 0, 'Nessun calcolatore inattivo nel lettore: '+file);
      if(file==='risparmio-telefono-internet.html'){
        assert.match(content, /modulo interattivo non è disponibile nel lettore testuale/);
        assert.match(content, /134,12/);
        assert.ok(await page.locator('#reader-content a[href*="agcom.it"]').count()>0, 'Fonti AGCOM conservate offline');
      }
      await page.locator('#back').click();
    }
    record('lettore_offline_quattro_pagine', {saved:saved.guides.length,files,mode:'Sincronizzazione reale, rete disattivata e ricarica app'});
  }finally{await context.close();}
}

async function calculatorChecks(browser, base){
  const context = await browser.newContext({viewport:{width:390,height:844}});
  await context.route('**/*', route => route.request().url().startsWith(base) ? route.continue() : route.abort());
  const page = await context.newPage();
  const money = async id => (await page.locator('#'+id).innerText()).replace(/\s/g,'');
  try{
    await page.goto(base + 'risparmio-telefono-internet.html', {waitUntil:'domcontentloaded'});
    await page.locator('#telefono-esempio').click();
    assert.equal(await money('telefono-restare'), '264,00€');
    assert.equal(await money('telefono-cambiare'), '129,88€');
    assert.match(await money('telefono-differenza'), /134,12€/);
    assert.match(await page.locator('#telefono-stato').innerText(), /inventato/i);
    assert.equal(await page.locator('#telefono-risultato').evaluate(element => document.activeElement===element), true);
    const fill = async (name,value) => page.locator('#telefono-'+name).fill(String(value));
    await fill('promoMensile',6.99);
    await fill('promoMesi',6);
    assert.equal(await page.locator('#telefono-dati').isHidden(), true, 'Risultati precedenti nascosti dopo una modifica');
    await page.locator('#telefono-promoMesi').press('Enter');
    assert.equal(await money('telefono-cambiare'), '111,88€');
    assert.match(await money('telefono-differenza'), /152,12€/);
    record('comparatore_esempio_promo_tastiera', {attuale:264,nuovo:111.88,differenza:152.12});

    await fill('attualeRate',120);
    await fill('rateVecchieCambio',120);
    await page.locator('#confronto-telefono button[type=submit]').click();
    assert.equal(await money('telefono-restare'), '384,00€');
    assert.equal(await money('telefono-cambiare'), '231,88€');
    assert.match(await money('telefono-differenza'), /152,12€/);
    record('comparatore_rate_comuni', 'Le rate dovute in entrambi gli scenari non alterano la differenza');

    await fill('attualeExtra','');
    await page.locator('#confronto-telefono button[type=submit]').click();
    assert.match(await page.locator('#telefono-stato').innerText(), /provvisorio|vuot/i);
    await fill('attualeMensile','');
    await page.locator('#confronto-telefono button[type=submit]').click();
    assert.equal(await page.locator('#telefono-attualeMensile').evaluate(element => element.validity.valueMissing), true);
    assert.equal(await page.locator('#telefono-dati').isHidden(), true);
    await fill('attualeMensile',-1);
    assert.equal(await page.locator('#confronto-telefono').evaluate(form => form.checkValidity()), false);
    await fill('attualeMensile',22);
    await fill('promoMesi',13);
    assert.equal(await page.locator('#confronto-telefono').evaluate(form => form.checkValidity()), false);
    await fill('promoMesi',1.5);
    assert.equal(await page.locator('#confronto-telefono').evaluate(form => form.checkValidity()), false);
    await page.locator('#telefono-svuota').click();
    assert.equal(await page.locator('#telefono-dati').isHidden(), true);
    assert.equal(await page.locator('#telefono-attualeMensile').inputValue(), '');
    assert.equal(await page.locator('#telefono-attualeMensile').evaluate(element => document.activeElement===element), true);
    record('comparatore_validazione_svuotamento', 'Campi vuoti segnalati; obbligatori, negativi e mesi non validi impediscono risultati; reset e focus verificati');
  }finally{await context.close();}
}

async function run(){
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = 'http://127.0.0.1:' + server.address().port + '/';
  const browserOptions = process.env.PERME_CHROMIUM
    ? {executablePath:process.env.PERME_CHROMIUM}
    : process.env.PERME_BROWSER_CHANNEL ? {channel:process.env.PERME_BROWSER_CHANNEL} : {};
  const browser = await chromium.launch({headless:true, ...browserOptions, args:['--no-sandbox']});
  try{
    const titles = await pageChecks(browser, base);
    await calculatorChecks(browser, base);
    await offlineChecks(browser, base, titles);
  }catch(error){report.errors.push({message:String(error),stack:error.stack});process.exitCode=1;}
  finally{await browser.close();await new Promise(resolve => server.close(resolve));}
  report.status = report.errors.length ? 'FAIL' : 'PASS';
  console.log(JSON.stringify(report, null, 2));
}
run().catch(error => {console.error(error);server.close();process.exitCode=1;});
