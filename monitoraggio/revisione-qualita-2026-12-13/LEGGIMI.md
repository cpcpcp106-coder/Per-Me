# Per Me — revisione integrale del 13 dicembre 2026

**Correzioni preparate in un ramo separato e collaudate. Non ancora pubblicate sul sito o nell’app.**

La revisione ha esaminato tutte le 225 pagine pubbliche e i 229 HTML presenti, insieme a codice, strumenti, fotografie, materiali scaricabili e video. Sono intervenuti undici agenti AI specializzati, con integrazione e controverifica del coordinatore. Per i contenuti economici e previdenziali è stata aggiunta una seconda lettura sostanziale distinta dagli audit di struttura. Il lavoro non attribuisce qualifiche professionali, approvazioni umane o una certificazione di ogni affermazione clinica o giuridica.

Versione proposta: [revisione/qualita-integrale-2026-12-13](https://github.com/cpcpcp106-coder/Per-Me/tree/revisione/qualita-integrale-2026-12-13). La base iniziale era `d062af3`; sono stati recuperati e conservati anche i due nuovi registri Google arrivati nel frattempo su main. Le relazioni distinguono lettura integrale, controllo mirato e parti rimaste non verificabili.

## Correzioni nella versione di prova

| Parte | Risultato concreto |
| --- | --- |
| Rateizzazione, debiti e acquisti | Corretta la regola sull’ultima rata insoluta, precisati proroga e limiti Consap; eliminati doppioni nel percorso di assistenza. Precisata la decorrenza delle nuove regole di recesso e riparate due chiusure HTML delle fotografie. |
| Previdenza e ricorsi | Aggiornati termini interni dell’ATPO e decorrenza della tutela giudiziaria; precisati AOI, contributi, ECOCERT marittimi e fonti SEND. Integrata la transizione dell’invalidità civile senza confonderla con AOI. |
| Lavoro e famiglie | Reso esplicito che un bando affitto è concluso; distinti domanda Bonus nido e documenti di spesa; completati limiti di Fondo TFR, Libretto famiglia, SFL e permessi. Aggiornati calendario e percorsi sanitari FVG. |
| Pensionati all’estero | Precisati presunzione fiscale, oneri sanitari, costi e vincoli dei soggiorni. Ricalcolate le ipotesi economiche e spiegata la derivazione dei valori Eurostat, senza farli passare per preventivi personali. |
| Salute e alimentazione | Rese operative le indicazioni su raffreddamento e conservazione di riso e avanzi. Ricette, dosi e stime conservate e ricontrollate. PDF del menù riallineato alla pagina. |
| Lettura da telefono | Ingranditi controlli di copia e testi secondari; corretti sette casi aggiuntivi di allargamento con tutti i font al 200%, senza nascondere testo. Resi accessibili i nomi di 14 gruppi in 10 pagine. |
| App e strumenti | Timeout dei download bloccati, ripristino robusto dell’archivio e avvisi per i comandi che richiedono la pagina completa online. Conservate le chiavi storiche dei contatori. |
| Privacy e qualità editoriale | Chiariti dati elaborati nel browser, salvataggi e condivisioni; collegamento Privacy nel footer. Corretti tutorial AI, un esercizio logico, un appuntamento trascorso e recapiti dell’assistenza ferroviaria. |
| Anteprime e ricerca | Completate 593 proprietà social in 87 pagine e corretto un alt social già presente. Aggiornati lastmod di 49 URL per interventi effettivi, evitando di ridatare tutte le fonti o le pagine con solo footer/CSS modificati. |
| Controlli futuri | Audit statico ora fallisce per risorse mancanti, ancore rotte, caratteri HTML invalidi e figure aperte. Dodici prove di regressione; report nuovi e ramo verificato distinti dagli snapshot storici. Nuovo controllo automatico dell’intera sitemap, con prova negativa contro i falsi esiti di overflow. |

## Verifiche concluse

| Prova | Esito |
| --- | --- |
| Audit statici e controlli trasversali | 25 su 25 superati; 0 file o ancore locali rotti; 225 URL coerenti con la sitemap |
| Accessibilità e adattamento | 225 pagine a 390/320 px e con tutti i caratteri raddoppiati; nessun overflow o errore JavaScript; nessuna violazione segnalata da axe |
| Verifica della misura stessa | Il caso sintetico largo 900 px viene rilevato su un viewport reale di 320 px; il controllo adattabile passa |
| Nomi accessibili | 14 gruppi verificati, con i contenuti interni conservati; esaminati anche i risultati axe incompleti sui componenti condivisi |
| Test del codice | 73 test Node superati; 54 asserzioni del nucleo pensione; 12 prove sull’audit statico |
| Integrazioni | 36 prove strumenti/app, 20 prove dei contatori isolati e 24 sui percorsi Instagram superate; gruppi in parte sovrapposti, non sommati come funzioni indipendenti |
| Salvataggio offline | 206 pagine salvate e riaperte; recupero dopo timeout e archivio con voci invalide provati in Chromium |
| Menù | 57 schede ricetta e 21 totali giornalieri ricalcolati indipendentemente dai valori pubblicati; nessuna discrepanza |
| Fotografie | Inventario diritti/hash e foto/alt su 206 pagine editoriali; 132 raster locali ispezionati; provenienza stock documentata, senza nuova certificazione legale di ogni licenza |
| Documenti e media | Menù PDF a 16 pt, 37 pagine controllate; manuale Word/PDF coerente su 503 blocchi; metadati Word corretti, testo e impaginazione invariati. Video decodificati integralmente, sottotitoli impressi controllati a campione |

Il test browser storico ha inoltre completato 54 prove interne; le sue 16 aperture del sito pubblico hanno ricevuto `ERR_EMPTY_RESPONSE` nel browser del runner locale. Il relativo esito misto è conservato, non trasformato in 70 prove riuscite. Le richieste HTTP indipendenti hanno verificato 232 URL pubblici raggiungibili prima della revisione. La pubblicazione delle nuove correzioni richiederà un controllo pubblico successivo.

Le misure prestazionali di laboratorio su sette percorsi, con cache vuota, rete simulata a 1,6 Mbps e CPU rallentata, non hanno mostrato risorse mancanti. Il massimo spostamento di impaginazione rilevato è circa 0,053; non è un dato Core Web Vitals dei lettori reali. I video non vengono scaricati automaticamente in homepage.

Il controllo nutrizionale ora verifica anche che tutti i 369 blocchi del PDF del menù corrispondano alla pagina HTML, senza riscrivere il file. Una prova con testo intenzionalmente diverso viene rifiutata, mantenendo intatto il PDF esistente. [Evidenza del controllo positivo e negativo](pdf-coerenza-check.json).

## Google: problema ancora aperto

La lettura autenticata di Search Console del 13 dicembre mostra **8 pagine indicizzate e 6 scansionate ma non indicizzate nei dati aggiornati al 7 dicembre**. Non significa che Google abbia già valutato tutti i 225 URL. La home è indicizzata; la nuova rubrica truffe risultava ancora sconosciuta all’indice nel controllo svolto.

La sitemap pubblica è recuperabile e valida. Il registro Google aggiornato, conservato su main, conferma anche un test Google positivo con HTTP 200 e application/xml, mentre il rapporto Sitemap continua a indicare tipo sconosciuto, recupero non riuscito e zero URL elaborati. Sono sistemi distinti: **la causa interna non è dimostrata e il problema non è dichiarato risolto**.

Una richiesta di rilettura della sitemap è stata accettata in questa revisione. Il registro parallelo documenta anche tre richieste mirate accettate per rubriche ancora ferme a ottobre. Non vengono ripetute richieste o modifiche speculative. I prossimi riscontri sono il nuovo stato ufficiale della sitemap e le ispezioni delle tre rubriche, secondo il controllo già documentato. Non è stato pubblicato alcun messaggio alla community Search Central.

Fonti operative: [rapporto Pagine](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F), [rapporto Sitemap](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F), [registro aggiornato](../fase-4-controllo-2026-12-13.md).

## Collegamenti esterni e limiti

La verifica della versione finale comprende **1316 indirizzi esterni**: 1134 raggiungibili, 156 bloccati o riservati, 8 inconcludenti per il trasporto e 18 con errore HTTP nel runner. Il primo controllo completo e i controlli delle nuove fonti sono distinti nei dati. Un HTTP 200 non prova che una fonte sostenga ogni frase.

I 23 errori/timeout iniziali riesaminati hanno reso leggibili otto contenuti attraverso il lettore web, anche da copie indicizzate; quindici sono rimasti inconcludenti. Le due fonti Polizia che rispondono 404 nel runner dichiarano un blocco nel lettore e restano indicizzate con testi coerenti: non sono state sostituite su una diagnosi di cancellazione non dimostrata. I nuovi errori e le differenze di metodo restano nel rapporto, senza convertire blocchi o cache in nuovi HTTP 200.

Rimangono distinti: prova TalkBack/installazione/audio sul Samsung fisico, verifica completa della sincronizzazione dei sottotitoli, certificazione WCAG e revisione professionale clinica o giuridica. I controlli automatici incompleti non sono cancellati dal rapporto; le verifiche manuali dei componenti sono descritte separatamente. Le settimane storiche dei menù non sono state riscritte solo per aumentarne la varietà; due edizioni risultano ripetute e la prossima preparazione deve confrontarsi con le precedenti.

## Relazioni specialistiche e prove

- [Accessibilità e leggibilità](accessibilita.md)
- [Contenuti, immagini e percorsi](editoriale.md)
- [Salute, diabete e alimentazione](salute.md)
- [Prima revisione normativa](norme.md)
- [Seconda lettura: lavoro e tutele](lavoro-tutele-seconda.md)
- [Seconda lettura: previdenza nazionale](previdenza-seconda.md)
- [Seconda lettura: debiti, fisco e acquisti](debiti-fisco-seconda.md)
- [Seconda lettura: pensionati all’estero](pensioni-estero-seconda.md)
- [Funzionamento, app offline e dati](funzionamento.md)
- [Ricerca Google e anteprime social](seo.md)
- [PDF, Word e video](documenti-media.md)

[Esiti strutturati](sintesi.json) · [Controlli finali](controlli-finali.json) · [225 pagine nel browser](accessibilita-finale.json) · [Indirizzi esterni](link-esterni-finali.json).
