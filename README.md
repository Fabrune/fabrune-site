# fabrune-site
Website for fabrune.se

## Build

```
python3 _build/gen2.py .   # all HTML pages, sitemap.xml, robots.txt
python3 _build/og.py .     # share images in img/og/ (needs Pillow + Inter font)
cp _build/style2.css style.css
```

## Two parts

The Swedish pages for companies (start, `services.html`, three pages in `services/`, `about.html`, `contact.html`, `integritet.html`, `404.html`) are
made by `_build/foretag.py` with `_build/foretag.css`; `gen2.py` runs it and copies the css to the root. `hantverkare/index.html` is written by hand and
uses the same css. Everything else (games, play, shop, guides, press, portal) is in English and made by `gen2.py` with `style.css`. The share image
`img/og/foretag.jpg` is a 1200x630 screenshot of the start page, and `img/demo-tak.webp` a 1200x800 screenshot of `demo/tak/`.

The company pages follow the season by themselves: `sasong.js` (source in `_build/`) reads the visitor's date, `foretag.css` has the colours.
Add `?sasong=jul`, `vinter`, `var`, `sommar` or `host` to an address to see another one.

## Guides

`guides.html` and `guides/<slug>.html` are built from `_build/guides/`: titles, search descriptions, product and
sources in `guides.json`, the text in `<slug>.html` and the code readers copy in `code/`. Run
`node _build/test_guides.mjs` after changing code. When you have checked the facts in a guide again, set `updated`
in its row. The product box and the price follow `products.json`.

## Add a game

Add one row to `_build/games.json` and run the build. That gives the game a landing page in
`games/<slug>.html`, a card on the games page, a footer link, a sitemap entry and an
OG image. Fields: `slug`, `title`, `tag`, `status` (`live` or `soon`), `play_url` (needed when
live), `portal` (the site it is played on, default CrazyGames), `short`, `features`, `hook` (one short line for `/play/`), `cover` (file name in `img/`), `shots` (number of screenshots) and
optional `source`: the `dist/covers/` folder from `package-crazygames.js`. With `source`, missing
images are imported automatically (`img/<cover>` and `img/<slug>-shot1.jpg`...). To refresh the images after a new game
version, delete the old ones in `img/` and run the build again. The order of the
rows is the order on the site. When a game goes live, change `status` to `live` and
set `play_url`, plus `portal` if it is not CrazyGames. Buttons and texts follow these fields.

## Pip's Open Isle

The page has its own layout in `_build/isle.py`. Its web pictures and light trailers are made by
`_build/open_isle_media.py` from the CrazyGames material (`cover`, `video`, `shots`). New cover: run it with
`cover`, then the build and `og.py`.
Launch: set `status` to `live` and `play_url` to the CrazyGames link in `games.json`, then run the build and `og.py`.
The buttons become links, the game goes first on the whole site (`featured`) and gets a banner at the top of the
games page. The game itself must not be playable on fabrune.se while it is exclusive to CrazyGames.

## Play page

`play/index.html` is where the Instagram link should lead: every `live` game with a big play button, then the `soon`
games. It follows `games.json`. Its small WebP covers are made in `img/play/` when missing, so delete the old ones
there too when a cover changes. On phones the games page has a bar at the top that leads to it.

## Press kit

`press.html` is built from the same `games.json` (fields `genre`, `controls`, `orientation` feed the fact
sheets). `_build/presskit.py` (run by `gen2.py`) packs `press/<slug>-press-kit.zip` (fact sheet, covers,
screenshots, logos) from the game's covers folder in the project files, and `press/fabrune-games-logos.zip`.
Zips are only rewritten when their content changes. Studio logos live in `img/press/`.
