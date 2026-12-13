/* Complete sitemap coverage, including subdirectories. Automated checks only:
 * no WCAG certification, physical Android test or native browser zoom claim.
 * Usage: node scripts/collaudo-accessibilita-integrale.cjs [--report file.json] [page.html ...]
 * Dependencies: playwright, axe-core. Optional browser: PERME_TEST_CHROME or PERME_BROWSER_CHANNEL.
 */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {chromium}=require('playwright');
const axe=require('axe-core');
const root=path.resolve(__dirname,'..');
const publishedRoot='https://cpcpcp106-coder.github.io/Per-Me/';
const sitePath=new URL(publishedRoot).pathname;
const filters=[];
let reportPath=path.join(root,'monitoraggio','ultimo-collaudo-accessibilita-integrale.json');
for(let i=2;i<process.argv.length;i++){
 if(process.argv[i]==='--report'){
  if(!process.argv[i+1])throw new Error('--report richiede il percorso di un file JSON');
  reportPath=path.resolve(process.argv[++i]);
 }else if(process.argv[i].startsWith('--'))throw new Error('Opzione non riconosciuta: '+process.argv[i]);
 else filters.push(process.argv[i]);
}
const urls=[...fs.readFileSync(path.join(root,'sitemap.xml'),'utf8').matchAll(/<loc>\s*(.*?)\s*<\/loc>/g)].map(match=>match[1]);
if(!urls.length||urls.some(url=>!url.startsWith(publishedRoot)))throw new Error('Sitemap vuota o con URL fuori dal sito previsto');
const selected=urls.filter(url=>!filters.length||filters.some(filter=>url.endsWith(filter)||(filter==='index.html'&&url===publishedRoot)));
if(!selected.length)throw new Error('Nessuna pagina della sitemap corrisponde ai filtri');
const report={checked_at:new Date().toISOString(),status:'STARTED',scope:{sitemapPages:urls.length,selectedPages:selected.length,filters,widths:[390,320],textResize:'Every computed font size set to 200%, including fixed px sizes'},engine:'Playwright Chromium, Linux, touch emulation',axeVersion:axe.version,nodeVersion:process.version,limitations:[
 'Controllo locale degli stati iniziali delle pagine: non certificazione WCAG 2.2 AA.',
 'Ridimensionamento CSS dei caratteri, non zoom nativo del browser o prova su Samsung fisico.',
 'I risultati axe incomplete richiedono verifica manuale; zero violazioni segnalate non significa tutti i controlli superati.',
 'Non prova TalkBack, VoiceOver, installazione reale, riproduzione vocale, tutti gli stati dei moduli o correttezza semantica delle fonti.',
 'Tutte le richieste esterne sono bloccate e i service worker disabilitati: nessuna misurazione di rete pubblica o incremento dei contatori.'
],pages:[],errors:[]};
function save(){fs.mkdirSync(path.dirname(reportPath),{recursive:true});fs.writeFileSync(reportPath,JSON.stringify(report,null,2)+'\n')}
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json','.xml':'application/xml; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.ico':'image/x-icon','.mp3':'audio/mpeg','.mp4':'video/mp4','.pdf':'application/pdf'};
function serve(request,response){
 try{
  const pathname=decodeURIComponent(new URL(request.url,'http://localhost').pathname);
  if(!pathname.startsWith(sitePath)){response.writeHead(404);response.end();return}
  let file=path.resolve(root,pathname.slice(sitePath.length)||'.');
  if(file!==root&&!file.startsWith(root+path.sep)){response.writeHead(403);response.end();return}
  if(fs.statSync(file).isDirectory())file=path.join(file,'index.html');
  if(!fs.statSync(file).isFile()){response.writeHead(404);response.end();return}
  response.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response);
 }catch(_){response.writeHead(404);response.end()}
}
function geometry(){
 const root=document.documentElement;
 // Mobile Chromium can enlarge innerWidth to fit overflowing content. The
 // document's client width remains the CSS viewport requested by the test.
 const viewportWidth=root.clientWidth;
 const visible=element=>element.getBoundingClientRect().width>0&&element.getBoundingClientRect().height>0&&getComputedStyle(element).visibility!=='hidden';
 const offenders=[...document.querySelectorAll('body *')].filter(element=>{
  if(!visible(element)||['SCRIPT','STYLE','LINK','SVG','PATH'].includes(element.tagName))return false;
  const rect=element.getBoundingClientRect();return rect.right>viewportWidth+3||rect.left< -3;
 }).slice(0,12).map(element=>({tag:element.tagName,id:element.id,cls:element.className,text:(element.textContent||'').trim().slice(0,100),left:Math.round(element.getBoundingClientRect().left),right:Math.round(element.getBoundingClientRect().right)}));
 const small=[...document.querySelectorAll('h1,h2,h3,p,label,button,summary,small,figcaption,nav a')].filter(element=>visible(element)&&parseFloat(getComputedStyle(element).fontSize)<16).map(element=>({tag:element.tagName,id:element.id,text:element.textContent.trim().slice(0,90),size:getComputedStyle(element).fontSize}));
 const controls=[...document.querySelectorAll('button,input:not([type=hidden]):not([type=checkbox]):not([type=radio]),select,a.button,summary')].filter(visible).map(element=>({tag:element.tagName,id:element.id,text:(element.textContent||element.getAttribute('aria-label')||'').trim().slice(0,60),width:Math.round(element.getBoundingClientRect().width),height:Math.round(element.getBoundingClientRect().height)}));
 return {width:viewportWidth,innerWidth,scroll:root.scrollWidth,overflow:root.scrollWidth>viewportWidth+3,offenders,small,smallControls:controls.filter(control=>control.height<44||control.width<44),h1:document.querySelectorAll('h1').length,lang:root.lang,main:document.querySelectorAll('main,[role=main]').length,viewport:document.querySelector('meta[name=viewport]')?.content};
}
function pageFailures(row){
 const failures=[];
 if(row.error)failures.push('page_check_error');
 if(row.status!==200)failures.push('http_'+row.status);
 if(row.errors.length)failures.push('javascript_error');
 if(row.axe?.violations.length)failures.push('axe_violations');
 for(const mode of ['normal390','normal320','text200'])if(row[mode]?.overflow)failures.push('overflow_'+mode);
 if(row.normal390&&(row.normal390.h1!==1||row.normal390.main!==1))failures.push('heading_or_main_count');
 if(row.normal390&&!/^it(?:-|$)/i.test(row.normal390.lang))failures.push('document_language');
 if(!row.firstFocus?.targetExists||!row.firstFocus?.insideMain)failures.push('first_keyboard_focus_not_skip_link');
 return failures;
}
async function checkOverflowDetection(browser){
 const context=await browser.newContext({viewport:{width:320,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await context.route('**/*',route=>route.abort());
 try{
  const page=await context.newPage();
  const html=width=>'<!doctype html><html lang="it"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>Prova di rilevamento</title></head><body><main><h1>Prova</h1><p style="width:'+width+'">Contenuto sintetico per verificare il rilevamento dello scorrimento.</p></main></body></html>';
  await page.setContent(html('900px'),{waitUntil:'load'});
  const negative=await page.evaluate(geometry);
  await page.setContent(html('auto'),{waitUntil:'load'});
  const positive=await page.evaluate(geometry);
  const result={status:negative.width===320&&negative.overflow&&positive.width===320&&!positive.overflow?'PASS':'FAIL',description:'DOM mobile reale: viewport 320px, contenuto fisso 900px deve fallire; contenuto adattabile deve passare.',negative:{width:negative.width,innerWidth:negative.innerWidth,scroll:negative.scroll,overflow:negative.overflow},positive:{width:positive.width,innerWidth:positive.innerWidth,scroll:positive.scroll,overflow:positive.overflow}};
  return result;
 }finally{await context.close()}
}
(async()=>{
 const server=http.createServer(serve);
 let browser;
 try{
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve)});
  const localOrigin='http://127.0.0.1:'+server.address().port;
  const launch={headless:true,args:['--no-sandbox','--disable-dev-shm-usage']};
  if(process.env.PERME_TEST_CHROME)launch.executablePath=process.env.PERME_TEST_CHROME;
  else if(process.env.PERME_BROWSER_CHANNEL)launch.channel=process.env.PERME_BROWSER_CHANNEL;
  browser=await chromium.launch(launch);report.browser=browser.version();
  report.overflowDetection=await checkOverflowDetection(browser);
  if(report.overflowDetection.status!=='PASS')throw new Error('Il controllo sintetico dello scorrimento non distingue il caso negativo dal positivo');
  console.log('Verifica del rilevamento overflow: PASS (viewport 320px, caso negativo 900px e positivo adattabile)');
  const queue=selected.slice();
  async function worker(){
   const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
   // Only the exact temporary server origin is allowed. No real counters, votes,
   // video players, third-party analytics or public-site navigation may run.
   await context.route('**/*',route=>{
    let allowed=false;
    try{allowed=new URL(route.request().url()).origin===localOrigin}catch(_){}
    return allowed?route.continue():route.abort();
   });
   const page=await context.newPage();
   try{
    while(queue.length){
     const publishedUrl=queue.shift(),relative=publishedUrl.slice(publishedRoot.length);
     const row={page:relative||'index.html',errors:[]};
     const onerror=error=>row.errors.push(String(error));page.on('pageerror',onerror);
     try{
      await page.setViewportSize({width:390,height:844});
      const response=await page.goto(localOrigin+sitePath+relative,{waitUntil:'domcontentloaded',timeout:20000});
      row.status=response.status();
      await page.waitForLoadState('load',{timeout:15000});
      await page.waitForFunction(()=>[...document.querySelectorAll('link[rel=stylesheet]')].every(link=>Boolean(link.sheet)),undefined,{timeout:10000});
      await page.evaluate(()=>document.fonts.ready);
      row.normal390=await page.evaluate(geometry);
      await page.addScriptTag({content:axe.source});
      row.axe=await page.evaluate(async()=>{
       const result=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa']}});
       return {violations:result.violations.map(violation=>({id:violation.id,impact:violation.impact,description:violation.description,nodes:violation.nodes.map(node=>({target:node.target,summary:node.failureSummary,html:node.html.slice(0,300)}))})),passes:result.passes.length,incomplete:result.incomplete.map(violation=>({id:violation.id,nodes:violation.nodes.length}))};
      });
      await page.setViewportSize({width:320,height:844});row.normal320=await page.evaluate(geometry);
      await page.evaluate(()=>{
       const sizes=[document.documentElement,...document.querySelectorAll('body,body *')].map(element=>[element,parseFloat(getComputedStyle(element).fontSize)]);
       for(const [element,size] of sizes)if(Number.isFinite(size)&&element.style)element.style.fontSize=2*size+'px';
      });
      row.text200=await page.evaluate(geometry);
      await page.keyboard.press('Tab');
      row.firstFocus=await page.evaluate(()=>{
       const active=document.activeElement,href=active?.getAttribute('href');
       const target=href?.startsWith('#')?document.getElementById(href.slice(1)):null;
       return {tag:active?.tagName,id:active?.id,href,text:active?.textContent?.trim().slice(0,80),outline:getComputedStyle(active).outlineStyle,targetExists:Boolean(target),insideMain:Boolean(target?.matches('main,[role=main]')||target?.closest('main,[role=main]'))};
      });
     }catch(error){row.error=String(error.stack||error).slice(0,1400)}
     finally{page.off('pageerror',onerror)}
     row.failures=pageFailures(row);report.pages.push(row);
     if(report.pages.length%20===0){save();console.log('Pagine controllate:',report.pages.length+'/'+selected.length)}
    }
   }finally{await context.close()}
  }
  await Promise.all(Array.from({length:Math.min(4,selected.length)},()=>worker()));
  report.finished_at=new Date().toISOString();
  report.summary={checked:report.pages.length,failed:report.pages.filter(row=>row.failures.length).map(row=>({page:row.page,failures:row.failures})),axeViolations:report.pages.reduce((total,row)=>total+(row.axe?.violations.length||0),0),axeIncompleteByRule:{}};
  for(const row of report.pages)for(const incomplete of row.axe?.incomplete||[])report.summary.axeIncompleteByRule[incomplete.id]=(report.summary.axeIncompleteByRule[incomplete.id]||0)+1;
  report.status=report.summary.failed.length||report.pages.length!==selected.length?'FAIL':'PASS';
  save();console.log(JSON.stringify({status:report.status,overflowDetection:report.overflowDetection.status,...report.summary,report:path.relative(root,reportPath)}));
  if(report.status!=='PASS')process.exitCode=1;
 }catch(error){report.status='FAIL';report.errors.push(String(error.stack||error));save();console.error(error);process.exitCode=1}
 finally{await browser?.close();server.closeAllConnections();await new Promise(resolve=>server.close(resolve))}
})();
