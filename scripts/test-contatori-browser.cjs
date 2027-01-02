/* Test autonomo del tracciamento Per Me su sito pubblico.
 * Intercetta tutti gli /hit/ nel browser: NESSUNA visita/installazione reale
 * viene conteggiata da questa diagnostica.
 */
const { chromium }=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
require('node:child_process').execFileSync(process.execPath,
  ['--test',path.join(__dirname,'test-origini-contatori.cjs')],{stdio:'inherit'});
const analytics=fs.readFileSync(path.join(__dirname,'..','analytics.js'),'utf8');
const site='https://cpcpcp106-coder.github.io/Per-Me/';
const external=/^https:\/\/perme-contatori-produzione\.cpcpcp106\.workers\.dev\/v1\/events$/;
const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'..','_counter_backend/history/cumulative-baseline-20261213.json'),'utf8')).baseline;
const results=[];
function row(name,pass,details){results.push({name,pass,details});console.log((pass?'PASS':'FAIL')+' '+name+' '+JSON.stringify(details));}
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],
   executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined});
 try{
  async function contextWithMock(){
   const ctx=await browser.newContext({serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
   // Simulazione di lettore solo con endpoint di scrittura intercettati.
   await ctx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
   const hits=[];
   // Il collaudo NON deve inviare neppure eventi Cloudflare.
   await ctx.route('**/beacon.min.js*',route=>route.fulfill({
     status:200,contentType:'application/javascript',body:''
   }));
   await ctx.route('**/cdn-cgi/rum*',route=>route.abort());
   // Testa il codice del commit corrente, senza aspettare l'aggiornamento CDN.
   await ctx.route('**/analytics.js?*',route=>route.fulfill({
     status:200,contentType:'application/javascript',body:analytics
   }));
   await ctx.route(external,async route=>{
    const req=route.request(),headers={'Access-Control-Allow-Origin':'https://cpcpcp106-coder.github.io','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type','Cache-Control':'no-store'};
    if(req.method()==='OPTIONS')return route.fulfill({status:200,headers,body:''});
    if(req.method()!=='POST')throw Error('Metodo inatteso');
    const event=JSON.parse(req.postData());hits.push(event);
    await route.fulfill({status:200,contentType:'application/json',headers,body:JSON.stringify({accepted:true,id:event.id,series:'nuova-v1'})});
   });
   await ctx.route('**/api/v1/hit/**',route=>route.abort());
   return {ctx,hits};
  }
  async function awaitHits(arr,limit){
   for(let i=0;i<36&&arr.length<limit;i++)await new Promise(r=>setTimeout(r,250));
  }
  let t=await contextWithMock();
  const home=await t.ctx.newPage();
  const errors=[];
  home.on('pageerror',e=>errors.push(String(e)));
  const resp=await home.goto(site+'index.html?test-contatori-browser=1',{waitUntil:'domcontentloaded',timeout:35000});
  await awaitHits(t.hits,1);
  row('home_page_http',resp?.status()===200,{http:resp?.status()});
  const beaconPresent=await home.locator('script[src*="static.cloudflareinsights.com/beacon.min.js"]').count();
  row('cloudflare_beacon_present',beaconPresent===1,{beaconPresent});
  row('first_visit_attempt_mocked',t.hits.length===1&&t.hits[0].type==='visit'&&t.hits[0].source==='sconosciuta',{hits:t.hits,errors});
  await home.reload({waitUntil:'domcontentloaded'});
  await new Promise(r=>setTimeout(r,800));
  row('no_double_count_within_30min',t.hits.length===1,{hits:t.hits.length});
  await t.ctx.close();

  t=await contextWithMock();
  await t.ctx.addCookies([{name:'perme_no_count',value:'1',domain:'cpcpcp106-coder.github.io',path:'/Per-Me/',secure:true,sameSite:'Lax'}]);
  const owner=await t.ctx.newPage();
  await owner.goto(site+'index.html?test-contatori-browser=2',{waitUntil:'domcontentloaded',timeout:35000});
  await new Promise(r=>setTimeout(r,1500));
  const ownerBeacon=await owner.locator('script[src*="static.cloudflareinsights.com/beacon.min.js"]').count();
  row('owner_cloudflare_excluded',ownerBeacon===0,{ownerBeacon});
  row('owner_excluded',t.hits.length===0,{hits:t.hits.length});
  await t.ctx.close();

  // Le diverse campagne e un referrer esterno vengono ripartiti correttamente.
  for(const [source,query,referrer,channel=false] of [
    ['facebook','?utm_source=facebook&utm_medium=social',undefined],
    ['whatsapp','?utm_source=whatsapp',undefined],
    ['whatsapp','?utm_source=whatsapp&utm_medium=channel',undefined,true],
    ['whatsapp','?test-contatori-browser=whatsapp','https://web.whatsapp.com/'],
    ['instagram','?utm_source=instagram&utm_medium=social',undefined],
    ['instagram','?utm_source=ig',undefined],
    ['instagram','?test-contatori-browser=instagram','https://l.instagram.com/'],
    ['instagram','?utm_source=instagram&utm_medium=channel&fbclid=prova',undefined],
    ['pinterest','?utm_source=pinterest&utm_medium=organic_social',undefined],
    ['pinterest','?utm_source=%20Pinterest%20&fbclid=prova',undefined],
    ['pinterest','?test-contatori-browser=pinterest','https://it.pinterest.com/'],
    ['pinterest','?test-contatori-browser=pinterest-it','https://www.pinterest.it/'],
    ['pinterest','?test-contatori-browser=pin-it','https://pin.it/prova'],
    ['altri','?test-contatori-browser=falso-pinterest','https://pinterest.com.example.org/'],
    ['google','?utm_source=google',undefined],
    ['altri','?test-contatori-browser=esterno','https://example.org/articolo'],
  ]){
    t=await contextWithMock();
    const page=await t.ctx.newPage();
    await page.goto(site+'index.html'+query,{waitUntil:'domcontentloaded',timeout:35000,...(referrer?{referer:referrer}:{})});
    const instagramChannel=source==='instagram'&&new URLSearchParams(query.slice(1)).get('utm_medium')==='channel';
    await awaitHits(t.hits,1);
    row('source_'+source+(channel||instagramChannel?'_canale':''),t.hits.length===1&&t.hits[0].type==='visit'&&t.hits[0].source===source&&t.hits[0].medium===((channel||instagramChannel)?'channel':undefined),{hits:t.hits});
    await t.ctx.close();
  }

  t=await contextWithMock();
  const app=await t.ctx.newPage();
  const appResp=await app.goto(site+'app/?test-contatori-browser=3',{waitUntil:'domcontentloaded',timeout:35000});
  await awaitHits(t.hits,1);
  await app.evaluate(()=>window.dispatchEvent(new Event('appinstalled')));
  await awaitHits(t.hits,2);
  const installHits=t.hits.filter(e=>e.type==='install');
  row('app_page_http',appResp?.status()===200,{http:appResp?.status()});
  row('app_installed_event_mocked',installHits.length===1,{hits:t.hits});
  await t.ctx.close();

  // Il test non deve mai inviare POST reali al servizio Cloudflare.
  // Carica il vero script Cloudflare e intercetta la raccolta dei dati prima della rete.
  const cfCtx=await browser.newContext({serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
  await cfCtx.addInitScript(()=>Object.defineProperty(navigator,'webdriver',{get:()=>false}));
  // Osserva sendBeacon sul browser stesso; blocca sempre l'invio reale a Cloudflare.
  await cfCtx.addInitScript(()=>{
    window.__perme_cf_attempts=[];
    const oldBeacon=navigator.sendBeacon?.bind(navigator);
    navigator.sendBeacon=function(url,data){
      const target=String(url);
      if(target.includes('/cdn-cgi/rum')){
        window.__perme_cf_attempts.push({type:'sendBeacon',url:target});
        return true;
      }
      return oldBeacon?oldBeacon(url,data):false;
    };
  });
  let cfPosts=0;
  const cfErrors=[],cfNetwork=[];

  await cfCtx.route('**/analytics.js?*',route=>route.fulfill({
    status:200,contentType:'application/javascript',body:analytics
  }));
  await cfCtx.route(external,route=>{
    const req=route.request(),headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'};
    if(req.method()==='OPTIONS')return route.fulfill({status:200,headers,body:''});
    const event=JSON.parse(req.postData());
    return route.fulfill({status:200,contentType:'application/json',headers,body:JSON.stringify({accepted:true,id:event.id,series:'nuova-v1'})});
  });
  await cfCtx.route('**/api/v1/hit/**',route=>route.abort());
  await cfCtx.route('**/cdn-cgi/rum*',async route=>{
    if(route.request().method()==='POST') cfPosts++;
    await route.fulfill({status:200,contentType:'application/json',
      headers:{'Access-Control-Allow-Origin':'*'},body:'{}'});
  });
  const cfPage=await cfCtx.newPage();
  cfPage.on('request',request=>{
    if(/cloudflareinsights\.com/.test(request.url())){
      const u=new URL(request.url());
      cfNetwork.push({type:'request',host:u.hostname,path:u.pathname,method:request.method()});
    }
  });
  cfPage.on('response',response=>{
    if(/cloudflareinsights\.com/.test(response.url())){
      const u=new URL(response.url());
      cfNetwork.push({type:'response',host:u.hostname,path:u.pathname,status:response.status()});
    }
  });
  cfPage.on('console',msg=>{
    if(msg.type()==='error') cfErrors.push(msg.text().slice(0,190));
  });
  cfPage.on('pageerror',error=>cfErrors.push(String(error).slice(0,200)));
  cfPage.on('requestfailed',request=>{
    if(request.url().includes('cloudflareinsights.com'))
      cfErrors.push(request.url().split('?')[0]+': '+request.failure());
  });
  await cfPage.goto(site+'index.html?prova-analytics-intercettata=1',{
    waitUntil:'load',timeout:35000
  });
  await cfPage.waitForTimeout(2400);
  const cfBeaconAttempts=await cfPage.evaluate(()=>window.__perme_cf_attempts||[]);
  const cfState=await cfPage.evaluate(()=>({
    webdriver:navigator.webdriver,readyState:document.readyState,
    scriptCount:document.querySelectorAll('script[src*="cloudflareinsights.com/beacon.min.js"]').length
  }));
  await cfPage.goto('about:blank',{waitUntil:'load',timeout:20000});
  await cfPage.waitForTimeout(1000);
  // Browser automatici possono essere esclusi dai sistemi anti-bot.
  // Non richiedere POST al test headless: verifica il JS HTTP 200 e il suo
  // caricamento, registrando separatamente se il beacon avrebbe trasmesso.
  const loaded=cfNetwork.some(x=>x.type==='response' &&
    x.path==='/beacon.min.js' && x.status===200);
  row('cloudflare_real_js_posts_intercepted',loaded && cfPosts>=1,
    {loaded,attemptedPosts:cfPosts,sendBeaconAttempts:cfBeaconAttempts,context:cfState,network:cfNetwork,errors:cfErrors,
     note:'Verifica invio HTTP POST reale intercettato dal test: nessuna statistica trasmessa al fornitore.'});
  // Controllo comparativo con la configurazione HTML statica ufficiale:
  // stessa origine di Per Me, stesso browser, script caricato come nella dashboard.
  // La risposta HTML è simulata e non esiste alcuna pagina nuova sul sito.
  await cfCtx.route('**/Per-Me/cf-diagnostica-virtuale.html',route=>route.fulfill({
    status:200,contentType:'text/html',
    body:`<!doctype html><html><head><meta charset="utf-8"><title>Prova virtuale Cloudflare</title>
    <script type="module" src="https://static.cloudflareinsights.com/beacon.min.js"
    data-cf-beacon='{"token":"f16507f2d95944b0be1e747974750ad1"}'></script>
    </head><body><h1>Diagnostica senza incrementi reali</h1></body></html>`
  }));
  const staticPage=await cfCtx.newPage();
  const staticErrors=[];
  staticPage.on('pageerror',e=>staticErrors.push(String(e).slice(0,200)));
  staticPage.on('console',m=>{if(m.type()==='error')staticErrors.push(m.text().slice(0,180));});
  const beforePosts=cfPosts;
  const beforeRequests=cfNetwork.length;
  await staticPage.goto(site+'cf-diagnostica-virtuale.html',{waitUntil:'load',timeout:35000});
  await staticPage.waitForTimeout(2400);
  const staticBeaconCalls=await staticPage.evaluate(()=>window.__perme_cf_attempts||[]);
  await staticPage.goto('about:blank',{waitUntil:'load',timeout:20000});
  await staticPage.waitForTimeout(850);
  row('cloudflare_static_snippet_comparison',true,{
    posts:cfPosts-beforePosts,
    sendBeaconCalls:staticBeaconCalls,
    network:cfNetwork.slice(beforeRequests),errors:staticErrors,
    note:'Pagina temporanea simulata nel browser, nessuna modifica al sito e nessuna metrica reale inviata'
  });
  // Verifica se il problema è type="module" su script creato con appendChild:
  // confronta il caricamento classico nello stesso ambiente e senza richieste reali.
  await cfCtx.route('**/Per-Me/cf-diagnostica-classic.html',route=>route.fulfill({
    status:200,contentType:'text/html',
    body:`<!doctype html><html><head><meta charset="utf-8"><title>Test script classico</title>
    <script>
    const s=document.createElement('script');
    s.src='https://static.cloudflareinsights.com/beacon.min.js?token=f16507f2d95944b0be1e747974750ad1';
    document.head.appendChild(s);
    </script></head><body>Diagnostica</body></html>`
  }));
  const classicPage=await cfCtx.newPage();
  const classicErrors=[];
  classicPage.on('pageerror',e=>classicErrors.push(String(e).slice(0,200)));
  const beforeClassic=cfPosts;
  await classicPage.goto(site+'cf-diagnostica-classic.html',{waitUntil:'load',timeout:35000});
  await classicPage.waitForTimeout(2400);
  const classicBeaconCalls=await classicPage.evaluate(()=>window.__perme_cf_attempts||[]);
  await classicPage.goto('about:blank',{waitUntil:'load',timeout:20000});
  await classicPage.waitForTimeout(700);
  row('cloudflare_dynamic_classic_comparison',true,{
    posts:cfPosts-beforeClassic,
    sendBeaconCalls:classicBeaconCalls,errors:classicErrors,
    note:'Script classico caricato dinamicamente: POST solo simulati'
  });
  await cfCtx.close();

  // Collaudo dei pannelli del commit corrente, anche su schermi stretti e offline.
  // Il server espone soltanto i file del checkout; tutti i contatori sono simulati.
  const root=path.resolve(__dirname,'..');
  const server=http.createServer((req,res)=>{
    const pathname=new URL(req.url,'http://localhost').pathname;
    const relative=pathname.replace(/^\/Per-Me\//,'');
    let file=path.resolve(root,relative);
    if(!file.startsWith(root+path.sep)){res.writeHead(404);res.end();return;}
    if(pathname.endsWith('/'))file=path.join(file,'index.html');
    fs.readFile(file,(error,data)=>{
      if(error){res.writeHead(404);res.end();return;}
      const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css',
        '.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp',
        '.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon'};
      res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream',
        'Cache-Control':'no-store'});res.end(data);
    });
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const panelCtx=await browser.newContext({viewport:{width:390,height:844}});
  let offline=false,missingInstagram=false,panelHits=0;
  await panelCtx.route('**/api/v1/hit/**',route=>{panelHits++;return route.abort();});
  await panelCtx.route(external,route=>{panelHits++;return route.abort();});
  await panelCtx.route('https://perme-contatori-produzione.cpcpcp106.workers.dev/v1/counts**',route=>{
    if(offline)return route.abort();
    if(missingInstagram)return route.fulfill({status:503,headers:{'Access-Control-Allow-Origin':'*'},json:{error:'QA'}});
    const counts=Object.fromEntries(Object.keys(baseline).map(k=>[k,101]));
    return route.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*'},json:{series:'nuova-v1',counts}});
  });
  await panelCtx.route('**/api/v1/get/**',route=>{
    if(offline)return route.abort();
    const key=route.request().url();
    const value=key.includes('instagram-profilo')?4:key.includes('instagram-storia')?2:
      key.includes('origine-instagram')?13:
      key.includes('origine-pinterest')?17:
      key.includes('canale-whatsapp')?8:key.includes('origine-whatsapp')?21:101;
    const absent=missingInstagram&&/(?:origine-(instagram|pinterest)|instagram-(profilo|storia))/.test(key);
    return route.fulfill({status:absent?404:200,
      contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},
      body:JSON.stringify(absent?{error:"Key not found"}:{value})});
  });
  try{
    const base='http://127.0.0.1:'+server.address().port+'/Per-Me/';
    const links=await panelCtx.newPage();
    const destinations=[
      ['facebook','Per Me su Facebook','https://www.facebook.com/PerMeGuide/'],
      ['instagram','Per Me su Instagram','https://www.instagram.com/permeguide/'],
      ['whatsapp-canale','Canale WhatsApp','https://whatsapp.com/channel/0029VbDxWTg4dTnMxrqamP3J'],
      ['pinterest','Per Me su Pinterest','https://it.pinterest.com/permeguide/'],
      ['youtube','Per Me su YouTube','https://www.youtube.com/channel/UCGFgsGZim9m740jTrlQeanw']
    ];
    for(const width of [320,390,768]){
      await links.setViewportSize({width,height:844});
      for(const file of ['index.html','come-leggere-busta-paga.html','pensionati-estero.html','farine-quale-scegliere.html']){
        await links.goto(base+file,{waitUntil:'networkidle'});
        const position=await links.locator('header .perme-social-top').evaluate(el=>{
          const r=el.getBoundingClientRect(),main=document.querySelector('main').getBoundingClientRect();
          return {top:r.top,bottom:r.bottom,mainTop:main.top,viewportHeight:innerHeight};
        });
        row('social_links_first_screen_'+file+'_'+width,
          position.top>=0&&position.bottom<=position.mainTop&&
          position.bottom<=position.viewportHeight,position);
        for(const [social,label,destination] of destinations){
        const button=links.locator('header .perme-social-top').getByRole('link',{name:label,exact:true});
        const details={width,count:await button.count(),
          href:await button.getAttribute('href'),
          button:await button.evaluate(el=>({height:el.getBoundingClientRect().height,
            width:el.getBoundingClientRect().width,font:getComputedStyle(el).fontSize})),
          page:await links.evaluate(()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth}))};
        row(social+'_link_'+file+'_'+width,
          details.count===1&&details.href===destination&&
          parseFloat(details.button.font)>=19&&details.button.height>=48&&
          details.page.scrollWidth<=details.page.width+2,details);
        }
        await links.evaluate(()=>document.documentElement.style.fontSize='200%');
        row('social_links_text_200_'+file+'_'+width,
          await links.locator('header .perme-social-link').evaluateAll((nodes,count)=>
            nodes.length===count&&nodes.every(el=>{const r=el.getBoundingClientRect();
              return r.height>=48&&r.left>=0&&r.right<=innerWidth+2;}),destinations.length),{width});
        await links.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
      }
    }
    await links.close();
    const entry=await panelCtx.newPage();
    await entry.goto(base+'instagram.html?utm_source=instagram&utm_medium=profile&utm_campaign=instagram_perme_20261211',{waitUntil:'networkidle'});
    for(const width of [320,390,768]){
      await entry.setViewportSize({width,height:844});
      const state=await entry.evaluate(()=>({
        width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
        choices:[...document.querySelectorAll('.instagram-choices a')].map(a=>{
          const r=a.getBoundingClientRect(),style=getComputedStyle(a),u=new URL(a.href);
          return {height:r.height,left:r.left,right:r.right,font:parseFloat(style.fontSize),
            source:u.searchParams.get('utm_source'),medium:u.searchParams.get('utm_medium'),
            campaign:u.searchParams.get('utm_campaign'),destination:u.pathname.split('/').pop()};
        })
      }));
      const campaignByDestination={
        'prefermenti.html':'prefermenti',
        'umami-senza-sale-aggiunto.html':'umami',
        'menu-epifania-2027.html':'epifania2027',
        'inps-screening-2027.html':'screening2027',
        'sconto-carburanti-fvg.html':'carburanti_fvg',
        'legge-di-brandolini.html':'brandolini',
        'menu-capodanno-2027.html':'capodanno2027',
        'digitale-emozioni-messaggi-social.html':'emozioni20261216',
        'salute-guida-09-dolore-cronico-terapia.html':'dolorecronico20261216'
      };
      const expectedDestinations=[
        "prefermenti.html",
        "umami-senza-sale-aggiunto.html",
        "menu-epifania-2027.html",
        "inps-screening-2027.html",
        "sconto-carburanti-fvg.html",
        "legge-di-brandolini.html",
        "menu-capodanno-2027.html",
        "donne-che-fanno-rete.html",
        "digitale-emozioni-messaggi-social.html",
        "salute-guida-09-dolore-cronico-terapia.html",
        "menu-mediterraneo-21-27-dicembre-2026.html",
        "costo-spesa-settimanale.html",
        "spendere-meno-vivere-meglio.html",
        "agenti-ai-incarichi-risultati.html",
        "occhio-alle-truffe.html",
        "digitale-telefono-leggibile.html",
        "agenda-personale.html",
        "un-passo-alla-volta.html",
        "menu-mediterraneo-14-20-dicembre-2026.html",
        "per-me-guide-offline-cerca-preferiti.html",
        "aiutami-ad-aiutarti.html"
];
      row('instagram_entry_width_'+width,state.scrollWidth<=state.width+1&&
        state.choices.length===expectedDestinations.length&&
        expectedDestinations.every(file=>state.choices.some(c=>c.destination===file))&&
        state.choices.every(c=>c.height>=56&&c.left>=0&&c.right<=state.width+1&&c.font>=18&&
          (c.destination==='donne-che-fanno-rete.html' ? c.source===null&&c.medium===null&&c.campaign===null :
          c.source==='instagram'&&c.medium==='profile'&&c.campaign===(campaignByDestination[c.destination]||'instagram_perme_20261212'))),state);
      await entry.evaluate(()=>document.documentElement.style.fontSize=
        (parseFloat(getComputedStyle(document.documentElement).fontSize)*2)+'px');
      row('instagram_entry_text_200_'+width,await entry.evaluate(()=>
        document.documentElement.scrollWidth<=innerWidth+1),{width});
      await entry.evaluate(()=>document.documentElement.style.removeProperty('font-size'));
    }
    await entry.locator('.instagram-photo img').scrollIntoViewIfNeeded();
    row('instagram_entry_photo',await entry.locator('.instagram-photo img').evaluate(img=>
      img.decode().then(()=>img.naturalWidth>0)),{});
    await entry.getByRole('link',{name:'Calcola la tua spesa',exact:false}).click();
    const calculatorUrl=new URL(entry.url());
    row('instagram_entry_to_calculator',calculatorUrl.pathname.endsWith('/strumenti/costo-spesa-settimanale.html')&&
      calculatorUrl.searchParams.get('utm_source')==='instagram'&&calculatorUrl.searchParams.get('utm_medium')==='profile'&&
      await entry.locator('script[src*="analytics.js"]').count()===1,{});
    await entry.close();
    const samsung=await browser.newContext({hasTouch:true,isMobile:true,deviceScaleFactor:3,serviceWorkers:'block',userAgent:'Mozilla/5.0 (Linux; Android 13; SM-A536B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'});
    await samsung.route('**/hit/**',route=>route.abort());
    const fuel=await samsung.newPage();
    for(const [width,height] of [[320,680],[360,800],[384,854],[412,915],[800,360]]){
      await fuel.setViewportSize({width,height});
      await fuel.goto(base+'sconto-carburanti-fvg.html',{waitUntil:'load'});
      for(const size of [100,200]){
        await fuel.evaluate(v=>document.documentElement.style.fontSize=v+'%',size);
        const ok=await fuel.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.querySelector('figure img').naturalWidth>0&&document.querySelector('.social').href==='https://www.facebook.com/PerMeGuide/'&&[...document.querySelectorAll('main nav a')].every(a=>a.offsetHeight>=44));
        row('carburanti_layout_'+width+'_'+size,ok,{width,size});
        for(const id of ['tessera','domanda','carta','pompa']){
          await fuel.locator('main nav a[href="#'+id+'"]').tap({timeout:4000});
          row('carburanti_tap_'+width+'_'+size+'_'+id,await fuel.evaluate(i=>location.hash==='#'+i,id),{width,size,id});
        }
      }
    }
    await samsung.close();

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
    row('panels_never_increment',panelHits===0,{panelHits});
  }finally{
    await panelCtx.close();await new Promise(resolve=>server.close(resolve));
  }
 }finally{await browser.close()}
 console.log('Diagnostica con intercettazione HTTP, nessun incremento delle chiavi reali.');
 if(results.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error('FAIL errore diagnostica',e);process.exitCode=1});

