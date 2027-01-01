# Fabrune Games: the games' own part of fabrune.se, with its own header, footer and style (games.css).
# Writes games.html, games/*.html, play/index.html, press.html, press/*.zip and games.css, and nothing else.
# Called from gen2.py, or alone: python3 _build/gamesite.py <OUT>
# The company pages never use this template, and these pages never use style.css, so either part can change on its own.
import os, shutil, sys
from urllib.parse import quote
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import games as _games
import isle as _isle
import presskit as _press

SITE = 'https://fabrune.se/'
MAIL = 'jesper@fabrune.se'
GAMES = _games.load()
ISLE = next(g for g in GAMES if g['slug'] == _isle.SLUG)
LIVE = [g for g in GAMES if not g['soon']]
SOON = [g for g in GAMES if g['soon']]
ORDER = [ISLE] + [g for g in LIVE + SOON if g is not ISLE]  # Open Isle always goes first
NEWS = f'mailto:{MAIL}?subject=' + quote('Subscribe: Fabrune Games news') + '&body=' + quote('Hi! Please add me to the Fabrune Games news list (new games and updates).')
NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen']


def num(n): return NUM[n] if n < len(NUM) else str(n)
def mb(n): return f'{n/1e6:.1f} MB' if n >= 1e5 else f'{max(1, round(n/1e3))} kB'
def portals(gs): return ' and '.join(dict.fromkeys(g['portal'] for g in gs))
def count(gs): return 'all' if len(gs) == len(GAMES) else num(len(gs))


def names(gs):
    t = [g['title'] for g in gs]
    return t[0] if len(t) < 2 else ', '.join(t[:-1]) + ' and ' + t[-1]


# Texts about where to play follow the statuses in games.json: nothing says "out now" until a game is live.
WHERE = ' and '.join(([f'{count(LIVE)} out now on {portals(LIVE)}'] if LIVE else []) + ([f'{count(SOON)} coming soon to {portals(SOON)}'] if SOON else []))


def urls():
    """Paths for sitemap.xml."""
    return ['games.html'] + ['play/'] * bool(LIVE) + ['press.html', 'games/privacy.html'] + [f'games/{g["slug"]}.html' for g in ORDER]


def page(fn, title, body, desc, depth=0, og='games', alt='Fabrune Games: Pip and a small friend glide over an island.', cls=''):
    p = '../' * depth
    url = SITE + fn.removesuffix('index.html')
    img = f'{SITE}img/og/{og}.jpg'
    here = lambda h: ' aria-current="page"' if fn == h else ''
    play = f'<a class="nplay" href="{p}play/"{here("play/index.html")}>Play free</a>' if LIVE else ''
    links = ''.join(f'<li><a href="{p}games/{g["slug"]}.html">{g["title"]}</a></li>' for g in ORDER)
    html = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta property="og:site_name" content="Fabrune Games"><meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:type" content="website">
<meta property="og:url" content="{url}"><meta property="og:image" content="{img}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{alt}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="{img}"><meta name="twitter:image:alt" content="{alt}">
<link rel="stylesheet" href="{p}games.css"><link rel="icon" href="{p}img/favicon.svg"></head>
<body{f' class="{cls}"' if cls else ""}><a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="logo" href="{p}games.html" aria-label="Fabrune Games"><span class="mark" aria-hidden="true">F</span><span class="word">FABRUNE<small>GAMES</small></span></a>
<nav aria-label="Main"><a href="{p}games.html"{here("games.html")}>Games</a><a href="{p}press.html"{here("press.html")}>Press kit</a>{play}</nav></header>
<main id="main">{body}</main>
<footer><div class="fcols"><div><b>Fabrune Games</b><p>Bright, friendly browser games starring Pip. Made in northern Sweden.</p><p class="fco">A part of <a href="{p}index.html">Fabrune</a></p></div>
<div><b>Games</b><ul class="fgames">{links}</ul></div>
<div><b>Studio</b><ul><li><a href="{p}press.html">Press kit</a></li><li><a href="{NEWS}">News by e-mail</a></li><li><a href="mailto:{MAIL}">Contact</a></li><li><a href="{p}games/privacy.html">Privacy and terms</a></li></ul></div>
<div><b>Make your own</b><ul><li><a href="{p}guides/javascript-game-loop-fixed-timestep.html">Game loop guide</a></li><li><a href="{p}guides/publish-html5-game-crazygames.html">CrazyGames guide</a></li><li><a href="{p}shop/arcade-kit.html">Arcade Kit</a></li></ul></div></div>
<p class="copy">© 2026 Fabrune</p></footer></body></html>'''
    open(f'{OUT}/{fn}', 'w', encoding='utf-8').write(html)


def art(g, p): return f'<img src="{p}img/{g["cover"]}" alt="{g["title"]} cover art" width="1280" height="720" loading="lazy">'


def card(g, p=''):
    """The whole card leads to the game page. A live game also has a play button."""
    play = '<span class="tag">Coming soon</span>' if g['soon'] else f'<a class="btn pop" href="{g["play_url"]}" target="_blank" rel="noopener" aria-label="Play {g["title"]} free">Play free</a>'
    return f'''<article class="card">{art(g, p)}<div class="cb"><small>{g["tag"]}</small><h3><a href="{p}games/{g["slug"]}.html">{g["title"]}</a></h3><p>{g["short"]}</p>{play}</div></article>'''


def grid(gs, p='', cls=''): return f'<div class="grid{cls}">{"".join(card(g, p) for g in gs)}</div>'


def overview():
    d = f'img/{_isle.SLUG}'
    rest = [g for g in SOON if g is not ISLE]
    live = [g for g in LIVE if g is not ISLE]
    hero = f'''<section class="hero"><a href="games/{_isle.SLUG}.html" tabindex="-1" aria-hidden="true"><picture><source media="(max-width:600px)" srcset="{d}/cover-tall.webp" width="800" height="1200"><img src="{d}/cover-wide.webp" alt="" width="1920" height="1080" fetchpriority="high"></picture></a>
<div class="hbar"><div><h2>{ISLE["title"]}</h2><p>{ISLE["hook"]}</p></div><div class="btns">{_isle.button(ISLE)}<a class="btn big" href="games/{_isle.SLUG}.html">See the islands</a></div></div></section>'''
    now = f'<section><h1>Free games to play right now</h1><p class="lead">They start in your browser, on your phone or computer. No download.</p>{grid(live)}</section>' if live else '<section><h1>Fabrune Games</h1><p class="lead">Free browser games starring Pip.</p></section>'
    soon = f'<section><h2>Coming soon</h2>{grid(rest, cls=' small')}</section>' if rest else ''
    page('games.html', 'Fabrune Games: free browser games starring Pip', f'''{hero}{now}{soon}
<section class="band"><div><h2>Writing about our games or making a video?</h2><p>Fact sheets, covers, screenshots and logos for every game, ready to download.</p></div>
<div class="btns"><a class="btn pop" href="press.html">Press kit</a><a class="btn" href="{NEWS}">Get news about new games</a></div></section>''', f'Fabrune Games makes {names(ORDER)}.')


def game(g):
    if g is ISLE: return _isle.build(page, g, ''.join(card(o, '../') for o in LIVE if o is not g), NEWS)
    shots = ''.join(f'<img src="../img/{g["slug"]}-shot{s}.jpg" alt="{g["title"]} screenshot {s}" loading="lazy">' for s in range(1, g['shots'] + 1))
    go = (f'<span class="btn big soon">Coming soon to {g["portal"]}</span>' + ('<a class="btn big" href="../play/">Play our other games</a>' if LIVE else '')) if g['soon'] \
        else f'<a class="btn pop big" href="{g["play_url"]}" target="_blank" rel="noopener">▶ Play free on {g["portal"]}</a>'
    page(f'games/{g["slug"]}.html', f'{g["title"]} — {"coming soon" if g["soon"] else "play free"} | Fabrune Games', f'''
<section class="game"><div class="gart">{art(g, '../').replace(' loading="lazy"', '')}</div><div><span class="pill">{g["tag"]}</span><h1>{g["title"]}</h1><p class="lead">{g["short"]}</p><div class="btns">{go}</div></div></section>
<section><h2>In the game</h2><ul class="feats">{''.join(f'<li>{f}</li>' for f in g['features'])}</ul></section>
{f'<section><h2>Screenshots</h2><div class="shots">{shots}</div></section>' if shots else ''}<section><h2>More Fabrune Games</h2>{grid([o for o in ORDER if o is not g][:4], '../')}<div class="btns"><a class="btn" href="../games.html">See all our games</a></div></section>''',
         g['short'], 1, og=g['slug'], alt=f'{g["title"]} cover art with Pip.')


def play():
    """/play/ is where the Instagram link leads: one tap from here starts a game. Links open in the same tab,
    because in-app browsers handle new tabs badly."""
    if not LIVE: return
    big = ''.join(f'''<a class="pcard" href="{g["play_url"]}" aria-label="Play {g["title"]}"><img src="../img/play/{g["slug"]}.webp" alt="" width="800" height="450"{' fetchpriority="high"' if i == 0 else ''}>
<span class="pinfo"><span><b>{g["title"]}</b><small>{g["hook"]}</small></span><span class="pgo">▶ Play</span></span></a>''' for i, g in enumerate(LIVE))
    small = ''.join(f'<li><a href="../games/{g["slug"]}.html"><img src="../img/play/{g["slug"]}-s.webp" alt="" width="320" height="180" loading="lazy">{g["title"]}</a></li>' for g in ORDER if g['soon'])
    page('play/index.html', "Play Pip's games free | Fabrune Games", f'''<section class="phead2"><h1>Pick a game and play</h1><p>Free in your browser. No download.</p></section>
<section class="pcards">{big}</section>
''' + (f'<section class="psoon"><h2>Coming soon</h2><ul>{small}</ul></section>' if SOON else ''), f'Play {names(LIVE)} free in your browser, on your phone or computer.', 1, cls='playpage')


def press():
    sz=_press.build(OUT, GAMES, SITE)
    chips=''.join(f'<a href="#{g["slug"]}">{g["title"]}</a>' for g in ORDER)
    facts=[('Studio','Fabrune Games, the game studio of FABRUNE'),('Based in','Northern Sweden'),('Founded','2026'),
           ('Games',f'{num(len(GAMES)).capitalize()} Pip games, '+(f'{num(len(LIVE))} out now' if LIVE else 'coming soon')),('Platform','Web browser (HTML5), desktop and mobile'),
           *([('Published on',portals(LIVE))] if LIVE else []),*([('Coming to',portals(SOON))] if SOON else []),('Price','Free to play'),('Language','English'),
           ('Press contact','<a href="mailto:jesper@fabrune.se">jesper@fabrune.se</a>'),('Website','<a href="https://fabrune.se/games.html">fabrune.se/games</a>')]
    dl=lambda rows:'<dl class="facts">'+''.join(f'<div><dt>{a}</dt><dd>{b}</dd></div>' for a,b in rows)+'</dl>'
    sheets=''
    for g in ORDER:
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
<section class="txt"><h1>Press kit</h1>
<p class="lead">Everything you need to write about, review or stream our games: fact sheets, covers, screenshots and logos. Free to use for coverage of our games.</p>
<div class="btns"><a class="btn pop big" href="press/fabrune-games-logos.zip" download>↓ Studio logos (zip, {mb(sz["logos"])})</a><a class="btn big" href="mailto:jesper@fabrune.se?subject={quote('Press: Fabrune Games')}">Contact press</a></div></section>
<section class="split pstudio"><div><h2>About the studio</h2>
<p>Fabrune Games is the in-house game studio of FABRUNE, a small company from the north of Sweden. We make bright, friendly and addictive browser games that start in seconds, run on any phone or computer and are free to play: {WHERE}.</p>
<p>We build with a fast, AI-driven workflow. That lets a very small team ship full games with many stages, unlockable characters, upgrades, missions and daily rewards.</p>
<h3>Meet Pip</h3><p>All our games star <b>Pip</b>, a small adventurer in a red cap with a brown backpack whose power is to glide. Pip is joined by friends you unlock as you play: <b>Mochi</b> (super jump), <b>Bolt</b> the robot (dash and speed), <b>Luna</b>, <b>Fern</b>, <b>Sunny</b>, <b>Coco</b> the bear and <b>Nova</b> the astronaut.</p></div>
<div class="tile"><h2>Studio facts</h2>{dl(facts)}</div></section>
<nav class="pchips" aria-label="Games in the press kit">{chips}</nav>
{sheets}
<section class="split"><div class="tile"><h2>Using our assets</h2><p>{_press.USAGE} A link to the game page or to fabrune.se is appreciated.</p><p>Need a different size, a key art without text, a video or a playable preview build? Just ask.</p></div>
<div class="tile"><h2>Follow Fabrune Games</h2><p>Get a short e-mail when we release a new game or a big update. No spam, unsubscribe any time.</p>
<div class="btns"><a class="btn pop" href="{NEWS}">Get news about new games</a><a class="btn" href="mailto:jesper@fabrune.se">jesper@fabrune.se</a></div></div></section>''',
     f'Fabrune Games press kit: fact sheets, covers, screenshots and logos for {names(ORDER)}.')


def privacy():
    page('games/privacy.html', 'Privacy and terms | Fabrune Games', f'''<section class="txt"><h1>Privacy and terms</h1><p>Last updated: 1 January 2027</p>
<h2>Our games</h2><p>Our games are played on game portals such as Playgama and CrazyGames. Game progress is saved in your browser (local storage) and, if you are logged in on the portal, possibly in your account there. The portal shows the ads, and its own privacy policy applies when you play there. Our games do not collect names, e-mail addresses or other personal data.</p>
<h2>This website</h2><p>The pages about our games do not use cookies, analytics or tracking. Our web host may keep standard server logs (such as IP address and time of visit) for security and operation.</p>
<h2>E-mail</h2><p>If you e-mail us or ask for news about our games, we use your address and message only for that, and delete them when they are no longer needed. You can unsubscribe from the news at any time.</p>
<h2>Your rights</h2><p>Under the GDPR you can ask what data we hold about you, and ask us to correct or delete it. Contact <a href="mailto:{MAIL}">{MAIL}</a>. You may also complain to the Swedish Authority for Privacy Protection (IMY).</p>
<h2>Terms</h2><p>Our games are free to play on the portals, and the portal's own terms apply there. Games are provided "as is". We work hard to keep them fun and bug-free, but cannot guarantee they are always available or free of errors.</p>
<p>Pip, Mochi, Bolt, the Fabrune name and all game content belong to Fabrune. Please do not copy, re-host or sell our games, artwork or text without written permission. Press and creators may use what is in the <a href="../press.html">press kit</a>.</p></section>''',
         'Privacy and terms for the games by Fabrune Games.', 1)


def build(out):
    global OUT
    OUT = out
    for d in ('games', 'play', 'img', 'fonts'): os.makedirs(f'{out}/{d}', exist_ok=True)
    _games.import_images(out, GAMES)
    _games.play_images(out, GAMES)
    shutil.copy(f'{HERE}/games.css', f'{out}/games.css')
    overview(); play(); press(); privacy()
    for g in GAMES: game(g)


if __name__ == '__main__': build(sys.argv[1])
