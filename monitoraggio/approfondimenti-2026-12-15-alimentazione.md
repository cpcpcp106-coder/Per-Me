# Approfondimenti — alimentazione e panificazione

Data: 15 dicembre 2026, Europe/Rome. Base esaminata: `efb8745ab1fe7fab9f8ae909ba943089679f6bb1`.

## Interventi preparati

| Pagina | Intervento | Stato |
| --- | --- | --- |
| `ricetta-insalata-borlotti-riso-integrale-pomodori.html` | Sostituito il rinvio alle generiche regole di conservazione con un riquadro operativo sul riso avanzato, collegato dal procedimento. Indicate le fonti FSA ed EFSA e la data del controllo. | Implementato; quantità e nutrienti originari conservati. |
| `dieta-guida-03-carboidrati-fibre-indice-carico-glicemico.html` | Spiegata la convenzione CREA in monosaccaridi e la possibile differenza dall’etichetta; aggiunto un esempio che distingue dato CREA e valore inventato per l’esercizio, con rinvio alla guida alle etichette. | Implementato; nessuna conversione universale o indicazione di dosaggio farmacologico. |
| `pane-500g-friggitrice-8-litri.html` | Reso evidente dall’inizio che il programma è orientativo; tolto l’intervallo di peso finale non misurato; precisati adattamento alla crosta e controllo con sonda; aggiunta scheda da copiare o stampare per documentare una prova reale. | Intervento editoriale implementato. La prova fisica di cottura resta da eseguire. |

Le tre pagine conservano foto, testi alternativi, Facebook, navigazione, canonical, `index,follow` e fogli di stile. Nessun campo di raccolta dati o JavaScript è stato aggiunto. Le date distinguono i nuovi approfondimenti dalle verifiche nutrizionali originarie.

## Fonti consultate il 15 dicembre 2026

- [FSA — Home food fact checker, sezione Rice](https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker#rice). Raccomandazioni per la cucina domestica, non presentate come scadenze stabilite dalla legge italiana. La sezione è stata riletta; il documento indica aggiornamento del 21 agosto 2026.
- [EFSA — Pratiche corrette](https://www.efsa.europa.eu/it/safe2eat/proper-food-handling). Consultato il passaggio sulla refrigerazione dei cibi cotti e deperibili. La pagina indica revisione del 31 marzo 2025.
- [CREA — Presentazione dei dati](https://www.alimentinutrizione.it/presentazione-dati). Letti il metodo di espressione dei carboidrati e le avvertenze sulla variabilità.
- [CREA — Pasta di semola integrale, cruda, 000850](https://www.alimentinutrizione.it/tabelle-nutrizionali/000850). Riscontrato il valore usato nell’esempio. Il valore dell’etichetta alternativa è esplicitamente inventato.
- [King Arthur Baking — Crusty Dutch Oven Sourdough Bread](https://www.kingarthurbaking.com/recipes/crusty-dutch-oven-sourdough-bread-recipe) e [Whole Wheat Sourdough Bread](https://www.kingarthurbaking.com/recipes/whole-wheat-sourdough-bread-recipe). Ricontrollati i riferimenti di temperatura al cuore. Sono ricette diverse: non dimostrano la riuscita della formula Per Me nella friggitrice.

## Verifiche eseguite

Controllo strutturale con lxml su tutte e tre le pagine: un solo main e H1; canonical e robots conservati; attributi delle foto e link di navigazione confrontati con la base; Facebook presente; stili locali invariati; un solo body; ID univoci; tutti i collegamenti a frammenti della stessa pagina risolti. Esito: 33 controlli superati.

Verificati i due calcoli dell’esempio didattico e la conservazione degli attributi nutrizionali dell’insalata. `git diff --check` sulle tre pagine: superato.

Il controllo esistente `node scripts/verifica-ricetta-carbo-calorie.cjs` è stato tentato e si è fermato sulla foto della Guida 04, assente o troppo piccola nel mirror locale. Non è stato registrato come superato e non sono stati creati segnaposto o modificati i controlli. Il browser Playwright non dispone qui del proprio eseguibile Chromium. Il collaudo con foto, reflow e lettura offline spetta alla verifica integrata nel checkout completo coordinata dall’agente principale.

## Limite da non dichiarare risolto

Manca una cottura fisica della pagnotta con una specifica friggitrice da 8 litri. Nessun risultato, peso finale, fotografia di prova o temperatura realmente misurata è stato inventato. La scheda è pronta per documentare quella prova; il miglioramento del testo non ne costituisce l’esecuzione.

Questo incarico non ha eseguito commit o pubblicazioni. Integrazione, cache, sitemap e verifica della versione pubblica sono gestite dal coordinatore.
