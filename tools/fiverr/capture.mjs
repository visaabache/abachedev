// Captures the live sites for build.mjs, hiding chat buttons, notices and contact details.
// Usage: node tools/fiverr/capture.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const sites = {
  'abolux-ar': 'https://abolux.store/ar/', 'abolux-fr': 'https://abolux.store/fr/', 'abolux-en': 'https://abolux.store/en/',
  'bonluxe-ar': 'https://bonluxe.store/ar/', 'shophani-ar': 'https://shophani.shop/ar/',
  avocat: 'https://cabinetabache-sadik.com/', khachija: 'https://khachija-shop.de/de/',
};
const browser = await chromium.launch();
await Promise.all(Object.entries(sites).map(async ([name, url]) => {
  const page = await browser.newPage({ viewport: { width: 1360, height: 850 }, deviceScaleFactor: 1.5 });
  try {
    await page.goto(url, { waitUntil: 'load', timeout: 40000 });
    await page.waitForTimeout(4000);
    await page.evaluate(() => {
      const hide = (el) => el.style.setProperty('visibility', 'hidden', 'important');
      const all = (root) => [root, ...root.querySelectorAll('*')];
      for (const el of document.body.querySelectorAll('*')) {
        const r = el.getBoundingClientRect();
        if (getComputedStyle(el).position === 'fixed' && !(r.top <= 60 && r.width > 1000 && r.height < 250)) all(el).forEach(hide);
      }
      document.querySelectorAll('a[href^="tel:"],a[href^="mailto:"],a[href*="wa.me"],a[href*="whatsapp"]').forEach((a) => all(a).forEach(hide));
    });
    await page.screenshot({ path: new URL(`sources/${name}.jpg`, import.meta.url).pathname, type: 'jpeg', quality: 88 });
    console.log('ok', name, page.url());
  } catch (e) { console.log('FAILED', name, e.message.split('\n')[0]); }
  await page.close();
}));
await browser.close();
