# Percorsi Instagram verso Per Me — 12 dicembre 2026

Autorizzazione del curatore: implementare e pubblicare gli interventi della revisione Instagram del 12 dicembre. Ambito gratuito; nessuna inserzione, messaggio privato ai follower o modifica alle altre campagne.

## Percorso pubblicato nel codice

- La pagina `instagram.html` conserva tre scelte principali e aggiunge cinque guide già promosse: agenda, lettere, menù 14–20 dicembre, lettura offline e Aiutami ad aiutarti. I nomi descrivono le destinazioni; il manuale sugli agenti AI è indicato come manuale. Facebook rimane nel footer.
- Il contesto dei collegamenti viene conservato soltanto per `profile`, `story` e `channel`; campagna, contenuto e percorsi in uscita sono statici e ammessi. Il collegamento già inserito nella biografia resta valido.
- Il calcolatore della spesa offre subito «Vai al calcolatore» e una prova facoltativa separata, con dati dichiaratamente inventati: pasta a 2 €/kg, uso di 250 g e confezione da 500 g danno 0,50 € utilizzati e 1,00 € alla cassa. La prova non cambia i dati inseriti dall’utente.
- Testo minimo di 20 px nelle aree cambiate, controlli ampi, focus da tastiera e verifica del testo raddoppiato.

## Conteggi aggregati

Tutte le 13 serie storiche mantengono le chiavi. Si aggiungono un dettaglio dei link del canale Instagram e dieci azioni distinte: otto scelte sulla pagina Instagram, un calcolo valido e una prova dimostrativa. I due pannelli leggono le stesse 24 serie senza incrementarle.

Un’azione ammette soltanto un nome prestabilito. Il modulo non invia alimenti, importi, quantità, fonte, data o risultati. Per ogni azione si tenta una registrazione al massimo ogni 30 minuti nello stesso archivio del browser; archivio locale, poi sessione della sola scheda. Se entrambi non sono scrivibili, non si inviano azioni. Curatore, offline e app autonoma sono esclusi. Nessun recupero automatico degli eventi non confermati. Le richieste al fornitore possono esporre dati tecnici di connessione; informativa in `metodo.html#privacy`.

N/D e gli errori non sono zero. Le azioni non sono persone, letture complete o risparmio ottenuto. I dettagli dei link sono già inclusi nell’origine Instagram e non si sommano al totale. Sono etichette dei link, anche quando inoltrati; non identificano la posizione fisica del tocco.

## Evidenze e collaudo

- Test delle provenienze: 33/33 superati in ambiente isolato.
- Verifiche statiche: destinazioni esistenti, nomi degli eventi ammessi, sintassi JavaScript, chiavi allineate e `git diff --check`.
- Collaudo browser e regressioni PWA: eseguiti dalla pipeline `Per Me - Test browser contatori` della pull request associata. Prima del merge deve essere completata con esito positivo. Il controllo Chromium locale è indisponibile in questo ambiente; non viene dichiarato eseguito.
- Nuovo collaudo `scripts/collaudo-instagram-percorsi-20261212.cjs`: schermate 320/390 px, testo 200%, tastiera, nove destinazioni, whitelist dei parametri, azioni vere e sintetiche, esempio separato, dati reali intatti, esclusioni, deduplica, N/D e service worker offline. Contatori e rete esterna sono simulati o bloccati.
- `app/sw.js` aggiorna la cache dell’app alla versione 49 e conserva le risorse compatibili precedenti.

Questi controlli riguardano il percorso Instagram e non costituiscono una nuova certificazione dell’intera Fase 4. Le modifiche contemporanee al pannello personale, alle date e alle voci mancanti sono conservate.

## Verifica dei risultati

Confronto descrittivo di 14 giorni, dal 12 al 25 dicembre compresi (Europe/Rome), con lettura finale nella successiva esecuzione utile del 26 dicembre. Si coordina la campagna esistente, mantenendo le priorità Facebook già concordate e controllando i contenuti pubblicati prima di ogni uscita.

La baseline separa visualizzazioni Instagram, visite profilo, tocchi bio e adesivo quando disponibili, ingressi web, scelte e calcoli. Non dividere valori con finestre temporali diverse né trattare N/D come zero. Le nuove serie iniziano dalla pubblicazione; non ricostruiscono lo storico. Le prove del curatore e dei collaudi devono restare escluse.

## Operazioni native Instagram

La nuova biografia, il titolo del collegamento, i tre post da fissare, Stato dell’account ed etichette IA native richiedono accesso verificato al profilo Instagram. L’accesso parziale di Business Suite ai contenuti non dimostra tale accesso: queste operazioni vanno registrate separatamente come confermate oppure ancora da completare. Il canale è già stato creato nell’app e il messaggio di benvenuto è presente nelle schermate del curatore. Nessun invio universale agli iscritti viene presunto.
