# Vietnam Trip

A minimal, mobile-first expense tracker for a trip. Static site — no build step, no framework,
no backend. The list stays plain; tap anything to open a data-rich detail page.

**Live:** https://soorya97.github.io/vietnam-trip-expenses/

## What's in it

- **Ledger** — expenses grouped by date, with a per-category ring strip and category filters.
- **Expense detail** — share of trip, share of category, rank, multiple-of-average, per-night figures,
  the charge breakdown from the original bill, flight itinerary or reservation details,
  and a pointer back to the source PDF.
- **Insights** — category donut, key per-day numbers, spend-by-date trend, biggest bills.
- **Trip** — trip facts and category totals.
- Add your own expenses with the **+** button; they're kept in `localStorage` and merged on top of the seed data.

## Files

| File | What it does |
|---|---|
| `index.html` | Markup, styles, icon sprite |
| `app.js` | All logic: money, routing, views |
| `data.js` | The ledger itself — edit this to change the seed expenses |
| `sw.js`, `manifest.json`, `icon.svg` | Installable / offline shell |

`index.html` loads `app.js` and `data.js` with a `?v=N` query. Bump that `N` (and `VER`
in `sw.js`) whenever you deploy a change, or GitHub Pages' cache will keep serving the old
file to anyone who has already visited.

## Editing the data

Everything lives in `data.js`. An expense looks like:

```js
{ id:"s-hanoi", t:"Hanoi", s:"#Sunny1 · kitchen, rooftop",
  amt:8997.55,            // or vnd:663046 — converted at TRIP.rate
  date:"2026-12-15", cat:"stay",
  src:"Stays/Hanoi - Reservation Details.pdf",
  stay:{ in:"…", out:"…", nights:3, where:"…", host:"…" },
  lines:[["Base fare",4700],["Taxes & fees",2010]],
  note:"…" }
```

Only `id`, `t`, `date`, `cat` and an amount are required. An optional `ref:"…"` renders a
reference row on the detail page — the seed data leaves booking codes, contact numbers and
street addresses out on purpose, since this file is served publicly. Add a category under `TRIP.cats`
— its `icon` must match a `<g id="i-…">` in `index.html`.

Seed figures were read off the booking PDFs in `VN Docs/` (Flights, Stays, Visa).
VND amounts are converted at `TRIP.rate` — 283 VND to the rupee.
