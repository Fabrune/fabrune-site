# Press kit downloads for press.html: one zip per game in press/<slug>-press-kit.zip and a studio logo pack
# in press/fabrune-games-logos.zip. Called from gen2.py; returns {name: size in bytes} for the page.
#
# Images come from each game's covers folder in the project files (games.json "source", else
# /mnt/project-files/<slug>/dist/covers or /mnt/project-files/<slug>/covers). If that folder is not
# available on this machine, the zip already in press/ is kept as it is.
# Zips are written with fixed timestamps and only when their content changes, so a rebuild without
# changes does not touch the binaries in git.
import glob, io, os, zipfile

PF = '/mnt/project-files'
STAMP = (2026, 12, 21, 0, 0, 0)
STUDIO = 'Fabrune Games'
CONTACT = 'jesper@fabrune.se'
USAGE = ('You may use these images, logos and texts in articles, reviews, videos, streams and listings about our '
         'games. Please do not change the artwork, other than cropping and resizing.')


def source_dir(g):
    for d in (g.get('source'), f'{PF}/{g["slug"]}/dist/covers', f'{PF}/{g["slug"]}/covers'):
        if d and os.path.isdir(d) and os.path.exists(f'{d}/cover-landscape-1920x1080.png'): return d
    return None


def _jpeg_bytes(path, q=90):
    from PIL import Image
    b = io.BytesIO(); Image.open(path).convert('RGB').save(b, 'JPEG', quality=q, progressive=True); return b.getvalue()


def fact_sheet(g, site):
    L = [f'{g["title"]}', '=' * len(g['title']), '', g['short'], '',
         f'Developer and publisher: {STUDIO} (FABRUNE, Sweden)',
         f'Genre: {g["genre"]}',
         f'Status: {("Coming soon to " if g["soon"] else "Out now on ") + g["portal"]}',
         'Platform: Web browser (HTML5), desktop and mobile',
         f'Orientation: {g["orientation"]}',
         'Price: Free to play', 'Language: English',
         f'Game page: {site}games/{g["slug"]}.html']
    if not g['soon']: L.append(f'Play: {g["play_url"]}')
    L += ['', 'Features', '--------'] + [f'- {f}' for f in g['features']]
    L += ['', 'Controls', '--------'] + [f'- {c}' for c in g['controls']]
    L += ['', 'Press contact', '-------------', f'{CONTACT}', f'{site}press.html', '', 'Using these assets', '------------------', USAGE, '']
    return '\n'.join(L)


def _zip(members):
    b = io.BytesIO()
    with zipfile.ZipFile(b, 'w') as z:
        for name, data in members:
            zi = zipfile.ZipInfo(name, STAMP); zi.external_attr = 0o644 << 16
            zi.compress_type = zipfile.ZIP_STORED if name.endswith(('.jpg', '.png')) else zipfile.ZIP_DEFLATED
            z.writestr(zi, data)
    return b.getvalue()


def _write(path, data):
    if os.path.exists(path) and open(path, 'rb').read() == data: return
    open(path, 'wb').write(data); print('wrote', path, f'{len(data) / 1e6:.1f} MB')


def logo_files(out):
    """Studio logos in img/press/ (made once with Pillow + Inter, then kept in git)."""
    d = f'{out}/img/press'; os.makedirs(d, exist_ok=True)
    names = ['fabrune-games-logo-dark.png', 'fabrune-games-logo-light.png', 'fabrune-mark.png']
    if not all(os.path.exists(f'{d}/{n}') for n in names):
        from PIL import Image, ImageDraw, ImageFont
        F = '/usr/share/fonts/opentype/inter/'
        def font(w, s): return ImageFont.truetype(F + f'Inter-{w}.otf', s)
        lime = (216, 255, 79, 255)
        for n, bg, ink in (('dark', (13, 15, 19, 255), (238, 240, 243, 255)), ('light', (255, 255, 255, 255), (13, 15, 19, 255))):
            im = Image.new('RGBA', (1090, 400), bg); dr = ImageDraw.Draw(im)
            dr.rounded_rectangle([80, 80, 320, 320], 52, fill=(27, 31, 37, 255) if n == 'dark' else (13, 15, 19, 255))
            dr.text((200, 204), 'F', font=font('ExtraBold', 150), fill=lime, anchor='mm')
            dr.text((390, 168), 'FABRUNE', font=font('ExtraBold', 132), fill=ink, anchor='lm')
            dr.text((396, 282), 'G A M E S', font=font('Bold', 64), fill=lime if n == 'dark' else (98, 120, 20, 255), anchor='lm')
            im.save(f'{d}/fabrune-games-logo-{n}.png')
        im = Image.new('RGBA', (512, 512), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
        dr.rounded_rectangle([0, 0, 511, 511], 96, fill=(21, 24, 29, 255))
        dr.text((256, 262), 'F', font=font('ExtraBold', 330), fill=lime, anchor='mm')
        im.save(f'{d}/fabrune-mark.png')
    return [(f'logos/{n}', open(f'{d}/{n}', 'rb').read()) for n in names] + \
           [('logos/fabrune-mark.svg', open(f'{out}/img/fmark.svg', 'rb').read()),
            ('logos/pip-icon.svg', open(f'{out}/img/favicon.svg', 'rb').read())]


def build(out, games, site):
    d = f'{out}/press'; os.makedirs(d, exist_ok=True)
    logos = logo_files(out)
    readme = (f'{STUDIO} logos\n\nfabrune-games-logo-dark.png / -light.png: studio logo for dark and light backgrounds.\n'
              f'fabrune-mark.png / .svg: the FABRUNE "F" mark.\npip-icon.svg: Pip, the star of our games.\n\n'
              f'Press contact: {CONTACT}\n{site}press.html\n\n{USAGE}\n')
    _write(f'{d}/fabrune-games-logos.zip', _zip(logos + [('logos/README.txt', readme.encode())]))
    sizes = {'logos': os.path.getsize(f'{d}/fabrune-games-logos.zip')}
    for g in games:
        path = f'{d}/{g["slug"]}-press-kit.zip'; src = source_dir(g); top = f'{g["slug"]}-press-kit'
        if src:
            m = [(f'{top}/fact-sheet.txt', fact_sheet(g, site).encode()),
                 (f'{top}/cover-landscape-1920x1080.jpg', _jpeg_bytes(f'{src}/cover-landscape-1920x1080.png'))]
            for n in ('cover-portrait-800x1200.png', 'cover-square-800x800.png'):
                if os.path.exists(f'{src}/{n}'): m.append((f'{top}/{n}', open(f'{src}/{n}', 'rb').read()))
            shots = glob.glob(f'{src}/screenshot-*') or [f'{out}/img/{g["slug"]}-shot{i}.jpg' for i in range(1, g['shots'] + 1)]
            for i, s in enumerate(sorted(shots, key=lambda p: (len(p), p)), 1):
                m.append((f'{top}/screenshot-{i}.jpg', open(s, 'rb').read() if s.endswith('.jpg') else _jpeg_bytes(s)))
            m += [(f'{top}/{n}', b) for n, b in logos]
            _write(path, _zip(m))
        elif not os.path.exists(path):
            raise SystemExit(f'presskit: no covers folder for {g["slug"]} and no existing {path}')
        sizes[g['slug']] = os.path.getsize(path)
    return sizes
