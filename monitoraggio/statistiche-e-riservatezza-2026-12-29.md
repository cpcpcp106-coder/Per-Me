# Collaudo servizio letture e riservatezza — 29 dicembre 2026

- Servizio Sites v2, `/evento`: tre richieste di prova con identificativo riservato, durata nulla, 21 secondi e 5 secondi. Tutte HTTP 200 `collaudo-ok`, conferma di scrittura, rilettura e cancellazione atomica del record; nessun incremento dei contatori reali.
- `/stato` HTTP 200, CORS corretto. La home anonima mostra Area riservata. Accesso autenticato del titolare e prime visite reali restano da verificare.
- Ripristinata l'esclusione della pagina Donne che fanno rete: rimosso script analytics, guardia preventiva nel client e catalogo senza la rubrica. Nessun contenuto editoriale modificato.

## Esiti finali verificati

- Commit correttivo `d6608bf9a0e2c15beb7089e7730736c43b0eccbf`: [audit editoriale](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/52478914689), [diritti immagini](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/52478914754), [struttura nazionale](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/52478914684), [audit statico](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/52478914781) tutti conclusi con successo. Anche test browser contatori, HTTP, SEO e servizio riservato superati.
- Guida Diabete fuori casa verificata sul sito pubblico: foto caricata, collegamenti Facebook presenti, collegamento di salto al contenuto presente, nessuna eccedenza orizzontale a 500 px.
- Servizio Sites v3 pubblicato: esclusione della rubrica sensibile anche lato server e dai risultati; test di produzione a 21 secondi ripetuto e concluso HTTP 200 `collaudo-ok`. Catalogo client: 238 percorsi. Nessuna visita umana verificata dal collaudo.
- [Pannello riservato](https://per-me-letture-guide.cpcpcp106.chatgpt.site/): schermata anonima verificata; consultazione autenticata ancora da verificare. Nessun servizio a pagamento attivato.
