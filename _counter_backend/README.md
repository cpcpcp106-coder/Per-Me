# Contatori Per Me — Cloudflare D1

Il backend usa il Worker e database di produzione già configurati in `wrangler.production.jsonc`. Il database di staging contiene eventi artificiali e resta separato. Nessuna migrazione o cancellazione dello schema è richiesta da questa correzione.

## Serie e compatibilità

La lettura `/v1/counts` senza parametri conserva le 24 metriche esistenti della serie `nuova-v1`; i client precedenti restano compatibili. I valori dello storico recuperato il 13 dicembre sono conservati nei file di archivio e non identificano persone uniche.

La correzione del 14 dicembre introduce otto metriche distinte, richieste esplicitamente con `metric`: `visite-attive-v1` e `attive-facebook-v1`, `attive-instagram-v1`, `attive-pinterest-v1`, `attive-whatsapp-v1`, `attive-google-v1`, `attive-altri-v1`, `attive-sconosciuta-v1`. La risposta include `activityVersion: attivita-v1`. L'evento `active-visit` contiene solo ID temporaneo, tipo e categoria di provenienza; incrementa atomicamente il totale attivo e una provenienza, senza sommarli ai vecchi contatori.

Il client richiede almeno dieci secondi di pagina visibile online e un gesto del browser. I segnali sono indicatori di utilizzo, non autenticazione di persone o certificazione della lettura. Il filtro dei browser automatizzati dichiarati e degli User-Agent noti limita i test riconoscibili; un client che nasconde tali segnali può eluderlo. Origine e CORS non autenticano un visitatore. Nessun CAPTCHA o dato personale aggiuntivo viene richiesto.

Restano ID singoli per idempotenza, ricevute almeno 72 ore, limiti di frequenza esistenti e assenza di endpoint per reset o valori arbitrari. Non si azzerano dati per attivare la nuova serie.

## Ordine di rilascio

1. Eseguire `node --test _counter_backend/worker.test.mjs` e controllare il confronto del codice.
2. Distribuire il backend verificato sul Worker di produzione esistente con `npx wrangler deploy --config _counter_backend/wrangler.production.jsonc`; usare l'autenticazione già autorizzata, senza riportare credenziali in chat o nel repository.
3. Verificare in sola lettura gli otto conteggi e il marcatore `activityVersion`. Il workflow `test-contatori-server.yml` effettua questa verifica dopo un push su main o su avvio manuale; non invia eventi.
4. Solo dopo il riscontro positivo rilasciare client, pannelli e cache verificati. Se il backend non è aggiornato, il pannello mostra dato non disponibile e non inventa uno zero.
5. In caso di rollback conservare i nuovi conteggi e ripristinare il client precedente. Le letture precedenti senza parametri restano compatibili; nessun azzeramento o doppio invio.

I test unitari usano SQLite locale; il collaudo browser usa solo localhost con tutte le richieste esterne bloccate. Non sono prove di un'installazione fisica su Samsung. L'archivio storico non consente di classificare retroattivamente aperture automatiche e lettori esterni.

Fonti tecniche: [WebDriver](https://developer.mozilla.org/en-US/docs/Web/API/Navigator/webdriver), [eventi del browser](https://developer.mozilla.org/en-US/docs/Web/API/Event/isTrusted), [visibilità](https://developer.mozilla.org/en-US/docs/Web/API/Document/visibilityState), [API D1](https://developers.cloudflare.com/d1/worker-api/d1-database/), [limiti di frequenza](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/).
