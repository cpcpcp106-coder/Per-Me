# Per Me — Attuazione dei 25 rilievi del 15 dicembre 2026

L’utente ha approvato l’attuazione di tutti i punti dell’analisi. Questo registro documenta la preparazione della versione da collaudare, a partire dal commit `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`. Il collaudo dinamico e la verifica pubblica sono documentati separatamente dalle esecuzioni del workflow **Per Me - Verifica approfondimenti guide** e dai suoi rapporti JSON. Non sono anticipati qui come già superati.

## Interventi preparati

| Settore | Rilievi | Pagine aggiornate | Esito editoriale |
| --- | ---: | ---: | --- |
| Salute e diabete | 4 | 14 | Triage della vista chiarito; checklist patente; esempi FSE; confronto mirato ADA 2027 su 11 guide. |
| Alimentazione e pane | 3 | 3 | Conservazione del riso e raccordo CREA/etichette completati. Per il pane: programma orientativo e scheda di prova; manca la cottura fisica documentata. |
| Lavoro, pensioni e INPS | 6 | 6 | Libretto famiglia; termini del verbale; ATPO sanitario AOI; domanda Fondo TFR; avviso NASpI; candidatura completa dopo i 50. |
| Diritti, debiti e fisco | 5 | 5 | Ripetizioni Debiti 09 rimosse; stato affitto aggiornato; FAP distinto; controlli 730; esempi trasporti senior. |
| Digitale e truffe | 4 | 4 | CR/SIC e rettifica; tutela Garante; registri e cloni; esercizio didattico corretto. |
| Casa, cultura e viaggi | 3 | 3 | Gratuità museali; assistenza RFI e disservizi; perdite occulte e richiesta copiabile. |
| **Totale** | **25** | **35** | **24 rilievi attuati nel testo; un rilievo completato nella preparazione editoriale con prova fisica ancora aperta.** |

## Fonti e responsabilità

Ogni guida distingue l’approfondimento del 15 dicembre dalla precedente revisione delle parti conservate. Fonti e limiti sono registrati nelle sei relazioni di settore. La fonte della novità ADA è il materiale ufficiale 2027 disponibile dal portale dell’associazione; non è stato sostituito automaticamente l’anno dei riferimenti 2026. Due chiarimenti emersi nella seconda lettura dei passaggi numerici sono stati recepiti. Una revisione fra agenti AI non equivale a una revisione clinica o giuridica indipendente di professionisti.

Non sono stati aperti account sanitari, presentate istanze fiscali/previdenziali, effettuate chiamate o inviati messaggi a terzi. Gli esempi sono dichiarati inventati. Le informazioni regionali sono etichettate come tali. Foto, testi alternativi, collegamenti Facebook, canonical, testata e footer sono conservati.

## Controlli prima del collaudo dinamico

- 35/35 pagine: struttura HTML, H1, ID, ancore e risorse locali coerenti con il repository; foto e alt preservati; canonical e date originarie di pubblicazione conservati.
- Audit indicizzabilità: 226 URL pubblici, tutti raggiungibili dalla homepage; nessun problema bloccante. Non è conferma di indicizzazione da parte di Google.
- Componente Facebook: controllo esistente superato sulle 206 pagine/guide riconosciute dallo script.
- 19/19 test esistenti del lettore, sincronizzazione, archivio e calcoli superati.
- Sintassi dei nuovi controlli e `git diff --check`: superati.
- Il mirror di lavoro contiene i testi ma non tutti gli asset binari né un Chromium utilizzabile. I controlli dinamici sono demandati al checkout completo del runner; nessun tentativo locale interrotto è conteggiato come riuscito.

## Collaudo dinamico previsto dalla modifica

Il manifest elenca le 35 pagine e 105 riscontri ricavati dai paragrafi nuovi. Il runner verifica foto effettivamente decodificate, reflow a 320/390 px e caratteri raddoppiati, ancore, axe con risultati incompleti conservati, copia e ripiego quando presenti. Una sincronizzazione reale dalla copia del sito viene confrontata con i nuovi riscontri; l’app viene poi riaperta senza connessione tramite service worker e i riscontri sono verificati ancora.

Le reti esterne sono bloccate salvo gli indirizzi delle foto dichiarate nel manifest. Nessun contatore di produzione, voto o modulo viene inviato. Dopo la pubblicazione, il controllo HTTP confronta i byte delle 35 pagine con quelli collaudati e verifica le fotografie. I rapporti devono riportare PASS prima di dichiarare tali verifiche completate.

## Residuo materiale

La prova del pane richiede impasto e cottura su un apparecchio reale. La pagina lo dichiara prima del programma e offre una scheda da compilare con modello, teglia, tempi, temperatura al cuore, peso a freddo e risultato interno. Nessuna simulazione è presentata come prova di cottura.
