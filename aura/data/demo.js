/* A sample company for "Try a sample company": Al Noor Trading, a Riyadh distributor.
   Generated from a fixed seed so every visitor sees the same numbers. Some mistakes are planted on purpose,
   the kind real migrations are full of, so the checks have something to find. */

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const r = rng(20261218);
const pick = a => a[Math.floor(r() * a.length)];
const int = (a, b) => a + Math.floor(r() * (b - a + 1));
const pad = (n, w) => String(n).padStart(w, "0");
const day = d => d.toISOString().slice(0, 10);
const addDays = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };

const CITIES = ["Riyadh", "Jeddah", "Dammam", "Khobar", "Makkah", "Madinah", "Qassim", "Tabuk", "Abha"];
const FIRST = ["Al Faisal", "Al Rashid", "Al Waha", "Najd", "Al Masa", "Al Bayan", "Sahara", "Al Jazeera", "Al Hilal", "Tamimi", "Al Safwa", "Al Fajr", "Diyar", "Al Majd", "Rawabi", "Al Khaleej", "Nakheel", "Al Amal", "Durrat", "Al Yusr"];
const LAST = ["Markets", "Trading", "Supermarket", "Foodstuff", "Hypermarket", "Catering", "Stores", "Distribution", "Group", "Hotels"];
const CATS = [
  ["Rice and grains", 38, 52], ["Cooking oil", 44, 58], ["Canned food", 6, 9], ["Dairy", 9, 13], ["Beverages", 3, 4.6],
  ["Cleaning", 12, 18], ["Paper goods", 14, 21], ["Spices", 7, 12], ["Frozen", 22, 31], ["Snacks", 4, 6.5]
];

export function makeDemo() {
  /* customers */
  const customers = [];
  for (let i = 1; i <= 118; i++) {
    const big = i <= 6;
    customers.push({
      id: `C${pad(i, 4)}`, name: `${pick(FIRST)} ${pick(LAST)}${big ? "" : ""}`,
      vat: "3" + pad(int(0, 9999999999999), 13) + "3", city: pick(CITIES),
      terms: big ? 60 : pick([0, 15, 30, 30, 30, 45]), credit_limit: big ? int(400, 900) * 1000 : int(20, 150) * 1000, weight: big ? 9 + r() * 6 : 0.4 + r() * 1.6
    });
  }
  // planted problems
  customers[13].vat = customers[13].vat.slice(0, 14);            // 14 digits
  customers[41].vat = "";                                        // missing
  customers[77].vat = "1" + customers[77].vat.slice(1);          // wrong first digit
  customers[95].city = "";
  customers.push({ ...customers[22], id: "C0119" });             // duplicate customer under a new code
  customers.push({ ...customers[58], id: "C0120", vat: customers[58].vat });

  /* products */
  const products = [];
  let n = 1;
  for (const [cat, lo, hi] of CATS) for (let k = 0; k < 18; k++) {
    const cost = +(lo + r() * (hi - lo)).toFixed(2);
    const margin = 0.12 + r() * 0.22;
    products.push({ sku: `P-${pad(n++, 4)}`, name: `${cat.split(" ")[0]} item ${k + 1}`, category: cat, uom: pick(["Carton", "Carton", "Bag", "Piece", "Case"]),
      cost, price: +(cost * (1 + margin)).toFixed(2), pop: Math.pow(r(), 2.2) });
  }
  products[9].price = +(products[9].cost * 0.93).toFixed(2);    // selling below cost
  products[47].price = +(products[47].cost * 0.97).toFixed(2);
  products[118].price = +(products[118].cost * 0.9).toFixed(2);
  products[33].uom = ""; products[150].uom = "";

  /* invoices: 12 months to 30 Nov 2026 */
  const invoices = [], lines = [];
  const start = new Date(Date.UTC(2025, 11, 1)), asOf = new Date(Date.UTC(2026, 10, 30));
  const wsum = customers.reduce((a, c) => a + c.weight, 0);
  const pcust = () => { let x = r() * wsum; for (const c of customers) { x -= c.weight; if (x <= 0) return c; } return customers[0]; };
  const psum = products.reduce((a, p) => a + p.pop, 0);
  const pprod = () => { let x = r() * psum; for (const p of products) { x -= p.pop; if (x <= 0) return p; } return products[0]; };
  let inv = 1;
  for (let d = new Date(start); d <= asOf; d = addDays(d, 1)) {
    const month = d.getUTCMonth();
    const season = 1 + 0.35 * Math.sin((month - 1) / 12 * Math.PI * 2) + (month === 2 || month === 3 ? 0.45 : 0); // Ramadan lift in Feb-Mar 2026
    const count = Math.round((d.getUTCDay() === 5 ? 1 : 6) * season * (0.8 + r() * 0.5));
    for (let k = 0; k < count; k++) {
      const c = pcust(); const id = `INV-26${pad(inv++, 5)}`;
      let net = 0; const nl = int(2, 7);
      for (let j = 0; j < nl; j++) {
        const p = pprod(); const qty = int(5, 60) * (c.weight > 5 ? 3 : 1);
        // key accounts get a standing discount; a few smaller ones were promised one along the way
        const disc = c.weight > 5 ? 0.07 : [0, 0, 0.02, 0.03, 0.05][parseInt(c.id.slice(1)) % 5];
        const price = +(p.price * (1 - disc)).toFixed(2), amount = +(qty * price).toFixed(2); net += amount;
        lines.push({ invoice: id, sku: p.sku, qty, price, amount });
      }
      const due = addDays(d, c.terms);
      // slow payers: two of the big customers pay late, and a tail of small ones
      const late = (c.id === "C0002" || c.id === "C0005") ? 55 + int(0, 70) : c.weight < 0.7 && r() < 0.25 ? int(10, 120) : int(-5, 12);
      const paidOn = addDays(due, late);
      const paid = paidOn <= asOf;
      invoices.push({ id, date: day(d), customer: c.id, net: +net.toFixed(2), vat: +(net * 0.15).toFixed(2), total: +(net * 1.15).toFixed(2), due: day(due), status: paid ? "Paid" : "Open", paid_on: paid ? day(paidOn) : "" });
    }
  }
  // invoices pointing at customers that do not exist
  for (const i of [140, 822, 1503, 2210]) if (invoices[i]) invoices[i].customer = `C0${900 + i % 90}`;

  /* stock on hand at 30 Nov 2026 */
  const sold = {}; lines.forEach(l => sold[l.sku] = (sold[l.sku] || 0) + l.qty);
  const lastMove = {}; const invDate = Object.fromEntries(invoices.map(i => [i.id, i.date]));
  lines.forEach(l => { const d = invDate[l.invoice]; if (!lastMove[l.sku] || d > lastMove[l.sku]) lastMove[l.sku] = d; });
  const ranked = [...products].sort((a, b) => (sold[b.sku] || 0) * b.price - (sold[a.sku] || 0) * a.price);
  const stock = products.map(p => {
    const monthly = (sold[p.sku] || 0) / 12;
    let onHand = Math.round(monthly * (0.6 + r() * 2.2));
    const rank = ranked.indexOf(p);
    if ([1, 3, 6, 11, 17].includes(rank)) onHand = 0;                      // best sellers that ran out
    let last = lastMove[p.sku] || "2025-09-14";
    if (rank > 150) { onHand = int(250, 900); last = day(addDays(asOf, -int(190, 400))); } // dead stock
    return { sku: p.sku, warehouse: pick(["Riyadh DC", "Riyadh DC", "Jeddah DC", "Dammam DC"]), on_hand: onHand, last_movement: last };
  });

  /* opening trial balance (simplified) and the AR control figure */
  const openAR = invoices.filter(i => i.status === "Open").reduce((a, i) => a + i.total, 0);
  const trial = [
    ["1100", "Cash and bank", 1286400, 0], ["1200", "Accounts receivable", Math.round(openAR + 214300), 0], ["1300", "Inventory", 2958000, 0],
    ["1500", "Fixed assets", 1840000, 0], ["2100", "Accounts payable", 0, 1922500], ["2200", "VAT payable", 0, 184200],
    ["2500", "Bank loan", 0, 1500000], ["3100", "Share capital", 0, 2000000], ["3200", "Retained earnings", 0, Math.round(openAR + 214300 + 1286400 + 2958000 + 1840000 - 1922500 - 184200 - 1500000 - 2000000 + 1800)]
  ].map(([code, name, debit, credit]) => ({ code, name, debit, credit }));

  return {
    company: { company: "Al Noor Trading", country: "SA", industry: "Trading and distribution", revenue: "", headcount: "51 to 200", systems: "Several disconnected tools", drivers: ["Cash is tight", "E-invoicing deadline"] },
    asOf: day(asOf), customers: customers.map(({ weight, ...c }) => c), products: products.map(({ pop, ...p }) => p), invoices, lines, stock, trial
  };
}
