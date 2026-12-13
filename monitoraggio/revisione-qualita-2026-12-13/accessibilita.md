# Per Me — Revisione accessibilità e uso da smartphone del 13 dicembre 2026

## Risultato definitivo verificato

La versione integrata del repository è stata ricontrollata su **tutte le 225 pagine della sitemap attuale**, con Chromium 158.0.8127.0, Playwright e axe-core 4.14.1. Scansione finale iniziata il 13/12/2026 09:23:53 Europe/Rome e conclusa il 13/12/2026 09:24:31 Europe/Rome: **PASS**. La rete esterna è stata bloccata: nessun voto, visita o contatore di produzione è stato incrementato dal collaudo. Nessuna pubblicazione effettuata da questo agente.

| Controllo | Esito definitivo |
|---|---|
| Risposta HTTP sul server locale | 225/225 HTTP 200 |
| Un h1, un main, lingua italiana e primo focus sul salto al main | 225/225 |
| Larghezza effettiva del viewport: prova 390 px | 225/225 effettivamente a 390 px |
| Larghezza effettiva del viewport: prova 320 px | 225/225 effettivamente a 320 px |
| Prova 320 px con dimensioni di tutti i caratteri raddoppiate | 225/225 restano a 320 px, nessun overflow di pagina |
| Violazioni segnalate da axe, tag WCAG A/AA fino a 2.2 | 0 |
| Errori JavaScript ricevuti durante la scansione | 0 |
| Guardia sul rilevamento dell’overflow | PASS: pagina sintetica da 900 px respinta; adattabile accettata |
| Prove mirate su condivisione, tastiera, copia e senza JavaScript | 13/13 PASS |

Il ridimensionamento raddoppia la dimensione calcolata di ogni elemento, compresi i testi definiti in pixel fissi. Non viene presentato come zoom nativo del browser o prova su Samsung fisico. La scansione riguarda gli stati iniziali delle pagine; le prove dei blocchi di condivisione coprono anche gli stati aperto e di errore.

## Rettifica delle prime misure e controllo contro i falsi positivi

**Le prime misure di overflow al 200% sono state rettificate.** La prima versione dello scanner confrontava la larghezza del documento con `window.innerWidth`. Su Chromium mobile, in presenza di contenuto troppo largo, anche `innerWidth` può allargarsi: il confronto lasciava passare sette pagine che uscivano dal viewport richiesto. Non era un esito valido per quei sette casi. La prova sintetica negativa ha fatto emergere il difetto del controllo; i relativi dati sono conservati come evidenze intermedie e non sono usati per attestare l’esito definitivo.

Il controllo persistente confronta ora `documentElement.scrollWidth` con `documentElement.clientWidth`, cioè la larghezza effettiva del documento visibile, e conserva anche `innerWidth` per diagnosi. Prima della scansione esegue sempre due prove su un DOM reale in Chromium mobile, usando **la stessa funzione di misura** delle pagine del sito. Con viewport 320 px e contenuto fisso di 900 px rileva un documento largo 908 px e un overflow vero, anche se `innerWidth` arriva a 908 px. La versione adattabile misura 320 px senza overflow. Se questa guardia non distingue i due casi, lo scanner termina con errore.

Con la misura corretta sono stati prima rilevati, poi risolti e ricontrollati questi problemi:

| Pagina | Larghezza prima, al 200% su viewport 320 px | Causa e correzione |
|---|---|---|
| `metodo.html` | 587 px | Dominio tecnico in un elemento code e parole lunghe: consentito l’andare a capo nel main. |
| `debiti-guida-02-controllare-debiti.html` | 384 px | I riquadri della griglia imponevano una larghezza minima derivata dal testo: min-width:0 sui figli. |
| `debiti-guida-03-cartella-errata.html` | 341 px | Stessa causa nei riquadri delle scadenze: min-width:0 sui figli. |
| `strumenti/verbale-riconsegna-locazione.html` | 326 px | Una parola lunga nel titolo: consentito l’andare a capo nel main. |
| `strumenti/orientamento-benefici.html` | 355 px | Titolo e testo con parole più larghe della colonna: consentito l’andare a capo nel main. |
| `app/menu-mediterraneo.html` | 535 px | Titolo, riepiloghi e termini lunghi: consentito l’andare a capo nel main della pagina del menu. |
| `strumenti/costo-pasto-mediterraneo.html` | 407 px | Minimo intrinseco dei gruppi di campi e parole lunghe: fieldset adattabili, legenda entro la colonna e testo a capo. |

**Non sono stati nascosti o tagliati testi, ridotti caratteri o applicati `overflow-x:hidden` / `clip` alla pagina.** Le parole vengono mandate a capo quando non entrano e i contenitori possono restringersi. Le sette prove mirate sono state superate; il controllo completo successivo ha confermato 225/225 pagine a larghezza effettiva 320 px anche con ogni font raddoppiato.

## Altre correzioni preparate

**Condivisione della guida: priorità media.** In sei pagine il campo per copiare l’indirizzo e il pulsante «Copia il link» conservavano lo stile nativo, con altezza di circa 21 px e caratteri del pulsante di 13,33 px. L’apertura «Condividi questo link» misurava 29–31 px. La presenza di spazio intorno ai controlli può evitare una violazione automatica della soglia minima WCAG; restavano poco adatti a persone con difficoltà visive e di precisione sul telefono. Aggiunto in `style.css` uno stile circoscritto al blocco: area di tocco minima 56 px, caratteri almeno 18 px, contrasto bianco su verde scuro per il pulsante, focus visibile e larghezza intera sui telefoni. L’indirizzo rimane selezionabile senza JavaScript.

Pagine coinvolte:

- `come-leggere-busta-paga.html`
- `digitale-telefono-leggibile.html`
- `libretto-famiglia-aiuti-occasionali.html`
- `per-me-app-installare-salvare-guide.html`
- `per-me-guide-offline-cerca-preferiti.html`
- `menu-lista-spesa-calcolatore-stampa.html`

**Copia della richiesta INPS: priorità media.** In `inps-prestazione-sospesa-respinta-cosa-fare.html` il solo elemento `button.button` aveva un’altezza di circa 43 px, perché diverse regole di stile dei pulsanti delle guide erano limitate ai collegamenti `a.button`. Aggiunta una regola mirata al pulsante, con le stesse caratteristiche leggibili e altezza minima 56 px. Non modificato il suo funzionamento.

**Testi secondari troppo piccoli: priorità media.** Prima della correzione, 93 pagine presentavano almeno un testo sotto 16 px nei selettori scansionati (`p`, intestazioni, etichette, riepiloghi, `small`, didascalie, link di navigazione e pulsanti). Nella maggior parte dei casi erano le note sulla responsabilità editoriale, ridotte a 15,5 px. In quattro ricette del lievito erano gli orari delle lavorazioni, a 15,47 px. Due etichette delle guide previdenziali erano a 15,98 px. Alzati i caratteri di tali componenti senza ridurre il testo o nasconderlo. Nel controllo finale nessuno dei selettori scansionati presenta testi sotto 16 px. Questo non significa che tutto il sito abbia corpo minimo 18 px: il corpo generale rimane quello esistente.

File modificati dall’agente: **`style.css`, `lievito-madre.css`, `app/menu-mediterraneo.css` e il nuovo `scripts/collaudo-accessibilita-integrale.cjs`**. Nessuna modifica dell’agente a logo, JavaScript di prodotto, analytics, service worker o dati editoriali. Le versioni delle risorse e i contenuti integrati dal coordinatore sono stati inclusi nel ricontrollo.

## Prove mirate dei sei blocchi di condivisione

Tutte le sei pagine sono state provate a 320 px, al 100% e al 200% della radice CSS. In ciascuna prova: primo Tab sul collegamento al contenuto; Invio e successivo Tab all’interno del main; apertura del riepilogo con Invio; misurazione di riepilogo, campo e pulsante; attivazione da tastiera; copia con appunti simulati; negazione degli appunti e verifica del focus e della selezione completa del campo; controllo della pagina con il riquadro aperto; nuova scansione axe dello stato aperto. Una prova aggiuntiva con JavaScript disabilitato conferma che il campo resta visibile e il pulsante inattivo rimane nascosto.

Il collegamento per saltare al contenuto non rende sempre il main `document.activeElement` in Chromium: è stato verificato il comportamento utile, cioè che il successivo Tab riparta dentro il contenuto. Non è stato registrato un errore basandosi sul solo nome dell’elemento attivo.

Ispezionata anche una schermata a 320 px del blocco aperto: il testo è leggibile, il pulsante non è tagliato e lo stato di copia manuale rimane visibile. La schermata serve al controllo interno e non viene presentata come fotografia di un Samsung. Le pagine `salute-guida-07-cup-prenotazioni-liste-attesa.html` e `metodo.html` hanno inoltre superato il ricontrollo dopo l’integrazione delle fonti e della voce Privacy; la correttezza semantica delle fonti resta affidata ai revisori competenti.

## Limiti da mantenere espliciti

Gli strumenti dinamici e i percorsi offline sono affidati al revisore del funzionamento. Non sono stati verificati con questo agente ogni combinazione di dati dei moduli, tutte le voci di ogni lettore schermo, la resa di ciascuna pagina stampata o i colori di ogni pixel. Il controllo della pagina nel suo complesso non dimostra l’assenza di scorrimento interno nei campi di testo: il testo lungo in un input può normalmente essere selezionato e fatto scorrere.

axe ha lasciato controlli da esaminare manualmente sulle seguenti pagine; «nessuna violazione segnalata» non equivale a «tutti i controlli superati»:

| Regola axe con risultato incompleto | Pagine interessate |
|---|---|
| `aria-prohibited-attr` | 10 |
| `color-contrast` | 213 |
| `label-content-name-mismatch` | 206 |
| `video-caption` | 1 |

Non è stata effettuata una certificazione WCAG 2.2 AA né una prova con TalkBack su telefono fisico, VoiceOver, Firefox o Safari. Riproduzione vocale e installazione reale richiedono i rispettivi collaudi. L’automazione non sostituisce una verifica con lettori e persone che usano tecnologie assistive. I test sono locali: resta necessaria la verifica della pubblicazione effettiva dopo il rilascio.

## Riferimenti primari usati per i criteri

- W3C WAI, [ingrandimento del testo fino al 200%](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html), criterio 1.4.4.
- W3C WAI, [adattamento del contenuto a 320 CSS px](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html), criterio 1.4.10.
- W3C WAI, [dimensione minima degli obiettivi e relative eccezioni](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html), criterio 2.5.8. La soglia AA è 24×24 CSS px con eccezioni; i 56 px applicati ai controlli corretti sono lo standard pratico più ampio richiesto dal progetto.

## Evidenze e ripetibilità

Il controllo persistente `scripts/collaudo-accessibilita-integrale.cjs` usa `playwright` e `axe-core`, ricava il repository da `__dirname`, avvia un server Node su una porta libera assegnata dal sistema e blocca tutte le richieste fuori da quella precisa origine locale. Può usare `PERME_TEST_CHROME` oppure `PERME_BROWSER_CHANNEL`; non contiene dipendenze dal binario temporaneo usato in questa sessione. L’opzione `--report` consente di scegliere il file; il percorso predefinito è `monitoraggio/ultimo-collaudo-accessibilita-integrale.json`. Il codice di uscita è 1 quando si trova un problema. La guardia DOM 900 px / 320 px viene sempre eseguita prima delle pagine.

- `audit/accessibilita-integrata.json`: **evidenza definitiva**, tutte le 225 pagine dopo correzioni con misura clientWidth e guardia DOM.
- `audit/accessibilita-prima-correzione-viewport.json`: prova con misura corretta prima dei sette ultimi fix; riporta FAIL e i sette problemi.
- `audit/accessibilita-sette-corrette.json`: sette prove mirate dopo i fix, tutte PASS.
- `audit/accessibilita-prima.json`: prima scansione per caratteri piccoli e controlli, utilizzabile per quei dati; la sua vecchia misura di overflow non è l’esito definitivo.
- `audit/accessibilita-radice.json` e `audit/accessibilita-scan.json`: evidenze intermedie, non usarle come attestazione finale dell’overflow.
- `audit/accessibilita-controlli.cjs` e `audit/accessibilita-controlli.json`: 13 prove mirate di copia e tastiera, tutte PASS.
- `audit/accessibilita-prova-rilevamento/negativa.json` e `positiva.json`: conferma isolata del codice di uscita 1/0 della guardia corretta prima della sua integrazione all’avvio.

## Copertura integrale delle pagine

Le righe attestano solo HTTP locale, struttura indicata, reflow e risultato automatico axe nello stato iniziale; non una revisione semantica completa del contenuto.

| Pagina nella sitemap | HTTP locale | Axe: violazioni segnalate | Viewport 320 px / caratteri 200%: documento entro il viewport |
|---|---|---|---|
| `acquisti-contratti.html` | 200 | 0 | Sì |
| `acquisti-garanzia-prodotto-difettoso.html` | 200 | 0 | Sì |
| `acquisti-recesso-resi-rimborsi.html` | 200 | 0 | Sì |
| `agenda-personale.html` | 200 | 0 | Sì |
| `agenti-ai-incarichi-risultati.html` | 200 | 0 | Sì |
| `agevolazioni-diritti.html` | 200 | 0 | Sì |
| `agevolazioni-guida-01-isee-corrente.html` | 200 | 0 | Sì |
| `agevolazioni-guida-02-bonus-sociali.html` | 200 | 0 | Sì |
| `agevolazioni-guida-03-trasporti-fvg.html` | 200 | 0 | Sì |
| `agevolazioni-guida-03-trasporti-italia.html` | 200 | 0 | Sì |
| `agevolazioni-guida-04-esenzioni-ticket-fvg.html` | 200 | 0 | Sì |
| `agevolazioni-guida-04-esenzioni-ticket-italia.html` | 200 | 0 | Sì |
| `agevolazioni-guida-05-comune-servizi-sociali-italia.html` | 200 | 0 | Sì |
| `agevolazioni-guida-06-affitto-sfratto-aiuti-italia.html` | 200 | 0 | Sì |
| `agevolazioni-guida-07-patrocinio-spese-stato.html` | 200 | 0 | Sì |
| `agevolazioni-guida-08-assegno-unico-aiuti-famiglie-2026.html` | 200 | 0 | Sì |
| `agevolazioni-guida-09-locazioni-abitative.html` | 200 | 0 | Sì |
| `aiutami-ad-aiutarti.html` | 200 | 0 | Sì |
| `aoi-invalidita-civile-differenze.html` | 200 | 0 | Sì |
| `app/` | 200 | 0 | Sì |
| `app/menu-mediterraneo.html` | 200 | 0 | Sì |
| `assegno-ordinario-invalidita-requisiti-conferma.html` | 200 | 0 | Sì |
| `bonus-mamme-2026-domanda-requisiti.html` | 200 | 0 | Sì |
| `calcolatore-pensione-italia-estero.html` | 200 | 0 | Sì |
| `caregiver-familiari-anziani-disabilita-legge-104.html` | 200 | 0 | Sì |
| `caregiver-familiari-fvg-contributi.html` | 200 | 0 | Sì |
| `casa-autonomia-quotidiana.html` | 200 | 0 | Sì |
| `casa-luce-contrasti.html` | 200 | 0 | Sì |
| `casa-perdita-acqua-rubinetti.html` | 200 | 0 | Sì |
| `ccnl-inquadramento-livello-superminimo.html` | 200 | 0 | Sì |
| `cedolino-pensione-obism-arretrati-verificare-importi.html` | 200 | 0 | Sì |
| `chi-siamo.html` | 200 | 0 | Sì |
| `come-leggere-busta-paga.html` | 200 | 0 | Sì |
| `contributi-colf-badanti-pagamenti-2026.html` | 200 | 0 | Sì |
| `contributi-inps-estratto-conto-pensione-vicina.html` | 200 | 0 | Sì |
| `controllare-cedolino-cassa-integrazione-solidarieta.html` | 200 | 0 | Sì |
| `cultura-biblioteca-prestito-gruppi.html` | 200 | 0 | Sì |
| `cultura-museo-gratis-accessibilita.html` | 200 | 0 | Sì |
| `da-dove-cominciare.html` | 200 | 0 | Sì |
| `dal-lordo-al-netto.html` | 200 | 0 | Sì |
| `debiti-cartelle.html` | 200 | 0 | Sì |
| `debiti-guida-01-leggere-cartella.html` | 200 | 0 | Sì |
| `debiti-guida-02-controllare-debiti.html` | 200 | 0 | Sì |
| `debiti-guida-03-cartella-errata.html` | 200 | 0 | Sì |
| `debiti-guida-04-rateizzazione.html` | 200 | 0 | Sì |
| `debiti-guida-05-rottamazione.html` | 200 | 0 | Sì |
| `debiti-guida-06-fermo-pignoramento.html` | 200 | 0 | Sì |
| `debiti-guida-07-banche-bollette.html` | 200 | 0 | Sì |
| `debiti-guida-08-sovraindebitamento.html` | 200 | 0 | Sì |
| `debiti-guida-09-a-chi-rivolgersi.html` | 200 | 0 | Sì |
| `diabete-guida-01-cause-sintomi-diagnosi.html` | 200 | 0 | Sì |
| `diabete-guida-02-glicemia-hba1c-sensori-ipoglicemia.html` | 200 | 0 | Sì |
| `diabete-guida-03-farmaci-insulina-sicurezza.html` | 200 | 0 | Sì |
| `diabete-guida-04-alimentazione-terapia-carboidrati.html` | 200 | 0 | Sì |
| `diabete-guida-05-coronarie-rischio-prevenzione.html` | 200 | 0 | Sì |
| `diabete-guida-06-scompenso-miocardio-aritmie.html` | 200 | 0 | Sì |
| `diabete-guida-07-ictus-tia-prevenzione.html` | 200 | 0 | Sì |
| `diabete-guida-08-arteriopatia-periferica-gambe.html` | 200 | 0 | Sì |
| `diabete-guida-09-retinopatia-edema-maculare-vista.html` | 200 | 0 | Sì |
| `diabete-guida-10-cataratta-glaucoma-occhio-secco.html` | 200 | 0 | Sì |
| `diabete-guida-11-reni-albuminuria-funzione-renale.html` | 200 | 0 | Sì |
| `diabete-guida-12-neuropatie-periferiche-piede-sensibilita.html` | 200 | 0 | Sì |
| `diabete-guida-13-neuropatia-autonomica-cardiovascolare.html` | 200 | 0 | Sì |
| `diabete-guida-14-neuropatia-digestiva-gastroparesi-intestino.html` | 200 | 0 | Sì |
| `diabete-guida-15-vescica-incontinenza-sessualita.html` | 200 | 0 | Sì |
| `diabete-guida-16-piede-diabetico-ulcere-infezioni-charcot.html` | 200 | 0 | Sì |
| `diabete-guida-17-bocca-denti-gengive-parodontite.html` | 200 | 0 | Sì |
| `diabete-guida-18-cute-dermopatia-necrobiosi-infezioni.html` | 200 | 0 | Sì |
| `diabete-guida-19-infezioni-vaccini-giorni-malattia.html` | 200 | 0 | Sì |
| `diabete-guida-20-fegato-masld-mash-fibrosi-cirrosi.html` | 200 | 0 | Sì |
| `diabete-guida-21-pancreas-pancreatite-insufficienza-esocrina.html` | 200 | 0 | Sì |
| `diabete-guida-22-mani-spalle-dito-scatto-dupuytren-tunnel-carpale.html` | 200 | 0 | Sì |
| `diabete-guida-23-ossa-osteoporosi-sarcopenia-fratture-fragilita.html` | 200 | 0 | Sì |
| `diabete-guida-24-udito-apnee-sonno-alterazioni-sensoriali.html` | 200 | 0 | Sì |
| `diabete-guida-25-salute-mentale-depressione-distress-demenza.html` | 200 | 0 | Sì |
| `diabete-guida-26-tumori-rischio-screening-prevenzione.html` | 200 | 0 | Sì |
| `diabete-guida-27-urgenze-metaboliche-ipoglicemia-chetoacidosi-stato-iperosmolare.html` | 200 | 0 | Sì |
| `diabete-guida-28-effetti-indesiderati-sicurezza-farmaci.html` | 200 | 0 | Sì |
| `diabete-guida-29-gravidanza-fertilita-ormoni.html` | 200 | 0 | Sì |
| `diabete-guida-30-anziani-fragilita-pensioni-basse-cure-tutele.html` | 200 | 0 | Sì |
| `diabete-tipo-2.html` | 200 | 0 | Sì |
| `dieta-guida-01-modello-mediterraneo-diabete-evidenze.html` | 200 | 0 | Sì |
| `dieta-guida-02-prevenzione-cardiovascolare-studi.html` | 200 | 0 | Sì |
| `dieta-guida-03-carboidrati-fibre-indice-carico-glicemico.html` | 200 | 0 | Sì |
| `dieta-guida-04-porzioni-pesi-crudo-cotto-tabelle-crea.html` | 200 | 0 | Sì |
| `dieta-guida-05-grassi-olio-evo-origine-etichette-costi.html` | 200 | 0 | Sì |
| `dieta-guida-06-diabete-cuore-piano-alimentare-sicuro.html` | 200 | 0 | Sì |
| `dieta-guida-07-etichette-sale-zuccheri-allergeni.html` | 200 | 0 | Sì |
| `dieta-guida-08-ricette-mediterranee-economiche-valori.html` | 200 | 0 | Sì |
| `dieta-mediterranea-ricette.html` | 200 | 0 | Sì |
| `dieta-mediterranea-scientifica.html` | 200 | 0 | Sì |
| `dieta-ricette-colazioni.html` | 200 | 0 | Sì |
| `dieta-ricette-minestre-legumi.html` | 200 | 0 | Sì |
| `dieta-ricette-pesce.html` | 200 | 0 | Sì |
| `dieta-ricette-piatti-legumi.html` | 200 | 0 | Sì |
| `dieta-ricette-ricotta.html` | 200 | 0 | Sì |
| `dieta-ricette-uova-carne-bianca.html` | 200 | 0 | Sì |
| `digitale-documenti-telefono-pdf-allegati.html` | 200 | 0 | Sì |
| `digitale-io-pagopa-avvisi-ricevute.html` | 200 | 0 | Sì |
| `digitale-quotidiano.html` | 200 | 0 | Sì |
| `digitale-sicurezza-messaggi-accessi.html` | 200 | 0 | Sì |
| `digitale-spid-cie-accesso-recupero.html` | 200 | 0 | Sì |
| `digitale-telefono-leggibile.html` | 200 | 0 | Sì |
| `dove-chiedere-aiuto.html` | 200 | 0 | Sì |
| `farine-quale-scegliere.html` | 200 | 0 | Sì |
| `fisco-730-precompilato-controlli.html` | 200 | 0 | Sì |
| `fisco-f24-verifica-pagamento.html` | 200 | 0 | Sì |
| `fisco-semplice.html` | 200 | 0 | Sì |
| `gestione-separata-rimborso-contributi-massimale.html` | 200 | 0 | Sì |
| `gradimento.html` | 200 | 0 | Sì |
| `ho-ricevuto-una-lettera.html` | 200 | 0 | Sì |
| `index.html` | 200 | 0 | Sì |
| `inps-contatti-telefono-richieste-appuntamenti.html` | 200 | 0 | Sì |
| `inps-malattia-pagamento-diretto-sr212.html` | 200 | 0 | Sì |
| `inps-mobile-5-novita.html` | 200 | 0 | Sì |
| `inps-prestazione-sospesa-respinta-cosa-fare.html` | 200 | 0 | Sì |
| `inps-send-indebiti-notifiche-2027.html` | 200 | 0 | Sì |
| `instagram.html` | 200 | 0 | Sì |
| `italia-turchia-previdenza-distacco-contributi.html` | 200 | 0 | Sì |
| `lavoro-guida-07-cigo-cigs-fis-solidarieta.html` | 200 | 0 | Sì |
| `lavoro-guida-08-pagamento-cassa-integrazione-inps-ritardi.html` | 200 | 0 | Sì |
| `lavoro-guida-09-ferie-tredicesima-tfr-cassa-integrazione.html` | 200 | 0 | Sì |
| `lavoro-guida-10-fine-rapporto-documenti-tutele.html` | 200 | 0 | Sì |
| `lavoro-guida-11-naspi-domanda-scadenze.html` | 200 | 0 | Sì |
| `lavoro-guida-12-tfr-pagamento-fondo-garanzia.html` | 200 | 0 | Sì |
| `lavoro-guida-13-cercare-lavoro-dopo-50-anni.html` | 200 | 0 | Sì |
| `libretto-famiglia-aiuti-occasionali.html` | 200 | 0 | Sì |
| `licoli-da-zero.html` | 200 | 0 | Sì |
| `lievito-madre.html` | 200 | 0 | Sì |
| `menu-lista-spesa-calcolatore-stampa.html` | 200 | 0 | Sì |
| `menu-mediterraneo-14-20-dicembre-2026.html` | 200 | 0 | Sì |
| `menu-mediterraneo-30-novembre-6-dicembre-2026.html` | 200 | 0 | Sì |
| `menu-mediterraneo-7-13-dicembre-2026.html` | 200 | 0 | Sì |
| `metodo.html` | 200 | 0 | Sì |
| `modelli-e-strumenti.html` | 200 | 0 | Sì |
| `monitoraggio.html` | 200 | 0 | Sì |
| `occhio-alle-truffe.html` | 200 | 0 | Sì |
| `ore-ferie-permessi-malattia-straordinari.html` | 200 | 0 | Sì |
| `pane-500g-friggitrice-8-litri.html` | 200 | 0 | Sì |
| `pasta-madre-solida-da-zero.html` | 200 | 0 | Sì |
| `pensionati-estero-budget.html` | 200 | 0 | Sì |
| `pensionati-estero-mete.html` | 200 | 0 | Sì |
| `pensionati-estero-trasferimento.html` | 200 | 0 | Sì |
| `pensionati-estero.html` | 200 | 0 | Sì |
| `pensione-cumulo-organizzazioni-internazionali.html` | 200 | 0 | Sì |
| `pensione-invalidita.html` | 200 | 0 | Sì |
| `per-me-app-installare-salvare-guide.html` | 200 | 0 | Sì |
| `per-me-da-ascoltare.html` | 200 | 0 | Sì |
| `per-me-guide-offline-cerca-preferiti.html` | 200 | 0 | Sì |
| `pizza-napoletana-con-licoli.html` | 200 | 0 | Sì |
| `prova-lettori.html` | 200 | 0 | Sì |
| `redditi-red-comunicazioni-obbligatorie-inps.html` | 200 | 0 | Sì |
| `relazioni-cultura-tempo-libero.html` | 200 | 0 | Sì |
| `ricetta-frittata-zucca-spinaci-pane-integrale.html` | 200 | 0 | Sì |
| `ricetta-insalata-borlotti-riso-integrale-pomodori.html` | 200 | 0 | Sì |
| `ricetta-merluzzo-patate-finocchio-limone.html` | 200 | 0 | Sì |
| `ricetta-pasta-integrale-ceci-cavolfiore.html` | 200 | 0 | Sì |
| `ricetta-riso-integrale-pollo-radicchio-noci.html` | 200 | 0 | Sì |
| `ricetta-zuppa-lenticchie-patate-carote.html` | 200 | 0 | Sì |
| `ricetta-zuppa-orzo-lenticchie-porro-carota.html` | 200 | 0 | Sì |
| `riesame-ricorso-inps-termini.html` | 200 | 0 | Sì |
| `risparmio-bollette.html` | 200 | 0 | Sì |
| `risparmio-spesa-una-due-persone.html` | 200 | 0 | Sì |
| `risparmio-telefono-internet.html` | 200 | 0 | Sì |
| `salute-autonomia.html` | 200 | 0 | Sì |
| `salute-guida-01-preparare-visita.html` | 200 | 0 | Sì |
| `salute-guida-02-cardiopatia-ischemica-infarto-stent-bypass.html` | 200 | 0 | Sì |
| `salute-guida-03-dopo-infarto-stent-bypass-riabilitazione.html` | 200 | 0 | Sì |
| `salute-guida-04-esami-cardiologici-ecg-eco-holter.html` | 200 | 0 | Sì |
| `salute-guida-05-fascicolo-sanitario-elettronico-privacy-referti.html` | 200 | 0 | Sì |
| `salute-guida-06-dimissione-ospedale-ritorno-casa.html` | 200 | 0 | Sì |
| `salute-guida-07-cup-prenotazioni-liste-attesa.html` | 200 | 0 | Sì |
| `salute-guida-08-patente-malattie-croniche-certificati.html` | 200 | 0 | Sì |
| `scadenze-del-mese.html` | 200 | 0 | Sì |
| `soldi-lavoro.html` | 200 | 0 | Sì |
| `spendere-meno-vivere-meglio.html` | 200 | 0 | Sì |
| `spesa-mediterranea-confronto-offerte-fvg-2026-12-01.html` | 200 | 0 | Sì |
| `stipendio-diminuito-cosa-controllare.html` | 200 | 0 | Sì |
| `strumenti/bilancio-familiare.html` | 200 | 0 | Sì |
| `strumenti/costo-pasto-mediterraneo.html` | 200 | 0 | Sì |
| `strumenti/costo-spesa-settimanale.html` | 200 | 0 | Sì |
| `strumenti/orientamento-benefici.html` | 200 | 0 | Sì |
| `strumenti/verbale-riconsegna-locazione.html` | 200 | 0 | Sì |
| `tangzhong-autolisi-biga-poolish.html` | 200 | 0 | Sì |
| `truffe-acquisti-social-merce-mai-arrivata.html` | 200 | 0 | Sì |
| `truffe-bancomat-falso-acquirente.html` | 200 | 0 | Sì |
| `truffe-case-vacanza-inesistenti.html` | 200 | 0 | Sì |
| `truffe-falsa-beneficenza.html` | 200 | 0 | Sì |
| `truffe-false-multe-pedaggi.html` | 200 | 0 | Sì |
| `truffe-falsi-investimenti.html` | 200 | 0 | Sì |
| `truffe-falsi-rimborsi-inps-tari.html` | 200 | 0 | Sì |
| `truffe-falso-aggiornamento-io.html` | 200 | 0 | Sì |
| `truffe-falso-canone-spid.html` | 200 | 0 | Sì |
| `truffe-falso-operatore-banca-conto-sicuro.html` | 200 | 0 | Sì |
| `truffe-falso-pacco-consegna.html` | 200 | 0 | Sì |
| `truffe-falso-recupero-fondi.html` | 200 | 0 | Sì |
| `truffe-falso-tecnico-casa.html` | 200 | 0 | Sì |
| `truffe-finta-perizia-gioielli.html` | 200 | 0 | Sì |
| `truffe-finto-carabiniere-incidente.html` | 200 | 0 | Sì |
| `truffe-furto-identita-conti-prestiti.html` | 200 | 0 | Sì |
| `truffe-iban-contraffatto.html` | 200 | 0 | Sì |
| `truffe-inps-documenti-prestazione.html` | 200 | 0 | Sì |
| `truffe-lavoro-online-anticipi.html` | 200 | 0 | Sì |
| `truffe-marketplace-falso-pagamento-sicuro.html` | 200 | 0 | Sì |
| `truffe-polizze-contraffatte.html` | 200 | 0 | Sì |
| `truffe-prestiti-inesistenti.html` | 200 | 0 | Sì |
| `truffe-sentimentali-ricatti.html` | 200 | 0 | Sì |
| `truffe-specchietto-falso-incidente.html` | 200 | 0 | Sì |
| `truffe-voto-whatsapp-furto-account.html` | 200 | 0 | Sì |
| `truffe-whatsapp-prestito-urgente.html` | 200 | 0 | Sì |
| `tutor-ai-android-primi-passi.html` | 200 | 0 | Sì |
| `tutor-ai-conversazione-correzioni.html` | 200 | 0 | Sì |
| `tutor-ai-privacy-truffe.html` | 200 | 0 | Sì |
| `tutor-ai-quando-chiedere-aiuto.html` | 200 | 0 | Sì |
| `tutor-ai-riassumere-confrontare.html` | 200 | 0 | Sì |
| `tutor-ai-verifica-fonti-date.html` | 200 | 0 | Sì |
| `tutor-ai.html` | 200 | 0 | Sì |
| `tutorial-smartphone.html` | 200 | 0 | Sì |
| `un-passo-alla-volta.html` | 200 | 0 | Sì |
| `una-domanda-una-soluzione.html` | 200 | 0 | Sì |
| `verbale-invalidita-civile-legge-104-come-leggerlo.html` | 200 | 0 | Sì |
| `viaggi-costo-soggiorno-breve.html` | 200 | 0 | Sì |
| `viaggi-piccole-partenze.html` | 200 | 0 | Sì |
| `viaggi-treno-coincidenze-assistenza.html` | 200 | 0 | Sì |
| `vivere-soli-dopo-60-anni.html` | 200 | 0 | Sì |

## Appendice — Esame ragionato dei risultati axe incompleti

Questa appendice approfondisce i quattro tipi di risultato `incomplete` riportati dalla scansione completa. Sono stati estratti i nodi reali, i messaggi dei singoli controlli, gli stili calcolati e rappresentazioni dell’albero di accessibilità su **14 pagine campione**. Per il problema ARIA il controllo copre tutte le dieci pagine interessate, non soltanto un campione. Le verifiche sono state effettuate con rete esterna bloccata e senza inviare voti.

Il controllo completo delle 225 pagine riportato sopra precede la correzione semantica dei quattordici contenitori descritta qui. I controlli mirati successivi attestano 14 nomi esposti su 14 e nessun `aria-prohibited-attr` residuo nelle dieci pagine; il coordinatore esegue il ricontrollo completo dopo l’integrazione finale. Il conteggio precedente di dieci pagine ARIA incomplete va quindi letto come rilievo corretto con questo intervento.

### Contrasto: motivi effettivi e verifica dei componenti condivisi

I messaggi del campione non sono tutti uguali. Sono stati individuati quattro motivi:

| Motivo restituito da axe | Nodi reali del campione | Esame effettuato |
|---|---|---|
| `bgGradient` | `.lead` e suoi testi in guide sanitarie, Debiti, lavoro, pensioni, ricette | Stili calcolati del testo e dei due estremi della sfumatura, composizione sullo sfondo effettivo e rapporto WCAG. |
| `nonBmp` | Cinque pulsanti `★` del gradimento e freccia `→` del collegamento «Prova le guide» in home | Colori effettivi e nomi accessibili; la sola presenza del simbolo non consente al motore di decidere automaticamente. |
| `elmPartiallyObscured` | Terza colonna della tabella `.guide-table` nella guida Glicemia | La cella è fuori dalla porzione inizialmente visibile del riquadro a scorrimento. Verificati ruolo, nome, focus e spostamento da tastiera fino all’ultima colonna. |
| `pseudoContent` | Testi in grassetto nelle righe delle `.procedura` del lievito | Esaminati i colori del testo e dei numeri creati da `::before`, più una schermata del componente. |

**Sfumature.** Nel campione il testo delle introduzioni è `rgb(89,74,64)` (`#594a40`), sopra un gradiente che sfuma da uno dei colori di rubrica allo sfondo `rgb(255,253,249)` (`#fffdf9`). Il rapporto è stato calcolato agli estremi e su 101 composizioni intermedie per ogni palette incontrata. Si tratta di una verifica dei colori CSS di questi componenti, non di ogni pixel del sito.

| Palette iniziale della sfumatura | Esempio verificato | Rapporto minimo calcolato |
|---|---|---|
| `#e8f1ee` | Guida glicemia e guida giorni di malattia | 7,36:1 |
| `#f6e9dd` | Guida Debiti 02 | 7,11:1 |
| `#f5e8db` | Busta paga | 7,04:1 |
| `#f3eaf0` | Assegno ordinario di invalidità | 7,20:1 |
| `#f5e8dc` | Olio, ricette e lievito | 7,04:1 |

I minimi del campione superano la soglia 4,5:1 per il testo normale. Non sono stati sostituiti i gradienti solo per eliminare l’avviso del motore.

**Simboli, tabelle e procedure.** Gli altri contrasti campionati sono:

| Componente e stato | Colore / sfondo effettivi | Rapporto calcolato |
|---|---|---|
| Stella, stato normale | `#765012` / `#ffffff` | 7,18:1 |
| Stella, hover e focus | `#624006` / `#fff0bc` | 8,18:1 |
| Freccia del link in home | `#ffffff` / `#234438` | 10,74:1 |
| Testo delle celle sanitarie | `#392f2a` / `#fffdf9` | 12,81:1 |
| Testo dei passaggi del lievito | `#392f2a` / `#f7faf7` | 12,37:1 |
| Numero bianco del passaggio | `#ffffff` / `#254b38` | 9,80:1 |

Hover e focus dei pulsanti sono stati attivati senza cliccare: lo stato effettivo calcolato coincide con la palette prevista, e il focus mostra un contorno verde di 4 px. La freccia della home è correttamente esclusa dal nome con `aria-hidden="true"`; il collegamento è esposto come «Prova le guide».

Nella guida Glicemia, la regione della tabella espone il nome «Tabella dei valori glicemici, scorrevole orizzontalmente», ha `role="region"` e `tabindex="0"`. A 390 px, il riquadro è largo 318 px e la tabella 550 px. Sei pressioni di Freccia destra portano lo scorrimento da 0 a 232 px; l’estremo destro dell’ultima colonna rimane entro quello del riquadro. Il documento continua a essere largo 390 px. La schermata della colonna finale è stata ispezionata: il testo è leggibile. L’avviso non dimostra, in questo caso, un testo coperto irreversibilmente; rileva una porzione fuori dal riquadro prima dello scorrimento.

**Limite residuo del contrasto:** l’esame giustifica questi componenti condivisi e le palette campionate. Non attesta tutti i possibili sfondi, contenuti esterni, stati ad alto contrasto del sistema o ogni cella del sito. I risultati grezzi `incomplete` non sono stati nascosti o convertiti in successi automatici.

### Nome e testo visibile: i cinque pulsanti a stelle

Tutte le 206 pagine che presentano `label-content-name-mismatch` nella scansione completa riportano cinque nodi per questa regola, coerenti con il componente condiviso di voto. Nei campioni i nodi sono precisamente `button[title="1 stella"]` fino a `button[title="5 stelle"]`: il testo visibile è il simbolo `★`, mentre i nomi accessibili effettivamente esposti sono «Aggiungi un clic: 1 stella», «Aggiungi un clic: 2 stelle» e così via fino a cinque.

Sono stati verificati con l’algoritmo dei ruoli di Playwright tutti e cinque i nomi distinti e le relative rappresentazioni dell’albero di accessibilità. La funzione dei pulsanti rimane indicata dal testo introduttivo. W3C distingue l’uso simbolico di caratteri dal testo che esprime parole: per un’icona il nome deve descriverne la funzione; non è necessario che il nome pronunci letteralmente il carattere grafico. Non è stato trovato un errore certo nel componente campionato e non è stata modificata la dicitura per ottenere artificialmente un risultato verde.

È stata controllata anche la testata condivisa: «Facebook», «Instagram», «Pinterest» e «YouTube» sono contenuti nei nomi completi dei rispettivi link; «Canale WhatsApp» coincide con il nome esposto. Non sono stati provati comandi vocali reali o tutte le tecnologie assistive.

### ARIA: quattordici nomi di gruppo non esposti, ora corretti

Qui l’avviso indicava un difetto reale: un `div` privo di ruolo aveva `aria-label`. Quel nome non veniva esposto come nome di un contenitore nell’albero osservato in Chromium. Il caso della busta paga mostrava subito i figli («FACSIMILE DI CEDOLINO», ecc.), ma mancava il gruppo «Facsimile di busta paga con cinque aree spiegate».

Su autorizzazione del coordinatore è stato aggiunto **solo `role="group"`**, senza cambiare etichette, contenuti o ordine dei figli. Non è stato usato `role="img"`, che avrebbe potuto appiattire e nascondere la semantica interna. Sono state corrette tutte le dieci pagine segnalate:

| Pagina | Contenitori corretti |
|---|---|
| `come-leggere-busta-paga.html` | `.cedolino-demo` |
| `assegno-ordinario-invalidita-requisiti-conferma.html` | `.timeline-aoi` |
| `dieta-guida-05-grassi-olio-evo-origine-etichette-costi.html` | `.figure-pairs` |
| `ricetta-insalata-borlotti-riso-integrale-pomodori.html` | `.nutri` |
| `diabete-guida-19-infezioni-vaccini-giorni-malattia.html` | `.actions19` |
| `pasta-madre-solida-da-zero.html` | `.scheda-rapida`, `.calendario` |
| `licoli-da-zero.html` | `.scheda-rapida`, `.calendario` |
| `pane-500g-friggitrice-8-litri.html` | `.scheda-rapida`, `.calendario` |
| `pizza-napoletana-con-licoli.html` | `.scheda-rapida`, `.calendario` |
| `tangzhong-autolisi-biga-poolish.html` | `.scheda-rapida` |

**Verifica dopo la correzione:** quattordici gruppi trovati con il nome esatto, quattordici contenuti interni invariati; nessuna violazione o esito incompleto `aria-prohibited-attr` nelle dieci pagine. La comparazione prima/dopo è stata eseguita rimuovendo e ripristinando il ruolo nel solo DOM temporaneo; i file del sito conservano il ruolo corretto. Le rappresentazioni mostrano ora, per esempio, il gruppo nominato del facsimile con termini, definizioni e link ancora presenti come figli.

### Video: sottotitoli impressi e limite del campionamento

L’unico `video-caption` della homepage riguarda il video di presentazione. Il messaggio chiede di controllare che siano disponibili sottotitoli: non dimostra da solo che manchino. Non c’è una traccia `track` separata. Il revisore dei media ha confermato sottotitoli impressi nei campioni a **0,5 / 8 / 18 / 28 / 38 / 48 / 58 / 68 secondi**: testo bianco su fascia scura, coerente nei campioni con la trascrizione HTML. A 77,5 s compare la schermata finale. La decodifica integrale dei 79 secondi non ha prodotto errori.

La presenza di sottotitoli impressi spiega perché un controllo basato sul markup non chiuda automaticamente la questione. Il campionamento non verifica ogni parola, l’intero allineamento temporale o l’ascolto umano: **la piena adeguatezza dei sottotitoli rimane una verifica manuale da completare**, non un requisito dichiarato superato dall’automazione. Il video non è stato alterato solo per eliminare l’avviso. L’ulteriore verifica dei fotogrammi è documentata dal revisore dei media.

### Fonti primarie e nuove evidenze

- W3C, [contrasto minimo](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html).
- W3C, [Label in Name: caratteri simbolici](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html#text-labels-express-something-in-human-language).
- W3C, [ruolo group e nome fornito dall’autore](https://www.w3.org/TR/wai-aria-1.2/#group).
- `audit/accessibilita-incomplete-campione.json`: nodi, messaggi, stili calcolati e rappresentazioni di accessibilità su 14 pagine, dopo la correzione dei gruppi.
- `audit/accessibilita-semantica-gruppi.json`: prova prima/dopo dei 14 gruppi su tutte le dieci pagine.
- `audit/accessibilita-contrasti-manuali.json`: colori, composizioni e rapporti calcolati.
- `audit/accessibilita-componenti-manuali.json`: scorrimento da tastiera della tabella, nomi delle stelle, hover/focus e componenti della testata.

Le verifiche motivate riducono le incertezze e hanno corretto un difetto che la sola lettura dei conteggi non avrebbe risolto. Non costituiscono una certificazione WCAG né una prova con TalkBack su Samsung fisico.
