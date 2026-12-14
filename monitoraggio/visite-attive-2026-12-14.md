# Visite con attività rilevata — 14 dicembre 2026

Incarico di Enrico: risolvere la confusione fra aperture e lettori reali. Lo storico non permette di classificare retroattivamente le aperture; rimane un dato aggregato non certificato come persone.

## Correzione

Nuova serie separata `attivita-v1`, otto metriche. Il client richiede almeno dieci secondi visibili online nella pagina e un gesto (tocco, tastiera, rotella o clic) proveniente dal browser. `dispatchEvent`, semplice caricamento, tempo offline e tempo in background non bastano. Orologio monotono per la durata e massimo un tentativo ogni trenta minuti nello stesso archivio; la categoria di provenienza sopravvive ai passaggi interni.

Sono esclusi browser con `navigator.webdriver`, User-Agent di automazioni riconoscibili e curatore. Aprire uno dei due pannelli registra automaticamente l'esclusione per quel browser, efficace anche nelle guide già aperte. Altri browser e archivi restano separati. I pannelli espongono il nuovo dato prima delle aperture complessive, mantengono lo storico archiviato, mostrano data/errore/indisponibilità e conservano i dati offline. Non si azzerano le serie e non si sommano le attività alle aperture.

È un indicatore di utilizzo, non autenticazione di persone, visitatori unici o prova di lettura completa. Browser automatizzati che nascondono i propri segnali possono eludere il filtro. Lettori senza gesti o con navigazione rapida possono non produrre attività. Nessun identificativo persistente, nome, email, testo del modulo o dato sanitario aggiuntivo viene raccolto; soltanto categorie aggregate e ID temporaneo dell'evento già previsto dal trasporto.

## Evidenze verificate prima del rilascio client

- 73 test Node/SQLite locali superati, compresi casi negativi di automazione, evento sintetico, background, offline, storage negato, doppioni fra schede, cambio dell'orologio, attribuzione fra pagine, server precedente, dati incoerenti e cache.
- [PR server #93](https://github.com/cpcpcp106-coder/Per-Me/pull/93): due workflow superati prima del merge. Integrata su main nel commit `2c11c03aec5226d23f4aa67bc60e66d059b62127`.
- [Verifica server pubblico](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49234024343/job/151464451789): riuscita. Otto conteggi coerenti e marcatore di nuova versione ricevuti in HTTPS, con sole richieste GET; nessuna statistica di prova incrementata. Le 24 metriche preesistenti restano compatibili.
- [Nuovo collaudo browser](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49233983428/job/151464317850): otto prove superate in Chromium 160. Browser automatico escluso; caricamento e gesto sintetico senza attività; gesto da tastiera conteggiato una sola volta; esclusione dalla guida già aperta; due pannelli a 320 px con testo raddoppiato; errore conservato; script del pannello e app disponibili offline. Solo localhost, tutte le richieste esterne bloccate.
- [Affidabilità dei contatori](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49233983355) superata. [Browser contatori e percorsi Instagram](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49233983276) superato, con scritture intercettate.

Il controllo HTTP storico cercava ancora il vecchio endpoint CountAPI nel JavaScript pubblico: falso errore dopo la migrazione D1. Aggiornato per verificare il servizio corrente, mantenendo i controlli HTTP delle pagine e la lettura delle 24 metriche senza scritture.

## Rilascio client

[PR #94](https://github.com/cpcpcp106-coder/Per-Me/pull/94) integrata su main nel commit `dd7f7fddec5f292c5207ca770e0b209bba0d27e3`. [Pubblicazione Pages riuscita](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49238818020), sul successivo commit automatico di evidenze `660ff0e1470ca5df8645ee06535b6c5ebf8a3ecc`.

Verifica pubblica finale del 14 dicembre: sette file HTTP 200 identici byte per byte alla versione collaudata (analytics, due pannelli, script della nuova attività, due service worker e informativa). I due pannelli nel browser mostrano nuova misurazione aggiornata, zero attività della serie appena avviata, storico 1.023 più 6 eventi successivi (1.029 aperture complessive), esclusione automatica del browser confermata. La sola lettura dei pannelli non ha incrementato questi conteggi. Zero attività da questo avvio non significa zero lettori nei mesi precedenti.

Sul commit integrato sono riusciti [73 test e otto prove browser](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49236732623), [browser contatori e percorsi Instagram](https://github.com/cpcpcp106-coder/Per-Me/actions/runs/49236732587), affidabilità, sincronizzazione app e HTTP pubblico. Quattro audit generali rimangono bloccati per il nuovo menù 21–27 dicembre, già in main: link interno alla variante index.html, collegamento Salta al contenuto, layout condiviso e immagine non registrata. Verificato che menù, immagine, registro immagini e script layout sono identici a main prima di questo rilascio; questi errori non sono presentati come risolti o come introdotti dai contatori.

La cache dell'app e quella del pannello cambiano versione. Il collaudo non è una prova su telefono Samsung fisico e non è una certificazione WCAG.
