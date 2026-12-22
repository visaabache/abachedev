// AbacheDev admin dashboard (/admin/), built on the same schema as KoraPulse's:
// a login page, a secure session cookie, and a small JSON API behind it. Storage is the AUTH
// KV namespace (wrangler.jsonc): admin account, sessions, failed logins and the leads.
//
// Password, in order of priority:
//   1. the one set in the dashboard (Settings), kept in KV as a salted PBKDF2 hash;
//   2. otherwise the Cloudflare secret ADMIN_PASSWORD (username "admin", or ADMIN_USER).
// Forgot it? Delete the "admin" key in the KV namespace (Storage & Databases > KV)
// and log in with ADMIN_PASSWORD again.

import { adminPosts, adminMedia, getPost, renderPost } from './posts.js';

const ITERATIONS = 100000;
const MAX_FAILS = 10;            // wrong passwords allowed per IP address...
const FAIL_WINDOW = 15 * 60;     // ...in this many seconds
const COOKIE = 'ad_admin';
const SHORT = 12 * 3600;         // session: 12 hours
const LONG = 14 * 86400;         // "Keep me logged in": 14 days
const LEAD_KEEP = 3 * 365 * 86400; // leads are kept 3 years
const LEADS_PER_HOUR = 5;        // contact form messages per IP address per hour
const STATUSES = ['new', 'contacted', 'quote', 'won', 'lost'];
const enc = new TextEncoder();

const hex = (buf) => Array.from(new Uint8Array(buf), (b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array(s.match(/../g).map((h) => parseInt(h, 16)));
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const clip = (v, n) => String(v == null ? '' : v).replace(/\u0000/g, '').trim().slice(0, n);

const SECURITY = {
  'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; font-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
  'X-Frame-Options': 'DENY',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'same-origin',
  'X-Robots-Tag': 'noindex, nofollow',
  'Cache-Control': 'no-store',
};
function secure(res) {
  const out = new Response(res.body, res);
  for (const [k, v] of Object.entries(SECURITY)) out.headers.set(k, v);
  return out;
}
const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const page = (title, text, status) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
  <body style="font:16px system-ui,sans-serif;background:#f0f0f1;display:grid;place-items:center;min-height:100vh;margin:0;padding:16px;text-align:center">
  <div><h1 style="font-weight:500">${title}</h1><p>${text}</p><p><a href="/">← AbacheDev</a></p></div>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8' } });

// Changes (POST) must come from this website, as JSON: a form or script on another site cannot pass.
export function sameOrigin(request, url) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) return true;
  const site = request.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin') return false;
  if (request.headers.get('origin') !== url.origin) return false;
  return (request.headers.get('content-type') || '').toLowerCase().startsWith('application/json');
}

async function same(a, b) {
  const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(String(a))), crypto.subtle.digest('SHA-256', enc.encode(String(b)))]);
  return crypto.subtle.timingSafeEqual(x, y);
}
async function pbkdf2(password, saltHex, iterations) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations }, key, 256));
}
async function account(env) {
  const saved = await env.AUTH.get('admin', 'json');
  return saved || (env.ADMIN_PASSWORD ? { user: env.ADMIN_USER || 'admin', secret: env.ADMIN_PASSWORD } : null);
}
async function checkPassword(acc, user, pass) {
  const okUser = await same(user.toLowerCase(), acc.user.toLowerCase());
  const okPass = acc.secret != null ? await same(pass, acc.secret) : await same(await pbkdf2(pass, acc.salt, acc.iterations), acc.hash);
  return okUser && okPass;
}

// ---------- sessions: random token in an HttpOnly cookie, only its hash in KV ----------
function tokenFrom(request) {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})(?:;|$)`).exec(request.headers.get('cookie') || '');
  return m ? m[1] : null;
}
async function getSession(request, env) {
  const t = tokenFrom(request);
  if (!t) return null;
  const s = await env.AUTH.get('session:' + (await sha(t)), 'json');
  return s && s.exp > Date.now() ? s : null;
}
async function createSession(env, user, remember, https) {
  const token = hex(crypto.getRandomValues(new Uint8Array(32)));
  const ttl = remember ? LONG : SHORT;
  await env.AUTH.put('session:' + (await sha(token)), JSON.stringify({ user, exp: Date.now() + ttl * 1000 }), { expirationTtl: ttl });
  return `${COOKIE}=${token}; Path=/admin; Max-Age=${ttl}; HttpOnly; SameSite=Strict${https ? '; Secure' : ''}`;
}
async function endSession(request, env) {
  const t = tokenFrom(request);
  if (t) await env.AUTH.delete('session:' + (await sha(t)));
  return `${COOKIE}=; Path=/admin; Max-Age=0; HttpOnly; SameSite=Strict`;
}
async function endAllSessions(env) {
  let cursor;
  do {
    const r = await env.AUTH.list({ prefix: 'session:', cursor });
    for (const k of r.keys) await env.AUTH.delete(k.name);
    cursor = r.list_complete ? null : r.cursor;
  } while (cursor);
}

// ---------- leads: a copy of every contact form message (the form still goes to Formspree too) ----------
const leadMeta = (v) => ({ date: v.date, name: v.name.slice(0, 60), package: v.package.slice(0, 40), status: v.status, preview: v.message.slice(0, 120), hasPhone: !!v.phone, hasEmail: !!v.email });

export async function handleLead(request, env) {
  if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
  if (!env.AUTH) return json({ ok: true, stored: false });
  if (+(request.headers.get('content-length') || 0) > 20000) return json({ error: 'Too long.' }, 413);
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'Invalid request.' }, 400); }
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json({ error: 'Invalid request.' }, 400);
  if (b._gotcha) return json({ ok: true }); // hidden field filled in: a bot
  const lead = {
    date: new Date().toISOString(),
    name: clip(b.name, 100), email: clip(b.email, 150), phone: clip(b.phone, 40), package: clip(b.package, 60),
    message: clip(b.message, 4000), language: ['fr', 'en', 'ar'].includes(b.language) ? b.language : 'fr',
    page: clip(b.page, 300), source: clip(request.headers.get('referer'), 300), country: clip(request.cf && request.cf.country, 4),
    status: 'new', notes: '', history: [],
  };
  if (!lead.message && !lead.name) return json({ error: 'Empty.' }, 400);
  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const rk = 'leadrate:' + ip;
  const n = +(await env.AUTH.get(rk)) || 0;
  if (n >= LEADS_PER_HOUR) return json({ error: 'Too many messages.' }, 429);
  await env.AUTH.put(rk, String(n + 1), { expirationTtl: 3600 });
  const id = 'lead:' + lead.date.replace(/[-:.TZ]/g, '') + Math.random().toString(36).slice(2, 6);
  await env.AUTH.put(id, JSON.stringify(lead), { expirationTtl: LEAD_KEEP, metadata: leadMeta(lead) });
  return json({ ok: true });
}

async function adminLeads(request, env, url) {
  if (request.method === 'GET') {
    const id = url.searchParams.get('id');
    if (id) {
      if (!/^lead:[\w]+$/.test(id)) return json({ error: 'Not found.' }, 404);
      const v = await env.AUTH.get(id, 'json');
      return v ? json({ id, ...v }) : json({ error: 'Not found.' }, 404);
    }
    const out = [];
    let cursor;
    do {
      const r = await env.AUTH.list({ prefix: 'lead:', cursor });
      r.keys.forEach((k) => out.push({ id: k.name, ...(k.metadata || {}) }));
      cursor = r.list_complete ? null : r.cursor;
    } while (cursor && out.length < 5000);
    out.sort((a, b) => String(b.date).localeCompare(String(a.date)));
    return json({ leads: out });
  }
  if (request.method === 'POST') {
    let b;
    try { b = await request.json(); } catch (e) { return json({ error: 'Invalid request.' }, 400); }
    const ids = (Array.isArray(b.ids) ? b.ids : [b.id]).filter((x) => /^lead:[\w]+$/.test(String(x))).slice(0, 200);
    for (const id of ids) {
      if (b.action === 'delete') { await env.AUTH.delete(id); continue; }
      const v = await env.AUTH.get(id, 'json');
      if (!v) continue;
      if (STATUSES.includes(b.status) && b.status !== v.status) {
        v.history = (v.history || []).concat({ date: new Date().toISOString(), from: v.status, to: b.status }).slice(-30);
        v.status = b.status;
      }
      if (typeof b.notes === 'string') v.notes = clip(b.notes, 4000);
      if (typeof b.value === 'number' && b.value >= 0 && b.value < 1e7) v.value = Math.round(b.value);
      await env.AUTH.put(id, JSON.stringify(v), { expirationTtl: LEAD_KEEP, metadata: leadMeta(v) });
    }
    return json({ ok: true });
  }
  return json({ error: 'Method not allowed.' }, 405);
}

// ---------- /admin and /admin/* ----------
export async function handleAdmin(request, env, url) {
  if (!sameOrigin(request, url)) return secure(json({ error: 'Request refused.' }, 403));
  if (url.pathname === '/admin') return Response.redirect(url.origin + '/admin/', 301);
  if (!env.AUTH) return secure(page('Dashboard not set up yet', 'The AUTH storage (KV namespace) is missing. See the README: "Admin dashboard".', 503));
  const acc = await account(env);
  if (!acc) return secure(page('Dashboard locked', 'No admin password is set yet. Add the secret ADMIN_PASSWORD to this Worker in Cloudflare.', 503));

  // the login page and its files are public; everything else needs a session
  if (url.pathname === '/admin/login' || url.pathname === '/admin/login.html') {
    if (await getSession(request, env)) return Response.redirect(url.origin + '/admin/', 302);
    return secure(await env.ASSETS.fetch(new Request(url.origin + '/admin/login', request)));
  }
  if (['/admin/login.css', '/admin/login.js', '/admin/admin.css'].includes(url.pathname)) return secure(await env.ASSETS.fetch(request));

  const ip = request.headers.get('cf-connecting-ip') || 'unknown';
  const failKey = 'fails:' + ip;

  if (url.pathname === '/admin/api/login') {
    if (request.method !== 'POST') return secure(json({ error: 'Use POST.' }, 405));
    const fails = +(await env.AUTH.get(failKey)) || 0;
    if (fails >= MAX_FAILS) return secure(json({ error: 'locked', minutes: Math.round(FAIL_WINDOW / 60) }, 429));
    let b;
    try { b = await request.json(); } catch (e) { return secure(json({ error: 'invalid' }, 400)); }
    const user = String((b && b.user) || '').trim(), pass = String((b && b.pass) || '');
    if (!user || !pass || !(await checkPassword(acc, user, pass))) {
      await env.AUTH.put(failKey, String(fails + 1), { expirationTtl: FAIL_WINDOW });
      return secure(json({ error: 'wrong', left: Math.max(0, MAX_FAILS - fails - 1) }, 401));
    }
    await env.AUTH.delete(failKey);
    const cookie = await createSession(env, acc.user, !!b.remember, url.protocol === 'https:');
    return secure(json({ ok: true }, 200, { 'set-cookie': cookie }));
  }

  if (url.pathname === '/admin/logout') {
    const cookie = await endSession(request, env);
    return secure(new Response(null, { status: 302, headers: { location: url.origin + '/admin/login?out=1', 'set-cookie': cookie } }));
  }

  const session = await getSession(request, env);
  if (!session) {
    if (url.pathname.startsWith('/admin/api/')) return secure(json({ error: 'Not logged in.' }, 401));
    const next = url.pathname + url.search;
    return secure(new Response(null, { status: 302, headers: { location: url.origin + '/admin/login' + (next !== '/admin/' ? '?next=' + encodeURIComponent(next) : '') } }));
  }

  if (url.pathname === '/admin/api/me') return secure(json({ user: acc.user, changed: acc.secret == null ? acc.changed || null : null, usesSecret: acc.secret != null }));
  if (url.pathname === '/admin/api/leads') return secure(await adminLeads(request, env, url));
  if (url.pathname === '/admin/api/posts') return secure(await adminPosts(request, env, url, json));
  if (url.pathname === '/admin/api/media') return secure(await adminMedia(request, env, json));
  // preview of a post (draft or published) as visitors will see it; never indexed, no analytics
  const pv = /^\/admin\/preview\/([a-z0-9-]{1,80})$/.exec(url.pathname);
  if (pv) {
    const post = await getPost(env, pv[1]);
    if (!post) return secure(page('Not found', 'This post does not exist (yet). Save it first.', 404));
    const html = (await renderPost(env, url.origin, post, { preview: true })).replace(/<script src="\/gtm\.js[^>]*><\/script>\s*/g, '');
    return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'x-frame-options': 'DENY',
      'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-hashes' 'sha256-MhtPZXr7+LpJUY5qtMutB+qWfQtMaPccfe7QXtCcEYc='; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'self'" } });
  }

  if (url.pathname === '/admin/api/password') {
    if (request.method !== 'POST') return secure(json({ error: 'Use POST.' }, 405));
    let b;
    try { b = await request.json(); } catch (e) { return secure(json({ error: 'Invalid request.' }, 400)); }
    const user = String(b.user || '').trim(), next = String(b.password || '');
    if (!(await checkPassword(acc, acc.user, String(b.current || '')))) {
      await env.AUTH.put(failKey, String((+(await env.AUTH.get(failKey)) || 0) + 1), { expirationTtl: FAIL_WINDOW });
      return secure(json({ error: 'Your current password is incorrect.' }, 403));
    }
    if (!/^[\w.@-]{3,40}$/.test(user)) return secure(json({ error: 'The username must be 3 to 40 letters, numbers or . _ @ -' }, 400));
    if (next.length < 10) return secure(json({ error: 'The new password must be at least 10 characters.' }, 400));
    if (next.toLowerCase() === user.toLowerCase()) return secure(json({ error: 'The password cannot be the same as the username.' }, 400));
    const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
    await env.AUTH.put('admin', JSON.stringify({ user, salt, iterations: ITERATIONS, hash: await pbkdf2(next, salt, ITERATIONS), changed: new Date().toISOString() }));
    await endAllSessions(env);
    return secure(json({ ok: true, user }));
  }

  if (url.pathname.startsWith('/admin/api/')) return secure(json({ error: 'Not found.' }, 404));
  return secure(await env.ASSETS.fetch(request));
}
