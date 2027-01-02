'use strict';
/* Verifica pubblicazione analytics senza aprire le pagine e senza creare visite. */
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const analytics = fs.readFileSync(path.join(root, 'analytics.js'), 'utf8');
const errors = [];
if (!analytics.includes('static.cloudflareinsights.com/beacon.min.js') ||
    !analytics.includes("if (excluded()) return;") ||
    analytics.indexOf("if (excluded()) return;") > analytics.indexOf('document.head.appendChild(beacon)')) {
  errors.push('Script Cloudflare mancante o caricamento precedente alla esclusione del proprietario');
}
const skip = new Set(['contatori-per-me-41c83f9e6c2a4d08b5f71e236ba0d94c.html']);
const pages = fs.readdirSync(root).filter(name =>
  name.endsWith('.html') && !name.startsWith('google') && !skip.has(name)
);
pages.push(...fs.readdirSync(path.join(root, 'app')).filter(name => name.endsWith('.html')).map(name => 'app/' + name));
// Destinazione diretta delle Storie Instagram: deve registrare anche l'ingresso
// che non passa dalla home o dalla pagina dei collegamenti del profilo.
pages.push('strumenti/costo-spesa-settimanale.html');
// Il calcolatore tratta dati finanziari nel browser e non usa tracciamento.
const calculator = 'calcolatore-pensione-italia-estero.html';
// La rubrica su violenza di genere offre contatti di aiuto; gli editoriali esprimono opinioni politiche personali.
// Nessun contatore in queste sole pagine sensibili; tutte le altre continuano ad essere obbligatorie.
const sensitive = new Set(['donne-che-fanno-rete.html','donne-che-fanno-rete-lorena-fornasir.html', 'cuba-enrico.html', 'cuba-nostro-di-chi.html']);
// Anche una copia HTML obsoleta con analytics deve rimanere esclusa prima di inizializzare il beacon.
const earlyGuard = analytics.match(/\[([^\]]+)\]\.some\(path\s*=>\s*location\.pathname\s*===\s*ROOT\s*\+\s*path\)\)\s*return;/);
for (const name of sensitive) {
  if (!earlyGuard || !earlyGuard[1].includes("'" + name + "'") || earlyGuard.index > analytics.indexOf('document.head.appendChild(beacon)')) {
    errors.push(name + ': manca esclusione anticipata per le copie HTML obsolete');
  }
}
const excluded = [];
let covered = 0;
for (const name of pages) {
  const file = fs.readFileSync(path.join(root, name), 'utf8');
  // Il pannello amministrativo tecnico non misura le proprie aperture.
  if (name === 'contatori-personali/index.html') continue;
  if (name === calculator || sensitive.has(name)) {
    if (/<script\b[^>]*\bsrc\s*=|analytics\.js|gradimento\.js|static\.cloudflareinsights\.com|countapi\.mileshilliard\.com/i.test(file)) {
      errors.push(name + ': la pagina riservata non deve caricare script esterni o contatori');
    } else {
      excluded.push(name);
    }
    continue;
  }
  if (!/<script\b[^>]*\bsrc\s*=\s*["'](?:\.\.\/)?analytics\.js(?:\?[^"']*)?["']/i.test(file)) {
    errors.push(name + ': manca analytics.js');
  } else covered++;
}
if (!pages.includes(calculator)) errors.push(calculator + ': pagina da controllare non trovata');
for (const name of sensitive) {
  if (!pages.includes(name)) errors.push(name + ': pagina da controllare non trovata');
}
console.log(JSON.stringify({checked: pages.length, covered, excluded, errors},null,2));
if (errors.length) process.exitCode=1;

