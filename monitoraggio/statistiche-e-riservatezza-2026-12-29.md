# Collaudo servizio letture e riservatezza — 29 dicembre 2026

- Servizio Sites v2, `/evento`: tre richieste di prova con identificativo riservato, durata nulla, 21 secondi e 5 secondi. Tutte HTTP 200 `collaudo-ok`, conferma di scrittura, rilettura e cancellazione atomica del record; nessun incremento dei contatori reali.
- `/stato` HTTP 200, CORS corretto. La home anonima mostra Area riservata. Accesso autenticato del titolare e prime visite reali restano da verificare.
- Ripristinata l'esclusione della pagina Donne che fanno rete: rimosso script analytics, guardia preventiva nel client e catalogo senza la rubrica. Nessun contenuto editoriale modificato.
