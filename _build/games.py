# Shared game catalogue for gen2.py and og.py. The list lives in _build/games.json.
#
# Each row: slug, title, tag, status ("live" or "soon"), short, features[], cover (file in img/),
# shots (number of screenshots, img/<slug>-shot1.jpg ...), play_url (needed when live),
# optional portal (the site the game is played on, default CrazyGames),
# optional hook (one short line for the /play/ page, default: short),
# optional featured (true: first on the whole site once it is live),
# optional og_crop ("top"), optional source (a package-crazygames.js covers/ folder).
#
# With "source", missing images are imported automatically: cover-landscape-1920x1080.png becomes
# img/<cover> (1280x720 JPEG) and screenshot-N.jpg becomes img/<slug>-shotN.jpg.
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
REQUIRED = ('slug', 'title', 'tag', 'status', 'short', 'features', 'cover')


def load():
    games = json.load(open(os.path.join(HERE, 'games.json'), encoding='utf-8'))
    seen = set()
    for g in games:
        miss = [k for k in REQUIRED if not g.get(k)]
        if miss: raise SystemExit(f'games.json: {g.get("slug", "?")} is missing {", ".join(miss)}')
        if g['status'] not in ('live', 'soon'): raise SystemExit(f'games.json: {g["slug"]} status must be "live" or "soon"')
        if g['status'] == 'live' and not g.get('play_url'): raise SystemExit(f'games.json: {g["slug"]} is live but has no play_url')
        if g['slug'] in seen: raise SystemExit(f'games.json: duplicate slug {g["slug"]}')
        seen.add(g['slug'])
        g['soon'] = g['status'] == 'soon'
        g.setdefault('shots', 0)
        g.setdefault('hook', g['short'])
        g.setdefault('portal', 'CrazyGames')
    # A featured game goes first everywhere (cards, footer, play page, share image) as soon as it is live.
    return sorted(games, key=lambda g: not (g.get('featured') and not g['soon']))


def _jpeg(src, dst, size=(1280, 720)):
    from PIL import Image
    im = Image.open(src).convert('RGB')
    if im.width > size[0]: im = im.resize(size, Image.LANCZOS)
    im.save(dst, quality=85, optimize=True, progressive=True)
    print('imported', os.path.relpath(src, '/'), '->', dst)


def import_images(out, games):
    """Copy covers and screenshots from each game's source folder into <out>/img/ when they are missing."""
    for g in games:
        src = g.get('source')
        img = f'{out}/img'
        need = [(f'{src}/cover-landscape-1920x1080.png', f'{img}/{g["cover"]}')]
        need += [(f'{src}/screenshot-{i}.jpg', f'{img}/{g["slug"]}-shot{i}.jpg') for i in range(1, g['shots'] + 1)]
        for s, d in need:
            if os.path.exists(d): continue
            if not src or not os.path.exists(s): raise SystemExit(f'games.json: {g["slug"]} needs {d} (no source image {s})')
            _jpeg(s, d)


def play_images(out, games):
    """Small WebP covers for /play/ in <out>/img/play/: <slug>.webp (live games, 800x450) and <slug>-s.webp (320x180).
    Made from img/<cover>, and only when they are missing."""
    os.makedirs(f'{out}/img/play', exist_ok=True)
    for g in games:
        for name, size in ((g['slug'] + '-s', (320, 180)),) + (() if g['soon'] else ((g['slug'], (800, 450)),)):
            dst = f'{out}/img/play/{name}.webp'
            if os.path.exists(dst): continue
            from PIL import Image
            Image.open(f'{out}/img/{g["cover"]}').convert('RGB').resize(size, Image.LANCZOS).save(dst, quality=80, method=6)
            print('made', dst)
