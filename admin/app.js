/* AbacheDev admin dashboard: same schema as the KoraPulse admin (admin bar, side menu, hash routes,
   WordPress-style boxes), with the pages AbacheDev needs: Dashboard, Leads (a small CRM fed by the
   contact form), SEO (a check of every page in the sitemap), Portfolio and Settings.
   All data comes from /admin/api/* behind the login; nothing is stored in the browser. */
(function () {
  "use strict";
  const app = document.getElementById("app");
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const I = (d) => `<svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const icons = {
    dash: I('<path d="M3 14a7 7 0 1114 0"/><path d="M10 14l3.5-4.5"/><circle cx="10" cy="14" r="1.2" fill="currentColor"/>'),
    user: I('<circle cx="10" cy="7" r="3.5"/><path d="M3.5 17c.8-3.3 3.4-5 6.5-5s5.7 1.7 6.5 5"/>'),
    gear: I('<path d="M4 6h8M15 6h1M4 14h1M8 14h8"/><circle cx="13.5" cy="6" r="1.8"/><circle cx="6.5" cy="14" r="1.8"/>'),
    home: I('<path d="M3 9l7-6 7 6v8H3z"/><path d="M8 17v-5h4v5"/>'),
    menu: I('<path d="M3 5h14M3 10h14M3 15h14"/>'),
    link: I('<path d="M8.5 11.5a3.5 3.5 0 005 0l2.5-2.5a3.5 3.5 0 00-5-5l-1 1M11.5 8.5a3.5 3.5 0 00-5 0L4 11a3.5 3.5 0 005 5l1-1"/>'),
    download: I('<path d="M10 3v10M6 9l4 4 4-4M3 13v4h14v-4"/>'),
    star: I('<path d="M10 3l2.2 4.5 4.8.7-3.5 3.4.8 4.9L10 14.2l-4.3 2.3.8-4.9L3 8.2l4.8-.7z"/>'),
    page: I('<path d="M5 2h7l4 4v12H5z"/><path d="M12 2v4h4M8 10h5M8 13h5"/>'),
    mail: I('<rect x="2.5" y="4.5" width="15" height="11" rx="1.5"/><path d="M3 5.5l7 5.5 7-5.5"/>'),
    pen: I('<path d="M13.5 3.5l3 3L7 16H4v-3z"/><path d="M11.5 5.5l3 3"/>'),
    plus: I('<path d="M10 4v12M4 10h12"/>'),
    search: I('<circle cx="9" cy="9" r="5.5"/><path d="M13 13l4 4"/>'),
  };
  const STATUS = { new: "New", contacted: "Contacted", quote: "Quote sent", won: "Won", lost: "Lost" };
  const PKG_VALUE = { starter: 2990, business: 4990, ecommerce: 7990 };
  const pkgValue = (p) => { const k = String(p || "").toLowerCase().replace(/[^a-z]/g, ""); return PKG_VALUE[k] || PKG_VALUE[Object.keys(PKG_VALUE).find((x) => k.includes(x))] || 0; };
  const fmtDate = (iso) => { const d = new Date(iso); return isNaN(d) ? "" : d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) + " " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }); };
  const dh = (n) => (n || 0).toLocaleString("fr-FR").replace(/\u202f/g, " ") + " DH";
  const badge = (s) => `<span class="st st-${esc(s)}">${esc(STATUS[s] || s)}</span>`;
  const waNum = (p) => { let d = String(p || "").replace(/\D/g, ""); if (d.startsWith("00")) d = d.slice(2); if (d.startsWith("0") && d.length === 10) d = "212" + d.slice(1); return d.length >= 9 ? d : ""; };

  // ---------------- API ----------------
  async function api(path, body) {
    const r = await fetch("/admin/api/" + path, body ? { method: "POST", headers: { "content-type": "application/json" }, credentials: "same-origin", body: JSON.stringify(body) } : { credentials: "same-origin" });
    if (r.status === 401) { location.href = "/admin/login?next=" + encodeURIComponent(location.pathname + location.hash); throw new Error("login"); }
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || r.statusText);
    return d;
  }
  let me = null, leads = null, flash = null, dirty = false, restoring = false, currentHash = location.hash;
  window.addEventListener("beforeunload", (e) => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
  const loadLeads = async (force) => { if (!leads || force) leads = (await api("leads")).leads || []; return leads; };

  // ---------------- shell ----------------
  const MENU = [
    { id: "dashboard", label: "Dashboard", icon: "dash", href: "#/dashboard" },
    { sep: 1 },
    { id: "posts", label: "Posts", icon: "pen", href: "#/posts" },
    { id: "leads", label: "Leads", icon: "mail", href: "#/leads", badge: () => (leads || []).filter((l) => l.status === "new").length },
    { id: "seo", label: "SEO", icon: "search", href: "#/seo" },
    { id: "portfolio", label: "Portfolio", icon: "star", href: "#/portfolio" },
    { sep: 1 },
    { id: "settings", label: "Settings", icon: "gear", href: "#/settings" },
  ];
  const route = () => { const h = location.hash.replace(/^#\/?/, ""); const [path, q] = h.split("?"); const parts = path.split("/").filter(Boolean); return { name: parts[0] || "dashboard", parts, q: new URLSearchParams(q || "") }; };
  const pageHead = (title, extra = "") => `<div class="page-head"><h1>${esc(title)}</h1>${extra}</div>`;

  function shell(active, html) {
    const nb = (leads || []).filter((l) => l.status === "new").length;
    return `
      <div class="adminbar" role="navigation" aria-label="Toolbar">
        <button class="ab-menu-btn" data-act="menu-toggle" aria-label="Menu">${icons.menu}</button>
        <a class="ab-logo" href="#/dashboard" aria-label="Dashboard"><img src="/assets/favicon.svg" width="20" height="20" alt=""></a>
        <a href="/" target="_blank" rel="noopener">${icons.home}<span class="ab-hide-sm">AbacheDev</span></a>
        <a href="#/leads?status=new" aria-label="${nb} new leads">${icons.mail}<span class="ab-count ${nb ? "hot" : ""}">${nb}</span></a>
        <div class="ab-right">
          <a href="#/settings" class="ab-hide-sm">Hello, ${esc(me ? me.user : "")} <span class="avatar-sm">${esc((me ? me.user : "?")[0].toUpperCase())}</span></a>
          <a href="/admin/logout">Log Out</a>
        </div>
      </div>
      <nav class="sidemenu" aria-label="Main menu"><ul>
        ${MENU.map((m) => {
          if (m.sep) return '<li class="menu-sep"></li>';
          const b = m.badge ? m.badge() : 0;
          return `<li class="menu-top ${m.id === active ? "current" : ""}"><a href="${m.href}">${icons[m.icon]}<span>${esc(m.label)}</span>${b ? `<span class="menu-badge">${b}</span>` : ""}</a></li>`;
        }).join("")}
      </ul></nav>
      <main class="wpcontent" id="wpbody"><div class="wrap">
        ${flash ? `<div class="notice notice-${flash.type}"><p>${esc(flash.text)}</p><button class="notice-dismiss" data-act="dismiss" aria-label="Dismiss">×</button></div>` : ""}
        ${html}
        <p class="footer-note"><span>AbacheDev dashboard</span><span><a href="/" target="_blank" rel="noopener">abachedev.com</a></span></p>
      </div></main>`;
  }

  async function render() {
    const r = route();
    document.body.classList.remove("menu-open");
    const pages = { dashboard, posts: postsPage, post: postEditor, leads: leadsPage, lead: leadPage, seo: seoPage, portfolio, settings };
    const fn = pages[r.name] || dashboard;
    if (restoring) { restoring = false; return; }
    if (dirty && location.hash !== currentHash && !confirm("Leave without saving your changes?")) { restoring = true; location.hash = currentHash; return; }
    dirty = false; currentHash = location.hash;
    app.innerHTML = shell(r.name === "lead" ? "leads" : r.name === "post" ? "posts" : r.name, `<p>Loading…</p>`);
    try {
      if (!me) me = await api("me");
      const pg = await fn(r);
      document.title = `${pg.title} ‹ AbacheDev — Admin`;
      app.innerHTML = shell(pg.menu || r.name, pg.html);
      flash = null;
      if (pg.after) pg.after();
    } catch (e) {
      if (e.message !== "login") app.innerHTML = shell(r.name, `<div class="notice notice-error"><p>${esc(e.message)}</p></div>`);
    }
  }

  // ---------------- Dashboard ----------------
  async function dashboard() {
    const L = await loadLeads(true);
    const now = Date.now(), month = new Date(); month.setDate(1); month.setHours(0, 0, 0, 0);
    const count = (s) => L.filter((l) => l.status === s).length;
    const won = count("won"), closed = won + count("lost");
    const open = L.filter((l) => ["new", "contacted", "quote"].includes(l.status));
    const thisMonth = L.filter((l) => new Date(l.date) >= month).length;
    const week = L.filter((l) => now - new Date(l.date) < 7 * 864e5).length;
    const pipeline = open.reduce((s, l) => s + pkgValue(l.package), 0);
    const max = Math.max(1, ...Object.keys(STATUS).map(count));
    const html = `
      ${pageHead("Dashboard")}
      <div class="kpis">
        <div class="kpi"><b>${L.length}</b><span>Leads in total</span></div>
        <div class="kpi"><b>${count("new")}</b><span>New, to answer</span></div>
        <div class="kpi"><b>${week}</b><span>Last 7 days</span></div>
        <div class="kpi"><b>${thisMonth}</b><span>This month</span></div>
        <div class="kpi"><b>${won}</b><span>Clients won</span></div>
        <div class="kpi"><b>${closed ? Math.round((won / closed) * 100) + "%" : "–"}</b><span>Win rate</span></div>
        <div class="kpi"><b>${dh(pipeline)}</b><span>Open pipeline (by package)</span></div>
      </div>
      <div class="dash-cols">
        <div>
          <section class="postbox"><h2>Latest leads <a href="#/leads" style="font-weight:400;font-size:13px">All leads</a></h2><div class="inside">
            ${L.length ? `<table class="list-table"><tbody>${L.slice(0, 6).map((l) => `<tr><td><a href="#/lead/${encodeURIComponent(l.id)}"><b>${esc(l.name || "(no name)")}</b></a><br><span class="description">${esc(l.preview || "")}</span></td><td>${badge(l.status)}</td><td class="date-col">${esc(fmtDate(l.date))}</td></tr>`).join("")}</tbody></table>`
              : `<p>No leads yet. Every message sent with the contact form on abachedev.com appears here (it still reaches your inbox through Formspree too).</p>`}
          </div></section>
          <section class="postbox"><h2>Pipeline</h2><div class="inside funnel">
            ${Object.keys(STATUS).map((s) => `<div class="bar-row"><span>${badge(s)}</span><span class="bar" style="width:${(count(s) / max) * 100}%"></span><b>${count(s)}</b></div>`).join("")}
          </div></section>
        </div>
        <div>
          <section class="postbox"><h2>Get more clients from Google</h2><div class="inside"><ol class="check-list">
            <li><b>Google Search Console</b>: add abachedev.com, then submit <code>sitemap.xml</code>. <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Open</a></li>
            <li><b>Google Business Profile</b>: complete it (category "Web designer", services, photos of your work, weekly post). <a href="https://business.google.com/" target="_blank" rel="noopener">Open</a></li>
            <li><b>Reviews</b>: ask every past client for a Google review. Reviews are the first local ranking factor.</li>
            <li><b>Backlinks</b>: put "Site réalisé par AbacheDev" in the footer of each client site, linking to its case study.</li>
            <li><b>New pages</b>: request indexing of <code>/realisations/</code> in Search Console after each deploy.</li>
          </ol></div></section>
          <section class="postbox"><h2>Tools</h2><div class="inside"><div class="links-grid">
            <a href="https://analytics.google.com/" target="_blank" rel="noopener">Google Analytics<small>Visitors, WhatsApp clicks, bookings</small></a>
            <a href="https://search.google.com/search-console" target="_blank" rel="noopener">Search Console<small>Google searches and indexing</small></a>
            <a href="https://ads.google.com/" target="_blank" rel="noopener">Google Ads<small>Campaigns and conversions</small></a>
            <a href="https://tagmanager.google.com/" target="_blank" rel="noopener">Tag Manager<small>GTM-ML5X64CG</small></a>
            <a href="https://dash.cloudflare.com/" target="_blank" rel="noopener">Cloudflare<small>Hosting, DNS, email routing</small></a>
            <a href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fabachedev.com%2F" target="_blank" rel="noopener">PageSpeed<small>Speed test of the homepage</small></a>
          </div></div></section>
        </div>
      </div>`;
    return { title: "Dashboard", html };
  }

  // ---------------- Posts ----------------
  const slugify = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80).replace(/-+$/, "");
  const textOf = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.textContent.replace(/\s+/g, " ").trim(); };
  let CATS = {};
  async function postsPage(r) {
    const d = await api("posts"); CATS = d.categories;
    const now = new Date().toISOString();
    const st = (p) => p.status !== "publish" ? '<span class="st st-lost">Draft</span>' : p.date > now ? '<span class="st st-quote">Scheduled</span>' : '<span class="st st-won">Published</span>';
    const filter = r.q.get("status") || "";
    const list = d.posts.filter((p) => !filter || (filter === "draft" ? p.status !== "publish" : p.status === "publish"));
    const html = `
      ${pageHead("Posts", `<a class="page-title-action button" href="#/post/new">${icons.plus} Add New Post</a>`)}
      <p class="description">Articles written here go live at <code>abachedev.com/blog/…</code> as soon as you publish, with no deploy. They are added to the blog page, the sitemap and the RSS feed. The 46 older articles are files in the code and are not listed here.</p>
      <ul class="subsubsub"><li><a href="#/posts" class="${filter ? "" : "current"}">All <span class="count">(${d.posts.length})</span></a></li><li><a href="#/posts?status=publish" class="${filter === "publish" ? "current" : ""}">Published <span class="count">(${d.posts.filter((p) => p.status === "publish").length})</span></a></li><li><a href="#/posts?status=draft" class="${filter === "draft" ? "current" : ""}">Drafts <span class="count">(${d.posts.filter((p) => p.status !== "publish").length})</span></a></li></ul>
      <table class="list-table" style="margin-top:10px"><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Words</th><th>Date</th></tr></thead><tbody>
      ${list.length ? list.map((p) => `<tr>
        <td><a href="#/post/${encodeURIComponent(p.slug)}"><b>${esc(p.title)}</b></a>
          <div class="row-actions"><span><a href="#/post/${encodeURIComponent(p.slug)}">Edit</a></span> | <span><a href="${p.status === "publish" && p.date <= now ? "/blog/" + esc(p.slug) + "/" : "/admin/preview/" + esc(p.slug)}" target="_blank" rel="noopener">${p.status === "publish" && p.date <= now ? "View" : "Preview"}</a></span> | <span><button type="button" class="button-link delete" data-del="${esc(p.slug)}">Delete</button></span></div></td>
        <td>${esc(CATS[p.category] || p.category)}</td><td>${st(p)}</td><td>${p.words || 0}</td><td class="date-col">${esc(fmtDate(p.date))}</td></tr>`).join("") : `<tr><td colspan="5">No posts yet. <a href="#/post/new">Write your first post</a>.</td></tr>`}
      </tbody></table>`;
    const after = () => $$("[data-del]").forEach((b) => b.addEventListener("click", async () => {
      if (!confirm("Delete this post for good? Its page will disappear from the site.")) return;
      await api("posts", { action: "delete", slug: b.dataset.del }); flash = { type: "success", text: "Post deleted." }; render();
    }));
    return { title: "Posts", html, after };
  }

  async function resizeImage(file) {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error("This file is not a photo we can read.")); i.src = URL.createObjectURL(file); });
    const scale = Math.min(1, 1600 / img.naturalWidth);
    const c = document.createElement("canvas"); c.width = Math.round(img.naturalWidth * scale); c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    let data = c.toDataURL("image/webp", 0.82);
    if (!data.startsWith("data:image/webp")) data = c.toDataURL("image/jpeg", 0.85);
    return data;
  }
  async function upload(file) { return (await api("media", { data: await resizeImage(file) })).url; }

  async function postEditor(r) {
    const slugParam = decodeURIComponent(r.parts[1] || "new");
    const isNew = slugParam === "new";
    if (!Object.keys(CATS).length) CATS = (await api("posts")).categories;
    const P = isNew ? { title: "", lead: "", description: "", category: "guides", keyword: "", body: "", faq: [], image: "", imageAlt: "", status: "draft", date: new Date().toISOString(), seoTitle: "" } : await api("posts?slug=" + encodeURIComponent(slugParam));
    const live = !isNew && P.status === "publish";
    const tb = (cmd, label, title, val) => `<button type="button" class="ed-btn" data-cmd="${cmd}"${val ? ` data-val="${val}"` : ""} title="${title}">${label}</button>`;
    const html = `
      ${pageHead(isNew ? "Add New Post" : "Edit Post", isNew ? "" : `<a class="page-title-action button" href="#/post/new">${icons.plus} Add New</a>`)}
      <form data-form="post" class="edit-cols">
        <div>
          <input class="title-input" name="title" placeholder="Add title" value="${esc(P.title)}" aria-label="Title" required>
          <p class="permalink">Address: <code>abachedev.com/blog/</code>${isNew ? `<input name="slug" value="" placeholder="filled from the title" aria-label="Address" size="40">` : `<code>${esc(P.slug)}/</code> <span class="description">(fixed after the first save, so links never break)</span>`}</p>
          <p><label for="pl"><b>Introduction</b> <span class="description">(shown under the title, 1–3 sentences)</span></label><textarea id="pl" name="lead" rows="2" class="large-text">${esc(P.lead || "")}</textarea></p>
          <div class="editor">
            <div class="editor-tools" role="toolbar" aria-label="Formatting">
              ${tb("formatBlock", "H2", "Section heading", "h2")}${tb("formatBlock", "H3", "Sub-heading", "h3")}${tb("formatBlock", "¶", "Paragraph", "p")}
              <span class="ed-sep"></span>${tb("bold", "<b>B</b>", "Bold")}${tb("italic", "<i>I</i>", "Italic")}
              <span class="ed-sep"></span>${tb("insertUnorderedList", "• List", "Bullet list")}${tb("insertOrderedList", "1. List", "Numbered list")}${tb("formatBlock", "❝", "Quote", "blockquote")}
              <span class="ed-sep"></span>${tb("link", "Link", "Add a link (select text first)")}${tb("unlink", "Unlink", "Remove link")}
              <label class="ed-btn" title="Insert a photo">Photo<input type="file" accept="image/*" hidden data-body-img></label>
            </div>
            <div class="ed-area" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Article text">${P.body || "<p></p>"}</div>
          </div>
          <p class="description">Tip: use H2 for each main section (they build the table of contents). Pasted text keeps headings, lists, bold and links; other formatting is removed when saving.</p>
          <section class="postbox" style="margin-top:16px"><h2>Questions fréquentes (FAQ) <button type="button" class="button" data-act="faq-add">${icons.plus} Add question</button></h2><div class="inside" id="faq">
            ${(P.faq || []).map((f) => faqRow(f)).join("")}
            <p class="description">2 to 5 questions that clients really ask. Google can show them under your result.</p>
          </div></section>
        </div>
        <div>
          <section class="postbox"><h2>Publish</h2><div class="inside">
            <p>Status: <b>${live ? (P.date > new Date().toISOString() ? "Scheduled" : "Published") : "Draft"}</b></p>
            <p><label for="pd">Publish date</label><br><input id="pd" type="date" name="date" value="${esc(P.date.slice(0, 10))}"></p>
            <p class="mini-actions"><button type="button" class="button" data-save="draft">${live ? "Switch to draft" : "Save draft"}</button> ${isNew ? "" : `<a class="button" href="/admin/preview/${esc(P.slug)}" target="_blank" rel="noopener">Preview</a>`}</p>
            <p><button type="button" class="button button-primary button-large" data-save="publish">${live ? "Update" : "Publish"}</button>
            ${live ? ` <a href="/blog/${esc(P.slug)}/" target="_blank" rel="noopener">View post ↗</a>` : ""}</p>
            ${isNew ? "" : `<p><button type="button" class="button-link delete" data-act="post-del">Delete post</button></p>`}
          </div></section>
          <section class="postbox"><h2>Category</h2><div class="inside"><select name="category" class="large-text">${Object.entries(CATS).map(([k, v]) => `<option value="${k}" ${k === P.category ? "selected" : ""}>${esc(v)}</option>`).join("")}</select></div></section>
          <section class="postbox"><h2>Featured image</h2><div class="inside">
            <div id="cover">${P.image ? `<img src="${esc(P.image)}" alt="" style="width:100%;height:auto;border-radius:3px">` : '<p class="description">Optional. Shown at the top of the article and when the link is shared (1200×630 works best).</p>'}</div>
            <input type="hidden" name="image" value="${esc(P.image || "")}">
            <p><label class="button">${P.image ? "Change" : "Upload"} photo<input type="file" accept="image/*" hidden data-cover></label> ${P.image ? '<button type="button" class="button-link delete" data-act="cover-del">Remove</button>' : ""}</p>
            <p><label for="pa">Photo description (alt)</label><input id="pa" name="imageAlt" class="large-text" value="${esc(P.imageAlt || "")}" placeholder="What the photo shows"></p>
          </div></section>
          <section class="postbox"><h2>SEO (Google)</h2><div class="inside">
            <p><label for="pk"><b>Main keyword</b></label><input id="pk" name="keyword" class="large-text" value="${esc(P.keyword || "")}" placeholder="e.g. site web restaurant Maroc"></p>
            <p><label for="pt"><b>Google title</b> <span class="description">(optional, else the title)</span></label><input id="pt" name="seoTitle" class="large-text" maxlength="80" value="${esc(P.seoTitle || "")}"></p>
            <p><label for="pm"><b>Google description</b></label><textarea id="pm" name="description" rows="3" class="large-text" maxlength="300">${esc(P.description || "")}</textarea></p>
            <div class="serp" id="serp"></div>
            <ul class="seo-checks" id="checks"></ul>
          </div></section>
        </div>
      </form>`;
    const after = () => {
      const f = $('[data-form="post"]'), area = $(".ed-area");
      try { document.execCommand("defaultParagraphSeparator", false, "p"); } catch (e) {}
      const mark = () => { dirty = true; seo(); };
      f.addEventListener("input", mark);
      area.addEventListener("input", mark);
      // paste: keep structure (headings, lists, bold, links), drop styles; plain text becomes paragraphs
      area.addEventListener("paste", (e) => {
        const h = e.clipboardData.getData("text/html"), t = e.clipboardData.getData("text/plain");
        e.preventDefault();
        let clean;
        if (h) {
          const d = document.createElement("div"); d.innerHTML = h;
          d.querySelectorAll("script,style,meta,link,svg,img,iframe").forEach((x) => x.remove());
          d.querySelectorAll("*").forEach((el) => { for (const a of Array.from(el.attributes)) if (!(el.tagName === "A" && a.name === "href")) el.removeAttribute(a.name); });
          d.querySelectorAll("span,font,section,article,header,footer,main").forEach((el) => el.replaceWith(...el.childNodes));
          d.querySelectorAll("h1").forEach((el) => { const n = document.createElement("h2"); n.innerHTML = el.innerHTML; el.replaceWith(n); });
          clean = d.innerHTML;
        } else clean = t.split(/\n{2,}|\r\n\r\n/).map((para) => `<p>${esc(para).replace(/\n/g, "<br>")}</p>`).join("");
        document.execCommand("insertHTML", false, clean);
      });
      $$(".ed-btn[data-cmd]").forEach((b) => b.addEventListener("mousedown", (e) => e.preventDefault()));
      $$(".ed-btn[data-cmd]").forEach((b) => b.addEventListener("click", () => {
        area.focus();
        const cmd = b.dataset.cmd;
        if (cmd === "link") { const u = prompt("Link address (https://… or /services/… for a page of your site):", "/"); if (u) document.execCommand("createLink", false, u.trim()); }
        else if (cmd === "formatBlock") document.execCommand("formatBlock", false, "<" + b.dataset.val + ">");
        else document.execCommand(cmd, false, null);
        mark();
      }));
      $("[data-body-img]").addEventListener("change", async (e) => {
        const file = e.target.files[0]; if (!file) return;
        const sel = window.getSelection(), range = sel.rangeCount && area.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
        try { const url = await upload(file); const alt = prompt("Describe the photo in a few words (for Google and accessibility):", "") || ""; area.focus(); if (range) { sel.removeAllRanges(); sel.addRange(range); }
          document.execCommand("insertHTML", false, `<img src="${url}" alt="${esc(alt)}">`); mark(); } catch (err) { alert(err.message); }
        e.target.value = "";
      });
      $("[data-cover]").addEventListener("change", async (e) => {
        const file = e.target.files[0]; if (!file) return;
        try { const url = await upload(file); f.image.value = url; $("#cover").innerHTML = `<img src="${url}" alt="" style="width:100%;height:auto;border-radius:3px">`; if (!f.imageAlt.value) f.imageAlt.value = f.title.value; mark(); } catch (err) { alert(err.message); }
      });
      const cd = $('[data-act="cover-del"]'); if (cd) cd.addEventListener("click", () => { f.image.value = ""; $("#cover").innerHTML = '<p class="description">No photo.</p>'; mark(); });
      $('[data-act="faq-add"]').addEventListener("click", () => { $("#faq").insertAdjacentHTML("beforeend", faqRow({ q: "", a: "" })); mark(); });
      $("#faq").addEventListener("click", (e) => { if (e.target.closest("[data-faq-del]")) { e.target.closest(".faq-row").remove(); mark(); } });
      const del = $('[data-act="post-del"]'); if (del) del.addEventListener("click", async () => {
        if (!confirm("Delete this post for good? Its page will disappear from the site.")) return;
        await api("posts", { action: "delete", slug: P.slug }); dirty = false; flash = { type: "success", text: "Post deleted." }; location.hash = "#/posts";
      });
      $$("[data-save]").forEach((b) => b.addEventListener("click", async () => {
        if (!f.title.value.trim()) { alert("Add a title first."); f.title.focus(); return; }
        const mode = b.dataset.save;
        if (mode === "publish" && !f.description.value.trim()) { alert("Write the Google description first (SEO box): it is the text people see under your result."); f.description.focus(); return; }
        b.disabled = true;
        try {
          const d = await api("posts", {
            original: isNew ? "" : P.slug, slug: isNew ? f.slug.value : "", title: f.title.value, lead: f.lead.value, body: area.innerHTML,
            description: f.description.value, seoTitle: f.seoTitle.value, keyword: f.keyword.value, category: f.category.value, date: f.date.value,
            image: f.image.value, imageAlt: f.imageAlt.value, status: mode,
            faq: $$(".faq-row").map((row) => ({ q: $("input", row).value, a: $("textarea", row).value })),
          });
          dirty = false;
          flash = { type: "success", text: mode === "publish" ? `Post ${live ? "updated" : "published"}: abachedev.com/blog/${d.slug}/ . Ask Google to index it in Search Console (URL inspection).` : "Draft saved." };
          if (isNew) location.hash = "#/post/" + d.slug; else render();
        } catch (err) { alert(err.message); b.disabled = false; }
      }));
      function seo() {
        const title = f.seoTitle.value.trim() || f.title.value.trim(), desc = f.description.value.trim(), kw = f.keyword.value.trim().toLowerCase();
        const slug = isNew ? slugify(f.slug.value || f.title.value) : P.slug;
        if (isNew) f.slug.placeholder = slugify(f.title.value) || "filled from the title";
        $("#serp").innerHTML = `<p class="serp-url">abachedev.com › blog › ${esc(slug || "…")}</p><p class="serp-title">${esc(title.length > 62 ? title.slice(0, 60) + "…" : title || "Your title")}</p><p class="serp-desc">${esc(desc.length > 158 ? desc.slice(0, 156) + "…" : desc || "Your Google description")}</p>`;
        const text = textOf(area.innerHTML), words = text.split(" ").filter(Boolean).length;
        const h2 = area.querySelectorAll("h2").length, links = Array.from(area.querySelectorAll("a[href]")), internal = links.filter((a) => /^\/|abachedev\.com/.test(a.getAttribute("href"))).length;
        const faqN = $$(".faq-row").filter((row) => $("input", row).value.trim()).length;
        const c = [
          [title.length >= 30 && title.length <= 62, `Google title: ${title.length} characters (30–62)`],
          [desc.length >= 110 && desc.length <= 160, `Google description: ${desc.length} characters (110–160)`],
          [!!kw, "Main keyword chosen"],
          [!!kw && title.toLowerCase().includes(kw), "Keyword in the title"],
          [!!kw && desc.toLowerCase().includes(kw), "Keyword in the description"],
          [!!kw && text.toLowerCase().slice(0, 600).includes(kw), "Keyword in the first paragraph"],
          [words >= 700, `Length: ${words} words (700+ ranks better)`],
          [h2 >= 3, `${h2} section headings H2 (3+)`],
          [internal >= 2, `${internal} links to your own pages (2+: services, prices, case studies)`],
          [faqN >= 2, `${faqN} FAQ questions (2+)`],
          [!!f.image.value, "Featured image"],
        ];
        $("#checks").innerHTML = c.map(([ok, t]) => `<li class="${ok ? "seo-ok" : "seo-warn"}">${ok ? "✓" : "○"} <span>${esc(t)}</span></li>`).join("");
      }
      seo();
    };
    return { title: isNew ? "Add New Post" : P.title, menu: "posts", html, after };
  }
  const faqRow = (f) => `<div class="faq-row"><p><input class="large-text" placeholder="Question" value="${esc(f.q)}" aria-label="Question"></p><p><textarea class="large-text" rows="2" placeholder="Answer" aria-label="Answer">${esc(f.a)}</textarea></p><p><button type="button" class="button-link delete" data-faq-del>Remove</button></p></div>`;

  // ---------------- Leads ----------------
  async function leadsPage(r) {
    const L = await loadLeads(true);
    const status = r.q.get("status") || "", s = (r.q.get("s") || "").toLowerCase();
    const list = L.filter((l) => (!status || l.status === status) && (!s || [l.name, l.preview, l.package].join(" ").toLowerCase().includes(s)));
    const views = [["", "All", L.length], ...Object.keys(STATUS).map((k) => [k, STATUS[k], L.filter((l) => l.status === k).length])];
    const html = `
      ${pageHead("Leads", `<button class="button" data-act="csv">${icons.download} Export CSV</button>`)}
      <ul class="subsubsub">${views.map(([k, label, n]) => `<li><a href="#/leads${k ? "?status=" + k : ""}" class="${k === status ? "current" : ""}">${label} <span class="count">(${n})</span></a></li>`).join("")}</ul>
      <form class="tablenav" data-form="search"><input type="search" name="s" value="${esc(s)}" placeholder="Search leads" aria-label="Search leads"><button class="button">Search</button>
        <span style="margin-left:auto"><select name="bulk" aria-label="Bulk action"><option value="">Bulk actions</option>${Object.keys(STATUS).map((k) => `<option value="${k}">Mark as ${STATUS[k]}</option>`).join("")}<option value="delete">Delete</option></select> <button type="button" class="button" data-act="bulk">Apply</button></span></form>
      <table class="list-table"><thead><tr><th><input type="checkbox" data-act="all" aria-label="Select all"></th><th>Name</th><th>Package</th><th>Message</th><th>Status</th><th>Contact</th><th>Date</th></tr></thead><tbody>
        ${list.length ? list.map((l) => `<tr>
          <td><input type="checkbox" class="sel" value="${esc(l.id)}" aria-label="Select"></td>
          <td><a href="#/lead/${encodeURIComponent(l.id)}"><b>${esc(l.name || "(no name)")}</b></a></td>
          <td>${esc(l.package || "–")}</td>
          <td class="wrapcell">${esc(l.preview || "")}</td>
          <td>${badge(l.status)}</td>
          <td>${l.hasPhone ? "WhatsApp " : ""}${l.hasEmail ? "Email" : ""}</td>
          <td class="date-col">${esc(fmtDate(l.date))}</td></tr>`).join("") : `<tr><td colspan="7">No leads ${status || s ? "match this filter" : "yet"}.</td></tr>`}
      </tbody></table>`;
    const after = () => {
      $('[data-form="search"]').addEventListener("submit", (e) => { e.preventDefault(); location.hash = "#/leads?" + new URLSearchParams({ ...(status && { status }), s: e.target.s.value.trim() }); });
      $('[data-act="all"]').addEventListener("change", (e) => $$(".sel").forEach((c) => (c.checked = e.target.checked)));
      $('[data-act="bulk"]').addEventListener("click", async () => {
        const ids = $$(".sel:checked").map((c) => c.value), v = $('[name="bulk"]').value;
        if (!ids.length || !v) return;
        if (v === "delete" && !confirm(`Delete ${ids.length} lead(s) for good?`)) return;
        await api("leads", v === "delete" ? { ids, action: "delete" } : { ids, status: v });
        flash = { type: "success", text: `${ids.length} lead(s) updated.` }; render();
      });
      $('[data-act="csv"]').addEventListener("click", async () => {
        const rows = [["Date", "Name", "Email", "Phone", "Package", "Status", "Value (DH)", "Message", "Notes", "Page"]];
        for (const l of list) { const d = await api("leads?id=" + encodeURIComponent(l.id)); rows.push([d.date, d.name, d.email, d.phone, d.package, STATUS[d.status] || d.status, d.value || "", d.message, d.notes, d.page]); }
        const csv = "\ufeff" + rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(";")).join("\r\n");
        const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "abachedev-leads.csv"; a.click();
      });
    };
    return { title: "Leads", html, after };
  }

  const REPLY = {
    fr: (n) => `Bonjour ${n}, merci pour votre message sur abachedev.com. Je reviens vers vous au sujet de votre projet de site web : quand êtes-vous disponible pour un court appel ?`,
    en: (n) => `Hello ${n}, thank you for your message on abachedev.com. I'm getting back to you about your website project: when are you free for a short call?`,
    ar: (n) => `مرحبا ${n}، شكرا على رسالتك عبر abachedev.com. أتواصل معك بخصوص مشروع موقعك: متى يناسبك مكالمة قصيرة؟`,
  };
  async function leadPage(r) {
    const id = decodeURIComponent(r.parts[1] || "");
    const l = await api("leads?id=" + encodeURIComponent(id));
    const first = (l.name || "").split(" ")[0];
    const wa = waNum(l.phone), msg = (REPLY[l.language] || REPLY.fr)(first);
    const html = `
      ${pageHead(l.name || "(no name)", `<a class="page-title-action button" href="#/leads">← All leads</a>`)}
      <div class="dash-cols">
        <div>
          <section class="postbox"><h2>Message</h2><div class="inside">
            <p class="lead-msg">${esc(l.message)}</p>
            <table class="form-table"><tbody>
              <tr><th>Package</th><td>${esc(l.package || "–")}${pkgValue(l.package) ? ` <span class="description">(${dh(pkgValue(l.package))})</span>` : ""}</td></tr>
              <tr><th>Email</th><td>${l.email ? `<a href="mailto:${esc(l.email)}?subject=${encodeURIComponent("Votre projet de site web – AbacheDev")}&body=${encodeURIComponent(msg)}">${esc(l.email)}</a>` : "–"}</td></tr>
              <tr><th>Phone</th><td>${esc(l.phone || "–")} ${wa ? `<a class="button button-primary" href="https://wa.me/${wa}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Reply on WhatsApp</a>` : ""}</td></tr>
              <tr><th>Received</th><td>${esc(fmtDate(l.date))}${l.country ? " · " + esc(l.country) : ""} · language ${esc(l.language)}</td></tr>
              <tr><th>Sent from</th><td class="wrapcell">${l.page ? `<a href="${esc(l.page)}" target="_blank" rel="noopener">${esc(l.page)}</a>` : "–"}</td></tr>
            </tbody></table>
          </div></section>
        </div>
        <div>
          <section class="postbox"><h2>Follow-up</h2><div class="inside">
            <form data-form="lead">
              <p><label for="ls"><b>Status</b></label><br><select id="ls" name="status">${Object.keys(STATUS).map((k) => `<option value="${k}" ${k === l.status ? "selected" : ""}>${STATUS[k]}</option>`).join("")}</select></p>
              <p><label for="lv"><b>Deal value (DH)</b></label><br><input id="lv" name="value" type="number" min="0" step="10" class="regular-text" value="${esc(l.value != null ? l.value : pkgValue(l.package) || "")}"></p>
              <p><label for="ln"><b>Notes</b></label><br><textarea id="ln" name="notes" rows="6" class="large-text" placeholder="Call on Monday, sent quote…">${esc(l.notes || "")}</textarea></p>
              <p><button class="button button-primary">Save</button> <button type="button" class="button-link delete" data-act="del">Delete lead</button></p>
            </form>
            ${(l.history || []).length ? `<h3 style="margin-top:14px;font-size:13px">History</h3><ul>${l.history.slice().reverse().map((h) => `<li>${esc(fmtDate(h.date))}: ${esc(STATUS[h.from] || h.from)} → ${esc(STATUS[h.to] || h.to)}</li>`).join("")}</ul>` : ""}
          </div></section>
        </div>
      </div>`;
    const after = () => {
      $('[data-form="lead"]').addEventListener("submit", async (e) => {
        e.preventDefault(); const f = e.target;
        await api("leads", { id, status: f.status.value, notes: f.notes.value, value: f.value.value === "" ? undefined : Number(f.value.value) });
        leads = null; flash = { type: "success", text: "Lead saved." }; render();
      });
      $('[data-act="del"]').addEventListener("click", async () => {
        if (!confirm("Delete this lead for good?")) return;
        await api("leads", { id, action: "delete" }); leads = null; flash = { type: "success", text: "Lead deleted." }; location.hash = "#/leads";
      });
    };
    return { title: l.name || "Lead", menu: "leads", html, after };
  }

  // ---------------- SEO ----------------
  let seoResults = null;
  function audit(url, doc, text) {
    const issues = [], warn = [];
    const title = (doc.querySelector("title") || {}).textContent || "";
    const desc = (doc.querySelector('meta[name="description"]') || { getAttribute: () => "" }).getAttribute("content") || "";
    const h1 = doc.querySelectorAll("h1").length;
    const canon = (doc.querySelector('link[rel="canonical"]') || { getAttribute: () => "" }).getAttribute("href") || "";
    const robots = (doc.querySelector('meta[name="robots"]') || { getAttribute: () => "" }).getAttribute("content") || "";
    const ld = Array.from(doc.querySelectorAll('script[type="application/ld+json"]')).map((s) => { try { return JSON.parse(s.textContent); } catch (e) { issues.push("Broken structured data (JSON-LD)"); return null; } }).filter(Boolean);
    const types = new Set(); const walk = (o) => { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (o["@type"]) [].concat(o["@type"]).forEach((t) => types.add(t)); Object.values(o).forEach(walk); } }; walk(ld);
    const noAlt = Array.from(doc.querySelectorAll("img")).filter((i) => !i.hasAttribute("alt")).length;
    const main = doc.querySelector("main") || doc.body;
    main.querySelectorAll("script,style").forEach((x) => x.remove());
    const words = (main.textContent || "").split(/\s+/).filter(Boolean).length;
    const internal = Array.from(main.querySelectorAll("a[href]")).filter((a) => /^\/(?!\/)|^https:\/\/abachedev\.com/.test(a.getAttribute("href"))).length;
    if (!title) issues.push("No title"); else if (title.length > 65) warn.push(`Title long (${title.length})`); else if (title.length < 25) warn.push(`Title short (${title.length})`);
    if (!desc) issues.push("No meta description"); else if (desc.length > 165) warn.push(`Description long (${desc.length})`); else if (desc.length < 80) warn.push(`Description short (${desc.length})`);
    if (h1 !== 1) issues.push(`${h1} H1 headings`);
    if (!canon) issues.push("No canonical"); else if (canon !== url) warn.push("Canonical points elsewhere");
    if (/noindex/i.test(robots)) issues.push("noindex");
    if (!types.size) warn.push("No structured data");
    if (noAlt) warn.push(`${noAlt} image(s) without alt`);
    if (words < 300) warn.push(`Thin content (${words} words)`);
    if (internal < 3) warn.push("Few internal links");
    const score = Math.max(0, 100 - issues.length * 25 - warn.length * 8);
    return { url, title, desc, words, internal, types: Array.from(types).filter((t) => !["ListItem", "Answer", "PostalAddress", "ContactPoint", "Country", "Offer", "UnitPriceSpecification"].includes(t)), issues, warn, score };
  }
  async function runAudit(progress) {
    const sm = await (await fetch("/sitemap.xml", { cache: "no-store" })).text();
    const urls = Array.from(new DOMParser().parseFromString(sm, "application/xml").querySelectorAll("url > loc")).map((n) => n.textContent.trim());
    const out = []; let i = 0;
    const worker = async () => {
      while (i < urls.length) {
        const url = urls[i++];
        try {
          const r = await fetch(new URL(url).pathname, { cache: "no-store" });
          const t = (await r.text()).replace(/\son[a-z]+="[^"]*"/gi, ""); // inert copy: no inline handlers
          out.push(r.ok ? audit(url, new DOMParser().parseFromString(t, "text/html"), t) : { url, issues: [`HTTP ${r.status}`], warn: [], score: 0, types: [] });
        } catch (e) { out.push({ url, issues: ["Could not load"], warn: [], score: 0, types: [] }); }
        progress(out.length, urls.length);
      }
    };
    await Promise.all([1, 2, 3, 4, 5, 6].map(worker));
    return out.sort((a, b) => a.score - b.score || a.url.localeCompare(b.url));
  }
  async function seoPage(r) {
    const onlyIssues = r.q.get("show") === "issues";
    const R = seoResults;
    const avg = R ? Math.round(R.reduce((s, x) => s + x.score, 0) / R.length) : 0;
    const rows = R ? R.filter((x) => !onlyIssues || x.issues.length || x.warn.length) : [];
    const html = `
      ${pageHead("SEO", `<button class="button button-primary" data-act="audit">${R ? "Run again" : "Check every page"}</button>`)}
      <p class="description">Reads <code>sitemap.xml</code>, then checks each page: title and description length, one H1, canonical, structured data, image alt texts, amount of text and internal links. It runs in your browser and changes nothing.</p>
      <p id="prog" class="description"></p>
      ${R ? `<div class="kpis">
          <div class="kpi"><b>${R.length}</b><span>Pages in the sitemap</span></div>
          <div class="kpi"><b class="${avg >= 85 ? "seo-ok" : avg >= 65 ? "seo-warn" : "seo-bad"}">${avg}/100</b><span>Average score</span></div>
          <div class="kpi"><b>${R.filter((x) => x.issues.length).length}</b><span>Pages with errors</span></div>
          <div class="kpi"><b>${R.filter((x) => x.warn.length).length}</b><span>Pages with warnings</span></div>
        </div>
        <ul class="subsubsub"><li><a href="#/seo" class="${onlyIssues ? "" : "current"}">All</a></li><li><a href="#/seo?show=issues" class="${onlyIssues ? "current" : ""}">Only pages to improve</a></li></ul>
        <table class="list-table" style="margin-top:10px"><thead><tr><th>Page</th><th>Score</th><th>To fix</th><th>Words</th><th>Schema</th><th>Test</th></tr></thead><tbody>
        ${rows.map((x) => { const p = new URL(x.url).pathname; return `<tr>
          <td class="wrapcell"><a href="${esc(p)}" target="_blank" rel="noopener">${esc(p)}</a><br><span class="description">${esc(x.title || "")}</span></td>
          <td><b class="${x.score >= 85 ? "seo-ok" : x.score >= 65 ? "seo-warn" : "seo-bad"}">${x.score}</b></td>
          <td>${x.issues.map((i) => `<span class="seo-bad">${esc(i)}</span>`).concat(x.warn.map((w) => `<span class="seo-warn">${esc(w)}</span>`)).join("<br>") || '<span class="seo-ok">OK</span>'}</td>
          <td>${x.words || ""}</td><td class="wrapcell">${esc((x.types || []).join(", "))}</td>
          <td><a href="https://search.google.com/test/rich-results?url=${encodeURIComponent(x.url)}" target="_blank" rel="noopener">Rich results</a><br><a href="https://pagespeed.web.dev/analysis?url=${encodeURIComponent(x.url)}" target="_blank" rel="noopener">Speed</a></td></tr>`; }).join("")}
        </tbody></table>` : ""}`;
    const after = () => $('[data-act="audit"]').addEventListener("click", async (e) => {
      e.target.disabled = true;
      seoResults = await runAudit((n, t) => { $("#prog").textContent = `Checked ${n} of ${t} pages…`; });
      render();
    });
    return { title: "SEO", html, after };
  }

  // ---------------- Portfolio ----------------
  async function portfolio() {
    const t = await (await fetch("/realisations/", { cache: "no-store" })).text();
    const doc = new DOMParser().parseFromString(t, "text/html");
    const cards = Array.from(doc.querySelectorAll(".cs-grid .cs-card a")).map((a) => ({ href: a.getAttribute("href"), name: (a.querySelector("strong") || {}).textContent, tag: (a.querySelector(".cs-card-tag") || {}).textContent, img: (a.querySelector("img") || { getAttribute: () => "" }).getAttribute("src") }));
    const html = `
      ${pageHead("Portfolio", `<a class="button" href="/realisations/" target="_blank" rel="noopener">${icons.link} View on the site</a>`)}
      <p class="description">The case studies at <code>/realisations/</code>. To add or change one, edit <code>tools/realisations/projects.py</code> and run <code>python3 tools/realisations/build.py</code>.</p>
      <table class="list-table"><thead><tr><th></th><th>Project</th><th>Sector</th><th>Case study</th></tr></thead><tbody>
        ${cards.map((c) => `<tr><td><img src="${esc(c.img)}" alt="" width="120" height="63" style="border-radius:3px"></td><td><b>${esc(c.name)}</b></td><td>${esc(c.tag)}</td><td><a href="${esc(c.href)}" target="_blank" rel="noopener">${esc(c.href)}</a></td></tr>`).join("")}
      </tbody></table>`;
    return { title: "Portfolio", html };
  }

  // ---------------- Settings ----------------
  async function settings() {
    const html = `
      ${pageHead("Settings")}
      <section class="postbox"><h2>Administrator account</h2><div class="inside">
        <p>${me.usesSecret ? "You log in with the password saved in Cloudflare (secret ADMIN_PASSWORD). Set your own here: it is kept as a salted hash, and every device is logged out." : `Password last changed on ${esc(fmtDate(me.changed))}.`}</p>
        <form data-form="pw"><table class="form-table"><tbody>
          <tr><th><label for="pu">Username</label></th><td><input id="pu" name="user" class="regular-text" value="${esc(me.user)}" autocomplete="username" required></td></tr>
          <tr><th><label for="pc">Current password</label></th><td><input id="pc" name="current" type="password" class="regular-text" autocomplete="current-password" required></td></tr>
          <tr><th><label for="pn">New password</label></th><td><input id="pn" name="password" type="password" class="regular-text" autocomplete="new-password" minlength="10" required><p class="description">At least 10 characters.</p></td></tr>
        </tbody></table><p><button class="button button-primary">Change password</button></p></form>
      </div></section>`;
    const after = () => $('[data-form="pw"]').addEventListener("submit", async (e) => {
      e.preventDefault(); const f = e.target;
      try { await api("password", { user: f.user.value.trim(), current: f.current.value, password: f.password.value }); location.href = "/admin/login?out=1"; }
      catch (err) { flash = { type: "error", text: err.message }; render(); }
    });
    return { title: "Settings", html, after };
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (!b) return;
    if (b.dataset.act === "menu-toggle") document.body.classList.toggle("menu-open");
    if (b.dataset.act === "dismiss") b.closest(".notice").remove();
  });
  window.addEventListener("hashchange", render);
  render();
})();
