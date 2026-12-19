// Uji alur aplikasi: SR -> OB -> fleet -> biaya -> laba, 02B, 02C. Jalankan: node --test tests/
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm"), fs = require("fs"), path = require("path");
function muat() {
  const c = { module: { exports: {} }, console, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  vm.createContext(c);
  for (const f of ["formulas.js", "data_biaya.js", "data_alat.js", "app.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), c, { filename: f });
  return vm.runInContext(`(() => { const o = { getS: () => S, setS: (v) => { S = v; }, J }; for (const n of ["DEF", "model", "fleet", "warnings", "support", "unitMax"]) { try { o[n] = eval(n); } catch (e) {} } return o; })()`, c);
}
const A = muat(), baru = () => { const s = A.J(A.DEF); A.setS(s); return s; };
const SR = [6, 5.5, 5, 5, 4.5, 4.5, 4, 4, 5, 5, 5.5, 6];

test("02A: SR default 12 bulan sesuai permintaan", () => assert.deepEqual([...baru().srBln], SR));
test("02A: OB tiap bulan = Coal x SR bulan itu", () => { const s = baru(), m = A.model(s); m.rows.forEach((r, i) => assert.equal(r.ob, s.bb[i] * SR[i])); });
test("02A: OB tidak lagi bisa diketik (data ob lama diabaikan)", () => { const s = baru(); s.ob = Array(12).fill(1); const m = A.model(s); assert.equal(m.rows[0].ob, s.bb[0] * 6); });
test("02A: Total Material, Kumulatif Coal dan Sisa Cadangan", () => {
  const s = baru(), m = A.model(s); let kum = 0;
  m.rows.forEach((r, i) => { kum += s.bb[i]; assert.equal(r.totMat, r.ob + r.bb); assert.equal(r.kum, kum); assert.equal(r.sisa, s.cadangan - kum); }); });
test("02A: ubah SR satu bulan -> OB, fleet, biaya, laba (menu 05) ikut berubah", () => {
  const a = A.model(baru()), s2 = baru(); s2.srBln[0] = 9; const b = A.model(s2);
  assert.equal(b.rows[0].ob, s2.bb[0] * 9); assert.ok(b.rows[0].ob > a.rows[0].ob);
  assert.ok(b.rows[0].nLo + b.rows[0].nHo > a.rows[0].nLo + a.rows[0].nHo, "fleet bulan 1 harus bertambah");
  assert.ok(b.rows[0].biaya > a.rows[0].biaya, "biaya bulan 1 harus naik"); assert.notEqual(b.rows[0].gp, a.rows[0].gp); assert.notEqual(b.ln, a.ln);
  assert.equal(b.rows[1].ob, a.rows[1].ob, "bulan lain tidak berubah"); });

test("02B: input default jarak, jalan, luas pit, jam kerja", () => {
  const p = baru().p; assert.deepEqual([p.jarakOB, p.jarakCoal, p.jalan, p.luas, p.jam], [2.5, 1.5, 5, 20, 450]); });
test("02B: pass dihitung otomatis dari kapasitas hauler / bucket loader, status ikut", () => {
  const s = baru(), f = A.fleet(s); assert.equal(f.pass, Math.round(s.H.m3 / s.L.bucket)); assert.equal(f.status.status, f.pass >= 10 && f.pass <= 12 ? "BOROS" : f.pass >= 5 && f.pass <= 9 ? "PAS" : f.status.status); });
test("02B: waktu loading = pass x 35 detik", () => { const s = baru(), f = A.fleet(s); assert.equal(s.L.ct, 35); assert.ok(Math.abs(f.loadMin - f.pass * 35 / 60) < 1e-9); });
test("02B: jarak OB 2,5 km dan jarak coal 1,5 km dipakai di cycle time masing-masing", () => {
  const s = baru(), a = A.model(s); s.p.jarakOB = 5; s.H.jarak = 5000; const b = A.model(s);
  assert.ok(b.f.cyc > a.f.cyc, "jarak OB lebih jauh -> cycle time OB naik"); assert.equal(b.fb.cyc, a.fb.cyc, "cycle time coal tidak terpengaruh"); });
test("02B: hauler per loader = cycle time / waktu loading", () => { const f = A.fleet(baru()); assert.ok(Math.abs(f.hpl - f.cyc / f.loadMin) < 1e-9); });
test("02B: fleet otomatis memakai jam kerja 450: Excavator = OB/(prod x jam), Dump Truck = Excavator x hauler per loader", () => {
  const s = baru(), m = A.model(s), r = m.rows[0];
  assert.equal(r.nLo, Math.ceil(r.ob / (m.f.pl * 450))); assert.equal(r.nHo, Math.ceil(r.nLo * m.f.hpl));
  const bcm = r.bb / s.densBB; assert.equal(r.nLb, Math.ceil(bcm / (m.fb.pl * 450))); assert.equal(r.nHb, Math.ceil(r.nLb * m.fb.hpl)); });
test("02B: ubah jam kerja efektif -> kebutuhan fleet berubah", () => { const s = baru(), a = A.model(s); s.p.jam = 300; const b = A.model(s); assert.ok(b.rows[5].nLo >= a.rows[5].nLo); assert.ok(b.rows[5].nLo + b.rows[5].nHo > a.rows[5].nLo + a.rows[5].nHo); });

test("02C: kebutuhan alat support dihitung dari input 02B", () => {
  const s = baru(), m = A.model(s), u = A.support(s, m), g = (k) => u.items.find((x) => x.key === k).butuh, peak = Math.max(...m.rows.map((r) => r.ob));
  assert.equal(g("grader"), 3); assert.equal(g("waterTruck"), 4); assert.equal(g("compactor"), 2); assert.equal(g("dozerSupport"), Math.ceil(peak / 100000));
  assert.equal(g("pompa"), 10 + Math.ceil(s.sup.hujan / 5)); assert.equal(g("wheelLoader"), 2);
  assert.equal(g("fuelTruck"), Math.ceil(A.unitMax(m) / 15)); assert.equal(g("serviceTruck"), Math.ceil(A.unitMax(m) / 20)); assert.equal(g("lightVehicle"), Math.ceil(s.sup.karyawan / 10)); });
test("02C: ubah panjang jalan dan luas pit -> support ikut berubah", () => {
  const s = baru(), m = A.model(s); s.p.jalan = 9; s.p.luas = 40; const u = A.support(s, m), g = (k) => u.items.find((x) => x.key === k).butuh;
  assert.equal(g("grader"), 5); assert.equal(g("waterTruck"), 6); assert.equal(g("compactor"), 3); assert.equal(g("pompa"), 20 + Math.ceil(s.sup.hujan / 5)); });
test("02C: peringatan banjir dan debu muncul jika pompa / water truck kurang, hilang jika cukup", () => {
  const s = baru(); s.sup.pompaAda = 1; s.sup.wtAda = 1; let w = A.warnings(s);
  assert.ok(w.includes("PIT BERISIKO BANJIR, TAMBAH POMPA")); assert.ok(w.includes("JALAN BERDEBU, RISIKO KECELAKAAN"));
  const u = A.support(s, A.model(s)); s.sup.pompaAda = u.items.find((x) => x.key === "pompa").butuh; s.sup.wtAda = u.items.find((x) => x.key === "waterTruck").butuh; w = A.warnings(s);
  assert.ok(!w.includes("PIT BERISIKO BANJIR, TAMBAH POMPA")); assert.ok(!w.includes("JALAN BERDEBU, RISIKO KECELAKAAN")); });
test("Peringatan cadangan: sisa cadangan negatif ditandai", () => { const s = baru(); s.cadangan = 1000; assert.ok(A.warnings(s).some((x) => /cadangan/i.test(x))); });
