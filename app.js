/* Vietnam Trip — views, routing and forms.
   All money comes from Store; nothing here does arithmetic on currency. */
(function () {
'use strict';

var S = window.Store, T = S.trip;
var view = document.getElementById('view');

/* ---------- tiny helpers ---------- */
function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
  });
}
function ico(n, cls) { return '<svg viewBox="0 0 24 24" class="ico' + (cls ? ' ' + cls : '') + '"><use href="#i-' + n + '"/></svg>'; }
function catChip(c, extra) {
  return '<span class="chip-i' + (extra ? ' ' + extra : '') + '" style="background:' + c.color + '14;color:' + c.color + '">'
    + ico(c.icon) + '</span>';
}
function pct(a, b) { return b ? a / b * 100 : 0; }
function go(h) { location.hash = h; }
function money(n, dp) { return S.fmtINR(n, dp); }   /* everything reports in rupees */

var toastT;
function toast(msg) {
  var el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div'); el.id = 'toast';
    el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:calc(var(--nav-h) + 84px);'
      + 'background:#172033;color:#fff;padding:10px 16px;border-radius:10px;font-size:13.5px;font-weight:500;'
      + 'z-index:60;box-shadow:0 6px 20px rgba(0,0,0,.25);opacity:0;transition:opacity .2s;pointer-events:none;'
      + 'max-width:calc(100% - 32px);text-align:center';
    document.body.appendChild(el);
  }
  el.textContent = msg;
  requestAnimationFrame(function () { el.style.opacity = '1'; });
  clearTimeout(toastT);
  toastT = setTimeout(function () { el.style.opacity = '0'; }, 2200);
}

/* ---------- shared blocks ---------- */
function txRow(e, opts) {
  opts = opts || {};
  var c = S.cat(e.cat);
  var sub = opts.showDate ? S.dMed(e.date) + ' · ' + c.label : c.label;
  if (opts.sub) sub = opts.sub;
  var orig = e.currency === 'VND' ? S.fmtOrig(e) : '';   /* keep the dong amount visible */
  return '<button class="tx" data-go="#/e/' + esc(e.id) + '">' + catChip(c)
    + '<span class="tx-t"><b>' + esc(e.description) + '</b><small>' + esc(sub) + '</small></span>'
    + '<span class="tx-a"><b class="num">' + money(S.inr(e)) + '</b>'
    + (orig ? '<small class="num">' + orig + '</small>' : '') + '</span></button>';
}

function catBars(cats, total, limit) {
  var list = limit ? cats.slice(0, limit) : cats;
  var max = cats.length ? cats[0].inr : 1;
  return list.map(function (g) {
    var c = S.cat(g.k);
    return '<button class="cbar" data-go="#/c/' + g.k + '">'
      + '<span class="cbar-h"><span class="cbar-t">' + esc(c.label)
      + '<span class="cbar-m">' + g.n + ' tx · ' + pct(g.inr, total).toFixed(0) + '%</span></span>'
      + '<span class="cbar-a num">' + money(g.inr) + '</span></span>'
      + '<span class="trk"><i style="width:' + Math.max(1.5, pct(g.inr, max)).toFixed(1) + '%;background:' + c.color + '"></i></span>'
      + '</button>';
  }).join('');
}

function donutSVG(segs) {
  var s = 200, r = 82, c = 2 * Math.PI * r, off = 0;
  var tot = segs.reduce(function (a, b) { return a + b.v; }, 0) || 1;
  var h = '<svg viewBox="0 0 ' + s + ' ' + s + '">'
    + '<circle cx="100" cy="100" r="' + r + '" stroke="#F1F5F9" stroke-width="26" fill="none"/>';
  segs.forEach(function (g) {
    var len = g.v / tot * c;
    if (len <= 0) return;
    h += '<circle cx="100" cy="100" r="' + r + '" stroke="' + g.c + '" stroke-width="26" fill="none"'
      + ' stroke-dasharray="' + Math.max(0, len - 1.2).toFixed(2) + ' ' + (c - Math.max(0, len - 1.2)).toFixed(2) + '"'
      + ' stroke-dashoffset="' + (-off).toFixed(2) + '"/>';
    off += len;
  });
  return h + '</svg>';
}

/* Bookings paid before the trip are shown on the first trip day rather than as
   their own November bars. The expenses keep their real dates everywhere else;
   the day page for the trip start folds them in too, so the figures reconcile. */
function foldPreTrip(days) {
  var preINR = 0, preN = 0, out = [];
  days.forEach(function (g) {
    if (g.date < T.start) { preINR += g.inr; preN += g.n; }
    else out.push({ date: g.date, inr: g.inr, n: g.n });
  });
  if (!preN) return out;
  if (out.length && out[0].date === T.start) { out[0].inr += preINR; out[0].n += preN; }
  else out.unshift({ date: T.start, inr: preINR, n: preN });
  return out;
}

function trendChart(days, clickable) {
  if (!days.length) return '';
  var max = days.reduce(function (a, b) { return Math.max(a, b.inr); }, 0) || 1;
  var peak = days.reduce(function (a, b) { return b.inr > a.inr ? b : a; }, days[0]);
  var bars = days.map(function (g) {
    var h = Math.max(3, g.inr / max * 100);
    return '<button' + (clickable ? ' data-go="#/d/' + g.date + '"' : '')
      + (g.date === peak.date ? ' class="peak"' : '')
      + ' title="' + S.dMed(g.date) + ' · ' + S.fmtINR(g.inr) + ' · ' + g.n + ' tx">'
      + '<i style="height:' + h.toFixed(1) + '%"></i></button>';
  }).join('');
  var xs = days.map(function (g) { return '<span>' + S.D(g.date).getDate() + '</span>'; }).join('');
  return '<div class="trend">' + bars + '</div><div class="trend-x">' + xs + '</div>';
}

function backTo(hash, label) {
  return '<button class="back" data-go="' + hash + '">' + ico('left') + esc(label) + '</button>';
}

/* ---------- 1. Overview ---------- */
function vOverview() {
  var m = S.metrics(), tot = m.total;
  var h = '<div class="stack">';

  /* hero */
  h += '<section class="card hero">'
    + '<div class="lbl">Total trip spending</div>'
    + '<div class="big num">' + money(tot) + '</div>';

  h += '<div class="herogrid">'
    + '<div><small>Daily average</small><b class="num">' + money(m.perDay) + '</b><em>' + m.tripDays + ' trip days</em></div>'
    + '<div><small>Transactions</small><b class="num">' + m.count + '</b><em>across ' + m.activeDays + ' days</em></div>'
    + '</div></section>';

  /* daily */
  h += '<section class="card card-p"><div class="sec-h"><h3>Daily spending</h3></div>'
    + trendChart(foldPreTrip(m.days), true) + '</section>';

  return h + '</div>';
}
/* ---------- 2. Itinerary ---------- */
function stopSpend(st) {
  if (!st.from) return null;
  return S.totalINR(S.all().filter(function (e) {
    return e.date >= st.from && e.date <= st.to;
  }));
}

function vietnamMap() {
  var m = T.map, stops = T.stops;
  var base = stops.filter(function (s) { return !s.dayTrip; });
  var route = base.map(function (s) { return s.x + ',' + s.y; }).join(' ');

  var side = stops.filter(function (s) { return s.dayTrip; }).map(function (s) {
    var from = stops.filter(function (b) { return b.id === s.dayTrip; })[0];
    return from ? '<line x1="' + from.x + '" y1="' + from.y + '" x2="' + s.x + '" y2="' + s.y
      + '" class="vm-side"/>' : '';
  }).join('');

  var pins = stops.map(function (s) {
    return '<g class="vm-pin">'
      + '<circle cx="' + s.x + '" cy="' + s.y + '" r="6" class="vm-halo"/>'
      + '<circle cx="' + s.x + '" cy="' + s.y + '" r="3.1" class="vm-dot"/>'
      + '<text x="' + s.lx + '" y="' + s.ly + '" text-anchor="' + s.anchor + '">'
      + esc(s.short) + '</text></g>';
  }).join('');

  return '<div class="vmap"><svg viewBox="0 0 ' + m.w + ' ' + m.h + '" role="img"'
    + ' aria-label="Map of Vietnam with the places visited marked">'
    + '<path d="' + m.outline + '" class="vm-land"/>'
    + '<polyline points="' + route + '" class="vm-route"/>' + side + pins
    + '</svg></div>';
}

function vItinerary() {
  var stops = T.stops;
  var nights = stops.reduce(function (a, s) { return a + s.nights; }, 0);

  var h = '<div class="stack">';
  h += '<section class="card card-p"><div class="sec-h"><h3>Route</h3>'
    + '<span class="mut sm">' + stops.filter(function (s) { return !s.dayTrip; }).length
    + ' bases \u00b7 ' + nights + ' nights</span></div>'
    + vietnamMap() + '</section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Stops</h3></div>';
  h += stops.map(function (s, i) {
    var spend = stopSpend(s);
    return '<div class="stop">'
      + '<span class="stop-n">' + (s.dayTrip ? '\u00b7' : (i + 1)) + '</span>'
      + '<span class="stop-t"><b>' + esc(s.name) + '</b>'
      + '<small>' + esc(s.in) + (s.nights ? ' \u2013 ' + esc(s.out) + ' \u00b7 '
          + s.nights + (s.nights === 1 ? ' night' : ' nights') : ' \u00b7 day trip')
      + ' \u00b7 ' + esc(s.region) + '</small>'
      + '<em>' + esc(s.note) + '</em></span>'
      + (spend != null ? '<span class="stop-a num">' + S.fmtINR(spend) + '</span>' : '')
      + '</div>';
  }).join('');
  var attributed = stops.reduce(function (a, s) { return a + (stopSpend(s) || 0); }, 0);
  var outside = S.totalINR() - attributed;
  h += '<p class="note" style="margin-top:14px">Each amount covers everything dated during that '
    + 'stretch \u2014 the stay itself and the journey into it included. ' + S.fmtINR(outside)
    + ' sits outside the split: the bookings paid before the trip, plus the travel days on '
    + '4 and 18 Dec. Ha Long Bay fell inside the Hanoi stretch, so its spending is counted '
    + 'there.</p></section>';

  return h + '</div>';
}

/* ---------- 3. Transactions ---------- */
var F = { q: '', cat: 'all', sort: 'new' };

function applyFilters() {
  var q = F.q.trim().toLowerCase();
  var list = S.all().filter(function (e) {
    if (F.cat !== 'all' && e.cat !== F.cat) return false;
    if (q) {
      var hay = (e.description + ' ' + S.cat(e.cat).label + ' ' + e.location + ' ' + e.notes + ' ' + (e.subtitle || '')).toLowerCase();
      if (hay.indexOf(q) < 0) return false;
    }
    return true;
  });
  if (F.sort === 'high') list.sort(function (a, b) { return S.inr(b) - S.inr(a); });
  else if (F.sort === 'low') list.sort(function (a, b) { return S.inr(a) - S.inr(b); });
  else if (F.sort === 'old') list.sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  else list = S.sorted(list);
  return list;
}
function vTx() {
  var list = applyFilters(), tot = S.totalINR(list), cats = S.byCategory();

  var h = '<div class="stack">';
  h += '<section class="card card-p">'
    + '<div class="sbar">' + ico('search')
    + '<input id="q" type="search" placeholder="Search expenses\u2026" value="' + esc(F.q) + '">'
    + '<select id="sort" aria-label="Sort order">'
      + opt('new', 'Newest first', F.sort) + opt('old', 'Oldest first', F.sort)
      + opt('high', 'Highest amount', F.sort) + opt('low', 'Lowest amount', F.sort)
    + '</select></div>';

  h += '<div class="chips" style="margin-top:10px">'
    + '<button class="chip' + (F.cat === 'all' ? ' on' : '') + '" data-cat="all">All</button>'
    + cats.map(function (g) {
        return '<button class="chip' + (F.cat === g.k ? ' on' : '') + '" data-cat="' + g.k + '">'
          + esc(S.cat(g.k).label) + '</button>';
      }).join('') + '</div></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>' + list.length
    + (list.length === 1 ? ' transaction' : ' transactions') + '</h3>'
    + '<b class="num">' + money(tot) + '</b></div>';

  if (!list.length) {
    h += '<div class="empty"><b>Nothing matches</b><p class="sm">Try a different search or clear the filters.</p></div>';
  } else if (F.sort === 'new' || F.sort === 'old') {
    var groups = S.groupByDate(list);
    if (F.sort === 'old') groups.reverse();
    h += '<div class="txs">' + groups.map(function (g) {
      return '<div class="day-h"><span>' + S.dShort(g.date) + '</span>'
        + '<span class="num">' + money(S.totalINR(g.items)) + '</span></div>'
        + g.items.map(function (e) { return txRow(e); }).join('');
    }).join('') + '</div>';
  } else {
    h += '<div class="txs">' + list.map(function (e) { return txRow(e, { showDate: true }); }).join('') + '</div>';
  }
  return h + '</section></div>';
}
function opt(v, label, cur) {
  return '<option value="' + v + '"' + (cur === v ? ' selected' : '') + '>' + esc(label) + '</option>';
}
function fld(label, control, cls) {
  return '<div class="fld' + (cls ? ' ' + cls : '') + '"><label class="fl">' + esc(label) + '</label>' + control + '</div>';
}

/* ---------- 4. Analytics ---------- */
function vAnalytics() {
  var m = S.metrics(), tot = m.total;
  var segs = m.cats.map(function (g) { return { v: g.inr, c: S.cat(g.k).color }; });
  var h = '<div class="stack">';

  h += '<section class="card card-p"><div class="sec-h"><h3>Spending distribution</h3></div>'
    + '<div class="donut">' + donutSVG(segs)
    + '<div class="mid"><b class="num">' + money(tot) + '</b><small>' + m.count + ' transactions</small></div></div>'
    + catBars(m.cats, tot) + '</section>';

  var shown = foldPreTrip(m.days);
  var shownPeak = shown.reduce(function (a, b) { return !a || b.inr > a.inr ? b : a; }, null);
  h += '<section class="card card-p"><div class="sec-h"><h3>Daily spending</h3></div>'
    + trendChart(shown, true)
    + '<p class="note" style="margin-top:14px">'
    + (shownPeak ? '<b>' + S.dMed(shownPeak.date) + '</b> was the heaviest day at ' + S.fmtINR(shownPeak.inr)
        + '. ' : '') + 'Average ' + S.fmtINR(m.perDay) + ' a day across ' + m.tripDays + ' trip days. '
    + 'Bookings paid before the trip are counted on the first day.</p>'
    + '</section>';

  /* trend direction: first half vs second half of active days */
  var d = m.days, half = Math.floor(d.length / 2);
  var first = d.slice(0, half).reduce(function (a, b) { return a + b.inr; }, 0) / Math.max(1, half);
  var second = d.slice(half).reduce(function (a, b) { return a + b.inr; }, 0) / Math.max(1, d.length - half);
  var dir = second > first * 1.05 ? 'rose' : second < first * 0.95 ? 'eased off' : 'held steady';

  h += '<section class="card card-p"><div class="sec-h"><h3>Spending patterns</h3></div><div class="facts">'
    + fact('Per day, food', S.fmtINR(catPerDay('food', m)))
    + fact('Per day, transport', S.fmtINR(catPerDay('transport', m)))
    + fact('Per day, activities', S.fmtINR(catPerDay('activity', m)))
    + fact('Average transaction', S.fmtINR(m.avgTx))
    + '</div><p class="note" style="margin-top:12px">Day-to-day spending <b>' + dir
    + '</b> over the trip — ' + S.fmtINR(first) + ' a day early on versus ' + S.fmtINR(second) + ' later.</p>'
    + '</section>';

  var vpc = pct(m.paidVND, tot);
  h += '<section class="card card-p"><div class="sec-h"><h3>Currency split</h3></div>'
    + '<div class="cbar"><span class="cbar-h"><span class="cbar-t">Paid in dong'
      + '<span class="cbar-m">' + vpc.toFixed(0) + '%</span></span>'
      + '<span class="cbar-a num">' + S.fmtINR(m.paidVND) + '</span></span>'
      + '<span class="trk"><i style="width:' + vpc.toFixed(1) + '%;background:var(--accent)"></i></span></div>'
    + '<div class="cbar"><span class="cbar-h"><span class="cbar-t">Paid in rupees'
      + '<span class="cbar-m">' + (100 - vpc).toFixed(0) + '%</span></span>'
      + '<span class="cbar-a num">' + S.fmtINR(m.paidINR) + '</span></span>'
      + '<span class="trk"><i style="width:' + (100 - vpc).toFixed(1) + '%;background:#94A3B8"></i></span></div>'
    + '<p class="note" style="margin-top:12px">Dong amounts are converted at the rate stored on each expense. '
    + 'The current default is ₫' + S.settings.rate + ' to ₹1.</p></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Biggest expenses</h3></div>'
    + '<div class="txs">' + S.biggest(5).map(function (e) { return txRow(e, { showDate: true }); }).join('')
    + '</div></section>';

  return h + '</div>';
}
function fact(label, val, sub) {
  return '<div><small>' + esc(label) + '</small><b class="num">' + val
    + (sub ? '<em> ' + esc(sub) + '</em>' : '') + '</b></div>';
}
function catPerDay(k, m) {
  var g = m.cats.filter(function (x) { return x.k === k; })[0];
  return (g ? g.inr : 0) / m.tripDays;
}

/* ---------- 5. Settings ---------- */
function vSettings() {
  var m = S.metrics();
  var h = '<div class="stack">';

  h += '<section class="card card-p"><div class="sec-h"><h3>Currency</h3></div>'
    + fld('Dong per ₹1 (default rate)',
        '<input class="in num" id="setRate" type="number" step="0.01" min="0.01" value="' + S.settings.rate + '">')
    + '<p class="note">That is ₹' + (1 / S.settings.rate).toFixed(6) + ' per ₫1. '
    + 'Each expense stores the rate it was entered with, so changing this never rewrites past records — '
    + 'it only applies to new ones.</p>'
    + '<p class="note" style="margin-top:10px">Totals are always reported in rupees. '
    + 'Each expense also shows the dong amount it was actually paid in.</p>'
    + '</section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Trip</h3></div><dl>'
    + kv('Name', T.name) + kv('Country', T.country)
    + kv('Dates', S.dMed(T.start) + ' – ' + S.dMed(T.end))
    + kv('Length', m.tripDays + ' days')
    + kv('Base currency', T.baseCurrency) + kv('Local currency', T.localCurrency)
    + kv('Transactions', String(m.count))
    + '</dl></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Export</h3></div>'
    + '<div class="stack" style="gap:9px">'
    + '<button class="btn out wide" data-export="all">' + ico('download') + 'All transactions (CSV)</button>'
    + '<button class="btn out wide" data-export="cat">' + ico('download') + 'Category summary (CSV)</button>'
    + '<button class="btn out wide" data-export="date">' + ico('download') + 'Date summary (CSV)</button>'
    + '</div><p class="note" style="margin-top:12px">Each row carries the original amount and currency, '
    + 'the rate used, and the converted rupee value.</p></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Data</h3></div>'
    + '<p class="note" style="margin-bottom:13px">Edits are stored in this browser only. '
    + 'Reloading restores the original trip ledger.</p>'
    + '<button class="btn ghost wide" id="reseed">Reload trip data</button></section>';

  return h + '</div>';
}
function kv(k, v) { return '<div class="kv"><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>'; }

/* ---------- 5. Transaction detail ---------- */
function vExpense(id) {
  var e = S.get(id);
  if (!e) return '<div class="empty"><b>Transaction not found</b><p class="sm">It may have been deleted.</p></div>';
  var c = S.cat(e.cat), a = S.inr(e), m = S.metrics();
  var catSum = S.totalINR(S.all().filter(function (x) { return x.cat === e.cat; }));
  var sameDay = S.all().filter(function (x) { return x.date === e.date && x.id !== e.id; });
  var dayTot = S.totalINR(S.all().filter(function (x) { return x.date === e.date; }));
  var rate = e.rate || S.settings.rate;

  var h = backTo('#/tx', 'Transactions');

  h += '<div class="stack">';
  h += '<section class="card dhead">' + catChip(c)
    + '<h2>' + esc(e.description) + '</h2>'
    + (e.subtitle ? '<p class="mut sm" style="margin:5px 0 0">' + esc(e.subtitle) + '</p>' : '')
    + '<div class="amt num">' + S.fmtINR(a, 2) + '</div>'
    + '<div class="mut sm">' + esc(c.label) + ' · ' + S.dLong(e.date) + (e.time ? ' · ' + esc(e.time) : '') + '</div>'
    + (e.currency === 'VND' ? '<div class="orig num">Paid ' + S.fmtVND(e.amount) + '</div>' : '')
    + '</section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>In context</h3></div><div class="facts">'
    + fact('Share of trip', pct(a, m.total).toFixed(2), '%')
    + fact('Share of ' + c.label.toLowerCase().split(' ')[0], pct(a, catSum).toFixed(1), '%')
    + fact('Rank by size', '#' + S.rankOf(e.id), 'of ' + m.count)
    + fact('Vs average tx', (a / (m.avgTx || 1)).toFixed(1), '×')
    + '</div>'
    + '<div class="trk" style="margin-top:15px"><i style="width:' + Math.max(1, pct(a, catSum)).toFixed(1)
      + '%;background:' + c.color + '"></i></div>'
    + '<p class="note" style="margin-top:10px">' + S.fmtINR(a) + ' of the ' + S.fmtINR(catSum)
    + ' spent on ' + esc(c.label.toLowerCase()) + ', and ' + pct(a, dayTot).toFixed(0)
    + '% of the ' + S.fmtINR(dayTot) + ' spent on this day.</p></section>';

  if (e.currency === 'VND') {
    h += '<section class="card card-p"><div class="sec-h"><h3>Conversion</h3></div><dl>'
      + kv('Original amount', S.fmtVND(e.amount))
      + kv('Rate used', '₫' + rate + ' per ₹1')
      + kv('Exchange rate', '₹' + (1 / rate).toFixed(6) + ' per ₫1')
      + kv('Converted', S.fmtINR(a, 2))
      + '</dl>'
      + (Math.abs(rate - S.settings.rate) > 0.001
          ? '<p class="note" style="margin-top:12px">This expense uses its own rate; the trip default is ₫'
            + S.settings.rate + '.</p>' : '')
      + '</section>';
  }

  if (e.legs) {
    h += '<section class="card card-p"><div class="sec-h"><h3>Itinerary</h3></div>' + e.legs.map(function (l) {
      return '<div class="leg"><span><span class="code">' + esc(l.from) + '</span><br>'
        + '<small class="mut num">' + esc(l.dep || '') + '</small></span>'
        + '<span class="mid">' + esc(l.fl || '') + '<i></i>' + esc(l.d || '') + '</span>'
        + '<span style="text-align:right"><span class="code">' + esc(l.to) + '</span><br>'
        + '<small class="mut num">' + esc(l.arr || '') + '</small></span></div>';
    }).join('') + '</section>';
  }

  if (e.stay) {
    h += '<section class="card card-p"><div class="sec-h"><h3>Reservation</h3></div><dl>'
      + kv('Check-in', e.stay.in) + kv('Check-out', e.stay.out)
      + kv('Nights', String(e.stay.nights))
      + kv('Per night', S.fmtINR(a / e.stay.nights))
      + (e.stay.where ? kv('Area', e.stay.where) : '')
      + (e.stay.host ? kv('Host', e.stay.host) : '')
      + '</dl></section>';
  }

  if (e.lines) {
    h += '<section class="card card-p"><div class="sec-h"><h3>Charge breakdown</h3></div><dl>'
      + e.lines.map(function (l) { return kv(l[0], S.fmtINR(l[1], 2)); }).join('')
      + '<div class="kv" style="border-top:1px solid var(--line)"><dt><b>Total</b></dt>'
      + '<dd class="num">' + S.fmtINR(a, 2) + '</dd></div></dl></section>';
  }

  h += '<section class="card card-p"><div class="sec-h"><h3>Record</h3></div><dl>'
    + kv('Date', S.dLong(e.date))
    + '<div class="kv"><dt>Category</dt><dd><a href="#/c/' + esc(e.cat) + '">' + esc(c.label) + '</a></dd></div>'
    + kv('Paid in', e.currency === 'VND' ? 'Vietnamese dong' : 'Indian rupees')
    + (e.location ? kv('Location', e.location) : '')
    + (e.ref ? kv('Reference', e.ref) : '')
    + (e.src ? kv('Source bill', e.src) : '')
    + '</dl>'
    + (e.notes ? '<p class="note" style="margin-top:13px">' + esc(e.notes) + '</p>' : '')
    + '</section>';

  if (sameDay.length) {
    h += '<section class="card card-p"><div class="sec-h"><h3>Also on ' + S.dShort(e.date) + '</h3>'
      + '<button class="link" data-go="#/d/' + e.date + '">The day</button></div>'
      + '<div class="txs">' + sameDay.map(function (x) { return txRow(x); }).join('') + '</div></section>';
  }

  h += '<button class="btn out wide" data-go="#/edit/' + esc(e.id) + '">' + ico('edit') + 'Edit</button>';

  return h + '</div>';
}

/* ---------- 6. Category detail ---------- */
function vCategory(k) {
  if (!T.cats[k]) return '<div class="empty"><b>Unknown category</b></div>';
  var c = S.cat(k), list = S.all().filter(function (e) { return e.cat === k; });
  var tot = S.totalINR(list), all = S.totalINR();
  if (!list.length) {
    return backTo('#/analytics', 'Analytics')
      + '<div class="empty"><b>Nothing in ' + esc(c.label) + ' yet</b></div>';
  }
  var big = S.biggest(1, list)[0];
  var days = S.byDate(list);

  var h = backTo('#/analytics', 'Analytics') + '<div class="stack">';
  h += '<section class="card dhead">' + catChip(c)
    + '<h2>' + esc(c.label) + '</h2>'
    + '<div class="amt num">' + money(tot) + '</div>'
    + '<div class="mut sm">' + pct(tot, all).toFixed(1) + '% of the trip · '
    + list.length + (list.length === 1 ? ' transaction' : ' transactions') + '</div></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Summary</h3></div><div class="facts">'
    + fact('Total', money(tot))
    + fact('Average', money(tot / list.length))
    + fact('Largest', money(S.inr(big)))
    + fact('Per trip day', money(tot / S.TRIP_DAYS))
    + '</div></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>By date</h3></div>'
    + trendChart(days, true) + '</section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Transactions</h3></div><div class="txs">'
    + S.sorted(list).map(function (e) { return txRow(e, { showDate: true }); }).join('')
    + '</div></section>';

  return h + '</div>';
}

/* ---------- 7. Day detail ---------- */
function vDay(date) {
  var isFirst = date === T.start;
  var list = S.all().filter(function (e) {
    return e.date === date || (isFirst && e.date < T.start);
  });
  var pre = isFirst ? list.filter(function (e) { return e.date < T.start; }) : [];
  if (!list.length) return backTo('#/overview', 'Overview') + '<div class="empty"><b>Nothing spent on this day</b></div>';
  var tot = S.totalINR(list), m = S.metrics();
  var cats = S.byCategory(list);
  var dayNo = S.daysBetween(T.start, date) + 1;

  var h = backTo('#/overview', 'Overview') + '<div class="stack">';
  h += '<section class="card dhead">'
    + '<span class="chip-i" style="background:#EFF6FF;color:var(--accent)">' + ico('cal') + '</span>'
    + '<h2>' + esc(S.dLong(date)) + '</h2>'
    + '<div class="amt num">' + money(tot) + '</div>'
    + '<div class="mut sm">' + list.length + (list.length === 1 ? ' transaction' : ' transactions')
    + (dayNo >= 1 && dayNo <= m.tripDays ? ' · day ' + dayNo + ' of ' + m.tripDays : '') + '</div></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Summary</h3></div><div class="facts">'
    + fact('Spent', money(tot))
    + fact('Vs daily average', (tot / (m.perDay || 1)).toFixed(1), '×')
    + fact('Transactions', String(list.length))
    + fact('Largest', money(S.inr(S.biggest(1, list)[0])))
    + '</div></section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Where it went</h3></div>'
    + catBars(cats, tot) + '</section>';

  h += '<section class="card card-p"><div class="sec-h"><h3>Transactions</h3></div><div class="txs">'
    + list.map(function (e) { return txRow(e, { showDate: pre.length > 0 }); }).join('') + '</div>'
    + (pre.length ? '<p class="note" style="margin-top:13px">Includes ' + S.fmtINR(S.totalINR(pre))
        + ' of bookings paid before the trip \u2014 ' + pre.length
        + (pre.length === 1 ? ' bill' : ' bills') + ' dated ' + preRange(pre) + '.</p>' : '')
    + '</section>';

  return h + '</div>';
}

function preRange(pre) {
  var ds = pre.map(function (e) { return e.date; }).sort();
  var a = S.dMed(ds[0]), b = S.dMed(ds[ds.length - 1]);
  return a === b ? a : a + ' to ' + b;
}

/* ---------- 8. Edit form ---------- */
function vForm(id) {
  var e = S.get(id);
  if (!e) return '<div class="empty"><b>Transaction not found</b></div>';
  var cur = e.currency, rate = e.rate || S.settings.rate;

  var h = backTo('#/e/' + e.id, 'Transaction');
  h += '<form class="card card-p" id="exForm" novalidate>'
    + '<div class="sec-h"><h3>Edit expense</h3></div>';

  h += fld('Description', '<input class="in" name="description" required maxlength="120" placeholder="Dinner in Hanoi" value="'
        + esc(e.description) + '">');
  h += '<div class="fgrid">'
    + fld('Amount', '<input class="in num" name="amount" type="number" step="0.01" min="0" required placeholder="0.00" value="'
        + e.amount + '">')
    + fld('Currency', '<select class="in" name="currency" id="curSel">'
        + opt('INR', '₹ Rupees', cur) + opt('VND', '₫ Dong', cur) + '</select>')
    + '</div>';
  h += '<div id="rateWrap"' + (cur === 'VND' ? '' : ' hidden') + '>'
    + fld('Exchange rate (₫ per ₹1)',
        '<input class="in num" name="rate" type="number" step="0.01" min="0.01" value="' + rate + '">')
    + '<p class="note" id="conv" style="margin:-4px 0 13px"></p></div>';
  h += '<div class="fgrid">'
    + fld('Category', '<select class="in" name="cat">'
        + Object.keys(T.cats).map(function (k) {
            return opt(k, T.cats[k].label, e.cat);
          }).join('') + '</select>', 'full')
    + fld('Date', '<input class="in" name="date" type="date" required value="' + esc(e.date) + '">')
    + fld('Time (optional)', '<input class="in" name="time" type="time" value="' + esc(e.time) + '">')
    + '</div>';
  h += fld('Location (optional)', '<input class="in" name="location" maxlength="120" placeholder="Hanoi" value="'
        + esc(e.location) + '">');
  h += fld('Notes (optional)', '<textarea class="in" name="notes" rows="2" maxlength="500" placeholder="">'
        + esc(e.notes) + '</textarea>');

  h += '<div class="row" style="gap:10px;margin-top:4px">'
    + '<button type="button" class="btn ghost grow" data-go="#/e/' + esc(e.id) + '">Cancel</button>'
    + '<button type="submit" class="btn grow">Save changes</button>'
    + '</div>';

  return h + '</form>';
}

/* ---------- router ---------- */
var NAV = { overview: 1, itinerary: 1, tx: 1, analytics: 1, settings: 1 };
function render() {
  var raw = (location.hash || '#/overview').replace(/^#\/?/, '');
  var qs = raw.indexOf('?') > -1 ? raw.slice(raw.indexOf('?') + 1) : '';
  raw = raw.split('?')[0];
  var p = raw.split('/'), page = p[0] || 'overview', html;

  if (page === 'e') html = vExpense(decodeURIComponent(p[1] || ''));
  else if (page === 'c') html = vCategory(decodeURIComponent(p[1] || ''));
  else if (page === 'd') html = vDay(decodeURIComponent(p[1] || ''));
  else if (page === 'edit') html = vForm(decodeURIComponent(p[1] || ''));
  else if (page === 'tx') {
    if (qs) {
      qs.split('&').forEach(function (kv) {
        var a = kv.split('=');
        if (a[0] === 'cat' && T.cats[a[1]]) F.cat = a[1];
      });
      history.replaceState(null, '', '#/tx');
    }
    html = vTx();
  }
  else if (page === 'itinerary') html = vItinerary();
  else if (page === 'analytics') html = vAnalytics();
  else if (page === 'settings') html = vSettings();
  else { page = 'overview'; html = vOverview(); }

  view.innerHTML = html;
  document.getElementById('brandName').textContent = T.name;
  document.getElementById('brandSub').textContent =
    S.dMed(T.start).replace(' ' + S.D(T.start).getFullYear(), '') + ' – ' + S.dMed(T.end);

  var navKey = NAV[page] ? page : (page === 'e' || page === 'edit' ? 'tx'
                : page === 'c' ? 'analytics' : 'overview');
  [].forEach.call(document.querySelectorAll('[data-nav]'), function (b) {
    b.classList.toggle('on', b.dataset.nav === navKey);
  });
  document.getElementById('goSettings').classList.toggle('on', page === 'settings');

  wire(page);
  window.scrollTo(0, 0);
}

/* ---------- per-view wiring ---------- */
function wire(page) {
  if (page === 'tx') {
    var q = document.getElementById('q');
    if (q) {
      q.addEventListener('input', debounce(function () {
        F.q = q.value;
        var at = q.selectionStart;
        render();
        var n = document.getElementById('q');
        if (n) { n.focus(); try { n.setSelectionRange(at, at); } catch (e) {} }
      }, 220));
    }
    var sort = document.getElementById('sort');
    if (sort) sort.addEventListener('change', function () { F.sort = sort.value; render(); });
  }

  if (page === 'settings') {
    bindNum('setRate', function (v) { if (S.setSetting('rate', v)) { toast('Rate saved'); render(); } });
    [].forEach.call(document.querySelectorAll('[data-export]'), function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.export;
        if (k === 'all') S.download('vietnam-trip-transactions.csv', S.toCSV());
        if (k === 'cat') S.download('vietnam-trip-by-category.csv', S.categoryCSV());
        if (k === 'date') S.download('vietnam-trip-by-date.csv', S.dateCSV());
        toast('CSV downloaded');
      });
    });
    var rs = document.getElementById('reseed');
    if (rs) rs.addEventListener('click', function () {
      if (confirm('Replace everything with the original trip data? Anything you have added here will be lost.')) {
        S.reseed(); toast('Trip data reloaded'); render();
      }
    });
  }

  if (page === 'edit') {
    var form = document.getElementById('exForm');
    var curSel = document.getElementById('curSel');
    var wrap = document.getElementById('rateWrap');
    var conv = document.getElementById('conv');

    function refresh() {
      var fd = new FormData(form);
      var isV = fd.get('currency') === 'VND';
      wrap.hidden = !isV;
      if (isV && conv) {
        var amt = parseFloat(fd.get('amount')) || 0, r = parseFloat(fd.get('rate')) || S.settings.rate;
        conv.innerHTML = S.fmtVND(amt) + ' is <b>' + S.fmtINR(amt / r, 2) + '</b> at ₫' + r + ' to ₹1.';
      }
    }
    curSel.addEventListener('change', refresh);
    form.addEventListener('input', refresh);
    refresh();

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var fd = new FormData(form);
      var d = {
        description: fd.get('description'), amount: fd.get('amount'),
        currency: fd.get('currency'), rate: fd.get('rate'), cat: fd.get('cat'),
        date: fd.get('date'), time: fd.get('time'),
        location: fd.get('location'), notes: fd.get('notes')
      };
      if (!String(d.description || '').trim()) { toast('Add a description'); return; }
      if (!(parseFloat(d.amount) > 0)) { toast('Enter an amount'); return; }
      if (!d.date) { toast('Pick a date'); return; }
      var id = decodeURIComponent((location.hash.split('?')[0]).split('/')[2] || '');
      S.update(id, d); toast('Saved'); go('#/e/' + id);
    });
  }
}
function bindNum(id, fn, allowBlank) {
  var el = document.getElementById(id); if (!el) return;
  el.addEventListener('change', function () {
    var v = el.value.trim();
    if (v === '' && allowBlank) return fn('');
    if (!(parseFloat(v) > 0)) { toast('Enter a number above zero'); return; }
    fn(v);
  });
}
function debounce(fn, ms) {
  var t; return function () { clearTimeout(t); t = setTimeout(fn, ms); };
}

/* ---------- global events ---------- */
document.addEventListener('click', function (ev) {
  var g = ev.target.closest('[data-go]');
  if (g) { ev.preventDefault(); go(g.dataset.go); return; }

  var nav = ev.target.closest('[data-nav]');
  if (nav) { go('#/' + nav.dataset.nav); return; }

  var ch = ev.target.closest('[data-cat]');
  if (ch) { F.cat = ch.dataset.cat; render(); return; }

  if (ev.target.closest('#goSettings')) { go('#/settings'); return; }
});

window.addEventListener('hashchange', render);
render();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
})();
