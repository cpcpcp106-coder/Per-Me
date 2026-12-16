# Per Me — aumentare le visite con lettura, 16 dicembre 2026

## Obiettivo e punto di partenza

Incarico di Enrico: aumentare le visite che durano più di pochi secondi. Intervento gratuito sulla facilità di trovare e usare una guida.

Il pannello pubblico `contatori-personali/`, letto nel browser il 16 dicembre, dopo il completamento dell'aggiornamento mostra **33 visite con attività rilevata** della serie avviata il 14 dicembre: 28 attribuite a Facebook e 5 con origine sconosciuta; le altre categorie mostrano zero. Le aperture complessive sono 1.109. L'esclusione del browser del curatore è confermata dal pannello prima di aprire la homepage.

Il valore inizialmente visualizzato era una copia precedente: 26 attività e 1.089 aperture, aggiornata al 15 dicembre. Il valore 33 proviene invece dall'aggiornamento del 16 dicembre, non dalla copia conservata.

Le 33 attività non sono persone uniche: richiedono almeno dieci secondi visibili online e un gesto, con deduplica di trenta minuti per archivio del browser. La serie non misura la durata media, le visite oltre 30 o 60 secondi, né le letture complete. Non è possibile ricavare un tasso attendibile dividendo le attività per le aperture cumulative, che hanno date di avvio diverse. La provenienza è indicativa e può seguire un link inoltrato.

## Cambiamento

Nella homepage pubblica l'invito WhatsApp e il video di presentazione precedevano le situazioni concrete e gli strumenti. Il nuovo ordine porta le situazioni, gli aiuti quotidiani e gli strumenti prima di quei due blocchi. Nell'apertura compaiono i collegamenti diretti «Ho ricevuto una lettera» e «Voglio controllare la spesa», insieme alla scelta della guida per il proprio problema. Percorso personale e aiuto a un familiare restano accessibili nella sezione delle situazioni. Un collegamento interno raggiunge direttamente gli aiuti quotidiani.

Ipotesi da verificare: ridurre i passaggi prima di una risorsa utile può favorire la consultazione. Non viene attribuito a questo intervento un aumento delle visite già osservate. Nessuna promessa di una durata minima o di una crescita garantita.

## Verifiche prima della pubblicazione

- Layout condiviso coerente per 219 pagine; nessuna modifica a intestazione e footer.
- Struttura: 5.758 collegamenti locali controllati, zero problemi.
- Audit editoriale statico: 219 pagine, zero problemi bloccanti; 44 avvisi preesistenti di approfondimento non risolti da questo intervento.
- Indicizzabilità: 226 pagine pubbliche e URL in sitemap, tutte raggiungibili dalla homepage; zero problemi bloccanti. Rimane l'avviso non bloccante sulla sola origine interna distinta di `instagram.html`.
- `git diff --check` superato.
- Il browser Chromium locale non è installato completamente: i collaudi browser vengono eseguiti dai workflow già presenti nella pull request. Non si dichiara eseguita una prova locale o sul Samsung fisico.

Non vengono cambiati le soglie o il codice dei contatori. Nessuna scrittura di prova ai contatori in produzione. Nessuna inserzione o spesa. Nessuna nuova pubblicazione social richiesta da questo intervento.

## Valutare il risultato

Conservare questa lettura come riferimento datato. Confrontare gli incrementi delle attività in intervalli di uguale durata, distinguendo le origini e le campagne nel frattempo pubblicate. Un incremento osservato non isola l'effetto della homepage dagli altri fattori. Per conoscere la permanenza oltre 30 o 60 secondi servirà una misura dedicata, distinta dall'attuale serie.

Riferimenti: [pannello](https://cpcpcp106-coder.github.io/Per-Me/contatori-personali/), [regole delle attività](visite-attive-2026-12-14.md), [Google: contenuti utili e soddisfazione del lettore](https://developers.google.com/search/docs/fundamentals/creating-helpful-content). Il connettore GSC Wizard ha restituito `payment_required`; nessun abbonamento attivato. Non è stato svolto un nuovo controllo autenticato di Google Search Console.

## Pubblicazione della homepage confermata

[PR 100](https://github.com/cpcpcp106-coder/Per-Me/pull/100) integrata nel commit `ac6e02be242f48632c943ef6864406f65971acd4`. Tutte le 24 esecuzioni dei workflow sul candidato sono riuscite: comprendono i collaudi strumenti avviati sia dal push sia dalla pull request. Confermati i controlli della homepage a 320/390 px e testo raddoppiato, ricerca e percorsi, contatori isolati, accessibilità automatica e lettura offline. Non è una certificazione dell'accessibilità o una prova fisica Samsung.

La prima esecuzione Pages è stata sostituita da quella sul commit automatico delle evidenze `ef935efe9b278962fedad0bac38edf03bd4944e7`: [pubblicazione riuscita](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49739728284). La homepage HTTP 200 è identica byte per byte al file collaudato, 54.962 byte, SHA256 `e54e741a19c2ea236660d16a5526907364ab4cb9f5013b44fbf619b49473481f`. Verificati anche nel browser l'ordine dei blocchi, i nuovi pulsanti e l'apertura della guida sulle lettere. Nessuna crescita delle visite viene dedotta dai collaudi.

## Disallineamento del generatore delle ricette

Il successivo controllo nutrizionale eseguito soltanto su main ha segnalato un indice non sincronizzato. Riprodotto lo stesso errore nel checkout precedente all'intervento: il generatore avrebbe tolto il collegamento al menù 21–27 dicembre e descritto il 14–20 dicembre come settimana futura. Non è un errore nei valori nutrizionali e non è introdotto dalla homepage.

La [correzione dedicata, PR 101](https://github.com/cpcpcp106-coder/Per-Me/pull/101), allinea il solo template del generatore all'indice già pubblicato. La generazione di 28 ricette in sette pagine, il controllo dei nutrienti, la sintassi JavaScript e il controllo del diff passano localmente. La pagina pubblica e i valori rimangono identici. Correzione integrata nel commit `c1a74756da32100a21dea07c69cfac8109c93897`, dopo le cinque esecuzioni dei workflow riuscite sul candidato. Anche il [controllo nutrizionale successivo su main](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49740592765) è riuscito. Il problema aggiuntivo è risolto; la correzione riguarda il generatore e conserva l’indice pubblico esistente.
