'use strict';
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const file='agevolazioni-guida-03-trasporti-fvg.html';
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const guide=read(file),rubric=read('agevolazioni-diritti.html'),home=read('index.html'),sitemap=read('sitemap.xml'),catalogo=read('app/catalogo-guide.js');
for(const [name,html]of [[file,guide],['agevolazioni-diritti.html',rubric]]){
 assert.equal((html.match(/<h1\b/gi)||[]).length,1,name+': H1 unico');
 assert.match(html,/<main id="contenuto"/i,name+': main');
 assert.match(html,/<meta name="description"/i,name+': metadescrizione');
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(ids.length,new Set(ids).size,name+': ID duplicati');
 for(const match of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(match[1]),name+': ancora senza destinazione #'+match[1]);
 for(const match of html.matchAll(/<img\b[^>]*>/g))assert.match(match[0],/\balt="[^"]*"/,name+': immagine senza alt');
 let open=false;
 for(const match of html.matchAll(/<\/?p\b[^>]*>/gi)){
  if(match[0].startsWith('</')){assert.ok(open,name+': chiusura p non attesa '+match.index);open=false}
  else{assert.ok(!open,name+': p annidato '+match.index);open=true}
 }
 assert.ok(!open,name+': p non chiuso');
}
assert.match(guide,/<meta name="robots" content="index,follow"/);
assert.match(guide,/rel="canonical"/);
assert.ok(rubric.includes('href="'+file+'"'),'Guida 03 mancante indice');
const countMatch=home.match(/<strong>(\d+) risorse disponibili<\/strong>/);
assert.ok(countMatch,'La home deve mostrare il totale delle risorse della rubrica');
assert.equal(Number(countMatch[1]),(rubric.match(/class="a04-guide-card"/g)||[]).length,'Il totale della home deve coincidere con le schede realmente presenti nella Rubrica 04');
assert.ok(rubric.includes('Guide nazionali — per tutta Italia')&&rubric.includes('Schede regionali: soltanto Friuli Venezia Giulia'),'Perimetro nazionale e regionale devono restare distinti');
assert.ok(sitemap.includes('/Per-Me/'+file),'Sitemap senza Guida 03');
assert.ok(guide.includes('href="agevolazioni-diritti.html#guide"'),'Ritorno alla rubrica assente');
assert.ok(guide.includes('agevolazioni-guida-02-bonus-sociali.html'),'Manca precedente guida');
assert.ok(catalogo.includes("['agevolazioni-diritti.html', 'Agevolazioni e diritti']"),'PWA senza Rubrica 04');
assert.ok(catalogo.includes("doc.querySelectorAll('main a[href]')"),'PWA non identifica link della rubrica');
for(const section of ['differenze','invalidita','domanda-invalidita','titoli','rinnovo','over65','treni','esempi','problemi','errori','fonti']){
 assert.ok(guide.includes('id="'+section+'"'),'Sezione assente: '+section);
}
for(const phrase of ['1,5%','98,5%','50%','65 anni','reddito complessivo','non è una soglia ISEE','15 giorni','12 mesi solari','cinque percorsi','tesserino','SPID, CIE','Disability Card','Carta Blu','0432 279256','non online','accompagnatore','biglietterie CORE e rivendite ACTIVE','online a 5 €','cinque anni','servizi marittimi','Ferrovie Udine Cividale (FUC)','autocertificazione','anno reddituale di riferimento']){
 assert.ok(guide.includes(phrase),'Regola critica non dichiarata: '+phrase);
}
assert.ok(guide.includes('https://agilefvg.regione.fvg.it/susfe/a/avvio?idServizio=93389'),'Link AgileFVG non presente');
assert.ok(guide.includes('tplfvg.it/it/abbonamenti/disabilita/'),'Pagina TPL ufficiale non presente');
assert.ok(guide.includes('FOGLIA33/'),'Pagina regionale over 65 non presente');
assert.ok(guide.includes('images.pexels.com/photos/15965909'),'Foto distinta assente');
assert.ok(guide.includes('www.pexels.com/photo/men-and-woman-waiting-at-bus-stop-15965909/'),'Manca credito Pexels verificato');
assert.ok(guide.includes('Per il 2026 il limite è 35.340 euro')&&guide.includes('DGR 1638 del 13 novembre 2026')&&guide.includes('BUR FVG n. 47 del 25 novembre 2026'),'Soglia 2026 documentata da atto regionale aggiornato');
assert.ok(guide.includes('18 euro senza accompagnatore, 36 euro con accompagnatore')&&guide.includes('entro dicembre 2026'),'Titoli ferroviari e termine documentati');
assert.ok(guide.includes('servizi marittimi di linea dell’allegato E, previo accordo'),'Eccezione marittima specifica');
assert.ok(!guide.includes('non riporta un importo numerico 2026 verificabile')&&!guide.includes('Il limite di reddito 2026 per invalidità non è stato accertato'),'Rimuovere le precedenti riserve sul dato ora documentato');
assert.ok(!guide.includes('assets/debiti-guida-'),'Non riutilizzare foto Debiti');
const links=[...guide.matchAll(/href="([^"]+)"/g)].map(x=>x[1]).filter(x=>/\.html/.test(x)&&!/^https?:/.test(x));
for(const link of links)assert.ok(fs.existsSync(path.join(root,link.split('#')[0])),file+': link locale inesistente '+link);
console.log('PASS: FVG invalidita e over 65 2026, iscrizione, prezzi, eccezioni, HTML, SEO, links, PWA, immagine distinta.');
console.log('LIMITI: non misura disponibilita HTTP foto esterna, test Android, accesso SPID o esito reale di domanda.');
