// Uji rumus murni (formulas.js). Jalankan: node --test tests/
const test = require("node:test"), assert = require("node:assert/strict");
const { FORMULAS: F } = require("../formulas.js");
const near = (a, b, d = 1e-3) => assert.ok(Math.abs(a - b) < d, `${a} != ${b}`);

test("02A: OB = Coal x SR (rumus, bukan ketikan)", () => { assert.equal(F.obPlan.fn(100000, 6), 600000); assert.equal(F.obPlan.fn(95000, 5.5), 522500); });
test("02A: Total Material = OB + Coal", () => assert.equal(F.totalMaterial.fn(600000, 100000), 700000));
test("02A: Sisa Cadangan = Cadangan Awal - Kumulatif Coal", () => { assert.equal(F.sisaCadangan.fn(1500000, 300000), 1200000); assert.equal(F.sisaCadangan.fn(100, 150), -50); });

test("02B: Pass = kapasitas hauler / bucket loader, dibulatkan ke bilangan bulat", () => { assert.equal(F.passLoader.fn(40, 5), 8); assert.equal(F.passLoader.fn(64.1, 6.7), 10); assert.equal(F.passLoader.fn(10, 0), 0); });
test("02B: Waktu Loading = Pass x 35 detik (menit)", () => near(F.waktuLoading.fn(8, 35), 280 / 60));
test("02B: Cycle Time = loading + jalan + buang + balik", () => {
  const loading = 8 * 35 / 60, jalan = 2.5 / 22 * 60, balik = 2.5 / 32 * 60;
  near(F.cycleTime.fn(8, 35, 2.5, 22, 32, 2.5, 0), loading + jalan + 2.5 + balik); });
test("02B: Hauler per Loader = Cycle Time / Waktu Loading", () => near(F.haulerPerLoader.fn(18.67, 4.6667), 4.0, 0.01));
test("02B: Status PAS / BOROS / TIDAK COCOK sesuai aturan Pass", () => {
  const s = (p) => F.statusPass.fn(p);
  for (const p of [5, 6, 9]) assert.deepEqual(s(p), { status: "PAS", warna: "hijau" });
  for (const p of [10, 11, 12]) assert.deepEqual(s(p), { status: "BOROS", warna: "kuning" });
  for (const p of [0, 3, 13, 20]) assert.deepEqual(s(p), { status: "TIDAK COCOK", warna: "merah" });
  assert.deepEqual(s(4), { status: "KURANG PAS", warna: "kuning" }); });
test("02B: Dump Truck = Excavator x Hauler per Loader, dibulatkan ke atas", () => { assert.equal(F.dumpTruckButuh.fn(4, 3.5), 14); assert.equal(F.dumpTruckButuh.fn(4, 3.51), 15); assert.equal(F.dumpTruckButuh.fn(0, 3.5), 0); });
test("02B: Excavator = ROUNDUP(volume / (produktivitas x jam kerja))", () => { assert.equal(F.kebutuhanUnit.fn(700000, 389, 450), 4); assert.equal(F.kebutuhanUnit.fn(600000, 389, 450), 4); assert.equal(F.kebutuhanUnit.fn(800000, 389, 450), 5); });

test("02C: Grader/Water Truck/Compactor dari panjang jalan", () => {
  assert.equal(F.grader.fn(5), 3); assert.equal(F.grader.fn(4), 2);
  assert.equal(F.waterTruck.fn(5), 4); assert.equal(F.waterTruck.fn(3), 2); assert.equal(F.waterTruck.fn(4.5), 3);
  assert.equal(F.compactor.fn(5), 2); assert.equal(F.compactor.fn(6), 2); assert.equal(F.compactor.fn(6.1), 3); });
test("02C: Dozer Support per 100.000 bcm OB", () => { assert.equal(F.dozerSupport.fn(700000), 7); assert.equal(F.dozerSupport.fn(700001), 8); });
test("02C: Pompa Dewatering = CEILING(luas/2) + CEILING(hari hujan/5)", () => { assert.equal(F.pompaDewatering.fn(20, 15), 13); assert.equal(F.pompaDewatering.fn(20, 0), 10); assert.equal(F.pompaDewatering.fn(21, 6), 11 + 2); });
test("02C: Wheel Loader tetap 2 unit", () => assert.equal(F.wheelLoader.fn(), 2));
test("02C: Fuel Truck 1 per 15 alat utama, Service Truck 1 per 20", () => {
  assert.equal(F.fuelTruck.fn(15), 1); assert.equal(F.fuelTruck.fn(16), 2); assert.equal(F.serviceTruck.fn(20), 1); assert.equal(F.serviceTruck.fn(21), 2); });
test("02C: Light Vehicle = CEILING(karyawan/10)", () => { assert.equal(F.lightVehicle.fn(95), 10); assert.equal(F.lightVehicle.fn(101), 11); });
test("02C: peringatan pompa dan water truck", () => {
  assert.equal(F.alertPompa.fn(5, 13), "PIT BERISIKO BANJIR, TAMBAH POMPA"); assert.equal(F.alertPompa.fn(13, 13), null);
  assert.equal(F.alertWaterTruck.fn(2, 4), "JALAN BERDEBU, RISIKO KECELAKAAN"); assert.equal(F.alertWaterTruck.fn(4, 4), null); });
test("Setiap rumus baru punya penjelasan untuk popup klik angka", () => {
  for (const k of ["obPlan", "totalMaterial", "sisaCadangan", "passLoader", "waktuLoading", "haulerPerLoader", "statusPass", "dumpTruckButuh", "grader", "waterTruck", "dozerSupport", "compactor", "pompaDewatering", "wheelLoader", "fuelTruck", "serviceTruck", "lightVehicle"]) {
    assert.ok(F[k], k + " belum ada"); for (const f of ["nama", "rumus_teks", "alasan", "asal_angka", "referensi"]) assert.ok(F[k][f], `${k}.${f} kosong`); } });

test("Biaya alat support per bulan = unit x biaya per jam x jam kerja", () => { assert.equal(F.biayaSupport.fn(3, 500000, 450), 675000000); assert.equal(F.biayaSupport.fn(0, 500000, 450), 0);
  for (const f of ["nama", "rumus_teks", "alasan", "asal_angka", "referensi"]) assert.ok(F.biayaSupport[f], f); });
