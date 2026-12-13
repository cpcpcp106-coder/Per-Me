#!/usr/bin/env node
'use strict';

// Completa soltanto proprietà Open Graph assenti. Nessuna richiesta di rete.
// Il controllo è predefinito; la scrittura richiede --write.
// Titolo, descrizione, URL e immagine provengono dalla stessa pagina.
const fs = require('node:fs');
const path = require('node:path');
const BASE = 'https://cpcpcp106-coder.github.io/Per-Me/';
const DEFAULT_ROOT = path.resolve(__dirname, '..');
const TAG = name => new RegExp(`<${name}\\b(?:[^>"']|"[^"]*"|'[^']*')*>`, 'gi');

function decode(text) {
  const named = {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0'};
  return String(text).replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (whole, entity) => {
    if (entity[0] !== '#') return named[entity.toLowerCase()] ?? whole;
    const number = entity[1].toLowerCase() === 'x'
      ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10);
    return number >= 0 && number <= 0x10ffff ? String.fromCodePoint(number) : whole;
  });
}
function escape(text) {
  return String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
    .replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function attributes(tag) {
  const attrs = {};
  const raw = tag.replace(/^<\w+\b/, '').replace(/\/?\s*>$/, '');
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of raw.matchAll(re)) {
    attrs[match[1].toLowerCase()] = decode(match[2] ?? match[3] ?? match[4] ?? '');
  }
  return attrs;
}
function cleanMarkup(html) {
  return html.replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, '');
}
function sameImage(left, right) {
  const a = new URL(left), b = new URL(right);
  return a.origin === b.origin && a.pathname === b.pathname;
}
function localFile(url, root) {
  if (!url.startsWith(BASE)) return null;
  const rel = decodeURIComponent(new URL(url).pathname.slice(new URL(BASE).pathname.length));
  const absolute = path.resolve(root, rel || 'index.html');
  if (absolute !== root && !absolute.startsWith(root + path.sep)) throw new Error('Percorso esterno al sito');
  return {rel: (rel || 'index.html').replace(/\\/g, '/'), absolute};
}
function imageAllowed(url, root, registry) {
  const local = localFile(url, root);
  if (local) return /\.(?:png|jpe?g|webp)$/i.test(local.rel)
    && registry.local.some(item => item.file === local.rel)
    && fs.statSync(local.absolute, {throwIfNoEntry:false})?.isFile();
  return registry.stock.some(item => sameImage(item.src_path, url));
}
function planPage(html, file, root, registry) {
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head\s*>/i.exec(html);
  if (!headMatch) throw new Error('Elemento head assente');
  const head = cleanMarkup(headMatch[1]);
  const metas = [...head.matchAll(TAG('meta'))].map(m => attributes(m[0]));
  const existing = new Map();
  for (const meta of metas) {
    if (meta.property) {
      const key = meta.property.toLowerCase();
      if (!existing.has(key)) existing.set(key, meta.content ?? '');
    }
  }
  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(head);
  const title = titleMatch ? decode(titleMatch[1]).replace(/\s+/g,' ').trim() : '';
  const description = metas.find(meta => meta.name?.toLowerCase() === 'description')?.content?.trim();
  const canonicals = [...head.matchAll(TAG('link'))].map(m => attributes(m[0]))
    .filter(link => link.rel?.toLowerCase().split(/\s+/).includes('canonical'));
  if (!title || !description || canonicals.length !== 1) throw new Error('Titolo, descrizione o canonical non univoci');
  const canonical = canonicals[0].href;
  if (!canonical?.startsWith(BASE)) throw new Error('Canonical esterno al sito');
  const pageUrl = new URL(file === 'index.html' ? './' : file.replace(/\/index\.html$/, '/'), BASE).href;
  if (canonical !== pageUrl) throw new Error('Canonical diverso dal percorso della pagina');
  const body = cleanMarkup(html.slice(headMatch.index + headMatch[0].length));
  const main = /<main\b[^>]*>([\s\S]*?)<\/main\s*>/i.exec(body)?.[1] ?? '';
  const images = [...main.matchAll(TAG('img'))].map(m => attributes(m[0]))
    .filter(img => img.src).map(img => ({...img, url:new URL(img.src, canonical).href}));
  // La foto editoriale già visibile ha precedenza sul logo. Non si scelgono
  // immagini da pagine diverse e non si usano SVG nelle anteprime.
  const candidates = images.filter(img => imageAllowed(img.url, root, registry));
  const chosen = candidates[0] ?? {
    url: new URL('assets/logo-per-me.png', BASE).href, alt:'Logo di Per Me'
  };
  if (!imageAllowed(chosen.url, root, registry)) throw new Error('Immagine priva di registrazione o file locale assente');
  const image = existing.get('og:image') || chosen.url;
  const imageAlt = images.find(img => sameImage(img.url, image))?.alt
    || (sameImage(image, new URL('assets/logo-per-me.png', BASE).href) ? 'Logo di Per Me' : '');
  const values = [
    ['og:type','website'], ['og:site_name','Per Me'], ['og:locale','it_IT'],
    ['og:title',title], ['og:description',description], ['og:url',canonical],
    ['og:image',image], ...(imageAlt ? [['og:image:alt',imageAlt]] : [])
  ];
  const additions = values.filter(([key]) => !existing.has(key));
  for (const [key] of values) {
    if (existing.has(key) && !existing.get(key).trim()) throw new Error(`Metadato esistente vuoto: ${key}`);
  }
  const inserted = additions.length
    ? '\n' + additions.map(([key,value]) => `<meta property="${key}" content="${escape(value)}">`).join('\n') + '\n'
    : '';
  const closeAt = headMatch.index + headMatch[0].lastIndexOf('</');
  return {file, additions:Object.fromEntries(additions), image_source:existing.has('og:image')
    ? 'metadato esistente' : candidates.length ? 'immagine della pagina registrata' : 'logo registrato',
    html: inserted ? html.slice(0,closeAt) + inserted + html.slice(closeAt) : html};
}
function publicFiles(root) {
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  const files = [...sitemap.matchAll(/<loc>\s*([^<]+)\s*<\/loc>/g)].map(match => {
    const url = decode(match[1].trim());
    const file = localFile(url, root);
    if (!file) throw new Error(`Sitemap con URL esterno: ${url}`);
    let rel = file.rel;
    if (rel.endsWith('/')) rel += 'index.html';
    if (!/\.html?$/i.test(rel)) throw new Error(`Sitemap con percorso non HTML: ${url}`);
    return rel;
  });
  if (!files.length || new Set(files).size !== files.length) throw new Error('Sitemap vuota o con duplicati');
  return files.sort();
}
function main(argv) {
  const options = {write:false,root:DEFAULT_ROOT,report:null};
  let mode = '';
  for (let i=0;i<argv.length;i++) {
    const arg = argv[i];
    if (['--check','--write'].includes(arg)) {
      if (mode && mode !== arg) throw new Error('Scegliere --check oppure --write');
      mode=arg; options.write=arg==='--write';
    } else if (['--root','--report'].includes(arg)) {
      if (!argv[i+1] || argv[i+1].startsWith('--')) throw new Error(`Valore assente per ${arg}`);
      options[arg.slice(2)] = path.resolve(argv[++i]);
    } else if (arg === '--help') {
      console.log('node scripts/completa-metadati-social.cjs [--check | --write] [--report file.json] [--root directory]');
      return;
    } else throw new Error(`Opzione sconosciuta: ${arg}`);
  }
  const registry = JSON.parse(fs.readFileSync(path.join(options.root,'FONTI/registro-diritti-immagini.json'),'utf8'));
  const plans = [], errors = [], originals = new Map();
  for (const file of publicFiles(options.root)) {
    try {
      const original = fs.readFileSync(path.join(options.root,file),'utf8');
      plans.push(planPage(original,file,options.root,registry));
      originals.set(file,original);
    }
    catch(error) { errors.push({file,error:error.message}); }
  }
  let written = 0;
  if (options.write && !errors.length) {
    for (const plan of plans) {
      if (fs.readFileSync(path.join(options.root,plan.file),'utf8') !== originals.get(plan.file)) {
        errors.push({file:plan.file,error:'Sorgente cambiato durante la preparazione; nessuna scrittura eseguita'});
      }
    }
  }
  // Una pagina non verificabile impedisce l'intera scrittura.
  if (options.write && !errors.length) {
    for (const plan of plans) {
      if (!Object.keys(plan.additions).length) continue;
      const target = path.join(options.root,plan.file);
      if (fs.readFileSync(target,'utf8') !== originals.get(plan.file)) {
        errors.push({file:plan.file,error:'Sorgente cambiato prima della scrittura; file conservato, operazione interrotta'});
        break;
      }
      fs.writeFileSync(target,plan.html,'utf8');
      written++;
    }
  }
  const changed = plans.filter(plan => Object.keys(plan.additions).length);
  const report = {
    mode:options.write?'write':'check', pages_checked:plans.length + errors.length,
    pages_with_missing_metadata:changed.length,
    missing_properties:changed.reduce((total,plan)=>total+Object.keys(plan.additions).length,0),
    written,
    errors, changes:changed.map(({html,...plan})=>plan),
    limits:'Metadati per le anteprime social; nessuna prova di indicizzazione, cache o anteprima effettivamente aggiornata sulle piattaforme.'
  };
  if (options.report) fs.writeFileSync(options.report,JSON.stringify(report,null,2)+'\n','utf8');
  console.log('PER ME METADATI SOCIAL',JSON.stringify({...report,changes:undefined}));
  if (errors.length || (!options.write && changed.length)) process.exitCode=1;
}
if (require.main === module) {
  try { main(process.argv.slice(2)); }
  catch(error) { console.error(error.message); process.exitCode=1; }
}
module.exports = {planPage,publicFiles,attributes};
