# Occhio alle truffe — 26 guide complete

Stato al 12 dicembre 2026: bozza completa, non pubblicata su GitHub Pages.

La rubrica contiene 26 guide nazionali con esempi inventati, verifiche preventive, azioni distinte dopo pagamento o condivisione di dati, fonti primarie e date. Quattro agenti autori hanno curato i diversi ambiti; un quinto agente ha svolto una revisione editoriale e fattuale indipendente dalla stesura. Non è una revisione giuridica professionale.

Il corpus conta 11.825 parole di testo sostanziale, da 420 a 489 per guida, includendo lead, esempio, sezioni e nota sul riscontro. Le fonti distinguono casi denunciati, campagne osservate e avvisi preventivi. Le fonti storiche mantengono le proprie date; non sono presentate come campagne in corso oggi. Il teleselling ingannevole documentato da AGCM è una nota distinta dalle 26 guide.

## Integrazione

- Indice della rubrica, scheda in homepage e collegamento dalla guida esistente sulla sicurezza digitale.
- Canonical, meta robots index/follow e sitemap aggiornati per tutte le 27 nuove pagine.
- Catalogo PWA aggiornato alla nuova rubrica, versione dello script coerente con la cache e metadati degli articoli aggiornati.
- Testi a 22 pixel, pulsanti verdi con testo bianco e altezza minima 56 pixel.
- 26 fotografie illustrative distinte, riutilizzate dall’archivio già documentato del progetto; aggiornati gli usi nel registro immagini. Nessuna fotografia rappresenta i fatti di cronaca citati.

## Controlli eseguiti

- JSON e struttura del corpus: 26 slug univoci, descrizioni di 146–158 caratteri, esempi dichiarati inventati, fonti e collegamenti tra le guide.
- Verifica statica delle nuove guide: un solo H1, ID univoci, file locali di collegamenti, CSS, script e immagini presenti; nessun errore.
- Audit indicizzazione del repository: 225 pagine pubbliche, 225 URL in sitemap, tutte raggiungibili dalla homepage, nessuna direttiva bloccante o canonical incoerente. Resta una segnalazione informativa preesistente sul singolo collegamento in ingresso a instagram.html.
- Audit del perimetro nazionale: superato.
- Test offline-flow e sync-summary: 13 superati.
- Revisione fattuale/editoriale indipendente: completata; recepite le precisazioni su liste IVASS, falsi servizi di cancellazione dei documenti rubati e registri dei finanziatori.

## Limiti del collaudo

Non eseguito il collaudo visuale a 390/1280 pixel né il salvataggio completo delle 26 nuove guide in un browser reale. Il motore Chromium non è installato nell’ambiente e il download ufficiale è stato negato dalla rete con HTTP 403. Il browser remoto non può raggiungere il server locale. I test unitari dell’app sono passati, ma non sostituiscono questo collaudo.

Nessuna prova su Samsung fisico o TalkBack. Nessuna richiesta ai contatori reali e nessuna modifica dei loro valori. I controlli HTTP del sito pubblico e del deployment sono da eseguire dopo l’eventuale pubblicazione; la bozza non dimostra l’indicizzazione da parte di Google.

Alcune pagine di Questure, Consob o servizi di assistenza limitano l’accesso automatico: dove indicato nel registro delle fonti è stato consultato il testo ufficiale indicizzato. Una pagina bloccata non è stata presentata come lettura diretta integrale.
