# Revisione dei contatori del 12 dicembre 2026

Il [pannello personale](https://cpcpcp106-coder.github.io/Per-Me/contatori-personali/) legge 24 chiavi. Le prime 13 erano già presenti al controllo del mattino. Sono state incluse le 11 aggiunte per canale Instagram, otto scelte e due tipi di calcolo della spesa.

Il totale parte dal 18 ottobre e le provenienze dal 23 ottobre. Le richieste sono indipendenti. La differenza iniziale di 60 tra 921 aperture e 861 origini non consente di ricostruire quali richieste siano state registrate. Il pannello conserva le ultime letture valide con data per ogni voce e separa chiave assente, errore e zero. I dettagli dei link sono sottoinsiemi. Le azioni non sono visite.

Per le installazioni e il primo avvio, un controllo di rete senza incremento precede l’invio in presenza del service worker. Se la verifica fallisce, l’evento resta in attesa. Una risposta persa dopo un tentativo di incremento rimane incerta e non si ripete automaticamente. Il test di installazione simula il segnale del browser. Non certifica un’installazione fisica.

## Verifiche ripetibili

- scripts/test-origini-contatori.cjs controlla attribuzione e deduplica.
- scripts/collaudo-contatori-isolato.cjs prova cache, avvio offline, riconnessione, esclusione del curatore e pannelli.
- scripts/collaudo-instagram-percorsi-20261212.cjs prova ingressi, azioni, dati dimostrativi, schermi stretti e assenza di incrementi dal pannello.
- Il catalogo di gradimento copre le 179 pagine che espongono il voto. I risultati incompleti sono separati dalla classifica. Il [monitoraggio](https://cpcpcp106-coder.github.io/Per-Me/monitoraggio/riscontri.html) include anche le due risposte specifiche di Un passo alla volta.

Prove locali con dati simulati. Nessun azzeramento o incremento deliberato delle chiavi reali. Il [servizio esterno](https://countapi.mileshilliard.com/) espone chiavi pubbliche. I numeri sono indicativi e non sono una misura certificata di persone distinte.

## Controllo dopo la pubblicazione

La [revisione pubblicata](https://github.com/cpcpcp106-coder/Per-Me/commit/17c02466e6af903eb2222d6c90a2ddee059b47f0) ha superato localmente 41 prove sulle origini, 20 sull’app e i pannelli e 24 sui percorsi Instagram. Su Chromium il pannello è stato provato anche a 320 pixel con caratteri raddoppiati.

Il 12 dicembre il servizio ha restituito 10 valori su 24. Aperture 921, Facebook 409, Instagram 11 (5 dal link profilo), WhatsApp 11 (7 dal link canale), Pinterest 1, Google 2, altre origini 12, diretto o sconosciuto 415. Per installazioni, primi avvii, Storie e le 11 nuove voci la risposta è stata HTTP 404 con chiave assente. Non si può dedurre se gli eventi siano mai avvenuti. I cinque riscontri di Un passo alla volta risultavano N/D. Nessun dato storico è stato sostituito.
