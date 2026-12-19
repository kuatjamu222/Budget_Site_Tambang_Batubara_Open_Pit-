// Uji tampilan: tiap tab menghasilkan HTML tanpa NaN / undefined, dan 02A/02B/02C berisi elemen yang diminta.
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm"), fs = require("fs"), path = require("path");
const el = () => ({ innerHTML: "", dataset: {}, scrollLeft: 0, clientWidth: 0, offsetLeft: 0, clientWidth: 0, querySelector: () => null });
const dom = { view: el(), tabs: el(), warn: el(), pop: el() };
const c = { module: { exports: {} }, console, localStorage: { getItem: () => null, setItem() {} }, document: { getElementById: (id) => ({ view: dom.view, tabs: dom.tabs, warn: dom.warn, pop: dom.pop }[id] || el()), addEventListener() {} } };
vm.createContext(c);
for (const f of ["formulas.js", "data_biaya.js", "data_alat.js", "app.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), c, { filename: f });
const html = (i) => vm.runInContext(`V[${i}]()`, c), nTab = vm.runInContext("TABS.length", c), names = vm.runInContext("TABS.slice()", c);

test("Ada 10 tab: 00, 01, 02A, 02B, 02C, 03 sampai 07", () => assert.deepEqual([...names].map((x) => x.split(" ")[0]), ["00", "01", "02A", "02B", "02C", "03", "04", "05", "06", "07"]));
test("Tiap tab tampil tanpa NaN / undefined / [object", () => { for (let i = 0; i < nTab; i++) { const h = html(i); assert.ok(h.length > 100, "tab " + names[i] + " kosong"); assert.ok(!/NaN|undefined|\[object/.test(h), "tab " + names[i] + " berisi NaN/undefined"); } });
test("02A: tabel bulan, SR bisa diedit, OB tidak punya kotak input, ada 2 grafik", () => {
  const h = html(2); for (const k of ["SR (bcm/ton)", "Coal (ton)", "OB (bcm)", "Total Material", "Sisa Cadangan", "data-p=\"srBln.0\"", "data-p=\"bb.11\"", "OB dibanding Coal per bulan", "SR per bulan"]) assert.ok(h.includes(k), k);
  assert.ok(!/data-p="ob\./.test(h), "OB tidak boleh punya input"); assert.equal((h.match(/<svg/g) || []).length, 2); });
test("02B: input lapangan, dropdown loader/hauler, status berwarna, kebutuhan fleet", () => {
  const h = html(3); for (const k of ["p.jarakOB", "p.jarakCoal", "p.jalan", "p.luas", "p.jam", "data-sel=\"L\"", "data-sel=\"H\"", "Cycle Time Hauler", "Jumlah Hauler per Loader", "Excavator OB", "Dump Truck OB", "Excavator Coal", "Dump Truck Coal"]) assert.ok(h.includes(k), k);
  assert.ok(/class="bdg (hijau|kuning|merah)"/.test(h)); assert.ok(!/data-p="H\.pass"/.test(h), "pass tidak boleh diketik"); });
test("02C: 9 alat support dan peringatan bila pompa/water truck kurang", () => {
  const h = html(4); for (const k of ["Grader", "Water Truck", "Dozer Support", "Compactor", "Pompa Dewatering", "Wheel Loader", "Fuel Truck", "Service Truck", "Light Vehicle"]) assert.ok(h.includes(k), k);
  assert.ok(h.includes("PIT BERISIKO BANJIR, TAMBAH POMPA")); assert.ok(h.includes("JALAN BERDEBU, RISIKO KECELAKAAN")); });
test("Klik angka: penjelasan rumus baru bisa dibuka tanpa error", () => {
  for (const k of ["obPlan", "totalMaterial", "sisaCadangan", "passLoader", "waktuLoading", "haulerPerLoader", "statusPass", "dumpTruckButuh", "grader", "waterTruck", "dozerSupport", "compactor", "pompaDewatering", "wheelLoader", "fuelTruck", "serviceTruck", "lightVehicle", "kebutuhanUnit", "cycleTime"]) {
    vm.runInContext(`explain(${JSON.stringify(k)}, "H")`, c); const t = dom.pop.innerHTML; assert.ok(t.includes("Asal rumus"), k); assert.ok(!/NaN|undefined/.test(t), k + ": " + t.slice(0, 200)); } });

test("Biaya support tampil: 02C (pilih model + biaya), 03 (Rp/jam), 04 (Rp/bulan)", () => {
  const h2 = html(4), h5 = html(5), h6 = html(6);
  for (const k of ["data-ssel=\"dozerSupport\"", "Biaya per jam", "Biaya per bulan", "isi manual"]) assert.ok(h2.includes(k), "02C: " + k);
  assert.ok(h5.includes("Biaya alat support"), "03"); assert.ok(h6.includes("Biaya alat support (Rp/bulan)"), "04"); });

test("Investasi support tampil di 04 dan beli/sewa di 05", () => { for (const i of [6, 7]) { const h = html(i); assert.ok(h.includes("Pompa Dewatering") && h.includes("Dozer Support"), "tab " + i); } });
test("02B: status ISI KAPASITAS tampil merah untuk Hino tanpa data bak", () => {
  vm.runInContext(`S.H.merk = "Hino"; S.H.model = "Dutro Dump 136 HD"; applyAlat(S, "H");`, c); const h = html(3); assert.ok(h.includes("ISI KAPASITAS")); assert.ok(h.includes('class="bdg merah"'));
  vm.runInContext(`S = J(DEF);`, c); });
