# Approfondimenti — Vita quotidiana — 15 dicembre 2026

Revisione editoriale dei tre rilievi dell’analisi del 15 dicembre. Contenuti di partenza: file del ramo main alla revisione `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`, preparati nel mirror di lavoro dal coordinatore. L’incarico comprende l’implementazione; pubblicazione e controlli integrati sono gestiti dal coordinatore.

## Guide aggiornate

### Musei gratis e visite accessibili

File: `cultura-museo-gratis-accessibilita.html`.

Aggiunta una sezione sulle gratuità dei luoghi della cultura statali per disabilità. Distinte l’esibizione della Disability Card (Carta europea della disabilità), l’estensione all’accompagnatore con lettera A e la documentazione richiamata dalle risposte MiC per chi non presenta la carta. Esplicitata la posizione del familiare o dell’accompagnatore appartenente ai servizi di assistenza socio-sanitaria. Conservati obbligo del titolo gratuito ed eventuale prenotazione; non estese automaticamente le condizioni statali ai musei civici, regionali e privati. Inserito un esempio dichiaratamente inventato.

Fonti nuove consultate il 15 dicembre 2026:

- Direzione generale Musei, FAQ: https://musei.cultura.gov.it/faq — sezione sulla documentazione per disabilità, Disability Card, accompagnatore, titolo gratuito e prenotazione.
- Ministero della Cultura, agevolazioni: https://cultura.gov.it/agevolazioni/ — categorie nazionali e distinzione rispetto ai musei di altri enti.

### Viaggiare in treno

File: `viaggi-treno-coincidenze-assistenza.html`.

Aggiunti due pulsanti telefonici distinti: numero ordinario `+39 02 32 32 32` e numero verde `800 90 60 60` raggiungibile da fisso in Italia. Specificati orari e differenze di tariffazione. Conservato lo stile esistente dei pulsanti, che prevede caratteri leggibili, altezza minima 56 px e larghezza intera sui telefoni.

Distinti telefono/sportello, email e portale Sala Blu Online. Le soglie di invio di email e portale non sono presentate come sostitutive del tempo necessario a organizzare l’assistenza nelle stazioni interessate. Il testo invita a verificare entrambe le estremità del viaggio e i cambi e distingue invio e conferma. La pagina RFI indica il termine di 12 ore compatibilmente con gli orari delle Sale Blu; il documento RFI pubblicato dall’Autorità parla di ore lavorative. Nel testo non si impone quindi un conteggio universale delle sole ore trascorse sul calendario.

Inserita una sezione su ritardo e coincidenza persa: scelta fra rimborso, prosecuzione appena possibile o successiva; assistenza; differenza fra rimborso e indennizzo; biglietto cumulativo e contratti separati. Le indicazioni sono riferite ai servizi cui si applicano le disposizioni del regolamento europeo, senza estensione automatica a ogni regime ferroviario. Aggiunto un esempio inventato.

Fonti consultate il 15 dicembre 2026:

- RFI, canali, numeri e preavvisi delle Sale Blu: https://www.rfi.it/it/stazioni/pagine-stazioni/accessibilita/le-informazioni-sull-assistenza-delle-sale-blu-in-un-click.html
- RFI, proposta di impegni pubblicata dall’Autorità di regolazione dei trasporti, novembre 2026, pagina 2: https://www.autorita-trasporti.it/wp-content/uploads/2026/11/Impegni-delibera-n.-223_2026_signed.pdf#page=2
- Unione europea, diritti dei passeggeri ferroviari: https://europa.eu/youreurope/citizens/travel/passenger-rights/rail/index_it.htm — sezioni su ritardo, coincidenza persa, assistenza e contratti separati.

Il portale https://salabluonline.rfi.it/ è collegato dalla pagina ufficiale RFI. Non sono state inviate richieste, aperti account o effettuate telefonate.

### Perdita d’acqua e perdite occulte

File: `casa-perdita-acqua-rubinetti.html`.

Conservata la parte sulla sicurezza e sulle valvole. Aggiunta una sezione sulle tutele minime nazionali dell’articolo 19 TIMSII: confronto con il consumo medio giornaliero di riferimento, condizioni per chiedere l’attivazione, quote di fognatura/depurazione per acqua dispersa nell’ambiente, tariffa dell’acquedotto sull’eccedenza, limite della franchigia e richiamo alla rateizzazione. Non promessa la cancellazione dell’intera fattura.

Distinte regole nazionali e procedure del singolo gestore. La richiesta scritta include riferimenti di utenza/fattura, rilevazione e riparazione, documenti, calcolo, riduzioni e istruzioni di pagamento. Il testo è leggibile anche senza JavaScript. Il pulsante Copia riusa `locazioni.js?v=2`, senza modificare lo script condiviso. Una regola locale nasconde il pulsante finché la funzione non viene attivata; il testo resta selezionabile. Il ripiego previsto dallo script seleziona il testo e porta il focus alla richiesta quando gli appunti non sono disponibili.

Fonte consultata il 15 dicembre 2026:

- ARERA, TIMSII, articolo 19, pagine 17–18: https://www.arera.it/fileadmin/allegati/docs/16/218-16timsi.pdf#page=17

## Date e componenti conservati

Le date originarie restano visibili e non sono trasformate in una nuova verifica di tutte le fonti pregresse. I nuovi approfondimenti e le relative fonti riportano il 15 dicembre 2026. Aggiornato `dateModified` nei tre metadati Article, conservando `datePublished`.

Foto, testi alternativi, canonical, direttive `index,follow`, testata, navigazione e footer sono stati conservati. Non modificati sitemap, cache, cataloghi dell’app, stili condivisi o misurazioni; tali file restano sotto il controllo del coordinatore.

## Controlli effettivamente eseguiti

- PASS — parsing dei tre HTML con lxml; un solo main, article e H1; ID univoci e destinazioni dei collegamenti interni presenti.
- PASS — dati strutturati JSON leggibili e `dateModified` coerente con la revisione del 15 dicembre.
- PASS — confronto dei tre file con la base del mirror: canonical, riferimenti delle fotografie, testi alternativi, collegamento Facebook, testo di testata/footer conservati.
- PASS — `git diff --check` circoscritto ai tre HTML.
- Fonti primarie nuove aperte e lette attraverso il lettore web. Non riconfermate individualmente tutte le fonti delle edizioni originarie.

Evidenza statica: `audit-work/life-static-validation.json` nella cartella di lavoro temporanea del coordinatore.

## Collaudo browser e limiti

Il primo tentativo Playwright locale si è interrotto prima dell’apertura delle pagine: `/usr/bin/chromium` è un launcher che rimanda a `/usr/lib/chromium/chromium`, binario assente. Non è stato registrato alcun PASS per questo tentativo. Nel mirror mancavano inoltre i byte delle fotografie locali: sono conservati i riferimenti originali, ma il caricamento reale non è stato attestato qui.

Il coordinatore ha predisposto un collaudo nel checkout completo su GitHub Actions con Chromium, comprendente reflow, fotografie, pulsanti telefonici, copia, ripiego con appunti negati e sincronizzazione/riapertura offline. Fino al suo esito, tali verifiche dinamiche e il controllo della pubblicazione restano da documentare. Lo script locale preparato `audit-work/validate-life.cjs` non è una prova superata.

Questa è una revisione editoriale con strumenti AI: non una revisione professionale giuridica o di sicurezza indipendente, una prova su Samsung fisico o una certificazione di accessibilità.
