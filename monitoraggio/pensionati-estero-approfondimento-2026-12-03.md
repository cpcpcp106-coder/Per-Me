# Pensionati all'estero — approfondimento del 3 dicembre 2026

## Intervento

Su richiesta di Enrico («Approfondiamo la rubrica di pensionati all'estero»), ampliate le quattro pagine esistenti dalla base main `8b7ce5200d7b6f0c042a169f9c3d60cb5d701b5a`. Conservati indirizzi, immagini distinte con provenienza individuale documentata, collegamenti Facebook e struttura dell'app.

- Rubrica: quattro risposte da ottenere prima della scelta e controllo per chi vive già all'estero, con rimandi diretti ai nuovi paragrafi.
- Trasferimento: informazioni per la verifica fiscale, richiesta di rimborso delle ritenute eccedenti la convenzione e termine pertinente; passaggio sanitario; distinzione fra AIRE, EP-I, RED/EST ed esistenza in vita; cosa controllare per un accredito assente o ridotto. Precisato l'AIRE sulla base delle FAQ della Farnesina: conta il trasferimento effettivo della dimora abituale, ferme le esclusioni per permanenza realmente temporanea. Aggiornato il riferimento diretto alla notizia RED/EST 2026 consultata.
- Bilancio: tredicesima e disponibilità mensile; simulazione con netto annuo di 17.000 euro; prova aritmetica di cambio sfavorevole; scheda A/B/C/D per entrate, costi e anticipi recuperabili. Le cifre sono ipotesi didattiche, non una simulazione fiscale personale.
- Mete: domande omogenee per soggiorno, sanità, reddito, casa e rientro; differenza fra fonte generale, risposta dell'ente e preventivo; verifica delle condizioni prima di versare denaro.

Aggiornate le date di modifica delle pagine e i quattro `lastmod` nella sitemap. Le date dei prezzi storici sono conservate e distinte dall'approfondimento operativo. Nessuna nuova pagina: 177 URL pubblici.

## Fonti e limiti

Riferimenti e perimetro di verifica sono nel [registro delle fonti](../FONTI/pensionati-estero-approfondimento-2026-12-03.json). Fonti primarie lette: MAECI, INPS, Agenzia delle Entrate e Your Europe. La previsione dei 48 mesi riguarda la domanda di rimborso convenzionale delle ritenute, non il tempo di pagamento del rimborso. Le istruzioni Redditi PF 2026 consultate riguardano il periodo d'imposta 2025, come indicato nel registro. Gli schemi organizzativi e le prove dei conti sono originali di Per Me e non sono presentati come obblighi aggiuntivi.

Non effettuata una nuova rilevazione per tutte le 15 città; prezzi e affitti mantengono le date del 16 novembre e i periodi originari. Non riverificati integralmente tutti i visti e regimi fiscali delle schede. Nessuna consulenza individuale o revisione professionale indipendente attribuita. Nessun nuovo dato personale del curatore, nessun invio email o pubblicazione social.

## Verifiche completate prima del rilascio

- Indicizzabilità: 177 pagine pubbliche, tutte raggiungibili dalla homepage e in sitemap; nessun problema rilevato. Non è conferma di indicizzazione Google.
- Audit editoriale: 171 pagine della radice, zero errori e zero avvisi sulle quattro pagine modificate; 44 avvisi generali preesistenti.
- [Audit statico integrale](pensionati-estero-audit-statico-2026-12-03.json): 181 HTML, 6.523 collegamenti locali, nessun file o ancora rotto, nessuna omissione/eccedenza sitemap.
- Registro immagini, pulsanti Facebook e perimetro nazionale: superati. Le quattro fotografie conservano le prove individuali di generazione e gli hash già registrati.
- [Collaudo mirato nel browser](pensionati-estero-collaudo-2026-12-03.json): quattro pagine a 390 e 320 pixel, anche a 320 con testo al 200% e dettagli aperti; nessuno scorrimento orizzontale del documento. Foto decodificate, ancore presenti, pulsanti Facebook alti almeno 56 pixel e collegamento dalla rubrica al nuovo esempio verificati. Axe non rileva violazioni nei controlli WCAG eseguiti; due verifiche incomplete per pagina restano da valutare manualmente.
- App: sincronizzate 161 pagine; con rete disabilitata e app ricaricata, aperte tutte e quattro le copie aggiornate e seguito il rimando dalla rubrica alla tabella degli adempimenti. Foto e destinazioni esterne non sono disponibili nel lettore testuale offline. Nessun test su Samsung fisico o TalkBack.
- Calcoli: 18.200/12 = 1.516,67; 17.000−12.960 = 4.040; meno 1.400 = 2.640; meno ulteriori 2.200 = 440; 600/0,90 = 666,67; incremento annuo prima dell'arrotondamento = 800 euro.

## Pubblicazione

La [PR #63](https://github.com/cpcpcp106-coder/Per-Me/pull/63) è stata integrata nel commit `3b6385f3e7f4e9ba5a1a57adc3186efc29c99725` dopo il superamento di tutti i 19 workflow della proposta, compreso il [collaudo browser integrale](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47107304167). Il [deployment completato](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47107906852) pubblica il successivo commit automatico `4e8ac23c5e035c09709736f8ae325155dab825c5`, che conserva i contenuti.

La [verifica pubblica](pensionati-estero-verifica-pubblica-2026-12-03.json), eseguita dopo il rilascio, conferma HTTP 200 e corrispondenza byte per byte delle quattro pagine HTML, delle quattro fotografie e della sitemap. Nuove sezioni e data visibili; canonical, immagine con testo alternativo e collegamento Facebook presenti.

Nel ricontrollo HTTP diretto delle dieci fonti primarie, otto rispondono 200; il PDF delle Entrate restituisce 403 e la pagina consolare 503 a quel metodo automatizzato. Entrambi i contenuti erano stati aperti e letti con il lettore web durante la verifica fattuale: questi esiti non provano che le fonti siano inesistenti. Non sono stati sostituiti per il solo errore tecnico; rimangono i rimandi INPS equivalenti. Gli esiti sono conservati nella verifica pubblica.
