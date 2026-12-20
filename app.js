/* Vietnam Trip — minimal expense tracker. No build step, no framework. */
(function () {
'use strict';

var T = window.TRIP, KEY = 'vietnam-trip:v1', OLDKEY = 'trip-ledger:v1';

/* ---------- storage ---------- */
function load() {
  try {
    var v = localStorage.getItem(KEY);
    if (v == null) v = localStorage.getItem(OLDKEY);   // carried over from the old name
    return JSON.parse(v) || [];
  } catch (e) { return []; }
}
function save(x) { try { localStorage.setItem(KEY, JSON.stringify(x)); } catch (e) {} }
var extra = load();
function all() { return T.expenses.concat(extra); }

/* ---------- helpers ---------- */
function amt(e) { return e.amt != null ? +e.amt : (+e.vnd) / T.rate; }
function fmt(n) { return T.cur + Math.round(n).toLocaleString('en-IN'); }
function fmt2(n) { return T.cur + (+n).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function pct(a, b) { return b ? (a / b * 100) : 0; }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
function cat(k) { return T.cats[k] || T.cats.misc; }
function total(list) { return (list || all()).reduce(function (s, e) { return s + amt(e); }, 0); }
function byId(id) { var l = all(); for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i]; return null; }

function catTotals() {
  var m = {};
  all().forEach(function (e) { m[e.cat] = (m[e.cat] || 0) + amt(e); });
  return Object.keys(m).map(function (k) { return { k: k, v: m[k] }; })
    .sort(function (a, b) { return b.v - a.v; });
}

/* ---------- dates ---------- */
var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var DAY = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function D(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function dLabel(s) { var d = D(s); return DAY[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; }
function dShort(s) { var d = D(s); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
function days(a, b) { return Math.round((D(b) - D(a)) / 864e5); }
var TRIP_DAYS = days(T.start, T.end) + 1;

/* ---------- svg ---------- */
function donut(segs, size) {
  var s = size || 180, r = s / 2 - 9, c = 2 * Math.PI * r;
  var tot = segs.reduce(function (a, b) { return a + b.v; }, 0) || 1, off = 0;
  var h = '<svg viewBox="0 0 ' + s + ' ' + s + '">';
  h += '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke="var(--soft)" stroke-width="13" fill="none"/>';
  segs.forEach(function (g) {
    var len = g.v / tot * c;
    h += '<circle cx="' + s / 2 + '" cy="' + s / 2 + '" r="' + r + '" stroke="' + g.c + '" stroke-width="13" fill="none"'
      + ' stroke-dasharray="' + len.toFixed(2) + ' ' + (c - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"/>';
    off += len;
  });
  return h + '</svg>';
}
function ring(p, color) {
  var r = 26, c = 2 * Math.PI * r, len = Math.min(p, 100) / 100 * c;
  return '<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="' + r + '" stroke="var(--soft)" stroke-width="5" fill="none"/>'
    + '<circle cx="30" cy="30" r="' + r + '" stroke="' + color + '" stroke-width="5" fill="none" stroke-linecap="round"'
    + ' stroke-dasharray="' + len.toFixed(1) + ' ' + c.toFixed(1) + '"/></svg>';
}
function icon(n, cls) { return '<svg viewBox="0 0 24 24" class="ico' + (cls ? ' ' + cls : '') + '"><use href="#i-' + n + '"/></svg>'; }
function bub(c, size) {
  return '<span class="bub' + (size ? ' ' + size : '') + '" style="background:' + c.color + '1f;color:' + c.color + '">'
    + icon(c.icon) + '</span>';
}

/* ---------- rows ---------- */
function txRow(e, showDate) {
  var c = cat(e.cat);
  var sub = e.s || c.label;
  if (showDate) sub = dShort(e.date) + ' · ' + c.label;
  return '<button class="tx" data-go="#/e/' + esc(e.id) + '">' + bub(c)
    + '<span class="t"><b>' + esc(e.t) + '</b><small>' + esc(sub) + '</small></span>'
    + '<span class="a num">' + fmt(amt(e)) + (e.vnd ? '<small>₫' + (+e.vnd).toLocaleString('en-US') + '</small>' : '')
    + '</span></button>';
}
function groupByDate(list) {
  var m = {};
  list.forEach(function (e) { (m[e.date] = m[e.date] || []).push(e); });
  return Object.keys(m).sort().reverse().map(function (d) { return { d: d, items: m[d] }; });
}

/* ---------- views ---------- */
var FILTER = 'all';

function vLedger() {
  // newest day first; within a day, keep the order they were entered in
  var list = all().slice().sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
  if (FILTER !== 'all') list = list.filter(function (e) { return e.cat === FILTER; });
  var tot = total(), cts = catTotals();

  var strip = '<div class="strip">' + cts.map(function (g) {
    var c = cat(g.k);
    return '<button class="sb" data-go="#/c/' + g.k + '"><span class="r">' + ring(pct(g.v, tot), c.color)
      + '<span style="color:' + c.color + '">' + icon(c.icon) + '</span></span>'
      + '<b>' + esc(c.label) + '</b><small class="num">' + fmt(g.v) + '</small></button>';
  }).join('') + '</div>';

  var chips = '<div class="chips"><button class="chip' + (FILTER === 'all' ? ' on' : '') + '" data-f="all">All</button>'
    + cts.map(function (g) {
      return '<button class="chip' + (FILTER === g.k ? ' on' : '') + '" data-f="' + g.k + '">' + esc(cat(g.k).label) + '</button>';
    }).join('') + '</div>';

  var rows = list.length ? groupByDate(list).map(function (grp) {
    return '<div class="dh"><span>' + dLabel(grp.d) + '</span><span class="num">' + fmt(total(grp.items)) + '</span></div>'
      + grp.items.map(function (e) { return txRow(e); }).join('');
  }).join('') : '<div class="empty"><b>Nothing here yet</b><p class="small">Add an expense with the + button.</p></div>';

  return '<div class="card"><h4>Where it went <span class="muted small num">' + cts.length + ' categories</span></h4>'
    + strip + '</div>'
    + '<div class="card"><h4>Expenses <span class="muted small num">' + list.length + ' of ' + all().length + '</span></h4>'
    + chips + rows + '</div>';
}

function vExpense(id) {
  var e = byId(id);
  if (!e) return '<div class="empty"><b>Not found</b></div>';
  var c = cat(e.cat), a = amt(e), tot = total();
  var catSum = total(all().filter(function (x) { return x.cat === e.cat; }));
  var ranked = all().slice().sort(function (x, y) { return amt(y) - amt(x); });
  var rank = 0;
  for (var i = 0; i < ranked.length; i++) if (ranked[i].id === e.id) { rank = i + 1; break; }
  var toTrip = days(e.date, T.start);

  var h = '<button class="back" data-go="#/">' + icon('left') + 'Ledger</button>';

  h += '<div class="card dtop">' + bub(c, 'l')
    + '<h2>' + esc(e.t) + '</h2>'
    + (e.s ? '<p>' + esc(e.s) + '</p>' : '')
    + '<div class="amt num">' + fmt2(a) + '</div>'
    + '<div class="muted small">' + esc(c.label) + ' · ' + dLabel(e.date) + '</div>'
    + (e.vnd ? '<div class="muted small" style="margin-top:6px">VND ' + (+e.vnd).toLocaleString('en-US')
        + ' @ ' + T.rate + '/₹</div>' : '')
    + '</div>';

  h += '<div class="card"><h4>Metrics</h4><div class="stats">'
    + '<div><small>Share of trip</small><b class="num">' + pct(a, tot).toFixed(1) + '<em>%</em></b></div>'
    + '<div><small>Share of ' + esc(c.label.toLowerCase()) + '</small><b class="num">' + pct(a, catSum).toFixed(1) + '<em>%</em></b></div>'
    + '<div><small>Rank by size</small><b class="num">#' + rank + '<em> of ' + all().length + '</em></b></div>'
    + '<div><small>vs average bill</small><b class="num">' + (a / (tot / all().length)).toFixed(1) + '<em>×</em></b></div>'
    + (e.stay ? '<div><small>Nights</small><b class="num">' + e.stay.nights + '</b></div>'
        + '<div><small>Per night</small><b class="num">' + fmt(a / e.stay.nights) + '</b></div>' : '')
    + (e.legs ? '<div><small>Flight legs</small><b class="num">' + e.legs.length + '</b></div>' : '')
    + '<div><small>' + (toTrip > 0 ? 'Booked before trip' : 'Trip day') + '</small><b class="num">'
      + (toTrip > 0 ? toTrip + '<em> days</em>' : (days(T.start, e.date) + 1) + '<em> of ' + TRIP_DAYS + '</em>') + '</b></div>'
    + '</div>'
    + '<div class="trk" style="margin-top:16px"><i style="width:' + pct(a, catSum).toFixed(1) + '%;background:' + c.color + '"></i></div>'
    + '<p class="small muted" style="margin:8px 0 0">' + fmt(a) + ' of the ' + fmt(catSum) + ' spent on ' + esc(c.label.toLowerCase()) + '.</p>'
    + '</div>';

  if (e.legs) {
    h += '<div class="card"><h4>Itinerary</h4>' + e.legs.map(function (l) {
      return '<div class="leg"><span><span class="code">' + esc(l.from) + '</span><br><small class="muted num">' + esc(l.dep || '') + '</small></span>'
        + '<span class="mid">' + esc(l.fl || '') + '<i></i>' + esc(l.d || '') + '</span>'
        + '<span style="text-align:right"><span class="code">' + esc(l.to) + '</span><br><small class="muted num">' + esc(l.arr || '') + '</small></span></div>';
    }).join('') + '</div>';
  }

  if (e.stay) {
    h += '<div class="card"><h4>Reservation</h4>'
      + '<div class="kv"><span>Check-in</span><b>' + esc(e.stay.in) + '</b></div>'
      + '<div class="kv"><span>Check-out</span><b>' + esc(e.stay.out) + '</b></div>'
      + '<div class="kv"><span>Nights</span><b class="num">' + e.stay.nights + '</b></div>'
      + (e.stay.where ? '<div class="kv"><span>Address</span><b>' + esc(e.stay.where) + '</b></div>' : '')
      + (e.stay.host ? '<div class="kv"><span>Host</span><b>' + esc(e.stay.host) + '</b></div>' : '')
      + (e.stay.phone ? '<div class="kv"><span>Contact</span><b>' + esc(e.stay.phone) + '</b></div>' : '')
      + '</div>';
  }

  if (e.lines) {
    h += '<div class="card"><h4>Charge breakdown</h4>'
      + e.lines.map(function (l) {
        return '<div class="kv"><span>' + esc(l[0]) + '</span><b class="num">' + fmt2(l[1]) + '</b></div>';
      }).join('')
      + '<div class="kv" style="border-top:1px solid var(--line);margin-top:4px"><span><b>Total</b></span><b class="num">' + fmt2(a) + '</b></div>'
      + '</div>';
  }

  h += '<div class="card"><h4>Record</h4>'
    + (e.ref ? '<div class="kv"><span>Reference</span><b>' + esc(e.ref) + '</b></div>' : '')
    + '<div class="kv"><span>Date</span><b>' + dShort(e.date) + '</b></div>'
    + '<div class="kv"><span>Category</span><b><a href="#/c/' + esc(e.cat) + '">' + esc(c.label) + '</a></b></div>'
    + (e.src ? '<div class="kv"><span>Source bill</span><b class="small">' + esc(e.src) + '</b></div>' : '')
    + (e.note ? '<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)" class="small muted">' + esc(e.note) + '</div>' : '')
    + (extra.some(function (x) { return x.id === e.id; })
        ? '<div style="margin-top:14px"><button class="btn bad" data-del="' + esc(e.id) + '">Delete this expense</button></div>' : '')
    + '</div>';

  return h;
}

function vCategory(k) {
  var c = cat(k), list = all().filter(function (e) { return e.cat === k; })
    .sort(function (a, b) { return amt(b) - amt(a); });
  if (!list.length) return '<div class="empty"><b>Nothing in ' + esc(c.label) + '</b></div>';
  var sum = total(list), tot = total(), max = amt(list[0]);
  var nights = list.reduce(function (s, e) { return s + (e.stay ? e.stay.nights : 0); }, 0);

  var h = '<button class="back" data-go="#/">' + icon('left') + 'Ledger</button>';
  h += '<div class="card dtop">' + bub(c, 'l') + '<h2>' + esc(c.label) + '</h2>'
    + '<div class="amt num">' + fmt(sum) + '</div>'
    + '<div class="muted small">' + pct(sum, tot).toFixed(1) + '% of the trip · ' + list.length
    + ' item' + (list.length > 1 ? 's' : '') + '</div></div>';

  h += '<div class="card"><h4>Metrics</h4><div class="stats">'
    + '<div><small>Total</small><b class="num">' + fmt(sum) + '</b></div>'
    + '<div><small>Average</small><b class="num">' + fmt(sum / list.length) + '</b></div>'
    + '<div><small>Largest</small><b class="num">' + fmt(max) + '</b></div>'
    + '<div><small>Smallest</small><b class="num">' + fmt(amt(list[list.length - 1])) + '</b></div>'
    + (nights ? '<div><small>Nights</small><b class="num">' + nights + '</b></div>'
        + '<div><small>Per night</small><b class="num">' + fmt(sum / nights) + '</b></div>' : '')
    + '</div></div>';

  h += '<div class="card"><h4>Items</h4><div class="bars">' + list.map(function (e) {
    return '<button class="b" data-go="#/e/' + esc(e.id) + '"><div class="bh"><span>' + esc(e.t) + '</span>'
      + '<b class="num">' + fmt(amt(e)) + '</b></div>'
      + '<div class="trk"><i style="width:' + pct(amt(e), max).toFixed(1) + '%;background:' + c.color + '"></i></div></button>';
  }).join('') + '</div></div>';
  return h;
}

function vInsights() {
  var list = all(), tot = total(), cts = catTotals();
  var pre = list.filter(function (e) { return e.date < T.start; });
  var preSum = total(pre);
  var segs = cts.map(function (g) { return { v: g.v, c: cat(g.k).color }; });

  var dayMap = {};
  list.forEach(function (e) { dayMap[e.date] = (dayMap[e.date] || 0) + amt(e); });
  var dayKeys = Object.keys(dayMap).sort();
  var maxDay = Math.max.apply(null, dayKeys.map(function (k) { return dayMap[k]; }));
  var top = list.slice().sort(function (a, b) { return amt(b) - amt(a); }).slice(0, 5);

  var h = '<div class="card"><h4>Breakdown</h4><div class="dwrap">' + donut(segs)
    + '<div class="dmid"><b class="num">' + fmt(tot) + '</b><small>' + list.length + ' bills</small></div></div>'
    + '<div class="bars">' + cts.map(function (g) {
      var c = cat(g.k);
      return '<button class="b" data-go="#/c/' + g.k + '"><div class="bh"><span>' + esc(c.label) + '</span>'
        + '<b class="num">' + fmt(g.v) + ' <span class="muted">' + pct(g.v, tot).toFixed(0) + '%</span></b></div>'
        + '<div class="trk"><i style="width:' + pct(g.v, cts[0].v).toFixed(1) + '%;background:' + c.color + '"></i></div></button>';
    }).join('') + '</div></div>';

  h += '<div class="card"><h4>Key numbers</h4><div class="stats three">'
    + '<div><small>Total</small><b class="num">' + fmt(tot) + '</b></div>'
    + '<div><small>Per day</small><b class="num">' + fmt(tot / TRIP_DAYS) + '</b></div>'
    + '<div><small>Bills</small><b class="num">' + list.length + '</b></div>'
    + '<div><small>Average bill</small><b class="num">' + fmt(tot / list.length) + '</b></div>'
    + '<div><small>Biggest</small><b class="num">' + fmt(amt(top[0])) + '</b></div>'
    + '<div><small>Booked ahead</small><b class="num">' + pct(preSum, tot).toFixed(0) + '<em>%</em></b></div>'
    + '</div><p class="small muted" style="margin:14px 0 0">'
    + fmt(preSum) + ' was committed before departure across ' + pre.length + ' bill' + (pre.length === 1 ? '' : 's') + '.</p></div>';

  h += '<div class="card"><h4>Spend by date</h4><div class="trend">' + dayKeys.map(function (k) {
    return '<i title="' + dShort(k) + ': ' + fmt(dayMap[k]) + '" style="height:'
      + Math.max(3, dayMap[k] / maxDay * 100).toFixed(1) + '%"></i>';
  }).join('') + '</div><div class="tl">' + dayKeys.map(function (k) {
    return '<span>' + D(k).getDate() + '</span>';
  }).join('') + '</div><p class="small muted" style="margin:12px 0 0">'
    + dShort(dayKeys[0]) + ' to ' + dShort(dayKeys[dayKeys.length - 1]) + ', days with spend only. Peak '
    + dShort(dayKeys.reduce(function (a, b) { return dayMap[b] > dayMap[a] ? b : a; }))
    + ' at ' + fmt(maxDay) + '.</p></div>';

  h += '<div class="card"><h4>Biggest bills</h4>' + top.map(function (e) { return txRow(e, true); }).join('') + '</div>';
  return h;
}

function vTrip() {
  var tot = total(), cts = catTotals();
  var nights = all().reduce(function (s, e) { return s + (e.stay ? e.stay.nights : 0); }, 0);
  return '<div class="card"><h4>Trip</h4>'
    + '<div class="kv"><span>Destination</span><b>' + esc(T.name) + '</b></div>'
    + '<div class="kv"><span>Dates</span><b>' + dShort(T.start) + ' – ' + dShort(T.end) + '</b></div>'
    + '<div class="kv"><span>Length</span><b class="num">' + TRIP_DAYS + ' days</b></div>'
    + '<div class="kv"><span>Nights booked</span><b class="num">' + nights + '</b></div>'
    + '<div class="kv"><span>Bills logged</span><b class="num">' + all().length + '</b></div>'
    + '<div class="kv"><span>Total spend</span><b class="num">' + fmt2(tot) + '</b></div>'
    + '<div class="kv"><span>VND rate used</span><b class="num">' + T.rate + ' / ₹</b></div>'
    + '</div>'
    + '<div class="card"><h4>Categories</h4>' + cts.map(function (g) {
      var c = cat(g.k);
      return '<button class="tx" data-go="#/c/' + g.k + '">' + bub(c)
        + '<span class="t"><b>' + esc(c.label) + '</b><small>'
        + (function (n) { return n + ' bill' + (n === 1 ? '' : 's'); })(all().filter(function (e) { return e.cat === g.k; }).length) + '</small></span>'
        + '<span class="a num">' + fmt(g.v) + '<small>' + pct(g.v, tot).toFixed(0) + '%</small></span></button>';
    }).join('') + '</div>'
    + (extra.length ? '<div class="card"><h4>Your additions</h4><p class="small muted" style="margin:0 0 14px">'
        + extra.length + ' expense' + (extra.length === 1 ? '' : 's') + ' stored in this browser only.</p>'
        + '<button class="btn bad" data-clear="1">Clear my additions</button></div>' : '');
}

/* ---------- hero ---------- */
function hero() {
  var tot = total(), cts = catTotals();
  var topCat = cts.length ? cat(cts[0].k) : null;
  return '<div class="bar"><div class="brand"><b>' + esc(T.name) + '</b><small>' + esc(T.sub) + '</small></div>'
    + '<span class="pill">' + icon('clip') + '<span class="num">' + all().length + ' bills</span></span></div>'
    + '<div class="bal"><small>Total spend</small><strong class="num">' + fmt(tot) + '</strong>'
    + '<div class="io"><span class="tag">Per day <b class="num">' + fmt(tot / TRIP_DAYS) + '</b></span>'
    + '<span class="tag">Avg bill <b class="num">' + fmt(tot / Math.max(1, all().length)) + '</b></span>'
    + (topCat ? '<span class="tag">Mostly <b>' + esc(topCat.label.toLowerCase()) + '</b></span>' : '')
    + '</div></div>';
}

/* ---------- router ---------- */
function route() {
  var parts = (location.hash || '#/').replace(/^#\/?/, '').split('/');
  var html, page = parts[0] || '';

  if (page === 'e') html = vExpense(decodeURIComponent(parts[1] || ''));
  else if (page === 'c') html = vCategory(decodeURIComponent(parts[1] || ''));
  else if (page === 'insights') html = vInsights();
  else if (page === 'trip') html = vTrip();
  else { page = ''; html = vLedger(); }

  document.getElementById('hero').innerHTML = hero();
  document.getElementById('view').innerHTML = html;
  var nav = '#/' + (['insights', 'trip'].indexOf(page) > -1 ? page : '');
  [].forEach.call(document.querySelectorAll('nav button[data-go]'), function (bn) {
    bn.classList.toggle('on', bn.dataset.go === nav);
  });
  window.scrollTo(0, 0);
}

/* ---------- add dialog ---------- */
function openAdd() {
  var dlg = document.getElementById('dlg'), f = document.getElementById('form');
  var today = new Date().toISOString().slice(0, 10);
  f.innerHTML = '<h3>Add expense</h3>'
    + '<div class="fg"><label class="fl">What for</label><input class="in" name="t" required placeholder="Dinner in Hanoi"></div>'
    + '<div class="fg"><label class="fl">Amount</label><div class="row">'
      + '<input class="in num" name="amt" type="number" step="0.01" min="0" required placeholder="0.00">'
      + '<select class="in" name="cur" style="width:96px"><option value="INR">₹ INR</option><option value="VND">₫ VND</option></select>'
      + '</div></div>'
    + '<div class="fg"><label class="fl">Category</label><select class="in" name="cat">'
      + Object.keys(T.cats).map(function (k) { return '<option value="' + k + '">' + T.cats[k].label + '</option>'; }).join('')
      + '</select></div>'
    + '<div class="fg"><label class="fl">Date</label><input class="in" name="date" type="date" value="' + today + '"></div>'
    + '<div class="fg"><label class="fl">Note (optional)</label><input class="in" name="note" placeholder=""></div>'
    + '<div class="row between" style="margin-top:18px"><button class="btn ghost" value="cancel" type="submit">Cancel</button>'
      + '<button class="btn" id="saveBtn" type="button">Save</button></div>';

  f.querySelector('#saveBtn').addEventListener('click', function () {
    var d = new FormData(f), v = parseFloat(d.get('amt'));
    if (!d.get('t') || !(v > 0)) return;
    var e = {
      id: 'u' + Date.now().toString(36),
      t: String(d.get('t')).slice(0, 80),
      date: d.get('date') || today,
      cat: d.get('cat'),
      note: String(d.get('note') || '').slice(0, 300)
    };
    if (d.get('cur') === 'VND') e.vnd = v; else e.amt = v;
    extra.push(e); save(extra);
    dlg.close();
    location.hash = '#/e/' + e.id;
    route();
  });
  dlg.showModal();
}

/* ---------- events ---------- */
document.addEventListener('click', function (ev) {
  var g = ev.target.closest('[data-go]');
  if (g) { ev.preventDefault(); location.hash = g.dataset.go; return; }
  var fl = ev.target.closest('[data-f]');
  if (fl) { FILTER = fl.dataset.f; route(); return; }
  var dl = ev.target.closest('[data-del]');
  if (dl) {
    extra = extra.filter(function (x) { return x.id !== dl.dataset.del; });
    save(extra); location.hash = '#/'; route(); return;
  }
  if (ev.target.closest('[data-clear]')) { extra = []; save(extra); route(); return; }
  if (ev.target.closest('#add')) openAdd();
});
window.addEventListener('hashchange', route);
route();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
}
})();
