# Google, visite e diffusione — verifica del 7 dicembre 2026

Richiesta di Enrico: «Procedi fino in fondo da solo». Verifiche svolte senza spese, nuovi invii email o pubblicazioni social. Consultati stato corrente del repository, registri di diffusione e social, Search Console ufficiale autenticata, collegamento Search Console di Windsor.ai, pannello dei contatori e Pinterest. Date di questo rapporto in Europe/Rome; gli orari delle interfacce non vengono convertiti quando il loro fuso non è documentato.

## Google: dati verificati direttamente

Proprietà URL-prefix: https://cpcpcp106-coder.github.io/Per-Me/ .

| Indicatore | Valore | Periodo / fonte |
| --- | ---: | --- |
| Pagine indicizzate | 6 | Report Pagine, aggiornamento 4 dicembre 2026 |
| Pagine scansionate ma attualmente non indicizzate | 6 | Medesimo report |
| Clic da Ricerca Web | 3 | Grafico dal 13 ottobre al 5 dicembre 2026 |
| Impressioni da Ricerca Web | 26 | Medesimo periodo e filtro Web (testo) |
| Percentuale di clic mostrata | 11,5% | Medesimo report |
| Posizione media mostrata | 1,4 | Campione molto piccolo; non misura tutte le guide |

Fonti autenticate:
- https://search.google.com/search-console/index?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F
- https://search.google.com/search-console/performance/search-analytics?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F

La lettura indipendente di Windsor.ai, con i campi scoperti tramite get_fields e il filtro search_type=web, restituisce 26 impressioni e 3 clic dal 13 ottobre al 4 dicembre, cache_age vuoto. Le 40 impressioni riportate nel precedente rapporto non sono state riprodotte: la differenza resta non spiegata e non prova una perdita di visite. Il dato attuale da usare è 26, con il periodo e il filtro sopra. Il report Query non mostra righe; non si inventano parole cercate. La lettura delle sitemap tramite quel collegamento restituisce path nullo: non è usata come prova dell'assenza delle tre sitemap visibili nella console ufficiale.

Le sei esclusioni elencate dal report sono:
- agevolazioni-guida-09-locazioni-abitative.html — ultima scansione 27 novembre;
- caregiver-familiari-anziani-disabilita-legge-104.html — 26 novembre;
- inps-mobile-5-novita.html — 20 novembre;
- debiti-cartelle.html — 15 ottobre;
- soldi-lavoro.html — 15 ottobre;
- agevolazioni-diritti.html — 15 ottobre.

Il numero di URL nel sito o nella sitemap non equivale al numero delle pagine indicizzate.

## Sitemap: prova discriminante completata, errore ancora aperto

Il controllo URL pubblicato sulla sitemap XML stessa è riuscito. Google mostra:
- «L'URL è disponibile per Google»;
- scansione consentita, recupero pagina con esito positivo, indicizzazione consentita;
- agente: Strumento di ispezione di Google per smartphone;
- risposta HTTP **200 OK**, tipo **application/xml**;
- sorgente XML con namespace standard, URL del sito e date aggiornate, compresa la home con lastmod 7 dicembre.

Orario test mostrato: 7 dicembre, 09:47; fuso dell'interfaccia non verificato. Questa è una prova del recupero da parte dello strumento Google, più precisa della sola simulazione dello User-Agent Googlebot in un audit locale. Non prova che il sistema di elaborazione delle sitemap abbia completato il suo lavoro.

Dopo il test è stata reinviata **una sola volta la sitemap canonica esistente sitemap.xml**. Ricevuta «Sitemap inviata» osservata e data di invio cambiata al 7 dicembre. Nessuna nuova variante creata, nessuna richiesta di indicizzazione del file XML, nessuna rimozione.

Al ricontrollo finale la riga mostra ancora «Impossibile recuperare», tipo sconosciuto e zero pagine rilevate. Prima del reinvio il dettaglio riportava ultima lettura 27 novembre. Le varianti sitemap.txt e sitemap.xml?verifica=20261123 restano nello stato storico e non sono state reinviate. Non si dichiara risolto l'errore né si attribuisce una causa tecnica non dimostrata.

Report ufficiale:
https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F

Procedura primaria consultata:
https://support.google.com/webmasters/answer/7451001?hl=it

## Tre richieste mirate accettate da Google

| Pagina | Stato dell'indice prima dell'azione | Test dal vivo | Esito dell'azione |
| --- | --- | --- | --- |
| https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-09-locazioni-abitative.html | Scansionata ma non indicizzata; ultima scansione 27 novembre, recupero positivo e canonical coerente; rilevamento sitemap: errore temporaneo di elaborazione | Disponibile per Google | «Indicizzazione richiesta», URL aggiunto alla coda prioritaria |
| https://cpcpcp106-coder.github.io/Per-Me/aiutami-ad-aiutarti.html | URL sconosciuto a Google | Disponibile, scansione e indicizzazione consentite, canonical esatto | Medesima ricevuta |
| https://cpcpcp106-coder.github.io/Per-Me/un-passo-alla-volta.html | URL sconosciuto a Google | Disponibile per Google | Medesima ricevuta |

Una richiesta per ciascun URL, nessun invio ripetuto. Le ricevute non confermano l'indicizzazione. Non è stato avviato «Convalida correzione» sull'intero gruppo senza avere una correzione accertata per tutte le sei pagine.

## Visite: lettura dei contatori esistenti

Pannello aperto in sola lettura:
https://cpcpcp106-coder.github.io/Per-Me/contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html

Interfaccia: «Dati aggiornati alle 09:51», il 7 dicembre. Nessun errore di lettura.

| Serie | Cumulativo osservato |
| --- | ---: |
| Aperture registrate dal 18 ottobre | 809 |
| Installazioni rilevate dal 18 ottobre | 0 |
| Facebook dal 23 ottobre | 368 |
| Instagram dal 20 novembre | 5 |
| Pinterest dal 22 novembre | 1 |
| WhatsApp totale dal 15 novembre | 11 |
| Di cui link del canale dal 20 novembre | 7 |
| Google dal 23 ottobre | 2 |
| Altri dal 23 ottobre | 8 |
| Diretto o origine sconosciuta dal 23 ottobre | 356 |

Sono eventi registrati, al massimo uno ogni 30 minuti per browser, con esclusioni e limiti descritti in analytics.js; non persone uniche né un conteggio esaustivo di ogni lettura. Le decorrenze delle provenienze differiscono e il canale WhatsApp è già compreso nel totale WhatsApp. Le 809 aperture non sono un dato settimanale. Il precedente valore 804 è documentato nel log del run 47785804709 alle 09:02 UTC dello stesso giorno: l'aumento di cinque eventi non è attribuito a cinque nuovi lettori. La provenienza Google del contatore non sostituisce i clic della Search Console. Nessun endpoint hit richiamato per ottenere questi conteggi e nessun nuovo contatore creato.

## Pinterest: due verifiche chiuse e limite residuo

La pagina profilo continuava a mostrare un inventario incompleto («No created Pins yet»). Dal menu Pinterest è stato aperto Analytics, da lì la bacheca pubblica «Guide e strumenti | Per Me», che mostra 19 Pin. Questo percorso ha consentito di recuperare gli URL effettivi:

| Campagna | Pin verificato | Riscontro |
| --- | --- | --- |
| Menù 14–20 dicembre | https://it.pinterest.com/pin/269441990206287913/ | Autore Per Me Guide, foto originale con date leggibili, titolo, descrizione integrale, etichetta AI modified e collegamento alla guida corretta con UTM |
| Guide senza connessione | https://it.pinterest.com/pin/269441990206142950/ | Autore Per Me Guide, titolo 163 guide, descrizione del collaudo del 5 dicembre, etichetta AI modified e collegamento alla home con frammento aggiornamento-5-dicembre |

Il Pin del menù era già stato inviato: **non è stato ripubblicato**. Il testo alternativo del menù era documentato nel modulo originale; non viene dichiarata una nuova verifica pubblica dell'attributo alt. Il numero 163 del vecchio annuncio resta riferito a quel collaudo; il rapporto browser corrente documenta 170 testi offline.

Per «Un passo alla volta» il controllo complessivo resta incompleto. La ricerca nella prima bacheca non fornisce un riscontro specifico; la bacheca «Tutor AI e smartphone» dichiara dieci Pin ma non carica le schede, anche dopo un solo ricaricamento. La diagnostica del browser rileva risposte HTTP 429 per alcune risorse Pinterest. Nessuna esplicita negazione anti-bot osservata. Non si conclude che il Pin manchi e non si pubblica un possibile doppione. Per «Aiutami ad aiutarti» resta valido il precedente riscontro positivo di Enrico, senza nuovo URL autonomamente verificato.

Pinterest Analytics è leggibile: intervallo mostrato 5 novembre–5 dicembre 2026, contenuto All, 706 impressioni, 27 interazioni, **1 clic in uscita**, 0 salvataggi, pubblico totale 220 e coinvolto 7. Sono stime della piattaforma; le metriche di pubblico risultano aggiornate due giorni prima. Non si confondono Pin click e clic in uscita né questi dati con le visite del sito.

## Diffusione e attività ricorrenti

Letto il piano aggiornato del 6 dicembre, incluse le integrazioni del 7: risultano già registrati otto invii mirati a Repubblica Digitale, CSVnet, Forum Terzo Settore, Redattore Sociale, Radio InBlu, Consumerismo, Informatici Senza Frontiere e Seniores Italia. La scheda QR è già stata proposta agli ultimi due enti. Nessun invio ripetuto in questa verifica.

Ricerche mirate in entrambe le caselle collegate, dal 5 dicembre, escludendo inviata e bozze: zero messaggi ricevuti corrispondenti agli otto enti. Questo è l'esito delle ricerche, non una conferma di ricezione o condivisione.

Riletto anche il log del [run IndexNow 47785804709](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47785804709): chiave verificata HTTP 200, sitemap e scheda QR HTTP 200, una notifica pilota della guida sovraindebitamento HTTP 202. Nessuna nuova notifica inviata. HTTP 202 non conferma indicizzazione.

Il controllo delle pianificazioni trova attive:
- Completamento Per Me: prossima esecuzione 8 dicembre, ore 08:00 Europe/Rome;
- Per Me su Instagram: 8 dicembre, ore 08:00;
- Stato del progetto Per Me, che include controllo link: venerdì 11 dicembre, ore 09:00;
- Monitora gli invii Per Me: 9 dicembre, ore 12:00;
- Novità INPS, menù, risposte associazioni e commenti Facebook: attive.

Il [collaudo browser corrente](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788623966) e il deployment successivo [47793008206](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47793008206) risultano riusciti. Il rapporto browser delle 09:20 UTC documenta PASS per Un passo alla volta e Aiutami ad aiutarti e 170 testi nel catalogo offline; sono prove automatiche, non un nuovo test TalkBack o Samsung.

Restano aperti l'elaborazione della sitemap e le decisioni di indicizzazione Google, la verifica Pinterest residua e gli esiti delle proposte agli enti. La Fase 4 non è dichiarata conclusa integralmente. Nessuna operazione richiesta a Enrico sul telefono.

Il controllo quotidiano «Completamento Per Me» è stato aggiornato con il collegamento a questo rapporto, i nuovi percorsi di lettura già riusciti e le richieste già accettate da non duplicare. Confermati attivo e prossima esecuzione 8 dicembre 2026 alle 08:00 Europe/Rome; nessuna nuova attività creata e nessun cambio di frequenza.
