// Blog posts written in the admin dashboard (Admin > Posts). They are stored in the AUTH KV
// namespace and served by this Worker at /blog/<slug>/, with the same page design as the static
// articles (an existing article is used as the page shell). Published posts are also added to the
// blog index (/blog/), sitemap.xml and the RSS feed (/blog/feed.xml). Photos are kept in KV too
// and served at /blog-media/<id>.<ext>.

export const SITE = 'https://abachedev.com';
const SHELL = '/blog/prix-site-web-maroc/'; // static article whose header, menu and footer are reused
export const CATEGORIES = {
  guides: 'Guides & prix', ecommerce: 'E-commerce', villes: 'Villes', beaute: 'Spa & beauté', sante: 'Santé & dentaire',
  finance: 'Comptabilité', traduction: 'Traduction', etudes: 'Études à l’étranger',
};
const SERVICE_FOR = { ecommerce: ['boutique-en-ligne', 'Boutiques en ligne'], guides: ['referencement-seo', 'Référencement SEO'] };
const EVERGREEN = [
  ['/blog/prix-site-web-maroc/', 'Combien coûte un site web au Maroc en 2026 ?', 'Guides & prix'],
  ['/blog/google-business-profile-guide-entreprise-maroc/', 'Google Business Profile : le guide pour les entreprises au Maroc', 'Guides & prix'],
  ['/blog/referencement-local-google-casablanca-rabat-marrakech/', 'Référencement local Google à Casablanca, Rabat et Marrakech', 'Guides & prix'],
];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MEDIA_TYPES = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/png': 'png' };

export const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = (h) => String(h || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
export const slugify = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, '-').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80).replace(/-+$/, '');
export const wordCount = (h) => strip(h).split(' ').filter(Boolean).length;
const frDate = (iso) => { const d = new Date(iso); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`; };

// ---------- HTML cleaning: only simple article formatting survives ----------
const ALLOWED = { h2: [], h3: [], p: [], ul: [], ol: [], li: [], strong: [], b: [], em: [], i: [], u: [], blockquote: [], br: [], a: ['href'], img: ['src', 'alt'] };
export function sanitize(html) {
  let s = String(html || '').slice(0, 200000)
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|template|noscript|svg|math|textarea|select|button|form|head|title)\b[\s\S]*?<\/\1\s*>/gi, '');
  s = s.replace(/<\/?([a-zA-Z][a-zA-Z0-9]*)\b([^>]*)>|<|>/g, (m, tag, attrs) => {
    if (!tag) return m === '<' ? '&lt;' : '&gt;';
    tag = tag.toLowerCase();
    if (tag === 'div') tag = 'p';
    if (tag === 'h1') tag = 'h2';
    if (tag === 'h4' || tag === 'h5' || tag === 'h6') tag = 'h3';
    if (!(tag in ALLOWED)) return '';
    if (m[1] === '/') return tag === 'br' || tag === 'img' ? '' : `</${tag}>`;
    let out = '', external = false;
    for (const name of ALLOWED[tag]) {
      const am = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`, 'i').exec(attrs || '');
      if (!am) continue;
      const v = (am[1] != null ? am[1] : am[2]).replace(/&amp;/g, '&').trim();
      if (name === 'href') {
        if (!/^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(v)) continue;
        external = /^https?:\/\//i.test(v) && !/^https:\/\/(www\.)?abachedev\.com(\/|$)/i.test(v);
      }
      if (name === 'src' && !/^\/blog-media\/[\w.-]+$/.test(v)) return '';
      out += ` ${name}="${esc(v)}"`;
    }
    if (tag === 'a') return `<a${out}${external ? ' target="_blank" rel="noopener"' : ''}>`;
    if (tag === 'img') return /src=/.test(out) ? `<img${out} loading="lazy" decoding="async">` : '';
    return `<${tag}${out}>`;
  });
  return s.replace(/<p>(\s|&nbsp;|<br>)*<\/p>/g, '').replace(/(<br>\s*){3,}/g, '<br><br>').trim();
}
// ids on h2 headings, for the table of contents
function withIds(body) {
  const used = new Set(), toc = [];
  const html = body.replace(/<h2>([\s\S]*?)<\/h2>/g, (m, inner) => {
    let id = slugify(strip(inner)) || 'section', n = 2;
    while (used.has(id)) id = `${slugify(strip(inner))}-${n++}`;
    used.add(id); toc.push([id, strip(inner)]);
    return `<h2 id="${id}">${inner}</h2>`;
  });
  return { html, toc };
}

// ---------- storage ----------
export const postMeta = (p) => ({ title: p.title.slice(0, 200), description: p.description.slice(0, 300), category: p.category, status: p.status, date: p.date, modified: p.modified, image: p.image || '', words: p.words || 0 });
export async function getPost(env, slug) { return /^[a-z0-9-]{1,80}$/.test(slug) && env.AUTH ? env.AUTH.get('post:' + slug, 'json') : null; }
export async function listPosts(env, onlyPublished) {
  if (!env.AUTH) return [];
  const out = [];
  let cursor;
  do {
    const r = await env.AUTH.list({ prefix: 'post:', cursor });
    r.keys.forEach((k) => out.push({ slug: k.name.slice(5), ...(k.metadata || {}) }));
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
  const now = new Date().toISOString();
  return out.filter((p) => !onlyPublished || (p.status === 'publish' && p.date <= now)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

// ---------- page ----------
let shellCache = null;
async function shell(env, origin) {
  if (shellCache) return shellCache;
  const src = await (await env.ASSETS.fetch(new Request(origin + SHELL))).text();
  const headEnd = src.indexOf('<script type="application/ld+json">');
  const ldEnd = src.indexOf('</script>', headEnd) + 9;
  const mainStart = src.indexOf('<main id="main">'), mainEnd = src.indexOf('</main>') + 7;
  shellCache = { head: src.slice(0, headEnd), mid: src.slice(ldEnd, mainStart), tail: src.slice(mainEnd) };
  return shellCache;
}

export async function renderPost(env, origin, p, { preview = false } = {}) {
  const s = await shell(env, origin);
  const path = `/blog/${p.slug}/`, url = SITE + path;
  const cat = CATEGORIES[p.category] || 'Guides & prix';
  const image = p.image ? SITE + p.image : SITE + '/assets/og-image-fr.png';
  const { html: body, toc } = withIds(p.body);
  const faq = (p.faq || []).filter((f) => f.q && f.a);
  const words = wordCount(p.body) + faq.reduce((n, f) => n + wordCount(f.q + ' ' + f.a), 0);
  const minutes = Math.max(1, Math.round(words / 200));
  const title = p.seoTitle || p.title;
  const rep = (str, re, v) => str.replace(re, (m, a) => a + v);
  let head = s.head;
  head = head.replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`);
  head = rep(head, /(<meta name="description" content=")[^"]*/, esc(p.description));
  head = rep(head, /(<link rel="canonical" href=")[^"]*/, url);
  head = head.replace(/  <link rel="alternate" hreflang="ar"[^\n]*\n/, '');
  head = head.replace(/(hreflang="(?:fr|x-default)" href=")[^"]*/g, (m, a) => a + url);
  head = rep(head, /(<meta property="og:url" content=")[^"]*/, url);
  head = head.replace(/(<meta (?:property="og|name="twitter):title" content=")[^"]*/g, (m, a) => a + esc(title));
  head = head.replace(/(<meta (?:property="og|name="twitter):description" content=")[^"]*/g, (m, a) => a + esc(p.description));
  head = head.replace(/(<meta (?:property="og|name="twitter):image" content=")[^"]*/g, (m, a) => a + image);
  if (preview) head = head.replace('<meta name="robots"', '<meta name="x-robots"').replace('<head>', '<head>\n  <meta name="robots" content="noindex, nofollow">');
  const graph = [
    { '@type': 'BlogPosting', '@id': url + '#article', headline: p.title.slice(0, 110), description: p.description, url, mainEntityOfPage: url,
      datePublished: p.date.slice(0, 10), dateModified: (p.modified || p.date).slice(0, 10), inLanguage: 'fr', articleSection: cat, wordCount: words, image,
      author: { '@type': 'Organization', name: 'AbacheDev', url: SITE + '/' }, publisher: { '@id': SITE + '/#business' } },
    { '@type': 'BreadcrumbList', itemListElement: [['Accueil', '/'], ['Blog', '/blog/'], [p.title, path]].map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + u })) },
  ];
  if (faq.length) graph.push({ '@type': 'FAQPage', mainEntity: faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) });
  const ld = `<script type="application/ld+json">\n${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c')}\n  </script>`;
  const mid = s.mid.split(SHELL).join(path).split('/ar' + path).join('/ar/blog/');
  const others = (await listPosts(env, true)).filter((x) => x.slug !== p.slug).slice(0, 3).map((x) => [`/blog/${x.slug}/`, x.title, CATEGORIES[x.category] || '']);
  const related = others.concat(EVERGREEN.filter(([u]) => u !== path)).slice(0, 3);
  const [svc, svcName] = SERVICE_FOR[p.category] || ['design-site-web', 'Design de site web'];
  const tocItems = toc.concat(faq.length ? [['questions-frequentes', 'Questions fréquentes']] : []);
  const main = `<main id="main">
    <div class="page page-text" data-page="blog">
      ${preview ? '<p style="background:#fef3c7;padding:10px 14px;border-radius:6px;margin:90px auto 0;max-width:760px;font:600 14px/1.4 system-ui">Aperçu : seule une personne connectée au tableau de bord voit cette page.' + (p.status === 'publish' ? '' : ' Article non publié.') + '</p>' : ''}
      <article class="t-page b-post">
        <nav class="b-crumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a> <span aria-hidden="true">›</span> <a href="/blog/">Blog</a> <span aria-hidden="true">›</span> <span>${esc(cat)}</span></nav>
        <header class="t-head">
          <p class="x-kicker">${esc(cat)}</p>
          <h1 class="t-title">${esc(p.title)}</h1>
          ${p.lead ? `<p class="t-lead">${esc(p.lead)}</p>` : ''}
          <p class="t-updated">Publié le <time datetime="${p.date.slice(0, 10)}">${frDate(p.date)}</time>${p.modified && p.modified.slice(0, 10) > p.date.slice(0, 10) ? ` · mis à jour le <time datetime="${p.modified.slice(0, 10)}">${frDate(p.modified)}</time>` : ''} · ${minutes} min de lecture</p>
        </header>
        ${p.image ? `<figure class="cs-cover"><img src="${esc(p.image)}" alt="${esc(p.imageAlt || p.title)}" width="1200" height="630" fetchpriority="high" decoding="async"></figure>` : ''}
        ${tocItems.length >= 3 ? `<nav class="b-toc" aria-labelledby="toc-title">
          <p id="toc-title" class="b-toc-title">Sommaire</p>
          <ol>${tocItems.map(([id, t]) => `<li><a href="#${id}">${esc(t)}</a></li>`).join('')}</ol>
        </nav>` : ''}
        <div class="t-body">
${body}
${faq.length ? `<h2 id="questions-frequentes">Questions fréquentes</h2>\n${faq.map((f) => `<details class="b-faq"><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('\n')}` : ''}
        </div>
        <aside class="t-cta" aria-labelledby="t-cta-title">
          <h2 id="t-cta-title">Un site qui vous apporte des clients</h2>
          <p>Devis gratuit et réponse sous 24 heures. Découvrez aussi le service <a href="/services/${svc}/">${svcName}</a> et nos <a href="/realisations/">réalisations</a>.</p>
          <div class="t-cta-links"><a class="s-link" href="/#contact">Demander un devis gratuit <span aria-hidden="true">→</span></a><a class="s-link" href="https://wa.me/212677047171" target="_blank" rel="noopener">WhatsApp : +212 677-047171</a><a class="s-link" href="https://calendar.app.google/FvTdcwMwyfeJ1rA77" target="_blank" rel="noopener">Réserver un appel <span aria-hidden="true">↗</span></a></div>
        </aside>
        <section class="b-related" aria-labelledby="rel-title">
          <h2 id="rel-title">À lire aussi</h2>
          <ul class="b-grid">
          ${related.map(([u, t, c]) => `<li class="b-card"><p class="b-card-cat">${esc(c)}</p><h3 class="b-card-title"><a href="${u}">${esc(t)}</a></h3></li>`).join('\n          ')}
          </ul>
        </section>
      </article>
    </div>
  </main>`;
  return head + ld + mid + main + s.tail;
}

const card = (p) => `<li class="b-card" data-cat="${esc(p.category)}" data-text="${esc((p.title + ' ' + p.description).toLowerCase())}"><p class="b-card-cat">${esc(CATEGORIES[p.category] || '')}</p><h2 class="b-card-title"><a href="/blog/${p.slug}/">${esc(p.title)}</a></h2><p class="b-card-desc">${esc(p.description)}</p><p class="b-card-meta">${Math.max(1, Math.round((p.words || 0) / 200))} min de lecture</p></li>`;
const htmlHeaders = { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=60' };

// ---------- public routes ----------
export async function handleBlog(request, env, url) {
  const p = url.pathname;
  if (p.startsWith('/blog-media/')) return media(env, p);
  if (p === '/sitemap.xml') return sitemap(request, env);
  if (p === '/blog/feed.xml') return feed(request, env);
  if (p === '/blog/' || p === '/blog/index.html') return blogIndex(request, env);
  const res = await env.ASSETS.fetch(request);
  if (res.status !== 404 || request.method !== 'GET') return res;
  const m = /^\/blog\/([a-z0-9-]{1,80})\/?$/.exec(p);
  const post = m && (await getPost(env, m[1]));
  if (!post || post.status !== 'publish' || post.date > new Date().toISOString()) return res;
  if (!p.endsWith('/')) return Response.redirect(url.origin + p + '/', 301);
  return new Response(await renderPost(env, url.origin, post), { headers: htmlHeaders });
}

async function blogIndex(request, env) {
  const res = await env.ASSETS.fetch(request);
  const posts = res.ok ? await listPosts(env, true) : [];
  if (!posts.length) return res;
  const cats = new Set(posts.map((x) => x.category));
  return new HTMLRewriter()
    .on('ul.b-grid', { element(el) { el.prepend(posts.map(card).join('\n'), { html: true }); } })
    .on('.b-chip[data-cat="villes"]', { element(el) { if (cats.has('ecommerce')) el.before('<button type="button" class="b-chip" data-cat="ecommerce" aria-pressed="false">E-commerce</button>', { html: true }); } })
    .transform(new Response(res.body, { status: res.status, headers: { ...Object.fromEntries(res.headers), 'cache-control': 'public, max-age=60' } }));
}

async function sitemap(request, env) {
  const res = await env.ASSETS.fetch(request);
  const posts = res.ok ? await listPosts(env, true) : [];
  if (!posts.length) return res;
  const xml = (await res.text()).replace('</urlset>', posts.map((x) => `  <url>\n    <loc>${SITE}/blog/${x.slug}/</loc>\n    <lastmod>${(x.modified || x.date).slice(0, 10)}</lastmod>\n${x.image ? `    <image:image><image:loc>${SITE}${esc(x.image)}</image:loc></image:image>\n` : ''}  </url>\n`).join('') + '</urlset>');
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

async function feed(request, env) {
  const res = await env.ASSETS.fetch(request);
  const posts = res.ok ? await listPosts(env, true) : [];
  if (!posts.length) return res;
  const items = posts.map((x) => `    <item><title>${esc(x.title)}</title><link>${SITE}/blog/${x.slug}/</link><guid>${SITE}/blog/${x.slug}/</guid><description>${esc(x.description)}</description><category>${esc(CATEGORIES[x.category] || '')}</category><pubDate>${new Date(x.date).toUTCString()}</pubDate></item>\n`).join('');
  const xml = (await res.text()).replace(/(\s*)<item>/, (m) => '\n' + items + m.replace(/^\n/, ''));
  return new Response(xml, { headers: { 'content-type': res.headers.get('content-type') || 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

async function media(env, path) {
  const m = /^\/blog-media\/([a-z0-9]{8,40})\.(webp|jpg|png)$/.exec(path);
  if (!m || !env.AUTH) return new Response('Not found', { status: 404 });
  const { value, metadata } = await env.AUTH.getWithMetadata('media:' + m[1], 'arrayBuffer');
  if (!value) return new Response('Not found', { status: 404 });
  return new Response(value, { headers: { 'content-type': (metadata && metadata.type) || 'image/webp', 'cache-control': 'public, max-age=31536000, immutable', 'x-content-type-options': 'nosniff' } });
}

// ---------- admin API (called from admin.js behind the login) ----------
export async function adminPosts(request, env, url, json) {
  if (request.method === 'GET') {
    const slug = url.searchParams.get('slug');
    if (slug) { const p = await getPost(env, slug); return p ? json(p) : json({ error: 'Not found.' }, 404); }
    return json({ posts: await listPosts(env, false), categories: CATEGORIES });
  }
  if (request.method !== 'POST') return json({ error: 'Method not allowed.' }, 405);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'Invalid request.' }, 400); }
  if (b.action === 'delete') {
    if (!/^[a-z0-9-]{1,80}$/.test(b.slug || '')) return json({ error: 'Not found.' }, 404);
    await env.AUTH.delete('post:' + b.slug);
    return json({ ok: true });
  }
  const clip = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);
  const old = b.original ? await getPost(env, b.original) : null;
  const slug = old ? old.slug : slugify(b.slug || b.title);
  if (!slug) return json({ error: 'Add a title first.' }, 400);
  if (!old) {
    if (await getPost(env, slug)) return json({ error: `The address /blog/${slug}/ is already used by another post. Change the address.` }, 409);
    const st = await env.ASSETS.fetch(new Request(url.origin + `/blog/${slug}/`));
    if (st.status === 200) return json({ error: `The address /blog/${slug}/ is already used by an existing article. Change the address.` }, 409);
  }
  const title = clip(b.title, 200);
  if (!title) return json({ error: 'The title is required.' }, 400);
  const body = sanitize(b.body);
  const now = new Date().toISOString();
  let date = old && old.status === 'publish' ? old.date : now;
  if (/^\d{4}-\d{2}-\d{2}$/.test(b.date || '')) date = b.date === (old && old.date.slice(0, 10)) ? old.date : b.date + 'T09:00:00.000Z';
  const post = {
    slug, title, seoTitle: clip(b.seoTitle, 80), lead: clip(b.lead, 400), description: clip(b.description, 300),
    category: CATEGORIES[b.category] ? b.category : 'guides', keyword: clip(b.keyword, 80),
    body, faq: (Array.isArray(b.faq) ? b.faq : []).slice(0, 12).map((f) => ({ q: clip(f && f.q, 300), a: clip(f && f.a, 1500) })).filter((f) => f.q && f.a),
    image: /^\/blog-media\/[a-z0-9]{8,40}\.(webp|jpg|png)$/.test(b.image || '') ? b.image : '', imageAlt: clip(b.imageAlt, 200),
    status: b.status === 'publish' ? 'publish' : 'draft', date, modified: now, words: wordCount(body),
  };
  await env.AUTH.put('post:' + slug, JSON.stringify(post), { metadata: postMeta(post) });
  return json({ ok: true, slug, post });
}

export async function adminMedia(request, env, json) {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (+(request.headers.get('content-length') || 0) > 4500000) return json({ error: 'The photo is too large (3 MB at most).' }, 413);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'Invalid request.' }, 400); }
  const m = /^data:(image\/(?:webp|jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(String(b.data || ''));
  if (!m) return json({ error: 'Use a WebP, JPEG or PNG photo.' }, 400);
  const bytes = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0));
  if (bytes.length > 3000000) return json({ error: 'The photo is too large (3 MB at most).' }, 413);
  const id = Array.from(crypto.getRandomValues(new Uint8Array(10)), (x) => x.toString(16).padStart(2, '0')).join('');
  await env.AUTH.put('media:' + id, bytes, { metadata: { type: m[1], size: bytes.length, date: new Date().toISOString() } });
  return json({ ok: true, url: `/blog-media/${id}.${MEDIA_TYPES[m[1]]}` });
}
