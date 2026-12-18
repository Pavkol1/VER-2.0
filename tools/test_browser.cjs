// Run from the repository root with Playwright available on NODE_PATH.
// No app build, live API calls, bookings or form submissions.
const { chromium, firefox, webkit } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const csp = fs.readFileSync('netlify.toml','utf8').match(/Content-Security-Policy = "(.+)"/)[1];
const engines = { chrome: chromium, chromium, firefox, webkit };

async function check(browser, base, width, reducedMotion) {
  const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion });
  const errors = [];
  page.setDefaultTimeout(12000);
  page.on('requestfailed', r => {
    if (r.url().startsWith(base) && ['script','stylesheet','font'].includes(r.resourceType())) {
      errors.push(r.url() + ': ' + r.failure().errorText);
    }
  });
  page.on('pageerror', e => errors.push(page.url() + ': ' + e.message));
  page.on('response', r => {
    if (r.url().startsWith(base) && r.status() >= 400 && !r.url().endsWith('/missing/path/')) errors.push(r.url());
  });
  await page.route('**/*', async route => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.abort();
    if (url.endsWith('/api/rate')) return route.fulfill({ json: {} });
    if (url.endsWith('/missing/path/')) return route.fulfill({ status:404, path:'Ver3/404.html' });
    if (!route.request().isNavigationRequest()) return route.continue();
    const response = await route.fetch();
    await route.fulfill({ response, headers: {...response.headers(), 'content-security-policy':csp} });
  });
  for (const lang of ['', 'hu/']) {
    for (const file of fs.readdirSync('Ver3/'+lang).filter(f => f.endsWith('.html'))) {
      const url = base + lang + file;
      try {
        if (process.env.VERBOSE) console.log(width, url);
        await page.goto(url);
        assert(!await page.evaluate(() => {
          const cue = document.querySelector('.scrollcue');
          const deck = document.querySelector('.plate-deck');
          return cue && deck && cue.offsetWidth && cue.getBoundingClientRect().left < deck.getBoundingClientRect().right;
        }), 'scroll cue overlaps intro');
        await page.evaluate(() => document.fonts.ready.then(() => true));
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth+1), 'horizontal overflow');
        if (!['404.html','room-service.html'].includes(file)) {
          const image = await page.locator('meta[property="og:image"]').getAttribute('content');
          assert.equal(image,await page.locator('meta[name="twitter:image"]').getAttribute('content'));
          const key = file.slice(0,-5);
          assert.equal(new URL(image).pathname, '/assets/social/'+key+'-'+(lang?'hu':'en')+'.jpg');
          assert.deepEqual(await page.evaluate(async src=>{
            const img = new Image();
            img.src = src;
            await img.decode();
            return [img.naturalWidth,img.naturalHeight];
          },new URL(image).pathname),[1200,630]);
        }
        if (file === 'index.html') {
          await page.locator('#siteLoader').waitFor({state:'hidden'});
          assert(await page.locator('.sp-img').evaluate(img => img.naturalWidth > 0));
          const valid = () => page.locator('#reserveForm').evaluate(f => f.checkValidity());
          // The calendar progressively enhances the native date inputs.
          const setDate = (selector, value) => page.locator(selector).evaluate((input, v) => {
            input.value = v;
            input.dispatchEvent(new Event('input',{bubbles:true}));
          }, value);
          await setDate('#resIn','2096-02-28');
          assert(!await valid());
          assert.equal(await page.getAttribute('#resOut','min'),'2096-02-29');
          await setDate('#resOut','2096-03-01');
          assert(await valid(), 'valid date range');
          await setDate('#resIn','');
          assert(!await valid());
          assert.equal(await page.getAttribute('#resOut','min'),null);
          await setDate('#resOut','');
          assert(await valid(), 'empty date range');

          await page.locator('#resInTrigger').press('Enter');
          const calendar = page.locator('#stayCalendar');
          await calendar.waitFor();
          assert.equal(await calendar.locator('.stay-month').count(), width > 760 ? 2 : 1);
          await page.keyboard.press('Enter');
          assert(await calendar.locator('.stay-apply').isDisabled());
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Enter');
          assert.equal(await calendar.locator('.stay-status').textContent(), lang ? '1 éj' : '1 night');
          await calendar.locator('.stay-apply').click();
          const arrival = await page.inputValue('#resIn');
          const departure = await page.inputValue('#resOut');
          assert.equal(Date.parse(departure)-Date.parse(arrival),86400000);
          await page.locator('#resOutTrigger').press('Enter');
          await page.keyboard.press('ArrowRight');
          await page.keyboard.press('Enter');
          await page.keyboard.press('Escape');
          assert.equal(await page.inputValue('#resOut'),departure);
          await page.locator('#resInTrigger').press('Enter');
          await calendar.locator('.stay-clear').click();
          await calendar.locator('.stay-apply').click();
          assert.equal(await page.inputValue('#resIn'),'');
          assert.equal(await page.inputValue('#resOut'),'');
        }
        if (width < 1025) {
          const menu = page.locator('#mnavBtn');
          await menu.focus();
          await menu.press('Enter');
          assert.equal(await menu.getAttribute('aria-expanded'),'true');
          await page.keyboard.press('Escape');
          assert(await menu.evaluate(b => b === document.activeElement));
        }
        if (file === 'index.html' || file === 'neighbourhood.html') {
          // Both pages load Leaflet on approach, including after keyboard navigation.
          if (file === 'index.html') {
            assert.equal(await page.locator('.walk-entry').getAttribute('href'),'neighbourhood.html#walks');
            await page.evaluate(() => {
              const scene = document.getElementById('breakfast');
              const y = document.body.classList.contains('bk-static')
                ? window.pageTop(document.getElementById('neighMap'))
                : window.pageTop(scene) + 0.96*(scene.offsetHeight-innerHeight);
              if (window.__lenis) window.__lenis.scrollTo(y,{immediate:true});
              else window.scrollTo(0,y);
            });
          } else await page.locator('#neighMap').scrollIntoViewIfNeeded();
          await page.waitForFunction(() => window.L &&
            document.querySelector('#neighMap.leaflet-container') &&
            Array.from(document.styleSheets).some(sheet => sheet.href?.endsWith('/leaflet.css')));
        }
        if (file === 'neighbourhood.html') {
          const links = page.locator('#walks .line');
          const pins = page.locator('#walks .pin:not(.hotel)');
          const rows = page.locator('#walks details');
          for (let i=0;i<6;i++) {
            assert.equal(await links.count(),6);
            await pins.nth(i).hover();
            assert.equal(await page.locator('#walks .ink').textContent(),await pins.nth(i).getAttribute('aria-label'));
            assert(await links.nth(i).evaluate(a=>a.classList.contains('previewing')));
            await (i%2 ? links : pins).nth(i).press('Enter');
            await rows.first().waitFor();
            assert.equal(await rows.count(),4);
            assert.equal(await pins.count(),4);
            const url = new URL(await page.locator('#walks .actions a').first().getAttribute('href'));
            assert.equal(url.searchParams.get('travelmode'),'walking');
            assert.equal(url.searchParams.get('waypoints').split('|').length,3);
            assert.equal(url.searchParams.get('origin'),'47.49957,19.05877');
            assert.equal(new URL(page.url()).searchParams.get('walk'),
              await page.evaluate(i=>window.storiesWalks[i].id,i));
            await page.locator('#walks .row a').press('Enter');
          }
          await page.locator('#walks .row button').press('Enter');
          assert.equal(await rows.count(),24);
          await page.selectOption('#walks select','gem');
          assert.equal(await rows.count(),6);
          await rows.last().locator('summary').press('Enter');
          assert(await rows.last().locator('p').isVisible());
          assert.equal(new URL(page.url()).searchParams.get('places'),'gem');
        }
        if (file === 'rooms.html') {
          const open = page.locator('.gallery-open');
          assert.equal(await open.count(), 34);
          await open.first().press('Enter');
          const dialog = page.locator('#gallery');
          await dialog.waitFor();
          await page.keyboard.press('ArrowLeft');
          assert.equal(await dialog.locator('.gallery-count').textContent(), '06 / 06');
          await dialog.locator('.gallery-next').click();
          await page.waitForFunction(() => document.querySelector('#gallery img')?.naturalWidth > 0);
          assert.equal(await dialog.locator('.gallery-count').textContent(), '01 / 06');
          await dialog.locator('.gallery-zoom').click();
          assert.equal(await dialog.locator('.gallery-zoom').getAttribute('aria-pressed'),'true');
          await page.keyboard.press('Escape');
          await page.waitForFunction(() => document.activeElement.matches('.gallery-open'));
          assert(!await dialog.isVisible());
        }
        if (file === 'faqs.html') {
          await page.locator('.faq-nav-item').last().click();
          await page.waitForFunction(() => location.hash === '#booking' && document.activeElement.id === 'booking');
          const q = page.locator('#booking .faq-q').first();
          await q.press('Enter');
          assert.equal(await q.getAttribute('aria-expanded'),'true');
        }
        if (file === '404.html') {
          await page.goto(base+'missing/path/');
          assert(await page.evaluate(() => !!window.gsap && document.querySelector('.nf-links a').pathname === '/index.html'));
        }
      } catch (e) { throw new Error(url+' '+width+' '+e.message+' '+errors.join(', ')); }
    }
  }
  await page.close();
  assert.deepEqual(errors, []);
}

(async () => {
  const server = spawn('python3',['-u','-c',`
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
ThreadingHTTPServer.request_queue_size = 128
with ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory='Ver3')) as server:
    print('port', server.server_port)
    server.serve_forever()
`],{stdio:['ignore','pipe','ignore']});
  try {
    const [line] = await once(server.stdout,'data');
    const base = 'http://127.0.0.1:'+line.toString().match(/port (\d+)/)[1]+'/';
    for (const name of (process.argv.length>2 ? process.argv.slice(2) : ['chrome','firefox','webkit'])) {
      const browser = await engines[name].launch({ timeout: 30000, channel: name === 'chrome' ? 'chrome' : undefined });
      try {
        await Promise.all([check(browser,base,375,'reduce'),check(browser,base,1366,'no-preference')]);
        console.log(name, 'passed desktop and mobile');
      } finally { await browser.close(); }
    }
  } finally { server.kill(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
