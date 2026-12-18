import os, shutil, sys
OUT = sys.argv[1]
os.makedirs(OUT+'/games', exist_ok=True); os.makedirs(OUT+'/img', exist_ok=True); os.makedirs(OUT+'/fonts', exist_ok=True)
PF='/mnt/project-files/'
for w in ('400','600','700'):
    shutil.copy(f'{PF}pips-run/fonts/fredoka-latin-{w}-normal.woff2', f'{OUT}/fonts/')
for g in ('pips-glide','pips-run'):
    for c in ('landscape-1920x1080','square-800x800'):
        shutil.copy(f'{PF}{g}/covers/cover-{c}.png', f'{OUT}/img/{g}-{c.split("-")[0]}.png')
CG='https://www.crazygames.com/search?q='
GAMES=[
 dict(slug='pips-sky-islands', title="Pip's Sky Islands", tag='3D puzzle platformer', img='pips-sky-islands', ext='jpg', cg=CG+'pip%27s+sky+islands',
  short="A 3D puzzle platformer for grown-ups with gravity issues. Push crates, press switches and hop across floating islands through the ages of time.",
  shots=['shot1','shot2','shot3','shot4'],
  feats=['20 hand-built stages + tutorial','Travel through the eras: from Primordial Dawn to Neon Tomorrow','Push and grab crates, hit switches, team up with your own echo','Play as Pip, Mochi or Bolt, each with a power: glide, super jump, dash','Collect stars to unlock hats in the wardrobe','Adjustable difficulty and colour themes']),
 dict(slug='pips-run', title="Pip's Run", tag='Auto-runner', img='pips-run', cg=CG+'pip%27s+run',
  short="Run, jump and glide with Pip through 5 colourful worlds. Grab seeds to fill your Rush meter and smash through everything!",
  shots=['shot1','shot2','shot3','shot4'],
  feats=['5 worlds, 50 stages + endless mode','Tap to jump, double jump, hold to glide','Rush mode: fill the meter and become unstoppable','Unlock characters, shoes and upgrades','Daily gift and missions','Plays great on mobile']),
 dict(slug='pips-glide', title="Pip's Glide", tag='One-button flyer', img='pips-glide', cg=CG+'pip%27s+glide',
  short="Glide with Pip across floating sky islands. Hold to rise, release to dive, and land to bank your seeds.",
  shots=['shot1','shot2','shot3','shot4'],
  feats=['5 worlds, 50 stages + endless mode','One-button controls: hold to rise','Three difficulty levels','Unlock characters, gliders and upgrades','Daily gift and missions','Progress saved to your CrazyGames account']),
]
NAV=[('index.html','Home'),('index.html#what','What we do'),('games.html','Games'),('about.html','About'),('contact.html','Contact')]
SITE='https://fabrune.se/'
def page(fn, title, body, desc, depth=0, og='fabrune', alt='FABRUNE: Make business move. AI, automation and growth.'):
    p='../'*depth
    url=SITE+('' if fn=='index.html' else fn)
    img=f'{SITE}img/og/{og}.jpg'
    meta=f'''<link rel="canonical" href="{url}">
<meta property="og:site_name" content="FABRUNE"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{alt}">'''
    nav=''.join(f'<a href="{p}{h}"{" aria-current=page" if h==fn else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{meta}
<link rel="stylesheet" href="{p}style.css"><link rel="icon" href="{p}img/fmark.svg"></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="{p}index.html"><span class="mark">F</span>FABRUNE</a>
<button class="burger" aria-label="Menu" aria-expanded="false" onclick="var n=document.querySelector('.top nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)">☰</button>
<nav>{nav}</nav></header>
<main id="main">{body}</main>
<footer><div class="fcols"><div><b>FABRUNE</b><br>Intelligent business automation. AI, automation and growth, plus games built in-house. Northern Sweden, 2026.</div>
<div><b>Games</b><br>{"<br>".join(f'<a href="{p}games/{g["slug"]}.html">{g["title"]}</a>' for g in GAMES)}</div>
<div><b>Studio</b><br><a href="{p}about.html">About</a><br><a href="{p}contact.html">Contact</a><br><a href="{p}privacy.html">Privacy</a><br><a href="{p}terms.html">Terms</a></div></div>
<p class="copy">© 2026 FABRUNE</p></footer></body></html>'''
    open(f'{OUT}/{fn}','w').write(html)
def art(g,p):
    if g['img']: return f'<img src="{p}img/{g["img"]}-landscape.{g.get("ext","png")}" alt="{g["title"]} cover art" loading="lazy">'
    return '<div class="ph"><span>☁️ 🏝️ ☁️</span></div>'
def card(g,p=''):
    return f'''<article class="card"><a href="{p}games/{g["slug"]}.html">{art(g,p)}</a><div class="cb"><span class="pill">{g["tag"]}</span>
<h3>{g["title"]}</h3><p>{g["short"]}</p><div class="btns"><a class="btn pop" href="{g["cg"]}" target="_blank" rel="noopener">Play free</a><a class="btn" href="{p}games/{g["slug"]}.html">More</a></div></div></article>'''
cards=''.join(card(g) for g in GAMES)
def gal(g):
    if not g.get('shots'): return ''
    im=''.join(f'<img src="../img/{g["slug"]}-{s}.jpg" alt="{g["title"]} screenshot" loading="lazy">' for s in g['shots'])
    return f'<section><h2>Screenshots</h2><div class="shots">{im}</div></section>'
page('index.html','FABRUNE — Intelligent Business Automation',f'''
<section class="hero"><p class="eyebrow">Intelligent business automation</p><h1>Make business<br><em>move.</em></h1>
<p class="tri">AI <i>/</i> Automation <i>/</i> Growth</p>
<p class="lead">We build AI tools, automations and digital products that do the repetitive work, so people can do the rest.</p>
<div class="btns"><a class="btn pop big" href="contact.html">Get in touch →</a><a class="btn big" href="games.html">See what we build</a></div></section>
<section id="what"><h2>What we do</h2><div class="three">
<div class="tile"><b>AI</b><p>Assistants and agents that read, write, sort and answer, wired into the tools you already use.</p></div>
<div class="tile"><b>Automation</b><p>Workflows that move data between systems, send the reports and handle the busywork without anyone pressing a button.</p></div>
<div class="tile"><b>Growth</b><p>Websites, products and campaigns built and shipped fast, then improved with real numbers.</p></div></div></section>
<section class="gband"><div class="ghead"><div><p class="eyebrow">Fabrune Games</p><h2>We build products, too.</h2>
<p>Our in-house studio makes bright, addictive browser games starring Pip. Designed, built and shipped with the same AI-driven workflow we use for clients.</p></div>
<a class="btn" href="games.html">All games →</a></div><div class="grid">{cards}</div></section>
<section class="cta"><h2>Have something that should run by itself?</h2><p>Tell us what eats your time. We'll tell you what can be automated.</p>
<div class="btns center"><a class="btn pop big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
''','FABRUNE builds AI tools, automations and digital products, including the Pip browser games. Make business move.')
page('games.html','Games — Fabrune',f'<section><h1 class="pt">Fabrune Games</h1><p class="lead">Bright, addictive browser games starring Pip. Free to play on CrazyGames.</p><div class="grid">{cards}</div></section>','Fabrune Games: Pip\'s Run, Pip\'s Glide and Pip\'s Sky Islands.',og='games',alt='Fabrune Games: Pip\'s Sky Islands, Pip\'s Run and Pip\'s Glide.')
for g in GAMES:
    feats=''.join(f'<li>{f}</li>' for f in g['feats'])
    others=''.join(card(o,'../') for o in GAMES if o is not g)
    page(f'games/{g["slug"]}.html',f'{g["title"]} — play free | Fabrune',f'''
<section class="game"><div class="gart">{art(g,'../')}</div><div><span class="pill">{g["tag"]}</span><h1 class="pt">{g["title"]}</h1><p class="lead">{g["short"]}</p>
<ul class="feats">{feats}</ul><div class="btns"><a class="btn pop big" href="{g["cg"]}" target="_blank" rel="noopener">▶ Play free on CrazyGames</a></div></div></section>
{gal(g)}<section><h2>More Fabrune Games</h2><div class="grid">{others}</div></section>''',g['short'],1,og=g['slug'],alt=f'{g["title"]} cover art with Pip.')
page('about.html','About — FABRUNE','''<section class="txt"><h1 class="pt">About FABRUNE</h1>
<p class="lead">FABRUNE is a small Swedish company working at the intersection of AI, automation and growth, founded in 2026 in the north of Sweden.</p>
<p>We believe most businesses spend too much time on work a machine could do. We build the tools, workflows and products that take that work away.</p>
<h2>Fabrune Games</h2><p>Fabrune Games is our in-house studio. We make bright, friendly browser games starring Pip, published on <a href="https://www.crazygames.com" target="_blank" rel="noopener">CrazyGames</a>. Every game is built with the same fast, AI-driven process we use for client work.</p>
<h2>How we work</h2><ul><li><b>Ship fast.</b> Something working in days, not months.</li><li><b>Measure.</b> Improve with real numbers, not guesses.</li><li><b>Keep it simple.</b> Tools people actually use.</li></ul></section>''','About FABRUNE: AI, automation and growth from the north of Sweden.')
page('contact.html','Contact — Fabrune','''<section class="txt"><h1 class="pt">Contact</h1><p class="lead">Projects, questions, game bug reports or press? Write to us.</p>
<p class="btns"><a class="btn pop big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p>
<p>When reporting a bug, tell us which game, which device and browser, and what happened.</p></section>''','Contact Fabrune.')
page('privacy.html','Privacy policy — Fabrune','''<section class="txt"><h1 class="pt">Privacy policy</h1><p><i>Last updated: 17 December 2026</i></p>
<h2>This website</h2><p>fabrune.se does not use cookies, analytics or tracking, and does not ask you for any personal data. Our web host may keep standard server logs (such as IP address and time of visit) for security and operation.</p>
<h2>Our games</h2><p>Our games are played on CrazyGames. Game progress is saved in your browser (local storage) and, if you are logged in, in your CrazyGames account. CrazyGames' own <a href="https://www.crazygames.com/privacy-policy" target="_blank" rel="noopener">privacy policy</a> applies when you play there. Our games do not collect names, e-mail addresses or other personal data.</p>
<h2>E-mail</h2><p>If you e-mail us, we use your address and message only to answer you, and delete it when it is no longer needed.</p>
<h2>Your rights</h2><p>Under the GDPR you can ask what data we hold about you, and ask us to correct or delete it. Contact <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>. You may also complain to the Swedish Authority for Privacy Protection (IMY).</p></section>''','Fabrune privacy policy.')
page('terms.html','Terms of use — Fabrune','''<section class="txt"><h1 class="pt">Terms of use</h1><p><i>Last updated: 17 December 2026</i></p>
<h2>Use of the site</h2><p>You may browse fabrune.se and share links to it freely. Please do not copy, re-host or sell our games, artwork or text without written permission.</p>
<h2>Games</h2><p>Our games are free to play on CrazyGames, and CrazyGames' terms apply there. Games are provided "as is". We work hard to keep them fun and bug-free, but cannot guarantee they are always available or free of errors.</p>
<h2>Intellectual property</h2><p>Pip, Mochi, Bolt, the FABRUNE name and all game content belong to Fabrune. Fonts and other third-party assets are used under their own licences.</p>
<h2>Changes</h2><p>We may update these terms. The date above shows the latest version.</p>
<h2>Contact</h2><p><a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p></section>''','Fabrune terms of use.')
page('404.html','Page not found — Fabrune','<section class="txt center"><h1 class="pt">Page not found</h1><p class="lead">That page does not exist.</p><p class="btns"><a class="btn pop big" href="/index.html">Back home</a></p></section>','Page not found.')
open(f'{OUT}/img/fmark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#15181d"/><path d="M20 14h26v9H30v7h13v9H30v11H20z" fill="#d8ff4f"/></svg>')
open(f'{OUT}/img/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#5db8ff"/><circle cx="32" cy="38" r="15" fill="#ffd0a8"/><path d="M15 33q2-17 17-17t17 17z" fill="#e8332a"/><rect x="40" y="29" width="16" height="5" rx="2.5" fill="#e8332a"/><circle cx="27" cy="39" r="2.2" fill="#1d2350"/><circle cx="37" cy="39" r="2.2" fill="#1d2350"/><circle cx="23" cy="44" r="2.5" fill="#ff9aa8"/><circle cx="41" cy="44" r="2.5" fill="#ff9aa8"/></svg>')
urls=['','games.html','about.html','contact.html','privacy.html','terms.html']+[f'games/{g["slug"]}.html' for g in GAMES]
open(f'{OUT}/sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>https://fabrune.se/{u}</loc></url>' for u in urls)+'</urlset>\n')
open(f'{OUT}/robots.txt','w').write('User-agent: *\nAllow: /\nSitemap: https://fabrune.se/sitemap.xml\n')
