# Rock im Park 2027 – our plan

A small website for marking which bands we want to see at Rock im Park 2027 (4–6 June).

## Files
- `index.html` – the page structure
- `bands.csv` – the band list (`Band,Day,Headliner,Also known as`). See "Updating the band list" below.

### css/
- `variables.css` – the colors (taken from the poster). Change a color here and it changes everywhere.
- `base.css` – fonts, general button style
- `background.css` – the space background: stars and twinkling stars
- `planet.css` – where the big planet sits behind the page, and how strong it is
- `header.css` – the title at the top and the footer
- `tabs.css` – the Lineup / Fri / Sat / Sun tabs
- `search.css` – the search bar on the day pages (and the buttons in the "nothing found" message)
- `filters.css` – the All / Must see / Nice to see filter buttons
- `bands.css` – the band rows and their mark buttons
- `lineup.css` – the poster-style main page (glowing day cards, band sizes, ♥/★/⚡ icons)
- `poster.css` – the Poster tab: one card with all days, tighter spacing

### img/
- `planet-eclipse.svg` – the planet drawing with its flame-like glowing edge (our own artwork, drawn in code)

### js/
- `controller.js` – the starting point. Keeps track of the chosen tab and filter, and connects everything.
- `band-service.js` – gets the band list (from `bands.csv`)
- `marks-service.js` – saves and loads marks in the browser
- `view.js` – draws the tabs and the day pages (filters, band list)
- `lineup-view.js` – draws the main "My Lineup" page. Read only: it shows what you picked in the day tabs.
  Its `dayContent()` draws one day's bands and is also used by the Poster tab.
- `poster-view.js` – draws the "Poster 🤘" tab: one card with all days and your picks, for a screenshot
- `fit-on-screen.js` – makes a page fit the window without scrolling, as big as possible (Lineup on big screens, Poster always)
- `search.js` – decides if a band matches the search (ignores upper/lower case, spaces, dashes and dots)
- `starfield.js` – draws the stars in the background (once, so scrolling stays smooth)
- `csv-parser.js` – turns CSV text into rows

## Updating the band list
The band list lives in a Google Sheet. To update the website:

1. In Google Sheets: **File → Download → Comma-separated values (.csv)**.
2. Move the downloaded file into this folder.
3. Delete the old `bands.csv`.
4. Rename the new file to **exactly** `bands.csv`.
   Google names it something like `Bands list rip - Sheet1 (3).csv`, and the website
   won't find it under that name. You'll see "Could not load the band list".
5. Run the site (see below) and check that the bands show up.

Rules for the sheet:
- Keep the 4 columns in this order: `Band`, `Day`, `Headliner`, `Also known as`.
- `Day` must be `Friday`, `Saturday` or `Sunday`.
- Write `yes` (or `Yes`) in the Headliner column for the headliner. Leave it empty for the others.
- `Also known as` (optional): other names the search should find. For example, the band
  shown as `TBS` has `The Butcher Sisters`, so searching "butcher" finds it. For more than
  one name, separate them with `;` (like `BMTH; Bring Me`). They also show in small text
  under the band name on the day pages. Leave it empty for most bands.
- Marks are saved by band name + day. If you rename a band or move it to another day,
  people's mark for that band is lost and they need to mark it again.

## Band sizes on the main page
The headliner (`yes` in the Headliner column) is the biggest and gets its own "⚡ Headliner ⚡" spotlight.
For the other bands, the order in `bands.csv` decides the size: the next 2 bands of each day
are big, the next 6 are medium and the rest are small.
To change this, edit `BIG` and `MEDIUM` at the top of `js/lineup-view.js`.

## The Poster tab (for screenshots)
One card with all three days and your ♥ must see / ★ nice to see picks. It always fits
the screen without scrolling – on phones too – so one screenshot shows everything and
can be sent to friends. On phones the days are one under another (text gets small),
on big screens they sit side by side inside the card.

## The main page on phones and on big screens
- **Phones:** the days are one under another at a normal size, and you scroll.
- **Big screens (900px and wider, like a Mac):** the three days sit side by side and the
  whole lineup fits on the screen without scrolling, so one screenshot shows all three days.
  `fitToScreen()` in `js/lineup-view.js` tries text sizes and keeps the biggest one that fits.
  It runs again when the window size changes.

All sizes in `css/lineup.css` are in `em` (relative to one base size), so they grow
and shrink together. The 900px limit is written in two places that must match:
`WIDE_SCREEN` in `js/lineup-view.js` and the `@media (min-width: 900px)` in `css/lineup.css`.

## Run it on your Mac
The page reads `bands.csv`, and browsers block that if you just double-click `index.html`.
Start a tiny local server instead:

```
cd ~/Documents/Dev/Alice/RIP-2027
python3 -m http.server 8000
```

Then open http://localhost:8000 in your browser. Press `Ctrl + C` in the terminal to stop it.

## Where marks are saved
In each person's own browser (`localStorage`). Nobody else can see them,
and they are lost if you clear your browser data or switch phones.
