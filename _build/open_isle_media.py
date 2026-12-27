# Web versions of the Pip's Open Isle cover, trailer and island pictures, made from the CrazyGames material.
# Usage: python3 _build/open_isle_media.py . [cover] [video] [shots]   (no part named = all of them)
# New cover: replace the PNG files in SRC/covers, run this with "cover", then gen2.py and og.py.
# The trailer is cut after the cover frame it opens with, so a new cover does not need a new trailer.
import os, subprocess, sys, tempfile
from PIL import Image

SRC = '/mnt/project-files/pips-open-isle/crazygames'
SLUG = 'pips-open-isle'
START = 0.5  # seconds of cover at the start of the CrazyGames trailers
# Seconds into the landscape trailer: the six islands in the order they are shown, then the lighthouse.
ISLANDS = (3.8, 5.45, 9.0, 11.0, 13.0, 14.8)
LIGHTHOUSE = 17.2


def ff(*a): subprocess.run(['ffmpeg', '-v', 'error', '-y', *map(str, a)], check=True)


def main(out, parts):
    img = f'{out}/img'; own = f'{img}/{SLUG}'; os.makedirs(own, exist_ok=True)
    wide, tall = f'{SRC}/video/preview-landscape-1920x1080.mp4', f'{SRC}/video/preview-portrait-1080x1620.mp4'
    if 'cover' in parts:
        c = Image.open(f'{SRC}/covers/cover-landscape-1920x1080.png').convert('RGB')
        c.save(f'{own}/cover-wide.webp', quality=84, method=6)
        c.resize((1280, 720), Image.LANCZOS).save(f'{img}/{SLUG}-landscape.jpg', quality=85, optimize=True, progressive=True)
        Image.open(f'{SRC}/covers/cover-portrait-800x1200.png').convert('RGB').save(f'{own}/cover-tall.webp', quality=84, method=6)
        for n in ('', '-s'):  # gen2.py makes these again from the new cover
            if os.path.exists(f'{img}/play/{SLUG}{n}.webp'): os.remove(f'{img}/play/{SLUG}{n}.webp')
    with tempfile.TemporaryDirectory() as t:
        def frame(video, sec, size, dst, q=82):
            ff('-ss', sec, '-i', video, '-frames:v', 1, f'{t}/f.png')
            Image.open(f'{t}/f.png').convert('RGB').resize(size, Image.LANCZOS).save(dst, quality=q, **({'method': 6} if dst.endswith('webp') else {'optimize': True, 'progressive': True}))
        if 'shots' in parts:
            for i, s in enumerate(ISLANDS, 1): frame(wide, s, (1280, 720), f'{img}/{SLUG}-shot{i}.jpg')
            frame(wide, LIGHTHOUSE, (1600, 900), f'{own}/lighthouse.webp')
        if 'video' in parts:
            for name, video, size in (('wide', wide, (1280, 720)), ('tall', tall, (720, 1080))):
                ff('-ss', START, '-i', video, '-an', '-vf', f'scale={size[0]}:{size[1]}:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow',
                   '-crf', 27, '-maxrate', '2200k', '-bufsize', '4400k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f'{own}/trailer-{name}.mp4')
                frame(video, 1.4, size, f'{own}/trailer-{name}.webp', 78)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2:] or ['cover', 'video', 'shots'])
