/* Per Me: conserva solo il contesto ammesso dei collegamenti Instagram. */
(() => {
  'use strict';

  const allowedMedia = new Set(['profile', 'story', 'channel']);
  const incomingMedium = (new URL(location.href).searchParams.get('utm_medium') || '')
    .trim().toLowerCase();
  const medium = allowedMedia.has(incomingMedium) ? incomingMedium : 'profile';
  const destinations = Object.freeze({
    prefermenti: 'prefermenti.html',
    umami: 'umami-senza-sale-aggiunto.html',
    screening: 'inps-screening-2027.html',
    epifania: 'menu-epifania-2027.html',
    carburanti_fvg: 'sconto-carburanti-fvg.html',
    brandolini: 'legge-di-brandolini.html',
    capodanno: 'menu-capodanno-2027.html',
    emozioni_digitali: 'digitale-emozioni-messaggi-social.html',
    dolore_cronico: 'salute-guida-09-dolore-cronico-terapia.html',
    spesa: 'strumenti/costo-spesa-settimanale.html',
    risparmio: 'spendere-meno-vivere-meglio.html',
    agenti_ai: 'agenti-ai-incarichi-risultati.html',
    agenda: 'agenda-personale.html',
    lettere: 'un-passo-alla-volta.html',
    menu: 'menu-mediterraneo-14-20-dicembre-2026.html',
    menu_prossimo: 'menu-mediterraneo-21-27-dicembre-2026.html',
    telefono: 'digitale-telefono-leggibile.html',
    offline: 'per-me-guide-offline-cerca-preferiti.html',
    aiutami: 'aiutami-ad-aiutarti.html',
    tutte_le_guide: './'
  });
  const campaigns = Object.freeze({
    prefermenti: 'prefermenti',
    umami: 'umami',
    screening: 'screening2027',
    epifania: 'epifania2027',
    carburanti_fvg: 'carburanti_fvg',
    brandolini: 'brandolini',
    capodanno: 'capodanno2027',
    emozioni_digitali: 'emozioni20261216',
    dolore_cronico: 'dolorecronico20261216'
  });

  for (const link of document.querySelectorAll('a[data-instagram-guide]')) {
    const guide = link.dataset.instagramGuide;
    if (!Object.hasOwn(destinations, guide)) continue;
    const destination = new URL(destinations[guide], location.href);
    destination.searchParams.set('utm_source', 'instagram');
    destination.searchParams.set('utm_medium', medium);
    destination.searchParams.set('utm_campaign', campaigns[guide] || 'instagram_perme_20261212');
    destination.searchParams.set('utm_content', guide);
    link.href = destination.href;
  }
})();
