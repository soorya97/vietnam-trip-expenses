# Vietnam Trip

A mobile-first expense tracker for our Vietnam trip, December 2026. Static site — no build
step, no framework, no backend. Every figure on screen is derived from the transaction
records, and every figure is clickable.

**Live:** https://soorya97.github.io/vietnam-trip-expenses/

## Screens

| | |
|---|---|
| **Overview** | Total spend, daily average, transaction count, six key-figure tiles (largest expense, heaviest day, dong vs rupee split), top categories, a daily bar chart and recent transactions. |
| **Transactions** | Full ledger grouped by day, with search, category chips, filters (date range, currency, min/max) and four sort orders. |
| **Analytics** | Category donut and ranking, daily trend, spending patterns per day, currency split, biggest expenses. |
| **Settings** | Exchange rate, display currency, trip facts, CSV export and import, reload or clear the data. |

There is no add-expense button — the ledger is the trip as it happened, loaded from
`data.js`. An existing expense can still be corrected or deleted from its detail page, and a
CSV can be imported from Settings.

Tap a transaction, category, or bar in any chart to drill in. Transaction detail shows share
of trip, share of its category, rank, multiple of the average, the conversion that produced
the rupee figure, anything else spent that day, and — for the bookings — the flight itinerary,
reservation details or the charge breakdown off the original bill.

## Currency

Amounts are stored in the currency they were paid in, and reported in rupees.

- The default rate lives in Settings as **dong per ₹1** (283). The same rate is also shown
  the other way round (₹ per ₫1) on each converted expense.
- **Every expense stores the rate it was created with.** Changing the default never rewrites
  past records; it only applies to new ones. A single expense can carry its own rate.
- Everything is reported in rupees. Each expense still shows the dong amount it was
  actually paid in, on its row and in its conversion block.

## Files

| File | What it does |
|---|---|
| `index.html` | Shell: header, nav, icon sprite |
| `styles.css` | Design system — one accent, category colour in small doses |
| `data.js` | The trip and its starting expenses |
| `store.js` | Records, persistence, currency, derived metrics, CSV |
| `app.js` | Views, routing, forms |
| `sw.js`, `manifest.json`, `icon.svg` | Installable / offline shell |

## Data

`data.js` is the starting ledger. On first load the app imports it into `localStorage` as
real, editable records; after that local storage is the source of truth, so expenses can be
edited or deleted. **Settings → Reload trip data** re-imports from `data.js`,
replacing whatever is in the browser.

A seed row is terse; `store.js` expands it into the full record shape:

```js
{ id:"d05-01", t:"Airport scam", vnd:400000, date:"2026-12-05", cat:"misc" }
{ id:"d04-02", t:"Cab to airport", amt:550,  date:"2026-12-04", cat:"transport" }
```

`amt` is rupees, `vnd` is dong. Only `id`, `t`, `date`, `cat` and one amount are required.
The booking rows also carry `legs`, `stay`, `lines`, `ref`, `src` and `note`, which the
detail view renders when present.

Add a category under `TRIP.cats` — its `icon` must match a `<g id="i-…">` in `index.html`.

Figures came off the booking PDFs in `VN Docs/` plus the day-to-day trip log. Booking
references, contact numbers and street addresses are deliberately left out, since this file
is served publicly.

## Deploying

`index.html` loads its assets with a `?v=N` query. **Bump that `N` and `VER` in `sw.js` on
every deploy**, or GitHub Pages' cache will keep serving the old files to anyone who has
already visited.
