// Renders the Fiverr gig images. Usage: node tools/fiverr/build.mjs
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../../', import.meta.url);
const out = new URL('marketing/fiverr/images/', root);
mkdirSync(out, { recursive: true });
const b64 = (p) => readFileSync(new URL(p, root)).toString('base64');
// Areas of the 1200x630 covers without address bars, phone numbers or chat buttons: x, y, w, h
const crops = {
  abolux: [70, 122, 806, 440], avocat: [70, 174, 800, 392],
  khachija: [72, 166, 806, 420], shophani: [72, 122, 798, 480],
};
const shot = (name, x, y, w, h) => {
  const [cx, cy, cw, ch] = crops[name];
  const s = Math.max(w / cw, h / ch);
  const right = name === 'avocat' ? cw * s - w : 0; // keep the Arabic side visible
  return `<div class="shot" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;background-image:url(data:image/webp;base64,${b64(`assets/clients/cover-${name}.webp`)});background-size:${1200 * s}px ${630 * s}px;background-position:${-cx * s - right}px ${-cy * s}px"></div>`;
};
const logo = `<img class="logo" src="data:image/svg+xml;base64,${b64('assets/logo-mark.svg')}">`;
const text = (h, p, w = 470) => `<div class="text" style="width:${w}px"><h1>${h}</h1><p>${p}</p></div>`;
const list = (items) => `<ol>${items.map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('')}</ol>`;
const T = {
  en: {
    a1: ['One website, three languages', 'Arabic, French and English websites'],
    a2: ['Arabic that reads right to left', 'The whole layout is mirrored, not only the text'],
    a3: ['From idea to launch', 'Four clear steps', [['Discovery', 'Your business, goals and style'], ['Design', 'A mockup you approve first'], ['Build', 'Tested on phone and desktop'], ['Launch', 'Live on your own domain']]],
    b1: ['Your store, ready to sell', 'Online stores in Arabic, French and English'],
    b2: ['Sell beyond your borders', 'Language, currency, payments and delivery'],
    b3: ['What you get', 'A complete online store', [['50 products', 'Added for you, across 10 pages'], ['3 languages', 'With right-to-left Arabic'], ['Payments', 'Tested with a full order'], ['3 months', 'Of support after launch']]],
  },
  fr: {
    a1: ['Un site, trois langues', 'Sites en français, arabe et anglais'],
    a2: ['L’arabe, de droite à gauche', 'Toute la mise en page est inversée, pas seulement le texte'],
    a3: ['De l’idée à la mise en ligne', 'Quatre étapes claires', [['Échange', 'Activité, objectifs et style'], ['Design', 'Une maquette que vous validez'], ['Développement', 'Testé sur mobile et ordinateur'], ['Mise en ligne', 'Sur votre propre domaine']]],
    b1: ['Votre boutique, prête à vendre', 'Boutiques en français, arabe et anglais'],
    b2: ['Vendez <span style="white-space:nowrap">au-delà</span> de vos frontières', 'Langue, devise, paiements et livraison'],
    b3: ['Ce que vous recevez', 'Une boutique en ligne complète', [['50 produits', 'Ajoutés pour vous, sur 10 pages'], ['3 langues', 'Avec l’arabe de droite à gauche'], ['Paiements', 'Testés avec une vraie commande'], ['3 mois', 'De support après l’ouverture']]],
  },
};
const css = `*{box-sizing:border-box;margin:0}body{width:1280px;height:769px;position:relative;overflow:hidden;background:#0b1020;color:#fff;font-family:Inter,sans-serif}
.logo{position:absolute;left:64px;top:60px;width:60px}.text{position:absolute;left:64px;top:50%;transform:translateY(-50%)}
h1{font-size:66px;line-height:1.06;letter-spacing:-.03em;font-weight:800;text-wrap:balance}p{margin-top:24px;font-size:27px;line-height:1.4;color:#c3cbe0;text-wrap:balance}
.shot{position:absolute;border-radius:14px;background-repeat:no-repeat;box-shadow:0 24px 60px #0009}
ol{position:absolute;left:610px;right:64px;top:50%;transform:translateY(-50%);list-style:none;padding:0}li{padding:27px 0;border-top:1px solid #ffffff2b}li:last-child{border-bottom:1px solid #ffffff2b}
li b{display:block;font-size:38px;letter-spacing:-.02em;color:#67e8f9}li span{display:block;margin-top:6px;font-size:25px;color:#e8ecf5}`;
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 769 }, deviceScaleFactor: 2 });
for (const [lang, t] of Object.entries(T)) {
  const pages = {
    'gig-1-image-1': text(...t.a1) + shot('khachija', 596, 44, 636, 330) + shot('avocat', 596, 394, 636, 330),
    'gig-1-image-2': text(...t.a2) + shot('avocat', 556, 204, 676, 360),
    'gig-1-image-3': text(t.a3[0], t.a3[1]) + list(t.a3[2]),
    'gig-2-image-1': text(...t.b1) + shot('abolux', 596, 44, 636, 330) + shot('shophani', 596, 394, 636, 330),
    'gig-2-image-2': text(...t.b2) + shot('khachija', 556, 160, 676, 448),
    'gig-2-image-3': text(t.b3[0], t.b3[1]) + list(t.b3[2]),
  };
  for (const [name, body] of Object.entries(pages)) {
    await page.setContent(`<html lang="${lang}"><style>${css}</style><body>${logo}${body}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: new URL(`${name}-${lang}.jpg`, out).pathname, type: 'jpeg', quality: 90 });
  }
}
await browser.close();
