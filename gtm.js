// Google Tag Manager, container GTM-ML5X64CG. Inside it: the Google tag for Google Analytics 4 (G-7PFZ1DE1BH)
// and GA4 event tags on the custom events sent by script.js (whatsapp_click, book_call, generate_lead).
// Served from this site so the Content-Security-Policy in _headers needs no inline-script exception.
//
// Google Consent Mode v2, set before the container loads:
// - visitors that Google locates in the EEA, the UK or Switzerland: analytics and ad cookies are DENIED
//   until they click "Accept" on the cookie banner (script.js, consentBanner);
// - everyone else: granted by default;
// - a choice saved in this browser (localStorage "cookie-consent") always wins.
(function (w, d, id) {
  w.dataLayer = w.dataLayer || [];
  function gtag() { w.dataLayer.push(arguments); }
  function state(v) { return { ad_storage: v, analytics_storage: v, ad_user_data: v, ad_personalization: v }; }
  var europe = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU',
    'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  var denied = state('denied');
  denied.region = europe;
  denied.wait_for_update = 500;
  gtag('consent', 'default', state('granted'));
  gtag('consent', 'default', denied);
  gtag('set', 'ads_data_redaction', true);
  var saved = null;
  try { saved = w.localStorage.getItem('cookie-consent'); } catch (e) {}
  if (saved === 'granted' || saved === 'denied') gtag('consent', 'update', state(saved));

  w.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });
  var s = d.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtm.js?id=' + id;
  d.head.appendChild(s);
})(window, document, 'GTM-ML5X64CG');
