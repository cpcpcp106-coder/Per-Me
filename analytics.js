/* Per Me - visite/installazioni dal 18 ottobre; origini aggregate dal 23 ottobre 2026.
   Instagram e dettaglio canale WhatsApp dal 20 novembre 2026; Pinterest dal 22 novembre.
   API verificata in GitHub Actions: countapi.mileshilliard.com; le vecchie chiavi CounterAPI restano archiviate nella cronologia Git.
   Senza librerie e senza modifiche al service worker.
   Escludi questo browser aprendo /Per-Me/?perme_escludimi=1 */
(() => {
  'use strict';

  const ROOT = '/Per-Me/';
  if (location.hostname !== 'cpcpcp106-coder.github.io' ||
      !location.pathname.startsWith(ROOT)) return;
  // Evita doppie inizializzazioni (anche beacon e listener) se lo script viene incluso due volte.
  if (window.PerMeAnalytics) return;

  const COUNTER_BASE = 'https://countapi.mileshilliard.com/api/v1/hit/';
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
  if (isOwner) return;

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
    if (!navigator.onLine) return false;
    const endpoint = COUNTER_BASE + encodeURIComponent(key) +
      '?_=' + encodeURIComponent(Date.now().toString() + '-' + Math.random().toString(36).slice(2));
    try { fetch(endpoint, {
      method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store',
      referrerPolicy: 'no-referrer', keepalive: true
    }).then(response => {
      if (!response.ok) throw Error('Contatore HTTP ' + response.status);
      return response.json();
    }).then(data => {
      const raw = data?.value;
      if (data?.error || (data?.key !== undefined && data.key !== key) ||
          !(typeof raw === 'number' || (typeof raw === 'string' && /^\d+$/.test(raw))) ||
          !Number.isSafeInteger(Number(raw)) || Number(raw) < 1)
        throw Error('Risposta contatore non valida');
    }).catch(() => {
      // Non riprovare automaticamente: una risposta persa potrebbe aver già incrementato.
    }); } catch (_) {
      // Un errore sincrono non deve interrompere il resto dell'app.
      return false;
    }
    return true; // Tentativo di registrazione, non un evento confermato.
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
        isOwner || window.matchMedia?.('(display-mode: standalone)').matches ||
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
    if (standalone || attemptedThisPage || !navigator.onLine) return;
    withLock(VISIT_TIME_KEY, countVisit);
  }

  function countVisit() {
    if (attemptedThisPage || !navigator.onLine) return;
    const now = Date.now();
    try {
      if (!reserveVisit(localStorage, now)) return;
    } catch (_) {
      try {
        if (!reserveVisit(sessionStorage, now)) return;
      } catch (_) { return; /* Senza archivio non si può evitare il doppio conteggio. */ }
    }
    attemptedThisPage = track('visita', VISITS_KEY);
    if (attemptedThisPage) {
      const source = sourceForVisit();
      track('origine-' + source, SOURCE_KEYS[source]);
      // Sottoinsieme di WhatsApp, non un'ulteriore visita o provenienza.
      // Il tag indica il link preparato per il canale, anche se poi viene inoltrato.
      const medium = (new URL(location.href).searchParams.get('utm_medium') || '')
        .trim().toLowerCase();
      if (source === 'whatsapp' && medium === 'channel')
        track('canale-whatsapp', WHATSAPP_CHANNEL_KEY);
      // Stessa visita: totale Instagram e dettaglio non vanno sommati.
      if (source === 'instagram' && medium === 'profile')
        track('instagram-profilo', INSTAGRAM_PROFILE_KEY);
      if (source === 'instagram' && medium === 'story')
        track('instagram-storia', INSTAGRAM_STORY_KEY);
      if (source === 'instagram' && medium === 'channel')
        track('instagram-canale', INSTAGRAM_CHANNEL_KEY);
    }
  }

  visit();
  window.addEventListener('online', visit);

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
