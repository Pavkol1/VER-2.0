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
        if (file === 'neighbourhood.html') {
          // Wait for the lazy map before navigating away and cancelling its assets.
          await page.locator('#neighMap').scrollIntoViewIfNeeded();
          await page.waitForFunction(() => window.L &&
            document.querySelector('#neighMap.leaflet-container') &&
            Array.from(document.styleSheets).some(sheet => sheet.href?.endsWith('/leaflet.css')));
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
