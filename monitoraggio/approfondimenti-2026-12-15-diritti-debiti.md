# Approfondimenti di diritti, debiti e fisco — 15 dicembre 2026

Sorgente di partenza: `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`. Cinque interventi autorizzati preparati nel repository. Nessun commit, modifica a file condivisi o pubblicazione eseguita da questo agente. La pubblicazione e i controlli integrati sono gestiti dal coordinatore.

| Pagina | Intervento |
|---|---|
| `debiti-guida-09-a-chi-rivolgersi.html` | Rimosse le sei copie; percorsi nazionali CAF e patronato, cinque criteri di scelta di servizio/difensore/OCC, tre fonti specifiche al posto delle homepage generiche. |
| `agevolazioni-guida-06-affitto-sfratto-aiuti-italia.html` | Finestra 2026 marcata chiusa, recupero ID e verifica ammessi, verifica del singolo accredito distinta dal comunicato nazionale 11 dicembre; requisiti storici conservati. |
| `caregiver-familiari-fvg-contributi.html` | Tabella APA/aiuto familiare/SVI/AGD con soglie e documenti; distinzione fra i due significati CAF; ISEE sociosanitario e nucleo ristretto secondo i requisiti, esempio e documenti; fonte regionale dei servizi. |
| `fisco-730-precompilato-controlli.html` | Due sezioni con sostituto attuale/nuovo/assente, conguaglio delle imposte principali, credito/debito/saldo zero, cautela sulle imposte sostitutive e caso inventato completo. Campagna 2026 dichiarata chiusa. |
| `agevolazioni-guida-03-trasporti-italia.html` | Due esempi reali e datati, Senior IC/ICN e FrecciaSenior, con carte, età, anticipo, disponibilità e flessibilità; confronto del totale sulla stessa tratta; collegamento alla guida assistenza già esistente. |

## Fonti e perimetro del controllo

Le date nuove si riferiscono ai soli passaggi riesaminati; restano le date delle revisioni generali delle guide. Non viene attribuita una revisione clinica, legale o fiscale professionale indipendente.

### debiti-guida-09-a-chi-rivolgersi.html

Ruoli, identità, costi, delega e ricevuta esplicitati; nessuna sede personale favorita.

- https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.Portale-unico-ISEE.html
- https://www.lavoro.gov.it/temi-e-priorita/previdenza/focus-on/vigilanza-istituti-patronato/pagine/istituti-di-patronato
- https://servizi.cassaforense.it/CFor/ElencoNazionaleAvvocati/elenconazionaleavvocati_pg.cfm

### agevolazioni-guida-06-affitto-sfratto-aiuti-italia.html

Lettura diretta news MIT 3/11 dicembre; collegamento di recupero istanza confermato dalla fonte del 3 dicembre. Nessuna consultazione di domande personali.

- https://www.mit.gov.it/comunicazione/news/casa-genitori-separati-online-la-piattaforma-per-il-contributo-affitto
- https://www.mit.gov.it/comunicazione/news/genitori-separati-pubblicato-il-decreto-di-ammissibilita-delle-domande-di
- https://www.mit.gov.it/index.php/comunicazione/news/genitori-separati-mit-completati-tutti-i-pagamenti
- https://www.mit.gov.it/urp-domande-frequenti

### caregiver-familiari-fvg-contributi.html

Lette pagina FAP, circolare 2024 (pagina PDF13 su ISEE), relazione delle modifiche 2026 (AGD e rendicontazione). Non si attribuiscono importi individuali o ammissioni automatiche.

- https://www.regione.fvg.it/rafvg/cms/RAFVG/salute-sociale/interventi-socio-sanitari/FOGLIA30/
- https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/interventi-socio-sanitari/FOGLIA30/FOGLIA1/allegati/CIRCOLARE_FAP_2024.PDF#page=13
- https://www.regione.fvg.it/rafvg/export/sites/default/RAFVG/salute-sociale/interventi-socio-sanitari/FOGLIA30/FOGLIA1/allegati/2026RELAZIONE_FAP_REV.PDF
- https://www.regione.fvg.it/rafvg/cms/RAFVG/salute-sociale/sistema-sociale-sanitario/FOGLIA105/

### fisco-730-precompilato-controlli.html

Testi ufficiali completi delle due fonti principali recuperati dal coordinatore via fetch_content e letti in agenzia-730-fonti-lette.json. La precisazione sulle imposte sostitutive è riscontrata nella fonte primaria invio-della-dichiarazione1 tramite ricerca.

- https://infoprecompilata.agenziaentrate.gov.it/portale/dati-sostituto
- https://infoprecompilata.agenziaentrate.gov.it/portale/web/guest/stampa-e-invia
- https://infoprecompilata.agenziaentrate.gov.it/portale/invio-della-dichiarazione1

### agevolazioni-guida-03-trasporti-italia.html

Pagine del vettore aperte e sezioni pertinenti lette. Nessuna ricerca prezzi per una tratta o promessa di prezzo/convenienza; nessun acquisto.

- https://www.trenitalia.com/it/informazioni/la-guida-del-viaggiatore/offerte-commerciali.html
- https://www.trenitalia.com/it/offerte/frecciasenior.html

Per le due pagine principali del 730, i fallimenti del primo lettore web sono stati risolti dal coordinatore mediante un secondo canale di lettura: testi ufficiali completi conservati in `audit-work/agenzia-730-fonti-lette.json` nel lavoro di audit. Nessuna fonte secondaria è stata usata per sostituire le istruzioni dell’Agenzia.

## Verifiche eseguite

- Confronto strutturale 5/5: un solo H1 e un solo main, ID unici, ancore e collegamenti locali risolti.
- Verificata la conservazione di immagini, alt, script, fogli di stile, canonical, robots, header, footer e collegamento Facebook.
- `node scripts/audit-agevolazioni-03.cjs`: PASS.
- `node scripts/audit-agevolazioni-06.cjs`: PASS.
- `git diff --check` sui cinque HTML: PASS.
- `node scripts/audit-debiti.cjs`: non completato nella copia parziale, per assenza del file preesistente `assets/debiti-guida-01-notifica.webp`; il controllo si ferma prima dei contenuti modificati della guida 09. Non è stato registrato un PASS per questo audit.

Non sono stati verificati documenti personali, graduatorie di una persona, accrediti, bandi di tutti gli Ambiti o prenotazioni ferroviarie. Non sono state inviate richieste, aperti incarichi o acquistati servizi. Collaudo browser, offline e HTTP pubblico sono da completare nell’integrazione.
