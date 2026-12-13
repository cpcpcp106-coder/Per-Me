# Per Me — indicizzazione Google, 13 dicembre 2026

Priorità assoluta confermata da Enrico. Lavoro coordinato con quattro agenti distinti: audit tecnico, ricostruzione dei registri, diagnosi sitemap e confronto editoriale delle esclusioni. Verifica del sito sul commit `d062af3bee4a29e4460bd7829dc89a9156c0e20e`. Nessuna causa algoritmica accertata; indicizzazione ancora aperta.

## Nuova lettura ufficiale di Search Console

Accesso diretto autenticato riuscito il 13 dicembre. Il servizio separato GSC Wizard richiede un abbonamento: non acquistato e non necessario per questa lettura.

Il [rapporto Pagine](https://search.google.com/search-console/index?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F) è aggiornato al **7 dicembre 2026**: **8 indicizzate, 6 scansionate ma attualmente non indicizzate**. La precedente prova del 7 dicembre, riferita ai dati del 4 dicembre, riportava 6 indicizzate. Incremento calcolato: 2 URL. Non è attribuita una causalità certa alle richieste del 7 dicembre.

| URL indicizzato, relativo alla proprietà | Ultima scansione nel rapporto |
|---|---|
| aiutami-ad-aiutarti.html | 7 dicembre |
| un-passo-alla-volta.html | 7 dicembre |
| da-dove-cominciare.html | 27 novembre |
| / | 26 novembre |
| pensione-invalidita.html | 23 novembre |
| salute-autonomia.html | 20 novembre |
| app/ | 15 ottobre |
| tutor-ai.html | 15 ottobre |

La ricerca Google `site:cpcpcp106-coder.github.io/Per-Me/`, osservata direttamente oggi, mostra questi otto risultati. È un riscontro di visibilità, non un metodo per certificare il conteggio completo dell'indice. Nessun aggiornamento delle metriche impressioni, clic o visite eseguito in questo incarico.

## Sei esclusioni ispezionate singolarmente

Tutte mostrano recupero positivo, scansione e indicizzazione consentite, canonical dichiarato corrispondente all'URL e canonical selezionato da Google «URL controllato». Non emerge un conflitto canonical o un blocco robots. Le ore riportate da Google non vengono convertite: il fuso dell'interfaccia non è stato verificato.

| Pagina | Ultima scansione mostrata | Ispezione corrente |
|---|---|---|
| [Locazioni](https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-guida-09-locazioni-abitative.html) | 7 dicembre, 09:54:24 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=gh1IbK9BbNrDSZvu-mMf8w) |
| [Caregiver](https://cpcpcp106-coder.github.io/Per-Me/caregiver-familiari-anziani-disabilita-legge-104.html) | 26 novembre, 11:48:15 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=xITYK0f_TGezFoYUlv6erQ) |
| [INPS Mobile](https://cpcpcp106-coder.github.io/Per-Me/inps-mobile-5-novita.html) | 20 novembre, 11:17:54 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=HJlWvHvo8x1VMNNT87Fwqw) |
| [Debiti e cartelle](https://cpcpcp106-coder.github.io/Per-Me/debiti-cartelle.html) | 15 ottobre, 13:57:45 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=7oAz72slTytSEtVpzWwPYA) |
| [Soldi e lavoro](https://cpcpcp106-coder.github.io/Per-Me/soldi-lavoro.html) | 15 ottobre, 13:57:45 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=-OURKB7muAh1t6OlzikwbA) |
| [Agevolazioni e diritti](https://cpcpcp106-coder.github.io/Per-Me/agevolazioni-diritti.html) | 15 ottobre, 13:49:45 | [Dettagli Google](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=S1_KuObpFY9nFTj4Dwuvog) |

Locazioni, INPS Mobile e Debiti riportano «Errore temporaneo di elaborazione» nel campo sitemap. Le altre tre riportano nessuna sitemap di referral rilevata. Il campo pagina di referral non riporta origini: ciò non dimostra l'assenza dei collegamenti interni, verificati separatamente.

## Sitemap: discrepanza confermata

Il [rapporto Sitemap](https://search.google.com/search-console/sitemaps?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F) mostra `sitemap.xml` inviata e letta il 13 dicembre, tipo sconosciuto, «Impossibile recuperare», zero pagine. Il dettaglio riporta «Impossibile leggere la Sitemap». La data di invio era già presente alla prima osservazione: non è un invio effettuato da questo incarico.

Il [nuovo test Google in tempo reale](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=WwIdcyXcRLWep5eutXq6Cg&alt_id=XSF8SpHakM9tfTc6CZ0ptg), concluso oggi alle 08:17:11 secondo l'interfaccia, mostra URL disponibile, scansione consentita, recupero positivo, **HTTP 200 e application/xml**. Il pannello Sorgente contiene l'XML atteso. Il recupero nello strumento di ispezione non prova l'elaborazione nel sistema Sitemap. Non è stata richiesta l'indicizzazione del file XML.

Le vecchie varianti `sitemap.xml?verifica=20261123` e `sitemap.txt` restano nello storico del 23 novembre. Nessuna sitemap reinviata, rimossa, rinominata o aggiunta oggi da questo incarico.

## Altri controlli Google

- [Azioni manuali](https://search.google.com/search-console/manual-actions?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F): nessun problema rilevato.
- [Problemi di sicurezza](https://search.google.com/search-console/security-issues?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F): nessun problema rilevato.
- [Statistiche di scansione e robots](https://search.google.com/search-console/settings?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F): rapporto non disponibile nella proprietà di sottocartella; Google lo riserva alle proprietà di livello principale. Nessuna nuova proprietà o autorizzazione creata.
- Il [modulo specifico per bug di indicizzazione](https://support.google.com/webmasters/contact/indexing_issue_form) è accessibile. È stato indicato correttamente che il sito appare nella ricerca `site:`; il modulo risponde che il sito risulta indicizzato e rimanda alla guida generale. Nessun invio, nessuna ricevuta, nessun numero pratica. La bozza non è stata presentata come segnalazione inviata.
- Già documentato un feedback sullo stesso problema sitemap il 23 novembre: ricevuta «Grazie per il feedback», senza numero pratica. Non duplicato oggi.

## Azione concreta completata

Le tre rubriche ancora ferme alla scansione di ottobre sono state aggiornate sostanzialmente nel frattempo. Dopo controllo dei registri e verifica di accessibilità, inviata **una sola richiesta di indicizzazione per ciascuna**: `debiti-cartelle.html`, `agevolazioni-diritti.html`, `soldi-lavoro.html`. Tutte e tre hanno mostrato la ricevuta **«Indicizzazione richiesta»**, con aggiunta alla coda prioritaria. Debiti e Agevolazioni hanno anche superato il test live separato; Soldi e lavoro ha superato la verifica incorporata nella richiesta. Nessuna interazione manuale con CAPTCHA eseguita.

Queste ricevute confermano richieste accettate, non pagine già indicizzate. Non sono state ripetute le tre richieste del 7 dicembre per Locazioni, Aiutami e Un passo alla volta; nessuna convalida globale avviata senza una correzione accertata.

## Audit tecnico ed editoriale coordinato

Audit live terminato il 13 dicembre alle **09:18:48 Europe/Rome**: **232 URL su 232 rispondono HTTP 200**, nessun redirect inatteso o X-Robots-Tag bloccante, HTML online identici al sorgente. **225 pagine editoriali, 225 URL sitemap unici**, tutte raggiungibili dalla homepage entro due passaggi. Canonical e direttive coerenti. La sitemap pubblica è identica al sorgente: 30.439 byte, SHA-256 `8402b33d93fe708319bf412c1d9e25800179320411681f3430f0f3367b06557f`, stesso esito con tre User-Agent. La simulazione di Googlebot non è una prova del crawler reale. Dati riproducibili nel [riepilogo tecnico](google-indicizzazione-evidenze-2026-12-13.json).

`https://cpcpcp106-coder.github.io/robots.txt` restituisce 404: secondo la specifica Google non impone restrizioni. Non è una causa accertata. XML valido e già aggiornato, nessun difetto di propagazione. La sitemap TXT contiene tre ripetizioni, senza evidenza che spieghino il problema della sitemap XML.

Il confronto editoriale non rileva quasi duplicati fra le sei escluse. Le guide hanno percorsi pratici, esempi, fonti e limiti. Le differenze di byline si trovano anche nelle rubriche già indicizzate e non spiegano la separazione. Un testo alternativo social incoerente in Debiti resta un dettaglio di anteprima, non un rimedio all'indicizzazione. Nessuna riscrittura indiscriminata, nuovo contenuto o modifica tecnica generica effettuata per questo controllo.

## Prossimo riscontro e limiti

Il problema non è dichiarato risolto. Al prossimo controllo già programmato confrontare le date di scansione delle tre rubriche e il loro stato individuale; verificare se la sitemap viene elaborata. Conservare come riferimento 8 indicizzate nei dati del 7 dicembre. Non reiterare le tre nuove richieste o i reinvii della sitemap in assenza di una ragione nuova. L'assenza di un errore tecnico rilevato non dimostra una causa algoritmica specifica o una penalizzazione per uso di AI.

Fonti primarie consultate: [rapporto Sitemap e debug del recupero](https://support.google.com/webmasters/answer/7451001?hl=it), [rapporto Pagine e stato scansionata non indicizzata](https://support.google.com/webmasters/answer/7440203?hl=en), [specifica robots.txt](https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec), [supporto Search Central](https://developers.google.com/search/help). Nessuna garanzia di indicizzazione integrale o di tempi dipendenti da Google. Nessuna operazione richiesta a Enrico sul telefono.


## Controverifica successiva — 13 dicembre 2026

Su nuovo incarico di Enrico è stato riletto direttamente il file `sitemap.xml` (blob `66b80a03669427c07670c3e2fdf04956a7ba4caa`): 225 URL unici, tutti HTTPS e interni alla proprietà, 225 date lastmod nel formato previsto, nessuna data futura, struttura dei tag conforme al formato atteso e 30.439 byte ASCII. Il riscontro è coerente con l'audit live precedente. Il rapporto Search Console non è stato nuovamente acquisito: i due connettori disponibili in questa sessione non consentono l'accesso senza pagamento; non è stata effettuata alcuna spesa. Non sono stati eseguiti reinvii, modifiche XML o richieste duplicate, dato che il registro documenta un invio e una lettura già avvenuti il 13 dicembre. Rimane aperta la discrepanza fra recupero HTTP positivo nel test Google e mancata elaborazione nel rapporto Sitemap. Criterio di chiusura: nuova lettura ufficiale con stato riuscito e conteggio URL rilevati coerente con il file pubblicato al momento della lettura. Eventuale escalation al supporto Search Central con evidenze già raccolte, senza attribuire una causa interna non dimostrata.


## Cambio di strategia — evitare ripetizioni

Su osservazione di Enrico, confronto con casi esterni nella Google Search Central Community: https://support.google.com/webmasters/thread/481109864/ (12 dicembre 2026), https://support.google.com/webmasters/thread/479743831/ (1 dicembre 2026), https://support.google.com/webmasters/thread/457792383/ (agosto 2026). Gli esperti della community distinguono il crawler delle pagine dal sistema dedicato alle sitemap e spiegano che lo stato generico può indicare mancata elaborazione, anche se compare una data. Non costituisce diagnosi ufficiale specifica di Per Me. Fonte primaria: https://support.google.com/webmasters/answer/7451001 . Non ripetere audit XML o reinvii senza nuove evidenze. Distinguere due obiettivi: elaborazione sitemap e crescita effettiva dell'indicizzazione. Prossima azione non duplicativa proposta: richiesta tecnica pubblica alla community Search Central con soli dati del sito ed evidenze aggregate, specificando data ultima lettura, tipo sconosciuto, 0 URL e test Google positivo; chiedere come distinguere mancata selezione da errore specifico. Il feedback privato del 23 novembre è già documentato. Non è stato pubblicato alcun nuovo messaggio nella community (accesso operativo bloccato). In parallelo verificare efficacia delle richieste mirate già accettate e acquisire link editoriali pertinenti da siti terzi, senza acquistare link o creare nuovi duplicati. Nessun cambiamento a sitemap o sito in questa fase.


## Ripresa del coordinamento e domanda tecnica pronta

Due ulteriori agenti hanno verificato soltanto i punti rimasti aperti. Il connettore Windsor espone campi sitemap ma restituisce una riga senza path o date: gli zeri non descrivono una sitemap identificata e non vengono usati come prova. Il campo isPending dell'API Google non è disponibile tramite quel connettore; nessuna nuova connessione o spesa effettuata.

La documentazione Google distingue Google-InspectionTool da Googlebot: il test live positivo prova il recupero nello strumento, non osserva la richiesta automatica del sistema Sitemap. Nelle evidenze UI va inoltre distinta la data sotto Inviato da quella sotto Ultima lettura; tabella e dettaglio non consentono di ricostruire con certezza un tentativo HTTP automatico del 13 dicembre. Non è accertato un errore selettivo del server o una causa interna Google. Fonte: https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers#google-inspectiontool .

Il compositore della Community Search Central è stato raggiunto con accesso autenticato funzionante in questa sessione, diversamente dal limite di accesso del precedente incarico. Domanda concreta compilata, categoria Search Console, schermata finale Conferma e pubblica raggiunta. Titolo: «Sitemap: test live 200, ma Impossibile recuperare da settimane». Il testo presenta URL, prove tecniche e limiti del test, chiedendo quale controllo distingua recupero automatico ed elaborazione. Nessuna pubblicazione effettuata. È stata richiesta l'autorizzazione esplicita per la pubblicazione pubblica associata al profilo Google e per le email di risposta. Non duplicare la domanda mentre la decisione è in attesa. Il problema e la Fase 4 restano aperti.


## Pubblicazione autorizzata ma rifiutata dalla Community — 13 dicembre, 10:03 Europe/Rome

Ricevuto consenso esplicito di Enrico («Sutorizzo») per pubblicare la domanda tecnica nella Community Google Search Central con il profilo Google e le notifiche delle risposte. Accesso autenticato confermato; compositore già compilato ripreso alla schermata finale. Il clic Pubblica ha restituito: **«Impossibile pubblicare il post perché i relativi contenuti violano le norme della community»**. Il browser è rimasto nel compositore; nessun URL di discussione o ricevuta di pubblicazione.

Lette le norme ufficiali https://support.google.com/communities/answer/7425194?hl=it : richiedono testi chiari, concisi e pertinenti ed escludono URL ripetitivi o eccessivi. Non è stato accertato quale regola abbia causato il rifiuto. Eseguita una sola revisione sostanziale per concisione, con un solo collegamento diagnostico e senza il link al repository; testo controllato anche da un agente distinto. Titolo rivisto: **Search Console: sitemap non recuperata, test URL riuscito**.

Testo della versione rivista, conservato per eventuale revisione consentita:

Nella proprietà URL-prefix del mio sito il rapporto Sitemap mostra da oltre due settimane tipo Sconosciuto, Impossibile recuperare e 0 pagine rilevate.

Indirizzo: https://cpcpcp106-coder.github.io/Per-Me/sitemap.xml

Il 13 dicembre il test URL pubblicato di Search Console restituisce HTTP 200, application/xml, recupero positivo e XML atteso. Il file contiene 225 URL HTTPS unici; Azioni manuali e Sicurezza non segnalano problemi.

So che il test manuale non prova il recupero automatico e che alcune pagine del sito sono già indicizzate. Quale dato o controllo permette di distinguere un mancato recupero automatico da un problema di elaborazione, quando il rapporto non indica un errore specifico?

Anche il singolo tentativo con questa versione è stato rifiutato con il medesimo messaggio. Controllo finale nel compositore: errore ancora presente e nessuna navigazione a un post. **Stato effettivo: non pubblicato, invio rifiutato dalla piattaforma**. Non confondere con una domanda pubblicata o in moderazione; non esiste un permalink verificato. Nessun ulteriore tentativo, cambio account, mascheramento di URL o aggiramento effettuato. Non è dimostrato un blocco anti-bot e non è stata svolta alcuna soluzione manuale di CAPTCHA. Nessuna nuova richiesta di indicizzazione o reinvio sitemap. Consenso già ricevuto: non chiederlo di nuovo per la medesima azione. Causa dell'errore sitemap ancora aperta; non dichiarare una risposta o un'escalation Google avvenuta.


## Prosecuzione operativa: guida strategica sconosciuta e controllo già attivo

Il rifiuto della Community non è stato trattato come chiusura dell'incarico. Due agenti distinti hanno verificato il possibile ricorso e selezionato un URL strategico sul quale mancava un'ispezione individuale corrente. Nessun ricorso applicabile al rifiuto prima della pubblicazione è stato documentato nelle fonti ufficiali specifiche delle Help Communities. La ricerca mirata delle notifiche Google relative al caso nella casella usata, per il 13 dicembre Europe/Rome, non ha trovato messaggi o collegamenti di ricorso. Non trasferiti al caso i ricorsi dei profili di Google Search o di altri prodotti.

Nuova ispezione ufficiale: https://cpcpcp106-coder.github.io/Per-Me/inps-prestazione-sospesa-respinta-cosa-fare.html — Google mostra **URL sconosciuto**, nessuna sitemap/referral, ultima scansione N/D e dati di fetch/canonical N/D. [Ispezione documentata](https://search.google.com/search-console/inspect?resource_id=https%3A%2F%2Fcpcpcp106-coder.github.io%2FPer-Me%2F&id=JAbUao7EkVDT92T3P-M58Q). La scelta deriva dalla priorità SEO già dichiarata, dall'aggiornamento del 18 novembre e dai link diretti da tre pagine già indicizzate: home, Da dove cominciare e Pensione e invalidità. Nessun link artificiale aggiunto.

Inviata una sola richiesta di indicizzazione per questo URL, dopo controllo dei registri: Google ha eseguito la verifica della pagina e mostrato **Indicizzazione richiesta**, con aggiunta alla coda prioritaria. Nessun errore durante questa richiesta; nessuna interazione manuale con CAPTCHA. È la quarta nuova richiesta del 13 dicembre. Il risultato è accettazione, non indicizzazione confermata.

Verificato e aggiornato il contenuto dell'incarico quotidiano già esistente «Completamento Per Me», mantenendo la frequenza: stato attivo, prossimo controllo **14 dicembre 2026 alle 08:00 Europe/Rome**. Aggiunti fatti, consenso già ricevuto, rifiuto della Community e divieto di duplicare i tentativi falliti; priorità al confronto di stato/data di scansione dei quattro URL richiesti e allo stato sitemap. Nessuna nuova automazione o cambio di frequenza. Gli agenti di una singola esecuzione non lavorano in permanenza dopo la risposta: la prosecuzione è affidata al controllo pianificato attivo, senza promettere indicizzazione integrale o tempistiche Google. Il problema resta aperto.
