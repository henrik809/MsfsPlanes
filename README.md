# MSFS Hangar

A local, dependency-free web app for organizing your Microsoft Flight Simulator 2024 aircraft collection: track what you own, manage liveries, and filter aircraft for a planned flight.

No Node/build step required — it's plain HTML/CSS/JS with `localStorage` persistence. The Flight Planner's route map needs an internet connection (it loads the Leaflet library and OpenStreetMap tiles from a CDN); everything else works fully offline.

## Run it

Just open `index.html` in a browser, or serve the folder so `localStorage` behaves consistently:

```bash
cd msfs-hangar
python3 -m http.server 8000
```

Then visit http://localhost:8000.

## Features

- **Hangar tab** — grid of all aircraft with search, category/source filters, owned/favorite toggles, and sorting.
- **Aircraft detail** — click any card to edit name, manufacturer, category, engine type, source, seats, cruise speed, range, minimum runway, IFR/float capability, notes, tags, and manage liveries (add/rename/remove, mark installed).
- **Flight Planner tab** — enter your flight's conditions (trip distance, passengers, runway available, IFR needed, water ops, unimproved strip, category) and get a ranked list of aircraft across your whole roster, each with a plain-English list of why it matches. Range/seats/runway/IFR are hard requirements when entered but aircraft missing that data aren't excluded — they're just noted so you can double check. Owned aircraft and favorites are ranked higher; toggle "Only aircraft I own" to hide suggestions you don't have.
- **Route map** — at the top of the Flight Planner, a real map (Leaflet + OpenStreetMap tiles) you click to drop a departure pin, then a destination pin. It draws the route and computes the true great-circle distance and initial course, which you can send straight into "Trip distance" with one click.
- **Export/Import** — back up or move your data as a JSON file (top-right of the header).

## About the seed data

`data.js` ships with a starting checklist of well-known MSFS 2024 aircraft (base game, Deluxe/Premium Deluxe, and a few DLC packs). It's a best-effort list from memory, **not an official or exhaustive roster** — expect some aircraft to be missing, mis-categorized, or attributed to the wrong edition/DLC. Use "+ Add Aircraft" to add anything missing, and correct any field by clicking a card and editing it. Your edits live in the browser's `localStorage`, not in `data.js`, so re-running the app won't lose your changes — but clearing browser data for this origin will, so use Export periodically as a backup.

## Data model

Each aircraft record: `name, manufacturer, category, engineType, source, seats, cruiseKt, rangeNm, minRunwayFt, ifrEquipped, floatCapable, owned, favorite, notes, tags[], liveries[]`. Categories, sources, and suggested tags are editable lists at the top of `data.js` if you want to add your own (e.g. a "Military" DLC pack name). `minRunwayFt`/`ifrEquipped`/`floatCapable`/`tags` on the seed roster are also best-effort, informed by each aircraft's real-world capability rather than exact sim numbers — correct them per-aircraft as you learn how yours actually flies.
