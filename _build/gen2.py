import os, shutil, sys
from urllib.parse import quote
OUT = sys.argv[1]
os.makedirs(OUT+'/games', exist_ok=True); os.makedirs(OUT+'/services', exist_ok=True); os.makedirs(OUT+'/img', exist_ok=True); os.makedirs(OUT+'/fonts', exist_ok=True); os.makedirs(OUT+'/portal', exist_ok=True); os.makedirs(OUT+'/shop', exist_ok=True); os.makedirs(OUT+'/guides', exist_ok=True); os.makedirs(OUT+'/play', exist_ok=True)
PF='/mnt/project-files/'
for w in ('400','600','700'):
    f=f'{PF}pips-run/fonts/fredoka-latin-{w}-normal.woff2'
    if os.path.exists(f): shutil.copy(f, f'{OUT}/fonts/')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import games as _games
# The game catalogue is _build/games.json: one row per game -> card, landing page, footer link, sitemap, OG image.
GAMES=_games.load()
_games.import_images(OUT, GAMES)
_games.play_images(OUT, GAMES)
NUM=['zero','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve']
def num(n): return NUM[n] if n<len(NUM) else str(n)
def names(gs):
    t=[g['title'] for g in gs]
    return t[0] if len(t)<2 else ', '.join(t[:-1])+' and '+t[-1]
# Digital products are in _build/products.json, the pages in _build/shop.py.
import shop as _shop
PRODUCTS=_shop.load()
# Guides that lead to the products: _build/guides/ and _build/guides.py.
import guides as _guides
GUIDES=_guides.load(PRODUCTS)
LIVE=[g for g in GAMES if not g['soon']]
# Texts about where to play follow the statuses in games.json: nothing says "out now" until a game is live.
SOON=[g for g in GAMES if g['soon']]
def portals(gs): return ' and '.join(dict.fromkeys(g['portal'] for g in gs))
def count(gs): return 'all' if len(gs)==len(GAMES) else num(len(gs))
WHERE=' and '.join(([f'{count(LIVE)} out now on {portals(LIVE)}'] if LIVE else [])+([f'{count(SOON)} coming soon to {portals(SOON)}'] if SOON else []))
PLAY=f'Free to play: {WHERE}.'
GAMEDEV=dict(slug='game-development', name='Game development', tagline='Browser & mobile games', icon='🎮', short='Browser and mobile games, from idea to published release.',
  title='Game development', eyebrow='Services / Game development',
  lead='We design, build and publish games that run in the browser and on phones. Our own studio, Fabrune Games, '+('ships them to game portals' if LIVE else 'builds and packages them for game portals')+', so we know the whole road from idea to release.',
  what=[('Browser games','HTML5 games that load fast and run on desktop and mobile without an install.'),
        ('Branded and campaign games','A short, fun game for your brand, campaign or event that people actually want to play and share.'),
        ('Prototypes','A playable version of your idea in days, so you can test it before you invest more.'),
        ('Progression and retention','Levels, unlockable characters, upgrades, missions and daily rewards that bring players back.'),
        ('Publishing','Covers, screenshots, descriptions and packaging for game portals such as CrazyGames.'),
        ('Updates','New levels, characters and fixes for a game that is already live.')],
  fit=['You have a game idea and want to see it playable fast','You want a game for a brand, a campaign or a classroom','You have a game that needs more levels or polish','You want to publish on a web game portal'],
  case=None)
NAV=[('games.html','Games'),('play/','Play'),('shop.html','Shop'),('guides.html','Guides'),('press.html','Press kit')]
SITE='https://fabrune.se/'
def page(fn, title, body, desc, depth=0, og='fabrune', alt='FABRUNE: Make business move. AI, automation and growth.', head='', ogtype='website', cls='', games=True):
    p='../'*depth
    url=SITE+fn.removesuffix('index.html')
    img=f'{SITE}img/og/{og}.jpg'.replace('og/../','')
    meta=f'''<link rel="canonical" href="{url}">
<meta property="og:site_name" content="FABRUNE"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="{ogtype}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{alt}">'''+head
    nav=''.join(f'<a href="{p}{h}"{" aria-current=page" if h==fn or (h=="games.html" and fn.startswith("games/")) or (h=="play/" and fn.startswith("play/")) or (h=="shop.html" and fn.startswith("shop/")) or (h=="guides.html" and fn.startswith("guides/")) else ""}>{t}</a>' for h,t in NAV)
    if not games: nav=f'<a href="{p or "./"}" hreflang="sv">fabrune.se</a>'
    foot=f'''<footer><div class="fcols"><div><b>FABRUNE GAMES</b><br>Free browser games, made in northern Sweden.</div>
<div><b>Games</b><br>{"<br>".join(f'<a href="{p}games/{g["slug"]}.html">{g["title"]}</a>' for g in GAMES)}</div>
<div><b>Studio</b><br><a href="{p}shop.html">Shop</a><br><a href="{p}guides.html">Guides</a><br><a href="{p}press.html">Press kit</a><br><a href="{p}services/game-development.html">Game development</a></div>
<div><b>Fabrune</b><br><a href="{p or './'}" hreflang="sv">För företag (svenska)</a><br><a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a><br><a href="{p}portal/">Client login</a><br><a href="{p}privacy.html">Privacy</a><br><a href="{p}terms.html">Terms</a></div></div>
<p class="copy">© 2026 FABRUNE</p></footer>''' if games else f'<footer><a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></footer>'
    home,name=(f'{p}games.html','FABRUNE GAMES') if games else (p or './','FABRUNE')
    html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{meta}
<link rel="stylesheet" href="{p}style.css"><link rel="icon" href="{p}img/fmark.svg"></head>
<body{f' class="{cls}"' if cls else ""}><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="{home}"><span class="mark" aria-hidden="true">F</span>{name}</a>
<button class="burger" aria-label="Menu" aria-expanded="false" onclick="var n=document.querySelector('.top nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)">☰</button>
<nav>{nav}</nav></header>
<main id="main">{body}</main>
{foot}</body></html>'''
    open(f'{OUT}/{fn}','w').write(html)
def art(g,p):
    return f'<img src="{p}img/{g["cover"]}" alt="{g["title"]} cover art" loading="lazy">'
def card(g,p=''):
    return f'''<article class="card"><a href="{p}games/{g["slug"]}.html">{art(g,p)}</a><div class="cb"><span class="pill">{g["tag"]}</span>
<h3>{g["title"]}</h3><p>{g["short"]}</p><div class="btns">{'<span class="btn soon">Coming soon</span>' if g.get('soon') else f'<a class="btn pop" href="{g["play_url"]}" target="_blank" rel="noopener">Play free</a>'}<a class="btn" href="{p}games/{g["slug"]}.html">More</a></div></div></article>'''
STEPS='''<ol class="steps"><li><b>Tell us the problem</b><span>Write a few lines about what you want done. No forms, no sales calls you did not ask for.</span></li>
<li><b>Get a clear proposal</b><span>We come back with what we would build, how long it takes and what it costs.</span></li>
<li><b>We build and ship</b><span>You see something working early, often within days, and give feedback as we go.</span></li>
<li><b>Improve</b><span>Once it runs, we measure and make it better, or hand it over to you.</span></li></ol>'''
for v in [GAMEDEV]:
    tiles=''.join(f'<div class="tile"><b>{a}</b><p>{b}</p></div>' for a,b in v['what'])
    fit=''.join(f'<li>{x}</li>' for x in v['fit'])
    case=f'''<section class="gband"><div class="ghead"><div><p class="eyebrow">Our work</p><h2>Fabrune Games</h2>
<p>Our own studio has built {num(len(GAMES))} games, {WHERE}. Each game has levels, unlockable characters, upgrades and daily rewards. The same team and process is available for your project.</p></div>
<a class="btn" href="../games.html">All games →</a></div><div class="grid">{''.join(card(g,'../') for g in GAMES)}</div></section>'''
    page(f'services/{v["slug"]}.html',f'{v["title"]} — FABRUNE',f'''
<section class="txt wide"><p class="eyebrow"><a href="../games.html">Fabrune Games</a> / {v["name"]}</p><h1 class="pt">{v["title"]}</h1><p class="lead">{v["lead"]}</p>
<div class="btns"><a class="btn pop big" href="mailto:jesper@fabrune.se?subject={quote('Game development')}">Get a proposal →</a></div></section>
<section><h2>What we build</h2><div class="three">{tiles}</div></section>
<section class="split"><div><h2>A good fit if</h2><ul class="feats">{fit}</ul></div><div><h2>How it works</h2>{STEPS}</div></section>
{case}
<section class="cta"><h2>Have a project in mind?</h2><p>Tell us what you want to get done. We'll get back to you quickly.</p>
<div class="btns center"><a class="btn pop big" href="mailto:jesper@fabrune.se?subject={quote('Game development')}">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
''',f'{v["short"]} {v["name"]} from FABRUNE.',1,og='services',alt=f'FABRUNE services: {v["name"]}.')

page('privacy.html','Privacy policy — Fabrune',f'''<section class="txt"><h1 class="pt">Privacy policy</h1><p><i>Last updated: 23 December 2026</i></p>
<h2>This website</h2><p>fabrune.se does not use cookies, analytics or tracking. The public pages do not ask you for any personal data. Our web host may keep standard server logs (such as IP address and time of visit) for security and operation.</p>
<h2>Our games</h2><p>Our games are played on game portals such as Playgama and CrazyGames. Game progress is saved in your browser (local storage) and, if you are logged in on the portal, possibly in your account there. The portal shows the ads, and its own privacy policy applies when you play there. Our games do not collect names, e-mail addresses or other personal data.</p>
<h2>E-mail and the enquiry form</h2><p>If you e-mail us or send an enquiry through a form on this site, we use your name, contact details and message only to answer you and to handle a possible project, and delete them when they are no longer needed. Enquiries from the form are delivered to us by e-mail. The form is handled by Cloudflare (which runs our form service) and Resend (which delivers the e-mails), both acting on our behalf. When you send an enquiry you automatically receive a confirmation e-mail.</p>
<h2>Client portal</h2><p>Clients who log in to the <a href="portal/">client portal</a> are identified by their e-mail address. The portal shows project status, invoices and documents for the client\'s own company only. Data and login are handled by our database provider Supabase, hosted in the EU. When you are logged in, a login token is kept in your browser\'s local storage until you log out; no tracking cookies are used.</p>
{_shop.PRIVACY}<h2>Your rights</h2><p>Under the GDPR you can ask what data we hold about you, and ask us to correct or delete it. Contact <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>. You may also complain to the Swedish Authority for Privacy Protection (IMY).</p></section>''','Fabrune privacy policy.')
_shop.build(page,PRODUCTS,lambda slug:_guides.cards(_guides.for_product(GUIDES,slug),'../'))
_guides.build(page,GUIDES,_shop.buy)
page('terms.html','Terms of use — Fabrune','''<section class="txt"><h1 class="pt">Terms of use</h1><p><i>Last updated: 23 December 2026</i></p>
<h2>Use of the site</h2><p>You may browse fabrune.se and share links to it freely. Please do not copy, re-host or sell our games, artwork or text without written permission.</p>
<h2>Games</h2><p>Our games are free to play on game portals such as Playgama and CrazyGames, and the portal's own terms apply there. Games are provided "as is". We work hard to keep them fun and bug-free, but cannot guarantee they are always available or free of errors.</p>
<h2>Intellectual property</h2><p>Pip, Mochi, Bolt, the FABRUNE name and all game content belong to Fabrune. Fonts and other third-party assets are used under their own licences.</p>
'''+_shop.TERMS+'''<h2>Changes</h2><p>We may update these terms. The date above shows the latest version.</p>
<h2>Contact</h2><p><a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p></section>''','Fabrune terms of use.')
# The Swedish pages for companies, 404 included: _build/foretag.py and _build/foretag.css.
import foretag as _foretag
_foretag.build(OUT)
open(f'{OUT}/img/fmark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#15181d"/><path d="M20 14h26v9H30v7h13v9H30v11H20z" fill="#d8ff4f"/></svg>')
open(f'{OUT}/img/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#5db8ff"/><circle cx="32" cy="38" r="15" fill="#ffd0a8"/><path d="M15 33q2-17 17-17t17 17z" fill="#e8332a"/><rect x="40" y="29" width="16" height="5" rx="2.5" fill="#e8332a"/><circle cx="27" cy="39" r="2.2" fill="#1d2350"/><circle cx="37" cy="39" r="2.2" fill="#1d2350"/><circle cx="23" cy="44" r="2.5" fill="#ff9aa8"/><circle cx="41" cy="44" r="2.5" fill="#ff9aa8"/></svg>')
# Fabrune Games (games.html, games/, play/, press.html) has its own template and style: _build/gamesite.py and games.css.
# It can also be built alone: python3 _build/gamesite.py <OUT>. It needs img/fmark.svg and img/favicon.svg from above.
import gamesite as _gamesite
_gamesite.build(OUT)
urls=['','services.html','hantverkare/']+[f'services/{v["slug"]}.html' for v in _foretag.SUB+[GAMEDEV]]+['shop.html']+[f'shop/{x["slug"]}.html' for x in PRODUCTS]+['guides.html']+[f'guides/{g["slug"]}.html' for g in GUIDES]+['about.html','contact.html','integritet.html','privacy.html','terms.html']+_gamesite.urls()
open(f'{OUT}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>https://fabrune.se/{u}</loc></url>' for u in urls)+'</urlset>\n')
open(f'{OUT}/robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: https://fabrune.se/sitemap.xml\n')

# Client portal (portal/). Set PORTAL_URL + PORTAL_KEY to the Supabase project URL and anon (public) key.
# Empty = the login page shows a notice; the demo is always available at portal/?demo
PORTAL_URL='https://gcbjcbqatnjcgkkzdakm.supabase.co'
PORTAL_KEY='sb_publishable_GVhog1C2MBh00k6PIwuGjg_ztWJraki'
import json as _json
open(f'{OUT}/portal/config.js','w').write('window.FAB_PORTAL='+_json.dumps({'url':PORTAL_URL,'key':PORTAL_KEY})+';\n')
shutil.copy(os.path.join(os.path.dirname(os.path.abspath(__file__)),'portal.js'), f'{OUT}/portal/portal.js')
page('portal/index.html','Client portal — FABRUNE','''<section class="portal" id="portal" aria-live="polite"><p class="pload">Loading…</p></section>
<noscript><p class="txt">The client portal needs JavaScript.</p></noscript>
<script src="config.js"></script><script src="portal.js"></script>''','Log in to follow your project with Fabrune: progress, next steps, invoices and documents.',1,
 head='\n<meta name="robots" content="noindex">',games=False)
