# Approfondimenti — Lavoro, INPS e pensioni

Data: 15 dicembre 2026 (Europe/Rome). Base esaminata: `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`.

Sei rilievi implementati sui soli HTML assegnati. Modifiche preparate nel repository; commit, collaudo integrato e pubblicazione sono a cura del coordinatore. Questo registro non attesta un deploy già avvenuto.

## Interventi

### LP-01 — Libretto famiglia: requisiti economici rinviati fuori dalla guida

File: `libretto-famiglia-aiuti-occasionali.html`.

Aggiunti tre limiti economici per anno civile; computo speciale al 75% circoscritto al limite dell’utilizzatore; esempio aritmetico; effetti pensionistici da verificare; ripartizione dei 10 euro. Date distinte per procedura/avviso preesistenti e integrazione nuova.

Fonti del controllo mirato:

- [INPS — Prestazioni di lavoro occasionale: Libretto famiglia](https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-aree-tematiche.prestazioni-di-lavoro-occasionale-libretto-famiglia-51098.prestazioni-di-lavoro-occasionale-libretto-famiglia.html)

### LP-02 — Verbale: chiarire la decorrenza dei sei mesi per il ricorso

File: `verbale-invalidita-civile-legge-104-come-leggerlo.html`.

Riquadro riscritto distinguendo norma, circolare INPS e scheda del servizio: comunicazione/notifica/emissione. Conservazione delle prove e verifica legale tempestiva; collegamento alla guida sui rimedi. Nessun termine personale calcolato.

Fonti del controllo mirato:

- [INPS — Ricorso giurisdizionale](https://www.inps.it/it/it/dettaglio-approfondimento.schede-informative.51293.ricorso-giurisdizionale.html)
- [INPS — Circolare 42 del 17 febbraio 2025, §4.1](https://www.inps.it/content/dam/inps-site/it/scorporati/circolari-e-messaggi/2025/02/Circolare_14832/Allegati/15908_Circolare-numero-42-del-17-02-2025.pdf)

### LP-03 — Ricorso sanitario AOI: rendere esplicito il passaggio ATPO

File: `riesame-ricorso-inps-termini.html`.

ATPO esplicitato nella tabella e nella sezione AOI: requisiti sanitari articolo 1 e pensione di inabilità articolo 2 legge 222/1984. Distinti contenzioso solo amministrativo/contributivo e termini assistenziali. Aggiunte due fonti primarie.

Fonti del controllo mirato:

- [INPS — Circolare 168 del 30 dicembre 2011, §§2 e 2.2](https://servizi2.inps.it/servizi/Bussola/visualizzadoc.aspx?svirtualurl=/circolari/circolare+numero+168+del+30-12-2011.htm)
- [Cassazione, Sezioni Unite, 8 agosto 2025 n.22941, pubblicata da INPS](https://www.inps.it/content/dam/inps-site/it/scorporati/sentenze/2025/08/corte-di-cassazione-8-agosto-2025-n-22941/cassazione-n-22941-25.pdf)

### LP-04 — TFR e Fondo di garanzia: completare il passaggio dai requisiti alla domanda

File: `lavoro-guida-12-tfr-pagamento-fondo-garanzia.html`.

Nuova sezione 5 con fascicoli separati per liquidazione giudiziale/fallimento ed esecuzione individuale, SR52/SR53, servizio telematico e Invio documenti; distinti limiti di TFR e ultime retribuzioni. Aggiornato indice, preservata ancora tutela.

Fonti del controllo mirato:

- [INPS — Fondo di garanzia del TFR e dei crediti di lavoro](https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.50186.fondo-di-garanzia-del-tfr-e-dei-crediti-di-lavoro.html)

### LP-05 — NASpI: aggiornare il richiamo alla scadenza fiscale trascorsa

File: `lavoro-guida-11-naspi-domanda-scadenze.html`.

Richiamo in apertura e sezione 6 aggiornati a termine del 9 dicembre trascorso; conservato avviso come storico del 2 dicembre. Nuova sequenza: ricostruire redditi, controllare somme/ricevute, verificare operazioni ancora utili con INPS e preparare conguaglio/dichiarazione. Nessuna promessa retroattiva.

Fonti del controllo mirato:

- [INPS — Benefici Fiscali: rinuncia e revoca](https://www.inps.it/it/it/dettaglio-scheda.it.schede-servizio-strumento.schede-servizi.trattamento-integrativo---rinuncia.html)

### LP-06 — Ricerca di lavoro dopo i 50: aggiungere una candidatura completa

File: `lavoro-guida-13-cercare-lavoro-dopo-50-anni.html`.

Aggiunto caso completo dichiarato interamente inventato: annuncio, confronto con esperienze, breve curriculum, messaggio, esito e prossimo passo. Aggiunta scheda per centro per l’impiego su distanza, orari e formazione; nessuna offerta o assunzione reale.

Esempio originale e scheda organizzativa; non sono aggiunti importi, incentivi o diritti presentati come verificati oggi.

## Verifiche eseguite

- Lettura delle regole permanenti e del perimetro editoriale nazionale. Quest’ultimo recuperato dal commit tramite il connettore GitHub perché assente nella copia locale.
- Controlli statici su 6/6 HTML: un H1, ancore presenti, nessun nuovo ID duplicato; link locali nuovi coerenti.
- Confronto con il sorgente: header, footer, attributi del main, canonical, robots index/follow, foto e testi alternativi, script e fogli di stile conservati.
- `git diff --check` superato per ciascuno dei sei HTML.
- Calcoli del Libretto verificati: 8 + 1,65 + 0,25 + 0,10 = 10; 160 × 75% = 120.

## Fonti e limiti

La scheda INPS del Fondo è stata riletta per il ramo esecuzione individuale e per il servizio di domanda; fonti primarie mirate già aperte nell’audit sono state riutilizzate per Libretto, ATPO e confronto sulle scadenze. Il portale Normattiva rende disponibile la scheda del decreto 269/2003; il tentativo di esportazione integrale non è riuscito. Il passaggio sui sei mesi è confrontato con la circolare INPS 42/2025 e con la diversa formulazione della scheda del servizio, senza calcolare scadenze individuali.

Non sono state ricertificate le altre sezioni delle guide: le loro date restano esplicite. Il caso di ricerca di lavoro è integralmente inventato. Non è attribuita una revisione clinica, previdenziale o giuridica indipendente.

Nessun invio, domanda o pagamento è stato eseguito su posizioni personali. Non sono stati modificati sitemap, cache, JavaScript o CSS condivisi. Browser, offline e controllo successivo del sito pubblico vanno registrati dal coordinatore dopo l’integrazione.
