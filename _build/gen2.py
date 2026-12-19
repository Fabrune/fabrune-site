import os, shutil, sys
from urllib.parse import quote
OUT = sys.argv[1]
os.makedirs(OUT+'/games', exist_ok=True); os.makedirs(OUT+'/services', exist_ok=True); os.makedirs(OUT+'/img', exist_ok=True); os.makedirs(OUT+'/fonts', exist_ok=True); os.makedirs(OUT+'/portal', exist_ok=True)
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
  lead='We design, build and publish games that run in the browser and on phones. Our own studio, Fabrune Games, ships them to CrazyGames, so we know the whole road from idea to release.',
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

NAV=[('index.html','Home'),('services.html','Services'),('games.html','Games'),('about.html','About'),('contact.html','Contact')]
SITE='https://fabrune.se/'
def page(fn, title, body, desc, depth=0, og='fabrune', alt='FABRUNE: Make business move. AI, automation and growth.', head=''):
    p='../'*depth
    url=SITE+('' if fn=='index.html' else fn)
    img=f'{SITE}img/og/{og}.jpg'
    meta=f'''<link rel="canonical" href="{url}">
<meta property="og:site_name" content="FABRUNE"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{alt}">'''+head
    nav=''.join(f'<a href="{p}{h}"{" aria-current=page" if h==fn or (h=="services.html" and fn.startswith("services/")) or (h=="games.html" and fn.startswith("games/")) else ""}>{t}</a>' for h,t in NAV)
    html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
{meta}
<link rel="stylesheet" href="{p}style.css"><link rel="icon" href="{p}img/fmark.svg"></head>
<body><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="{p}index.html"><span class="mark">F</span>FABRUNE</a>
<button class="burger" aria-label="Menu" aria-expanded="false" onclick="var n=document.querySelector('.top nav');var o=n.classList.toggle('open');this.setAttribute('aria-expanded',o)">☰</button>
<nav>{nav}<a class="plink" href="{p}portal/"{" aria-current=page" if fn.startswith("portal/") else ""}>Client login</a></nav></header>
<main id="main">{body}</main>
<footer><div class="fcols"><div><b>FABRUNE</b><br>Automation, AI, games, websites and the tech in between. Built and shipped fast. Northern Sweden, 2026.</div>
<div><b>Services</b><br>{"<br>".join(f'<a href="{p}services/{v["slug"]}.html">{v["name"]}</a>' for v in SERVICES)}</div>
<div><b>Games</b><br>{"<br>".join(f'<a href="{p}games/{g["slug"]}.html">{g["title"]}</a>' for g in GAMES)}</div>
<div><b>Studio</b><br><a href="{p}about.html">About</a><br><a href="{p}contact.html">Contact</a><br><a href="{p}portal/">Client login</a><br><a href="{p}privacy.html">Privacy</a><br><a href="{p}terms.html">Terms</a></div></div>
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
<p class="lead">We build automations, AI tools, games and websites that do the work, so people can do the rest.</p>
<div class="btns"><a class="btn pop big" href="contact.html">Get in touch →</a><a class="btn big" href="services.html">Our services</a></div></section>
<section id="what"><div class="ghead"><div><p class="eyebrow">Services</p><h2>What we do</h2><p class="lead">One small team for everything that runs on code. Tell us the problem, we build the thing that solves it.</p></div>
<a class="btn" href="services.html">All services →</a></div><div class="four">{svc_tiles('')}</div></section>
<section class="gband"><div class="ghead"><div><p class="eyebrow">Fabrune Games</p><h2>We build products, too.</h2>
<p>Our in-house studio makes bright, addictive browser games starring Pip. Designed, built and shipped with the same AI-driven workflow we use for clients.</p></div>
<a class="btn" href="games.html">All games →</a></div><div class="grid">{cards}</div></section>
<section class="cta"><h2>Have something that should run by itself?</h2><p>Tell us what eats your time. We'll tell you what can be automated.</p>
<div class="btns center"><a class="btn pop big" href="contact.html#enquiry">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
''','FABRUNE builds automations, AI tools, websites and games, including the Pip browser games. Make business move.')
page('games.html','Games — Fabrune',f'<section><h1 class="pt">Fabrune Games</h1><p class="lead">Bright, addictive browser games starring Pip. Free to play on CrazyGames.</p><div class="grid">{cards}</div></section>','Fabrune Games: Pip\'s Run, Pip\'s Glide and Pip\'s Sky Islands.',og='games',alt='Fabrune Games: Pip\'s Sky Islands, Pip\'s Run and Pip\'s Glide.')
for g in GAMES:
    feats=''.join(f'<li>{f}</li>' for f in g['feats'])
    others=''.join(card(o,'../') for o in GAMES if o is not g)
    page(f'games/{g["slug"]}.html',f'{g["title"]} — play free | Fabrune',f'''
<section class="game"><div class="gart">{art(g,'../')}</div><div><span class="pill">{g["tag"]}</span><h1 class="pt">{g["title"]}</h1><p class="lead">{g["short"]}</p>
<ul class="feats">{feats}</ul><div class="btns"><a class="btn pop big" href="{g["cg"]}" target="_blank" rel="noopener">▶ Play free on CrazyGames</a></div></div></section>
{gal(g)}<section><h2>More Fabrune Games</h2><div class="grid">{others}</div></section>''',g['short'],1,og=g['slug'],alt=f'{g["title"]} cover art with Pip.')
STEPS='''<ol class="steps"><li><b>Tell us the problem</b><span>Write a few lines about what you want done. Short is fine, and no sales calls you did not ask for.</span></li>
<li><b>Get a clear proposal</b><span>We come back with what we would build, how long it takes and what it costs.</span></li>
<li><b>We build and ship</b><span>You see something working early, often within days, and give feedback as we go.</span></li>
<li><b>Improve</b><span>Once it runs, we measure and make it better, or hand it over to you.</span></li></ol>'''
# Per-service process (concrete steps + typical times) and FAQ. Keep in line with NEXT in worker/src/content.js.
FLOW={
 'automation-ai':[('Free 20–30 min call','You show us how the workflow runs today and where the time goes.'),
   ('Fixed-price proposal in 2 working days','What we automate, which tools we use, what it costs and when it runs.'),
   ('First workflow live in 1–3 weeks','Built on the tools you already have where possible, and tested with your real data.'),
   ('Hand-over and 30 days of support','Simple documentation for your team. If you like, we then run and improve it monthly.')],
 'game-development':[('Call about goals and dates','Audience, platform, campaign period and what success looks like.'),
   ('Concept and fixed price in 3 working days','A short game idea, scope, time plan and price.'),
   ('Playable in 1–2 weeks, then weekly builds','You test every new version on your own phone and give feedback.'),
   ('Launch with stats','On your site, a campaign page or a game portal. A campaign game takes 4–6 weeks in total.')],
 'web-development':[('Short call or e-mail','Goals, pages, features and what material you already have.'),
   ('Fixed-price proposal in 2 working days','Pages, features, time plan and price. Hosting costs explained up front.'),
   ('First version in 1–3 weeks','About 1 week for a landing page, 2–3 weeks for a company site. Two feedback rounds included.'),
   ('Launch on your domain','Mobile layout, SEO basics and share images. You run it yourselves, or we take care of it.')],
 'tech-consulting':[('Free 30 min call','The decision or problem you need help with, and by when.'),
   ('Approach and fixed price in 2 working days','What we will look at, what you get and what it costs.'),
   ('Review in 1–2 weeks','We go through your tech and end with a written report and a walkthrough.'),
   ('You decide the next step','Build it yourselves, let us build it, or keep us on as part-time CTO.')],
}
FAQ_ALL=[('Who owns what you build?','You do. When the work is paid, the code, content and accounts made for you are yours. We only keep general tools and know-how we use in every project.'),
 ('What will it cost after launch?','We tell you before you say yes. We prefer tools you already pay for and free tiers, so there are often no new monthly costs. Ongoing care is optional.')]
FAQ={
 'automation-ai':[('Is our data safe?','We use tools that store data in the EU where possible, give access only to what the workflow needs, and sign a data processing agreement when we handle personal data for you.'),
   ('Do we need new software?','Usually not. Most workflows are built on what you have, such as Microsoft 365, Google Workspace or your accounting system.'),
   ('What if it breaks?','You get 30 days of support after hand-over. After that, our monthly plan covers monitoring and fixes, or we help at the hourly rate.')],
 'game-development':[('Can the game have prizes and collect e-mail?','Yes. We build contests so winners are decided by skill (score), not chance, and collect e-mail only with clear GDPR consent.'),
   ('Where will people play it?','On your own website or campaign page, embedded or on its own address. It works in the phone browser, no app store needed.'),
   ('Can we see it before it is done?','Yes. You get a playable link within 1–2 weeks and a new build every week after that.')],
 'web-development':[('Can we update the site ourselves?','Yes, if you want to. We set it up so texts and images are easy to change, or we make the changes for you on a care plan.'),
   ('Can it connect to our booking or shop system?','Yes. We connect to tools such as booking systems, payment providers and newsletters instead of building them again.'),
   ('What do we need to provide?','Logo, texts and photos if you have them. If not, we help you write and find what is missing.')],
 'tech-consulting':[('Will you sign an NDA?','Yes. We are happy to sign a confidentiality agreement before you share any details.'),
   ('Do you sell tools or licences?','No. We are independent and get no commission, so the advice is only about what suits you.'),
   ('Can you build what you recommend?','Yes, but you are free to take the report to anyone. Many clients keep us on as part-time CTO.')],
}
def flow(slug): return '<ol class="steps">'+''.join(f'<li><b>{a}</b><span>{b}</span></li>' for a,b in FLOW[slug])+'</ol>'
def faq(slug): return '<section class="faq"><h2>Questions clients ask</h2>'+''.join(f'<details><summary>{q}</summary><p>{a}</p></details>' for q,a in FAQ[slug]+FAQ_ALL)+'</section>'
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
<p>Our own studio has built and published three games on CrazyGames, each with levels, unlockable characters, upgrades and daily rewards. The same team and process is available for your project.</p></div>
<a class="btn" href="../games.html">All games →</a></div><div class="grid">{''.join(card(g,'../') for g in GAMES)}</div></section>'''
    elif v['case']:
        case=f'<section class="tile case"><p class="eyebrow">Our work</p><h2>{v["case"][0]}</h2><p>{v["case"][1]}</p></section>'
    else: case=''
    others=''.join(f'<a class="tile svc" href="{o["slug"]}.html"><span class="ico" aria-hidden="true">{o["icon"]}</span><b>{o["name"]}</b><p>{o["short"]}</p><span class="more">Read more →</span></a>' for o in SERVICES if o is not v)
    page(f'services/{v["slug"]}.html',f'{v["title"]} — FABRUNE',f'''
<section class="txt wide"><p class="eyebrow"><a href="../services.html">Services</a> / {v["name"]}</p><h1 class="pt">{v["title"]}</h1><p class="lead">{v["lead"]}</p>
<div class="btns"><a class="btn pop big" href="../contact.html?service={quote(v['name'])}#enquiry">Get a proposal →</a></div></section>
<section><h2>What we build</h2><div class="three">{tiles}</div></section>
<section class="split"><div><h2>A good fit if</h2><ul class="feats">{fit}</ul></div><div><h2>How it works</h2>{flow(v["slug"])}</div></section>
{case}
{faq(v["slug"])}
<section class="cta"><h2>Have a project in mind?</h2><p>Tell us what you want to get done. We'll get back to you quickly.</p>
<div class="btns center"><a class="btn pop big" href="../contact.html?service={quote(v['name'])}#enquiry">Send an enquiry →</a><a class="btn big" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></section>
<section><h2>Other services</h2><div class="three">{others}</div></section>''',f'{v["short"]} {v["name"]} from FABRUNE.',1,og='services',alt=f'FABRUNE services: {v["name"]}.')

page('about.html','About — FABRUNE','''<section class="txt"><h1 class="pt">About FABRUNE</h1>
<p class="lead">FABRUNE is a small Swedish company working at the intersection of AI, automation and growth, founded in 2026 in the north of Sweden.</p>
<p>We believe most businesses spend too much time on work a machine could do. We build the tools, workflows and products that take that work away: <a href="services/automation-ai.html">automation and AI</a>, <a href="services/game-development.html">games</a>, <a href="services/web-development.html">websites</a> and <a href="services/tech-consulting.html">the tech in between</a>.</p>
<h2>Fabrune Games</h2><p>Fabrune Games is our in-house studio. We make bright, friendly browser games starring Pip, published on <a href="https://www.crazygames.com" target="_blank" rel="noopener">CrazyGames</a>. Every game is built with the same fast, AI-driven process we use for client work.</p>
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

page('privacy.html','Privacy policy — Fabrune',f'''<section class="txt"><h1 class="pt">Privacy policy</h1><p><i>Last updated: 18 December 2026</i></p>
<h2>This website</h2><p>fabrune.se does not use cookies, analytics or tracking. The public pages do not ask you for any personal data. Our web host may keep standard server logs (such as IP address and time of visit) for security and operation.</p>
<h2>Our games</h2><p>Our games are played on CrazyGames. Game progress is saved in your browser (local storage) and, if you are logged in, in your CrazyGames account. CrazyGames' own <a href="https://www.crazygames.com/privacy-policy" target="_blank" rel="noopener">privacy policy</a> applies when you play there. Our games do not collect names, e-mail addresses or other personal data.</p>
<h2>E-mail and the enquiry form</h2><p>If you e-mail us or send an enquiry through the form on our contact page, we use your name, contact details and message only to answer you and to handle a possible project, and delete them when they are no longer needed. Enquiries from the form are delivered to us by e-mail{FORMNOTE}.</p>
<h2>Client portal</h2><p>Clients who log in to the <a href="portal/">client portal</a> are identified by their e-mail address. The portal shows project status, invoices and documents for the client\'s own company only. Data and login are handled by our database provider Supabase, hosted in the EU. When you are logged in, a login token is kept in your browser\'s local storage until you log out; no tracking cookies are used.</p>
<h2>Your rights</h2><p>Under the GDPR you can ask what data we hold about you, and ask us to correct or delete it. Contact <a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>. You may also complain to the Swedish Authority for Privacy Protection (IMY).</p></section>''','Fabrune privacy policy.')
page('terms.html','Terms — Fabrune','''<section class="txt"><h1 class="pt">Terms</h1><p><i>Last updated: 19 December 2026</i></p>
<h2>Use of the site</h2><p>You may browse fabrune.se and share links to it freely. Please do not copy, re-host or sell our games, artwork or text without written permission.</p>
<h2>Games</h2><p>Our games are free to play on CrazyGames, and CrazyGames' terms apply there. Games are provided "as is". We work hard to keep them fun and bug-free, but cannot guarantee they are always available or free of errors.</p>
<h2>Intellectual property</h2><p>Pip, Mochi, Bolt, the FABRUNE name and all game content belong to Fabrune. Fonts and other third-party assets are used under their own licences.</p>
<h2 id="client-projects">Client projects</h2><p>These general terms apply to work we do for clients, unless the proposal or a separate agreement says otherwise.</p>
<ul><li><b>Proposal and start.</b> Each project starts from a written proposal with scope, time plan and price. A proposal is valid for 30 days. Work starts when you accept it in writing; an e-mail is enough.</li>
<li><b>Price and changes.</b> Fixed prices cover the scope in the proposal. Extra work is agreed in writing before we do it, as a fixed price or at the hourly rate in the proposal. All prices are excl. VAT.</li>
<li><b>Invoicing.</b> Payment terms are 30 days. Projects over 20,000 SEK are invoiced 50% at start and 50% at delivery, and monthly services are invoiced in advance each month, unless the proposal says otherwise.</li>
<li><b>Third-party costs.</b> Domains, hosting, licences and usage-based services (such as AI APIs) are paid by you, preferably on your own accounts. We tell you about them before you accept the proposal.</li>
<li><b>Ownership.</b> When the invoice is paid, you own the results made specifically for you, such as code, design and content. We keep the right to our general tools, components and know-how, and may reuse them. We may mention you as a client only if you agree.</li>
<li><b>Confidentiality and personal data.</b> We keep your information confidential and gladly sign an NDA. When we handle personal data on your behalf we sign a data processing agreement.</li>
<li><b>Acceptance and support.</b> You test the delivery and tell us about faults within 14 days; we fix faults in what we delivered at no cost. Support after that is covered by a care plan or the hourly rate.</li>
<li><b>Liability.</b> Our liability is limited to the price paid for the part of the work that caused the damage, and does not cover indirect loss such as lost profit or data, except in cases of gross negligence.</li>
<li><b>Cancellation.</b> You can stop a project at any time and pay for the work done so far. Monthly services can be cancelled with one month's notice.</li>
<li><b>Law.</b> Swedish law applies. We first try to solve any disagreement together.</li></ul>
<h2>Changes</h2><p>We may update these terms. The date above shows the latest version. A signed proposal keeps the terms that applied when it was accepted.</p>
<h2>Contact</h2><p><a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></p></section>''','Fabrune terms: site, games and client projects.')
page('404.html','Page not found — Fabrune','<section class="txt center"><h1 class="pt">Page not found</h1><p class="lead">That page does not exist.</p><p class="btns"><a class="btn pop big" href="/index.html">Back home</a></p></section>','Page not found.')
open(f'{OUT}/img/fmark.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#15181d"/><path d="M20 14h26v9H30v7h13v9H30v11H20z" fill="#d8ff4f"/></svg>')
open(f'{OUT}/img/favicon.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#5db8ff"/><circle cx="32" cy="38" r="15" fill="#ffd0a8"/><path d="M15 33q2-17 17-17t17 17z" fill="#e8332a"/><rect x="40" y="29" width="16" height="5" rx="2.5" fill="#e8332a"/><circle cx="27" cy="39" r="2.2" fill="#1d2350"/><circle cx="37" cy="39" r="2.2" fill="#1d2350"/><circle cx="23" cy="44" r="2.5" fill="#ff9aa8"/><circle cx="41" cy="44" r="2.5" fill="#ff9aa8"/></svg>')
urls=['','services.html']+[f'services/{v["slug"]}.html' for v in SERVICES]+['games.html','about.html','contact.html','privacy.html','terms.html']+[f'games/{g["slug"]}.html' for g in GAMES]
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
