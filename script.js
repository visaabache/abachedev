// ===== Site settings — edit these =====
const CONFIG = {
  // The email address that receives project inquiries.
  contactEmail: "contact@abachedev.com",
  // Formspree endpoint that receives the contact form. Formspree forwards each
  // submission to the email address set on the form in your Formspree account.
  // Leave empty to open the visitor's email app with the message pre-filled instead.
  formEndpoint: "https://formspree.io/f/xyekwdae",
  // Optional: Google Apps Script web app URL (https://script.google.com/macros/s/…/exec)
  // that saves every submission as a row in a Google Sheet — see integrations/contact-to-sheet.gs.
  sheetEndpoint: "https://script.google.com/macros/s/AKfycbw20nHg3d7CJ3KX161HAl_UhUd_s6wOjlY_frshv9nMMHhqzMmMTNWRye01WgZrf47VWQ/exec",
  // Your WhatsApp number in international format, digits only — no "+", spaces
  // or leading zeros (e.g. "212612345678" for +212 6 12 34 56 78).
  // While empty, the WhatsApp buttons take visitors to the contact form instead.
  whatsappNumber: "212677047171",
};

// ===== Translations — the page's <html lang> picks the set =====
const STRINGS = {
  en: {
    words: ["customers.", "clients.", "sales.", "attention.", "growth."],
    formInvalid: "Please fill in your name, a message, and a valid WhatsApp number or email.",
    phoneInvalid: "Please check the WhatsApp number — outside Morocco, include your country code (e.g. +33).",
    emailInvalid: "Please check the email address.",
    formSending: "Sending…",
    formSent: "Thanks! Your message was sent — I'll reply within 24 hours.",
    formError: (email) => `Something went wrong. Please email me at ${email} or message me on WhatsApp.`,
    mailSubject: (pkg) => `Website project inquiry — ${pkg}`,
    mailBody: (d) => `Name: ${d.name}\nPhone / WhatsApp: ${d.phone}\nEmail: ${d.email}\nPackage: ${d.package}\n\n${d.message}`,
    mailOpening: "Opening your email app to send the message…",
    waDefault: "Hi AbacheDev! I'm interested in a website.",
    waOpen: "Chat on WhatsApp",
    waClose: "Close WhatsApp chat",
    styleRequest: (style) => `Hi! I'd like a website in the style of your "${style}" design.`,
    suggest: "This site is also available in English.",
    suggestCta: "View in English",
    suggestClose: "Close",
    consentText: "We use Google Analytics and Google Ads cookies to measure traffic and how well our ads work.",
    consentMore: "Learn more",
    consentAccept: "Accept",
    consentDecline: "Decline",
    consentPrivacy: "/en/privacy/#cookies",
  },
  fr: {
    words: ["clients.", "ventes.", "résultats.", "contacts.", "opportunités."],
    formInvalid: "Veuillez indiquer votre nom, un message et un numéro WhatsApp ou un e-mail valide.",
    phoneInvalid: "Vérifiez le numéro WhatsApp — hors du Maroc, ajoutez l’indicatif (ex. +33).",
    emailInvalid: "Vérifiez l’adresse e-mail.",
    formSending: "Envoi en cours…",
    formSent: "Merci ! Votre message a bien été envoyé — je vous réponds sous 24 heures.",
    formError: (email) => `Une erreur est survenue. Écrivez-moi à ${email} ou sur WhatsApp.`,
    mailSubject: (pkg) => `Demande de projet de site web — ${pkg}`,
    mailBody: (d) => `Nom : ${d.name}\nTéléphone / WhatsApp : ${d.phone}\nE-mail : ${d.email}\nFormule : ${d.package}\n\n${d.message}`,
    mailOpening: "Ouverture de votre application e-mail…",
    waDefault: "Bonjour AbacheDev ! Je suis intéressé(e) par la création d'un site web.",
    waOpen: "Discuter sur WhatsApp",
    waClose: "Fermer la discussion WhatsApp",
    styleRequest: (style) => `Bonjour ! J'aimerais un site web dans le style de votre design « ${style} ».`,
    suggest: "Ce site existe aussi en français.",
    suggestCta: "Voir en français",
    suggestClose: "Fermer",
    consentText: "Nous utilisons des cookies Google Analytics et Google Ads pour mesurer l’audience du site et l’efficacité de nos annonces.",
    consentMore: "En savoir plus",
    consentAccept: "Accepter",
    consentDecline: "Refuser",
    consentPrivacy: "/confidentialite/#cookies",
  },
  ar: {
    words: ["المزيد من العملاء.", "مبيعات أكثر.", "فرصًا جديدة.", "اهتمامًا أكبر.", "نموًا مستمرًا."],
    formInvalid: "يُرجى إدخال اسمك ورسالتك، مع رقم واتساب أو بريد إلكتروني صالح.",
    phoneInvalid: "يُرجى التحقق من رقم واتساب، مع إضافة رمز الدولة إذا كنت خارج المغرب (مثل ⁦+33⁩).",
    emailInvalid: "يُرجى التحقق من البريد الإلكتروني.",
    formSending: "جارٍ الإرسال…",
    formSent: "شكرًا! تم إرسال رسالتك — سأردّ عليك خلال 24 ساعة.",
    formError: (email) => `حدث خطأ ما. راسلني على ${email} أو عبر واتساب.`,
    mailSubject: (pkg) => `استفسار عن مشروع موقع إلكتروني — ${pkg}`,
    mailBody: (d) => `الاسم: ${d.name}\nالهاتف / واتساب: ${d.phone}\nالبريد الإلكتروني: ${d.email}\nالباقة: ${d.package}\n\n${d.message}`,
    mailOpening: "جارٍ فتح تطبيق البريد الإلكتروني لإرسال الرسالة…",
    waDefault: "مرحبًا AbacheDev! أرغب في إنشاء موقع إلكتروني.",
    waOpen: "تحدّث معي على واتساب",
    waClose: "إغلاق محادثة واتساب",
    styleRequest: (style) => `مرحبًا! أرغب في موقع بأسلوب تصميم «${style}».`,
    suggest: "هذا الموقع متوفر أيضًا باللغة العربية.",
    suggestCta: "تصفّح بالعربية",
    suggestClose: "إغلاق",
    consentText: "نستعمل ملفات تعريف الارتباط من \u2066Google Analytics\u2069 و \u2066Google Ads\u2069 لقياس زيارات الموقع وفعالية إعلاناتنا.",
    consentMore: "اعرف المزيد",
    consentAccept: "قبول",
    consentDecline: "رفض",
    consentPrivacy: "/ar/privacy/#cookies",
  },
};
const PAGE_LANG = document.documentElement.lang.slice(0, 2);
const LANG = typeof STRINGS[PAGE_LANG] === "object" ? PAGE_LANG : "fr";
const T = STRINGS[LANG];

// Footer year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Contact email link
const emailLink = document.getElementById("contact-email-link");
if (emailLink) {
  emailLink.textContent = CONFIG.contactEmail;
  emailLink.href = `mailto:${CONFIG.contactEmail}`;
}

// Mobile navigation
const toggle = document.querySelector(".nav-toggle");
const nav = document.getElementById("nav");
if (toggle && nav) {
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.querySelectorAll("a").forEach((link) =>
    link.addEventListener("click", () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    })
  );
}

// Pricing buttons pre-select the package in the contact form
const packageSelect = document.getElementById("package");
document.querySelectorAll("[data-package]").forEach((btn) =>
  btn.addEventListener("click", () => {
    if (packageSelect) packageSelect.value = btn.dataset.package;
  })
);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Analytics events for Google Tag Manager (gtm.js): in GTM, use a "Custom Event" trigger with these names.
// whatsapp_click (chat widget or any wa.me link), book_call (Google Calendar booking link), generate_lead (contact form sent)
function track(event, params) {
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a) return;
  if (/^https:\/\/wa\.me\//.test(a.href)) track("whatsapp_click", { link_location: a.closest("footer") ? "footer" : "page" });
  else if (a.href.includes("calendar.app.google")) track("book_call", { link_location: a.closest("footer") ? "footer" : "page" });
}, true);

// Scroll progress bar + header shadow
const progress = document.querySelector(".scroll-progress");
const header = document.querySelector(".site-header");
let scrollTicking = false;
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (progress) progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  if (header) header.classList.toggle("scrolled", window.scrollY > 10);
  scrollTicking = false;
}
window.addEventListener("scroll", () => {
  if (!scrollTicking) {
    scrollTicking = true;
    requestAnimationFrame(onScroll);
  }
}, { passive: true });
onScroll();

// Rotating headline word
const rotatorWord = document.getElementById("rotator-word");
const words = T.words;
let wordIndex = 0;
if (rotatorWord && !reduceMotion) {
  setInterval(() => {
    rotatorWord.classList.add("out");
    setTimeout(() => {
      wordIndex = (wordIndex + 1) % words.length;
      rotatorWord.textContent = words[wordIndex];
      rotatorWord.classList.remove("out");
      rotatorWord.classList.add("in");
      void rotatorWord.offsetWidth; // restart transition from the "in" position
      rotatorWord.classList.remove("in");
    }, 350);
  }, 2600);
}

// Hero: 3D tilt on the mockup and a cursor spotlight
const hero = document.querySelector(".hero");
const tilt = document.getElementById("tilt");
const finePointer = window.matchMedia("(pointer: fine)").matches;
if (hero && tilt && finePointer && !reduceMotion) {
  hero.addEventListener("pointermove", (e) => {
    const r = hero.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    hero.style.setProperty("--mx", `${x * 100}%`);
    hero.style.setProperty("--my", `${y * 100}%`);
    tilt.style.transform = `rotateY(${(x - 0.5) * 14}deg) rotateX(${(0.5 - y) * 10}deg)`;
  });
  hero.addEventListener("pointerleave", () => {
    tilt.style.transform = "";
  });
}

// Hero: animated particle network background
(function particles() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || !hero) return;
  const ctx = canvas.getContext("2d");
  const mouse = { x: -9999, y: -9999 };
  let w, h, dpr, dots = [], running = false, visible = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.round(Math.min(70, (w * h) / 16000));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35,
      r: Math.random() * 1.6 + 0.8,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    const link = 130;
    for (let i = 0; i < dots.length; i++) {
      const a = dots[i];
      a.x += a.vx;
      a.y += a.vy;
      if (a.x < 0 || a.x > w) a.vx *= -1;
      if (a.y < 0 || a.y > h) a.vy *= -1;

      // gently push dots away from the cursor
      const mdx = a.x - mouse.x, mdy = a.y - mouse.y;
      const md = Math.hypot(mdx, mdy);
      if (md < 120 && md > 0) {
        a.x += (mdx / md) * 1.2;
        a.y += (mdy / md) * 1.2;
      }

      ctx.beginPath();
      ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(99, 102, 241, 0.55)";
      ctx.fill();

      for (let j = i + 1; j < dots.length; j++) {
        const b = dots[j];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (d < link) {
          ctx.strokeStyle = `rgba(99, 102, 241, ${0.18 * (1 - d / link)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }
    if (running) requestAnimationFrame(draw);
  }

  function start() {
    if (!running && visible && !document.hidden) {
      running = true;
      requestAnimationFrame(draw);
    }
  }
  function stop() { running = false; }

  resize();
  if (reduceMotion) { draw(); return; }
  start();

  window.addEventListener("resize", resize);
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; });
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      visible ? start() : stop();
    }).observe(hero);
  }
})();

// Reveal-on-scroll animation
const revealEls = document.querySelectorAll(".card, .steps li, .work-card, .price-card, .faq details, .section-head, .why-list li, .why-copy");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          el.classList.add("visible");
          io.unobserve(el);
          // drop the stagger delay once revealed so hover effects respond instantly
          setTimeout(() => (el.style.transitionDelay = ""), 1100);
        }
      }),
    { threshold: 0.12 }
  );
  revealEls.forEach((el) => {
    el.classList.add("reveal");
    // stagger siblings in the same grid
    const index = Array.prototype.indexOf.call(el.parentElement.children, el);
    el.style.transitionDelay = `${Math.min(index, 5) * 80}ms`;
    io.observe(el);
  });
}

// Contact form
const form = document.getElementById("contact-form");
const statusEl = document.getElementById("form-status");

function setStatus(msg, type) {
  if (!statusEl) return;
  statusEl.textContent = msg;
  statusEl.className = `form-status ${type || ""}`;
}

// Phone number → WhatsApp format (digits with country code). Moroccan numbers
// written as 06…, 07… or 6…/7… get the 212 prefix; Arabic-Indic digits are accepted;
// "(0)" and a trunk 0 after +212/+33 are dropped. Returns "" if it isn't a usable number.
// Same rules as waNumber() in integrations/contact-to-sheet.gs.
function waNumber(raw) {
  let d = String(raw || "")
    .replace(/[\u0660-\u0669\u06f0-\u06f9]/g, (c) => String(c.charCodeAt(0) & 15))
    .replace(/\(0\)/g, "")
    .replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 10 && d.startsWith("0")) d = "212" + d.slice(1);
  else if (d.length === 9 && /^[5-7]/.test(d)) d = "212" + d;
  d = d.replace(/^(212|33)0/, "$1");
  if (d.startsWith("0")) return "";
  if (d.startsWith("212") && !/^212[5-8]\d{8}$/.test(d)) return "";
  return d.length >= 9 && d.length <= 15 ? d : "";
}

// Same rule as isEmail() in integrations/contact-to-sheet.gs (requires a domain ending like .com)
const EMAIL_RE = /^[^\s@<>()"',;:]+@[^\s@<>()"',;:]+\.[A-Za-z]{2,}$/;

if (form) form.addEventListener("submit", async (e) => {
  e.preventDefault();

  // Name and message are required, plus at least one way to reply: WhatsApp/phone or email
  const get = (id) => document.getElementById(id);
  const name = get("name"), message = get("message"), email = get("email"), phone = get("phone");
  const emailOk = email.value.trim() !== "" && email.checkValidity() && EMAIL_RE.test(email.value.trim());
  const phoneOk = waNumber(phone.value) !== "";
  const phoneTyped = phone.value.trim() !== "", emailTyped = email.value.trim() !== "";
  // In screen order. Only blame a contact field that was filled in wrongly, or both when both are empty.
  const checks = [
    [name, name.value.trim() !== ""],
    [phone, phoneOk || (!phoneTyped && (emailOk || emailTyped))],
    [email, emailOk || (!emailTyped && (phoneOk || phoneTyped))],
    [message, message.value.trim() !== ""],
  ];
  checks.forEach(([el, ok]) => {
    el.classList.toggle("invalid", !ok);
    if (ok) el.removeAttribute("aria-invalid");
    else el.setAttribute("aria-invalid", "true");
  });
  const firstBad = checks.find(([, ok]) => !ok);
  if (firstBad) {
    const msg = phoneTyped && !phoneOk ? T.phoneInvalid
      : emailTyped && !emailOk ? T.emailInvalid
      : T.formInvalid;
    setStatus(msg, "err");
    firstBad[0].focus();
    return;
  }

  const data = Object.fromEntries(new FormData(form));
  const wa = waNumber(data.phone);
  data.whatsapp = wa ? `https://wa.me/${wa}` : "";
  // copy for the AbacheDev dashboard (/admin/ > Leads); the form still goes to Formspree as before
  fetch("/api/lead", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, language: LANG, page: location.href }),
    keepalive: true,
  }).catch(() => {});

  if (CONFIG.formEndpoint || CONFIG.sheetEndpoint) {
    const submit = form.querySelector('button[type="submit"]');
    submit.disabled = true;
    setStatus(T.formSending);
    const payload = { ...data, language: LANG, page: location.href, _subject: T.mailSubject(data.package) };
    try {
      // Google Sheet copy: Apps Script can't answer CORS, so send as a simple request and don't wait on it
      const toSheet = CONFIG.sheetEndpoint
        ? fetch(CONFIG.sheetEndpoint, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload),
          })
        : null;
      if (CONFIG.formEndpoint) {
        const res = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(res.statusText);
        toSheet?.catch(() => {});
      } else {
        await toSheet;
      }
      form.reset();
      setStatus(T.formSent, "ok");
      track("generate_lead", { form_package: data.package || "" });
    } catch {
      setStatus(T.formError(CONFIG.contactEmail), "err");
    } finally {
      submit.disabled = false;
    }
    return;
  }

  const subject = T.mailSubject(data.package);
  const body = T.mailBody(data);
  track("generate_lead", { form_package: data.package || "", method: "email" });
  window.location.href = `mailto:${CONFIG.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  setStatus(T.mailOpening, "ok");
});

// WhatsApp chat widget
(function whatsapp() {
  const wa = document.getElementById("wa");
  if (!wa) return;
  const toggleBtn = document.getElementById("wa-toggle");
  const panel = document.getElementById("wa-panel");
  const input = document.getElementById("wa-text");
  const defaultMsg = T.waDefault;

  function openChat(message) {
    const text = encodeURIComponent((message || "").trim() || defaultMsg);
    if (CONFIG.whatsappNumber) {
      track("whatsapp_click", { link_location: "chat_widget" });
      window.open(`https://wa.me/${CONFIG.whatsappNumber}?text=${text}`, "_blank", "noopener");
    } else {
      // No number configured yet: fall back to the contact form
      setOpen(false);
      const messageEl = document.getElementById("message");
      const contactEl = document.getElementById("contact");
      if (!messageEl || !contactEl) { location.href = "/#contact"; return; } // pages without the form
      messageEl.value = decodeURIComponent(text);
      contactEl.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  }

  function setOpen(open) {
    wa.classList.toggle("open", open);
    panel.hidden = !open;
    toggleBtn.setAttribute("aria-expanded", String(open));
    document.getElementById("wa-toggle-label").textContent = open ? T.waClose : T.waOpen;
    if (open) {
      wa.classList.add("seen");
      wa.classList.remove("hint");
      try { sessionStorage.setItem("wa-seen", "1"); } catch {}
      if (finePointer) setTimeout(() => input.focus(), 50);
    }
  }

  toggleBtn.addEventListener("click", () => setOpen(panel.hidden));
  document.getElementById("wa-close").addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      setOpen(false);
      toggleBtn.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !wa.contains(e.target)) setOpen(false);
  });

  document.querySelectorAll("#wa-quick button").forEach((btn) =>
    btn.addEventListener("click", () => openChat(btn.dataset.msg))
  );
  document.getElementById("wa-form").addEventListener("submit", (e) => {
    e.preventDefault();
    openChat(input.value);
    input.value = "";
  });
  document.querySelectorAll(".wa-link").forEach((link) =>
    link.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      setOpen(true);
    })
  );

  // Gently point out the button once per visit
  let seen = false;
  try { seen = sessionStorage.getItem("wa-seen") === "1"; } catch {}
  if (seen) {
    wa.classList.add("seen");
  } else {
    setTimeout(() => {
      if (panel.hidden) wa.classList.add("hint");
      setTimeout(() => wa.classList.remove("hint"), 4000);
    }, 4000);
  }
})();

// Portfolio design lightbox
(function lightbox() {
  const box = document.getElementById("lightbox");
  if (!box) return;
  const img = document.getElementById("lightbox-img");
  const title = document.getElementById("lightbox-title");
  const scroller = box.querySelector(".lightbox-scroll");
  let lastTrigger = null;

  function open(trigger) {
    lastTrigger = trigger;
    img.src = trigger.dataset.full;
    img.alt = trigger.querySelector("img").alt;
    title.textContent = trigger.dataset.title;
    box.hidden = false;
    scroller.scrollTop = 0;
    document.body.classList.add("no-scroll");
    // keep keyboard focus inside the dialog
    [...document.body.children].forEach((el) => { if (el !== box) el.inert = true; });
    document.getElementById("lightbox-close").focus();
  }

  function close() {
    box.hidden = true;
    document.body.classList.remove("no-scroll");
    [...document.body.children].forEach((el) => { el.inert = false; });
    if (lastTrigger) lastTrigger.focus();
  }

  document.querySelectorAll(".work-thumb").forEach((btn) =>
    btn.addEventListener("click", () => open(btn))
  );
  document.getElementById("lightbox-close").addEventListener("click", close);
  box.addEventListener("click", (e) => {
    if (e.target === box) close();
  });
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    // loop Tab / Shift+Tab inside the dialog
    if (e.key === "Tab") {
      const items = [...box.querySelectorAll("button, a[href], [tabindex]:not([tabindex='-1'])")];
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.getElementById("lightbox-cta").addEventListener("click", () => {
    const style = title.textContent.split(" — ")[1] || "this";
    document.getElementById("message").value = T.styleRequest(style);
    lastTrigger = null;
    close();
  });
})();

// Cookie banner (Google Consent Mode v2, defaults in gtm.js). Shown to visitors whose device is set to a
// European time zone, until they choose; the choice is kept in localStorage "cookie-consent".
// Any element with data-consent-open (privacy pages) opens it again.
(function consentBanner() {
  const KEY = "cookie-consent";
  const gtag = function () { (window.dataLayer = window.dataLayer || []).push(arguments); };
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch {}
  let tz = "";
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const european = /^Europe\//.test(tz) || /^Atlantic\/(Canary|Madeira|Azores|Reykjavik|Faroe)$/.test(tz) || /^Asia\/(Nicosia|Famagusta)$/.test(tz);
  let box = null;

  function choose(value) {
    try { localStorage.setItem(KEY, value); } catch {}
    gtag("consent", "update", { ad_storage: value, analytics_storage: value, ad_user_data: value, ad_personalization: value });
    box.hidden = true;
    document.dispatchEvent(new Event("consent-closed"));
  }
  function show() {
    if (!box) {
      box = document.createElement("div");
      box.className = "consent";
      box.setAttribute("role", "region");
      box.setAttribute("aria-label", "Cookies");
      const text = document.createElement("p");
      text.textContent = T.consentText + " ";
      const more = document.createElement("a");
      more.href = T.consentPrivacy;
      more.textContent = T.consentMore;
      text.append(more);
      const actions = document.createElement("div");
      actions.className = "consent-actions";
      const decline = document.createElement("button");
      decline.type = "button";
      decline.className = "btn btn-small";
      decline.textContent = T.consentDecline;
      decline.addEventListener("click", () => choose("denied"));
      const accept = document.createElement("button");
      accept.type = "button";
      accept.className = "btn btn-small";
      accept.textContent = T.consentAccept;
      accept.addEventListener("click", () => choose("granted"));
      actions.append(decline, accept);
      box.append(text, actions);
      document.body.append(box);
    }
    box.hidden = false;
  }
  document.querySelectorAll("[data-consent-open]").forEach((el) => el.addEventListener("click", show));
  if (!saved && european) show();
})();

// Suggest another language version when the visitor's browser prefers it
(function langSuggest() {
  const bar = document.getElementById("lang-suggest");
  if (!bar) return;
  const switchLinks = document.querySelectorAll(".lang-switch a[hreflang]");

  // Picking a language with the switch counts as a choice: stop suggesting
  switchLinks.forEach((link) =>
    link.addEventListener("click", () => {
      try { localStorage.setItem("lang-choice", link.hreflang); } catch {}
    })
  );

  let skip = false;
  try { skip = !!localStorage.getItem("lang-choice") || localStorage.getItem("lang-suggest-dismissed") === "1"; } catch {}
  if (skip) return;

  // First supported language in the browser's preference order
  const preferred = (navigator.languages || [navigator.language])
    .map((l) => (l || "").slice(0, 2).toLowerCase())
    .find((l) => typeof STRINGS[l] === "object");
  if (!preferred || preferred === LANG) return;
  const target = document.querySelector(`.lang-switch a[hreflang="${preferred}"]`);
  if (!target) return;

  const t = STRINGS[preferred];
  // The fixed box keeps the page's direction (so it always sits opposite the
  // WhatsApp button); only its content takes the suggested language's direction.
  const inner = document.createElement("div");
  inner.className = "lang-suggest-inner";
  inner.lang = preferred;
  inner.dir = preferred === "ar" ? "rtl" : "ltr";
  const text = document.createElement("span");
  text.textContent = t.suggest;
  const cta = document.createElement("a");
  cta.className = "btn btn-small";
  cta.href = target.getAttribute("href");
  cta.hreflang = preferred;
  cta.textContent = t.suggestCta;
  cta.addEventListener("click", () => {
    try { localStorage.setItem("lang-choice", preferred); } catch {}
  });
  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", t.suggestClose);
  close.textContent = "×";
  close.addEventListener("click", () => {
    bar.hidden = true;
    try { localStorage.setItem("lang-suggest-dismissed", "1"); } catch {}
  });
  inner.append(text, cta, close);
  bar.replaceChildren(inner);
  // Never stack on top of the cookie banner: wait until the visitor has answered it
  if (document.querySelector(".consent:not([hidden])")) {
    document.addEventListener("consent-closed", () => { bar.hidden = false; }, { once: true });
  } else {
    bar.hidden = false;
  }
})();

// Google Maps on the contact section: the map only loads when the visitor asks for it
// (it is heavy and Google sets cookies). The "Open in Google Maps" link always works.
document.querySelectorAll(".x-map[data-map-src]").forEach((box) => {
  const btn = box.querySelector(".x-map-load");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const frame = document.createElement("iframe");
    frame.src = box.dataset.mapSrc;
    frame.title = box.dataset.mapTitle || "Google Maps";
    frame.loading = "lazy";
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allowFullscreen = true;
    box.replaceChildren(frame);
    box.classList.add("is-loaded");
  });
});

// Google reviews (homepage): filled from /api/reviews, where the Worker caches Google's answer.
// The section stays hidden until the listing has reviews. Google's texts go in with textContent only.
(() => {
  const sec = document.getElementById("reviews");
  if (!sec || !window.fetch) return;
  const list = sec.querySelector(".x-reviews-list");
  const num = (v) => v.toLocaleString(LANG === "ar" ? "ar-MA" : LANG, { maximumFractionDigits: 1 });
  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
  const own = (e) => { e.dir = "auto"; return e; }; // a French review on the Arabic page keeps its own direction
  // the Worker's live Google feed when it is set up, otherwise reviews.json (copied by hand from Google Maps)
  const get = (u) => fetch(u).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const load = () => get(`/api/reviews?lang=${LANG}`).then((d) => (d && d.reviews && d.reviews.length ? d : get("/reviews.json"))).then((d) => {
    if (!d || !Array.isArray(d.reviews) || !d.reviews.length) return;
    if (d.rating) {
      sec.querySelector(".x-reviews-score").textContent = d.rating.toLocaleString(LANG === "ar" ? "ar-MA" : LANG, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      sec.querySelector(".x-stars").textContent = stars(Math.round(d.rating));
      sec.querySelector(".x-reviews-summary").setAttribute("aria-label", sec.dataset.rated.replace("{r}", num(d.rating)));
    }
    if (d.count) sec.querySelector(".x-reviews-count").textContent = sec.dataset.count.replace("{n}", num(d.count));
    if (d.mapsUrl) sec.querySelector("[data-reviews-all]").href = d.mapsUrl;
    if (d.writeUrl) sec.querySelector("[data-reviews-write]").href = d.writeUrl;
    d.reviews.forEach((rv) => {
      const li = el("li", "x-review");
      const head = el("div", "x-review-head");
      if (rv.photo) {
        const img = el("img", "x-review-photo");
        img.src = rv.photo; img.alt = ""; img.width = 40; img.height = 40; img.loading = "lazy"; img.referrerPolicy = "no-referrer";
        head.append(img);
      } else head.append(el("span", "x-review-photo", (rv.author || "?").trim().charAt(0).toUpperCase()));
      const who = el("div", "x-review-who");
      if (rv.authorUrl) { const a = own(el("a", "x-review-author", rv.author)); a.href = rv.authorUrl; a.target = "_blank"; a.rel = "noopener"; who.append(a); }
      else who.append(own(el("span", "x-review-author", rv.author)));
      const when = rv.time || (rv.date ? new Date(rv.date + "-01T12:00:00").toLocaleDateString(LANG === "ar" ? "ar-MA" : LANG, { month: "long", year: "numeric" }) : "");
      who.append(el("span", "x-review-time", when));
      head.append(who);
      const st = el("p", "x-stars", stars(rv.rating));
      st.setAttribute("role", "img");
      st.setAttribute("aria-label", sec.dataset.rated.replace("{r}", num(rv.rating)));
      li.append(head, st);
      if (rv.text) li.append(own(el("p", "x-review-text", rv.text)));
      list.append(li);
    });
    sec.hidden = false;
    window.dispatchEvent(new Event("resize")); // let the scroll effects measure the page again
    // 3D: cards flip in when they come into view, then tilt toward the pointer
    const cards = [...list.children];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    list.classList.add("is-3d");
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); } }), { threshold: 0.25 });
    cards.forEach((c, i) => { c.style.transitionDelay = `${i * 90}ms`; io.observe(c); });
    if (!matchMedia("(hover: hover)").matches) return;
    cards.forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 14}deg`);
        c.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); });
    });
  }).catch(() => {});
  if (document.readyState === "complete") load();
  else window.addEventListener("load", load, { once: true });
})();

// Blog: filter by sector and instant search, without reloading (articles stay plain HTML for Google)
(() => {
  const grid = document.querySelector(".b-index .b-grid");
  if (!grid) return;
  const cards = [...grid.children];
  const chips = [...document.querySelectorAll(".b-chip")];
  const search = document.querySelector(".b-search");
  const empty = document.querySelector(".b-empty");
  const count = document.querySelector(".b-count");
  const more = document.querySelector(".b-more");
  const PAGE = 12; // cards shown before "Voir plus" when nothing is filtered
  let limit = PAGE;
  const norm = (t) => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  let cat = new URLSearchParams(location.search).get("cat") || "all";
  const apply = () => {
    const q = norm(search.value.trim());
    let n = 0;
    const paged = cat === "all" && !q;
    cards.forEach((c) => { const ok = (cat === "all" || c.dataset.cat === cat) && (!q || norm(c.dataset.text).includes(q)); if (ok) n++; c.hidden = !ok || (paged && n > limit); });
    if (more) more.hidden = !paged || n <= limit;
    chips.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.cat === cat)));
    empty.hidden = n > 0;
    count.textContent = n === 1 ? count.dataset.one : count.dataset.many.replace("{n}", n);
  };
  chips.forEach((b) => b.addEventListener("click", () => {
    cat = b.dataset.cat;
    const u = new URL(location.href);
    cat === "all" ? u.searchParams.delete("cat") : u.searchParams.set("cat", cat);
    history.replaceState(null, "", u);
    apply();
  }));
  search.addEventListener("input", apply);
  more?.addEventListener("click", () => { limit += PAGE; apply(); });
  apply();
})();
