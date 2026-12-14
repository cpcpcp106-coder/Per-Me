/* Pannelli del curatore: sola lettura. Nessun evento viene inviato. */
(() => {
  'use strict';
  const base = 'https://perme-contatori-produzione.cpcpcp106.workers.dev';
  const sources = ['facebook','instagram','pinterest','whatsapp','google','altri','sconosciuta'];
  const metrics = ['visite-attive-v1', ...sources.map(source => 'attive-' + source + '-v1')];
  const cacheKey = 'perme-pannello-attivita-v1';
  const $ = id => document.getElementById(id);
  const status = $('active-status');
  if (!status) return;

  // Il pannello è usato dal curatore: esclude automaticamente questo archivio.
  // Non identifica il dispositivo, la persona o altri browser.
  let excluded = false;
  try {
    localStorage.setItem('per-me-non-contare-questo-browser', '1');
    excluded = localStorage.getItem('per-me-non-contare-questo-browser') === '1';
  } catch (_) {}
  try {
    document.cookie = 'perme_no_count=1; Max-Age=31536000; Path=/Per-Me/; SameSite=Lax; Secure';
    excluded ||= document.cookie.split(';').some(value => value.trim() === 'perme_no_count=1');
  } catch (_) {}
  $('owner-status').textContent = excluded
    ? 'Questo browser è escluso dai conteggi delle guide. L’esclusione vale finché conserva questi dati; altri browser restano separati.'
    : 'Il browser non permette di conservare l’esclusione. Le sue aperture delle guide potrebbero essere conteggiate.';

  const valid = value => Number.isSafeInteger(value) && value >= 0;
  function good(data) {
    if (!data || typeof data !== 'object' || Array.isArray(data) ||
        Object.keys(data).length !== metrics.length ||
        !metrics.every(key => Object.hasOwn(data, key) && valid(data[key]))) return false;
    const sum = sources.reduce((n, source) => n + data['attive-' + source + '-v1'], 0);
    return valid(sum) && sum === data['visite-attive-v1'];
  }
  const dateText = at => new Date(at).toLocaleString('it-IT');
  let saved = null, busy = false, blockedUntil = 0;
  try {
    const previous = JSON.parse(localStorage.getItem(cacheKey) || 'null');
    if (previous?.version === 'attivita-v1' && good(previous.data) &&
        Number.isFinite(Date.parse(previous.at))) saved = previous;
  } catch (_) {}
  function render() {
    $('active-total').textContent = saved ? saved.data['visite-attive-v1'].toLocaleString('it-IT') : 'N/D';
    for (const source of sources)
      $('active-' + source).textContent = saved ? saved.data['attive-' + source + '-v1'].toLocaleString('it-IT') : 'N/D';
  }
  render();
  status.textContent = saved ? 'Dato precedente del ' + dateText(saved.at) + '.' : 'Lettura della nuova misurazione in corso…';
  async function refresh() {
    if (busy) return;
    if (navigator.onLine === false || Date.now() < blockedUntil) {
      status.textContent = (navigator.onLine === false ? 'Senza connessione. ' : 'Aggiornamento temporaneamente limitato. ') +
        (saved ? 'Ultimo dato del ' + dateText(saved.at) + '.' : 'Nuovo conteggio non disponibile.');
      return;
    }
    busy = true;
    const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(base + '/v1/counts?' + metrics.map(key => 'metric=' + encodeURIComponent(key)).join('&'), {
        method:'GET', mode:'cors', credentials:'omit', cache:'no-store', referrerPolicy:'no-referrer', signal:controller.signal
      });
      if (response.status === 429) {
        const seconds = Number(response.headers.get('Retry-After'));
        blockedUntil = Date.now() + (Number.isFinite(seconds) && seconds > 0 ? seconds * 1000 : 60000);
      }
      if (!response.ok) throw Error('HTTP ' + response.status);
      const data = await response.json();
      if (data.series !== 'nuova-v1' || data.activityVersion !== 'attivita-v1' || !good(data.counts)) throw Error('Misurazione non disponibile');
      if (saved && metrics.some(key => data.counts[key] < saved.data[key])) throw Error('Conteggio diminuito');
      saved = {version:'attivita-v1',data:data.counts,at:new Date().toISOString()};
      try { localStorage.setItem(cacheKey, JSON.stringify(saved)); } catch (_) {}
      render();
      status.textContent = 'Nuova misurazione aggiornata il ' + dateText(saved.at) + '.';
    } catch (_) {
      status.textContent = saved ? 'Impossibile aggiornare. Ultimo dato del ' + dateText(saved.at) + '.'
        : 'Nuova misurazione non disponibile. N/D non significa zero.';
    } finally { clearTimeout(timer); busy = false; }
  }
  $('refresh').addEventListener('click', refresh);
  window.addEventListener('online', refresh);
  window.addEventListener('offline', refresh);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
  setInterval(() => { if (!document.hidden) refresh(); }, 60000);
  refresh();
})();
