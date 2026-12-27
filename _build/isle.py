# The page for Pip's Open Isle (games/pips-open-isle.html). Every other game uses the shared layout in gen2.py.
# Status, play link and the short text come from its row in games.json, pictures and trailer from open_isle_media.py.
SLUG = 'pips-open-isle'
ISLANDS = [
    ('Sunny Isle', 'Red cottages, sheep and a peak to climb. Jump off the top and glide home over the trees.', 'Pip walks among sheep in tall grass on Sunny Isle'),
    ('Frost Isle', 'Race a sled down to the village and wait for the northern lights.', 'Pip rides a sled down the snowy hill on Frost Isle'),
    ('Lantern Wood', 'Giant trees, glowing mushrooms and a zipline through a thousand lanterns.', 'Pip rides a zipline between floating lanterns in Lantern Wood'),
    ('Coral Bay', 'Dive into the lagoon and swim with dolphins over the reef.', 'Pip dives with a dolphin and glowing jellyfish over the reef in Coral Bay'),
    ('Windmill Isles', 'Islands in the clouds, and a dragon that lets you ride along.', 'Pip rides a dragon between the Windmill Isles'),
    ('Star Isle', 'Walk across the mirror lake, with the whole sky under your feet.', 'Pip walks over a lake that mirrors the stars on Star Isle'),
]
THINGS = [
    ('Your choices change the islands', 'Every island has a big story. You decide how it ends, and what you build stays there.'),
    ('People remember you', 'Help Anton and his neighbours, and hear them talk about the way you play.'),
    ('Animals that come along', 'Pet them and they follow you. Tell them bye and they go home.'),
    ('A home of your own', 'It fills up with memories from every island you visit.'),
    ('Twelve characters', 'Unlock them all. Each one has a talent of their own.'),
    ('No game over, no rush', 'Quests, races and hidden chests, in any order you like.'),
]
TRAILER = '''<script>(function(){var v=document.getElementById("trailer");if(matchMedia("(max-width:600px)").matches){v.poster=v.poster.replace("wide","tall");v.src=v.dataset.tall}
var c=navigator.connection;if(!window.IntersectionObserver||matchMedia("(prefers-reduced-motion:reduce)").matches||(c&&c.saveData))return;
var mine=false,off=false;v.addEventListener("pause",function(){if(!mine)off=true;mine=false});v.addEventListener("play",function(){off=false});
new IntersectionObserver(function(e){if(e[0].isIntersecting){if(!off&&v.paused)v.play().catch(function(){})}else if(!v.paused){mine=true;v.pause()}},{threshold:.4}).observe(v)})();</script>'''


def button(g, big=True):
    """The one button of the game: a label until status is "live" in games.json, then a link to play_url."""
    b = ' big' if big else ''
    if g['soon']: return f'<span class="btn{b} soon">Coming soon to {g["portal"]}</span>'
    return f'<a class="btn{b} pop" href="{g["play_url"]}" target="_blank" rel="noopener">Play free on {g["portal"]}</a>'


def banner(g, p=''):
    """Shown first on the home page and the games page once the game is live."""
    if g['soon']: return ''
    return f'''<section class="ibanner"><a class="iart" href="{p}games/{SLUG}.html"><img src="{p}img/{g["cover"]}" alt="{g["title"]} cover art" width="1280" height="720"></a>
<div><p class="inew">Out now</p><h2>{g["title"]}</h2><p>{g["short"]}</p><div class="btns">{button(g)}<a class="btn big" href="{p}games/{SLUG}.html">See the islands</a></div></div></section>'''


def build(page, g, others, news):
    d = f'../img/{SLUG}'
    isles = ''.join(f'<figure><img src="{d}-shot{i}.jpg" alt="{alt}" width="1280" height="720" loading="lazy"><figcaption><h3>{n}</h3><p>{t}</p></figcaption></figure>'
                    for i, (n, t, alt) in enumerate(ISLANDS, 1))
    things = ''.join(f'<div><h3>{a}</h3><p>{b}</p></div>' for a, b in THINGS)
    tell = f'<a class="btn big" href="{news}">Tell me when it is out</a>' if g['soon'] else ''
    page(f'games/{SLUG}.html', f'{g["title"]} — {"coming soon" if g["soon"] else "play free"} | Fabrune Games', f'''
<section class="ihero"><picture><source media="(max-width:600px)" srcset="{d}/cover-tall.webp" width="800" height="1200"><img src="{d}/cover-wide.webp" alt="{g["title"]}: Pip glides over the island with a small friend in a rabbit-eared hood" width="1920" height="1080" fetchpriority="high"></picture>
<div class="ibar"><div><h1>{g["title"]}</h1><p>{g["hook"]}</p></div>{button(g)}</div></section>
<section class="istory"><div><h2>The lighthouse has gone dark</h2><p>Somebody small with two round eyes has run off with the light. Put on your red cap, open your wing and go find it.</p><p>It is a cosy open world, and you choose where to go. Climb what you see, glide where you like and help the people you meet.</p></div>
<video id="trailer" src="{d}/trailer-wide.mp4" data-tall="{d}/trailer-tall.mp4" poster="{d}/trailer-wide.webp" aria-label="Trailer: a trip through all six islands, no sound" muted loop playsinline controls preload="none"></video>{TRAILER}</section>
<section><h2>Six islands to explore</h2><div class="isles">{isles}</div></section>
<section><h2>A world that notices you</h2><div class="ithings">{things}</div></section>
<section class="iend"><img src="{d}/lighthouse.webp" alt="The lighthouse shines over the sea at dusk while boats sail home" width="1600" height="900" loading="lazy"><div><h2>Bring the light back</h2><p>Free in your browser, on computer and phone.</p><div class="btns">{button(g)}{tell}</div></div></section>
<section><h2>More Fabrune Games</h2><div class="grid">{others}</div></section>''',
         g['short'], 1, og=SLUG, alt=f'{g["title"]} cover art: Pip gliding over the island.', cls='islepage')
