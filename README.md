# fabrune-site
Website for fabrune.se

## Build

```
python3 _build/gen2.py .   # all HTML pages, sitemap.xml, robots.txt
python3 _build/og.py .     # share images in img/og/ (needs Pillow + Inter font)
cp _build/style2.css style.css
```

## Add a game

Add one row to `_build/games.json` and run the build. That gives the game a landing page in
`games/<slug>.html`, a card on the home and games pages, a footer link, a sitemap entry and an
OG image. Fields: `slug`, `title`, `tag`, `status` (`live` or `soon`), `play_url` (needed when
live), `short`, `features`, `cover` (file name in `img/`), `shots` (number of screenshots) and
optional `source`: the `dist/covers/` folder from `package-crazygames.js`. With `source`, missing
images are imported automatically (`img/<cover>` and `img/<slug>-shot1.jpg`...). The order of the
rows is the order on the site. When a game goes live on CrazyGames, change `status` to `live` and
set `play_url`.
