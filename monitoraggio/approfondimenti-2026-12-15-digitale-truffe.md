# Per Me — Approfondimenti digitale e truffe

Data: **15 dicembre 2026**, fuso Europe/Rome. Base esaminata: `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`. Quattro rilievi attuati nei file assegnati; pubblicazione e collaudo integrato affidati al coordinatore.

## Interventi preparati

| Pagina | Risultato |
| --- | --- |
| `truffe-furto-identita-conti-prestiti.html` | Nuovo percorso per individuare l’archivio sul credito, accedere ai propri dati e chiedere la rettifica. Distinti Centrale dei Rischi (CR) e Sistemi di informazioni creditizie (SIC) privati, con limiti della completezza CR. Inseriti una traccia di richiesta, link Banca d’Italia e richiesta standard CRIF gratuita per le persone fisiche, distinta dai servizi commerciali facoltativi. |
| `truffe-sentimentali-ricatti.html` | Aggiunto il percorso preventivo del Garante per il fondato timore di diffusione non consensuale di contenuti sessualmente espliciti destinati a restare privati. Link alla pagina istituzionale e al servizio da essa indicato; precisati rapporto con la denuncia, assenza di garanzia assoluta e uso dei canali dell’Autorità per i contenuti. Nessun materiale intimo va inviato a Per Me. |
| `truffe-falsi-investimenti.html` | Collegamenti operativi all’elenco Consob delle SIM italiane e al servizio Banca d’Italia per banche e altri intermediari. Ambiti distinti; l’assenza dall’elenco sbagliato non diventa prova di abuso. Nuovo esempio interamente fittizio di un’identità copiata, con confronto di nome, servizio e recapiti. |
| `tutor-ai-verifica-fonti-date.html` | Aggiunto «soltanto» al giovedì nell’avviso inventato e resa coerente la spiegazione: lunedì è smentito dall’esclusività; i documenti restano non indicati. |

Le tre guide truffe distinguono la verifica iniziale del 12 dicembre dagli approfondimenti del 15 dicembre; aggiornati i rispettivi `dateModified`. Nel Tutor è visibile la data della correzione, conservata quella del percorso e delle fonti generali. Nessuna fonte precedente rimossa. Conservati foto, descrizioni alternative, canonical, direttive `index,follow`, CSS, testata, footer e collegamenti Facebook.

## Fonti primarie e riscontri

Consultazione documentale del 15 dicembre 2026:

- Banca d’Italia, accesso ai propri dati CR: https://www.bancaditalia.it/servizi-cittadino/servizi/accesso-cr/index.html
- Banca d’Italia, FAQ CR: https://www.bancaditalia.it/servizi-cittadino/servizi/accesso-cr/faq-cr/faq-cr.html
- CRIF, accesso ai dati per consumatori, con distinzione fra richiesta standard e prodotti facoltativi: https://www.crif.it/consumatori/sistema-informazioni-creditizie-sic/accedi-ai-tuoi-dati-consumatori/
- CRIF, rettifica tramite verifica con l’intermediario: https://www.crif.it/consumatori/domande-frequenti/cancellazione-rettifica-ed-integrazione-dei-dati/
- Garante, tutela preventiva per contenuti intimi: https://www.garanteprivacy.it/it/temi/revengeporn
- Servizio di segnalazione ricavato dal collegamento nella pagina del Garante: https://servizi.gpdp.it/diritti/s/revenge-porn-scelta-auth
- Consob, elenco SIM italiane e servizi autorizzati, documento che espone aggiornamento all’11 dicembre 2026: https://www.consob.it/documents/1912911/1924797/SIM_112_IT.html
- Banca d’Italia, consultazione albi ed elenchi, ambito e accesso alla ricerca: https://www.bancaditalia.it/servizi-cittadino/servizi/albi-elenchi/

Il documento Consob è stato aperto e letto attraverso il suo indirizzo istituzionale. Le pagine generali Consob non apribili nel lettore non sono state aggirate o presentate come cancellate. La ricerca interattiva Banca d’Italia non è stata interrogata: è stata verificata la pagina istituzionale che la presenta. Il modulo Garante è una destinazione indicata dalla fonte ufficiale; il lettore testuale della destinazione mostra un errore CSS, perciò non si attesta il collaudo del modulo. Nessun modulo è stato compilato né inviato.

## Verifiche svolte

- `git diff --check` sulle quattro pagine: **PASS**.
- Analisi HTML locale delle quattro pagine: **PASS** per un solo H1, un solo main identificato, ID univoci, ancore presenti, canonical e direttive preservati.
- Confronto con le copie prima delle modifiche: **PASS** per foto e alt, CSS, testata, footer e conservazione di tutti i collegamenti esterni preesistenti.
- Controllo dell’esercizio Tutor: **PASS** per corrispondenza fra prompt con «soltanto il giovedì» e spiegazione che esclude il lunedì.
- `node scripts/audit-tutor-approfondimenti.cjs`: **bloccato dalla copia parziale** prima dell’esame dei nuovi contenuti, per assenza del binario `assets/tutor-ai-dialogo-originale.webp`. Non è stata creata un’immagine segnaposto e non sono stati alterati i controlli.

Il coordinatore ha confermato che il mirror contiene i testi ma non tutti i binari e che il collaudo integrato sarà eseguito nel checkout completo di GitHub Actions. Restano da verificare lì fotografie caricate, reflow, copia e sincronizzazione/lettura offline dei testi aggiornati. Non sono state modificate risorse condivise, cache o sitemap da questo settore. Nessun commit, invio o pubblicazione effettuato dall’agente di settore. La revisione AI non costituisce un parere giuridico o finanziario professionale indipendente.
