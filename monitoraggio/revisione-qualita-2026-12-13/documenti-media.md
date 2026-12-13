# Documenti scaricabili e video — verifica del 13 dicembre 2026

## Esito e perimetro

Il PDF del menù 14–20 dicembre è stato aggiornato perché non riportava le nuove istruzioni di conservazione presenti nell’HTML. Il risultato ha 37 pagine, testo sostanziale di almeno 16 punti, foto già documentata, collegamenti alle ricette e alla Pagina Facebook. Pasti, quantità, calorie, carboidrati e lista della spesa sono conservati. Nel manuale Word sono stati corretti soltanto i metadati temporali del modello; il manuale PDF e i due video non sono stati modificati.

Lavoro preparato sul branch `revisione/qualita-integrale-2026-12-13`. Questo agente non ha effettuato commit, push, merge o pubblicazione. Gli indirizzi pubblici indicati sotto identificano le destinazioni da ricontrollare dopo l’eventuale pubblicazione, non dimostrano che le nuove copie siano già online.

## Inventario

| File | Apertura e struttura | Testo e caratteri | Esito |
|---|---|---|---|
| `download/Per-Me-Menu-14-20-dicembre-2026.pdf` | A4, 37 pagine, PDF 1.4, non cifrato, senza moduli o JavaScript; 417.590 byte | Testo selezionabile; corpo, tabelle e didascalia 16 pt, sottotitoli 20 pt, titoli 23/28 pt, solo piede tecnico 9 pt. Font visibili DejaVu Sans incorporati con mappa Unicode. | Rigenerato dall’HTML corrente; 369/369 blocchi presenti nel testo riaperto. |
| `download/Per-Me-manuale-agenti-AI.pdf` | A4, 95 pagine, PDF 1.7, taggato, non cifrato | Testo selezionabile, corpo prevalente 15,5 pt; font incorporati. Nessun carattere di sostituzione rilevato. | Invariato; 503/503 blocchi editoriali presenti. |
| `download/Per-Me-manuale-agenti-AI.docx` | Archivio OOXML integro e renderizzabile in 95 pagine; titoli Word nativi, una tabella e una foto | Testo modificabile e ricercabile, contenuto coincidente con il PDF | Modificato solo `docProps/core.xml`; tutte le altre parti ZIP identiche byte per byte. |
| `assets/per-me-presentazione-enrico-2026-12-04.mp4` | H.264, 1920 × 1080, 25 fotogrammi/s, 79,000 s; AAC mono 44,1 kHz, 79,000 s | Sottotitoli impressi; trascrizione HTML nella home | Decodifica integrale senza errori; file invariato. |
| `assets/spendere-meno-vivere-meglio-2026-12-10-short.mp4` | H.264, 1080 × 1920, 30 fotogrammi/s, 36,000 s, una sola traccia video | Quattro schermate di testo; nessuna traccia audio, come dichiarato nel TXT di accompagnamento | Decodifica integrale senza errori; file invariato. |

Il PDF del menù contiene anche una risorsa Helvetica predefinita non incorporata; nessuno dei frammenti di testo effettivamente disegnati la usa. Tutto il testo visibile utilizza i font DejaVu Sans incorporati. Il menù non è un PDF taggato: leggibilità visiva e testo selezionabile non equivalgono a conformità PDF/UA o a una prova con lettore di schermo.

## Menù: modifica e riproducibilità

Sorgente unica: `menu-mediterraneo-14-20-dicembre-2026.html`. Aggiunto `scripts/genera-pdf-menu.py`, che legge semanticamente paragrafi, titoli, ricette, ingredienti, elenchi, tabelle, foto e collegamenti. Non contiene copie delle ricette o dei dati nutrizionali e non dipende dai CSS del sito. Richiede Python 3, lxml, ReportLab, Pillow, PyMuPDF e i font DejaVu Sans; il percorso dei font è configurabile con `--font-dir`.

Comando: `python3 scripts/genera-pdf-menu.py`. Il percorso di ingresso e quello di uscita sono configurabili. Impostando lo stesso `SOURCE_DATE_EPOCH` due esecuzioni hanno prodotto file identici byte per byte (`cmp` superato); senza questa variabile viene registrata l’ora effettiva di generazione.

Le avvertenze più lunghe della copertina sono state collocate sotto il titolo già esistente «Prima di cucinare», mantenendone integralmente il testo. La copertina riunisce foto, didascalia, Facebook e indice cliccabile. La foto è `assets/dieta-menu-spesa-originale.webp`, già registrata anche per l’uso nel PDF: nessun asset fotografico è stato modificato. La sola rappresentazione incorporata nel PDF è compressa in JPEG per evitare un download di oltre 2 MB.

A pagina 31 il riquadro di conservazione riproduce l’HTML: riso preferibilmente al momento; eventuale avanzo raffreddato idealmente entro un’ora, frigorifero sotto 5 °C, consumo entro 24 ore e un solo riscaldamento. Il collegamento porta direttamente a `dieta-guida-08-ricette-mediterranee-economiche-valori.html#conservazione`. Il testo non è stato riscritto né presentato come nuova validazione sanitaria indipendente.

### Controlli del PDF finale

| Controllo | Risultato |
|---|---|
| Confronto testuale dell’HTML con il PDF riaperto | 365 blocchi editoriali più 4 voci dell’indice: 369/369 presenti, ignorando solo spazi di impaginazione e trattini tipografici |
| Dati delle 19 ricette | 159 paragrafi, titoli e passaggi presenti identici sia nel PDF originario sia nel PDF nuovo |
| Settimana | 28 pasti/spuntini più 7 totali, 35/35 blocchi identici al PDF originario |
| Spesa e confezioni | 26 voci e 27 celle, 53/53 blocchi identici al PDF originario |
| Collegamenti | 33 annotazioni interne con destinazioni valide; 49 annotazioni esterne, comprese fonti, conservazione e Facebook |
| Font e geometria | Nessun frammento sostanziale sotto 16 pt, nessun frammento fuori dai limiti del corpo pagina, nessun U+FFFD o carattere nullo |
| Rendering | Tutte le 37 pagine renderizzate con Poppler a 100 dpi e ispezionate visivamente; controllo aggiuntivo PyMuPDF, anche sulla pagina 8 |
| Ultima correzione della tabella confezioni | «Necessario» intero a 16 pt; nuove pagine 29–30 ispezionate. Le altre 35 pagine sono rimaste identiche pixel per pixel alla versione già ispezionata. |
| Distribuzione pagine | 1 copertina; 2–3 preparazione; 4–8 settimana; 9–26 ricette; 27–30 spesa; 31 conservazione; 32–37 metodo e fonti |

Il ricalcolo nutrizionale indipendente delle 57 schede dei tre menù è già documentato in `audit/salute.md` e `audit/menu-recalculation.json`. Qui si attesta la conservazione di quei dati nel PDF, non l’adeguatezza di un piano alimentare individuale. Nessuna prova in cucina o revisione clinica professionale viene attribuita a questo intervento.

## Manuale AI: parità e correzione dei metadati

Confrontati i 18 blocchi di sezione identificati dall’HTML `agenti-ai-incarichi-risultati.html`: 12 laboratori, 36 lezioni e 23 istruzioni. Le 515 unità selezionate comprendono 12 richiami «Torna ai laboratori», pertinenti alla sola navigazione web. Le restanti **503 unità editoriali** sono tutte presenti nel DOCX e nel PDF. Per confrontare il PDF sono state escluse le intestazioni e i piedi pagina, che possono interrompere una frase estratta a cavallo di due pagine. Si tratta di parità del testo, non di una nuova verifica di ogni affermazione sulle piattaforme citate.

Il DOCX è stato renderizzato con il convertitore confezionato con l’ambiente. Il render ha 95 pagine: **95/95 identiche pixel per pixel** al manuale PDF già presente, confrontate con PyMuPDF alla stessa scala. Esaminate le tavole di tutte le pagine e i passaggi con titoli, riquadri, tabella e fonti. I 34 collegamenti interni del PDF hanno destinazione valida; quelli esterni sono conservati. Il corpo prevalente è 15,5 punti e il documento resta ingrandibile. Le sezioni iniziano su una pagina nuova: alcune pagine di chiusura risultano brevi, senza perdita di contenuto.

Le proprietà `created` e `modified` del DOCX riportavano il valore predefinito `2013-12-23T23:15:00Z`. È stato rimosso `created`, perché la sua data esatta non era documentabile, ed è stato impostato `modified` all’intervento effettivo `2026-12-13T08:43:46Z`. Non è stata inventata una data di creazione. Verificati nuovamente integrità ZIP, identità di `word/document.xml`, `word/styles.xml` e di ogni altra parte diversa da `docProps/core.xml`, oltre alla presenza dei 503 blocchi. I metadati non sono richiamati da campi nel corpo del manuale e non modificano l’impaginazione.

Il registro storico `FONTI/pubblicazione-manuale-agenti-AI-2026-12-12.json` è conservato. Il nuovo `FONTI/revisione-metadati-manuale-agenti-AI-2026-12-13.json` riporta hash prima/dopo e stato **preparata sul branch di revisione, non pubblicata**. Il PDF del manuale rimane identico alla pubblicazione del 12 dicembre.

Limite pratico già esistente: il TXT e lo ZIP di esempio hanno collegamenti dedicati nella pagina HTML; nei manuali non compaiono collegamenti dedicati a quei due download. L’avviso completo è comunque riprodotto nel manuale e gli esercizi restano eseguibili. Questo controllo non ha ampliato la modifica del DOCX oltre i metadati autorizzati.

## Video: controlli eseguiti e limiti

Entrambi i file sono stati decodificati integralmente con `ffmpeg -v error -i FILE -f null -`: esito 0 e registri errori vuoti. `ffprobe` conferma durata, formati, risoluzione e tracce sopra riportati. La presentazione contiene audio non silenzioso (media tecnica −15,4 dBFS); non si attribuisce a questo dato una valutazione umana della voce.

Presentazione: campioni a 0,5, 8, 18, 28, 38, 48, 58 e 68 secondi mostrano sottotitoli bianchi su fascia scura; quello a 77,5 secondi mostra la chiusura. I passaggi letti coincidono con la trascrizione HTML della home. I sottotitoli sono impressi nell’immagine: non esiste una traccia selezionabile separata. L’esito axe «Check that captions are available» è dunque un controllo manuale richiesto, non la prova dell’assenza di sottotitoli.

Short: campioni a 0,5, 9,5, 18,5, 27,5 e 35 secondi mostrano le quattro schermate corrispondenti a `assets/spendere-meno-vivere-meglio-2026-12-10-short.txt`, con foto coerente, testo leggibile e nessuna parola tagliata nei campioni. L’assenza di audio è intenzionale e documentata.

Non sono stati creati nuovi video o immagini, usate nuove voci, modificati media pubblici o attivati servizi. Non sono stati verificati parola per parola l’intero parlato e la sincronizzazione completa dei sottotitoli. Nessuna prova su un Samsung fisico, con TalkBack o in una piattaforma social viene dichiarata.

## Impronte finali

| File | SHA-256 |
|---|---|
| PDF menù aggiornato | `536315518e7956d9d101483a8159a4b44d64eaceceebd531bfab0205eb918dfa` |
| PDF menù originario | `8267e4db87548a7ca5fd0c95cbcf4d6c8d39a03acc24d886710b23d9bb09d536` |
| DOCX aggiornato, soli metadati | `b8f93a2ce6ac8223adafa5eb105af53bddf71eef4c69b32747b261559edba9ec` |
| DOCX originario | `d35efe9e198e0ea9533e5ec25933cf5d0ae1e22ad903964341d8391c491868d5` |
| PDF manuale invariato | `7cdac93c9a1ab892b6162c04931369df95ffd11ebe4bb8836344fe9ded987653` |
| Presentazione invariata | `148ff43bf0c1229f3c716492361db7b4cd04bcdf52044943048df965d37fa449` |
| Short invariato | `7a58255456e26f52e738f635453265fe6f665706c3cc818f1e9eed58bc4a93a8` |

## Fonti e prove consultate

Sorgenti locali: i due HTML citati; `index.html`; TXT dello short; `FONTI/registro-diritti-immagini.json`; registro di pubblicazione del manuale del 12/12; `monitoraggio/menu-14-20-dicembre-2026-pubblicazione.md`; `divulgazione/registro-video-presentazione-gruppi-2026-12-04.md`; verifica salute e ricalcolo nutrizionale citati sopra. Il registro immagini documenta l’uso già previsto della foto del menù anche nel PDF. I dati dei video e le impronte sono riscontrati direttamente sui file presenti, senza basarsi soltanto sulle dichiarazioni nei registri.

Evidenze temporanee in `audit/documenti-media-work/`: rendering delle pagine, tavole di confronto, `verifica-parita-finale.json`, `hash-finali.json`, JSON di ffprobe e registri di decodifica vuoti. Non sono file da pubblicare sul sito.

Destinazioni da verificare dopo la pubblicazione: [PDF menù](https://cpcpcp106-coder.github.io/Per-Me/download/Per-Me-Menu-14-20-dicembre-2026.pdf), [manuale AI](https://cpcpcp106-coder.github.io/Per-Me/agenti-ai-incarichi-risultati.html), [presentazione nella home](https://cpcpcp106-coder.github.io/Per-Me/#presentazione-enrico). Il conteggio storico di 31 pagine nel registro del 7/12 resta una prova della pubblicazione precedente: il nuovo PDF ne ha 37.
