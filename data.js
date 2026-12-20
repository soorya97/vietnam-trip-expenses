/* Seed ledger — Vietnam, Dec 2026. Amounts in INR unless `vnd` is given.
   Edit freely; the app merges anything you add in the browser on top of this.

   Booking references, contact numbers and street addresses are deliberately
   left out — this file is served publicly. An expense may carry `ref:"..."`
   if you want it shown; keep that copy local. */
window.TRIP = {
  name: "Vietnam",
  sub: "Dec 4 – 18, 2026",
  cur: "₹",
  rate: 277.3,                       // 1 INR = 277.3 VND (Vietnam Airlines fare equivalent)
  start: "2026-12-04",
  end: "2026-12-18",
  cats: {
    flight:    { label: "Flights",   icon: "plane",  color: "#5b8def" },
    stay:      { label: "Stays",     icon: "bed",    color: "#3ccf83" },
    visa:      { label: "Visa",      icon: "doc",    color: "#f0b03a" },
    insurance: { label: "Insurance", icon: "shield", color: "#9b87f5" },
    transport: { label: "Transport", icon: "car",    color: "#4bc0c8" },
    food:      { label: "Food",      icon: "food",   color: "#ff8a5b" },
    activity:  { label: "Activities",icon: "star",   color: "#ef6ea8" },
    misc:      { label: "Other",     icon: "tag",    color: "#8b93a6" }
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
      lines:[["e-Visa application fee — VND 638,250",2302],["Payment service fee — VND 24,796",89]],
      note:"Valid 05 Dec 2026 → 18 Dec 2026." },

    { id:"v-p", t:"Vietnam e-Visa", s:"Pramila · single entry, tourist",
      vnd:663046, date:"2026-11-15", cat:"visa", src:"Visa/Payments/Pramila - BienLai.pdf",
      lines:[["e-Visa application fee — VND 638,250",2302],["Payment service fee — VND 24,796",89]] },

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
             where:"Hoàn Kiếm, Hanoi", host:"Tea" } }
  ]
};
