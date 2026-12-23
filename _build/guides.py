# Guides: guides.html and guides/<slug>.html. Titles, descriptions, product and sources are in _build/guides/guides.json,
# the text in _build/guides/<slug>.html, and the code people copy in _build/guides/code/ ({{code:<file>}} in the text).
# _build/test_guides.mjs runs that code. The product box follows "status" in products.json.
import datetime, html, json, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DIR = os.path.join(HERE, 'guides')
SITE = 'https://fabrune.se/'
COPY = '''<script>document.querySelectorAll(".gcode button").forEach(function(b){b.onclick=function(){navigator.clipboard.writeText(b.parentNode.querySelector("code").textContent).then(function(){b.textContent="Copied";setTimeout(function(){b.textContent="Copy"},1600)})}})</script>'''


def read(*path): return open(os.path.join(DIR, *path), encoding='utf-8').read()


def load(products):
    items = json.load(open(os.path.join(DIR, 'guides.json'), encoding='utf-8'))
    slugs, prods = {g['slug'] for g in items}, {p['slug']: p for p in products}
    for g in items:
        if g['product'] not in prods: raise SystemExit(f'guides.json: {g["slug"]} has unknown product {g["product"]}')
        if set(g['related']) - slugs: raise SystemExit(f'guides.json: {g["slug"]} has an unknown related guide')
        g['product'] = prods[g['product']]
        g['updated'] = g.get('updated', g['date'])
    return items


def day(iso):
    d = datetime.date.fromisoformat(iso)
    return f'{d.day} {d:%B %Y}'


def code(m):
    return f'<div class="gcode"><button type="button">Copy</button><pre tabindex="0"><code>{html.escape(read("code", m[1]).rstrip(), quote=False)}</code></pre></div>'


def cards(items, p=''):
    return '<div class="gcards">' + ''.join(f'<a class="tile gcard" href="{p}guides/{g["slug"]}.html"><small>{g["topic"]}</small><b>{g["title"]}</b><p>{g["card"]}</p></a>' for g in items) + '</div>'


def for_product(items, slug): return [g for g in items if g['product']['slug'] == slug]


def ld(data): return '\n<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'


def build(page, items, buy):
    topics = list(dict.fromkeys(g['topic'] for g in items))
    page('guides.html', 'Guides: Google Sheets, websites and browser games — FABRUNE', '''
<section class="txt wide"><p class="eyebrow">Guides</p><h1 class="pt">Do it yourself, step by step.</h1>
<p class="lead">What we have learned from building our own tools, sites and games, with code you can copy. Free to read, nothing to sign up for.</p></section>
''' + ''.join(f'<section class="gtopic"><h2>{t}</h2>{cards([g for g in items if g["topic"] == t])}</section>' for t in topics),
         'Free step-by-step guides from FABRUNE: automatic emails from Google Sheets, one-page websites and HTML5 browser games.')
    for g in items:
        x, url = g['product'], f'{SITE}guides/{g["slug"]}.html'
        body = re.sub(r'\{\{code:([\w.-]+)\}\}', code, read(g['slug'] + '.html'))
        price = f'€{x["price"]}, one payment' if x['live'] else f'Not on sale yet. Planned price €{x["price"]}'
        related = [o for s in g['related'] for o in items if o['slug'] == s]
        head = ld({'@context': 'https://schema.org', '@type': 'Article', 'headline': g['title'], 'description': g['desc'], 'image': f'{SITE}img/og/guide-{g["slug"]}.jpg',
                   'datePublished': g['date'], 'dateModified': g['updated'], 'mainEntityOfPage': url, 'inLanguage': 'en',
                   'author': {'@type': 'Organization', 'name': 'FABRUNE', 'url': SITE}, 'publisher': {'@type': 'Organization', 'name': 'FABRUNE', 'url': SITE}})
        head += ld({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Guides', 'item': SITE + 'guides.html'}, {'@type': 'ListItem', 'position': 2, 'name': g['title'], 'item': url}]})
        page(f'guides/{g["slug"]}.html', g['title'], f'''
<article class="guide"><p class="eyebrow"><a href="../guides.html">Guides</a> / {g["topic"]}</p><h1 class="pt">{g["title"]}</h1>
<p class="gdate">Checked and updated <time datetime="{g["updated"]}">{day(g["updated"])}</time></p>
{body}
<aside class="gprod"><a href="../shop/{x["slug"]}.html" tabindex="-1" aria-hidden="true"><img src="../img/shop/{x["slug"]}.jpg" alt="" width="1200" height="630" loading="lazy"></a>
<div><p class="gfrom">From our shop</p><h2>{x["title"]}</h2><p>{g["pitch"]}</p><p class="gprice">{price}</p><div class="btns"><a class="btn pop" href="../shop/{x["slug"]}.html">See {x["title"]}</a>{"" if x["live"] else buy(x).replace("btn pop", "btn")}</div></div></aside>
<section class="gsrc"><h2>Sources</h2><p>Limits and rules change. These are the pages we checked:</p><ul>{"".join(f'<li><a href="{u}" rel="noopener">{t}</a></li>' for t, u in g["sources"])}</ul>
<p>Found a mistake? Tell us at <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>.</p></section></article>
<section class="gmore"><h2>Read next</h2>{cards(related, "../")}</section>{COPY if "gcode" in body else ""}''',
             g['desc'], 1, og=f'guide-{g["slug"]}', alt=g['title'], head=head, ogtype='article')
