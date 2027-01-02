'use strict';

window.PerMeCatalogo = (() => {
  const sezioni = new Map([
    ['castello-interiore.html', 'Il Castello interiore'],
    ['spendere-meno-vivere-meglio.html', 'Spendere meno, vivere meglio'],
    ['soldi-lavoro.html', 'Soldi & Lavoro'],
    ['pensione-invalidita.html', 'Pensione e invalidità'],
    ['pensionati-estero.html', 'Pensionati all’estero'],
    ['debiti-cartelle.html', 'Debiti e cartelle'],
    ['agevolazioni-diritti.html', 'Agevolazioni e diritti'],
    ['salute-autonomia.html', 'Salute e autonomia'],
    ['digitale-quotidiano.html', 'Digitale quotidiano'],
    ['acquisti-contratti.html', 'Acquisti e contratti senza sorprese'],
    ['fisco-semplice.html', 'Fisco semplice'],
    ['casa-autonomia-quotidiana.html', 'Casa e autonomia quotidiana'],
    ['relazioni-cultura-tempo-libero.html', 'Relazioni, cultura e tempo libero'],
    ['viaggi-piccole-partenze.html', 'Viaggi e piccole partenze'],
    ['tutor-ai.html', 'Tutor AI essenziale'],
    ['diabete-tipo-2.html', 'Diabete tipo 2'],
    ['dieta-mediterranea-scientifica.html', 'Dieta mediterranea scientifica'],
    ['lievito-madre.html', 'Pasta madre e LI.CO.LI.'],
    ['occhio-alle-truffe.html', 'Occhio alle truffe']
  ]);
  const ricette = 'dieta-mediterranea-ricette.html';
  const escluse = new Set(['index.html', 'metodo.html', 'monitoraggio.html', 'chi-siamo.html']);

  // Varianti frequenti dei termini usati dai lettori. Evita di togliere
  // indiscriminatamente le desinenze, che confonderebbe parole diverse.
  const varianti = new Map([
    'badante badanti', 'pensione pensioni', 'pensionato pensionata pensionati pensionate',
    'contributo contributi', 'debito debiti', 'cartella cartelle', 'bolletta bollette',
    'visita visite', 'esame esami', 'ricetta ricette', 'farmaco farmaci',
    'medico medica medici mediche', 'familiare familiari',
    'anziano anziana anziani anziane', 'disabile disabili',
    'documento documenti', 'modulo moduli', 'modello modelli',
    'pagamento pagamenti', 'domanda domande', 'requisito requisiti',
    'permesso permessi', 'congedo congedi', 'aiuto aiuti',
    'contratto contratti', 'acquisto acquisti', 'cedolino cedolini',
    'ricevuta ricevute', 'allegato allegati', 'truffa truffe', 'avviso avvisi'
  ].flatMap(gruppo => {
    const parole = gruppo.split(' ');
    return parole.map(parola => [parola, parole[0]]);
  }));

  function normalizza(testo) {
    return String(testo).toLocaleLowerCase('it-IT').normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
      .replace(/\bbust[ae] pag[ae]\b/g, 'cedolino')
      .split(/\s+/).map(parola => varianti.get(parola) || parola).join(' ');
  }

  function percorso(href, fonte, radice) {
    try {
      const url = new URL(href, fonte);
      if (url.origin !== radice.origin || !url.pathname.startsWith(radice.pathname)) return null;
      const nome = decodeURIComponent(url.pathname.slice(radice.pathname.length));
      return /^[a-z0-9-]+\.html$/i.test(nome) && !escluse.has(nome) ? nome : null;
    } catch {
      return null;
    }
  }

  function aggiungi(pagine, doc, fonte, radice, categoria) {
    for (const link of doc.querySelectorAll('main a[href]')) {
      const nome = percorso(link.getAttribute('href'), fonte, radice);
      if (!nome || sezioni.has(nome) || pagine.has(nome)) continue;
      const etichetta = link.querySelector('.a04-guide-card > strong') ?? link;
      const titolo = etichetta.textContent.trim().replace(/\s+/g, ' ');
      const descrizione = link.querySelector('.a04-guide-card > em')?.textContent.trim();
      pagine.set(nome, { categoria, titolo: titolo || nome.replace(/\.html$/, '').replace(/-/g, ' '), descrizione });
    }
  }

  async function carica(radice, scarica) {
    const pagine = new Map();
    const errori = [];
    const rubriche = [...sezioni];
    const risposte = await Promise.allSettled(rubriche.map(([nome]) => scarica(nome)));
    rubriche.forEach(([nome, categoria], indice) => {
      const risposta = risposte[indice];
      if (risposta.status !== 'fulfilled') {
        errori.push(nome);
        return;
      }
      const { doc, src } = risposta.value;
      pagine.set(nome, { categoria, titolo: categoria });
      aggiungi(pagine, doc, src || new URL(nome, radice), radice, categoria);
    });
    if (pagine.has(ricette)) {
      try {
        const { doc, src } = await scarica(ricette);
        aggiungi(pagine, doc, src || new URL(ricette, radice), radice, pagine.get(ricette).categoria);
      } catch {
        errori.push(ricette);
      }
    }
    // Anche le guide segnalate solo nella home o in un indice secondario.
    const altreGuide = [
  [
    "7-proporzioni-in-cucina.html",
    "7 proporzioni in cucina",
    "Dieta mediterranea scientifica"
  ],
  [
    "13-consigli-in-cucina.html",
    "13 consigli in cucina",
    "Dieta mediterranea scientifica"
  ],
  [
    "umami-senza-sale-aggiunto.html",
    "Umami senza alghe e senza sale aggiunto",
    "Dieta mediterranea scientifica"
  ],
  [
    "prefermenti.html",
    "Biga e poolish, prefermenti per pane e pizza",
    "Pane, pizza e lievito madre"
  ],
  [
    "inps-disabilita-progetto-di-vita.html",
    "Disabilità, come chiedere il progetto di vita individuale",
    "Pensioni, invalidità e servizi INPS"
  ],
  [
    "donne-che-fanno-rete-lorena-fornasir.html",
    "Lorena Fornasir e la sedia di piazza Libertà",
    "Donne che fanno rete"
  ]
];
    for (const [nome, titolo, categoria] of altreGuide) {
      pagine.set(nome, { ...pagine.get(nome), titolo, categoria });
    }
    return { pagine, errori };
  }

  return { sezioni, ricette, percorso, carica, normalizza };
})();
