/* Vietnam Trip — data layer.
   Owns the expense records, settings, currency conversion and derived metrics.
   Views read from here and never compute money themselves.

   Rate convention: `rate` is VND per 1 INR (e.g. 283). The spec's
   exchangeRate (INR per VND) is simply 1 / rate and is shown alongside it.
   Each expense keeps the rate it was created with, so changing the default
   never alters past records. */
window.Store = (function () {
'use strict';

var T = window.TRIP;
var K_EXP = 'vt:expenses:v1', K_SET = 'vt:settings:v1', K_SEED = 'vt:seeded:v1';

/* ---------- helpers ---------- */
function uid() { return 'e' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function now() { return new Date().toISOString(); }
function num(x) { var n = parseFloat(x); return isFinite(n) ? n : 0; }

function read(k, dflt) {
  try { var v = localStorage.getItem(k); return v == null ? dflt : JSON.parse(v); }
  catch (e) { return dflt; }
}
function write(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }

/* ---------- settings ---------- */
var settings = (function () {
  var s = read(K_SET, null) || {};
  return { rate: s.rate > 0 ? s.rate : T.rate };
})();
function saveSettings() { write(K_SET, settings); }

/* ---------- normalising the seed ---------- */
/* data.js rows are terse (t / amt / vnd / cat). Turn each into a full record. */
function fromSeed(e) {
  var isVnd = e.amt == null;
  return {
    id: e.id,
    description: e.t,
    subtitle: e.s || '',
    amount: isVnd ? num(e.vnd) : num(e.amt),
    currency: isVnd ? 'VND' : 'INR',
    rate: e.rate > 0 ? e.rate : T.rate,
    cat: e.cat,
    date: e.date,
    time: e.time || '',
    location: e.location || '',
    notes: e.note || '',
    ref: e.ref || '',
    src: e.src || '',
    legs: e.legs || null,
    stay: e.stay || null,
    lines: e.lines || null,
    seed: true,
    createdAt: e.date + 'T00:00:00.000Z',
    updatedAt: e.date + 'T00:00:00.000Z'
  };
}

/* ---------- records ---------- */
var items = [];
function loadAll() {
  var stored = read(K_EXP, null);
  if (stored && stored.length != null && read(K_SEED, false)) {
    items = stored;
  } else {
    items = T.expenses.map(fromSeed);
    write(K_EXP, items);
    write(K_SEED, true);
  }
}
function persist() { write(K_EXP, items); }
loadAll();

/* ---------- currency ---------- */
function inr(e) { return e.currency === 'VND' ? e.amount / (e.rate || settings.rate) : e.amount; }
function vnd(e) { return e.currency === 'VND' ? e.amount : e.amount * (e.rate || settings.rate); }

function fmtINR(n, dp) {
  return T.cur + num(n).toLocaleString('en-IN',
    { minimumFractionDigits: dp || 0, maximumFractionDigits: dp || 0 });
}
function fmtVND(n) { return T.localSym + Math.round(num(n)).toLocaleString('en-US'); }
function fmtOrig(e) { return e.currency === 'VND' ? fmtVND(e.amount) : fmtINR(e.amount, 2); }

/* ---------- dates ---------- */
var MON = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var DAY = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
function D(s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
function dLong(s) { var d = D(s); return DAY[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
function dMed(s) { var d = D(s); return d.getDate() + ' ' + MON[d.getMonth()] + ' ' + d.getFullYear(); }
function dShort(s) { var d = D(s); return DAY[d.getDay()] + ', ' + d.getDate() + ' ' + MON[d.getMonth()]; }
function daysBetween(a, b) { return Math.round((D(b) - D(a)) / 864e5); }
var TRIP_DAYS = daysBetween(T.start, T.end) + 1;

/* ---------- queries ---------- */
function all() { return items.slice(); }
function get(id) { for (var i = 0; i < items.length; i++) if (items[i].id === id) return items[i]; return null; }
function cat(k) { return T.cats[k] || T.cats.misc; }

function sorted(list) {   /* newest day first; stable within a day */
  return list.slice().sort(function (a, b) {
    return a.date < b.date ? 1 : a.date > b.date ? -1 : 0;
  });
}
function totalINR(list) {
  return (list || items).reduce(function (s, e) { return s + inr(e); }, 0);
}

function byCategory(list) {
  var m = {};
  (list || items).forEach(function (e) {
    var g = m[e.cat] || (m[e.cat] = { k: e.cat, inr: 0, n: 0 });
    g.inr += inr(e); g.n++;
  });
  return Object.keys(m).map(function (k) { return m[k]; })
    .sort(function (a, b) { return b.inr - a.inr; });
}
function byDate(list) {
  var m = {};
  (list || items).forEach(function (e) {
    var g = m[e.date] || (m[e.date] = { date: e.date, inr: 0, n: 0 });
    g.inr += inr(e); g.n++;
  });
  return Object.keys(m).sort().map(function (k) { return m[k]; });
}
function groupByDate(list) {       /* for the ledger: newest day first */
  var order = [], m = {};
  sorted(list).forEach(function (e) {
    if (!m[e.date]) { m[e.date] = []; order.push(e.date); }
    m[e.date].push(e);
  });
  return order.map(function (d) { return { date: d, items: m[d] }; });
}
function biggest(n, list) {
  return (list || items).slice().sort(function (a, b) { return inr(b) - inr(a); }).slice(0, n || 5);
}
function rankOf(id) {
  var r = items.slice().sort(function (a, b) { return inr(b) - inr(a); });
  for (var i = 0; i < r.length; i++) if (r[i].id === id) return i + 1;
  return 0;
}

/* ---------- headline metrics ---------- */
function metrics() {
  var tot = totalINR(), days = byDate(), cats = byCategory();
  var peak = days.reduce(function (a, b) { return !a || b.inr > a.inr ? b : a; }, null);
  var top = biggest(1)[0];
  var inrOnly = 0, vndOnly = 0;
  items.forEach(function (e) { if (e.currency === 'VND') vndOnly += inr(e); else inrOnly += inr(e); });
  return {
    total: tot,
    count: items.length,
    tripDays: TRIP_DAYS,
    perDay: tot / TRIP_DAYS,
    avgTx: items.length ? tot / items.length : 0,
    activeDays: days.length,
    peakDay: peak,
    largest: top,
    paidINR: inrOnly,
    paidVND: vndOnly,
    cats: cats,
    days: days
  };
}

/* ---------- mutations ---------- */
function update(id, d) {
  var e = get(id); if (!e) return null;
  if (d.description != null) e.description = String(d.description).slice(0, 120);
  if (d.amount != null) e.amount = num(d.amount);
  if (d.currency != null) e.currency = d.currency === 'VND' ? 'VND' : 'INR';
  if (d.rate != null && num(d.rate) > 0) e.rate = num(d.rate);
  if (d.cat != null && T.cats[d.cat]) e.cat = d.cat;
  if (d.date != null) e.date = d.date;
  if (d.time != null) e.time = d.time;
  if (d.location != null) e.location = String(d.location).slice(0, 120);
  if (d.notes != null) e.notes = String(d.notes).slice(0, 500);
  e.updatedAt = now();
  persist();
  return e;
}
function setSetting(k, v) {
  if (k === 'rate') { v = num(v); if (!(v > 0)) return false; settings.rate = v; }
  else return false;
  saveSettings();
  return true;
}
function reseed() {
  items = T.expenses.map(fromSeed);
  persist(); write(K_SEED, true);
}

/* ---------- CSV ---------- */
function q(v) {
  v = v == null ? '' : String(v);
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}
function toCSV() {
  var head = ['id','date','description','category','original_amount','original_currency',
              'rate_vnd_per_inr','exchange_rate_inr_per_vnd','amount_inr','location','notes'];
  var rows = sorted(items).map(function (e) {
    var r = e.rate || settings.rate;
    return [e.id, e.date, e.description, cat(e.cat).label, e.amount, e.currency,
            r, (1 / r).toFixed(8), inr(e).toFixed(2), e.location, e.notes].map(q).join(',');
  });
  return head.join(',') + '\n' + rows.join('\n') + '\n';
}
function categoryCSV() {
  var rows = byCategory().map(function (g) {
    return [cat(g.k).label, g.n, g.inr.toFixed(2),
            (g.inr / totalINR() * 100).toFixed(2)].map(q).join(',');
  });
  return 'category,transactions,amount_inr,percent_of_trip\n' + rows.join('\n') + '\n';
}
function dateCSV() {
  var rows = byDate().map(function (g) {
    return [g.date, g.n, g.inr.toFixed(2)].map(q).join(',');
  });
  return 'date,transactions,amount_inr\n' + rows.join('\n') + '\n';
}
function download(name, text) {
  var b = new Blob([text], { type: 'text/csv;charset=utf-8' });
  var u = URL.createObjectURL(b), a = document.createElement('a');
  a.href = u; a.download = name; document.body.appendChild(a); a.click();
  document.body.removeChild(a); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
}

return {
  trip: T, settings: settings, cats: T.cats, cat: cat, TRIP_DAYS: TRIP_DAYS, MON: MON,
  all: all, get: get, sorted: sorted, groupByDate: groupByDate,
  totalINR: totalINR, byCategory: byCategory, byDate: byDate, biggest: biggest,
  rankOf: rankOf, metrics: metrics,
  inr: inr, vnd: vnd,
  fmtINR: fmtINR, fmtVND: fmtVND, fmtOrig: fmtOrig,
  D: D, dLong: dLong, dMed: dMed, dShort: dShort, daysBetween: daysBetween,
  update: update, setSetting: setSetting, reseed: reseed,
  toCSV: toCSV, categoryCSV: categoryCSV, dateCSV: dateCSV, download: download
};
})();
