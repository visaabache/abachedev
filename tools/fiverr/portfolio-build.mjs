// Renders the Fiverr portfolio images (3 per project). Usage: node tools/fiverr/portfolio-build.mjs [site ...]
import { createRequire } from 'node:module';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = new URL('../../', import.meta.url);
const out = new URL('marketing/fiverr/portfolio/', root);
mkdirSync(out, { recursive: true });
const b64 = (p) => readFileSync(new URL(p, root)).toString('base64');
const src = (s, k) => new URL(`tools/fiverr/portfolio/${s}-${k}.jpg`, root);
const img = (s, k) => `data:image/jpeg;base64,${readFileSync(src(s, k)).toString('base64')}`;
const P = {
  khachija: { a: '#d9a441', t: ['Moroccan cosmetics, sold in Germany', 'Online store in German, English and Arabic'], i: 'A catalogue made for the German market', m: ['Easy to buy from on a phone', 'Three languages, with right-to-left Arabic'] },
  abolux: { a: '#ff7a3d', t: ['A store for everyday shopping', 'Arabic, French and English, with cash on delivery'], i: 'Clear categories, search and sorting', m: ['Built for mobile shoppers', 'From product page to order in four fields'] },
  bonluxe: { a: '#d6b36a', t: ['A premium look for an online store', 'Arabic, French and English, with cash on delivery'], i: 'A refined catalogue, simple to browse', m: ['One brand, three languages', 'The same premium feel on every phone'] },
  cabinet: { x: 480, a: '#d6b36a', t: ['A law firm website in Arabic', 'Calm, clear and made to build trust'], i: 'A legal blog that answers real questions', m: ['Arabic that reads right to left', 'Comfortable to read on a phone'] },
  visaabache: { a: '#67e8f9', t: ['A visa assistance platform', 'Public site, client area and back office'], i: 'A guide for each destination', m: ['Applications made simpler', 'French, Arabic and English'] },
  korapulse: { a: '#4ade80', t: ['A football news website', 'English, French and Arabic'], i: 'Sections by competition', m: ['News that reads well on a phone', 'Three languages, with right-to-left Arabic'] },
  shophani: { a: '#f0906a', t: ['A light, fast online store', 'Arabic, French and English, with cash on delivery'], i: 'A simple catalogue, quick to browse', m: ['Made for phones first', 'Three languages, with right-to-left Arabic'] },
  waslagoo: { a: '#67e8f9', t: ['Travel eSIM guides for Morocco', 'French and English'], i: 'Practical guides for travellers', m: ['Made to be read on the go', 'Clear answers before and after landing'] },
};
const css = `*{box-sizing:border-box;margin:0}body{width:1280px;height:769px;position:relative;overflow:hidden;background:#0b1020;color:#fff;font-family:Inter,sans-serif}
.logo{position:absolute;left:64px;top:56px;width:52px}h1{letter-spacing:-.03em;line-height:1.08;font-weight:800;text-wrap:balance}p{line-height:1.4;color:#c3cbe0;text-wrap:balance}
.bar{width:56px;height:5px;border-radius:3px;background:var(--a);margin-bottom:24px}.side{position:absolute;left:64px;top:50%;transform:translateY(-50%);width:400px}.side h1{font-size:52px}.side p{margin-top:20px;font-size:24px}
.shot{position:absolute;overflow:hidden;border-radius:14px;box-shadow:0 24px 60px #000a}.shot img{display:block;width:100%}.phone{position:absolute;overflow:hidden;border-radius:30px;border:7px solid #1c2338;background:#1c2338;box-shadow:0 24px 60px #000c}.phone img{display:block;width:100%;border-radius:23px}
/* existing cover, cropped to leave out the address bar and the chat button */
.cover{position:absolute;left:90px;top:262px;width:1100px;height:403px;border-radius:16px;box-shadow:0 24px 60px #000a;background-size:1100px auto;background-position:0 -108px}.head{position:absolute;left:150px;top:56px}.head h1{font-size:52px}.head p{font-size:25px;margin-top:12px}
.top{position:absolute;left:150px;right:64px;top:62px}.top h1{font-size:36px}`;
const phone = (s, k, x, y, w) => `<div class="phone" style="left:${x}px;top:${y}px;width:${w}px"><img src="${img(s, k)}"></div>`;
const only = process.argv.slice(2);
const browser = await chromium.launch();
await Promise.all(Object.entries(P).filter(([s]) => !only.length || only.includes(s)).map(async ([s, t]) => {
  const captured = ['d1', 'd2', 'm1', 'm2', 'm3'].every((k) => existsSync(src(s, k)));
  const page = await browser.newPage({ viewport: { width: 1280, height: 769 }, deviceScaleFactor: 2 });
  const side = ([h, p]) => `<div class="side"><div class="bar"></div><h1>${h}</h1><p>${p}</p></div>`;
  const bodies = !captured ? [
    `<div class="head"><h1>${t.t[0]}</h1><p>${t.t[1]}</p></div><div class="cover" style="background-image:url(data:image/webp;base64,${b64(`assets/clients/cover-${s}.webp`)})"></div>`,
  ] : [
    side(t.t) + `<div class="shot" style="left:500px;top:134px;width:716px"><img src="${img(s, 'd1')}"></div>` + phone(s, 'm1', t.x ?? 1040, 318, 196),
    `<div class="top"><h1>${t.i}</h1></div><div class="shot" style="left:140px;top:140px;width:1000px;height:629px;border-radius:14px 14px 0 0"><img src="${img(s, 'd2')}"></div>`,
    side(t.m) + phone(s, 'm1', 500, 130, 226) + phone(s, 'm2', 745, 176, 226) + phone(s, 'm3', 990, 130, 226),
  ];
  for (const [n, body] of bodies.entries()) {
    await page.setContent(`<html lang="en"><style>${css}</style><body style="--a:${t.a}"><img class="logo" src="data:image/svg+xml;base64,${b64('assets/logo-mark.svg')}">${body}</body></html>`);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: new URL(`${s}-${n + 1}.jpg`, out).pathname, type: 'jpeg', quality: 88 });
  }
  console.log('built', s);
}));
await browser.close();
