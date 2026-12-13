# Revisione editoriale, immagini e percorsi — 13 dicembre 2026

Stato: correzioni preparate nel branch di revisione, non pubblicate da questo incarico. Revisione svolta da agente AI; non è una validazione clinica, legale o di professionisti indipendenti.

## Copertura e metodo

Inventariati tutti i 229 file HTML del repository: 220 alla radice e 9 in sottocartelle (app, strumenti e monitoraggio). Il file `editoriale-inventario.json` contiene titoli, H1, testo principale estratto, immagini e presenza del collegamento Facebook per i 220 HTML alla radice. L'estrazione è un inventario del sorgente: include anche blocchi inizialmente nascosti, perciò non misura il testo effettivamente mostrato a ogni lettore.

Eseguiti i controlli di tracciabilità delle immagini e del componente Facebook su tutte le 206 pagine editoriali riconosciute dagli audit. Ispezionati visivamente in cinque tavole i 132 raster locali diversi da loghi/icone/ritratto: il gruppo comprende fotografie illustrative, schermate didattiche e materiali per i social. Gli SVG tecnici non sono stati trasformati in fotografie. Per le 42 immagini stock richiamate sono stati controllati i record di fonte/licenza presenti; non sono state riconfermate individualmente oggi le licenze sui siti dei fotografi. Non è stato generato o sostituito materiale fotografico.

La lettura editoriale ha approfondito percorsi introduttivi e di servizio, strumenti quotidiani, guide digitale/AI, casa, cultura e viaggi. I contenuti specialistici salute/previdenza/diritto sono stati inventariati e sottoposti ai controlli trasversali, mentre la verifica sostanziale delle loro affermazioni è affidata agli agenti dei rispettivi settori. Non si dichiara ricontrollata sulle fonti ogni frase delle 229 pagine.

## Correzioni applicate

| File | Problema e risultato |
| --- | --- |
| `metodo.html` | La frase «Il blog non chiede nomi, email o dati sanitari tramite moduli» era troppo assoluta rispetto al verbale e all'agenda. Ora distingue elaborazione nel browser, salvataggi sul dispositivo e copie create da stampa/esportazione/condivisione. I trasferimenti tecnici a statistiche e fornitori esterni restano descritti separatamente. La verifica tecnica è stata concordata con l'agente funzionamento. |
| `tutor-ai-android-primi-passi.html` | Reso esplicito il percorso corrente Home se presente → barra laterale → profilo/Impostazioni → Controlli dati, in tre passaggi leggibili. Precisato che l'opzione dipende dall'account, non cancella le chat e che un riscontro con pollice può rendere utilizzabile la conversazione associata anche dopo la disattivazione dell'addestramento. Ricontrollo datato della sola sezione pertinente, senza attribuire una verifica nuova a tutte le altre fonti. |
| `tutor-ai-verifica-fonti-date.html` | L'esercizio considerava «lunedì» smentito da «riceve giovedì», mentre la semplice menzione di un giorno non esclude altri giorni. L'avviso inventato ora dice «soltanto il giovedì»; la soluzione spiega il ruolo dell'esclusione esplicita e mantiene distinta l'informazione assente da quella smentita. |
| `viaggi-treno-coincidenze-assistenza.html` | Aggiunti recapiti nazionali cliccabili delle Sale Blu, fascia di apertura e distinzione del costo tra numero verde da fisso e numero ordinario. La richiesta inviata resta distinta dalla conferma del servizio; i tempi del viaggio concreto si verificano nella fonte RFI. Ricontrollo limitato a orari/recapiti. |
| `relazioni-cultura-tempo-libero.html` | La pagina presentava ancora «Domenica 6 dicembre: torna...» come appuntamento futuro. Ora indica che la data è trascorsa e rimanda al calendario dell'iniziativa ricorrente, senza inventare la prossima apertura del singolo museo. |

I testi aggiunti sono stati separati in paragrafi brevi. Non modificati logo, foto, identità gratuita/non commerciale, footer condiviso, CSS, JS o fonti specialistiche estranee al perimetro editoriale.

## Fonti primarie effettivamente aperte

| Fonte | Verifica del 13 dicembre 2026 |
| --- | --- |
| [OpenAI — Controlli dei dati in ChatGPT](https://help.openai.com/it-it/articles/7730893-data-controls-in-chatgpt) | Percorso Android/iOS, variabilità delle opzioni secondo account, conservazione delle chat ed eccezione del feedback. Pagina aperta e ricercato il passaggio sul feedback. |
| [RFI — Assistenza delle Sale Blu](https://www.rfi.it/it/stazioni/pagine-stazioni/accessibilita/le-informazioni-sull-assistenza-delle-sale-blu-in-un-click.html) | Orari 6:45–21:30, numeri nazionali, costi e differenza tra invio e conferma; lette le sezioni telefono, email e portale. Non è stata inviata una richiesta di assistenza. |
| [Direzione generale Musei — Musei aperti il 6, 7 e 8 dicembre](https://musei.cultura.gov.it/notizie/notifiche/musei-aperti-il-6-7-e-8-dicembre) | Comunicato del 3 dicembre 2026: iniziativa della prima domenica del mese, calendario e verifiche del singolo luogo. Serve a correggere il tempo verbale dell'appuntamento del 6 dicembre. |
| [Garante — Intelligenza artificiale](https://www.garanteprivacy.it/temi/intelligenza-artificiale) | Hub primario aperto per confrontare la distinzione tra uso consapevole, dati personali e immagini/voci artificiali. Non sono state introdotte nuove conclusioni giuridiche. |

## Esiti positivi verificati

`audit-diritti-immagini.cjs`: PASS, 148 immagini locali registrate e confrontate con hash, 123 file locali richiamati, 42 fotografie stock richiamate con schede di licenza, foto e alt presenti in 206 pagine editoriali. Il controllo registra provenienza e integrità; non certifica diritti individuali di eventuali terzi. Le immagini ispezionate sono prevalentemente fotorealistiche e coerenti con il tema; talune sono riusi dichiarati di materiale del progetto.

`controlla-facebook-guide.cjs`: PASS su 206 pagine/guide. Il collegamento Facebook statico compare già in 218/220 HTML radice; gli esclusi sono la verifica Google e il contatore tecnico. Non era necessaria una nuova aggiunta generalizzata.

`audit-tutor-ai.cjs` e `audit-tutor-approfondimenti.cjs`: PASS dopo gli ultimi cambiamenti. `git diff --check`: PASS. La copia e incolla su un telefono Android fisico non è certificata da questi controlli statici.

Verifica mirata in Chromium locale a 390×844: tutte e cinque le pagine modificate rispondono 200, hanno H1 e mostrano la correzione prevista; presenti i collegamenti telefonici della guida al treno. Risultato in `editoriale-browser.json`. Rete esterna intercettata, nessun invio o incremento intenzionale dei conteggi. Un precedente tentativo di avvio con il browser predefinito mancante non è conteggiato come collaudo riuscito; la prova conclusiva usa il binario Chromium disponibile.

Le guide distinguono diffusamente controllo editoriale e revisione indipendente e non attribuiscono approvazioni dei fornitori AI. Non sono state trovate pagine pubbliche che attivino «Offrimi un caffè» o pagamenti. La presenza di parole come «bozza» negli esercizi riguarda materiali didattici, non uno stato nascosto del sito intero.

## Limiti e punti da mantenere nel piano di qualità

La homepage espone già una data di nascita completa del curatore. Il rilievo è stato trasmesso al coordinatore senza ripubblicare qui quel dato e senza modificare informazioni personali precedentemente scelte dall'autore. Non sono stati aggiunti nuovi dati personali.

La guida sul confronto delle offerte FVG è correttamente etichettata locale e datata, ma contiene prezzi/promozioni di novembre–dicembre. La rilevazione resta storica: non può diventare una promessa di prezzo o disponibilità attuale. Le scadenze dei singoli prodotti sono dichiarate, e il confronto non dimostra il negozio più conveniente in Italia.

Il manuale sugli agenti comprende circa 19.600 parole nel testo principale estratto. Ha dodici laboratori, indice, esercizi e PDF, e distingue istruzioni, strumenti effettivamente disponibili, attività future, bozze e pubblicazioni verificate. La ricchezza del manuale non va scambiata per facilità di lettura dell'intera opera in una sola sessione; la verifica di comprensione con lettori 50–70 rimane distinta dall'audit tecnico.

Non eseguite prove in presenza, interviste, TalkBack reale o test fisici dei dispositivi. Le foto stock non sono state tutte aperte singolarmente oggi; l'inventario già documentato non equivale a nuova certificazione legale. Nessuna pubblicazione/social o comunicazione a terzi è stata eseguita da questo agente.
