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
SERVICES=[
 dict(slug='automation-ai', name='Automation & AI', tagline='Workflows, AI assistants', icon='⚙', short='Workflows and AI assistants that take the repetitive work off your plate.',
  title='Automation & AI', eyebrow='Services / Automation & AI',
  lead='If someone on your team copies, pastes, sorts, chases or reports the same thing every week, it can probably run by itself. We build the automations and AI assistants that do it.',
  what=[('Workflow automation','Move data between your systems, trigger actions on events and remove manual steps from everyday processes.'),
        ('AI assistants and agents','Assistants that read, write, summarise and answer, connected to your documents, inbox and tools.'),
        ('Documents and e-mail','Sort incoming mail, pull data out of invoices and forms, draft replies and file everything in the right place.'),
        ('Reports and dashboards','Numbers collected from your systems and sent out automatically, daily or weekly, without anyone building a spreadsheet.'),
        ('Integrations','Connect tools that do not talk to each other today: CRM, accounting, e-commerce, calendars and spreadsheets.'),
        ('Scheduled jobs','Things that should happen every morning, every hour or at the end of the month, done on time, every time.')],
  fit=['The same task is done by hand every day or every week','Information is typed from one system into another','Customers wait for answers that could be given at once','You know a process is slow but not where to start'],
  case=('How we use it ourselves','Fabrune runs on its own automation. Our games, this website and our release material are planned, built and packaged with AI-driven workflows and scheduled jobs that do work every day without being asked.')),
 dict(slug='game-development', name='Game development', tagline='Browser & mobile games', icon='🎮', short='Browser and mobile games, from idea to published release.',
  title='Game development', eyebrow='Services / Game development',
  lead='We design, build and publish games that run in the browser and on phones. Our own studio, Fabrune Games, '+('ships them to game portals' if LIVE else 'builds and packages them for game portals')+', so we know the whole road from idea to release.',
  what=[('Browser games','HTML5 games that load fast and run on desktop and mobile without an install.'),
        ('Branded and campaign games','A short, fun game for your brand, campaign or event that people actually want to play and share.'),
        ('Prototypes','A playable version of your idea in days, so you can test it before you invest more.'),
        ('Progression and retention','Levels, unlockable characters, upgrades, missions and daily rewards that bring players back.'),
        ('Publishing','Covers, screenshots, descriptions and packaging for game portals such as CrazyGames.'),
        ('Updates','New levels, characters and fixes for a game that is already live.')],
  fit=['You have a game idea and want to see it playable fast','You want a game for a brand, a campaign or a classroom','You have a game that needs more levels or polish','You want to publish on a web game portal'],
  case=None),
 dict(slug='web-development', name='Web development', tagline='Sites, landing pages', icon='◧', short='Fast, clean websites and landing pages that are easy to keep up to date.',
  title='Web development', eyebrow='Services / Web development',
  lead='Websites and landing pages that load fast, look good on every screen and are easy to change. No heavy platform unless you need one.',
  what=[('Company websites','A clear site that says what you do, who you are and how to reach you.'),
        ('Landing pages','One page for one product, offer or campaign, built to make people act.'),
        ('Web apps and tools','Calculators, booking flows, internal tools and small apps that run in the browser.'),
        ('Speed and SEO basics','Fast pages, correct metadata, share images, sitemaps and the basics search engines look for.'),
        ('Hosting and domains','Set up hosting, domains and e-mail records so everything just works.'),
        ('Content and updates','New pages, sections and text when your business changes.')],
  fit=['You need a website, or the one you have is slow or out of date','You are launching a product or a campaign','You want a small web tool instead of a spreadsheet','You want a site you can grow, not rebuild'],
  case=('This website','fabrune.se is our own work: a static, fast site generated from code, with share images, sitemap and a game section that grows with every release.')),
 dict(slug='tech-consulting', name='Tech & consulting', tagline='Apps, integrations, advice', icon='✦', short='AI integrations, apps, scripts and advice for everything else in tech.',
  title='Tech & consulting', eyebrow='Services / Tech & consulting',
  lead='Not every problem fits a box. If it runs on code or lives on the internet, we can help you figure it out, build it or connect it.',
  what=[('AI integrations','Add AI features to the product or service you already have, using today\'s language models.'),
        ('Apps','Small mobile and web apps for a clear purpose, built and shipped fast.'),
        ('Scripts and data','One-off scripts, data clean-ups, migrations and imports that would take days by hand.'),
        ('Technical advice','A second opinion on tools, platforms and costs before you buy or build.'),
        ('APIs and connectors','Connect services through their APIs, set up keys and keep them working.'),
        ('Prototypes','Try an idea as working software before you commit to a big project.')],
  fit=['You have an idea and are not sure what it takes to build','You want to use AI but do not know where it fits','You need something technical done once, done right','You want help choosing tools'],
  case=None),
]
def svc_tiles(p):
    return ''.join(f'<a class="tile svc" href="{p}services/{v["slug"]}.html"><span class="ico" aria-hidden="true">{v["icon"]}</span><b>{v["name"]}</b><p>{v["short"]}</p><span class="more">Read more →</span></a>' for v in SERVICES)

NAV=[('index.html','Home'),('services.html','Services'),('games.html','Games'),('shop.html','Shop'),('guides.html','Guides'),('about.html','About'),('contact.html','Contact')]
SITE='https://fabrune.se/'
def page(fn, title, body, desc, depth=0, og='fabrune', alt='FABRUNE: Make business move. AI, automation and growth.', head='', ogtype='website', cls=''):
    p='../'*depth
    url=SITE+fn.removesuffix('index.html')
    img=f'{SITE}img/og/{og}.jpg'.replace('og/../','')
    meta=f'''<link rel="canonical" href="{url}">
<meta property="og:site_name" content="FABRUNE"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="{ogtype}">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{alt}">'''+head
    nav=''.join(f'<a href="{p}{h}"{" aria-current=page" if h==fn or (h=="services.html" and fn.startswith("services/")) or (h=="games.html" and fn.startswith(("games/","play/"))) or (h=="shop.html" and fn.startswith("shop/")) or (h=="guides.html" and fn.startswith("guides/")) else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{meta}
<link rel="stylesheet" href="{p}style.css"><link rel="icon" href="{p}img/fmark.svg"></head>
<body{f' class="{cls}"' if cls else ""}><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="{p}index.html"><span class="mark" aria-hidden="true">F</span>FABRUNE</a>
<button class="burger" aria-label="Menu" aria-expanded="false" onclick="var n=document.querySelector('.top nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)">☰</button>
<nav>{nav}<a class="plink" href="{p}portal/"{" aria-current=page" if fn.startswith("portal/") else ""}>Client login</a></nav></header>
<main id="main">{body}</main>
<footer><div class="fcols"><div><b>FABRUNE</b><br>Automation, AI, games, websites and the tech in between. Built and shipped fast. Northern Sweden, 2026.</div>
<div><b>Services</b><br>{"<br>".join(f'<a href="{p}services/{v["slug"]}.html">{v["name"]}</a>' for v in SERVICES)}<br><a href="{p}hantverkare/" hreflang="sv">För hantverkare</a></div>
<div><b>Games</b><br>{"<br>".join(f'<a href="{p}games/{g["slug"]}.html">{g["title"]}</a>' for g in GAMES)}</div>
<div><b>Studio</b><br><a href="{p}shop.html">Shop</a><br><a href="{p}guides.html">Guides</a><br><a href="{p}about.html">About</a><br><a href="{p}contact.html">Contact</a><br><a href="{p}press.html">Press kit</a><br><a href="{p}portal/">Client login</a><br><a href="{p}privacy.html">Privacy</a><br><a href="{p}terms.html">Terms</a></div></div>
<p class="copy">© 2026 FABRUNE</p></footer></body></html>'''
    open(f'{OUT}/{fn}','w').write(html)
def art(g,p):
    return f'<img src="{p}img/{g["cover"]}" alt="{g["title"]} cover art" loading="lazy">'
def card(g,p=''):
    return f'''<article class="card"><a href="{p}games/{g["slug"]}.html">{art(g,p)}</a><div class="cb"><span class="pill">{g["tag"]}</span>
<h3>{g["title"]}</h3><p>{g["short"]}</p><div class="btns">{'<span class="btn soon">Coming soon</span>' if g.get('soon') else f'<a class="btn pop" href="{g["play_url"]}" target="_blank" rel="noopener">Play free</a>'}<a class="btn" href="{p}games/{g["slug"]}.html">More</a></div></div></article>'''
cards=''.join(card(g) for g in GAMES)
# Pip's Open Isle has its own page and, once it is live, a banner first on the home page and the games page.
import isle as _isle
ISLE=next(g for g in GAMES if g['slug']==_isle.SLUG)
BANNER=_isle.banner(ISLE)
import presskit as _press
NEWS='mailto:jesper@fabrune.se?subject='+quote('Subscribe: Fabrune Games news')+'&body='+quote('Hi! Please add me to the Fabrune Games news list (new games and updates).')
def mb(n): return f'{n/1e6:.1f} MB' if n>=1e5 else f'{max(1,round(n/1e3))} kB'
def PRESS_PAGE():
    sz=_press.build(OUT,GAMES,SITE)
    chips=''.join(f'<a href="#{g["slug"]}">{g["title"]}</a>' for g in GAMES)
    facts=[('Studio','Fabrune Games, the game studio of FABRUNE'),('Based in','Northern Sweden'),('Founded','2026'),
           ('Games',f'{num(len(GAMES)).capitalize()} Pip games, '+(f'{num(len(LIVE))} out now' if LIVE else 'coming soon')),('Platform','Web browser (HTML5), desktop and mobile'),
           *([('Published on',portals(LIVE))] if LIVE else []),*([('Coming to',portals(SOON))] if SOON else []),('Price','Free to play'),('Language','English'),
           ('Press contact','<a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>'),('Website','<a href="https://fabrune.se/games.html">fabrune.se/games</a>')]
    dl=lambda rows:'<dl class="facts">'+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)+'</dl>'
    sheets=''
    for g in GAMES:
        status=(f'<a href="{g["play_url"]}" target="_blank" rel="noopener">Out now on {g["portal"]}</a>' if not g['soon'] else f'Coming soon to {g["portal"]}')
        rows=[('Genre',g['genre']),('Status',status),('Platform','Browser, desktop and mobile'),('Orientation',g['orientation']),('Price','Free to play'),('Developer','Fabrune Games')]
        shots=''.join(f'<a href="img/{g["slug"]}-shot{i}.jpg"><img src="img/{g["slug"]}-shot{i}.jpg" alt="{g["title"]} screenshot {i}" loading="lazy"></a>' for i in range(1,g['shots']+1))
        sheets+=f'''<section class="psheet" id="{g["slug"]}"><div class="pshead"><div><span class="pill">{g["tag"]}</span><h2>{g["title"]}</h2></div>
<div class="btns"><a class="btn pop" href="press/{g["slug"]}-press-kit.zip" download>↓ Press kit (zip, {mb(sz[g["slug"]])})</a><a class="btn" href="games/{g["slug"]}.html">Game page</a></div></div>
<div class="psgrid"><div><a href="img/{g["cover"]}">{art(g,'')}</a>{dl(rows)}</div>
<div><p class="lead">{g["short"]}</p><h3>Features</h3><ul class="feats">{''.join(f'<li>{f}</li>' for f in g['features'])}</ul>
<h3>Controls</h3><ul class="ctl">{''.join(f'<li>{c}</li>' for c in g['controls'])}</ul></div></div>
<div class="pshots">{shots}</div></section>'''
    page('press.html','Press kit — Fabrune Games',f'''
<section class="txt wide"><p class="eyebrow"><a href="games.html">Fabrune Games</a> / Press kit</p><h1 class="pt">Press kit</h1>
<p class="lead">Everything you need to write about, review or stream our games: fact sheets, covers, screenshots and logos. Free to use for coverage of our games.</p>
<div class="btns"><a class="btn pop big" href="press/fabrune-games-logos.zip" download>↓ Studio logos (zip, {mb(sz["logos"])})</a><a class="btn big" href="mailto:jesper@fabrune.se?subject={quote('Press: Fabrune Games')}">Contact press</a></div></section>
<section class="split pstudio"><div><h2>About the studio</h2>
<p>Fabrune Games is the in-house game studio of FABRUNE, a small company from the north of Sweden working with AI, automation and the web. We make bright, friendly and addictive browser games that start in seconds, run on any phone or computer and are free to play: {WHERE}.</p>
<p>Every game is built with the same fast, AI-driven workflow we use for client projects. That lets a very small team ship full games with many stages, unlockable characters, upgrades, missions and daily rewards.</p>
<h3>Meet Pip</h3><p>All our games star <b>Pip</b>, a small adventurer in a red cap with a brown backpack whose power is to glide. Pip is joined by friends you unlock as you play: <b>Mochi</b> (super jump), <b>Bolt</b> the robot (dash and speed), <b>Luna</b>, <b>Fern</b>, <b>Sunny</b>, <b>Coco</b> the bear and <b>Nova</b> the astronaut.</p></div>
<div class="tile"><h2>Studio facts</h2>{dl(facts)}</div></section>
<nav class="pchips" aria-label="Games in the press kit">{chips}</nav>
{sheets}
<section class="split"><div class="tile"><h2>Using our assets</h2><p>{_press.USAGE} A link to the game page or to fabrune.se is appreciated.</p><p>Need a different size, a key art without text, a video or a playable preview build? Just ask.</p></div>
<div class="tile"><h2>Follow Fabrune Games</h2><p>Get a short e-mail when we release a new game or a big update. No spam, unsubscribe any time.</p>
<div class="btns"><a class="btn pop" href="{NEWS}">Get news about new games</a><a class="btn" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></div></section>''',
     f'Fabrune Games press kit: fact sheets, covers, screenshots and logos for {names(GAMES)}.',og='games',alt='Fabrune Games press kit.')
def gal(g):
    if not g.get('shots'): return ''
    im=''.join(f'<img src="../img/{g["slug"]}-shot{s}.jpg" alt="{g["title"]} screenshot {s}" loading="lazy">' for s in range(1,g['shots']+1))
    return f'<section><h2>Screenshots</h2><div class="shots">{im}</div></section>'
# /play/ is where the Instagram link leads: one tap from here starts a game. Links open in the same tab,
# because in-app browsers handle new tabs badly. PLAYBAR is the way there from the home page on phones.
PLAYBAR=f'''<a class="playbar" href="play/"><span class="pthumbs" aria-hidden="true">{"".join(f'<img src="img/play/{g["slug"]}-s.webp" alt="" width="320" height="180">' for g in LIVE[:3])}</span><span class="pbt"><b>Pip's games</b><small>Free to play</small></span><span class="pgo">Play</span></a>''' if LIVE else ''
if LIVE:
    big=''.join(f'''<a class="pcard" href="{g["play_url"]}" aria-label="Play {g["title"]}"><img src="../img/play/{g["slug"]}.webp" alt="" width="800" height="450"{' fetchpriority="high"' if i==0 else ''}>
<span class="pinfo"><span><b>{g["title"]}</b><small>{g["hook"]}</small></span><span class="pgo">▶ Play</span></span></a>''' for i,g in enumerate(LIVE))
    small=''.join(f'<li><a href="../games/{g["slug"]}.html"><img src="../img/play/{g["slug"]}-s.webp" alt="" width="320" height="180" loading="lazy">{g["title"]}</a></li>' for g in SOON)
    page('play/index.html',"Play Pip's games free | Fabrune Games",f'''<section class="phead2"><h1>Pick a game and play</h1><p>Free in your browser. No download.</p></section>
<section class="pcards">{big}</section>
'''+(f'<section class="psoon"><h2>Coming soon</h2><ul>{small}</ul></section>' if SOON else ''),f'Play {names(LIVE)} free in your browser, on your phone or computer.',1,og='games',alt=f'Fabrune Games: {names(GAMES[:3])}.',cls='playpage')
page('index.html','FABRUNE — Intelligent Business Automation',f'''
{BANNER or PLAYBAR}<section class="hero"><p class="eyebrow">Intelligent business automation</p><h1>Make business<br><em>move.</em></h1>
<p class="tri">AI <i>/</i> Automation <i>/</i> Growth</p>
<p class="lead">We build automations, AI tools, games and websites that do the work, so people can do the rest.</p>
<div class="btns"><a class="btn pop big" href="contact.html">Get in touch →</a><a class="btn big" href="services.html">Our services</a></div></section>
<section id="what"><div class="ghead"><div><p class="eyebrow">Services</p><h2>What we do</h2><p class="lead">One small team for everything that runs on code. Tell us the problem, we build the thing that solves it.</p></div>
<a class="btn" href="services.html">All services →</a></div><div class="four">{svc_tiles('')}</div></section>
<section class="gband"><div class="ghead"><div><p class="eyebrow">Fabrune Games</p><h2>We build products, too.</h2>
<p>Our in-house studio makes bright, addictive browser games starring Pip. Designed, built and shipped with the same AI-driven workflow we use for clients.</p></div>
<a class="btn" href="games.html">All games →</a></div><div class="grid">{cards}</div></section>
<section><div class="ghead"><div><p class="eyebrow">Shop</p><h2>Take it and build</h2><p class="lead">The tools we made for our own work, ready for yours.</p></div><a class="btn" href="shop.html">Visit the shop →</a></div><div class="prods">{_shop.cards(PRODUCTS)}</div></section>
<section class="cta"><h2>Have something that should run by itself?</h2><p>Tell us what eats your time. We'll tell you what can be automated.</p>
<div class="btns center"><a class="btn pop big" href="contact.html#enquiry">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
''','FABRUNE builds automations, AI tools, websites and games, including the Pip browser games. Make business move.')
page('games.html','Games — Fabrune',f'''{BANNER}<section><h1 class="pt">Fabrune Games</h1><p class="lead">Bright, addictive browser games starring Pip. {PLAY}</p><div class="grid">{cards}</div></section>
<section class="tile pband"><div><p class="eyebrow">Press and creators</p><h2>Writing about our games or making a video?</h2><p>Fact sheets, covers, screenshots and logos for every game, ready to download.</p></div>
<div class="btns"><a class="btn pop" href="press.html">Press kit →</a><a class="btn" href="{NEWS}">Get news about new games</a></div></section>''',f'Fabrune Games: {names(GAMES)}.',og='games',alt=f'Fabrune Games: {names(GAMES[:3])}.')
for g in GAMES:
    feats=''.join(f'<li>{f}</li>' for f in g['features'])
    others=''.join(card(o,'../') for o in GAMES if o is not g)
    if g is ISLE: _isle.build(page,g,''.join(card(o,'../') for o in GAMES if o is not g and not o['soon']),NEWS); continue
    page(f'games/{g["slug"]}.html',f'{g["title"]} — {"coming soon" if g["soon"] else "play free"} | Fabrune',f'''
<section class="game"><div class="gart">{art(g,'../')}</div><div><span class="pill">{g["tag"]}</span><h1 class="pt">{g["title"]}</h1><p class="lead">{g["short"]}</p>
<ul class="feats">{feats}</ul><div class="btns">{f'<span class="btn big soon">Coming soon to {g["portal"]}</span>' if g.get('soon') else f'<a class="btn pop big" href="{g["play_url"]}" target="_blank" rel="noopener">▶ Play free on {g["portal"]}</a>'}</div></div></section>
{gal(g)}<section><h2>More Fabrune Games</h2><div class="grid">{others}</div></section>''',g['short'],1,og=g['slug'],alt=f'{g["title"]} cover art with Pip.')
STEPS='''<ol class="steps"><li><b>Tell us the problem</b><span>Write a few lines about what you want done. No forms, no sales calls you did not ask for.</span></li>
<li><b>Get a clear proposal</b><span>We come back with what we would build, how long it takes and what it costs.</span></li>
<li><b>We build and ship</b><span>You see something working early, often within days, and give feedback as we go.</span></li>
<li><b>Improve</b><span>Once it runs, we measure and make it better, or hand it over to you.</span></li></ol>'''
def mail(subj): return 'mailto:jesper@fabrune.se?subject='+subj.replace(' ','%20').replace('&','%26')
page('services.html','Services — FABRUNE',f'''
<section class="txt wide"><p class="eyebrow">Services</p><h1 class="pt">Everything that runs on code.</h1>
<p class="lead">Automation, AI, games, websites and the tech in between. One small team that builds and ships fast, and talks to you in plain language.</p></section>
<section><div class="four">{svc_tiles('')}</div></section>
<section><h2>How a project works</h2>{STEPS}</section>
<section class="cta"><h2>Not sure where your idea fits?</h2><p>Describe it in a few lines. We'll tell you how we would solve it.</p>
<div class="btns center"><a class="btn pop big" href="contact.html#enquiry">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
''','FABRUNE services: automation and AI, game development, web development, and tech consulting.',og='services',alt='FABRUNE services: automation, AI, games and web.')
for v in SERVICES:
    tiles=''.join(f'<div class="tile"><b>{a}</b><p>{b}</p></div>' for a,b in v['what'])
    fit=''.join(f'<li>{x}</li>' for x in v['fit'])
    if v['slug']=='game-development':
        case=f'''<section class="gband"><div class="ghead"><div><p class="eyebrow">Our work</p><h2>Fabrune Games</h2>
<p>Our own studio has built {num(len(GAMES))} games, {WHERE}. Each game has levels, unlockable characters, upgrades and daily rewards. The same team and process is available for your project.</p></div>
<a class="btn" href="../games.html">All games →</a></div><div class="grid">{''.join(card(g,'../') for g in GAMES)}</div></section>'''
    elif v['case']:
        case=f'<section class="tile case"><p class="eyebrow">Our work</p><h2>{v["case"][0]}</h2><p>{v["case"][1]}</p></section>'
    else: case=''
    others=''.join(f'<a class="tile svc" href="{o["slug"]}.html"><span class="ico" aria-hidden="true">{o["icon"]}</span><b>{o["name"]}</b><p>{o["short"]}</p><span class="more">Read more →</span></a>' for o in SERVICES if o is not v)
    page(f'services/{v["slug"]}.html',f'{v["title"]} — FABRUNE',f'''
<section class="txt wide"><p class="eyebrow"><a href="../services.html">Services</a> / {v["name"]}</p><h1 class="pt">{v["title"]}</h1><p class="lead">{v["lead"]}</p>
<div class="btns"><a class="btn pop big" href="../contact.html?service={quote(v['name'])}#enquiry">Get a proposal →</a></div></section>
<section><h2>What we build</h2><div class="three">{tiles}</div></section>
<section class="split"><div><h2>A good fit if</h2><ul class="feats">{fit}</ul></div><div><h2>How it works</h2>{STEPS}</div></section>
{case}
<section class="cta"><h2>Have a project in mind?</h2><p>Tell us what you want to get done. We'll get back to you quickly.</p>
<div class="btns center"><a class="btn pop big" href="../contact.html?service={quote(v['name'])}#enquiry">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
<section><h2>Other services</h2><div class="three">{others}</div></section>''',f'{v["short"]} {v["name"]} from FABRUNE.',1,og='services',alt=f'FABRUNE services: {v["name"]}.')

page('about.html','About — FABRUNE','''<section class="txt"><h1 class="pt">About FABRUNE</h1>
<p class="lead">FABRUNE is a small Swedish company working at the intersection of AI, automation and growth, founded in 2026 in the north of Sweden.</p>
<p>We believe most businesses spend too much time on work a machine could do. We build the tools, workflows and products that take that work away: <a href="services/automation-ai.html">automation and AI</a>, <a href="services/game-development.html">games</a>, <a href="services/web-development.html">websites</a> and <a href="services/tech-consulting.html">the tech in between</a>.</p>
<h2>Fabrune Games</h2><p>Fabrune Games is our in-house studio. We make bright, friendly browser games starring Pip: '''+WHERE+'''. Every game is built with the same fast, AI-driven process we use for client work.</p>
<h2>How we work</h2><ul><li><b>Ship fast.</b> Something working in days, not months.</li><li><b>Measure.</b> Improve with real numbers, not guesses.</li><li><b>Keep it simple.</b> Tools people actually use.</li></ul></section>''','About FABRUNE: AI, automation and growth from the north of Sweden.')
# Enquiry form. FORM_ENDPOINT = URL of the fabrune-enquiry Cloudflare Worker (worker/), which mails Jesper and sends
# the customer an automatic welcome e-mail with prices. Empty = the form opens a pre-filled e-mail instead.
FORM_ENDPOINT='https://fabrune-enquiry.fabrune.workers.dev/'
def opts(): return ''.join(f'<label class="opt"><input type="checkbox" name="service" value="{v["name"]}"><span class="ob"><span class="oi" aria-hidden="true">{v["icon"]}</span><span class="ot"><b>{v["name"]}</b><small>{v["tagline"]}</small></span><span class="tick" aria-hidden="true"></span></span></label>' for v in SERVICES)
FORMNOTE=('. The form is handled by Cloudflare (which runs our form service) and Resend (which delivers the e-mails), both acting on our behalf. When you send an enquiry you automatically receive a confirmation e-mail with our prices and some questions about your project' if FORM_ENDPOINT else '')
def fld(name,label,typ='text',req=False,ac='',ph='',extra=''):
    opt='' if req else ' <span class="optl">Optional</span>'
    return f'''<div class="f"><label for="f-{name}">{label}{opt}</label><input id="f-{name}" name="{name}" type="{typ}"{' required' if req else ''}{f' autocomplete="{ac}"' if ac else ''}{f' placeholder="{ph}"' if ph else ''}{extra} aria-describedby="e-{name}"><p class="ferr" id="e-{name}"></p></div>'''
CONTACT=f'''<section class="chero"><p class="eyebrow">Get a proposal</p><h1 class="pt">Tell us what you want to build.</h1>
<p class="lead">Fill in the form and we will come back with a proposal: what we would build, how long it takes and what it costs.</p></section>
<section class="contact">
<div class="fwrap"><form id="enquiry" class="form" novalidate>
<div class="fsec"><h2><span class="n">1</span>What do you need?</h2><p class="hint">Choose one or more. Not sure? Leave it empty.</p><div class="opts">{opts()}</div></div>
<div class="fsec"><h2><span class="n">2</span>About the project</h2>
<div class="f"><label for="f-message">Describe the project</label><textarea id="f-message" name="message" rows="5" required aria-describedby="e-message" placeholder="What should be built or automated, and what tools do you use today?"></textarea><p class="ferr" id="e-message"></p></div>
<div class="f"><label for="f-timeline">When do you need it? <span class="optl">Optional</span></label><div class="sel"><select id="f-timeline" name="timeline"><option value="">Select a time frame</option><option>As soon as possible</option><option>Within a month</option><option>In 1 to 3 months</option><option>Later this year</option><option>Just exploring</option></select></div></div></div>
<div class="fsec"><h2><span class="n">3</span>Your details</h2><div class="row">
{fld('name','Name',req=True,ac='name')}{fld('company','Company',ac='organization')}</div><div class="row">
{fld('email','E-mail','email',True,'email')}{fld('phone','Phone','tel',ac='tel')}</div></div>
<input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="fsend"><button class="btn pop big" type="submit">Send enquiry</button><p class="small">Used only to answer you. <a href="privacy.html">Privacy policy</a></p></div>
<p id="fstatus" class="fstatus" role="status" aria-live="polite"></p></form>
<div id="fdone" class="fdone" hidden tabindex="-1"><span class="big-tick" aria-hidden="true"></span><h2 id="fdone-h">Thanks, we got it.</h2><p id="fdone-t">We will read your enquiry and get back to you by e-mail.</p><a class="btn" href="index.html">Back to home</a></div></div>
<aside class="cside"><div class="tile"><h2>What happens next</h2><ol class="mini"><li><b>We read your enquiry</b><span>and ask if anything is unclear.</span></li><li><b>You get a proposal</b><span>with scope, time plan and price.</span></li><li><b>You decide</b><span>No commitment until you say yes.</span></li></ol></div>
<div class="tile"><h2>Prefer e-mail?</h2><p><a class="mlink" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p><p class="small">Game bugs and press questions go to the same address.</p></div></aside></section>
<script>(function(){{var K="{FORM_ENDPOINT}",t0=Date.now(),f=document.getElementById("enquiry"),st=document.getElementById("fstatus");
var q=new URLSearchParams(location.search).get("service");if(q)f.querySelectorAll("[name=service]").forEach(function(c){{if(c.value===q)c.checked=true}});
var M={{name:"Please enter your name.",email:"Please enter a valid e-mail address.",message:"Please tell us a little about the project."}};
function chk(el){{var e=document.getElementById("e-"+el.name),bad=!el.checkValidity();el.setAttribute("aria-invalid",bad);if(e)e.textContent=bad?M[el.name]:"";return !bad}}
["name","email","message"].forEach(function(n){{var el=f.elements[n];el.addEventListener("blur",function(){{if(el.value)chk(el)}});el.addEventListener("input",function(){{if(el.getAttribute("aria-invalid")==="true")chk(el)}})}});
function done(h,t){{f.hidden=true;var d=document.getElementById("fdone");if(h){{document.getElementById("fdone-h").textContent=h;document.getElementById("fdone-t").textContent=t}}d.hidden=false;d.focus();d.scrollIntoView({{block:"center"}})}}
f.addEventListener("submit",function(e){{e.preventDefault();var first=null;["message","name","email"].forEach(function(n){{if(!chk(f.elements[n])&&!first)first=f.elements[n]}});
if(first){{st.textContent="";first.focus();return}}if(f.botcheck.checked)return;
var d=new FormData(f),sv=d.getAll("service").join(", ")||"Not sure yet";
var lines=["Name: "+d.get("name"),"Company: "+(d.get("company")||"-"),"E-mail: "+d.get("email"),"Phone: "+(d.get("phone")||"-"),"Services: "+sv,"Timeline: "+(d.get("timeline")||"-"),"","Project:",d.get("message")];
var subj="Enquiry: "+sv+" ("+d.get("name")+")";
if(!K){{location.href="mailto:jesper@fabrune.se?subject="+encodeURIComponent(subj)+"&body="+encodeURIComponent(lines.join("\\n"));done("Almost done: press send.","Your e-mail app has opened with the enquiry filled in. Press send there and we will get back to you.");return}}
var b=f.querySelector("button");b.disabled=true;b.textContent="Sending…";st.textContent="";
fetch(K,{{method:"POST",headers:{{"Content-Type":"application/json"}},body:JSON.stringify({{name:d.get("name"),email:d.get("email"),company:d.get("company"),phone:d.get("phone"),services:d.getAll("service"),timeline:d.get("timeline"),message:d.get("message"),lang:navigator.language||"",elapsed:Date.now()-t0,botcheck:false}})}})
.then(function(r){{return r.json()}}).then(function(j){{if(!j.ok)throw j;done("Thanks, we got it.","Check your inbox: we just sent you a confirmation with our prices and a few questions about your project.")}})
.catch(function(j){{st.textContent=j&&j.error==="rate"?"Too many enquiries in a short time. Please wait a few minutes or e-mail jesper@fabrune.se.":"Something went wrong. Please try again or e-mail jesper@fabrune.se.";st.className="fstatus err";b.disabled=false;b.textContent="Send enquiry"}})}})}})();</script>'''
page('contact.html','Get a proposal — Fabrune',CONTACT,'Get a proposal from Fabrune: automation, AI, games, websites or other tech projects.')

page('privacy.html','Privacy policy — Fabrune',f'''<section class="txt"><h1 class="pt">Privacy policy</h1><p><i>Last updated: 23 December 2026</i></p>
<h2>This website</h2><p>fabrune.se does not use cookies, analytics or tracking. The public pages do not ask you for any personal data. Our web host may keep standard server logs (such as IP address and time of visit) for security and operation.</p>
<h2>Our games</h2><p>Our games are played on game portals such as Playgama and CrazyGames. Game progress is saved in your browser (local storage) and, if you are logged in on the portal, possibly in your account there. The portal shows the ads, and its own privacy policy applies when you play there. Our games do not collect names, e-mail addresses or other personal data.</p>
<h2>E-mail and the enquiry form</h2><p>If you e-mail us or send an enquiry through a form on this site, we use your name, contact details and message only to answer you and to handle a possible project, and delete them when they are no longer needed. Enquiries from the form are delivered to us by e-mail{FORMNOTE}.</p>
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
page('404.html','Page not found — Fabrune','<section class="txt center"><h1 class="pt">Page not found</h1><p class="lead">That page does not exist.</p><p class="btns"><a class="btn pop big" href="/index.html">Back home</a></p></section>','Page not found.')
open(f'{OUT}/img/fmark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#15181d"/><path d="M20 14h26v9H30v7h13v9H30v11H20z" fill="#d8ff4f"/></svg>')
open(f'{OUT}/img/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#5db8ff"/><circle cx="32" cy="38" r="15" fill="#ffd0a8"/><path d="M15 33q2-17 17-17t17 17z" fill="#e8332a"/><rect x="40" y="29" width="16" height="5" rx="2.5" fill="#e8332a"/><circle cx="27" cy="39" r="2.2" fill="#1d2350"/><circle cx="37" cy="39" r="2.2" fill="#1d2350"/><circle cx="23" cy="44" r="2.5" fill="#ff9aa8"/><circle cx="41" cy="44" r="2.5" fill="#ff9aa8"/></svg>')
PRESS_PAGE()  # needs img/fmark.svg and img/favicon.svg for the logo pack
urls=['','services.html','hantverkare/']+[f'services/{v["slug"]}.html' for v in SERVICES]+['shop.html']+[f'shop/{x["slug"]}.html' for x in PRODUCTS]+['guides.html']+[f'guides/{g["slug"]}.html' for g in GUIDES]+['play/'][:len(LIVE)]+['games.html','press.html','about.html','contact.html','privacy.html','terms.html']+[f'games/{g["slug"]}.html' for g in GAMES]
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
 head='\n<meta name="robots" content="noindex">')
