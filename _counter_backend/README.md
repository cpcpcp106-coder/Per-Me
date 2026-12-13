# Contatori Per Me — proposta di backend controllato

Stato: **prototipo isolato**, non attivato. Non è stato sostituito CountAPI, non sono stati richiesti servizi a pagamento, non sono presenti token o credenziali.

## Obiettivi e limiti
- Serie nuova `nuova-v1`, separata dallo storico. Il totale delle aperture e la provenienza vengono aggiornati atomicamente; i dettagli non sono contati due volte.
- Eventi ammessi: 24 metriche già in uso e 5 stelle per le guide del catalogo. Nessun endpoint di reset, modifica di un valore o incremento via GET. ID temporanei di singolo evento, non identificativi persistenti dei lettori. Non salvare IP, referrer o dati dei moduli; il limite di frequenza usa temporaneamente l'IP fornito dall'infrastruttura Cloudflare. Rivedere l'informativa privacy prima dell'attivazione.
- Idempotenza per lo stesso ID entro la finestra di 24 ore; ricevute conservate almeno 72 ore. Limiti di frequenza di prova: 20 scritture/minuto per IP, 100/minuto per punto Cloudflare e 40 letture/minuto per IP. I limiti edge sono approssimativi e non globalmente sincronizzati. Origine e CORS non autenticano un visitatore: richieste sintetiche con ID nuovi restano possibili. Nessuna garanzia di persone uniche o immunità ai bot. Valutare quote server rigorose e protezioni ulteriori dopo prove d'abuso. Non introdurre CAPTCHA invasivi senza valutazione accessibilità.
- API di lettura aggregata, massimo 50 chiavi per richiesta. Voti, primi avvii e installazioni restano segnali distinti. Non dedurre installazioni fisiche da eventi browser.
- SQLite locale con transazioni verifica la logica SQL; non equivale a D1 remoto. Il client è isolato, non ancora collegato all'interfaccia. Non pubblicare metriche nuove prima di una prova end-to-end con Worker effettivo e browser.

## Piano di migrazione con salvaguardia
1. Conservare CountAPI e i 24 contatori storici fino all'approvazione del passaggio. Eseguire `node _counter_backend/snapshot.mjs --all` da ambiente autorizzato; il file di output è JSON, con timestamp per riga, valore numerico, assenza confermata o errore. Non caricarlo in git automaticamente. Non convertire mai un'assenza in zero. Archiviare e verificare checksum del file completo; snapshot sequenziale, non atomico, non garantisce esattezza assoluta durante accessi concorrenti.
2. Creare un database e Worker **staging** nell'account Cloudflare gratuito esistente. Copiare il template Wrangler in un file locale, sostituire solo l'ID del database di staging. Autenticazione in Cloudflare/GitHub secrets secondo modalità autorizzata, mai token in chat o repository. Applicare schema solo al database nuovo. Confrontare configurazione, costi e quote nel pannello prima del deploy. Vietato upgrade a pagamento.
3. Collaudare nuove serie, 5 stelle, concorrenza, replay, quota, CORS, rete assente, errore D1, accessibilità e offline. Effettuare prova Android fisica separata. Il Worker di staging riceve solo eventi QA; non collegare analytics.js o gradimento.js pubblici.
4. Prima del passaggio, preparare adapter del sito, testare pipeline e pannelli, politica di conservazione, copia protetta dello storico e procedura di rollback. Fare snapshot finale e segnare l'ora di separazione tra le due serie. Non sommare automaticamente: eventuali accessi da cache vecchie o finestre di transizione possono mancare o duplicarsi. Mostrare storico e nuova serie distintamente. Non inventare dati mancanti.
5. Solo dopo esiti positivi e autorizzazione alla messa in esercizio: attivare Worker di produzione, aggiornare i client e pannelli, verificare file pubblici e browser. Rollback: ripristinare file precedenti e conservare separatamente tutte le nuove ricevute/totali. Nessun doppio invio o reset.

## Fonti ufficiali
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/d1/worker-api/d1-database/
- https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/

Il piano gratuito Workers prevede 100.000 richieste/giorno; D1 5 milioni di righe lette, 100.000 righe scritte/giorno e 5 GB complessivi di storage. La disponibilità concreta va verificata nell'account. Il superamento dei limiti gratuiti può interrompere le scritture o letture; non autorizza spese.
