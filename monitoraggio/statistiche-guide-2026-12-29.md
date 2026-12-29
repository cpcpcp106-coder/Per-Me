# Statistiche per guida — 29 dicembre 2026

- Servizio precedente: contatori cumulativi invariati; backend dei dati per singola guida non aggiornabile mediante sessione Cloudflare.
- Nuovo servizio: https://per-me-letture-guide.cpcpcp106.chatgpt.site/ . Controllo /stato: perme-letture-v1. Accesso anonimo: area riservata, nessun dato.
- Collegamento client: catalogo di 221 pagine, apertura e checkpoint cumulativi visibili online; UUID per apertura, deduplicazione lato server, nessun parametro URL o identificativo persistente trasmesso.
- Test locale del servizio: origine, schema, accessi, duplicati, durate e dati mancanti passati. Test simulato client: 22 secondi visibili, 60 secondi nascosti esclusi, 30 secondi cumulativi dopo ripresa.
- La consultazione protetta del titolare e l'arrivo di dati reali devono essere verificati separatamente. Nessuna visita artificiale è stata inviata in produzione.
- Per le nuove guide aggiornare il catalogo consentito sia nel Worker Sites sia in analytics.js; tenere coerente l'informativa. La stima browser è giornaliera, non persone uniche. Dati non retroattivi.
