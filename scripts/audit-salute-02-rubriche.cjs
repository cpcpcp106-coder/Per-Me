'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const guide='salute-guida-02-cardiopatia-ischemica-infarto-stent-bypass.html';
const diabetes='diabete-tipo-2.html',diet='dieta-mediterranea-scientifica.html';
const map=read('sitemap.xml'),home=read('index.html'),hub=read('salute-autonomia.html');
const rights=read('agevolazioni-diritti.html');
const social=read('FONTI/QUADRO-TRASVERSALE-ANZIANI-DIABETE-CARDIOPATIA-REDDITO-CIBO-TUTELE-2026-10-15.md');
const pwa=read('app/main.js'),catalogo=read('app/catalogo-guide.js'),appPage=read('app/index.html'),sw=read('app/sw.js');
const reg=JSON.parse(read('FONTI/registro-diritti-immagini.json'));
for(const file of [guide,diabetes,diet]){
 const html=read(file);
 assert.equal((html.match(/<h1\b/gi)||[]).length,1,'Un solo H1: '+file);
 assert.match(html,/<meta name="robots" content="index,follow"/,'Indicizzazione: '+file);
 assert.ok(html.includes('https://cpcpcp106-coder.github.io/Per-Me/'+file),'Canonical: '+file);
 assert.ok(map.includes('/Per-Me/'+file+'</loc>'),'Sitemap: '+file);
 const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(ids).size,ids.length,'Id duplicato: '+file);
 for(const anchor of html.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(anchor[1]),'Ancora mancante '+file+': '+anchor[1]);
 for(const tag of ['article','main','section','figure','h2','p','li','ul','ol']){
  const n=(html.match(new RegExp('<'+tag+'(?:\\s|>)','gi'))||[]).length;
  const c=(html.match(new RegExp('</'+tag+'>','gi'))||[]).length;
  assert.equal(n,c,'Tag HTML sbilanciato '+file+': '+tag);
 }
 assert.match(html,/<figure class="(?:g2-photo|foto-guida)">/,'Foto editoriale mancante: '+file);
 const image=html.match(/<figure class="(?:g2-photo|foto-guida)">[\s\S]*?<img[^>]*>/i)?.[0];
 assert.ok(image&&/\balt="[^"]{20,}"/i.test(image),'Alt descrittivo mancante '+file);
 assert.ok(html.includes('https://www.pexels.com/license/'),'Licenza immagine non citata: '+file);
 const listed=reg.stock.filter(x=>x.used_in===file);
 assert.equal(listed.length,1,'Foto non registrata univocamente '+file);
 assert.ok(image.includes('/photos/'+listed[0].photo_id+'/'),'Immagine differente da registro: '+file);
 assert.equal(listed[0].verification,'LICENZA_PIATTAFORMA_VERIFICATA','Licenza non documentata '+file);
 assert.ok(!/Tarcento|Attimis|Racchiuso|ASUFC|Udine/i.test(html),'Personalizzazione geografica indebita');
}
const cardiology=read(guide),diab=read(diabetes),med=read(diet);
for(const x of ['112 o il 118','angioplastica','bypass','angina','scompenso','diabete tipo 2','antiaggreganti','Heart Team','ictus','maculopatia','neuropatia']){
 assert.ok(cardiology.toLowerCase().includes(x.toLowerCase()),'Argomento Guida 02 assente: '+x);
}
for(const host of ['www.salute.gov.it','www.escardio.org'])assert.ok(cardiology.includes(host),'Fonti cardio mancanti: '+host);
assert.ok(/non significa che ogni cardiopatia/i.test(cardiology),'Confusione causa diabete');
assert.ok(diab.includes('non tutte le neuropatie')&&diab.includes('rischio aumenta'),'Differenze causali patologie non chiarite');
const plannedDiabetesGuides=[...diab.matchAll(/<li\b[^>]*>\s*<strong>Guida (\d\d):<\/strong>/g)].map(match=>Number(match[1]));
assert.deepEqual(plannedDiabetesGuides,Array.from({length:30},(_,index)=>index+1),'Trenta guide diabete, in ordine e senza numeri mancanti o duplicati');
assert.ok(diab.includes('95 condizioni')&&diab.includes('CENSIMENTO-PATOLOGIE-DIABETE-TIPO-2'),'Mancano repertorio critico e fonti');
const inventory=read('FONTI/CENSIMENTO-PATOLOGIE-DIABETE-TIPO-2-2026-10-15.md');
const clinicItems=[...inventory.split('## Revisioni critiche finali')[0].matchAll(/^(\d+)\. /gm)].map(m=>Number(m[1]));
assert.equal(clinicItems.length,95,'Il censimento deve mantenere 95 voci cliniche');
assert.ok(clinicItems.every((value,index)=>value===index+1),'Il censimento deve avere numerazione continua da 1 a 95');
for(const crucial of ['Retinopatia','Macular','Necrobiosi','Piede diabetico','Pancreatite','Metformina','Ipoacusia','Neuropatia','Parodontite'])assert.ok(inventory.toLowerCase().includes(crucial.toLowerCase()),'Patologia mancante dal censimento: '+crucial);

for(const cue of ['id="regola-15"','15 grammi','15 minuti','inferiore a 70 mg/dL','non darle cibo né bevande per bocca','112/118','glucagone','sistemi di somministrazione automatizzata','acarbosio','Guida 02:','Guida 27:']){
 assert.ok(diab.includes(cue),'Regola del 15 o eccezioni mancanti dalla rubrica diabete: '+cue);
}
for(const cue of ['Regola del 15 (15–15)','15 g di glucosio','ADA 2026','CDC, *Treatment','Non universale','ipoglicemia grave']){
 assert.ok(inventory.includes(cue),'Regola del 15 non documentata nel censimento: '+cue);
}
const publishedDietGuides=[...med.matchAll(/<li><strong>Guida (\d\d)<\/strong>\s*<a href="dieta-guida-\1-[^"]+\.html"/g)].map(match=>Number(match[1]));
assert.deepEqual(publishedDietGuides,Array.from({length:8},(_,i)=>i+1),'Otto guide Dieta mediterranea pubblicate in ordine, senza numeri mancanti o duplicati');
for(let i=1;i<=8;i++)assert.ok(med.includes('dieta-guida-'+String(i).padStart(2,'0')+'-'),'La rubrica non collega la Guida Dieta '+i);

for(const x of ['id="anziani-reddito"','pensionistico','cardiopatia','malnutrizione','agevolazioni-diritti.html#anziani-salute-reddito'])
 assert.ok(diab.toLowerCase().includes(x.toLowerCase()),'Anziani e accessibilita economica mancanti dalla rubrica diabete: '+x);
for(const x of ['id="costo-alimentare"','costo per porzione','prezzo al kg','sarcopenia','legumi','agevolazioni-diritti.html#anziani-salute-reddito'])
 assert.ok(med.toLowerCase().includes(x.toLowerCase()),'Costi, nutrienti e sostenibilita mancanti dalla dieta: '+x);
for(const x of ['id="anziani-salute-reddito"','Assegno di inclusione','invalidità','accompagnamento','pensione','ticket','dieta-mediterranea-scientifica.html#costo-alimentare'])
 assert.ok(rights.toLowerCase().includes(x.toLowerCase()),'Tutele, pensioni e aiuti mancanti dalla rubrica diritti: '+x);
for(const x of ['id="anziani-cure-reddito"','diabete-tipo-2.html#anziani-reddito','agevolazioni-diritti.html#anziani-salute-reddito'])
 assert.ok(hub.includes(x),'Percorso integrato mancante in Salute: '+x);
for(const x of ['INPS','ARERA','ADA','CREA','LEA','104/1992','accompagnamento','costo per porzione'])
 assert.ok(social.toLowerCase().includes(x.toLowerCase()),'Dossier interdisciplinare senza fonte/requisito: '+x);
assert.ok(rights.includes('href="./#rubriche">Esplora tutte le rubriche'),'Manca il collegamento alle rubriche');
for(const [text,what] of [
 ['611,85 €','valore minimo pensionistico 2026'],
 ['546,24 €','assegno sociale 2026'],
 ['80 € ogni due mesi','Carta acquisti 65+'],
 ['8.230,81 €','ISEE Carta acquisti'],
 ['9.796 €','ISEE ARERA'],
 ['10.140 €','ISEE ADI'],
 ['Carta «Dedicata a te» 2026–2027','distinzione Carta Dedicata a te'],
 ['non è una prestazione automaticamente accessibile a pensionati soli','nessun falso diritto Carta Dedicata a te'],
 ['legge 104/1992','legge 104 e invalidita separate'],
 ['servizio sociale del Comune','aiuti territoriali nazionali']
])assert.ok(rights.toLowerCase().includes(text.toLowerCase()),'Manca informazione nazionale su anziani e pensioni: '+what);
for(const text of ['La spesa alimentare quando la pensione è molto bassa','ingredienti','cibo, bollette, medicine e trasporti','peso sgocciolato','prezzo al kg','acquisti','non è automaticamente destinata a pensionati soli'])assert.ok(med.includes(text),'Dieta mediterranea non collega costo, dignita e tutele: '+text);
for(const text of ['Carta acquisti ordinaria over 65','Pensione','Carta «Dedicata a te»','impossibilità','ARERA','legge 104'])assert.ok(social.toLowerCase().includes(text.toLowerCase()),'Dossier tutele e leggi incompleto: '+text);

const ledger=JSON.parse(read('FONTI/registro-dati-variabili-2026.json'));
assert.equal(ledger.territorio,'Italia (nazionale)','Registro economico non nazionale');
assert.ok(/^\d{4}-\d{2}-\d{2}$/.test(ledger.ultimo_controllo),'Manca data di controllo');
const expected={'inps_trattamento_minimo':'611,85','inps_assegno_sociale':'546,24','inps_maggiorazione_sociale_incremento_2026':'+20','arera_bonus_sociali_isee_ordinario':'9.796','inps_carta_acquisti_anziani':'80','inps_carta_dedicata_a_te':'500','inps_adi_isee':'10.140'};
for(const [key,value] of Object.entries(expected)){
 const item=ledger.dati.find(d=>d.chiave===key);
 assert.ok(item&&item.valore===value&&item.fonte.startsWith('https://')&&item.riesame,'Fonte, importo o revisione mancante: '+key);
}
// Il controllo segue l'ultimo mese definitivo registrato, conservando le voci storiche.
// Si verifica lo stesso indicatore: alimentari non lavorati, non NIC o carrello della spesa.
const istat=ledger.dati.filter(x=>/^istat_alimenti_non_lavorati_/.test(x.chiave)&&/^DEFINITIVO\b/.test(x.stato||''))
 .sort((a,b)=>String(b.periodo).localeCompare(String(a.periodo)))[0];
assert.ok(istat,'Manca il dato ISTAT definitivo degli alimentari non lavorati');
assert.match(istat.periodo,/^\d{4}-(0[1-9]|1[0-2])$/,'Periodo ISTAT non valido');
assert.match(istat.valore,/^[+-]?\d+(?:,\d+)?$/,'Valore ISTAT non valido');
assert.match(istat.pubblicato,/^\d{4}-\d{2}-\d{2}$/,'Data pubblicazione ISTAT non valida');
const istatSource=new URL(istat.fonte);
assert.equal(istatSource.origin,'https://www.istat.it','Fonte ISTAT non ufficiale');
const italianDate=date=>new Intl.DateTimeFormat('it-IT',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const monthLabel=new Intl.DateTimeFormat('it-IT',{month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(istat.periodo+'-01T12:00:00Z'));
assert.equal(istatSource.pathname,'/comunicato-stampa/prezzi-al-consumo-'+monthLabel.replace(' ','-')+'/','Fonte ISTAT riferita a un mese diverso dal registro');
assert.ok(istat.periodo<=istat.pubblicato.slice(0,7)&&istat.pubblicato<=ledger.ultimo_controllo,'Date ISTAT incoerenti con il registro');
const istatPercent=istat.valore.replace(/^\+/,'')+'%';
for(const [html,id,label] of [[rights,'dati-aggiornati','Agevolazioni'],[med,'costo-alimentare','Dieta mediterranea']]){
 const section=html.match(new RegExp('<section\\b[^>]*\\bid="'+id+'"[^>]*>[\\s\\S]*?<\\/section>','i'))?.[0];
 assert.ok(section,'Sezione dati assente: '+label);
 for(const str of [istatPercent,istat.fonte,italianDate(istat.pubblicato),monthLabel,'alimentari non lavorati','definitivi'])
  assert.ok(section.toLowerCase().includes(str.toLowerCase()),'Dato ISTAT corrente o fonte non coerente in '+label+': '+str);
}
for(const str of ['id="dati-aggiornati"','611,85','546,24','ogni mese'])
 assert.ok(rights.includes(str),'Dato variabile o data revisione assente in Agevolazioni: '+str);
for(const str of ['id="costo-alimentare"','611,85','definitivi','prezzo al kg','costo per porzione'])
 assert.ok(med.toLowerCase().includes(str.toLowerCase()),'Costo alimentare o fonte non controllata: '+str);
assert.ok(!med.includes('id="dieta-costo-reale"'),'Due capitoli duplicati sul costo del cibo');
assert.ok(med.includes('agevolazioni-diritti.html#anziani-salute-reddito'),'Manca il rinvio alle tutele');
for(const k of ['id="olio-italiano-costo"','olive raccolte e molite in Italia','100% italiano','provenienza','Regolamento delegato','2022/2104','dosatore graduato','prezzo al litro × millilitri ÷ 1.000','10 ml','non è di per sé prova','costo esatto per porzione']){
 assert.ok(med.toLowerCase().includes(k.toLowerCase()),'Olio extravergine: origine, costo o cautela mancanti '+k);
}
assert.ok(social.includes('Olio extravergine nelle ricette'),'Criterio costo olio non nel dossier');
assert.ok(med.includes('11 milioni')&&med.includes('195 Paesi'),'Studio Lancet non integrato');
assert.ok(med.includes('non era un esperimento sulla dieta mediterranea'),'Limite studio Lancet mancante');
assert.ok(med.includes('10.1016/S0140-6736(19)30041-8'),'DOI Lancet mancante');
assert.ok(med.includes('10.1056/NEJMoa1800389'),'Trial PREDIMED non distinto');
const onlineRubrics=appPage.match(/<nav aria-label="Rubriche del sito Per Me">[\s\S]*?<\/nav>/)?.[0]||'';
// La rubrica su violenza di genere resta online, senza salvataggio automatico.
const onlineOnly=(home.match(/<article class="card" data-online-only="donne-che-fanno-rete">/g)||[]).length;
assert.equal(onlineOnly,1,'Rubrica sensibile dichiarata esplicitamente come solo online');
assert.ok(!onlineRubrics.includes('donne-che-fanno-rete.html'),'Non aggiungere la rubrica sensibile ai salvataggi automatici');
assert.equal((home.match(/<article class="card"[^>]*>/g)||[]).length,(onlineRubrics.match(/<li>/g)||[]).length+onlineOnly,'Home e app devono avere le stesse rubriche, salvo la sola rubrica sensibile online');
for(const file of [guide,diabetes,diet])assert.ok(home.includes(file)||hub.includes(file),'Non raggiungibile dalla home/rubrica: '+file);
for(const [file,label] of [[diabetes,'Diabete tipo 2'],[diet,'Dieta mediterranea scientifica']]){
 assert.ok(catalogo.includes("['"+file+"', '"+label+"']"),'Rubrica non aggiunta alla PWA: '+file);
}
assert.ok(catalogo.includes('pagine.has(nome)'),'Conflitto categorico in sincronizzazione PWA');
const versionInApp=appPage.match(/main\.js\?v=(\d+)/)?.[1],versionInWorker=sw.match(/main\.js\?v=(\d+)/)?.[1];
assert.ok(versionInApp&&versionInWorker&&versionInApp===versionInWorker,'Versioni script PWA e service worker discordanti');
new vm.Script(pwa,{filename:'app/main.js'});
console.log('PASS Guida 02 e rubriche Diabete e Dieta: fonti, foto, SEO, Lancet, sicurezza, PWA.');
console.log('LIMITI: controllo statico, non un collaudo clinico o Android fisico.');

