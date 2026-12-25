// Captures the client sites for the Fiverr portfolio, hiding chat buttons, notices and contact details.
// visaabache.site has a robot check, so its cover comes from assets/clients/ (see portfolio-build.mjs).
// Usage: node tools/fiverr/portfolio-capture.mjs [site ...]
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
export const sites = {
  khachija: { d1: 'https://khachija-shop.de/de/', d2: 'https://khachija-shop.de/en/shop', m1: 'https://khachija-shop.de/de/', m2: 'https://khachija-shop.de/de/p/schwarze-seife-eukalyptus', m3: 'https://khachija-shop.de/ar/' },
  abolux: { d1: 'https://abolux.store/en/', d2: 'https://abolux.store/en/c/maison', m1: 'https://abolux.store/en/', m2: 'https://abolux.store/en/p/lunchbox-4in1-electric', m3: 'https://abolux.store/ar/' },
  bonluxe: { d1: 'https://bonluxe.store/en/', d2: 'https://bonluxe.store/en/c/maison', m1: 'https://bonluxe.store/fr/', m2: 'https://bonluxe.store/en/p/produit-mxkr321z', m3: 'https://bonluxe.store/ar/' },
  cabinet: { d1: 'https://cabinetabache-sadik.com/', d2: 'https://cabinetabache-sadik.com/blog', m1: 'https://cabinetabache-sadik.com/', m2: 'https://cabinetabache-sadik.com/article-creation-sarl-maroc', m3: 'https://cabinetabache-sadik.com/article-vefa' },
  korapulse: { d1: 'https://korapulse.space/?lang=en', d2: 'https://korapulse.space/category.html?c=atlas-lions', m1: 'https://korapulse.space/?lang=en', m2: 'https://korapulse.space/matches.html', m3: 'https://korapulse.space/?lang=ar' },
  waslagoo: { d1: 'https://waslagoo.com/', d2: 'https://waslagoo.com/blog/', m1: 'https://waslagoo.com/', m2: 'https://waslagoo.com/agadir-airport-esim', m3: 'https://waslagoo.com/blog/how-to-install-esim-iphone-android-morocco' },
  shophani: { d1: 'https://shophani.shop/en/', d2: 'https://shophani.shop/en/shop', m1: 'https://shophani.shop/en/', m2: 'https://shophani.shop/fr/', m3: 'https://shophani.shop/ar/' },
};
// How far down the inner page (d2) is scrolled before the capture.
const scroll = { khachija: 560, abolux: 640, bonluxe: 560, cabinet: 620, shophani: 400, korapulse: 0, waslagoo: 690 };
const out = new URL('portfolio/', import.meta.url);
mkdirSync(out, { recursive: true });
const only = process.argv.slice(2);
const jobs = Object.entries(sites).filter(([s]) => !only.length || only.includes(s)).flatMap(([s, v]) => Object.entries(v).map(([k, url]) => [s, k, url]));
const browser = await chromium.launch();
const run = async ([site, key, url]) => {
  const mobile = key[0] === 'm';
  const page = await browser.newPage(mobile ? { viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { viewport: { width: 1360, height: 850 }, deviceScaleFactor: 1.5 });
  try {
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForTimeout(3000);
    if (key === 'd2') {
      // go past the products first, so images that load on scroll are ready
      for (const y of [600, 1200, 1800, scroll[site] ?? 0]) { await page.evaluate((v) => scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(500); }
    }
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const hide = (el) => el.style.setProperty('visibility', 'hidden', 'important');
      const all = (root) => [root, ...root.querySelectorAll('*')];
      for (const el of document.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (getComputedStyle(el).position === 'fixed' && !(r.top <= 60 && r.width > innerWidth * 0.75 && r.height < 250)) all(el).forEach(hide);
      }
      document.querySelectorAll('a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"],a[href*="whatsapp"]').forEach((a) => all(a).forEach(hide));
    });
    await page.screenshot({ path: new URL(`${site}-${key}.jpg`, out).pathname, type: 'jpeg', quality: 85 });
    console.log('ok', site, key, page.url());
  } catch (e) { console.log('FAILED', site, key, e.message.split('\n')[0]); }
  await page.close();
};
for (let i = 0; i < jobs.length; i += 5) await Promise.all(jobs.slice(i, i + 5).map(run));
await browser.close();
