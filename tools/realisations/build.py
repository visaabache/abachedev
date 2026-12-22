# Builds /realisations/ (index) and /realisations/<slug>/ case-study pages from projects.py,
# using a blog article as the page shell (header, menu, footer, scripts). Run: python3 tools/realisations/build.py
import json, os, re, sys, html
sys.path.insert(0, os.path.dirname(__file__))
from projects import PROJECTS
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SITE = 'https://abachedev.com'
TPL = os.path.join(ROOT, 'blog', 'creation-site-web-agadir', 'index.html')
SERVICES = {'boutique-en-ligne': 'Boutiques en ligne', 'design-site-web': 'Design de site web', 'developpement-web': 'Développement web'}
esc = lambda s: html.escape(re.sub(r'<[^>]+>', '', s), quote=True)

src = open(TPL, encoding='utf-8').read()
head_end = src.index('<script type="application/ld+json">')
ld_end = src.index('</script>', head_end) + len('</script>')
main_start = src.index('<main id="main">')
main_end = src.index('</main>') + len('</main>')

def shell(path, title, desc, ld, main):
    url = SITE + path
    h = src[:head_end]
    h = re.sub(r'<title>.*?</title>', f'<title>{esc(title)}</title>', h)
    h = re.sub(r'(<meta name="description" content=")[^"]*', lambda m: m.group(1) + esc(desc), h)
    h = re.sub(r'(<link rel="canonical" href=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'  <link rel="alternate" hreflang="ar"[^\n]*\n', '', h)
    h = re.sub(r'(hreflang="(?:fr|x-default)" href=")[^"]*', lambda m: m.group(1) + url, h)
    h = h.replace('<meta property="og:type" content="article">', '<meta property="og:type" content="website">')
    h = re.sub(r'(<meta property="og:url" content=")[^"]*', lambda m: m.group(1) + url, h)
    h = re.sub(r'(<meta (?:property="og|name="twitter):title" content=")[^"]*', lambda m: m.group(1) + esc(title), h)
    h = re.sub(r'(<meta (?:property="og|name="twitter):description" content=")[^"]*', lambda m: m.group(1) + esc(desc), h)
    mid = src[ld_end:main_start].replace('/blog/creation-site-web-agadir/', path).replace('/ar' + path, '/ar/')
    tail = src[main_end:]
    return h + '<script type="application/ld+json">\n' + json.dumps(ld, ensure_ascii=False, indent=2) + '\n  </script>' + mid + main + tail

def crumbs(items):
    return {'@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': SITE + u} for i, (n, u) in enumerate(items)]}

def cta(service):
    return f'''        <aside class="t-cta" aria-labelledby="t-cta-title">
          <h2 id="t-cta-title">Vous voulez un site comme celui-ci ?</h2>
          <p>Devis gratuit et réponse sous 24 heures. Découvrez le service <a href="/services/{service}/">{SERVICES[service]}</a> et nos <a href="/#pricing">tarifs</a>.</p>
          <div class="t-cta-links"><a class="s-link" href="/#contact">Demander un devis gratuit <span aria-hidden="true">→</span></a><a class="s-link" href="https://wa.me/212677047171" target="_blank" rel="noopener">WhatsApp : +212 677-047171</a><a class="s-link" href="https://calendar.app.google/FvTdcwMwyfeJ1rA77" target="_blank" rel="noopener">Réserver un appel <span aria-hidden="true">↗</span></a></div>
        </aside>
'''

def card(p):
    return (f'<li class="cs-card"><a href="/realisations/{p["slug"]}/"><img src="/assets/clients/{p["img"]}" alt="Aperçu du site {esc(p["name"])}" width="1200" height="630" loading="lazy" decoding="async">'
            f'<span class="cs-card-tag">{esc(p["tag"])}</span><strong>{esc(p["name"])}</strong><span>{esc(p["lead"])}</span><span class="cs-card-more">Lire l’étude de cas <span aria-hidden="true">→</span></span></a></li>')

pages = 0
for i, p in enumerate(PROJECTS):
    path = f'/realisations/{p["slug"]}/'
    others = [q for q in PROJECTS if q is not p][:3] if i else PROJECTS[1:4]
    others = [PROJECTS[(i + k) % len(PROJECTS)] for k in (1, 2, 3)]
    built = '\n'.join(f'<li>{b}</li>' for b in p['built'])
    main = f'''<main id="main">
    <div class="page page-text" data-page="realisation">
      <article class="t-page b-post cs-page">
        <nav class="b-crumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a> <span aria-hidden="true">›</span> <a href="/realisations/">Réalisations</a> <span aria-hidden="true">›</span> <span>{esc(p["name"])}</span></nav>
        <header class="t-head">
          <p class="x-kicker">Étude de cas · {esc(p["tag"])}</p>
          <h1 class="t-title">{esc(p["title"])}</h1>
          <p class="t-lead">{p["lead"]}</p>
        </header>
        <figure class="cs-cover"><img src="/assets/clients/{p["img"]}" alt="Pages du site {esc(p["name"])} sur ordinateur et sur mobile" width="1200" height="630" fetchpriority="high" decoding="async"></figure>
        <dl class="cs-facts">
          <div><dt>Client</dt><dd>{esc(p["name"])}</dd></div>
          <div><dt>Secteur</dt><dd>{esc(p["tag"])}</dd></div>
          <div><dt>Année</dt><dd>{p["year"]}</dd></div>
          <div><dt>Site</dt><dd><a href="{p["url"]}" target="_blank" rel="noopener" dir="ltr">{p["host"]} <span aria-hidden="true">↗</span></a></dd></div>
        </dl>
        <div class="t-body">
<h2 id="contexte">Le besoin</h2>
<p>{p["context"]}</p>
<h2 id="realise">Ce que nous avons réalisé</h2>
<ul>
{built}
</ul>
<h2 id="seo">Référencement Google</h2>
<p>{p["seo"]}</p>
<h2 id="design">Design</h2>
<p>{p["design"]}</p>
<h2 id="technique">Technique</h2>
<p>{p["tech"]} Hébergement rapide et sécurisé (HTTPS), site adapté aux mobiles.</p>
<p><a class="s-link" href="{p["url"]}" target="_blank" rel="noopener">Visiter {p["host"]} <span aria-hidden="true">↗</span></a></p>
        </div>
{cta(p["service"])}        <section class="b-related" aria-labelledby="rel-title">
          <h2 id="rel-title">Autres réalisations</h2>
          <ul class="cs-grid">
          {''.join(card(q) for q in others)}
          </ul>
        </section>
      </article>
    </div>
  </main>'''
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'WebPage', '@id': SITE + path + '#page', 'url': SITE + path, 'name': p['title'], 'description': p['desc'], 'inLanguage': 'fr',
         'isPartOf': {'@id': SITE + '/#website'}, 'about': {'@type': 'CreativeWork', 'name': p['name'], 'url': p['url'], 'image': SITE + '/assets/clients/' + p['img'],
         'dateCreated': p['year'], 'creator': {'@id': SITE + '/#business'}}, 'primaryImageOfPage': SITE + '/assets/clients/' + p['img']},
        crumbs([('Accueil', '/'), ('Réalisations', '/realisations/'), (p['name'], path)])]}
    out = os.path.join(ROOT, 'realisations', p['slug'], 'index.html')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(shell(path, p['title'] if len(p['title']) > 48 else p['title'] + ' | AbacheDev', p['desc'], ld, main)); pages += 1

# index
path = '/realisations/'
title = 'Réalisations : sites web et boutiques en ligne créés au Maroc | AbacheDev'
title = 'Réalisations : sites web créés par AbacheDev au Maroc'
desc = 'Études de cas de sites web et boutiques en ligne réalisés par AbacheDev : e-commerce au Maroc et en Allemagne, cabinet d’avocats, plateforme visa, média sportif.'
main = f'''<main id="main">
    <div class="page page-text" data-page="realisations">
      <article class="t-page b-post cs-page cs-index">
        <nav class="b-crumbs" aria-label="Fil d’Ariane"><a href="/">Accueil</a> <span aria-hidden="true">›</span> <span>Réalisations</span></nav>
        <header class="t-head">
          <p class="x-kicker">Portfolio</p>
          <h1 class="t-title">Nos réalisations : sites web et boutiques en ligne</h1>
          <p class="t-lead">Chaque site ci-dessous est en ligne aujourd’hui. Pour chacun, découvrez le besoin du client, ce que nous avons construit, le travail de référencement Google et les choix de design.</p>
        </header>
        <ul class="cs-grid">
          {''.join(card(q) for q in PROJECTS)}
        </ul>
{cta('design-site-web')}      </article>
    </div>
  </main>'''
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'CollectionPage', '@id': SITE + path + '#page', 'url': SITE + path, 'name': title, 'description': desc, 'inLanguage': 'fr', 'isPartOf': {'@id': SITE + '/#website'},
     'mainEntity': {'@type': 'ItemList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'url': SITE + f'/realisations/{q["slug"]}/', 'name': q['name']} for i, q in enumerate(PROJECTS)]}},
    crumbs([('Accueil', '/'), ('Réalisations', path)])]}
os.makedirs(os.path.join(ROOT, 'realisations'), exist_ok=True)
open(os.path.join(ROOT, 'realisations', 'index.html'), 'w', encoding='utf-8').write(shell(path, title, desc, ld, main))
print(pages + 1, 'pages')
