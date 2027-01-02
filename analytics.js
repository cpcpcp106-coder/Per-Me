/* Per Me - visite/installazioni dal 18 ottobre; origini aggregate dal 23 ottobre 2026.
   Instagram e dettaglio canale WhatsApp dal 20 novembre 2026; Pinterest dal 22 novembre.
   Cloudflare D1; lo storico resta archiviato. Attività separata dal 14 dicembre 2026.
   Senza librerie e senza modifiche al service worker.
   Escludi questo browser aprendo /Per-Me/?perme_escludimi=1 */
(() => {
  'use strict';

  const ROOT = '/Per-Me/';
  if (location.hostname !== 'cpcpcp106-coder.github.io' ||
      !location.pathname.startsWith(ROOT)) return;
  // Rubrica sensibile e opinioni politiche personali: nessun contatore, anche se una vecchia copia HTML carica lo script.
  if (['donne-che-fanno-rete.html','donne-che-fanno-rete-lorena-fornasir.html','cuba-enrico.html','cuba-nostro-di-chi.html'].some(path => location.pathname === ROOT + path)) return;
  // Evita doppie inizializzazioni (anche beacon e listener) se lo script viene incluso due volte.
  if (window.PerMeAnalytics) return;

// Inserito dal generatore nei client; endpoint fissato a compilazione.
const D1_URL = 'https://perme-contatori-produzione.cpcpcp106.workers.dev';
let d1BlockedUntil = 0;
function d1Id(){
  if(!globalThis.crypto?.randomUUID)throw Error('Generatore eventi non disponibile');
  return Date.now()+':'+crypto.randomUUID();
}
async function d1Fetch(path,options){
  if(Date.now()<d1BlockedUntil)throw Error('Servizio temporaneamente limitato');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
  try{
    const res=await fetch(D1_URL+path,{...options,signal:controller.signal,credentials:'omit',
      cache:'no-store',referrerPolicy:'no-referrer',mode:'cors'});
    if(res.status===429){
      const seconds=Number(res.headers.get('Retry-After'));
      d1BlockedUntil=Date.now()+((Number.isFinite(seconds)&&seconds>0)?seconds*1000:60000);
    }
    return res;
  }finally{clearTimeout(timer);}
}
async function d1Send(event){
  const payload=JSON.stringify(event);
  for(let i=0;i<2;i++){
    let res;
    try{
      res=await d1Fetch('/v1/events',{method:'POST',headers:{'Content-Type':'application/json'},body:payload,keepalive:true});
    }catch(error){if(i===0&&Date.now()>=d1BlockedUntil)continue;throw error;}
    if(res.status===503&&i===0)continue;
    if(!res.ok)throw Error('HTTP '+res.status);
    const data=await res.json();
    if(data?.accepted!==true||data.id!==event.id||data.series!=='nuova-v1')throw Error('Ricevuta inattesa');
    return data;
  }
  throw Error('Registrazione non confermata');
}
async function d1Counts(metrics){
  if(!Array.isArray(metrics)||metrics.length>50||new Set(metrics).size!==metrics.length)throw Error('Metriche non valide');
  const query=metrics.map(k=>'metric='+encodeURIComponent(k)).join('&');
  const res=await d1Fetch('/v1/counts'+(query?'?'+query:''),{method:'GET'});
  if(!res.ok)throw Error('HTTP '+res.status);
  const data=await res.json(),counts=data?.counts;
  if(data?.series!=='nuova-v1'||!counts||typeof counts!=='object'||Array.isArray(counts)||
     Object.keys(counts).length!==metrics.length||
     metrics.some(k=>!Object.hasOwn(counts,k)||!Number.isSafeInteger(counts[k])||counts[k]<0))
    throw Error('Risposta contatori non valida');
  return counts;
}

  const VISITS_KEY = 'perme-visite-dal-20261018-43bcc26da793';
  const INSTALLS_KEY = 'perme-installazioni-dal-20261018-43bcc26da793';
  // Solo conteggi aggregati. Nessun indirizzo del visitatore o URL di provenienza viene trasmesso.
  // Serie distinte dal 23 ottobre 2026: non ricostruiscono retroattivamente le visite.
  const SOURCE_KEYS = Object.freeze({
    facebook: 'perme-origine-facebook-dal-20261023-43bcc26da793',
    instagram: 'perme-origine-instagram-dal-20261120-43bcc26da793',
    pinterest: 'perme-origine-pinterest-dal-20261122-43bcc26da793',
    whatsapp: 'perme-origine-whatsapp-dal-20261115-43bcc26da793',
    google: 'perme-origine-google-dal-20261023-43bcc26da793',
    altri: 'perme-origine-altri-dal-20261023-43bcc26da793',
    sconosciuta: 'perme-origine-sconosciuta-dal-20261023-43bcc26da793'
  });
  const WHATSAPP_CHANNEL_KEY = 'perme-canale-whatsapp-dal-20261120-43bcc26da793';
  // Sottoinsiemi del totale Instagram, dalla pubblicazione dell'11 dicembre 2026.
  // I tag riconoscono i link preparati per profilo e Storie, anche se inoltrati.
  const INSTAGRAM_PROFILE_KEY = 'perme-instagram-profilo-dal-20261211-43bcc26da793';
  const INSTAGRAM_STORY_KEY = 'perme-instagram-storia-dal-20261211-43bcc26da793';
  const INSTAGRAM_CHANNEL_KEY = 'perme-instagram-canale-dal-20261212-43bcc26da793';
  // Azioni aggregate distinte dalle visite. Solo questi nomi fissi sono ammessi:
  // nessun testo, importo, ingrediente, URL o parametro del modulo è trasmesso.
  const INTERACTION_KEYS = Object.freeze({
    'instagram-spesa': 'perme-azione-instagram-spesa-dal-20261212-43bcc26da793',
    'instagram-risparmio': 'perme-azione-instagram-risparmio-dal-20261212-43bcc26da793',
    'instagram-agenti-ai': 'perme-azione-instagram-agenti-ai-dal-20261212-43bcc26da793',
    'instagram-agenda': 'perme-azione-instagram-agenda-dal-20261212-43bcc26da793',
    'instagram-lettere': 'perme-azione-instagram-lettere-dal-20261212-43bcc26da793',
    'instagram-menu': 'perme-azione-instagram-menu-dal-20261212-43bcc26da793',
    'instagram-offline': 'perme-azione-instagram-offline-dal-20261212-43bcc26da793',
    'instagram-aiutami': 'perme-azione-instagram-aiutami-dal-20261212-43bcc26da793',
    'spesa-calcolo-valido': 'perme-azione-spesa-calcolo-valido-dal-20261212-43bcc26da793',
    'spesa-calcolo-esempio': 'perme-azione-spesa-calcolo-esempio-dal-20261212-43bcc26da793'
  });

  function sourceForVisit() {
    const qs = new URL(location.href).searchParams;
    const campaign = (qs.get('utm_source') || '').trim().toLowerCase();
    // Le app social a volte non forniscono un referrer: usa anche i tag del link.
    if (campaign === 'whatsapp') return 'whatsapp';
    if (campaign === 'instagram' || campaign === 'ig') return 'instagram';
    if (campaign === 'pinterest') return 'pinterest';
    if (campaign === 'facebook' || campaign === 'fb') return 'facebook';
    if (campaign === 'google') return 'google';
    if (campaign) return 'altri';
    if (qs.has('fbclid')) return 'facebook';
    if (qs.has('gclid')) return 'google';

    try {
      if (!document.referrer) return 'sconosciuta';
      const from = new URL(document.referrer);
      if (from.origin === location.origin) return 'sconosciuta';
      const host = from.hostname.toLowerCase();
      if (host === 'instagram.com' || host.endsWith('.instagram.com')) return 'instagram';
      if (host === 'pinterest.com' || host.endsWith('.pinterest.com') ||
          host === 'pinterest.it' || host.endsWith('.pinterest.it') || host === 'pin.it')
        return 'pinterest';
      if (host === 'whatsapp.com' || host.endsWith('.whatsapp.com') || host === 'wa.me')
        return 'whatsapp';
      if (host === 'facebook.com' || host.endsWith('.facebook.com') ||
          host === 'fb.com' || host.endsWith('.fb.com')) return 'facebook';
      // Google Search in Italia e altri domini di ricerca Google più comuni.
      if (/(^|\.)google\.(com|it|de|fr|es|ch|at|co\.uk|com\.au|ca|nl|be|pt|pl)$/.test(host))
        return 'google';
      return 'altri';
    } catch (_) {
      return 'sconosciuta';
    }
  }
  const OWNER_KEY = 'per-me-non-contare-questo-browser';
  const OWNER_COOKIE = 'perme_no_count';
  const VISIT_TIME_KEY = 'per-me-ultima-visita-30min-v1';
  const VISIT_INTERVAL_MS = 30 * 60 * 1000;
  const AUTOMATION = /HeadlessChrome|PhantomJS|Googlebot|Google-InspectionTool|bingbot|Baiduspider|YandexBot|DuckDuckBot|facebookexternalhit|Facebot|Twitterbot|Pinterestbot|GPTBot|OAI-SearchBot|ChatGPT-User|ClaudeBot|Bytespider|PetalBot|Lighthouse|PageSpeed|Pingdom|UptimeRobot/i;
  const isAutomation = navigator.webdriver === true || AUTOMATION.test(navigator.userAgent || '');

  // Esclusione volontaria del proprietario, valida per questo browser.
  const url = new URL(location.href);
  const excludeNow = url.searchParams.get('perme_escludimi') === '1';

  if (excludeNow) {
    try { localStorage.setItem(OWNER_KEY, '1'); } catch (_) {}
    try {
      document.cookie = OWNER_COOKIE +
        '=1; Max-Age=31536000; Path=/Per-Me/; SameSite=Lax; Secure';
    } catch (_) {}
    url.searchParams.delete('perme_escludimi');
    try {
      history.replaceState(history.state, '', url.pathname + url.search + url.hash);
    } catch (_) {}
  }

  let isOwner = excludeNow;
  try { isOwner ||= localStorage.getItem(OWNER_KEY) === '1'; } catch (_) {}
  try {
    isOwner ||= document.cookie.split(';')
      .some(item => item.trim() === OWNER_COOKIE + '=1');
  } catch (_) {}

  // Ricontrolla l'esclusione anche nelle schede già aperte prima del pannello.
  function excluded() {
    if (isOwner || isAutomation) return true;
    try { if (localStorage.getItem(OWNER_KEY) === '1') return true; } catch (_) {}
    try { return document.cookie.split(';').some(item => item.trim() === OWNER_COOKIE + '=1'); }
    catch (_) { return false; }
  }

  if (excludeNow) {
    const message = document.createElement('p');
    message.setAttribute('role', 'status');
    message.style.cssText =
      'margin:16px 0;padding:16px;border:2px solid #254236;' +
      'font-size:19px;line-height:1.5;font-weight:bold';
    message.textContent =
      'Esclusione richiesta: questa apertura non viene conteggiata. ' +
      'Le visite successive sono escluse finché il browser conserva ' +
      'il dato di esclusione.';
    document.querySelector('main')?.prepend(message);
  }
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches ||
                     navigator.standalone === true;
  // true significa soltanto che è iniziato un tentativo di registrazione,
  // non che il servizio abbia confermato il conteggio. API disponibile anche
  // nei browser esclusi, dove restituisce false senza inviare richieste.
  window.PerMeAnalytics = Object.freeze({ trackInteraction });
  if (excluded()) return;

  // Letture delle singole guide: servizio separato, dati consultabili solo dal titolare.
  // Una nuova navigazione è un'apertura; i ritorni dalla cache riprendono il timer.
  // Solo categorie chiuse. Nessun URL, parametro libero o ID pubblicitario inviato.
  function guideOrigin(){
    const key='perme-fb-scheda-v1', now=Date.now();
    const qs=new URL(location.href).searchParams;
    const tag=(qs.get('utm_source')||'').trim().toLowerCase();
    const medium=(qs.get('utm_medium')||'').trim().toLowerCase();
    let host='', internal=false;
    try{
      const from=new URL(document.referrer);
      internal=from.origin===location.origin && from.pathname.startsWith(ROOT);
      host=from.hostname;
    }catch{}
    let category='nd';
    if(tag==='facebook'||tag==='fb'){
      category=['page','group','reel','bio'].includes(medium)?'fb_'+medium:'fb';
    }else if(!tag&&/(^|\.)(facebook\.com|fb\.com)$/.test(host)){
      category='fb';
    }else if(!tag&&qs.has('fbclid')&&!/(^|\.)instagram\.com$/.test(host)){
      category='meta';
    }else if(internal&&!tag&&!qs.has('gclid')){
      try{
        const at=Number(sessionStorage.getItem(key));
        if(at>0&&now>=at&&now-at<1800000) return 'fb_internal';
      }catch{}
    }
    try{
      if(category.startsWith('fb'))sessionStorage.setItem(key,String(now));
      else sessionStorage.removeItem(key);
    }catch{}
    return category;
  }
  let guideSource='nd';
  try{if(!standalone)guideSource=guideOrigin();}catch{}
  function observeGuide(){
    const endpoint='https://per-me-letture-guide.cpcpcp106.chatgpt.site/evento';
    const page=location.pathname.slice(ROOT.length);
    const guidePages=new Set(["7-proporzioni-in-cucina.html","modelli-e-strumenti.html","dove-chiedere-aiuto.html","scadenze-del-mese.html","tutorial-smartphone.html","metodo.html","chi-siamo.html","soldi-lavoro.html","pensione-invalidita.html","pensionati-estero.html","pensionati-estero-budget.html","pensionati-estero-trasferimento.html","pensionati-estero-mete.html","come-leggere-busta-paga.html","inps-prestazione-sospesa-respinta-cosa-fare.html","assegno-ordinario-invalidita-requisiti-conferma.html","aoi-invalidita-civile-differenze.html","verbale-invalidita-civile-legge-104-come-leggerlo.html","cedolino-pensione-obism-arretrati-verificare-importi.html","contributi-inps-estratto-conto-pensione-vicina.html","redditi-red-comunicazioni-obbligatorie-inps.html","riesame-ricorso-inps-termini.html","debiti-cartelle.html","debiti-guida-01-leggere-cartella.html","debiti-guida-02-controllare-debiti.html","debiti-guida-03-cartella-errata.html","debiti-guida-04-rateizzazione.html","debiti-guida-05-rottamazione.html","debiti-guida-06-fermo-pignoramento.html","debiti-guida-07-banche-bollette.html","debiti-guida-08-sovraindebitamento.html","debiti-guida-09-a-chi-rivolgersi.html","agevolazioni-guida-01-isee-corrente.html","agevolazioni-guida-02-bonus-sociali.html","agevolazioni-guida-03-trasporti-fvg.html","agevolazioni-guida-04-esenzioni-ticket-fvg.html","agevolazioni-diritti.html","ccnl-inquadramento-livello-superminimo.html","controllare-cedolino-cassa-integrazione-solidarieta.html","dal-lordo-al-netto.html","dieta-mediterranea-ricette.html","monitoraggio.html","ore-ferie-permessi-malattia-straordinari.html","salute-autonomia.html","salute-guida-05-fascicolo-sanitario-elettronico-privacy-referti.html","salute-guida-01-preparare-visita.html","stipendio-diminuito-cosa-controllare.html","tutor-ai.html","tutor-ai-android-primi-passi.html","tutor-ai-conversazione-correzioni.html","tutor-ai-verifica-fonti-date.html","tutor-ai-riassumere-confrontare.html","tutor-ai-privacy-truffe.html","tutor-ai-quando-chiedere-aiuto.html","agevolazioni-guida-03-trasporti-italia.html","agevolazioni-guida-04-esenzioni-ticket-italia.html","agevolazioni-guida-05-comune-servizi-sociali-italia.html","agevolazioni-guida-06-affitto-sfratto-aiuti-italia.html","agevolazioni-guida-07-patrocinio-spese-stato.html","agevolazioni-guida-08-assegno-unico-aiuti-famiglie-2026.html","agevolazioni-guida-09-locazioni-abitative.html","salute-guida-02-cardiopatia-ischemica-infarto-stent-bypass.html","diabete-tipo-2.html","dieta-mediterranea-scientifica.html","dieta-guida-02-prevenzione-cardiovascolare-studi.html","dieta-guida-03-carboidrati-fibre-indice-carico-glicemico.html","dieta-guida-04-porzioni-pesi-crudo-cotto-tabelle-crea.html","dieta-guida-05-grassi-olio-evo-origine-etichette-costi.html","dieta-guida-06-diabete-cuore-piano-alimentare-sicuro.html","dieta-guida-07-etichette-sale-zuccheri-allergeni.html","dieta-guida-08-ricette-mediterranee-economiche-valori.html","ricetta-zuppa-lenticchie-patate-carote.html","ricetta-insalata-borlotti-riso-integrale-pomodori.html","ricetta-pasta-integrale-ceci-cavolfiore.html","ricetta-riso-integrale-pollo-radicchio-noci.html","ricetta-merluzzo-patate-finocchio-limone.html","ricetta-zuppa-orzo-lenticchie-porro-carota.html","ricetta-frittata-zucca-spinaci-pane-integrale.html","dieta-guida-01-modello-mediterraneo-diabete-evidenze.html","gradimento.html","diabete-guida-01-cause-sintomi-diagnosi.html","diabete-guida-02-glicemia-hba1c-sensori-ipoglicemia.html","salute-guida-03-dopo-infarto-stent-bypass-riabilitazione.html","salute-guida-04-esami-cardiologici-ecg-eco-holter.html","diabete-guida-03-farmaci-insulina-sicurezza.html","diabete-guida-04-alimentazione-terapia-carboidrati.html","diabete-guida-05-coronarie-rischio-prevenzione.html","diabete-guida-06-scompenso-miocardio-aritmie.html","diabete-guida-07-ictus-tia-prevenzione.html","diabete-guida-08-arteriopatia-periferica-gambe.html","diabete-guida-09-retinopatia-edema-maculare-vista.html","diabete-guida-10-cataratta-glaucoma-occhio-secco.html","diabete-guida-11-reni-albuminuria-funzione-renale.html","diabete-guida-12-neuropatie-periferiche-piede-sensibilita.html","diabete-guida-13-neuropatia-autonomica-cardiovascolare.html","diabete-guida-14-neuropatia-digestiva-gastroparesi-intestino.html","diabete-guida-15-vescica-incontinenza-sessualita.html","diabete-guida-16-piede-diabetico-ulcere-infezioni-charcot.html","diabete-guida-17-bocca-denti-gengive-parodontite.html","diabete-guida-18-cute-dermopatia-necrobiosi-infezioni.html","diabete-guida-19-infezioni-vaccini-giorni-malattia.html","diabete-guida-20-fegato-masld-mash-fibrosi-cirrosi.html","diabete-guida-21-pancreas-pancreatite-insufficienza-esocrina.html","diabete-guida-22-mani-spalle-dito-scatto-dupuytren-tunnel-carpale.html","diabete-guida-23-ossa-osteoporosi-sarcopenia-fratture-fragilita.html","diabete-guida-24-udito-apnee-sonno-alterazioni-sensoriali.html","diabete-guida-25-salute-mentale-depressione-distress-demenza.html","diabete-guida-26-tumori-rischio-screening-prevenzione.html","diabete-guida-27-urgenze-metaboliche-ipoglicemia-chetoacidosi-stato-iperosmolare.html","diabete-guida-28-effetti-indesiderati-sicurezza-farmaci.html","diabete-guida-29-gravidanza-fertilita-ormoni.html","diabete-guida-30-anziani-fragilita-pensioni-basse-cure-tutele.html","prova-lettori.html","lavoro-guida-07-cigo-cigs-fis-solidarieta.html","lavoro-guida-08-pagamento-cassa-integrazione-inps-ritardi.html","lavoro-guida-09-ferie-tredicesima-tfr-cassa-integrazione.html","lavoro-guida-10-fine-rapporto-documenti-tutele.html","lavoro-guida-11-naspi-domanda-scadenze.html","lavoro-guida-12-tfr-pagamento-fondo-garanzia.html","lavoro-guida-13-cercare-lavoro-dopo-50-anni.html","salute-guida-06-dimissione-ospedale-ritorno-casa.html","salute-guida-07-cup-prenotazioni-liste-attesa.html","salute-guida-08-patente-malattie-croniche-certificati.html","salute-guida-09-dolore-cronico-terapia.html","dieta-ricette-minestre-legumi.html","dieta-ricette-piatti-legumi.html","dieta-ricette-pesce.html","dieta-ricette-uova-carne-bianca.html","dieta-ricette-ricotta.html","dieta-ricette-colazioni.html","app/menu-mediterraneo.html","strumenti/costo-spesa-settimanale.html","da-dove-cominciare.html","lievito-madre.html","pasta-madre-solida-da-zero.html","licoli-da-zero.html","pane-500g-friggitrice-8-litri.html","pizza-napoletana-con-licoli.html","tangzhong-autolisi-biga-poolish.html","inps-mobile-5-novita.html","inps-malattia-pagamento-diretto-sr212.html","farine-quale-scegliere.html","menu-mediterraneo-30-novembre-6-dicembre-2026.html","caregiver-familiari-anziani-disabilita-legge-104.html","caregiver-familiari-fvg-contributi.html","italia-turchia-previdenza-distacco-contributi.html","inps-send-indebiti-notifiche-2027.html","bonus-mamme-2026-domanda-requisiti.html","digitale-quotidiano.html","digitale-telefono-leggibile.html","digitale-spid-cie-accesso-recupero.html","pensione-cumulo-organizzazioni-internazionali.html","acquisti-contratti.html","acquisti-recesso-resi-rimborsi.html","acquisti-garanzia-prodotto-difettoso.html","contributi-colf-badanti-pagamenti-2026.html","inps-contatti-telefono-richieste-appuntamenti.html","gestione-separata-rimborso-contributi-massimale.html","fisco-semplice.html","fisco-730-precompilato-controlli.html","fisco-f24-verifica-pagamento.html","digitale-io-pagopa-avvisi-ricevute.html","digitale-documenti-telefono-pdf-allegati.html","digitale-sicurezza-messaggi-accessi.html","casa-autonomia-quotidiana.html","casa-luce-contrasti.html","casa-perdita-acqua-rubinetti.html","relazioni-cultura-tempo-libero.html","cultura-biblioteca-prestito-gruppi.html","cultura-museo-gratis-accessibilita.html","viaggi-piccole-partenze.html","viaggi-costo-soggiorno-breve.html","viaggi-treno-coincidenze-assistenza.html","spesa-mediterranea-confronto-offerte-fvg-2026-12-01.html","libretto-famiglia-aiuti-occasionali.html","menu-mediterraneo-7-13-dicembre-2026.html","vivere-soli-dopo-60-anni.html","ho-ricevuto-una-lettera.html","agenda-personale.html","per-me-da-ascoltare.html","una-domanda-una-soluzione.html","un-passo-alla-volta.html","aiutami-ad-aiutarti.html","menu-mediterraneo-14-20-dicembre-2026.html","spendere-meno-vivere-meglio.html","risparmio-telefono-internet.html","risparmio-spesa-una-due-persone.html","risparmio-bollette.html","per-me-app-installare-salvare-guide.html","per-me-guide-offline-cerca-preferiti.html","menu-lista-spesa-calcolatore-stampa.html","agenti-ai-incarichi-risultati.html","instagram.html","truffe-finto-carabiniere-incidente.html","truffe-finta-perizia-gioielli.html","truffe-falso-tecnico-casa.html","truffe-specchietto-falso-incidente.html","truffe-falsa-beneficenza.html","truffe-falso-operatore-banca-conto-sicuro.html","truffe-iban-contraffatto.html","truffe-prestiti-inesistenti.html","truffe-furto-identita-conti-prestiti.html","truffe-falsi-investimenti.html","truffe-falso-recupero-fondi.html","truffe-sentimentali-ricatti.html","truffe-falsi-rimborsi-inps-tari.html","truffe-inps-documenti-prestazione.html","truffe-falso-canone-spid.html","truffe-false-multe-pedaggi.html","truffe-falso-pacco-consegna.html","truffe-voto-whatsapp-furto-account.html","truffe-whatsapp-prestito-urgente.html","truffe-falso-aggiornamento-io.html","truffe-acquisti-social-merce-mai-arrivata.html","truffe-bancomat-falso-acquirente.html","truffe-marketplace-falso-pagamento-sicuro.html","truffe-case-vacanza-inesistenti.html","truffe-polizze-contraffatte.html","truffe-lavoro-online-anticipi.html","occhio-alle-truffe.html","menu-mediterraneo-21-27-dicembre-2026.html","digitale-emozioni-messaggi-social.html","turesta-fvg.html","assegno-sociale-redditi-domanda-inps.html","digitale-memoria-telefono-foto.html","coltivaitalia-terreni-incolti.html","menu-capodanno-2027.html","legge-di-brandolini.html","sconto-carburanti-fvg.html","nonni-per-la-prima-volta.html","congedo-parentale-computo-indennita-inps.html","inps-welforyou-prestazioni-welfare.html","inps-debiti-contributivi-dilazione-sanzioni.html","inps-sussidi-scolastici-orfani-poste-ipost-2025-2026.html","inps-screening-2027.html","castello-interiore.html","castello-interiore-01-il-mendicante-e-il-palazzo.html","menu-epifania-2027.html","diabete-fuori-casa.html","ricetta-ribollita-toscana.html","ricetta-spaghetti-aglio-olio-peperoncino.html","13-consigli-in-cucina.html","umami-senza-sale-aggiunto.html","prefermenti.html","inps-disabilita-progetto-di-vita.html"]);
    if(!guidePages.has(page))return;
    if(!document.addEventListener||!window.addEventListener||standalone||!/^([a-z0-9-]+\/)?[a-z0-9-]+\.html$/.test(page)||excluded())return;
    if(!globalThis.crypto?.randomUUID)return;
    let id,date,first=null,since=null,elapsed=0,sent=-1,ready=false,away=false,timer;
    const visible=()=>!away&&!document.prerendering&&document.visibilityState==='visible'&&navigator.onLine&&!excluded();
    const localDate=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).format(Date.now());
    function send(seconds){
      if(excluded()||!navigator.onLine)return;
      const body=JSON.stringify({page,date,id,first,seconds,...(guideSource==='nd'?{}:{source:guideSource})});
      // Il totale cumulativo e lo stesso UUID rendono i checkpoint idempotenti.
      try{fetch(endpoint,{method:'POST',headers:{'Content-Type':'text/plain'},body,keepalive:true,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',mode:'cors'}).catch(()=>{});}catch{}
    }
    function flush(){
      if(!ready||excluded()||!navigator.onLine)return;
      const total=Math.min(1800,Math.floor(elapsed/1000));
      if(total<=sent)return;
      sent=total;send(total);
    }
    function update(checkpoint=false){
      clearTimeout(timer);
      const now=performance.now();
      if(since!==null)elapsed+=Math.max(0,now-since);
      since=null;
      if(checkpoint||!visible())flush();
      if(!visible()||elapsed>=1800000)return;
      since=now;
      const next=[15000,60000,180000,300000,600000,900000,1200000,1500000,1800000].find(n=>n>elapsed);
      timer=setTimeout(()=>update(true),Math.ceil(next-elapsed));
    }
    function begin(){
      if(id||!visible())return;
      id=crypto.randomUUID();date=localDate();update();
      withLock('perme-guide-day-v2',()=>{
        if(excluded())return;
        try{
          const key='perme-guide-day-v2';
          const prior=JSON.parse(localStorage.getItem(key)||'null');
          const seen=prior?.date===date&&Array.isArray(prior.seen)?prior.seen:[];
          let code=0;
          for(const char of page)code=(Math.imul(code,31)+char.charCodeAt(0))>>>0;
          const fresh=!seen.includes(code);
          if(fresh)localStorage.setItem(key,JSON.stringify({date,seen:[...seen,code]}));
          first=fresh;
        }catch{}
        ready=true;
        send(null);
        update(elapsed>=15000||!visible());
      });
    }
    function change(){if(!id)begin();else update();}
    document.addEventListener('visibilitychange',change);
    document.addEventListener('prerenderingchange',change);
    window.addEventListener('pagehide',()=>{away=true;change();});
    window.addEventListener('pageshow',()=>{away=false;change();});
    window.addEventListener('offline',change);
    window.addEventListener('online',change);
    begin();
  }
  try{observeGuide();}catch{}

  // Cloudflare Web Analytics: manual snippet from the site's owner.
  // Not loaded on owner/excluded browser sessions.
  const beacon = document.createElement('script');
  // Script classico per caricamento dinamico: collaudato con invio RUM
  // intercettato. Non utilizzare type="module" qui (nessun POST nel test).
  // Il token nel parametro URL è supportato da Cloudflare.
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js?token=f16507f2d95944b0be1e747974750ad1';
  document.head.appendChild(beacon);

  // Il solo evento viene registrato presso il fornitore esterno.
  // La richiesta HTTP può esporre al fornitore dati tecnici di rete.
  function track(action, key) {
    if (excluded() || !navigator.onLine) return false;
    let payload;
    if(action==='installazione')payload={type:'install'};
    else if(action==='primo-avvio-autonomo')payload={type:'first-launch'};
    else if(action.startsWith('azione-')&&Object.hasOwn(INTERACTION_KEYS,action.slice(7)))
      payload={type:'interaction',action:action.slice(7)};
    else return false;
    try{d1Send({...payload,id:d1Id()}).catch(()=>{});return true;}catch(_){return false;}
  }

  function claimInteraction(action, now) {
    const key = 'per-me-interazione-30min-v1:' + action;
    function claim(storage) {
      const raw = storage.getItem(key);
      const last = raw === null ? NaN : Number(raw);
      // Un orologio riportato indietro non riabilita subito lo stesso evento.
      if (Number.isFinite(last) && now - last < VISIT_INTERVAL_MS) return false;
      storage.setItem(key, String(now));
      if (storage.getItem(key) !== String(now)) throw Error('Archivio non disponibile');
      return true;
    }
    try { return claim(localStorage); } catch (_) {}
    // Ripiego limitato alla scheda corrente, senza identificatori personali.
    try { return claim(sessionStorage); } catch (_) {}
    // Senza un archivio scrivibile non inviare nuovi eventi: evita ripetizioni
    // non limitabili tra le pagine. Nessuna coda né recupero a posteriori.
    return false;
  }

  function trackInteraction(action) {
    if (typeof action !== 'string' ||
        !Object.prototype.hasOwnProperty.call(INTERACTION_KEYS, action) ||
        excluded() || window.matchMedia?.('(display-mode: standalone)').matches ||
        navigator.standalone === true || !navigator.onLine) return false;
    if (!claimInteraction(action, Date.now())) return false;
    try {
      return track('azione-' + action, INTERACTION_KEYS[action]);
    } catch (_) {
      // Anche un esito sincrono incerto resta marcato: nessun reinvio automatico.
      return false;
    }
  }

  document.addEventListener?.('click', event => {
    if (!event.isTrusted || event.defaultPrevented ||
        (typeof event.button === 'number' && event.button !== 0)) return;
    const target = event.target;
    const element = target && typeof target.closest === 'function' ?
      target : target?.parentElement;
    const choice = element?.closest?.('[data-perme-event]');
    if (choice) trackInteraction(choice.getAttribute('data-perme-event'));
  });

  // Una visita al massimo ogni 30 minuti per lo stesso browser.
  // L'uso come app installata non conta come visita al sito.
  let attemptedThisPage = false;

  // Un rifiuto del browser prima di acquisire il lock non deve perdere l'evento.
  // Se invece il callback è già iniziato non va mai ripetuto.
  function withLock(name, fn) {
    let started = false;
    function runOnce() {
      if (started) return;
      started = true;
      return fn();
    }
    try {
      if (navigator.locks?.request) {
        navigator.locks.request(name, runOnce).catch(runOnce);
        return;
      }
    } catch (_) { /* Accesso ai lock bloccato dal browser. */ }
    runOnce();
  }

  function reserveVisit(storage, now) {
    const raw = storage.getItem(VISIT_TIME_KEY);
    const last = raw === null ? NaN : Number(raw);
    if (Number.isFinite(last) && now - last < VISIT_INTERVAL_MS) return false;
    storage.setItem(VISIT_TIME_KEY, String(now));
    if (storage.getItem(VISIT_TIME_KEY) !== String(now)) throw Error('Archivio non disponibile');
    return true;
  }

  function visit() {
    if (excluded() || standalone || attemptedThisPage || !navigator.onLine || document.prerendering) return;
    withLock(VISIT_TIME_KEY, countVisit);
  }

  function countVisit() {
    if (excluded() || attemptedThisPage || !navigator.onLine || document.prerendering) return;
    const now = Date.now();
    let visitStorage;
    try {
      if (!reserveVisit(localStorage, now)) return;
      visitStorage = localStorage;
    } catch (_) {
      try {
        if (!reserveVisit(sessionStorage, now)) return;
        visitStorage = sessionStorage;
      } catch (_) { return; /* Senza archivio non si può evitare il doppio conteggio. */ }
    }
    const source=sourceForVisit();
    const medium=(new URL(location.href).searchParams.get('utm_medium')||'').trim().toLowerCase();
    const event={type:'visit',source};
    // Conserva solo categoria e ora per l'attribuzione fra pagine della visita.
    try { visitStorage.setItem('perme-origine-sessione-v1', JSON.stringify({source,at:now})); } catch (_) {}
    if((source==='whatsapp'&&medium==='channel')||(source==='instagram'&&['profile','story','channel'].includes(medium)))event.medium=medium;
    try{
      event.id=d1Id();attemptedThisPage=true;
      d1Send(event).catch(()=>{});
    }catch(_){}
  }

  visit();
  window.addEventListener('online', visit);
  document.addEventListener?.('prerenderingchange', visit);

  // Segnale di utilizzo, NON certificazione di lettura o di persona unica.
  // Servono 10 secondi visibili online nella pagina e un gesto del browser.
  // Il solo caricamento, dispatchEvent e il tempo in background non bastano.
  if (!standalone) {
    const ACTIVE_KEY = 'perme-visita-attiva-30min-v1';
    const MIN_VISIBLE_MS = 10000;
    const clock = () => globalThis.performance?.now?.() ?? Date.now();
    let visibleMs = 0, visibleSince = null, gesture = false, activeAttempted = false, activeTimer;
    const visible = () => document.visibilityState === 'visible' && !document.prerendering && navigator.onLine;
    function accrue() {
      if (visibleSince !== null) visibleMs += Math.max(0, clock() - visibleSince);
      visibleSince = null;
    }
    function activeSource() {
      for (const getStorage of [() => localStorage, () => sessionStorage]) {
        try {
          const storage = getStorage();
          const saved = JSON.parse(storage.getItem('perme-origine-sessione-v1') || 'null');
          const age = Date.now() - saved?.at;
          if (saved && Object.hasOwn(SOURCE_KEYS, saved.source) && age >= 0 && age < VISIT_INTERVAL_MS) return saved.source;
        } catch (_) {}
      }
      return sourceForVisit();
    }
    function countActive() {
      if (activeAttempted || excluded() || !visible()) return;
      const now = Date.now();
      function claim(storage) {
        const raw = storage.getItem(ACTIVE_KEY), last = raw === null ? NaN : Number(raw);
        if (Number.isFinite(last) && now - last < VISIT_INTERVAL_MS) return false;
        storage.setItem(ACTIVE_KEY, String(now));
        if (storage.getItem(ACTIVE_KEY) !== String(now)) throw Error('Archivio non disponibile');
        return true;
      }
      try { if (!claim(localStorage)) return; }
      catch (_) { try { if (!claim(sessionStorage)) return; } catch (_) { return; } }
      activeAttempted = true;
      try { d1Send({id:d1Id(),type:'active-visit',source:activeSource()}).catch(()=>{}); } catch (_) {}
    }
    function observeActivity() {
      clearTimeout(activeTimer);
      accrue();
      if (activeAttempted || excluded() || !visible()) return;
      visibleSince = clock();
      if (gesture && visibleMs >= MIN_VISIBLE_MS) {
        withLock(ACTIVE_KEY, countActive);
      } else if (visibleMs < MIN_VISIBLE_MS) {
        activeTimer = setTimeout(observeActivity, MIN_VISIBLE_MS - visibleMs);
      }
    }
    function onGesture(event) {
      if (!event.isTrusted || !visible() || excluded()) return;
      gesture = true;
      observeActivity();
    }
    for (const name of ['pointerdown','touchstart','keydown','wheel','click'])
      document.addEventListener?.(name, onGesture, {passive:true,capture:true});
    document.addEventListener?.('visibilitychange', observeActivity);
    document.addEventListener?.('prerenderingchange', observeActivity);
    window.addEventListener('online', observeActivity);
    window.addEventListener('offline', observeActivity);
    window.addEventListener('pagehide', () => { accrue(); clearTimeout(activeTimer); });
    window.addEventListener('pageshow', observeActivity);
    observeActivity();
  }

  // Segnali distinti: appinstalled (anche prima del completamento WebAPK)
  // e primo avvio autonomo osservato per archivio locale, non per persona.
  const manifest = document.querySelector('link[rel~="manifest"]');
  const appPage = location.pathname.startsWith(ROOT + 'app/') &&
    manifest?.href === new URL(ROOT + 'app/manifest.webmanifest', location.origin).href;
  if (appPage) {
    const FIRST_KEY = 'perme-primi-avvii-autonomi-v1';
    const FIRST_STATE = 'per-me-primo-avvio-autonomo-v1';
    const INSTALL_PENDING = 'per-me-appinstalled-in-attesa-v1';
    const mode = window.matchMedia('(display-mode: standalone)');
    let installSeen = false;
    let pendingInMemory = false;
    function get(key) { try { return localStorage.getItem(key); } catch (_) { return undefined; } }
    function put(key, value) { try { localStorage.setItem(key, value); return true; } catch (_) { return false; } }
    // Serializza le operazioni tra finestre dello stesso archivio dove Web Locks è disponibile.
    // Senza Web Locks, la protezione localStorage è best effort.
    function locked(fn) {
      withLock('per-me-install-metrics-v1', fn);
    }
    // Anche con onLine=true la pagina può provenire dalla cache senza rete.
    // Verifica la rete solo se ci sono eventi in attesa, senza incrementare.
    let checking=false, retryTimer, delay=5000;
    async function flush() {
      if (checking || !navigator.onLine || !(pendingInMemory ||
          get(INSTALL_PENDING)==='pending' || get(FIRST_STATE)==='pending')) return;
      if (navigator.serviceWorker?.controller) {
        checking=true;
        clearTimeout(retryTimer);
        const controller=new AbortController();
        const timer=setTimeout(()=>controller.abort(),6000);
        try {
          const res=await fetch(ROOT+'analytics.js',{method:'HEAD',cache:'no-store',
            credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
          if(!res.ok)throw Error('Rete non confermata');
          delay=5000;
        } catch (_) {
          if(delay<=60000){
            retryTimer=setTimeout(()=>locked(observe),delay);
            delay*=2;
          }
          return;
        } finally {clearTimeout(timer);checking=false;}
      }
      if (!navigator.onLine) return;
      if (pendingInMemory || get(INSTALL_PENDING) === 'pending') {
        // Marca prima della richiesta: un esito HTTP incerto non viene ritentato.
        if (get(INSTALL_PENDING) !== 'pending' || put(INSTALL_PENDING, 'attempted')) {
          pendingInMemory = false;
          track('installazione', INSTALLS_KEY);
        }
      }
      if (get(FIRST_STATE) === 'pending' && put(FIRST_STATE, 'attempted')) {
        track('primo-avvio-autonomo', FIRST_KEY);
      }
    }
    function observe() {
      if (mode.matches || navigator.standalone === true) {
        if (get(FIRST_STATE) === null) put(FIRST_STATE, 'pending');
      }
      return flush();
    }
    window.addEventListener('appinstalled', () => {
      if (installSeen) return;
      installSeen = true;
      locked(() => {
        if (!put(INSTALL_PENDING, 'pending')) pendingInMemory = true;
        return flush();
      });
    });
    window.addEventListener('online', () => locked(observe));
    document.addEventListener?.('visibilitychange',()=>{if(!document.hidden)locked(observe);});
    mode.addEventListener?.('change', () => locked(observe));
    locked(observe);
  }
})();
