# Approfondimento dei 221 esiti assistivi — 25 dicembre 2026

**Esito:** approfonditi **221/221** esiti pagina-regola dello snapshot; **219** con evidenza tecnica favorevole per il contrasto, **2** esiti del video approfonditi e ancora da rifinire/verificare nell'ascolto umano. Non è una dichiarazione di conformità WCAG, né una certificazione professionale indipendente.

Il [registro individuale JSON](approfondimento-assistivo-2026-12-25.json) conserva i 221 gruppi e tutti i 573 target, con motivo, metodo, valori e limiti. Snapshot ufficiale `monitoraggio/ultimo-collaudo-browser.json` del 25/12 08:49:45.861 UTC (blob `84216fddf8fa2164c1fdc76752eb0d810314d57b`): 241 voci axe, 78 prove PASS, 0 violazioni riportate, 219 color-contrast e 2 video-caption. Il multinsieme dei 573 target pagina/regola/selector è identico a quello dello snapshot 24/12 13:48:10.719 UTC; non si azzera né si sovrascrive il risultato originale axe.

## Misure complementari

| Causa originale | Nodi | Risultato tecnico nel browser emulato |
|---|---:|---|
| Sfondi con gradiente | 231 | Tutti favorevoli; limite inferiore prudenziale dei colori CSS ≥ 6,928:1 (251 misure, soglia 4,5:1). |
| Pseudo-elementi | 43 | Tutti favorevoli a 320/390 px: testo ≥ 12,374:1; numeri grafici ≥ 9,803:1; box CDP effettivi non intersecano il testo (distanza minima 14 px). |
| Celle/caption parzialmente coperte | 292 | Tutti raggiungibili dopo scorrimento a 390 px, colori CSS ≥ 7,848:1; non necessariamente visibili per intero in contemporanea. |
| Collegamento D.i.Re sovrapposto | 1 | 8,489:1; testo multilinea intercettabile dopo scorrimento e focus a 320/390 px, prova anche con ancora #aiuti-italia. |
| Select con immagine SVG | 2 | Controllo con etichetta, focus e testo 14,262:1; freccia su fondo bianco, bordo 4,197:1. Due stati dello stesso controllo. |
| Freccia decorativa | 2 | Freccia aria-hidden del link «Prova le guide»; bianco su fondo verde 10,739:1. Home/index duplicano la stessa pagina. |
| Video-caption | 2 | Un unico MP4 con sottotitoli incorporati; confermata presenza e corrispondenza sostanziale, vedere sotto. |

Totale: 571 nodi contrasto e 2 nodi video. I 219 esiti contrasto hanno ora evidenze specifiche; il termine favorevole si riferisce ai controlli descritti, non a una chiusura WCAG complessiva.

### Tabelle: accessibilità da tastiera

24 pagine, 34 contenitori tabella. Dal sorgente: tutti hanno role region, nome e tabindex 0; 293 intestazioni con scope, 5 caption. In Chromium, a 320 e 390 px (68 combinazioni): focus sul contenitore e freccia destra/sinistra consentono lo scorrimento. Verificato il ritorno sinistra con attesa sufficiente. I 292 target storici sono stati singolarmente raggiunti a 390 px con scroll nel contenitore e hit-test dei rettangoli di testo; i colori CSS risultano favorevoli. Il hit-test non indica che ogni cella sia interamente visibile nello stesso istante e non esclude sovrapposizioni pointer-events:none. Non è una prova dell'intera sequenza Tab o di un lettore schermo.

Un secondo ciclo indipendente ha ripetuto axe dopo scorrimento e, per i rimanenti casi di tabelle più larghe della viewport, a 1280 px. Non sono emerse violazioni di contrasto. Il browser è Chromium 158.0.8127.0 Linux, con Playwright e axe-core 4.14.1; smartphone emulato, non telefono reale. Risorse locali recuperate nel mirror; immagini esterne bloccate intenzionalmente. Nessun voto, visita registrata nei contatori di produzione o invio esterno.

### Prova alternativa per i gradienti (solo locale, non pubblicata)

Test A/B di una sola modifica a style.css (tinta chiara #fffaf4 invece del gradiente), 219 esecuzioni per stato + ripetizioni mirate: baseline locale 218 coppie contrasto incomplete/568 nodi; proposta 39/337, zero violazioni in entrambi gli stati. I 231 nodi gradiente scompaiono dall'incomplete in questo collaudo statico; l'originale dinamico D.i.Re è stato trattato separatamente. Zero risorse locali mancanti dopo il recupero; 46 pagine con risorse esterne bloccate per ciascuno stato. I conteggi non sono confrontabili direttamente con quelli del collaudo storico complessivo. Poiché i gradienti attuali hanno già contrasto favorevole, **non si modifica il design per far diminuire un contatore**. Conservati i risultati axe senza esclusioni.

## Video: due esiti, un solo filmato

Asset verificato: assets/per-me-presentazione-enrico-2026-12-04.mp4, blob Git c6eaa591ab084324853bc01d271efbfeaac3082a, 79 secondi, H264 1920×1080 e AAC. Il video presenta sottotitoli italiani impressi nei fotogrammi, non una traccia HTML separata. Il revisore ha osservato 32 fotogrammi e 23 segmenti distinti, corrispondenti agli otto paragrafi del «Leggi il testo».

Trascrizione automatica italiana locale Vosk 0.3.45 / modello it-0.22, senza invio dell'audio a servizi esterni: 180 parole riconosciute, confidenza media 98,23% (non misura di accuratezza). Corrispondenza sostanziale al testo, con piccole incertezze automatiche. Misurati 23 segmenti rispetto ai tempi ASR: inizio da −0,67 a +0,05 s, fine da −0,23 a +0,33 s. Quattro chiusure anticipano circa 0,22–0,23 s (segmenti 5, 7, 15, 18). Non si dichiara una violazione certa: si raccomanda ascolto umano integrale, controllo della sincronizzazione e rifinitura ove confermata. Non creare una seconda traccia duplicata o inventare una trascrizione. ASR non certifica i suoni non verbali importanti. I due esiti restano REVIEW_AUDIO, malgrado il loro approfondimento.

## Conservazione e prossimi collaudi

Due moduli supplementari, `scripts/collaudo-contrasto-assistivo.cjs` e `scripts/collaudo-pseudo-assistivo.cjs`, sono stati provati realmente sul mirror Chromium. Integrazione proposta in `monitoraggio/collaudo_browser.cjs` con esiti separati e REVIEW in caso di incertezza: nessuna regola axe disattivata, nessun PASS inventato, nessun cambiamento alle pagine pubbliche. Il controllo cromatico conserva le misure CSS in `assistiveEvidence`; quello pseudo conserva la prova geometrica in `pseudoEvidence`. Il collaudo CI completo deve confermare l'integrazione prima di considerarla stabile.

Agenti AI distinti: inventario/test A/B e tabelle; analisi tecnica CSS/CDP; revisione separata evidenze/video/ASR. Il coordinatore ha verificato l'identità dei target e raccolto i risultati. La revisione separata AI **non è una revisione professionale umana indipendente**. Restano aperti: ascolto umano del video, test con TalkBack su Android reale e con lettori schermo/tastiera fisica, revisione professionale indipendente. Nessun costo aggiuntivo, nessuna richiesta di lavoro sul telefono del curatore.

Fonti primarie:
- W3C WCAG 2.2, contrasto minimo: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html
- W3C, contrasto non testuale: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
- W3C, sottotitoli preregistrati e tecnica G93: https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html ; https://www.w3.org/WAI/WCAG22/Techniques/general/G93
- WAI, limiti degli strumenti automatici: https://www.w3.org/WAI/test-evaluate/tools/selecting/
