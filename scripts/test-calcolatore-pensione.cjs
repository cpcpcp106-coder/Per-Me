/* Test del nucleo realmente incorporato nel file HTML, senza rete o dipendenze. */
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const path=require('node:path');
const root=path.join(__dirname,'..');
const htmlPath=path.join(root,'calcolatore-pensione-italia-estero.html');
const html=fs.readFileSync(htmlPath,'utf8');
const scripts=[...html.matchAll(/<script\b[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)];
const core=scripts.find(x=>x[1]==='calculation-core')[2];
const app=scripts.find(x=>x[1]==='app-code')[2];
new vm.Script(app,{filename:'app-code.js'});
const box={};vm.createContext(box);vm.runInContext(core+'\nthis.api=PerMeBudget;',box);
const api=box.api;
const cases=[];
function test(name,fn){try{fn();cases.push({name,passed:true});}catch(e){cases.push({name,passed:false,error:e.message});}}
const cents=euros=>euros*100;
const fixture=i=>api.defaults().scenarios[i];
const calc=(i,patch={})=>api.calculate(Object.assign(fixture(i),patch));
for(const [i,name,first,later,annual,liquidity] of [[0,'Bari',2900,2900,15300,625],[1,'Plovdiv',3840,5240,12960,2130],[2,'Brașov',2760,4160,14040,2380]]){
  test(name+': margine primo anno',()=>assert.equal(calc(i).first,cents(first)));
  test(name+': margine anni successivi',()=>assert.equal(calc(i).later,cents(later)));
  test(name+': spese annue',()=>assert.equal(calc(i).recurring,cents(annual)));
  test(name+': liquidità iniziale, riserva zero',()=>assert.equal(calc(i).liquidity,cents(liquidity)));
}
test('Plovdiv: affitto di 445 €/mese, primo anno 2880',()=>assert.equal(calc(1,{rent:'445'}).first,cents(2880)));
test('Plovdiv: affitto di 445 €/mese, anni successivi 4280',()=>assert.equal(calc(1,{rent:'445'}).later,cents(4280)));
test('Plovdiv: prova prudenziale della guida, primo anno 1640',()=>assert.equal(calc(1,{rent:'465',health:'1800',travel:'1000'}).first,cents(1640)));
test('Plovdiv: prova prudenziale della guida, anni successivi 3040',()=>assert.equal(calc(1,{rent:'465',health:'1800',travel:'1000'}).later,cents(3040)));
test('Plovdiv: netto 17000, primo anno 2640',()=>assert.equal(calc(1,{pensionFirst:'17000',pensionLater:'17000'}).first,cents(2640)));
test('Plovdiv: netto 17000, anni successivi 4040',()=>assert.equal(calc(1,{pensionFirst:'17000',pensionLater:'17000'}).later,cents(4040)));
test('Plovdiv: netto ridotto e spese prudenziali, primo anno 440',()=>assert.equal(calc(1,{pensionFirst:'17000',pensionLater:'17000',rent:'465',health:'1800',travel:'1000'}).first,cents(440)));
test('Entrate primo anno e anni successivi indipendenti',()=>{const r=calc(1,{pensionFirst:'17000',pensionLater:'19000'});assert.equal(r.first,cents(2640));assert.equal(r.later,cents(6040));});
test('Prestazioni confermate aggiunte una volta per anno',()=>{const r=calc(1,{benefits:'500'});assert.equal(r.first,cents(4340));assert.equal(r.later,cents(5740));});
test('Prestazioni in sospeso escluse dal conto principale',()=>{const r=calc(1,{pendingBenefits:'1200'});assert.equal(r.first,cents(3840));assert.equal(r.later,cents(5240));assert.equal(r.pendingFirst,cents(5040));assert.equal(r.pendingLater,cents(6440));});
test('Cauzione non riduce il margine annuale',()=>{const r=calc(1,{deposit:'800'});assert.equal(r.first,cents(3840));assert.equal(r.later,cents(5240));assert.equal(r.liquidity,cents(2565));});
test('Riserva non è una spesa; aumenta solo la liquidità',()=>{const r=calc(1,{reserve:'3000'});assert.equal(r.first,cents(3840));assert.equal(r.later,cents(5240));assert.equal(r.liquidity,cents(5130));});
test('Anticipo rimborsabile non è un costo definitivo',()=>{const r=calc(1,{refundable:'700'});assert.equal(r.first,cents(3840));assert.equal(r.liquidity,cents(2830));});
test('Primo canone compreso una sola volta nelle spese',()=>{const r=calc(1);assert.equal(r.costFirst,cents(14360));assert.equal(r.liquidity,cents(1400+365+365));});
test('Casa italiana mantenuta per 12 mesi',()=>{const r=calc(1,{italyHome:'150'});assert.equal(r.first,cents(2040));assert.equal(r.later,cents(3440));});
test('Imprevisto considerato spesa riduce entrambi i margini',()=>{const r=calc(1,{other:'1000'});assert.equal(r.first,cents(2840));assert.equal(r.later,cents(4240));});
test('Deficit negativo conservato, non azzerato',()=>assert.equal(calc(1,{pensionFirst:'10000'}).first,cents(-4360)));
test('Margine esattamente nullo',()=>assert.equal(calc(1,{pensionFirst:'14360'}).first,0));
test('Centésimi: punto e virgola, arrotondamento assente',()=>{assert.equal(api.parseMoney('18200,50'),1820050);assert.equal(api.parseMoney('18200.50'),1820050);assert.equal(calc(1,{rent:'365,01'}).first,383988);});
test('Zero esplicito accettato',()=>assert.equal(api.parseMoney('0'),0));
test('Disponibilità vuota rimane sconosciuta',()=>assert.equal(api.validate(api.defaults()).available,null));
test('Disponibilità zero è nota e diversa da campo vuoto',()=>{const s=api.defaults();s.available='0';assert.equal(api.validate(s).available,0);});
for(const invalid of ['', ' ', '-1', '+1', '1e3','Infinity','NaN','1.000,00','18.200','1,234','1.2.3','<script>','10000000.01']){
  test('Input non valido rifiutato: '+JSON.stringify(invalid),()=>assert.throws(()=>api.parseMoney(invalid)));
}
test('Una cifra mancante sospende l’intero confronto',()=>{const s=api.defaults();s.scenarios[0].rent='';const report=api.validate(s);assert.equal(report.results,null);assert.equal(report.errors[0].index,0);assert.equal(report.errors[0].key,'rent');});
test('Copia salvata con roundtrip dei tre scenari',()=>{const s=api.defaults();s.scenarios[1].rent='445';s.scenarios[1].custom=true;s.available='2000';const saved=api.checkSavedState(JSON.parse(api.serialize(s)));assert.equal(api.calculate(saved.scenarios[1]).first,cents(2880));assert.equal(saved.available,'2000');});
test('Copia salvata protegge chiusura script e testo utente',()=>{const s=api.defaults();s.scenarios[1].name='</script><img src=x onerror=alert(1)>';s.scenarios[1].note='Test <script> e \u2028';const out=api.serialize(s);assert.equal(out.includes('<'),false);assert.equal(JSON.parse(out).scenarios[1].name,s.scenarios[1].name);});
test('Copia malformata rifiutata in modo atomico',()=>{const s=api.defaults();s.scenarios[0].rent='';assert.throws(()=>api.checkSavedState(s));assert.throws(()=>api.checkSavedState({version:2}));});
test('Pagina senza risorse di esecuzione remote o trasmissione degli importi',()=>{assert.equal(/<(?:script|img|iframe)\b[^>]*(?:src|href)=["']https?:/i.test(html),false);assert.equal(/<link\b[^>]*rel=["']stylesheet["']/i.test(html),false);assert.equal(/\b(?:fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon)\s*\(/.test(core+'\n'+app),false);assert.equal(/@import\b/.test(html),false);});
test('Nessuna persistenza automatica di dati personali',()=>assert.equal(/\b(?:localStorage|sessionStorage|indexedDB)\b/.test(app),false));
test('Schema dei 3 esempi completo e validato',()=>{const s=api.defaults();assert.equal(api.validate(s).errors.length,0);assert.equal(api.checkSavedState(s).scenarios.length,3);});
const report={date:'2026-12-03',type:'Test deterministici del nucleo di calcolo incorporato',passed:cases.filter(c=>c.passed).length,failed:cases.filter(c=>!c.passed).length,cases};
fs.writeFileSync(path.join(root,'monitoraggio/calcolatore-pensione-calcoli-2026-12-03.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:cases.filter(c=>!c.passed)},null,2));
process.exitCode=report.failed?1:0;
