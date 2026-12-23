'use strict';
// Prova reale in Chromium del contenuto e dei percorsi modificati.
// Non chiama i numeri, non apre chat e non invia dati a servizi di aiuto.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

module.exports = async function donneReteTest(browser, baseURL, record, axeTest) {
  const file = 'donne-che-fanno-rete.html';
  const origin = new globalThis.URL(baseURL).origin;
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const requests = [], errors = [], visual = [];
  await context.route('**/*', route => {
    const url = route.request().url();
    if (/^https?:/.test(url) && new globalThis.URL(url).origin !== origin) {
      requests.push(url);
      return route.abort();
    }
    return route.continue();
  });
  const page = await context.newPage();
  page.on('pageerror', e => errors.push(String(e)));
  const dir = path.join('monitoraggio', 'agenti-ai-schermate');
  fs.mkdirSync(dir, { recursive: true });
  try {
    const response = await page.goto(baseURL + file, { waitUntil: 'load' });
    assert.equal(response.status(), 200);
    assert.equal(await page.locator('h1').innerText(), 'Donne che fanno rete');
    assert.equal(await page.locator('meta[name="robots"]').getAttribute('content'), 'index,follow');
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://cpcpcp106-coder.github.io/Per-Me/' + file);
    assert.equal(await page.locator('script:not([type="application/ld+json"]),iframe,form,input,textarea').count(), 0);
    assert.equal(await page.locator('a[href="tel:112"]').count() > 0, true);
    assert.equal(await page.locator('a[href="tel:1522"]').count() > 0, true);
    assert.equal(await page.locator('a[href="https://www.facebook.com/PerMeGuide/"]').count() > 0, true);
    assert.equal(await page.locator('a[href="https://www.1522.eu/"]').count() > 0, true);
    // Le immagini lazy devono essere portate nell'area visibile prima della verifica.
    // Verifichiamo tutte le immagini, senza alterare la pagina o il loro attributo loading.
    for (const picture of await page.locator('img').all()) {
      await picture.scrollIntoViewIfNeeded();
      await picture.evaluate(async img => { await img.decode(); });
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    const before = await page.evaluate(() => ({
      local: Object.keys(localStorage), session: Object.keys(sessionStorage), cookies: document.cookie,
      pictures: [...document.images].map(x => ({ src: x.getAttribute('src'), loaded: x.complete && x.naturalWidth > 0, alt: x.getAttribute('alt') })),
      baseFont: getComputedStyle(document.documentElement).fontSize,
      anchors: [...document.querySelectorAll('a[href^="#"]')].every(a => document.getElementById(a.hash.slice(1))),
    }));
    assert.deepEqual(before.local, []);
    assert.deepEqual(before.session, []);
    assert.equal(before.cookies, '');
    assert.ok(before.pictures.every(x => x.loaded));
    assert.ok(before.anchors);
    assert.equal(before.baseFont, '22px');
    assert.equal(requests.length, 0, 'Nessuna richiesta a servizi esterni durante lettura');
    record('donne_rete_privacy_and_sources', true, { status: 200, externalRequests: requests, storage: before.local, images: before.pictures, activeScripts: 0 });

    for (const width of [320, 390, 768]) {
      for (const zoom of [100, 200]) {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(baseURL + file, { waitUntil: 'load' });
        if (zoom === 200) await page.evaluate(() => { document.documentElement.style.fontSize = '44px'; });
        const layout = await page.evaluate(() => ({
          viewport: innerWidth, scroll: document.documentElement.scrollWidth,
          buttons: [...document.querySelectorAll('.button,.exit')].map(a => ({ text: a.textContent, width: a.getBoundingClientRect().width, height: a.getBoundingClientRect().height, font: getComputedStyle(a).fontSize, color: getComputedStyle(a).color })),
        }));
        assert.ok(layout.scroll <= layout.viewport + 2, JSON.stringify({ width, zoom, layout }));
        assert.ok(layout.buttons.every(x => x.height >= 56 && x.width >= 44 && x.color === 'rgb(255, 255, 255)'));
        const screenshot = `${dir}/donne-rete-${width}-${zoom}.png`;
        if (width <= 390) await page.screenshot({ path: screenshot, fullPage: false });
        visual.push({ width, textZoomPercent: zoom, horizontalOverflow: layout.scroll - layout.viewport, screenshot: width <= 390 ? screenshot : null });
      }
    }
    record('donne_rete_reflow_320_390_768_text200', true, visual);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(baseURL + file, { waitUntil: 'load' });
    await page.keyboard.press('Tab');
    assert.equal(await page.locator(':focus').innerText(), 'Vai al contenuto');
    await page.keyboard.press('Enter');
    assert.ok(page.url().endsWith('#contenuto'));
    await page.getByRole('link', { name: 'Leggi la prima puntata', exact: true }).click();
    assert.ok(page.url().endsWith('#gulabi-gang'));
    assert.ok(await page.locator('#titolo-gulabi').isVisible());
    await page.screenshot({ path: `${dir}/donne-rete-prima-puntata.png` });
    await page.goto(baseURL + file + '#dire', { waitUntil: 'load' });
    assert.equal(await page.locator('#dire').count(), 1);
    assert.ok(await page.locator('#titolo-dire').isVisible());
    const direPhoto = page.locator('#dire img[src="assets/dire-23-dicembre.jpg"]');
    assert.equal(await direPhoto.count(), 1);
    await direPhoto.scrollIntoViewIfNeeded();
    await direPhoto.evaluate(async img => { await img.decode(); });
    assert.ok(await direPhoto.evaluate(img => img.complete && img.naturalWidth === 1536 && img.naturalHeight === 1024));
    assert.ok((await direPhoto.getAttribute('alt')).trim());
    assert.match(await page.locator('#dire').innerText(), /25\.072/);
    await page.screenshot({ path: `${dir}/donne-rete-seconda-puntata.png` });
    record('donne_rete_seconda_puntata_ancora_foto', true, { directAnchor: true, imageLoaded: true, imageDimensions: [1536, 1024], alternativeText: true });
    await page.goto(baseURL + file + '#aiuti-italia', { waitUntil: 'load' });
    assert.ok(await page.locator('#titolo-aiuti').isVisible());
    assert.match(await page.locator('main').innerText(), /non cancella la cronologia/);
    record('donne_rete_keyboard_and_sections', true, { skipLink: true, firstStory: true, helpSection: true });
    if (axeTest) await axeTest(page, 'donne_che_fanno_rete_390');

    // Verifica i due ingressi senza eseguire le statistiche delle pagine ospitanti.
    await context.route('**/analytics.js*', r => r.abort());
    await context.route('**/instagram.js*', r => r.abort());
    for (const landing of ['', 'instagram.html']) {
      await page.goto(baseURL + landing, { waitUntil: 'domcontentloaded' });
      const link = page.locator('main a[href="' + file + '"]').first();
      assert.ok(await link.count());
      assert.equal(await link.getAttribute('data-perme-event'), null);
      assert.equal(await link.getAttribute('data-instagram-guide'), null);
      await link.click();
      assert.equal(page.url(), baseURL + file);
    }
    record('donne_rete_home_instagram_paths', true, { home: true, instagram: true, queryParameters: false });
  } catch (e) {
    record('donne_rete_browser', false, { error: String(e.stack || e).slice(0, 1700), requests, errors, visual });
  } finally {
    await context.close();
  }

  const appContext = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    const app = await appContext.newPage();
    await appContext.route('**/*', route => /^https?:/.test(route.request().url()) && new globalThis.URL(route.request().url()).origin !== origin ? route.abort() : route.continue());
    await app.goto(baseURL + 'app/', { waitUntil: 'load' });
    const result = await app.evaluate(async () => {
      const root = new URL('../', location.href);
      const { pagine, errori } = await window.PerMeCatalogo.carica(root, async name => {
        const src = new URL(name, root);
        const response = await fetch(src);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return { src, doc: new DOMParser().parseFromString(await response.text(), 'text/html') };
      });
      return { names: [...pagine.keys()], errors: errori };
    });
    assert.equal(result.errors.length, 0);
    assert.ok(result.names.length > 100);
    assert.ok(!result.names.includes(file));
    record('donne_rete_not_saved_automatically_in_app', true, { catalogPages: result.names.length, sensitivePageIncluded: false, appChanged: false });
  } catch (e) {
    record('donne_rete_not_saved_automatically_in_app', false, { error: String(e.stack || e).slice(0, 1000) });
  } finally {
    await appContext.close();
  }
};
