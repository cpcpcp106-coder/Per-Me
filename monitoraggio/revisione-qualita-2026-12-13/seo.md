# Per Me — Revisione SEO e trovabilità del 13 dicembre 2026

## Esito e perimetro

L'infrastruttura pubblica verificata consente la scansione delle 225 pagine editoriali e di servizio rilevate. Non è emerso un blocco generalizzato di HTML, canonical, direttive robots, link interni o disponibilità HTTP. Questo **non dimostra che Google abbia indicizzato le pagine** e non spiega, da solo, il problema di recupero della sitemap mostrato da Search Console.

Base controllata: commit `d062af3bee4a29e4460bd7829dc89a9156c0e20e`, branch di lavoro `revisione/qualita-integrale-2026-12-13`. Le prove pubbliche sono terminate il **13 dicembre 2026 alle 09:05:33 italiane**. Nessuna richiesta ha eseguito JavaScript, installazioni o incrementi deliberati dei contatori.

| Controllo | Esito verificato |
| --- | --- |
| Inventario HTML ricorsivo | 229 file: 225 pagine pubbliche e 4 tecniche |
| Sitemap XML | 225 URL, senza duplicati, omissioni o URL eccedenti |
| Accessibilità dalla home tramite link HTML | 225/225; nessuna pagina oltre tre passaggi |
| Link locali e ancoraggi | 8.154 occorrenze; zero file e ancore mancanti |
| Canonical e direttive di indicizzazione nel sorgente | Nessun errore rilevato |
| URL pubblici verificati HTTP | 232/232 HTTP 200, includendo URL canonici e forme esplicite `index.html` |
| Canonical, X-Robots-Tag e corrispondenza sorgente/pubblicazione | Nessuna difformità rilevata nei 232 controlli |
| Sitemap con tre User-Agent | HTTP 200, XML valido, 225 URL, byte identici per audit, browser e Googlebot simulato |
| robots.txt all'origine | `https://cpcpcp106-coder.github.io/robots.txt`: HTTP 404, senza regole di blocco |
| Titoli, descrizioni e H1 | Presenti su tutte le 225 pagine; titoli e descrizioni unici |
| ID HTML duplicati | Nessuno |
| Dati strutturati JSON-LD | 72 blocchi in 71 pagine; nessun errore JSON rilevato |
| URL locali nei dati strutturati | 161 riferimenti, nessun file locale mancante |

La mancanza di un robots.txt all'origine non è un errore bloccante. Creare un robots.txt sotto `/Per-Me/` non sostituirebbe quello all'origine del dominio. Un User-Agent che contiene la parola Googlebot **non costituisce una richiesta di Google**.

Una sola pagina, `instagram.html`, ha un'unica pagina sorgente di collegamento (la home). È una pagina d'ingresso dal profilo e resta raggiungibile: non è stata classificata come orfana né come causa dimostrata di mancata indicizzazione. Le quattro pagine con titoli oltre 100 caratteri sono guide mediche dal titolo descrittivo: nessun limite ufficiale fisso di Google giustifica un taglio automatico.

## Google Search Console: fatti da tenere distinti

### Dati autenticati letti dal coordinatore tramite browser

Questi fatti sono stati verificati dal coordinatore della revisione e trasmessi a questo agente; non sono dedotti dalle richieste HTTP:

- Rapporto Indicizzazione aggiornato al **7 dicembre 2026**: **8 pagine indicizzate** e **6 scansionate ma non indicizzate**. Non confondere questi numeri con l'inventario sorgente di 225 URL.
- Sitemap principale `/sitemap.xml`: ultima lettura riportata **7 dicembre**, stato **«Impossibile leggere la Sitemap»**, zero pagine rilevate. Anche i tentativi storici con query e file TXT risultano falliti nel rapporto.
- Ispezione della guida sulle locazioni: scansione del **7 dicembre, 09:54:24**, smartphone, recupero riuscito, scansione e indicizzazione consentite, canonical dichiarato e scelto uguali all'URL controllato. Nessuna sitemap o pagina referente indicata nel dettaglio letto.
- Test live della stessa guida eseguito il **13 dicembre**: **«URL disponibile per Google»**, può essere indicizzata. Questo esito non è conferma d'indicizzazione.
- Home: indicizzata; ultima scansione **26 novembre, 11:48:27**, smartphone, canonical scelto uguale all'URL controllato, nessuna sitemap referente indicata.
- `occhio-alle-truffe.html`: **URL sconosciuto a Google**, scansione non disponibile nel controllo letto.
- La sitemap principale è stata reinviata **una sola volta il 13 dicembre**, con conferma **«Sitemap inviata»**. Lo stato successivamente visibile resta **«Impossibile recuperare»**, zero pagine; l'invio del 13 dicembre non è un recupero riuscito e non va presentato come risoluzione.

Il fatto che l'XML restituisca HTTP 200 dai nostri client e il fatto che Google abbia segnalato un recupero fallito possono coesistere. In questa revisione **non è stata dimostrata la causa del fallimento lato Google**. Non sono state introdotte modifiche speculative a canonical o direttive robots e non sono previsti invii ripetuti in rapida successione. Occorre verificare il prossimo esito autentico di lettura in Search Console, con data e stato.

### Metriche recuperate direttamente con Windsor.ai

Proprietà connessa e attiva: `https://cpcpcp106-coder.github.io/Per-Me/`. Estrazione eseguita il 13 dicembre per il periodo **12 ottobre–10 dicembre 2026**. L'estrazione con dimensione data restituisce righe dal 13 ottobre; la risposta non indica una cache preesistente.

| Aggregazione proprietà | Valore |
| --- | --- |
| Impressioni | 26 |
| Clic | 3 |
| CTR | 11,54% |
| Posizione media | 1,3846 |

| Pagina nella risposta per URL | Impressioni | Clic |
| --- | ---: | ---: |
| Home | 4 | 3 |
| `/app/` | 19 | 0 |
| `/tutor-ai.html` | 17 | 0 |

La somma delle impressioni delle righe per pagina è 40, mentre il totale per proprietà è 26. Google usa aggregazioni diverse; **non usare la somma 40 come totale della proprietà**. La dimensione data conferma l'ultima impressione nel dataset al **26 novembre**, con valori zero dal 1° al 10 dicembre. Il volume è troppo piccolo per concludere che la revisione abbia migliorato o peggiorato il posizionamento.

Il tentativo di ottenere le informazioni sitemap tramite Windsor ha restituito una riga con `path`, `last_submitted` e `last_downloaded` null e `submitted:0`. È un dato **inutilizzabile per stabilire lo stato della sitemap**, non una prova che la sitemap manchi o sia corretta. Non è stato usato il campo deprecato del numero di URL indicizzati.

GSC Wizard è bloccato per abbonamento/trial terminato. Non è stato riprovato e non sono stati acquistati servizi.

## Anteprime social: correzione applicata nella versione di lavoro

I metadati per le anteprime sono incompleti: `og:title` manca in 66 pagine, `og:image` in 63, `og:description` in 76, `og:url` in 73, `og:type` in 66, `og:site_name` in 82, `og:locale` in 84, `og:image:alt` in 83 casi nei quali è ricavabile un testo reale. Questo può rendere meno controllabili le anteprime condivise su Facebook o WhatsApp; **non è una spiegazione dimostrata del problema d'indicizzazione**.

Preparato `scripts/completa-metadati-social.cjs` e applicato dopo accordo con gli altri agenti. Sono state aggiunte 593 proprietà mancanti a 87 pagine della versione di lavoro. Nessuna pubblicazione è stata eseguita da questo agente. Il comando predefinito è `--check`; la scrittura richiede `--write`. Un'opzione `--report file.json` produce un piano esatto. Il piano applicato riguarda **87 pagine e 593 proprietà mancanti**, con zero errori. Il controllo successivo copre tutte le 225 pagine e non richiede più aggiunte.

Il programma conserva i metadati esistenti, usa titolo, descrizione e canonical reali di ogni pagina, e sceglie una foto già presente nel suo contenuto e nel registro dei diritti. In assenza di una foto ammessa usa il logo già registrato. Questa eccezione riguarda sei pagine di servizio: app offline, dove chiedere aiuto, modelli e strumenti, monitoraggio, scadenze, verbale di riconsegna. Nessuna nuova immagine è generata, scaricata o attribuita a terzi.

Verifica in memoria su tutte le 225 pagine: una seconda applicazione produce lo stesso documento, il contenuto fuori da `head` resta identico, tutti i meta esistenti restano identici. La sintassi Node è valida. La scelta delle immagini si basa sui dati locali già documentati; il programma non certifica un nuovo controllo legale delle licenze e non effettua richieste esterne.

La seconda esecuzione reale con `--write` ha scritto zero file e mantenuto identici gli hash dei 225 HTML. Una guardia aggiunta al programma interrompe la scrittura se rileva sorgenti cambiati durante la preparazione o subito prima della modifica; nessuna modifica concorrente è stata rilevata. Evidenze: `metadati-social-applicazione.json`, `metadati-social-dopo.json`, `metadati-social-seconda-scrittura.json` e `metadati-social-idempotenza.json` nella cartella audit. Dopo eventuale pubblicazione verificare i metadati pubblici e l'anteprima reale del canale, che può avere una propria cache.

## Limiti e prossime verifiche

Non sono stati modificati sitemap o robots: le prove non lo giustificavano. Non sono state rimosse guide, creati reindirizzamenti o cambiati URL per tentare di forzare l'indicizzazione. L'assenza di JSON-LD in 154 pagine non è stata considerata un blocco: si potranno aggiungere dati strutturati specifici e veritieri alle guide prioritarie, evitando revisioni professionali o qualifiche non documentate.

Il controllo dei link esterni completo e la validazione sostanziale delle fonti sono affidati alle revisioni editoriali, mediche e giuridiche parallele; i 3.992 riferimenti esterni contati qui non sono tutti dichiarati verificati. Non sono stati verificati log di Googlebot, dati server o tutti i singoli URL nell'Ispezione Google.

## Prove riproducibili

- `scripts/audit-indicizzazione.py`: zero errori statici; rapporto completo pubblico in `/workspace/scratch/0eeb4e471b45/audit/seo-live.json` e registro esecuzione `.log`.
- Inventario metadati completo: `/workspace/scratch/0eeb4e471b45/audit/seo-metadata.json`.
- Conteggi e riferimenti locali: `/workspace/scratch/0eeb4e471b45/audit/seo-statico.json`.
- Piano delle aggiunte: `/workspace/scratch/0eeb4e471b45/audit/metadati-social-piano.json`.

## Fonti primarie consultate il 13 dicembre

- Google, canonical e consolidamento URL: https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
- Google, creazione/invio sitemap, significato di lastmod e limiti dell'invio: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
- Google, funzione e posizione del robots.txt: https://developers.google.com/search/docs/crawling-indexing/robots/intro
- Google, differenza tra aggregazioni per proprietà e per pagina: https://support.google.com/webmasters/answer/7576553?hl=en

Le raccomandazioni operative sono inferenze di questa revisione, non promesse di Google di indicizzare o posizionare Per Me.

## Recensione indipendente del controllo statico e del workflow

La patch del coordinatore a `monitoraggio/audit_statico.py` conserva tutte le chiavi e i tipi dello schema precedente e aggiunge `source`, `status` ed `errors`. Verifiche CLI con un sito valido, una fotografia assente e un ancoraggio assente confermano rispettivamente exit 0/PASS, exit 1/FAIL, exit 1/FAIL con dettagli nel nuovo JSON. I dieci test automatici passano; il controllo sul repository corrente non rileva collegamenti, icone, risorse offline o URL sitemap mancanti.

Sono stati corretti due problemi aggiuntivi accertati: `source_state()` include ora i file Git non tracciati, altrimenti una nuova guida poteva essere inclusa nell'audit mentre il rapporto dichiarava la copia pulita; il workflow produce e carica il rapporto nuovo da `$RUNNER_TEMP/ultimo-audit-statico.json`, conservandolo anche quando lo script esce con errore. L'archiviazione parte soltanto se esiste l'ID del nuovo artefatto. Il file storico tracciato nel repository non è più il candidato al caricamento se fallisce una verifica precedente all'audit.

Una prova locale con errore di sintassi JavaScript prima dell'audit conferma exit 1, assenza del rapporto nuovo e conservazione della vecchia istantanea. Una prova CLI con collegamento mancante produce un nuovo rapporto FAIL lasciando intatta la vecchia istantanea PASS. Non è stato eseguito GitHub Actions remoto da questo agente: condizioni e percorsi del workflow sono stati revisionati sul codice; la prova end-to-end del caricamento artefatti rimane al coordinatore. Evidenze: `statico-recensione-indipendente.json`, `statico-fallimento-precoce.json`, `statico-review-dopo.json`.
