#!/usr/bin/env python3
"""Inserts the extra service-page content from services.py into the 18 service pages.

Run from the repository root:  python3 tools/seo-content/apply.py
Safe to re-run: the block between <!-- seo:more --> markers and the FAQPage JSON-LD are replaced, not duplicated.
"""
import html
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(__file__))
from services import LABELS, S  # noqa: E402

PREFIX = {'fr': '', 'en': '/en', 'ar': '/ar'}
START, END = '<!-- seo:more -->', '<!-- /seo:more -->'
e = html.escape


def block(slug, lang, c):
    L = LABELS[lang]
    colon = '\u00a0:' if lang == 'fr' else ':'  # French typography: no-break space before the colon
    steps = '\n'.join(f'            <li><strong>{e(t)}</strong>{colon} {e(d)}</li>' for t, d in c['steps'])
    faq = '\n'.join(f'          <details class="b-faq"><summary>{e(q)}</summary><p>{e(a)}</p></details>' for q, a in c['faq'])
    links = ' · '.join(f'<a href="{e(h)}">{e(t)}</a>' for h, t in c['links'])
    return f'''{START}
      <section class="s-details s-more" aria-labelledby="h-title-0">
        <div class="s-details-col">
          <h2 id="h-title-0" class="x-fade">{e(L["how"])}</h2>
          <ul class="s-list">
{steps}
          </ul>
        </div>
        <div class="s-details-col">
          <h2 class="s-details-sub">{e(L["faq"])}</h2>
{faq}
          <p class="s-read"><span>{e(L["read"])}{colon}</span> {links}</p>
        </div>
      </section>
      {END}
'''


def faq_ld(url, c):
    obj = {'@type': 'FAQPage', '@id': url + '#faq', 'mainEntity': [
        {'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in c['faq']]}
    return '      ' + json.dumps(obj, ensure_ascii=False)


for slug, langs in S.items():
    for lang, c in langs.items():
        path = f'{PREFIX[lang].lstrip("/")}/services/{slug}/index.html'.lstrip('/')
        url = f'https://abachedev.com{PREFIX[lang]}/services/{slug}/'
        s = open(path, encoding='utf-8').read()
        # 1. visible content
        s = re.sub(r'[ ]*' + re.escape(START) + r'.*?' + re.escape(END) + r'\n', '', s, flags=re.S)
        anchor = '      <section class="s-others"'
        assert s.count(anchor) == 1, path
        s = s.replace(anchor, '      ' + block(slug, lang, c) + anchor)
        # 2. FAQPage structured data (last item of the @graph)
        s = re.sub(r',\n      \{"@type": "FAQPage".*?\n(?=    \]\n  \}\n  </script>)', '\n', s, flags=re.S)
        end = '\n    ]\n  }\n  </script>'
        i = s.index(end)  # first JSON-LD block = the Service/Breadcrumb graph
        s = s[:i] + ',\n' + faq_ld(url, c) + s[i:]
        open(path, 'w', encoding='utf-8').write(s)
        print('updated', path)
