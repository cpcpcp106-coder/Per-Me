/* QA indipendente Instagram -> sito, sul checkout corrente.
 * Ogni richiesta viene servita dai file locali o da risposte simulate.
 * DNS esterno disabilitato: nessun contatore reale viene letto o incrementato.
 * La prova offline finale usa il service worker reale su un server locale.
 * Compatibile con Node 22/24. PERME_QA_REPORT permette un report fuori dal repo.
 */
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const { chromium } = require('playwright');

const ROOT = path.resolve(__dirname, '..');
const ORIGIN = 'https://cpcpcp106-coder.github.io';
const BASE = ORIGIN + '/Per-Me/';
const COUNTER_HOST = 'countapi.mileshilliard.com';
const D1_HOST='perme-contatori-produzione.cpcpcp106.workers.dev';
const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'..','_counter_backend/history/cumulative-baseline-20261213.json'),'utf8')).baseline;

const VISITS = 'perme-visite-dal-20261018-43bcc26da793';
const INSTAGRAM = 'perme-origine-instagram-dal-20261120-43bcc26da793';
const DETAILS = {
  profile: 'perme-instagram-profilo-dal-20261211-43bcc26da793',
  story: 'perme-instagram-storia-dal-20261211-43bcc26da793',
  channel: 'perme-instagram-canale-dal-20261212-43bcc26da793'
};
const DESTINATIONS = {
  'instagram-spesa': 'strumenti/costo-spesa-settimanale.html',
  'instagram-risparmio': 'spendere-meno-vivere-meglio.html',
  'instagram-agenti-ai': 'agenti-ai-incarichi-risultati.html',
  'instagram-agenda': 'agenda-personale.html',
  'instagram-lettere': 'un-passo-alla-volta.html',
  'instagram-menu': 'menu-mediterraneo-14-20-dicembre-2026.html',
  'instagram-offline': 'per-me-guide-offline-cerca-preferiti.html',
  'instagram-aiutami': 'aiutami-ad-aiutarti.html'
};
const EVENTS = [...Object.keys(DESTINATIONS), 'spesa-calcolo-valido', 'spesa-calcolo-esempio'];
const ACTIONS = Object.fromEntries(EVENTS.map(event =>
  [event, 'perme-azione-' + event + '-dal-20261212-43bcc26da793']));
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript',
  '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.pdf': 'application/pdf' };
const checks = [];
const network = { mockHits: 0, mockReads: 0, blockedExternal: 0 };
let browser;

function localFile(pathname) {
  if (!pathname.startsWith('/Per-Me/')) return null;
  let file = path.resolve(ROOT, decodeURIComponent(pathname.slice('/Per-Me/'.length)));
  if (pathname.endsWith('/')) file = path.join(file, 'index.html');
  return file.startsWith(ROOT + path.sep) ? file : null;
}
const count = (t, key) => t.hits.filter(hit => hit.key === key).length;
const actionCount = t => t.hits.filter(hit => Object.values(ACTIONS).includes(hit.key)).length;
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
async function until(predicate, message) {
  for (let i = 0; i < 80; i++) {
    if (predicate()) return;
    await pause(25);
  }
  assert.ok(predicate(), message);
}
async function check(name, run) {
  try {
    const details = await run();
    checks.push({ name, pass: true, ...(details ? { details } : {}) });
    console.log('PASS ' + name);
  } catch (error) {
    checks.push({ name, pass: false, error: String(error.stack || error) });
    console.error('FAIL ' + name + ': ' + error.message);
  }
}
async function virtualContext(options = {}) {
  const ctx = await browser.newContext({ viewport: { width: options.width || 390, height: 844 },
    isMobile: true, hasTouch: true, serviceWorkers: 'block', userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  // Lettore simulato: il router sotto intercetta tutte le scritture.
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  const t = { ctx, hits: [], reads: [], blocked: [], values: new Map(), missing: new Set(), failReads: false };
  await ctx.addInitScript(() => {
    // Orologio deterministico, avanzabile senza aspettare trenta minuti.
    const epoch = Date.UTC(2026, 11, 12, 9);
    Date.now = () => epoch + Number(sessionStorage.getItem('__qa_clock_offset') || 0);
  });
  if (options.standalone) await ctx.addInitScript(() => {
    const original = window.matchMedia.bind(window);
    window.matchMedia = query => query === '(display-mode: standalone)'
      ? { matches: true, media: query, addEventListener() {}, removeEventListener() {} }
      : original(query);
  });
  if (options.owner === 'local') await ctx.addInitScript(() => {
    localStorage.setItem('per-me-non-contare-questo-browser', '1');
  });
  if (options.owner === 'cookie') await ctx.addCookies([{ name: 'perme_no_count', value: '1',
    domain: 'cpcpcp106-coder.github.io', path: '/Per-Me/', secure: true, sameSite: 'Lax' }]);
  if (options.blockLocalStorage || options.blockAllStorage) await ctx.addInitScript(all => {
    Object.defineProperty(window, 'localStorage', { configurable: true,
      get() { throw new DOMException('QA storage blocked', 'SecurityError'); } });
    if (all) Object.defineProperty(window, 'sessionStorage', { configurable: true,
      get() { throw new DOMException('QA storage blocked', 'SecurityError'); } });
    // L'orologio non deve dipendere dal sessionStorage nel caso di storage negato.
    Date.now = () => Date.UTC(2026, 11, 12, 9);
  }, !!options.blockAllStorage);
  await ctx.route('**/*', async route => {
    const request = route.request(), url = new URL(request.url());
    if(url.hostname===D1_HOST){
      const headers={'Access-Control-Allow-Origin':ORIGIN,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
      if(request.method()==='OPTIONS')return route.fulfill({status:200,headers,body:''});
      if(url.pathname==='/v1/counts'&&request.method()==='GET'){
        if(t.failReads)return route.fulfill({status:503,headers,json:{error:'QA'}});
        const counts=Object.fromEntries((url.searchParams.getAll('metric').length?url.searchParams.getAll('metric'):Object.keys(baseline)).map(k=>[k,t.values.get('d1:'+k)??0]));
        network.mockReads++;
        return route.fulfill({status:200,headers,json:{series:'nuova-v1',...(url.searchParams.getAll('metric').some(key=>key.endsWith('-v1'))?{activityVersion:'attivita-v1'}:{}),counts}});
      }
      assert.equal(url.pathname,'/v1/events');assert.equal(request.method(),'POST');
      const event=JSON.parse(request.postData());
      const validId=/^\d{13}:[0-9a-f-]{36}$/.test(event.id);
      assert.ok(validId,'Identificativo evento');
      let keys=[];
      if(event.type==='visit'){
        keys=[VISITS,event.source==='instagram'?INSTAGRAM:'logical-source-'+event.source];
        if(event.source==='instagram'&&Object.hasOwn(DETAILS,event.medium))keys.push(DETAILS[event.medium]);
      }else if(event.type==='active-visit')keys=['visite-attive-v1','attive-'+event.source+'-v1'];
      else if(event.type==='interaction'&&Object.hasOwn(ACTIONS,event.action))keys=[ACTIONS[event.action]];
      else throw Error('Evento inatteso: '+JSON.stringify(event));
      // Le voci di hits sono incrementi logici di una singola richiesta atomica.
      // Il test del trasporto e delle ricevute è separato.
      for(const key of keys){
        t.hits.push({key,url:request.url(),method:request.method(),postData:request.postData(),headers:request.headers()});
        t.values.set(key,(t.values.get(key)||0)+1);
      }
      network.mockHits++;
      return route.fulfill({status:200,headers,json:{accepted:true,id:event.id,series:'nuova-v1'}});
    }
    const counter = url.hostname === COUNTER_HOST &&
      /^\/api\/v1\/(hit|get)\/[^/]+$/.test(url.pathname);
    if (counter) {
      const [, operation, encoded] = url.pathname.match(/^\/api\/v1\/(hit|get)\/([^/]+)$/);
      const key = decodeURIComponent(encoded);
      const record = { key, url: request.url(), method: request.method(),
        postData: request.postData(), headers: request.headers() };
      const headers = { 'Access-Control-Allow-Origin': ORIGIN, 'Cache-Control': 'no-store' };
      if (operation === 'hit') {
        t.hits.push(record); network.mockHits++;
        const value = (t.values.get(key) || 0) + 1; t.values.set(key, value);
        return route.fulfill({ status: 200, contentType: 'application/json', headers,
          body: JSON.stringify({ key, value }) });
      }
      t.reads.push(record); network.mockReads++;
      const status = t.failReads ? 503 : t.missing.has(key) ? 404 : 200;
      return route.fulfill({ status, contentType: 'application/json', headers,
        body: JSON.stringify(status === 200 ? { value: t.values.has(key) ? t.values.get(key) : 17 } : status===404 ? {error:"Key not found"} : {}) });
    }
    if (url.hostname === 'static.cloudflareinsights.com') {
      network.blockedExternal++;
      return route.fulfill({ status: 200, contentType: 'application/javascript', body: '/* QA: beacon neutralizzato */' });
    }
    if (url.origin === ORIGIN) {
      const file = localFile(url.pathname);
      if (file && fs.existsSync(file) && fs.statSync(file).isFile()) return route.fulfill({
        status: 200, contentType: MIME[path.extname(file)] || 'application/octet-stream',
        headers: { 'Cache-Control': 'no-store' }, body: fs.readFileSync(file) });
      return route.fulfill({ status: 404, contentType: 'text/plain', body: 'QA: file locale assente' });
    }
    t.blocked.push(url.origin); network.blockedExternal++;
    return route.abort('blockedbyclient');
  });
  return t;
}
async function withContext(options, run) {
  const t = await virtualContext(options);
  try { return await run(t); } finally { await t.ctx.close(); }
}
async function entry(t, medium = 'profile', tail = '') {
  const page = await t.ctx.newPage();
  const response = await page.goto(BASE + 'instagram.html?utm_source=instagram&utm_medium=' + medium + tail,
    { waitUntil: 'load' });
  assert.equal(response.status(), 200);
  await page.waitForFunction(() => window.PerMeAnalytics?.trackInteraction);
  return page;
}
async function calculator(t) {
  const page = await t.ctx.newPage();
  await page.goto(BASE + DESTINATIONS['instagram-spesa'] + '?utm_source=instagram&utm_medium=story',
    { waitUntil: 'load' });
  await page.waitForFunction(() => window.PerMeAnalytics?.trackInteraction);
  return page;
}
async function realValues(page, { price = '2', quantity = '250', pack = '500', people = '2' } = {}) {
  await page.locator('#righe [data-key=nome]').first().fill('QA ingrediente privato ALFA-97621');
  await page.locator('#righe [data-key=prezzo]').first().fill(price);
  await page.locator('#righe [data-key=quantita]').first().fill(quantity);
  await page.locator('#righe [data-key=confezione]').first().fill(pack);
  await page.locator('#porzioni').fill(people);
  await page.locator('#fonte-prezzi').fill('QA fonte riservata BETA-84267 https://negozio.example/cliente-privato');
  await page.locator('#data-prezzi').fill('2026-12-12');
}
async function openDemo(page) {
  if ((await page.locator('#esempio-inventato').getAttribute('open')) === null) {
    await page.locator('#esempio-inventato summary').click();
  }
}
async function doubleText(page) {
  return page.evaluate(() => {
    const selectors = 'html,body,h1,h2,h3,h4,p,a,strong,span,label,input,select,button,summary,legend,output,li,figcaption';
    const values = [...document.querySelectorAll(selectors)].map(el =>
      [el, parseFloat(getComputedStyle(el).fontSize)]);
    // Misura prima tutti i font, evitando moltiplicazioni ricorsive per ereditarietà.
    for (const [el, size] of values) el.style.setProperty('font-size', (size * 2) + 'px', 'important');
    return values.length;
  });
}
async function noOverflow(page, selector) {
  const geometry = await page.locator(selector).evaluateAll(nodes => ({
    viewport: innerWidth, width: document.documentElement.scrollWidth,
    boxes: nodes.map(el => { const r = el.getBoundingClientRect(); return {
      left: r.left, right: r.right, width: r.width, height: r.height,
      clientWidth: el.clientWidth, scrollWidth: el.scrollWidth
    }; })
  }));
  assert.ok(geometry.width <= geometry.viewport + 1, JSON.stringify(geometry));
  assert.ok(geometry.boxes.length > 0);
  for (const box of geometry.boxes) {
    assert.ok(box.left >= -1 && box.right <= geometry.viewport + 1, JSON.stringify(box));
    assert.ok(box.width >= 44 && box.height >= 48, JSON.stringify(box));
    assert.ok(box.scrollWidth <= box.clientWidth + 1, JSON.stringify(box));
  }
  return { width: geometry.viewport, controls: geometry.boxes.length };
}
function safeHit(record) {
  assert.equal(record.method,'POST');
  assert.equal(record.headers.referer,undefined);assert.equal(record.headers.cookie,undefined);
  const url=new URL(record.url);assert.equal(url.hostname,D1_HOST);assert.equal(url.pathname,'/v1/events');
  assert.equal(url.search,'');
  const event=JSON.parse(record.postData);
  assert.match(event.id,/^\d{13}:[0-9a-f-]{36}$/);
  if(event.type==='visit')assert.ok(Object.keys(event).every(k=>['id','type','source','medium'].includes(k)));
  else if(event.type==='active-visit')assert.deepEqual(Object.keys(event).sort(),['id','source','type']);
  else if(event.type==='interaction')assert.deepEqual(Object.keys(event).sort(),['action','id','type']);
  else throw Error('Tipo inatteso');
  assert.ok(!/ALFA-97621|BETA-84267|cliente-privato|incoming_private/i.test(record.postData));
}

async function offlineApp() {
  const hits = [];
  let origin;
  const server = http.createServer((request, response) => {
    const url = new URL(request.url, origin || 'http://127.0.0.1');
    const end = (status, data, type) => { response.writeHead(status,
      { 'Content-Type': type || 'text/plain', 'Cache-Control': 'no-store' }); response.end(data); };
    if(url.pathname==='/__qa/v1/events'&&request.method==='POST'){
      let body='';request.on('data',chunk=>{body+=chunk;});request.on('end',()=>{
        const event=JSON.parse(body);hits.push(event);
        end(200,JSON.stringify({accepted:true,id:event.id,series:'nuova-v1'}),'application/json');
      });return;
    }
    const file = localFile(url.pathname);
    if (!file || !fs.existsSync(file) || !fs.statSync(file).isFile()) return end(404, '');
    let data = fs.readFileSync(file);
    if (file === path.join(ROOT, 'analytics.js')) data = data.toString()
      .replace("location.hostname !== 'cpcpcp106-coder.github.io'", "location.hostname !== '127.0.0.1'")
      .replaceAll('https://' + D1_HOST, origin + '/__qa');
    return end(200, data, MIME[path.extname(file)] || 'application/octet-stream');
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = 'http://127.0.0.1:' + server.address().port;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'allow', userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36' });
  await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  await ctx.route('**/*', route => new URL(route.request().url()).origin === origin
    ? route.continue() : route.abort('blockedbyclient'));
  try {
    const page = await ctx.newPage();
    await page.goto(origin + '/Per-Me/app/', { waitUntil: 'load' });
    await page.waitForFunction(() => navigator.serviceWorker.controller, undefined, { timeout: 15000 });
    const cached = await page.evaluate(async () => {
      const scripts = [...document.querySelectorAll('script[src]')].filter(s => /\/analytics\.js(?:\?|$)/.test(s.src));
      return Promise.all(scripts.map(async script => ({ src: script.src, cached: !!await caches.match(script.src) })));
    });
    assert.ok(cached.length > 0 && cached.every(item => item.cached), JSON.stringify(cached));
    const before = hits.length;
    await ctx.setOffline(true);
    // Chromium può ripristinare navigator.onLine al reload anche senza rete.
    // Imposta anche il segnale di sistema e verifica il blocco con una richiesta non in cache.
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.PerMeAnalytics?.trackInteraction);
    const cdp=await ctx.newCDPSession(page);
    await cdp.send('Network.enable');
    await cdp.send('Network.overrideNetworkState',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
    await page.waitForFunction(()=>navigator.onLine===false,undefined,{timeout:3000});
    assert.equal(await page.evaluate(()=>fetch('../analytics.js',{method:'HEAD',cache:'no-store'}).then(()=>true,()=>false)),false);
    assert.ok(await page.locator('h1').isVisible());
    assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('spesa-calcolo-valido')), false);
    await pause(100); assert.equal(hits.length, before);
    return { analyticsCached: cached.length, offlineHits: 0 };
  } finally {
    await ctx.close(); server.closeAllConnections?.();
    await new Promise(resolve => server.close(resolve));
  }
}

(async () => {
  browser = await chromium.launch({ headless: true,
    executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH || process.env.PERME_TEST_CHROME || undefined,
    args: ['--no-sandbox', '--disable-background-networking',
      '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost'] });
  try {
    await check('otto azioni, venti accessi e medium ammessi senza propagare input arbitrari', async () => {
      for (const medium of ['profile', 'story', 'channel', ' CHANNEL ', 'nonammesso']) {
        await withContext({}, async t => {
          const page = await entry(t, encodeURIComponent(medium),
            '&utm_campaign=incoming_private_campaign&utm_content=incoming_private_content&email=incoming_private_email');
          const links = await page.locator('a[data-instagram-guide]').evaluateAll(nodes => nodes.map(a => ({
            event: a.dataset.permeEvent || null, guide: a.dataset.instagramGuide, href: a.href
          })));
          assert.deepEqual(links.map(l=>l.guide).sort(), ["agenda", "agenti_ai", "aiutami", "brandolini", "capodanno", "carburanti_fvg", "dolore_cronico", "emozioni_digitali", "epifania", "lettere", "menu", "menu_prossimo", "offline", "prefermenti", "risparmio", "screening", "spesa", "telefono", "tutte_le_guide", "umami"]);
          const campaigns={prefermenti:'prefermenti',umami:'umami',screening:'screening2027',epifania:'epifania2027',carburanti_fvg:'carburanti_fvg',brandolini:'brandolini',capodanno:'capodanno2027',emozioni_digitali:'emozioni20261216',dolore_cronico:'dolorecronico20261216'};
          assert.deepEqual(links.filter(a => a.event).map(a => a.event).sort(), Object.keys(DESTINATIONS).sort());
          const expectedMedium = ['profile', 'story', 'channel'].includes(medium.trim().toLowerCase())
            ? medium.trim().toLowerCase() : 'profile';
          for (const link of links) {
            const url = new URL(link.href), file = localFile(url.pathname);
            assert.equal(url.origin, ORIGIN); assert.ok(file && fs.existsSync(file), link.href);
            assert.equal(url.searchParams.get('utm_source'), 'instagram');
            assert.equal(url.searchParams.get('utm_medium'), expectedMedium);
            assert.equal(url.searchParams.get('utm_campaign'), campaigns[link.guide] || 'instagram_perme_20261212');
            assert.equal(url.searchParams.get('utm_content'), link.guide);
            assert.equal(url.searchParams.has('email'), false);
          }
          assert.equal(actionCount(t), 0, 'un caricamento non è una scelta');
        });
      }
      return { media: 5, destinations: 20 };
    });
    for (const width of [320, 390]) await check('scelte mobili e testo realmente raddoppiato ' + width, () =>
      withContext({ width }, async t => {
        const page = await entry(t);
        await noOverflow(page, 'a[data-instagram-guide]');
        const fontBefore = await page.locator('[data-perme-event] strong').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize));
        await doubleText(page);
        assert.ok(await page.locator('[data-perme-event] strong').first().evaluate(el => parseFloat(getComputedStyle(el).fontSize)) >= fontBefore * 1.99);
        return noOverflow(page, 'a[data-instagram-guide]');
      }));
    await check('tastiera: focus visibile e apertura reale dello strumento', () => withContext({}, async t => {
      const page = await entry(t, 'channel');
      let found = false;
      for (let i = 0; i < 35; i++) {
        await page.keyboard.press('Tab');
        if (await page.evaluate(() => document.activeElement?.dataset.permeEvent === 'instagram-spesa')) { found = true; break; }
      }
      assert.ok(found, 'scelta non raggiungibile con Tab');
      const focus = await page.locator('[data-perme-event="instagram-spesa"]').evaluate(el => {
        const style = getComputedStyle(el); return { outline: style.outlineStyle, width: parseFloat(style.outlineWidth) };
      });
      assert.ok(focus.outline !== 'none' && focus.width >= 2);
      const navigation = page.waitForNavigation({ waitUntil: 'domcontentloaded' });
      await page.keyboard.press('Enter'); assert.equal((await navigation).status(), 200);
      assert.equal(new URL(page.url()).pathname, '/Per-Me/' + DESTINATIONS['instagram-spesa']);
      assert.equal(new URL(page.url()).searchParams.get('utm_medium'), 'channel');
      await until(() => count(t, ACTIONS['instagram-spesa']) === 1, 'scelta da tastiera non conteggiata');
    }));
    await check('tutte le otto scelte si aprono e non duplicano la visita', () => withContext({}, async t => {
      const page = await entry(t, 'channel');
      for (const [event, destination] of Object.entries(DESTINATIONS)) {
        if (!page.url().includes('/instagram.html')) await page.goto(BASE + 'instagram.html?utm_source=instagram&utm_medium=channel');
        const navigation = page.waitForNavigation({ waitUntil: 'domcontentloaded' });
        await page.locator('[data-perme-event="' + event + '"] strong').click();
        assert.equal((await navigation).status(), 200);
        assert.equal(new URL(page.url()).pathname, '/Per-Me/' + destination);
        assert.equal(new URL(page.url()).searchParams.get('utm_medium'), 'channel');
        await until(() => count(t, ACTIONS[event]) === 1, 'evento mancante: ' + event);
      }
      assert.equal(count(t, VISITS), 1); assert.equal(count(t, INSTAGRAM), 1);
      assert.equal(count(t, DETAILS.channel), 1); assert.equal(actionCount(t), 8);
      return { choices: 8, visits: count(t, VISITS), actions: actionCount(t) };
    }));
    await check('profilo, Storie e canale sono sottoinsiemi della stessa provenienza', async () => {
      for (const medium of Object.keys(DETAILS)) await withContext({}, async t => {
        await entry(t, medium); await until(() => count(t, DETAILS[medium]) === 1, 'dettaglio mancante');
        assert.equal(count(t, VISITS), 1); assert.equal(count(t, INSTAGRAM), 1);
        for (const other of Object.keys(DETAILS).filter(m => m !== medium)) assert.equal(count(t, DETAILS[other]), 0);
      });
    });
    await check('deduplica per azione e browser, indipendente dalla visita, con scadenza a trenta minuti', () => withContext({}, async t => {
      const page = await entry(t);
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), true);
      await until(() => count(t, ACTIONS['instagram-spesa']) === 1, 'primo evento assente');
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), false);
      await page.reload({ waitUntil: 'load' });
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), false);
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), true);
      await page.evaluate(() => sessionStorage.setItem('__qa_clock_offset', '1799999'));
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), false);
      await page.evaluate(() => sessionStorage.setItem('__qa_clock_offset', '1800001'));
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), true);
      await until(() => count(t, ACTIONS['instagram-spesa']) === 2, 'evento dopo trenta minuti assente');
      assert.equal(count(t, VISITS), 1);
      await page.reload({ waitUntil: 'load' }); await until(() => count(t, VISITS) === 2, 'nuova visita dopo trenta minuti assente');
    }));
    await check('whitelist chiusa: token sconosciuti, proprietà prototype e payload non vengono inviati', () => withContext({}, async t => {
      await t.ctx.addCookies([{ name: 'qa_private_cookie', value: 'ALFA-97621',
        domain: COUNTER_HOST, path: '/', secure: true, sameSite: 'None' }]);
      const page = await entry(t);
      const before = t.hits.length;
      const invalid = await page.evaluate(() => ['', null, {}, 'toString', 'constructor', '__proto__',
        'instagram-spesa?email=incoming_private_email', 'nuovo-evento-non-autorizzato'].map(value =>
        window.PerMeAnalytics.trackInteraction(value)));
      assert.ok(invalid.every(value => value === false)); await pause(100); assert.equal(t.hits.length, before);
      await page.evaluate(() => { const button = document.createElement('button'); button.id = 'qa-unknown';
        button.dataset.permeEvent = 'nome-libero-incoming_private'; button.textContent = 'QA evento sconosciuto';
        document.querySelector('main').append(button); });
      await page.locator('#qa-unknown').click(); await pause(100); assert.equal(t.hits.length, before);
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-lettere',
        { nome: 'ALFA-97621', fonte: 'BETA-84267' })), true);
      await until(() => count(t, ACTIONS['instagram-lettere']) === 1, 'evento ammesso assente');
      for (const hit of t.hits) safeHit(hit);
    }));
    await check('le scelte sintetiche nel DOM non diventano interazioni utente', () => withContext({}, async t => {
      const page = await entry(t);
      await page.evaluate(() => {
        const button = document.createElement('button'); button.id = 'qa-trusted-choice';
        button.dataset.permeEvent = 'instagram-spesa'; button.textContent = 'QA scelta riconosciuta';
        document.querySelector('main').append(button); button.click();
      });
      await pause(100); assert.equal(count(t, ACTIONS['instagram-spesa']), 0,
        'HTMLElement.click() è sintetico e non deve produrre una scelta utente');
      await page.locator('#qa-trusted-choice').click();
      await until(() => count(t, ACTIONS['instagram-spesa']) === 1,
        'il successivo click reale deve essere contato');
    }));
    await check('demo inventata: 0,50 euro e 1,00 euro, dati reali intatti e focus sul risultato', () => withContext({}, async t => {
      const page = await calculator(t); await realValues(page);
      const readForm = () => page.locator('#f input,#f select').evaluateAll(nodes => nodes.map(el => [el.id, el.value]));
      const before = await readForm(); assert.equal(await page.evaluate(() => window.PerMeSpesaUltimoRisultato()), null);
      await openDemo(page); await page.locator('#prova-esempio').click();
      assert.match(await page.locator('#consumo-esempio').innerText(), /0,50\s*€/);
      assert.match(await page.locator('#cassa-esempio').innerText(), /1,00\s*€/);
      assert.match(await page.locator('#consumo-esempio').innerText(), /inventato/i);
      assert.deepEqual(await readForm(), before); assert.equal(await page.evaluate(() => window.PerMeSpesaUltimoRisultato()), null);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'risultato-esempio');
      await until(() => count(t, ACTIONS['spesa-calcolo-esempio']) === 1, 'demo non conteggiata');
      assert.equal(count(t, ACTIONS['spesa-calcolo-valido']), 0);
      await page.locator('#f button[type=submit]').click();
      await until(() => count(t, ACTIONS['spesa-calcolo-valido']) === 1, 'calcolo reale non conteggiato');
      assert.match(await page.locator('#totale').innerText(), /0,50\s*€/);
      assert.match(await page.locator('#cassa').innerText(), /1,00\s*€/);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'risultato');
      await page.locator('#f button[type=submit]').click(); await pause(100);
      assert.equal(count(t, ACTIONS['spesa-calcolo-valido']), 1);
      for (const hit of t.hits) safeHit(hit);
    }));
    await check('submit vuoti, quantità zero, prezzo negativo e persone non valide non diventano calcoli validi', () => withContext({}, async t => {
      const page = await calculator(t); const submit = page.locator('#f button[type=submit]');
      await submit.click(); await pause(80); assert.equal(count(t, ACTIONS['spesa-calcolo-valido']), 0);
      await realValues(page, { quantity: '0' }); await submit.click();
      assert.match(await page.locator('#totale').innerText(), /Controlla/);
      await realValues(page, { price: '-1' }); await submit.click();
      assert.equal(await page.locator('#righe [data-key=prezzo]').first().evaluate(el => el.validity.rangeUnderflow), true);
      for (const people of ['0', '21', '1.5']) { await realValues(page, { people }); await submit.click(); }
      await pause(100); assert.equal(count(t, ACTIONS['spesa-calcolo-valido']), 0);
    }));
    await check('eventi sintetici non registrano demo o calcoli utente', () => withContext({}, async t => {
      const page = await calculator(t); await realValues(page); await openDemo(page);
      await page.evaluate(() => { document.getElementById('prova-esempio').click();
        document.getElementById('f').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
      await pause(100); assert.equal(actionCount(t), 0);
      await page.locator('#prova-esempio').click(); await page.locator('#f button[type=submit]').click();
      await until(() => count(t, ACTIONS['spesa-calcolo-esempio']) === 1 && count(t, ACTIONS['spesa-calcolo-valido']) === 1,
        'i successivi eventi reali devono essere registrati');
    }));
    for (const width of [320, 390]) await check('calcolatore mobile e testo raddoppiato ' + width, () => withContext({ width }, async t => {
      const page = await calculator(t); await openDemo(page); await doubleText(page);
      await noOverflow(page, '#f input,#f select,#f button,#prova-esempio');
      await page.getByRole('link', { name: /Vai al calcolatore/ }).click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'f');
    }));
    for (const owner of ['cookie', 'local', 'query']) await check('proprietario escluso: ' + owner, () => withContext({ owner }, async t => {
      const page = await entry(t, 'profile', owner === 'query' ? '&perme_escludimi=1' : '');
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-spesa')), false);
      await page.locator('[data-perme-event="instagram-spesa"]').click();
      await realValues(page); await openDemo(page); await page.locator('#prova-esempio').click();
      await page.locator('#f button[type=submit]').click(); await pause(100); assert.equal(t.hits.length, 0);
    }));
    await check('offline: demo e calcolo funzionano senza azioni accodate o inviate', () => withContext({}, async t => {
      const page = await calculator(t); await realValues(page); await openDemo(page);
      await until(() => count(t, VISITS) === 1, 'visita iniziale assente'); const before = t.hits.length;
      await t.ctx.setOffline(true); assert.equal(await page.evaluate(() => navigator.onLine), false);
      await page.locator('#prova-esempio').click(); await page.locator('#f button[type=submit]').click();
      assert.match(await page.locator('#totale').innerText(), /0,50\s*€/);
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), false);
      await t.ctx.setOffline(false); await pause(150); assert.equal(t.hits.length, before);
    }));
    await check('standalone: nessuna visita o interazione browser', () => withContext({ standalone: true }, async t => {
      const page = await entry(t, 'channel');
      assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), false);
      await page.locator('[data-perme-event="instagram-spesa"]').click(); await realValues(page);
      await openDemo(page); await page.locator('#prova-esempio').click(); await page.locator('#f button[type=submit]').click();
      await pause(100); assert.equal(t.hits.length, 0);
    }));
    await check('fallback sessione deduplica; senza archivi non invia azioni', async () => {
      await withContext({ blockLocalStorage: true }, async t => {
        const page = await entry(t); assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), true);
        await until(() => count(t, ACTIONS['instagram-agenda']) === 1, 'fallback sessione assente');
        await page.reload({ waitUntil: 'load' });
        assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), false);
      });
      await withContext({ blockAllStorage: true }, async t => {
        const page = await entry(t); assert.equal(await page.evaluate(() => window.PerMeAnalytics.trackInteraction('instagram-agenda')), false);
        await pause(100); assert.equal(actionCount(t), 0);
      });
    });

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
    await check('regressione offline con service worker reale e analytics corrente in cache', offlineApp);
    await check('isolamento: fornitore simulato e destinazione esterna non ammessa bloccata', () => withContext({}, async t => {
      const page = await entry(t);
      const result = await page.evaluate(async () => {
        const simulated = await fetch('https://countapi.mileshilliard.com/api/v1/hit/qa-never-production',
          { credentials: 'omit', referrerPolicy: 'no-referrer' }).then(response => response.json());
        const blocked = await fetch('https://qa-network-must-be-blocked.example/never-send',
          { mode: 'no-cors' }).then(() => false, () => true);
        return { simulated, blocked };
      });
      assert.equal(result.simulated.key, 'qa-never-production'); assert.equal(result.simulated.value, 1);
      assert.equal(result.blocked, true); assert.ok(t.blocked.includes('https://qa-network-must-be-blocked.example'));
      assert.equal(count(t, 'qa-never-production'), 1);
      assert.ok(network.mockHits > 0 && network.mockReads > 0);
      return network;
    }));
  } finally { await browser.close(); }
  const report = { date: new Date().toISOString(), checkout: ROOT, checks, network,
    productionCountersContacted: false, pass: checks.every(item => item.pass) };
  if (process.env.PERME_QA_REPORT) fs.writeFileSync(process.env.PERME_QA_REPORT, JSON.stringify(report, null, 2));
  console.log('TOTAL ' + checks.filter(item => item.pass).length + '/' + checks.length + ' PASS; contatori reali mai contattati.');
  if (!report.pass) process.exitCode = 1;
})().catch(error => { console.error(error); process.exitCode = 1; });
