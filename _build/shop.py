# Digital products: shop.html and shop/<slug>.html. The list lives in _build/products.json.
#
# To start selling a product: set "status": "live" and paste the checkout link from the payment partner in "buy_url".
# The product files themselves are NOT in this repository, because it is public. The payment partner delivers them.
# Images: img/shop/<slug>.jpg (1200x630, also used for sharing) and img/shop/<slug>-<shot>.jpg.
import json, os
from urllib.parse import quote

HERE = os.path.dirname(os.path.abspath(__file__))


def load():
    items = json.load(open(os.path.join(HERE, 'products.json'), encoding='utf-8'))
    for p in items:
        if p['status'] not in ('live', 'soon'): raise SystemExit(f'products.json: {p["slug"]} status must be "live" or "soon"')
        if p['status'] == 'live' and not p['buy_url'].startswith('https://'): raise SystemExit(f'products.json: {p["slug"]} is live but has no buy_url')
        p['live'] = p['status'] == 'live'
    return items


def buy(p, big=''):
    if p['live']:
        return f'<a class="btn pop{big}" href="{p["buy_url"]}">Buy for €{p["price"]}</a>'
    mail = 'mailto:jesper@fabrune.se?subject=' + quote(f'Tell me when {p["title"]} is out')
    return f'<a class="btn pop{big}" href="{mail}">Tell me when it is out</a>'


def cards(items, p=''):
    return ''.join(f'''<article class="prod"><a href="{p}shop/{x["slug"]}.html" tabindex="-1" aria-hidden="true"><img src="{p}img/shop/{x["slug"]}.jpg" alt="" width="1200" height="630" loading="lazy"></a>
<div class="pb"><p class="ptag">{x["tag"]}</p><h3><a href="{p}shop/{x["slug"]}.html">{x["title"]}</a></h3><p>{x["short"]}</p><p class="pprice">€{x["price"]}{"" if x["live"] else " <span>Coming soon</span>"}</p></div></article>''' for x in items)


def build(page, items, guides):
    anylive = any(x['live'] for x in items)
    page('shop.html', 'Shop — FABRUNE', f'''
<section class="txt wide"><p class="eyebrow">Shop</p><h1 class="pt">Tools you download and keep.</h1>
<p class="lead">Things we built for our own work, packed so you can use them in yours. One price, no subscription.</p></section>
<section><div class="prods">{cards(items)}</div></section>
<section class="three shopnotes"><div class="tile"><b>Download at once</b><p>You get a link right after payment. No account with us.</p></div>
<div class="tile"><b>Use it in your work</b><p>One licence covers all your own projects and those you make for clients.</p></div>
<div class="tile"><b>Pay safely</b><p>Our payment partner handles the card, the receipt and the VAT for your country.</p></div></section>''',
         'Digital tools from FABRUNE: an HTML5 game kit, landing page templates and Google Sheets automation. One price, no subscription.', og='../shop/arcade-kit', alt='Arcade Kit from FABRUNE.')
    for x in items:
        s = x['slug']
        demos = ''.join(f'<a class="btn big" href="demo/{d}/index.html">{t}</a>' for d, t in x['demos'])
        shots = ''.join(f'<figure><a href="../img/shop/{s}-{n}.jpg"><img src="../img/shop/{s}-{n}.jpg" alt="{t}" loading="lazy"></a><figcaption>{t}</figcaption></figure>' for n, t in x['shots'])
        li = lambda rows: ''.join(f'<li>{r}</li>' for r in rows)
        faq = ''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q, a in x['faq'])
        ld = ''
        if x['live']:
            ld = '\n<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'Product', 'name': x['title'], 'description': x['short'], 'image': f'https://fabrune.se/img/shop/{s}.jpg', 'brand': {'@type': 'Brand', 'name': 'FABRUNE'},
                'offers': {'@type': 'Offer', 'price': x['price'], 'priceCurrency': 'EUR', 'availability': 'https://schema.org/InStock', 'url': f'https://fabrune.se/shop/{s}.html'}}, ensure_ascii=False) + '</script>'
        price = f'<p class="bigprice">€{x["price"]}<span>{"One payment. VAT may be added for your country." if x["live"] else "Planned price. Not on sale yet."}</span></p>'
        page(f'shop/{s}.html', f'{x["title"]} — FABRUNE', f'''
<section class="phero"><div><p class="eyebrow"><a href="../shop.html">Shop</a> / {x["title"]}</p><h1 class="pt">{x["title"]}</h1><p class="lead">{x["lead"]}</p>{price}<div class="btns">{buy(x, " big")}{demos}</div></div>
<img src="../img/shop/{s}.jpg" alt="{x["title"]}" width="1200" height="630"></section>
<section class="split"><div><h2>What it does</h2><ul class="feats">{li(x["points"])}</ul></div><div class="tile"><h2>What you get</h2><ul class="feats">{li(x["gets"])}</ul><p><strong>What you need.</strong> {x["need"]}</p></div></section>
<section><h2>Have a look</h2><div class="pgal {s}">{shots}</div></section>
<section class="pfaq"><h2>Good to know</h2>{faq}<details><summary>What if it does not work for me?</summary><p>If the product is broken or not what this page says, write to <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a> and we fix it or give your money back. The products are sold without personal help, so the guide covers every step. See the <a href="../terms.html#shop">terms</a>.</p></details></section>
<section><h2>Free guides</h2>{guides(s)}</section>
<section class="cta"><h2>{x["title"]}, €{x["price"]}</h2><p>{"One payment, yours to keep." if x["live"] else "Not on sale yet. Send us a line and we tell you when it is."}</p><div class="btns center">{buy(x, " big")}</div></section>
<section><h2>More from the shop</h2><div class="prods two">{cards([o for o in items if o is not x], "../")}</div></section>''',
             x['short'], 1, og=f'../shop/{s}', alt=x['title'], head=ld)


TERMS = '''<h2 id="shop">Digital products</h2><p>Products in our <a href="shop.html">shop</a> are sold by our payment partner, who is the seller on your receipt and handles payment and VAT. The partner's terms, including its refund rules, are shown at checkout.</p>
<p>Each purchase is one licence for one person or one company. You may use the product in any number of your own and your clients' projects. You may not resell or share the product itself. The full licence is in the download.</p>
<p>The products are delivered as they are described on the product page, without personal support. If something is broken or not as described, e-mail us and we fix it or refund you. Nothing here limits the rights you have as a consumer.</p>
'''
PRIVACY = '''<h2>Shop</h2><p>When you buy a digital product you pay on our payment partner's own page. The partner collects your payment details under its own privacy policy, and we never see your card number. We can see your name, e-mail address, country and what you bought, and use that only to deliver the product, send updates to it and keep our accounts.</p>
'''
