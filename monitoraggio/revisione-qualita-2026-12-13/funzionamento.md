# Per Me — revisione funzionale, PWA e privacy tecnica

Verifica del 13 dicembre 2026. Sorgente: checkout condiviso del ramo `revisione/qualita-integrale-2026-12-13`. Questo rapporto descrive prove di un agente AI sul codice e su Chromium Linux, senza attribuire una certificazione tecnica o una revisione professionale umana.

## Esito

Tre problemi riproducibili della PWA sono stati corretti nella copia di lavoro. I test eseguiti risultano superati. Non sono stati pubblicati file, eseguiti commit o incrementati deliberatamente contatori reali.

| Problema accertato | Impatto prima della correzione | Modifica |
|---|---|---|
| Download delle rubriche/guide senza scadenza | Una richiesta di rete senza risposta poteva lasciare «Aggiornamento…» e il pulsante disabilitato senza possibilità di riprovare. | `downloadPage` ora interrompe dopo 20 secondi anche la lettura del corpo HTML e libera sempre il timer; la sincronizzazione gestisce la richiesta fra quelle non riuscite. |
| Avviso sugli strumenti offline limitato a sette percorsi fissi | Il calcolatore della pensione e quello telefonico venivano salvati come testo senza spiegare chiaramente che i comandi completi richiedevano la pagina online. | Rilevamento di moduli/audio/video/pulsanti nell'articolo, proprietà `interactive` salvata e avviso con collegamento completo. Copie preesistenti dei due calcolatori riconosciute anche prima del successivo aggiornamento. I pulsanti `data-copy` del Tutor AI, ricreati anche offline, sono esclusi dal rilevamento. |
| Ripristino del catalogo senza controllare le singole voci | Un archivio JSON valido ma contenente voci nulle/incomplete poteva bloccare l'elenco e impedire di aprire anche le copie sane. | Recupero delle voci con percorso/categoria/titolo/contenuto validi, eliminazione dei duplicati in memoria e dei preferiti non presenti; data non valida trattata come non disponibile. La chiave storica e le copie sane restano utilizzabili. |

File modificati: `app/main.js`, `app/index.html` (main v27), `app/sw.js` (cache v52), `app/tests/offline-flow.test.cjs` (quattro prove di regressione).

## Copertura effettiva

- Ispezione dei JavaScript di esecuzione e dei punti in cui entrano dati da URL, moduli, storage e documenti scaricati: `analytics.js`, `gradimento.js`, `lettura-guide.js`, `ricerca-guide.js`, `instagram.js`, `risparmio.js`, `locazioni.js`, `copia-guida.js`, `agenti-ai-manuale.js`, `paniere-mediterraneo.js`, `spesa-riepilogo.js`, `scadenze.js`, `percorsi-pratici.js`, `app/main.js`, `app/catalogo-guide.js`, `app/menu-mediterraneo.js`, dati ricette, i due service worker e i riepiloghi di monitoraggio.
- Ricerca dei punti `innerHTML`, `JSON.parse`, `localStorage/sessionStorage`, `fetch`, callback, URL e collegamenti. Sintassi di tutti i 21 file `.js` tracciati e degli script eseguibili incorporati nelle pagine: **46 blocchi validi, nessun errore di sintassi**. Non sono stati eseguiti gli script solo per questo controllo di sintassi.
- Verifica diretta dei moduli di agenda, bilancio familiare, orientamento lettere, domande, scheda settimanale, Aiutami ad aiutarti, Un passo alla volta, calcolatore pensione, percorso Instagram e calcolatore della spesa, attraverso i collaudi esistenti. Copia/condivisione/appunti e sintesi vocale sono simulate dove dichiarato nei test.
- Sincronizzazione nativa dell'app locale con service worker realmente attivo: **206 pagine salvate, zero errori di download**, riapertura offline del catalogo e dei calcolatori, avvisi visibili e collegamenti coerenti.
- Errore di rete senza risposta per tutte le rubriche: alla scadenza reale di 20 secondi compare l'esito negativo e torna disponibile «Aggiorna le guide»; rimosso lo stallo simulato, il nuovo tentativo completa il salvataggio.
- Archivio offline con una voce nulla e una incompleta: alla riapertura tutte le 206 copie valide restano consultabili.
- Articolo dimostrativo contenente script, immagine con `onerror`, collegamento `javascript:` e `onclick`: il filtro rimuove tali elementi/attributi e conserva il collegamento HTTPS alla fonte. Questa prova riguarda l'estrazione delle pagine, non una penetrazione esaustiva del dominio.

## Test e risultati

| Gruppo | Risultato | Evidenza |
|---|---|---|
| Test Node app + origini + confronto telefonico | 73/73 PASS: 23 app, 41 origini, 9 telefono | `unita-funzionamento.log` |
| Nucleo del calcolatore pensione | 54/54 asserzioni PASS | test esistente `scripts/test-calcolatore-pensione.cjs`; incluso anche nel runner browser |
| Contatori isolati con service worker e fornitore locale | 20/20 PASS | `contatori-test.log` |
| Percorsi Instagram, azioni, dati di esempio, privacy dei moduli e contatori | 24/24 PASS | `instagram-test.json` |
| Integrazione strumenti quotidiani/Aiutami/Un passo/pensione/PWA | 36/36 PASS, nessun errore JS osservato | `funzionamento-browser.json`, runner `funzionamento-browser.cjs` |
| Sintassi sorgenti eseguibili | 46/46 PASS | `javascript-sintassi.json` |

I gruppi si sovrappongono in parte: non sommare questi numeri per presentare un totale artificiale di funzioni indipendenti. Il runner esteso usa gli stessi moduli dei collaudi del repository, con rete esterna bloccata. Anche gli invii dimostrativi del riscontro Un passo alla volta sono intercettati.

## Misurazioni e riservatezza

Le chiavi storiche dei contatori non sono state modificate né azzerate. Le prove confermano la distinzione tra chiave assente, errore e zero reale, l'esclusione del curatore e l'assenza di incrementi dai pannelli. I dettagli dei link e le azioni restano sottoinsiemi o serie distinte, senza essere presentati come ulteriori persone.

Il codice dei calcolatori, dell'agenda e dei moduli verificati non invia al sito importi, testo libero, ingredienti, appuntamenti o dati sanitari. Le richieste ai contatori usano chiavi predefinite, senza cookie o referrer; il test Instagram controlla anche che i dati immessi non compaiano negli eventi. Copia, esportazione HTML/ICS, mailto e apertura di WhatsApp restano azioni del lettore, che può così trasferire le proprie copie ad altre applicazioni.

Resta una distinzione essenziale: la pagina carica il codice di misurazione Cloudflare sul dominio reale e i fornitori delle statistiche ricevono richieste HTTP e dati tecnici di connessione. Non è corretto dichiarare che nessun dato è trattato in assoluto. Questa è una verifica tecnica del front-end; non accerta i trattamenti lato fornitore o la conformità giuridica.

## Dimensioni dell'archivio e limiti

Il salvataggio completo rilevato contiene **3.715.695 caratteri JSON**, circa **3.744.118 byte UTF-8**; una stima a due byte per carattere è 7.431.390 byte. Il salvataggio è riuscito nel Chromium impiegato. Queste misure non sono una quota garantita del browser Samsung: l'app già segnala se il salvataggio locale fallisce e non dichiara salvate nuove copie in tale caso. Un futuro aumento consistente dei contenuti richiederà di rivalutare il supporto di archiviazione; non è stato introdotto un cambiamento di database in questo intervento.

Non sono stati verificati un Samsung fisico, installazione WebAPK, TalkBack reale, audio effettivamente ascoltato, persistenza dopo eliminazione automatica dei dati del browser, saturazione di ogni quota possibile, integrità dei servizi esterni o precisione statistica dei conteggi. Un evento `appinstalled` simulato non prova un'installazione fisica. Non è stata modificata la pubblicazione corrente del sito.

## Riproduzione delle prove mirate

```text
node --test app/tests/*.test.cjs scripts/test-origini-contatori.cjs scripts/test-risparmio.cjs
node scripts/test-calcolatore-pensione.cjs
PERME_TEST_CHROME=/tmp/chromium node scripts/collaudo-contatori-isolato.cjs
PERME_TEST_CHROME=/tmp/chromium PERME_QA_REPORT=<file-di-report> node scripts/collaudo-instagram-percorsi-20261212.cjs
```

L'eseguibile Chromium e axe-core della sessione sono temporanei. In GitHub Actions le dipendenze devono essere predisposte dal workflow. Il runner `funzionamento-browser.cjs`, fuori dal repository, documenta il collaudo aggiuntivo; non rappresenta una nuova dipendenza di esecuzione del sito.
