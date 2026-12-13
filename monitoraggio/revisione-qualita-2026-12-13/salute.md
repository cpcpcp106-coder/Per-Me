# Revisione salute, diabete e alimentazione — 13 dicembre 2026

## Esito

Sono state inventariate e sottoposte a screening strutturale 66 pagine. Il controllo clinico è stato prioritizzato sulle affermazioni con soglie, trattamenti, controindicazioni, urgenze e istruzioni alimentari: non costituisce una validazione professionale indipendente né attesta la verifica manuale di ogni affermazione di tutte le pagine. Le sezioni mediche già presenti riportano cautele articolate; non è emerso un errore clinico grave accertato nei passaggi riesaminati.

Sono state rese operative le istruzioni per la conservazione in sei pagine. I dati nutrizionali, i menù e le terapie non sono stati modificati. La versione controllata è il branch di revisione; nessuna pubblicazione è stata eseguita da questo agente.

## Copertura verificabile

| Gruppo | Pagine |
|---|---:|
| Diabete | 31 |
| Dieta e raccolte | 16 |
| Menù datati | 3 |
| Ricette singole | 7 |
| Salute | 9 |

Su tutte le 66 pagine: un titolo H1 e un collegamento alla Pagina Facebook. L’inventario con domini delle fonti è in `salute-inventario.json`. I testi sono stati estratti localmente per individuare soglie, dosi, controindicazioni e passaggi operativi. I controlli generali di foto, licenze, layout e link vengono integrati dagli altri revisori.

Riesame più approfondito di ipoglicemia (Diabete02/27), farmaci (03/28), alimentazione e stime (Dieta01–08, ricette e menù), scompenso (06), sintomi digestivi (14), sicurezza farmaci/gravidanza e allattamento (29). Screening mirato dei passaggi numerici e delle controindicazioni nelle altre guide Diabete. Le guide Salute07/08 includono materia amministrativa e normativa per il controllo giuridico della revisione generale.

## Correzioni apportate

| File | Problema precedente | Correzione |
|---|---|---|
| `dieta-guida-08-ricette-mediterranee-economiche-valori.html` | «Tempi e temperature appropriati» senza istruzioni applicabili. | Indicazioni concrete per piccoli contenitori, freddo e tempi; riso distinto dagli altri avanzi, con fonti EFSA/FSA e controllo mirato 13/12. |
| `ricetta-insalata-borlotti-riso-integrale-pomodori.html` | Seconda porzione e riso già cotto senza limite operativo di conservazione. | Raffreddamento rapido, temperatura del frigorifero, consumo entro un giorno e unico riscaldamento; rinvio alla spiegazione con fonti. |
| `ricetta-zuppa-lenticchie-patate-carote.html` | Conservazione vaga, con riferimento superfluo al riso assente dalla ricetta. | Piccoli contenitori, frigorifero entro due ore, sotto 5 °C e riscaldamento della sola porzione. |
| `menu-mediterraneo-30-novembre-6-dicembre-2026.html` | Stesso riferimento temporale generico per riso e altri avanzi. | Distinzione e rinvio al punto di approfondimento; conservate le date della verifica nutrizionale originaria. |
| `menu-mediterraneo-7-13-dicembre-2026.html` | Come sopra. | Come sopra. |
| `menu-mediterraneo-14-20-dicembre-2026.html` | Invito a preparare riso al momento, senza istruzione per eventuali avanzi. | Istruzione applicabile e rinvio alle fonti. |

I limiti di conservazione sono indicazioni prudenziali delle fonti citate, non una scadenza commerciale garantita per ogni preparazione. Quando la conservazione è incerta il piatto va scartato. Non è stato cambiato alcun peso o valore calorico.

## Verifiche nutrizionali e tecniche eseguite

- `node scripts/audit-salute-01.cjs`: PASS.
- `node scripts/audit-salute-02-rubriche.cjs`: PASS.
- `node scripts/verifica-ricetta-carbo-calorie.cjs`: PASS; verifica delle 8 guide, casi numerici e coerenza delle 28 ricette generate in 7 pagine.
- `node --test app/tests/menu-mediterraneo.test.cjs`: 6 test superati.
- Ricalcolo indipendente dei tre menù: 19 schede ricetta per pagina, 57 complessive, più 7 totali giornalieri per pagina, 21 complessivi, senza discrepanze. Il controllo legge pesi, schede di composizione e valori direttamente dall’HTML pubblicabile; non richiama il generatore del sito. Decimali esatti e arrotondamento half-up evitano falsi errori nei valori terminanti in 0,5. Evidenza `menu-recalculation.json`; script temporaneo `verify_published_menus.py`.

Questo dimostra la coerenza aritmetica con i valori esposti nelle pagine, non l’adeguatezza dietetica individuale né la misurazione di laboratorio dei piatti. Due schede CREA sono state riaperte anche nella fonte corrente: riso cotto 000115 e lenticchie cotte 004505. Non si dichiara di aver riscontrato oggi ogni scheda CREA dell’archivio.

## Fonti primarie e riscontri mirati del 13/12/2026

| Fonte aperta | Che cosa è stato riscontrato |
|---|---|
| [EFSA — Pratiche corrette](https://www.efsa.europa.eu/it/safe2eat/proper-food-handling) | Raffreddamento/refrigerazione tempestiva, separazione crudo/cotto, indicazioni generali per gli avanzi. |
| [FSA — Home food fact checker, riso](https://www.gov.uk/government/publications/home-food-fact-checker/home-food-fact-checker#rice) | Raccomandazioni specifiche per riso cotto; pagina aggiornata 21/08/2026. |
| [FoodSafety.gov — Temperature interne](https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures) | Temperature di pollo, pesce e piatti di uova coerenti con le ricette esaminate. |
| [CREA — Riso cotto 000115](https://www.alimentinutrizione.it/tabelle-nutrizionali/000115) | Stato bollito e scolato, 113 kcal e 25,5 g di carboidrati disponibili per 100 g; corrisponde al riferimento della ricetta borlotti+riso. |
| [CREA — Lenticchie cotte 004505](https://www.alimentinutrizione.it/tabelle-nutrizionali/004505) | Stato cotto e scolato, 109 kcal e 16,3 g di carboidrati per 100 g; corrisponde al riferimento della zuppa. |
| [EMA — SGLT2 e chetoacidosi](https://www.ema.europa.eu/en/news/ema-confirms-recommendations-minimise-ketoacidosis-risk-sglt2-inhibitors-diabetes) | Coerenti le avvertenze Diabete27/28 sul sospetto di chetoacidosi anche con glicemia non molto alta e sull’interruzione dello specifico medicinale in tale situazione urgente. |
| [EMA — Semaglutide e NAION](https://www.ema.europa.eu/en/news/prac-concludes-eye-condition-naion-very-rare-side-effect-semaglutide-medicines-ozempic-rybelsus-wegovy) | Effetto molto raro, valutazione urgente se vista peggiora, interruzione se diagnosi confermata; distinzione già corretta in Diabete28. |
| [ESC — Cambiamenti scompenso 2026](https://www.escardio.org/news/press/press-releases/major-changes-made-to-the-esc-guidelines-on-heart-failure/) | Confermata la nuova classificazione 2026 riportata in Diabete06; non sostituirla con le precedenti categorie per abitudine. |
| [EMA — Mounjaro, scheda tecnica italiana](https://www.ema.europa.eu/it/documents/product-information/mounjaro-epar-product-information_it.pdf) | La revisione europea consente di considerare tirzepatide in allattamento con valutazione clinica: formulazione prudente di Diabete29 coerente; non confondere con altre molecole. |

ADA Standards 2026 sezioni 5, 6, 10 e 15: recuperati passaggi pertinenti sul sito dell’editore per regola 15–15, eccezioni AID/acarbosio, personalizzazione, SGLT2 e dieta mediterranea. L’apertura diretta di alcuni DOI/HTML ha restituito errore; PMC ha mostrato una verifica browser. Il riscontro non viene descritto come lettura integrale odierna di tutti i documenti ADA. Le pagine conservano i riferimenti e le date originarie.

## Rilievi residui

I blocchi delle 19 ricette dei menù 30/11–6/12 e 7–13/12 sono identici (19.709 byte, SHA-256 `ddef84b5fa546031aab306c227bf8589ab0f89e6b49f04747a484f300d20825f`). Non è un errore nutrizionale, ma riduce la varietà del servizio settimanale. Non è stata riscritta una settimana storica già pubblicata; il menù 14–20/12 ha un assortimento diverso. Per le prossime uscite è opportuno confrontare le ricette con le due settimane precedenti prima di presentare il menù come nuovo.

Restano fuori dall’attestazione: validazione professionale indipendente di ciascuna affermazione clinica, prove in cucina, adeguatezza di ogni ricetta per patologie individuali, verifica amministrativa completa dei requisiti nelle parti previdenziali/sanitarie, dispositivi fisici e TalkBack reale. Nessuna qualifica medica o dietistica viene attribuita all’agente.

## Inventario dei file coperti

| Pagina | Ambito |
|---|---|
| `diabete-guida-01-cause-sintomi-diagnosi.html` | Diabete |
| `diabete-guida-02-glicemia-hba1c-sensori-ipoglicemia.html` | Diabete |
| `diabete-guida-03-farmaci-insulina-sicurezza.html` | Diabete |
| `diabete-guida-04-alimentazione-terapia-carboidrati.html` | Diabete |
| `diabete-guida-05-coronarie-rischio-prevenzione.html` | Diabete |
| `diabete-guida-06-scompenso-miocardio-aritmie.html` | Diabete |
| `diabete-guida-07-ictus-tia-prevenzione.html` | Diabete |
| `diabete-guida-08-arteriopatia-periferica-gambe.html` | Diabete |
| `diabete-guida-09-retinopatia-edema-maculare-vista.html` | Diabete |
| `diabete-guida-10-cataratta-glaucoma-occhio-secco.html` | Diabete |
| `diabete-guida-11-reni-albuminuria-funzione-renale.html` | Diabete |
| `diabete-guida-12-neuropatie-periferiche-piede-sensibilita.html` | Diabete |
| `diabete-guida-13-neuropatia-autonomica-cardiovascolare.html` | Diabete |
| `diabete-guida-14-neuropatia-digestiva-gastroparesi-intestino.html` | Diabete |
| `diabete-guida-15-vescica-incontinenza-sessualita.html` | Diabete |
| `diabete-guida-16-piede-diabetico-ulcere-infezioni-charcot.html` | Diabete |
| `diabete-guida-17-bocca-denti-gengive-parodontite.html` | Diabete |
| `diabete-guida-18-cute-dermopatia-necrobiosi-infezioni.html` | Diabete |
| `diabete-guida-19-infezioni-vaccini-giorni-malattia.html` | Diabete |
| `diabete-guida-20-fegato-masld-mash-fibrosi-cirrosi.html` | Diabete |
| `diabete-guida-21-pancreas-pancreatite-insufficienza-esocrina.html` | Diabete |
| `diabete-guida-22-mani-spalle-dito-scatto-dupuytren-tunnel-carpale.html` | Diabete |
| `diabete-guida-23-ossa-osteoporosi-sarcopenia-fratture-fragilita.html` | Diabete |
| `diabete-guida-24-udito-apnee-sonno-alterazioni-sensoriali.html` | Diabete |
| `diabete-guida-25-salute-mentale-depressione-distress-demenza.html` | Diabete |
| `diabete-guida-26-tumori-rischio-screening-prevenzione.html` | Diabete |
| `diabete-guida-27-urgenze-metaboliche-ipoglicemia-chetoacidosi-stato-iperosmolare.html` | Diabete |
| `diabete-guida-28-effetti-indesiderati-sicurezza-farmaci.html` | Diabete |
| `diabete-guida-29-gravidanza-fertilita-ormoni.html` | Diabete |
| `diabete-guida-30-anziani-fragilita-pensioni-basse-cure-tutele.html` | Diabete |
| `diabete-tipo-2.html` | Diabete |
| `dieta-guida-01-modello-mediterraneo-diabete-evidenze.html` | Dieta/raccolta |
| `dieta-guida-02-prevenzione-cardiovascolare-studi.html` | Dieta/raccolta |
| `dieta-guida-03-carboidrati-fibre-indice-carico-glicemico.html` | Dieta/raccolta |
| `dieta-guida-04-porzioni-pesi-crudo-cotto-tabelle-crea.html` | Dieta/raccolta |
| `dieta-guida-05-grassi-olio-evo-origine-etichette-costi.html` | Dieta/raccolta |
| `dieta-guida-06-diabete-cuore-piano-alimentare-sicuro.html` | Dieta/raccolta |
| `dieta-guida-07-etichette-sale-zuccheri-allergeni.html` | Dieta/raccolta |
| `dieta-guida-08-ricette-mediterranee-economiche-valori.html` | Dieta/raccolta |
| `dieta-mediterranea-ricette.html` | Dieta/raccolta |
| `dieta-mediterranea-scientifica.html` | Dieta/raccolta |
| `dieta-ricette-colazioni.html` | Dieta/raccolta |
| `dieta-ricette-minestre-legumi.html` | Dieta/raccolta |
| `dieta-ricette-pesce.html` | Dieta/raccolta |
| `dieta-ricette-piatti-legumi.html` | Dieta/raccolta |
| `dieta-ricette-ricotta.html` | Dieta/raccolta |
| `dieta-ricette-uova-carne-bianca.html` | Dieta/raccolta |
| `menu-mediterraneo-14-20-dicembre-2026.html` | Menù datato |
| `menu-mediterraneo-30-novembre-6-dicembre-2026.html` | Menù datato |
| `menu-mediterraneo-7-13-dicembre-2026.html` | Menù datato |
| `ricetta-frittata-zucca-spinaci-pane-integrale.html` | Ricetta |
| `ricetta-insalata-borlotti-riso-integrale-pomodori.html` | Ricetta |
| `ricetta-merluzzo-patate-finocchio-limone.html` | Ricetta |
| `ricetta-pasta-integrale-ceci-cavolfiore.html` | Ricetta |
| `ricetta-riso-integrale-pollo-radicchio-noci.html` | Ricetta |
| `ricetta-zuppa-lenticchie-patate-carote.html` | Ricetta |
| `ricetta-zuppa-orzo-lenticchie-porro-carota.html` | Ricetta |
| `salute-autonomia.html` | Salute |
| `salute-guida-01-preparare-visita.html` | Salute |
| `salute-guida-02-cardiopatia-ischemica-infarto-stent-bypass.html` | Salute |
| `salute-guida-03-dopo-infarto-stent-bypass-riabilitazione.html` | Salute |
| `salute-guida-04-esami-cardiologici-ecg-eco-holter.html` | Salute |
| `salute-guida-05-fascicolo-sanitario-elettronico-privacy-referti.html` | Salute |
| `salute-guida-06-dimissione-ospedale-ritorno-casa.html` | Salute |
| `salute-guida-07-cup-prenotazioni-liste-attesa.html` | Salute |
| `salute-guida-08-patente-malattie-croniche-certificati.html` | Salute |
