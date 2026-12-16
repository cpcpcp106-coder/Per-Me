# Dolore cronico — Guida Salute 09

Data editoriale: 16 dicembre 2026 (Europe/Rome).

Pagina: https://cpcpcp106-coder.github.io/Per-Me/salute-guida-09-dolore-cronico-terapia.html

## Contenuto e riscontri

Nuova guida nazionale originale per persone adulte e familiari: definizione e meccanismi del dolore, preparazione della visita, ambiti distinti delle raccomandazioni NICE/OMS, sicurezza dei medicinali, accesso al SSN, attesa, segnali urgenti e modello per la visita. L'esempio ASUFC Udine è separato dalle regole nazionali e non attesta appuntamenti disponibili.

Fonti primarie e istituzionali raggiungibili dalla guida: IASP, NICE NG193 e NG215 (testi degli autori ospitati da NCBI), OMS, NHS England, AIFA, Legge 38/2010, Conferenza Stato-Regioni e servizi sanitari pubblici. I dettagli commerciali dell'annuncio che ha suggerito il tema non fanno parte del contenuto pubblico.

Due agenti AI hanno ricontrollato separatamente testo clinico e accesso/urgenze sul testo finale. È stata recepita la precisione sul possibile beneficio del sostegno psicologico. Non si attribuisce una revisione clinica o giuridica indipendente da parte di professionisti.

## Foto e accessibilità

Fotografia illustrativa nuova generata con image_gen, senza immagini di riferimento; persone immaginarie. Asset locale WebP 1536×1024, 163918 byte, con testo alternativo e didascalia esplicita. Provenienza, impronte e condizioni d'uso in `FONTI/dolore-cronico-immagine-2026-12-16.json` e nel registro generale delle immagini.

Il modello della visita è testo semantico, conservabile integralmente dal lettore. Il pulsante online copia il testo e prevede selezione di ripiego quando gli appunti sono negati. La guida si collega alla rubrica Salute e alla guida sulle neuropatie; queste due pagine restituiscono il collegamento. Inserita nel catalogo articoli e nella sitemap. La ricerca e l'app la ricavano dall'indice Salute, senza modifiche al codice dell'app o alla cache.

## Controlli

Prima dell'invio alla verifica browser sono passati struttura/link locali, componente Facebook, layout condiviso, perimetro nazionale, integrità e tracciabilità delle immagini, indicizzabilità statica e i 19 test logici del lettore/calcoli. La verifica statica ha rilevato 227 URL pubblici raggiungibili dalla home e nessun errore di indicizzabilità; non è una conferma di indicizzazione Google.

Il collaudo browser mirato è eseguito dal workflow `Per Me - Verifica dolore cronico`: Chromium a 320/390 px e caratteri raddoppiati, axe, caricamento della fotografia, copia effettiva e ripiego, sincronizzazione completa dell'app, chiusura e riapertura senza rete, modello/fonti/sezioni conservati e navigazione verso la guida sulle neuropatie. Le richieste esterne e gli invii sono bloccati nella copia di prova.

Il risultato browser effettivo è nell'artifact `dolore-cronico-<run_id>` del relativo workflow: il rapporto locale `PASS_STATIC` non è una prova browser e non viene pubblicato come tale. I controlli automatici non certificano un Samsung fisico, TalkBack o l'appropriatezza clinica individuale. Le copie offline conservano testi e collegamenti; le fonti esterne richiedono rete per essere aperte.

## Verifica delle destinazioni e preparazione del browser

La vecchia URL del PDF ASUFC sotto `ASUIUD/asuiud-santamaria` restituiva HTTP 500. Il collegamento è stato corretto con la destinazione effettivamente pubblicata nella pagina ufficiale del servizio, sotto `dir_sanitaria/guide_servizi_ASUFC/dip_area_emergenza_smm`: nuovo PDF verificato HTTP 200 e firma PDF valida. IASP ha risposto 403 alla verifica HTTP automatica ma i contenuti sono stati letti dallo strumento di ricerca; non è stato classificato come collegamento morto. Il Ministero applica un controllo di accesso automatico: sono disponibili anche i riferimenti dei servizi territoriali.

Il primo tentativo del collaudo dedicato si è interrotto prima dei test per HTTP 403 del repository Microsoft durante l’installazione delle dipendenze del browser. Il workflow utilizza ora Chrome già presente nel runner quando disponibile, con Chromium scaricato come alternativa. Le verifiche browser rimangono obbligatorie e complete.

Il secondo tentativo ha avviato correttamente Chrome. Il controllo delle aree cliccabili includeva erroneamente un link nascosto del modulo di segnalazione: è stato corretto per misurare i comandi visibili, mantenendo la soglia di 44 pixel. Il collaudo generale ha inoltre rilevato una partenza lenta del server locale prima dei test; l’attesa fissa di 1,5 secondi è stata sostituita da una verifica HTTP 200 con timeout e diagnostica del processo. Nessuna verifica della pagina viene saltata.

## Pubblicazione verificata

Guida pubblicata tramite [PR 102](https://github.com/cpcpcp106-coder/Per-Me/pull/102), commit 084ddeadeb10c3c3cb9864ba29bac0ca7672919b. Tutti i 21 workflow della PR sono passati sul commit finale ebe653b83231679e3b86d4a3b6dd2d8cc580865f. [Collaudo dedicato prima della pubblicazione](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49744879371) e [dopo la pubblicazione](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49745557340): PASS. [Deploy Pages verificato](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49745603494): completato con successo.

Il controllo HTTP concluso il 16 dicembre 2026 alle 08:39 Europe/Rome ha verificato HTTP 200 per pagina, foto, indice Salute, guida sulle neuropatie, catalogo articoli e sitemap. Testo e fotografia sono identici byte per byte ai file collaudati; la foto misura 1536×1024 pixel. Canonical e robots sono corretti; la nuova URL compare una volta nella sitemap e nel catalogo. Il controllo HTTP non esegue contatori o voti. Il controllo visivo sul sito pubblico ha confermato pagina, foto, collegamento Facebook e messaggio del comando Copia; la copia effettiva e il ripiego sono stati verificati nel collaudo Chromium.

La pubblicazione e l’indicizzabilità tecnica sono confermate. L’indicizzazione effettiva da parte di Google non è stata accertata. Non sono stati pubblicati annunci sui social nell’ambito di questo intervento.

## Annunci social dopo la richiesta di Enrico

Il 16 dicembre Enrico ha richiesto «Notifica su tutti i social». Sono stati pubblicati e verificati gli annunci con foto su [Facebook](https://www.facebook.com/PerMeGuide/posts/pfbid02vMowQXmP39QvaW1DXQft5b2AdrMkVQEGq4FpQ56snxaFUCGgWuCwrZViNvrE4bDtl), [Instagram](https://www.instagram.com/p/DhAIrmsBtdv/) e [YouTube](https://www.youtube.com/post/Ugkx9TMSETQ0oGmfyuCx3o27o8YY6BaIdB_r). La verifica Instagram è stata svolta nell’anteprima autenticata Meta Business Suite (ID 18140142475670830); l’accesso diretto Instagram richiede il login. YouTube mostra il collegamento esterno come testo copiabile in attesa della verifica del canale.

La pagina di ingresso Instagram contiene ora la nuova guida in prima posizione, commit dcfa57075c1402e54575b4ac641d4cf0b35d64c4. Il collegamento è stato aperto sul sito pubblico e porta alla guida corretta.

Pinterest: un solo invio alla bacheca Salute e autonomia, con foto, testo alternativo e dichiarazioni native IA. Dopo Publishing il compositore si è svuotato, ma profilo e bacheche non restituiscono i contenuti; manca un permalink verificabile. Esito incerto, nessun reinvio per evitare doppioni. WhatsApp: annuncio non inviato perché il controllo di sicurezza del browser blocca l’apertura del canale; foto e messaggio preparati in un file condivisibile per Enrico. Costo totale: zero euro.
