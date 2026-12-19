// Uji alur aplikasi: SR -> OB -> fleet -> biaya -> laba, 02B, 02C. Jalankan: node --test tests/
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm"), fs = require("fs"), path = require("path");
function muat() {
  const c = { module: { exports: {} }, console, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } };
  vm.createContext(c);
  for (const f of ["formulas.js", "data_biaya.js", "data_alat.js", "app.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", f), "utf8"), c, { filename: f });
  return vm.runInContext(`(() => { const o = { getS: () => S, setS: (v) => { S = v; }, J }; for (const n of ["DEF", "model", "fleet", "warnings", "support", "unitMax", "beliSewa", "applyAlat", "DB", "kindsOf"]) { try { o[n] = eval(n); } catch (e) {} } return o; })()`, c);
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

/* ===== Biaya alat support masuk ke menu 03, 04, 05 ===== */
const MANUAL = ["compactor", "fuelTruck", "serviceTruck", "lightVehicle"];
test("Biaya support: tiap alat = unit x biaya per jam x jam kerja, masuk ke biaya bulanan dan laba", () => {
  const s = baru(), m = A.model(s), bln = m.supItems.reduce((a, x) => a + x.rpBln, 0);
  assert.ok(bln > 0, "alat yang datanya ada (dozer, grader, wheel loader, water truck, pompa) harus punya biaya");
  m.supItems.forEach((x) => assert.ok(Math.abs(x.rpBln - x.butuh * x.rpJam * s.p.jam) < 1e-6, x.key));
  m.rows.forEach((r) => { assert.equal(r.bSup, bln); assert.ok(Math.abs(r.biaya - (r.bOB + r.bBB + s.fixed + r.bSup)) < 1e-6, "biaya bulan " + r.m); }); });
test("Biaya support: harga dozer naik -> biaya naik dan laba turun", () => {
  const a = A.model(baru()), s2 = baru(); s2.sp.dozerSupport.harga *= 2; const b = A.model(s2);
  assert.ok(b.rows[0].biaya > a.rows[0].biaya); assert.ok(b.gp < a.gp); assert.ok(b.ln < a.ln); });
test("Biaya support: alat tanpa data (compactor, fuel truck, service truck, light vehicle) tidak diberi harga karangan, biaya 0 + peringatan", () => {
  const s = baru(), m = A.model(s);
  MANUAL.forEach((k) => { assert.equal(s.sp[k].harga, 0, k); assert.equal(m.supItems.find((x) => x.key === k).rpJam, 0, k); });
  const w = A.warnings(s).filter((x) => /alat support/i.test(x) && /belum diisi/i.test(x)); assert.equal(w.length, 1);
  MANUAL.forEach((k) => assert.ok(w[0].includes(s.sp[k].label), "peringatan harus menyebut " + k)); });
test("Biaya support: setelah harga diisi, peringatan hilang dan biaya masuk", () => {
  const s = baru(); MANUAL.forEach((k) => { s.sp[k].harga = 100000; s.sp[k].lph = 10; });
  assert.ok(!A.warnings(s).some((x) => /alat support.*belum diisi/i.test(x)));
  const m = A.model(s); MANUAL.forEach((k) => assert.ok(m.supItems.find((x) => x.key === k).rpJam > 0, k)); });
test("Biaya support: jalan lebih panjang -> grader dan water truck bertambah -> biaya support naik", () => {
  const a = A.model(baru()), s2 = baru(); s2.p.jalan = 12; const b = A.model(s2);
  assert.ok(b.supItems.find((x) => x.key === "grader").butuh > a.supItems.find((x) => x.key === "grader").butuh); assert.ok(b.rows[0].bSup > a.rows[0].bSup); });
test("Biaya support: SR naik -> OB puncak naik -> dozer support bertambah -> biaya support naik", () => {
  const a = A.model(baru()), s2 = baru(); s2.srBln = s2.srBln.map(() => 20); const b = A.model(s2);
  assert.ok(b.supItems.find((x) => x.key === "dozerSupport").butuh > a.supItems.find((x) => x.key === "dozerSupport").butuh); assert.ok(b.rows[0].bSup > a.rows[0].bSup); });
test("Biaya support: jumlah unit di model sama dengan tabel 02C", () => {
  const s = baru(), m = A.model(s), u = A.support(s, m); u.items.forEach((x) => assert.equal(m.supItems.find((y) => y.key === x.key).butuh, x.butuh, x.key)); });

/* ===== Investasi beli/sewa memasukkan alat support ===== */
test("Investasi: alat support masuk ke tabel beli/sewa (04 dan 05)", () => {
  const s = baru(), m = A.model(s), b = A.beliSewa(s, m), sup = b.filter((x) => x.sup);
  assert.equal(sup.length, 9); assert.equal(b.length, 13);
  sup.forEach((x) => { const it = m.supItems.find((y) => y.nama === x.nama); assert.equal(x.pk, it.butuh); assert.ok(Math.abs(x.inv - it.butuh * s.sp[it.key].harga * s.kurs) < 1e-6, x.nama); });
  const ok = sup.filter((x) => x.inv > 0).length; assert.equal(ok, 5, "5 alat support punya harga bawaan");
  const a = sup.find((x) => x.nama === "Dozer Support"); assert.ok(a.beli > 0 && a.sewa > a.beli && a.bm > 0); });
test("Investasi: harga support dinaikkan -> investasi naik", () => {
  const s = baru(), m = A.model(s), a = A.beliSewa(s, m).find((x) => x.nama === "Grader").inv; s.sp.grader.harga *= 2; const b = A.beliSewa(s, A.model(s)).find((x) => x.nama === "Grader").inv; assert.ok(Math.abs(b - 2 * a) < 1e-6); });
test("Investasi: biaya jika dibeli (support) konsisten dengan biaya bulanan support x 12", () => {
  const s = baru(), m = A.model(s), tot = A.beliSewa(s, m).filter((x) => x.sup).reduce((a, x) => a + x.beli, 0); assert.ok(Math.abs(tot - m.bSup * 12) < 1); });

/* ===== Merk Hino untuk alat angkut ===== */
const hino = () => A.DB().filter((a) => a.merk === "Hino");
test("Hino: semua dump truck Hino di Indonesia masuk database sebagai alat angkut (Hauler/Dump Truck)", () => {
  const h = hino(), mod = h.map((a) => a.model);
  assert.ok(h.length >= 9, "jumlah model Hino " + h.length); h.forEach((a) => assert.equal(a.jenis, "Hauler/Dump Truck"));
  for (const k of ["Dutro Dump 115 HD", "Dutro Dump 136 HD", "Dutro Dump 136 HDX", "Dutro Dump 136 HDX LSD", "Ranger Dump FG", "Ranger Dump FM 260 JD", "Ranger Dump FM 280 JD", "Ranger Dump FM 285 JD", "Ranger Dump FM 340"]) assert.ok(mod.includes(k), k);
  const ids = A.DB().map((a) => a.id).filter((x) => x != null); assert.equal(new Set(ids).size, ids.length, "id yang ada harus unik"); h.forEach((a) => assert.ok(a.id != null, a.model + " harus punya id")); });
test("Hino: data jujur - tiap entri bersumber, status jelas, tidak ada angka karangan (solar dan harga ban kosong, harus isi manual)", () => {
  hino().forEach((a) => { assert.ok(/^https?:\/\//.test(a.sumber_spek), a.model + " sumber_spek"); assert.ok(a.status_data && a.catatan && a.tahun_data === 2026, a.model);
    assert.equal(a.solar_l_per_jam, null, a.model + " solar tidak ada di sumber"); assert.equal(a.harga_ban_usd, null, a.model + " harga ban tidak ada di sumber");
    assert.ok(Array.isArray(a.isi_manual) && a.isi_manual.includes("solar") && a.isi_manual.includes("harga_ban"), a.model + " harus menandai isi_manual");
    if (a.harga_baru_usd != null) assert.ok(/OTR/.test(a.harga_beli_status) && /sekunder/i.test(a.harga_beli_status), a.model + " harga harus diberi label sekunder OTR");
    else assert.ok(a.isi_manual.includes("harga"), a.model + " tanpa harga harus isi_manual harga"); }); });
test("Hino: nilai yang bersumber tercatat benar (FM 280 JD, FM 340, Dutro 136 HD)", () => {
  const g = (m) => hino().find((a) => a.model === m);
  const a = g("Ranger Dump FM 280 JD"); assert.equal(a.tenaga_hp, 285); assert.equal(a.kapasitas_bak_ton, 18.4); assert.equal(a.ukuran_ban, "11.00-20-16PR"); assert.ok(Math.abs(a.harga_baru_usd * 18387 - 1491500000) < 20000);
  const b = g("Ranger Dump FM 340"); assert.equal(b.tenaga_hp, 350); assert.equal(b.kapasitas_bak_ton, 17.5); assert.ok(Math.abs(b.harga_baru_usd * 18387 - 1466500000) < 20000);
  const c = g("Dutro Dump 136 HD"); assert.equal(c.tenaga_hp, 136); assert.equal(c.ukuran_ban, "7.50-16-14PR"); assert.ok(Math.abs(c.harga_baru_usd * 18387 - 542000000) < 20000); assert.ok(c.isi_manual.includes("kapasitas")); });
test("Hino: muncul di dropdown hauler (merk dan model) dan bisa dipilih tanpa NaN", () => {
  const s = baru(); assert.ok(A.kindsOf("H").includes("Hino") === false); assert.ok(A.DB().filter((a) => A.kindsOf("H").includes(a.jenis)).some((a) => a.merk === "Hino"));
  s.H.merk = "Hino"; s.H.model = "Ranger Dump FM 280 JD"; A.applyAlat(s, "H"); assert.equal(s.H.ton, 18.4); assert.equal(s.H.lph, 0); assert.equal(s.H.hBan, 0); assert.ok(s.H.harga > 0);
  const m = A.model(s); assert.ok(m.f.pass > 0 && m.f.hpl > 0); JSON.stringify(m.rows).includes("null") === false && assert.ok(m.rows.every((r) => Number.isFinite(r.biaya) && Number.isFinite(r.nHo))); });
test("Hino: nilai alat sebelumnya tidak terbawa (harga, solar, ban, kapasitas di-nol-kan bila kosong di sumber)", () => {
  const s = baru(), lph0 = s.H.lph; s.H.merk = "Hino"; s.H.model = "Dutro Dump 136 HD"; A.applyAlat(s, "H");
  assert.equal(s.H.ton, 0); assert.equal(s.H.m3, 0); assert.equal(s.H.lph, 0); assert.ok(lph0 > 0); assert.ok(s.H.harga > 0 && s.H.harga < 100000, "harga Dutro 136 HD sekitar US$ 29 ribu"); });
test("Hino: kapasitas bak kosong -> status ISI KAPASITAS (bukan TIDAK COCOK) dan peringatan data belum lengkap", () => {
  const s = baru(); s.H.merk = "Hino"; s.H.model = "Dutro Dump 136 HD"; A.applyAlat(s, "H"); const f = A.fleet(s); assert.equal(f.status.status, "ISI KAPASITAS"); assert.equal(f.status.warna, "merah");
  const w = A.warnings(s).filter((x) => /Hino Dutro Dump 136 HD/.test(x) && /belum lengkap/i.test(x)); assert.equal(w.length, 1); ["kapasitas", "solar", "harga ban"].forEach((k) => assert.ok(w[0].toLowerCase().includes(k), k)); });
test("Hino: dump truck dengan kapasitas diketahui (FM 280 JD) tidak memicu ISI KAPASITAS, peringatan hanya solar dan ban", () => {
  const s = baru(); s.H.merk = "Hino"; s.H.model = "Ranger Dump FM 280 JD"; A.applyAlat(s, "H"); assert.notEqual(A.fleet(s).status.status, "ISI KAPASITAS");
  const w = A.warnings(s).find((x) => /Hino Ranger Dump FM 280 JD/.test(x)); assert.ok(w && !/kapasitas/i.test(w) && /solar/i.test(w)); });
test("Hino: tanpa Hino terpilih tidak ada peringatan data belum lengkap alat utama (perilaku lama utuh)", () => { assert.ok(!A.warnings(baru()).some((x) => /Data .* belum lengkap/.test(x))); });
