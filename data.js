/* Seed ledger — Vietnam, Dec 2026. Amounts in INR unless `vnd` is given.

   This file is the trip's starting data. On first load the app imports it into
   local storage as real, editable records; after that local storage is the
   source of truth (Settings → Reload trip data re-imports from here).

   Booking references, contact numbers and street addresses are deliberately
   left out — this file is served publicly. An expense may carry `ref:"..."`
   if you want it shown; keep that copy local. */
window.TRIP = {
  id: "vietnam-2026",
  name: "Vietnam Trip",
  sub: "Our Vietnam Journey",
  country: "Vietnam",
  start: "2026-12-04",
  end: "2026-12-18",
  baseCurrency: "INR",
  localCurrency: "VND",
  cur: "\u20b9",
  localSym: "\u20ab",
  rate: 283,          // default: VND per 1 INR. Editable in Settings.
  /* Where we were. x/y are this lon/lat projected into the map's 166x350 viewBox
     (see TRIP.map). `from`/`to` attribute day-to-day spending to a stop. */
  map: { w: 166, h: 350,
    outline: "M13.5 37 21.6 29.5 34.3 28.4 46.9 27.1 57.7 21.9 70.7 15.7 81.2 20.9 92 25.2 96.5 28.4 102 35.3 108.3 45.6 118.6 56 108.3 62.9 101 68.3 97.4 72.6 93.8 79.1 92 85.5 86.6 89.8 82.1 94.2 80.3 103.9 78.5 111.4 82.1 116.8 87.5 124.3 92.9 130.8 93.8 140.5 100.1 151.3 106.5 158.8 115.5 165.3 123.6 173.9 129.9 181.5 134.4 192.2 139 209.5 142.2 224.6 144.4 239.7 145.4 247.2 141.7 255.8 140.8 263.4 135.3 274.2 127.2 282.8 115.5 289.3 102.9 294.6 95.6 299 92 306.5 88.4 313 82.1 319.4 74.9 325.9 68.6 330.2 63.1 334.5 59.9 330.2 62.2 319.4 65.9 306.5 63.1 299 55.7 296.2 64 284.9 78.5 281.7 85.7 266.6 91.1 262.3 110.1 254.8 111 239.7 109.2 218.1 107.4 203 111 189 104.7 179.3 99.2 168.5 92.9 162.1 86.6 153.4 80.3 140.5 73.1 129.7 66.8 122.2 59.5 114.6 50.5 103.9 45.1 95.2 50.5 84.5 57.7 75.8 48.7 71.5 36.1 71.5 28 60.7 21.6 50Z" },
  stops: [
    { id:"hcmc",   name:"Ho Chi Minh City", short:"HCMC",        region:"South",
      in:"5 Dec",  out:"8 Dec",  nights:3, from:"2026-12-05", to:"2026-12-07",
      x:95.6, y:287.5, lx:89,  ly:288, anchor:"end",
      note:"Landed 5 Dec after the overnight hop via Hanoi." },
    { id:"sapa",   name:"Sapa", short:"Sapa", region:"North-west highlands",
      in:"8 Dec",  out:"12 Dec", nights:4, from:"2026-12-08", to:"2026-12-11",
      x:44,   y:38.3, lx:52,  ly:39, anchor:"start",
      note:"Flew to Hanoi on the 8th, then up to Lao Cai." },
    { id:"ninh",   name:"Ninh Binh", short:"Ninh Binh", region:"Red River delta",
      in:"12 Dec", out:"15 Dec", nights:3, from:"2026-12-12", to:"2026-12-14",
      x:82.5, y:83.4, lx:76,  ly:87, anchor:"end",
      note:"Hang Mua, the caves and the Trang An boats." },
    { id:"hanoi",  name:"Hanoi", short:"Hanoi", region:"North",
      in:"15 Dec", out:"18 Dec", nights:3, from:"2026-12-15", to:"2026-12-17",
      x:80.3, y:66.6, lx:74,  ly:64, anchor:"end",
      note:"Hoan Kiem, train street, and the flight home on the 18th." },
    { id:"halong", name:"Ha Long Bay", short:"Ha Long Bay", region:"Gulf of Tonkin",
      in:"16 Dec", out:"16 Dec", nights:0, dayTrip:"hanoi",
      x:102.3, y:69.1, lx:108, ly:70, anchor:"start",
      note:"Day trip out of Hanoi on the 16th." }
  ],
  cats: {
    flight:    { label: "Flights",          icon: "plane",  color: "#2563EB" },
    stay:      { label: "Accommodation",    icon: "bed",    color: "#0891B2" },
    food:      { label: "Food & Dining",    icon: "food",   color: "#16A34A" },
    transport: { label: "Local Transport",  icon: "car",    color: "#F59E0B" },
    activity:  { label: "Activities",       icon: "star",   color: "#8B5CF6" },
    shopping:  { label: "Shopping",         icon: "bag",    color: "#EC4899" },
    connect:   { label: "Connectivity",     icon: "signal", color: "#0EA5E9" },
    visa:      { label: "Visa & Docs",      icon: "doc",    color: "#64748B" },
    insurance: { label: "Insurance",        icon: "shield", color: "#14B8A6" },
    tips:      { label: "Tips",             icon: "coin",   color: "#A16207" },
    misc:      { label: "Miscellaneous",    icon: "tag",    color: "#94A3B8" }
  },
  expenses: [
    // ---- Flights ------------------------------------------------------
    { id:"f-cjb-hyd-s", t:"Coimbatore → Hyderabad", s:"IndiGo 6E-764 · Flexi Plus",
      amt:7455, date:"2026-12-04", cat:"flight", src:"Flights/India Flights/Soorya - Indigo.pdf",
      legs:[{from:"CJB",to:"HYD",dep:"14:00",arr:"15:25",d:"04 Dec 2026"}],
      lines:[["Airfare",5100],["Fuel charge",600],["Aviation security fee",236],
             ["Arrival UDF",260],["User development fee",649],["GST (Tamil Nadu)",285],
             ["Convenience fee",325]] },

    { id:"f-cjb-hyd-p", t:"Coimbatore → Hyderabad", s:"IndiGo 6E-764 · Saver",
      amt:6773, date:"2026-12-04", cat:"flight", src:"Flights/India Flights/Pramila - Indigo.pdf",
      legs:[{from:"CJB",to:"HYD",dep:"14:00",arr:"15:25",d:"04 Dec 2026"}],
      lines:[["Base fare",4700],["Taxes & fees",2010],["Convenience fee",499],
             ["Discount applied",-436]] },

    { id:"f-in-vn", t:"Hyderabad → Ho Chi Minh City", s:"Vietnam Airlines VN984 + VN245 · 2 pax",
      amt:36420, date:"2026-12-04", cat:"flight", src:"Flights/India to VN/*.pdf",
      legs:[{from:"HYD",to:"HAN",dep:"23:55",arr:"05:30",d:"04 Dec 2026",fl:"VN984"},
            {from:"HAN",to:"SGN",dep:"08:00",arr:"10:15",d:"05 Dec 2026",fl:"VN245"}],
      lines:[["Fare (×2)",17250],["Taxes (×2)",6274],["Carrier imposed fee (×2)",12896]],
      note:"₹18,210 per passenger. Overnight hop via Hanoi." },

    { id:"f-sgn-han", t:"Ho Chi Minh City → Hanoi", s:"Vietnam Airlines VN6004 · 2 pax",
      amt:12556, date:"2026-12-08", cat:"flight", src:"Flights/VN Flights/*.pdf",
      legs:[{from:"SGN",to:"HAN",dep:"06:30",arr:"08:40",d:"08 Dec 2026",fl:"VN6004"}],
      lines:[["Fare — VND 1,087,000 (×2)",7840],["Taxes (×2)",1474],["Carrier imposed fee (×2)",3242]],
      note:"₹6,278 per passenger. Morning flight up to Hanoi for the Sapa leg." },

    { id:"f-vn-in", t:"Hanoi → Coimbatore", s:"Air India AI 2391 + AI 1753 · 2 pax",
      amt:43688, date:"2026-12-18", cat:"flight", src:"Flights/VN to India/Hanoi to Coimbatore.pdf",
      legs:[{from:"HAN",to:"DEL",dep:"07:45",arr:"11:00",d:"18 Dec 2026",fl:"AI 2391"},
            {from:"DEL",to:"CJB",dep:"15:00",arr:"18:10",d:"18 Dec 2026",fl:"AI 1753"}],
      note:"7h 55m total · 4h layover at Delhi (terminal change, re-check baggage). Saved ₹4,206. Paid by credit card." },

    { id:"ins", t:"Inbound travel insurance", s:"IndusInd group policy via MakeMyTrip",
      amt:598, date:"2026-11-13", cat:"insurance", src:"Flights/VN to India/Insurance.pdf",
      lines:[["Premium",507],["Taxes & levies",91]] },

    // ---- Visa ---------------------------------------------------------
    { id:"v-s", t:"Vietnam e-Visa", s:"Soorya · single entry, tourist",
      vnd:663046, date:"2026-11-13", cat:"visa", src:"Visa/Payments/Soorya - BienLai.pdf",
      lines:[["e-Visa application fee — VND 638,250",2255.30],["Payment service fee — VND 24,796",87.62]],
      note:"Valid 05 Dec 2026 → 18 Dec 2026." },

    { id:"v-p", t:"Vietnam e-Visa", s:"Pramila · single entry, tourist",
      vnd:663046, date:"2026-11-15", cat:"visa", src:"Visa/Payments/Pramila - BienLai.pdf",
      lines:[["e-Visa application fee — VND 638,250",2255.30],["Payment service fee — VND 24,796",87.62]] },

    // ---- Stays --------------------------------------------------------
    { id:"s-hcmc", t:"Ho Chi Minh City", s:"Light-Filled Balcony Studio · Central D1",
      amt:14479.34, date:"2026-12-05", cat:"stay", src:"Stays/HCMC - Reservation Details.pdf",
      stay:{ in:"Sat, Dec 5 · 3:00 PM", out:"Tue, Dec 8 · 12:00 PM", nights:3,
             where:"District 1, Ho Chi Minh City", host:"HN Homes – Hoàng" } },

    { id:"s-sapa", t:"Sapa", s:"Michellia Home · fully equipped apartment",
      amt:14246.14, date:"2026-12-08", cat:"stay", src:"Stays/Sapa - Reservation Details.pdf",
      stay:{ in:"Tue, Dec 8 · 2:00 PM", out:"Sat, Dec 12 · 11:00 AM", nights:4,
             where:"Tay Bac area, Sa Pa, Lao Cai", host:"Trang" } },

    { id:"s-ninh", t:"Ninh Binh", s:"1-min walk to Hang Mua · pool, free breakfast",
      amt:6962.40, date:"2026-12-12", cat:"stay", src:"Stays/Ninh Binh - Reservation Details.pdf",
      stay:{ in:"Sat, Dec 12 · 2:00 PM", out:"Tue, Dec 15 · 12:00 PM", nights:3,
             where:"Near Hang Múa, Ninh Bình", host:"Cherry" } },

    { id:"s-hanoi", t:"Hanoi", s:"#Sunny1 · kitchen, rooftop · Hoàn Kiếm",
      amt:8997.55, date:"2026-12-15", cat:"stay", src:"Stays/Hanoi - Reservation Details.pdf",
      stay:{ in:"Tue, Dec 15 · 2:00 PM", out:"Fri, Dec 18 · 11:00 AM", nights:3,
             where:"Hoàn Kiếm, Hanoi", host:"Tea" } },

    // ---- Day-to-day spending -----------------------------------------
    // ---- Dec 4 ----
    { id:"d04-01", t:"Currency conversion",           amt:1000,      date:"2026-12-04", cat:"misc" },
    { id:"d04-02", t:"Cab to airport",                amt:550,       date:"2026-12-04", cat:"transport" },
    { id:"d04-03", t:"Jio international roaming",     amt:951,       date:"2026-12-04", cat:"connect" },
    { id:"d04-04", t:"Niloufer cafe",                 amt:740,       date:"2026-12-04", cat:"food" },
    { id:"d04-05", t:"Dinner",                        amt:1058,      date:"2026-12-04", cat:"food" },

    // ---- Dec 5 ----
    { id:"d05-01", t:"Airport scam",                  vnd:400000,    date:"2026-12-05", cat:"misc" },
    { id:"d05-02", t:"Cab to room from airport",      amt:360,       date:"2026-12-05", cat:"transport" },
    { id:"d05-03", t:"Sugarcane juice",               vnd:24000,     date:"2026-12-05", cat:"food" },
    { id:"d05-04", t:"SIM cards",                     vnd:360000,    date:"2026-12-05", cat:"connect" },
    { id:"d05-05", t:"Lunch",                         amt:325,       date:"2026-12-05", cat:"food" },
    { id:"d05-06", t:"Klook activities",              amt:6987,      date:"2026-12-05", cat:"activity" },
    { id:"d05-07", t:"Pineapple",                     vnd:50000,     date:"2026-12-05", cat:"food" },
    { id:"d05-08", t:"Cab",                           amt:111,       date:"2026-12-05", cat:"transport" },
    { id:"d05-09", t:"Water — 3L",                    vnd:32000,     date:"2026-12-05", cat:"food" },
    { id:"d05-10", t:"Dinner",                        amt:1668,      date:"2026-12-05", cat:"food" },
    { id:"d05-11", t:"Fruits",                        vnd:60000,     date:"2026-12-05", cat:"food" },
    { id:"d05-12", t:"Cab",                           amt:96,        date:"2026-12-05", cat:"transport" },

    // ---- Dec 6 ----
    { id:"d06-01", t:"Juice",                         vnd:50000,     date:"2026-12-06", cat:"food" },
    { id:"d06-02", t:"Gun shooting",                  amt:4239,      date:"2026-12-06", cat:"activity" },
    { id:"d06-03", t:"Tips",                          vnd:20000,     date:"2026-12-06", cat:"tips" },
    { id:"d06-04", t:"Ice cream",                     vnd:20000,     date:"2026-12-06", cat:"food" },
    { id:"d06-05", t:"Chocolate",                     vnd:120000,    date:"2026-12-06", cat:"shopping" },
    { id:"d06-06", t:"Grab pass",                     vnd:25000,     date:"2026-12-06", cat:"transport" },
    { id:"d06-07", t:"7-Eleven",                      amt:340,       date:"2026-12-06", cat:"food" },
    { id:"d06-08", t:"Grab",                          amt:89,        date:"2026-12-06", cat:"transport" },
    { id:"d06-09", t:"Dinner",                        vnd:340000,    date:"2026-12-06", cat:"food" },

    // ---- Dec 7 ----
    { id:"d07-01", t:"Sapa bus",                      amt:3281,      date:"2026-12-07", cat:"transport" },
    { id:"d07-02", t:"Eggs",                          vnd:32000,     date:"2026-12-07", cat:"food" },
    { id:"d07-03", t:"Banana",                        vnd:20000,     date:"2026-12-07", cat:"food" },
    { id:"d07-04", t:"Pineapple",                     vnd:50000,     date:"2026-12-07", cat:"food" },
    { id:"d07-05", t:"Oil and Lays",                  amt:142,       date:"2026-12-07", cat:"food" },
    { id:"d07-06", t:"Cab to mall",                   amt:129,       date:"2026-12-07", cat:"transport" },
    { id:"d07-07", t:"Cab to lunch",                  amt:132,       date:"2026-12-07", cat:"transport" },
    { id:"d07-08", t:"Lunch",                         amt:2225,      date:"2026-12-07", cat:"food" },
    { id:"d07-09", t:"Cab to home",                   amt:92,        date:"2026-12-07", cat:"transport" },

    // ---- Dec 8 ----
    { id:"d08-01", t:"7-Eleven",                      amt:170,       date:"2026-12-08", cat:"food" },
    { id:"d08-02", t:"Cab to airport",                amt:429,       date:"2026-12-08", cat:"transport" },
    { id:"d08-03", t:"Lunch",                         vnd:176000,    date:"2026-12-08", cat:"food" },
    { id:"d08-04", t:"Washroom",                      vnd:6000,      date:"2026-12-08", cat:"misc" },
    { id:"d08-05", t:"Bike rentals",                  vnd:600000,    date:"2026-12-08", cat:"transport" },
    { id:"d08-06", t:"Dinner",                        vnd:524000,    date:"2026-12-08", cat:"food" },
    { id:"d08-07", t:"Mini mart",                     vnd:129000,    date:"2026-12-08", cat:"food" },

    // ---- Dec 9 ----
    { id:"d09-01", t:"Activities",                    amt:9500,      date:"2026-12-09", cat:"activity" },
    { id:"d09-02", t:"Petrol",                        vnd:40000,     date:"2026-12-09", cat:"transport" },
    { id:"d09-03", t:"Snacks",                        vnd:40000,     date:"2026-12-09", cat:"food" },
    { id:"d09-04", t:"Drone",                         vnd:225000,    date:"2026-12-09", cat:"activity" },
    { id:"d09-05", t:"Drone",                         vnd:200000,    date:"2026-12-09", cat:"activity" },
    { id:"d09-06", t:"Snacks",                        vnd:75000,     date:"2026-12-09", cat:"food" },
    { id:"d09-07", t:"Dinner",                        vnd:530000,    date:"2026-12-09", cat:"food" },
    { id:"d09-08", t:"Banana",                        vnd:30000,     date:"2026-12-09", cat:"food" },
    { id:"d09-09", t:"Massage",                       vnd:200000,    date:"2026-12-09", cat:"activity" },

    // ---- Dec 10 ----
    { id:"d10-01", t:"Alpine coaster picture",        vnd:100000,    date:"2026-12-10", cat:"activity" },
    { id:"d10-02", t:"Lunch",                         vnd:205000,    date:"2026-12-10", cat:"food" },
    { id:"d10-03", t:"Moana Sapa",                    vnd:200000,    date:"2026-12-10", cat:"activity" },
    { id:"d10-04", t:"Dinner",                        vnd:433000,    date:"2026-12-10", cat:"food" },
    { id:"d10-05", t:"Fruits",                        vnd:140000,    date:"2026-12-10", cat:"food" },
    { id:"d10-06", t:"Massage",                       vnd:300000,    date:"2026-12-10", cat:"activity" },

    // ---- Dec 11 ----
    { id:"d11-01", t:"Fansipan activity",             amt:8556,      date:"2026-12-11", cat:"activity" },
    { id:"d11-02", t:"Bus to Ninh Binh",              amt:4563,      date:"2026-12-11", cat:"transport" },
    { id:"d11-03", t:"Banana",                        vnd:20000,     date:"2026-12-11", cat:"food" },
    { id:"d11-04", t:"Boxing",                        vnd:10000,     date:"2026-12-11", cat:"activity" },
    { id:"d11-05", t:"Dinner",                        vnd:218000,    date:"2026-12-11", cat:"food" },
    { id:"d11-06", t:"Ice cream",                     vnd:40000,     date:"2026-12-11", cat:"food" },
    { id:"d11-07", t:"Fridge magnet",                 vnd:70000,     date:"2026-12-11", cat:"shopping" },

    // ---- Dec 12 ----
    { id:"d12-01", t:"Snacks",                        vnd:180000,    date:"2026-12-12", cat:"food" },
    { id:"d12-02", t:"Washroom",                      vnd:6000,      date:"2026-12-12", cat:"misc" },
    { id:"d12-03", t:"Washroom",                      vnd:6000,      date:"2026-12-12", cat:"misc" },
    { id:"d12-04", t:"Car to stay",                   vnd:62400,     date:"2026-12-12", cat:"transport" },
    { id:"d12-05", t:"Dinner",                        vnd:583000,    date:"2026-12-12", cat:"food" },
    { id:"d12-06", t:"Shopping",                      vnd:110000,    date:"2026-12-12", cat:"shopping" },

    // ---- Dec 13 ----
    { id:"d13-01", t:"Mua caves",                     vnd:300000,    date:"2026-12-13", cat:"activity" },
    { id:"d13-02", t:"Coconut",                       vnd:60000,     date:"2026-12-13", cat:"food" },
    { id:"d13-03", t:"Lunch",                         vnd:448000,    date:"2026-12-13", cat:"food" },
    { id:"d13-04", t:"Chat items",                    vnd:170000,    date:"2026-12-13", cat:"food" },
    { id:"d13-05", t:"Mart",                          vnd:58000,     date:"2026-12-13", cat:"food" },
    { id:"d13-06", t:"Bus to Hanoi",                  vnd:500000,    date:"2026-12-13", cat:"transport" },
    { id:"d13-07", t:"Dinner",                        vnd:295000,    date:"2026-12-13", cat:"food" },

    // ---- Dec 14 ----
    { id:"d14-01", t:"Hat",                           vnd:60000,     date:"2026-12-14", cat:"shopping" },
    { id:"d14-02", t:"Lunch",                         vnd:485000,    date:"2026-12-14", cat:"food" },
    { id:"d14-03", t:"Boat ride",                     vnd:600000,    date:"2026-12-14", cat:"activity" },
    { id:"d14-04", t:"Tips",                          vnd:10000,     date:"2026-12-14", cat:"tips" },
    { id:"d14-05", t:"Dinner",                        vnd:255000,    date:"2026-12-14", cat:"food" },
    { id:"d14-06", t:"Water",                         vnd:40000,     date:"2026-12-14", cat:"food" },
    { id:"d14-07", t:"Glue stick",                    vnd:15000,     date:"2026-12-14", cat:"misc" },

    // ---- Dec 15 ----
    { id:"d15-01", t:"Electric bikes",                vnd:400000,    date:"2026-12-15", cat:"transport" },
    { id:"d15-02", t:"Tips",                          vnd:100000,    date:"2026-12-15", cat:"tips" },
    { id:"d15-03", t:"Lunch",                         vnd:370000,    date:"2026-12-15", cat:"food" },
    { id:"d15-04", t:"Mango smoothie",                vnd:80000,     date:"2026-12-15", cat:"food" },
    { id:"d15-05", t:"Dinner",                        vnd:504000,    date:"2026-12-15", cat:"food" },
    { id:"d15-06", t:"Ice creams",                    amt:330,       date:"2026-12-15", cat:"food" },

    // ---- Dec 16 ----
    { id:"d16-01", t:"Ha Long Bay Klook activity",    amt:8507,      date:"2026-12-16", cat:"activity" },
    { id:"d16-02", t:"Dinner",                        vnd:341000,    date:"2026-12-16", cat:"food" },
    { id:"d16-03", t:"Ice cream",                     vnd:79000,     date:"2026-12-16", cat:"food" },

    // ---- Dec 17 ----
    { id:"d17-01", t:"Train street mango",            vnd:200000,    date:"2026-12-17", cat:"food" },
    { id:"d17-02", t:"McDonald's order",              amt:423,       date:"2026-12-17", cat:"food" },
    { id:"d17-03", t:"Cab to mall",                   amt:169,       date:"2026-12-17", cat:"transport" },
    { id:"d17-04", t:"Mall shopping",                 amt:7481,      date:"2026-12-17", cat:"shopping" },
    { id:"d17-05", t:"Mall food",                     amt:563,       date:"2026-12-17", cat:"food" },
    { id:"d17-06", t:"My dress",                      amt:1760,      date:"2026-12-17", cat:"shopping" },
    { id:"d17-07", t:"Dresses and gifts for family",  amt:2390,      date:"2026-12-17", cat:"shopping" },
    { id:"d17-08", t:"Cab to home",                   amt:203,       date:"2026-12-17", cat:"transport" },
    { id:"d17-09", t:"Dinner",                        vnd:550000,    date:"2026-12-17", cat:"food" },
    { id:"d17-10", t:"Shopping",                      amt:283,       date:"2026-12-17", cat:"shopping" },
    { id:"d17-11", t:"Ice cream",                     amt:438,       date:"2026-12-17", cat:"food" },

    // ---- Dec 18 ----
    { id:"d18-01", t:"Cab to airport",                amt:895,       date:"2026-12-18", cat:"transport" },
    { id:"d18-02", t:"Cab to home",                   amt:625,       date:"2026-12-18", cat:"transport" },
  ]
};
