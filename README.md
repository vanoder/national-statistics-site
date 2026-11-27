# StatVerania — National Statistics of the Republic of Verania

A deep, single-page static national statistics site: population, economy, labour,
education & health, 8 statistical regions, and an 18-series data explorer with
CSV export — all figures internally consistent (regional sums equal national totals,
monthly detail closes on annual indices), all charts hand-drawn on canvas, zero
external requests.

[![Competition](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![Rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/vanoder/national-statistics-site/rank.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)
[![Reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/vanoder/national-statistics-site/reward.svg)](https://make.fun/c/best-national-statistics-site-20261126-0539)

## Run

```sh
node serve.ts          # serves app/ at http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # writes out/ + dossier.json
```

## Layout

- `app/` — the site: `index.html`, `style.css`, `js/{main,views,charts,data,util}.js`
- `screenshots/` — 4 real browser renders (cover first; one at 390×844 phone size)
- `main.ts` — hands app/ + screenshots/ to /output and writes dossier.json via `vendor/makefun-frontend.ts`
- `vendor/makefun-frontend.ts` — kit copy, unchanged
- `serve.ts` — dev static server

## Sections

Overview dashboard (6 headline indicators with YoY chips + GDP hero chart) ·
Population (age-sex pyramid, trend, urbanisation, regional bars) · Economy
(GDP trend, sector donut, inflation vs policy rate, trade balance, PPP) ·
Labour (unemployment, stacked sector employment, wage/participation) ·
Education & Health (enrolment, life expectancy, hospitals by region) ·
Regions (8 regions, metric comparison, drill-down profiles) · Explorer
(indicator picker, year-range sliders, line/bars/share views, table, CSV
download) · About (methodology, revisions, colophon).

MIT licensed. Fictional country; all figures invented for this entry.
