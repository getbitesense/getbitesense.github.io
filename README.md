# BITESENSE — healthy food from every country

A static site (HTML, CSS, JavaScript) that runs with no internet and nothing to install. Built as a school project.

## How to open it
1. Unzip the folder.
2. Double-click `index.html`.
3. It opens in any browser, on a laptop or a phone.

## What is inside
- 37 pages: a home page, 7 country pages, 28 dish pages and a photo sources page.
- 7 countries: Egypt, Italy, Japan, Mexico, India, Greece, China.
- Every dish has a photo, ingredients with amounts, numbered steps, cooking time, difficulty and a short health note.
- All photos are stored locally in `images/`, and the typeface is stored in `fonts/`, so nothing loads from the internet.

## Changing the name or the main text
Everything sits in one place: open `js/config.js` in any text editor and edit the values there. Then rebuild with `python3 scripts/build_site.py` and `python3 scripts/build_extras.py`.

## Rebuilding the site
```
python3 scripts/build_site.py     # writes index, country and dish pages
python3 scripts/build_extras.py   # writes config.js, credits page and CREDITS.md
```
All the content lives in `data.json`. To add a dish, add an object to `dishes` with the same fields as the others and put its photo in `site/images/dishes/<slug>.jpg`.

## Photo credits
See `CREDITS.md`, or the Photo sources page inside the site. Every photo is under a free licence: Pexels, or Wikimedia Commons for one photo.
