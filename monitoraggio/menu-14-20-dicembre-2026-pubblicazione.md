# Menù mediterraneo 14–20 dicembre 2026: pubblicazione

Data: 7 dicembre 2026, Europe/Rome.

## Autorizzazione e contenuti

Il curatore ha richiesto «Pubnlica» e ha identificato la bozza privata del 14–20 dicembre 2026. Pubblicato sul sito; questa sessione non ha inviato annunci ai social.

- Pagina: https://cpcpcp106-coder.github.io/Per-Me/menu-mediterraneo-14-20-dicembre-2026.html
- PDF a caratteri grandi (31 pagine): https://cpcpcp106-coder.github.io/Per-Me/download/Per-Me-Menu-14-20-dicembre-2026.pdf
- Una persona adulta, sette giorni, tre pasti e uno spuntino al giorno; 19 schede riutilizzate per 28 pasti/spuntini.
- Foto illustrativa già documentata: assets/dieta-menu-spesa-originale.webp; registrati gli usi nella pagina e nel PDF.
- Collegamenti dalla home e dall'indice ricette, pulsante Facebook, canonical, index/follow e sitemap.

## Verifiche svolte

1. Riscontrati nuovamente il 7 dicembre tutti i valori di energia e carboidrati utilizzati nelle schede CREA. Ricalcolate le 19 ricette, i sette totali giornalieri e le quantità complessive della spesa; nessuna discrepanza. Fonte originale indicata nelle schede e nel registro verifiche/menu-20261214-calcoli.json.
2. Controllati ID univoci, un solo H1, ancore e presenza dei sette percorsi interni alla pagina (incluse immagine e PDF).
3. PDF estratto e renderizzato: titoli e giorni presenti; impaginazione ispezionata; assenti le etichette di bozza. File pubblico scaricato e confrontato byte per byte con quello verificato.
4. Sul sito pubblico HTTP 200 per pagina, PDF, immagine, home, indice ricette e sitemap. Presenza dei nuovi collegamenti verificata nei tre indici.
5. In browser pubblico: foto caricata a 1080 pixel; provato il percorso «La settimana» → «Pasta integrale con borlotti e broccoli»; aperto il PDF dal pulsante e verificata visivamente la prima pagina nel lettore con 31 pagine.
6. Generatore ricette e layout condiviso allineati; controlli locali superati. Non modificati service worker o strumenti dell'app.

## Evidenze nel repository

- Pubblicazione: https://github.com/cpcpcp106-coder/Per-Me/commit/24b2ffb1bf4fb85f4862792ad020ab1c00be37c9
- Integrazione layout e generatore: https://github.com/cpcpcp106-coder/Per-Me/commit/9b930fc83a5553e2ae2af6237b35fb2eb9797211
- Audit editoriale: https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788623768 — success.
- Audit statico: https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788623770 — success.
- Coerenza layout: https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788624361 — success.
- Coerenza ricette e generatore: https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788623815 — success.

## Limiti e segnalazioni distinte

Il menù è materiale editoriale generale, non una dieta clinica personalizzata. Non sono state eseguite una revisione clinica indipendente o prove in cucina. Quantità e stime non stabiliscono fabbisogni individuali.

Il collaudo locale con Chromium non è stato completato perché l'ambiente impediva l'avvio del processo; verifiche interattive eseguite nel browser pubblico. Nessuna attestazione di prova su Samsung fisico, lettore schermo o conformità WCAG completa.

L'audit generale delle immagini segnala divulgazione/scheda-qr-per-me.svg, già presente nel repository prima di questi interventi e non usato nel menù: https://github.com/cpcpcp106-coder/Per-Me/actions/runs/47788623772. La foto di questo menù ha provenienza documentata e usi registrati. L'esito globale di tale audit non è dichiarato superato.

Indicizzabilità tecnica predisposta; nessuna conferma di indicizzazione Google attribuita a questa pubblicazione.
