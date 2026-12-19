/* app.js - Budget Site Tambang Batubara Open Pit (Create by JIM). Rumus dari formulas.js (sama dgn budget.py). */
const FM = FORMULAS, KEY = "bstbop_v2", J = (o) => JSON.parse(JSON.stringify(o));
const BI = (k, d = null) => { const x = typeof DATA_BIAYA !== "undefined" && DATA_BIAYA.find((i) => i.key === k); return x && x.nilai != null ? x.nilai : d; };
const FIX = ["fx_staf", "fx_mess", "fx_survey", "fx_k3", "fx_jalan", "fx_lain"].reduce((a, k) => a + BI(k, 0), 0);
const DEF = {
  kurs: BI("kurs", 18387), solar: BI("solar_industri", 18450), bunga: BI("bunga", 8) / 100, pel: BI("pelumas_pct", 12) / 100, margin: BI("margin_sewa", 15) / 100,
  pph: BI("pph_badan", 22) / 100, ohd: BI("overhead_ho", 3) / 100, fixed: FIX, pa: 0.9, ua: 0.85, ef: 0.83, dens: 2.2, densBB: 1.3, tarifOB: BI("tarif_ob", 43500), tarifBB: BI("tarif_coal", 44500),
  own: { Lo: 0, Ho: 0, Lb: 0, Hb: 0 },
  srBln: [6, 5.5, 5, 5, 4.5, 4.5, 4, 4, 5, 5, 5.5, 6], cadangan: 1500000,
  p: { jarakOB: 2.5, jarakCoal: 1.5, jalan: 5, luas: 20, jam: 450 }, sup: { hujan: 15, karyawan: 120, pompaAda: 0, wtAda: 0 },
  jamT: [540, 470, 500, 540, 570, 560, 585, 585, 560, 565, 525, 515],
  bb: [100000, 95000, 95000, 115000, 125000, 135000, 140000, 140000, 135000, 125000, 110000, 100000],
  L: { merk: "Komatsu", model: "PC1250", nama: "Komatsu PC1250", bucket: 6.7, ff: 0.85, sf: 0.8, ct: 35, harga: 1150000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 95, nBan: 0, hBan: 0, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  H: { merk: "Caterpillar", model: "777", ton: 91.7, m3: 64.1, sf: 0.8, jarak: 2500, vIsi: 22, vKosong: 32, spot: 2.5, antri: 0, pass: 10,
    harga: 900000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 62, nBan: 6, hBan: 7500, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  Lb: { merk: "Komatsu", model: "PC650", nama: "Komatsu PC650", bucket: 4.5, ff: 0.8, sf: 0.75, ct: 35, harga: 650000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 60, nBan: 0, hBan: 0, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  Hb: { merk: "Komatsu", model: "HD465", nama: "Komatsu HD465", ton: 55, m3: 35, sf: 0.75, jarak: 1500, vIsi: 25, vKosong: 35, spot: 2.5, antri: 0, pass: 10, harga: 450000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 38, nBan: 6, hBan: 4500, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  baru: [], appr: { pm: false, ho: false }, ak: { unit: 12, pa: 0.85, ua: 0.8, prod: 95, total: 0 }, cmp: []
};
const estNote = (s) => { const st = ["L", "H", "Lb", "Hb"].map((t) => s[t].hStat).filter(Boolean), tu = st.some((x) => /turunan/i.test(x)), se = st.some((x) => /sekunder/i.test(x));
  return tu || se ? `<p class="note"><b>HARGA BELI = ESTIMASI.</b> ${tu ? "Sebagian dihitung dari tenaga alat (hp) × sekitar US$ 1.237 per hp, acuannya 3 harga pasar excavator; rentang minimum-maksimum lebar dan BUKAN harga pasar atau harga pabrikan. " : ""}${se ? "Sebagian dari sumber sekunder (artikel pasar), bukan harga pabrikan. " : ""}Ganti dengan penawaran dealer (Trakindo, United Tractors, dll.) di Parameter biaya sebelum dipakai untuk keputusan beli.</p>` : ""; };
const hbf = (a) => a.harga_baru_usd ?? (a.harga_beli_min_usd != null && a.harga_beli_max_usd != null ? (a.harga_beli_min_usd + a.harga_beli_max_usd) / 2 : null);
function applyAlat(o, t) {
  const x = o[t], a = DATA_ALAT.concat(o.baru || []).find((e) => e.merk === x.merk && e.model === x.model); if (!a) return;
  const ld = t === "L" || t === "Lb", set = (k, v) => { if (v != null) x[k] = v; };
  x.nama = a.merk + " " + a.model;
  if (ld) set("bucket", a.kapasitas_bucket_m3); else { x.ton = a.kapasitas_bak_ton ?? 0; x.m3 = a.kapasitas_bak_m3 ?? 0; }
  set("lph", a.solar_l_per_jam); set("harga", hbf(a) ?? a.harga_contoh_usd); set("umur", a.umur_ekonomis_tahun); set("jam", a.jam_per_tahun);
  set("nBan", a.jumlah_ban); set("uBan", a.umur_ban_jam); set("hBan", a.harga_ban_usd); set("gaji", a.gaji_operator_bln);
  x.manual = a.isi_manual || []; if (x.manual.includes("solar")) x.lph = 0; if (x.manual.includes("harga_ban")) x.hBan = 0; if (x.manual.includes("harga")) x.harga = 0;
  x.dummy = hbf(a) == null && !x.manual.includes("harga"); x.hStat = a.harga_beli_status ?? null; x.hMin = a.harga_beli_min_usd ?? null; x.hMax = a.harga_beli_max_usd ?? null;
}
const kindsOf = (t) => (t === "L" || t === "Lb" ? ["Excavator", "Wheel Loader"] : ["Hauler/Dump Truck"]);
["L", "H", "Lb", "Hb"].forEach((t) => applyAlat(DEF, t));
/* Alat support: [kunci, nama, jenis di database alat, jumlah operator]. Alat tanpa data (compactor, fuel truck, service truck, light vehicle) TIDAK diberi harga karangan: harga 0 = isi manual. */
const SUP = [["dozerSupport", "Dozer Support", "Dozer", 2], ["grader", "Grader", "Grader", 2], ["waterTruck", "Water Truck", "Water Truck", 2], ["compactor", "Compactor", "Compactor", 2], ["pompa", "Pompa Dewatering", "Pompa", 0],
  ["wheelLoader", "Wheel Loader", "Wheel Loader", 2], ["fuelTruck", "Fuel Truck", "Fuel Truck", 1], ["serviceTruck", "Service Truck", "Service Truck", 1], ["lightVehicle", "Light Vehicle", null, 1]];
const dataAda = (a) => (hbf(a) ?? a.harga_contoh_usd) != null && a.solar_l_per_jam != null;
function fillSup(x, a) {
  x.merk = a.merk; x.model = a.model; x.nama = a.merk + " " + a.model; x.harga = hbf(a) ?? a.harga_contoh_usd ?? 0; x.lph = a.solar_l_per_jam ?? 0;
  [["umur", "umur_ekonomis_tahun"], ["jam", "jam_per_tahun"], ["nBan", "jumlah_ban"], ["uBan", "umur_ban_jam"], ["hBan", "harga_ban_usd"], ["gaji", "gaji_operator_bln"]].forEach(([k, f]) => { if (a[f] != null) x[k] = a[f]; });
}
DEF.sp = {}; SUP.forEach(([key, label, jenis, nOpr]) => { const x = { label, jenis, merk: "", model: "", nama: label, harga: 0, umur: 5, jam: 4000, sisa: 0.2, asr: 0.02, lph: 0, nBan: 0, hBan: 0, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr };
  const a = jenis && DATA_ALAT.find((e) => e.jenis === jenis && dataAda(e)); if (a) fillSup(x, a); DEF.sp[key] = x; });
let S = J(DEF);
try { let t = JSON.parse(localStorage.getItem(KEY));
  if (!t) { t = JSON.parse(localStorage.getItem("bstbop_v1")); if (t) { ["sr", "srAuto", "ob"].forEach((k) => delete t[k]); ["L", "Lb"].forEach((k) => { if (t[k]) t[k].ct = 35; }); ["H", "Hb"].forEach((k) => { if (t[k]) t[k].antri = 0; }); } }
  if (t) { S = Object.assign(J(DEF), t); S.p = Object.assign({}, DEF.p, t.p); S.sup = Object.assign({}, DEF.sup, t.sup); S.sp = {}; Object.keys(DEF.sp).forEach((k) => { S.sp[k] = Object.assign({}, DEF.sp[k], (t.sp || {})[k]); }); if (!Array.isArray(S.srBln) || S.srBln.length !== 12) S.srBln = J(DEF.srBln); } } catch (e) {}
syncJarak(S);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

function cost(a, s) {
  const h = a.harga * s.kurs, d = FM.depresiasi.fn(h, a.sisa, a.umur, a.jam), b = FM.bunga.fn(h, a.sisa, a.umur, a.jam, s.bunga),
    as = FM.asuransi.fn(h, a.sisa, a.umur, a.jam, a.asr), own = FM.totalOwning.fn(d, b, as), so = FM.solar.fn(a.lph, s.solar),
    pl = FM.pelumas.fn(so, s.pel), bn = FM.ban.fn(a.nBan, a.hBan, s.kurs, a.uBan), rep = FM.perbaikan.fn(d, a.fRep),
    op = FM.operator.fn(a.gaji, a.nOpr, a.jam), opr = FM.totalOperating.fn(so, pl, bn, rep, op);
  return { d, b, as, own, so, pl, bn, rep, op, opr, tot: own + opr, sewa: FM.tarifSewa.fn(own, opr, s.margin) };
}
function syncJarak(s) { s.H.jarak = s.p.jarakOB * 1000; s.Hb.jarak = s.p.jarakCoal * 1000; }
function fleet(s, H = s.H, L = s.L, dens = s.dens) {
  const pl = FM.prodLoader.fn(L.bucket, L.ff, L.sf, L.ct, s.ef), pay = H.ton > 0 && H.m3 > 0 ? Math.min(bagi(H.ton, dens), H.m3 * H.sf) : H.ton > 0 ? bagi(H.ton, dens) : H.m3 > 0 ? H.m3 * H.sf : 0, cap = H.m3 > 0 ? H.m3 : bagi(bagi(H.ton, dens), H.sf),
    pass = FM.passLoader.fn(cap, L.bucket), loadMin = FM.waktuLoading.fn(pass, L.ct), cyc = FM.cycleTime.fn(pass, L.ct, H.jarak / 1000, H.vIsi, H.vKosong, H.spot, H.antri),
    ph = FM.prodHauler.fn(pay, cyc, s.ef), hpl = FM.haulerPerLoader.fn(cyc, loadMin), nH = _ce(hpl);
  return { pl, pay, cap, pass, loadMin, cyc, ph, hpl, status: cap > 0 ? FM.statusPass.fn(pass) : { status: "ISI KAPASITAS", warna: "merah" }, ideal: bagi(pl, ph), nH, mf: bagi(nH * loadMin, cyc) };
}
const obAt = (s, i) => FM.obPlan.fn(s.bb[i], s.srBln[i]);
function model(s) {
  syncJarak(s);
  const f = fleet(s), fb = fleet(s, s.Hb, s.Lb, s.densBB), cL = cost(s.L, s), cH = cost(s.H, s), cLb = cost(s.Lb, s), cHb = cost(s.Hb, s), rows = [], jam = s.p.jam; let kum = 0;
  const pre = []; for (let m = 0; m < 12; m++) { const ob = obAt(s, m), bb = s.bb[m], bbB = bagi(bb, s.densBB), nLo = FM.kebutuhanUnit.fn(ob, f.pl, jam), nLb = FM.kebutuhanUnit.fn(bbB, fb.pl, jam);
    pre.push({ ob, bb, bbB, nLo, nHo: FM.dumpTruckButuh.fn(nLo, f.hpl), nLb, nHb: FM.dumpTruckButuh.fn(nLb, fb.hpl) }); }
  const peakOB = Math.max(...pre.map((p) => p.ob)), alatUtama = Math.max(...pre.map((p) => p.nLo + p.nHo + p.nLb + p.nHb));
  const supItems = supportItems(s, peakOB, alatUtama).map((x) => { const sp = s.sp[x.key], ok = sp.harga > 0, c = cost(sp, s), rpJam = ok ? c.tot : 0; return { ...x, ok, c, rpJam, rpBln: FM.biayaSupport.fn(x.butuh, rpJam, jam) }; }), bSup = supItems.reduce((a, x) => a + x.rpBln, 0);
  for (let m = 0; m < 12; m++) {
    const { ob, bb, bbB, nLo, nHo, nLb, nHb } = pre[m],
      bOB = (nLo * cL.tot + nHo * cH.tot) * jam, bBB = (nLb * cLb.tot + nHb * cHb.tot) * jam, biaya = bOB + bBB + bSup + s.fixed,
      rev = FM.revenue.fn(ob, s.tarifOB, bb, s.tarifBB), gp = FM.grossProfit.fn(rev, biaya), oh = FM.overhead.fn(rev, s.ohd), tax = FM.pajak.fn(gp - oh, s.pph),
      solarL = (nLo * s.L.lph + nHo * s.H.lph + nLb * s.Lb.lph + nHb * s.Hb.lph) * jam;
    kum += bb;
    rows.push({ m: m + 1, jam, ob, bb, bbB, vol: ob + bbB, sr: FM.stripping.fn(ob, bb), totMat: FM.totalMaterial.fn(ob, bb), kum, sisa: FM.sisaCadangan.fn(s.cadangan, kum), nLo, nHo, nLb, nHb, fO: FM.fleetPit.fn(nLo, nHo), fB: FM.fleetPit.fn(nLb, nHb),
      uLo: bagi(ob, nLo * f.pl * jam), uHo: bagi(ob, nHo * f.ph * jam), uLb: bagi(bbB, nLb * fb.pl * jam), uHb: bagi(bbB, nHb * fb.ph * jam),
      bOB, bBB, bSup, biaya, rev, gp, oh, tax, ln: FM.labaBersih.fn(gp, oh, tax), solarL });
  }
  const T = (k) => rows.reduce((a, r) => a + r[k], 0), obT = T("ob"), bbT = T("bb"), vol = T("vol"), biaya = T("biaya"), sr = FM.stripping.fn(obT, bbT),
    perBcmOB = bagi(T("bOB"), obT), perTonBB = bagi(T("bBB"), bbT);
  return { f, fb, cL, cH, cLb, cHb, rows, obT, bbT, vol, biaya, rev: T("rev"), gp: T("gp"), ln: T("ln"), sr, perBcmOB, perTonBB, perTonFull: FM.biayaTonBB.fn(perTonBB, sr, perBcmOB),
    perBcm: bagi(biaya, vol), solarBcm: bagi(T("solarL"), vol), nHavg: T("nHo") / 12, jamAvg: T("jam") / 12, peakOB, supItems, bSup };
}
/* 02C Alat Support: semua dihitung dari input 02B (jalan, luas pit) dan hasil 02A/02B (OB puncak, alat utama) */
function supportItems(s, pk, au) {
  const jl = s.p.jalan, lu = s.p.luas, hj = s.sup.hujan, kr = s.sup.karyawan,
    it = (key, fm, nama, butuh, rumus) => ({ key, fm, nama, butuh, rumus }),
    items = [it("grader", "grader", "Grader", FM.grader.fn(jl), `CEILING(${fmt(jl, 1)} ÷ 2 km)`), it("waterTruck", "waterTruck", "Water Truck", FM.waterTruck.fn(jl), `CEILING(${fmt(jl, 1)} ÷ 1,5 km)`),
      it("dozerSupport", "dozerSupport", "Dozer Support", FM.dozerSupport.fn(pk), `CEILING(${fmt(pk)} bcm ÷ 100.000)`), it("compactor", "compactor", "Compactor", FM.compactor.fn(jl), `CEILING(${fmt(jl, 1)} ÷ 3 km)`),
      it("pompa", "pompaDewatering", "Pompa Dewatering", FM.pompaDewatering.fn(lu, hj), `CEILING(${fmt(lu, 1)} Ha ÷ 2) + CEILING(${fmt(hj)} hari ÷ 5)`), it("wheelLoader", "wheelLoader", "Wheel Loader", FM.wheelLoader.fn(), "2 unit tetap (1 stockpile, 1 crusher)"),
      it("fuelTruck", "fuelTruck", "Fuel Truck", FM.fuelTruck.fn(au), `CEILING(${au} alat utama ÷ 15)`), it("serviceTruck", "serviceTruck", "Service Truck", FM.serviceTruck.fn(au), `CEILING(${au} alat utama ÷ 20)`),
      it("lightVehicle", "lightVehicle", "Light Vehicle", FM.lightVehicle.fn(kr), `CEILING(${fmt(kr)} karyawan ÷ 10)`)];
  return items;
}
function support(s, m) {
  const pk = m.peakOB, au = unitMax(m), items = supportItems(s, pk, au),
    g = (k) => items.find((x) => x.key === k).butuh, alerts = [FM.alertPompa.fn(s.sup.pompaAda, g("pompa")), FM.alertWaterTruck.fn(s.sup.wtAda, g("waterTruck"))].filter(Boolean);
  return { items, alerts, peakOB: pk, alatUtama: au, pompa: g("pompa"), wt: g("waterTruck"), total: items.reduce((a, x) => a + x.butuh, 0) };
}
function newCtx(s, m, f, Lx, r) {
  const u = support(s, m);
  return { coal1: r.bb, sr1: r.sr, obPlan1: r.ob, cadangan: s.cadangan, kum1: r.kum, kapHauler: f.cap, bucketL: Lx.bucket, passVal: f.pass, loadMin: f.loadMin, cycleMin: f.cyc, hpl: f.hpl,
    jalan: s.p.jalan, luas: s.p.luas, hujan: s.sup.hujan, karyawan: s.sup.karyawan, peakOB: m.peakOB, alatUtama: u.alatUtama, pompaAda: s.sup.pompaAda, pompaButuh: u.pompa, wtAda: s.sup.wtAda, wtButuh: u.wt, supBln: m.bSup, jamKerja: s.p.jam };
}
const hm = (a, k) => (a.isi_manual || []).includes(k);
function compare(s, a) {
  const H = Object.assign({}, s.H, { ton: a.kapasitas_bak_ton ?? 0, m3: a.kapasitas_bak_m3 ?? 0, lph: hm(a, "solar") ? 0 : a.solar_l_per_jam ?? s.H.lph, harga: hm(a, "harga") ? 0 : hbf(a) ?? a.harga_contoh_usd ?? s.H.harga,
    nBan: a.jumlah_ban ?? s.H.nBan, uBan: a.umur_ban_jam ?? s.H.uBan, hBan: hm(a, "harga_ban") ? 0 : a.harga_ban_usd ?? s.H.hBan }), f = fleet(s, H), c = cost(H, s);
  return { nama: a.merk + " " + a.model, ph: f.ph, tot: c.tot, perBcm: bagi(c.tot, f.ph), solarBcm: bagi(H.lph, f.ph), dummy: hbf(a) == null };
}
const DB = () => DATA_ALAT.concat(S.baru);
function ctx(s, w) {
  const cb = w === "Lb" || w === "Hb", a = { L: s.L, H: s.H, Lb: s.Lb, Hb: s.Hb }[w] || s.H, Lx = cb ? s.Lb : s.L, Hx = cb ? s.Hb : s.H, m = model(s), f = cb ? m.fb : m.f, r = m.rows[0];
  return { harga: a.harga, kurs: s.kurs, sisa: a.sisa, umur: a.umur, jam: a.jam, bunga: s.bunga, asuransi: a.asr, konsumsiSolar: a.lph, hargaSolar: s.solar, pelumas: s.pel,
    nBan: a.nBan, hargaBan: a.hBan, umurBan: a.uBan, faktorPerbaikan: a.fRep, gaji: a.gaji, nOperator: a.nOpr, margin: s.margin, bucket: Lx.bucket, ff: Lx.ff, sf: Lx.sf,
    ctLoader: Lx.ct, efLoader: s.ef, densitas: cb ? s.densBB : s.dens, payloadBcm: f.pay, jarak: Hx.jarak, vIsi: Hx.vIsi, vKosong: Hx.vKosong, spot: Hx.spot, antri: Hx.antri, pass: f.pass,
    prodHauler: f.ph, prodLoader: f.pl, haulerBulat: f.nH, jamTersedia: s.jamT[0], PA: s.pa, UA: s.ua, jamRusak: s.jamT[0] * (1 - s.pa), volume: m.obT,
    tarif: s.tarifOB, overheadPct: s.ohd, pajakPct: s.pph, obTotal: m.obT, bbTotal: m.bbT, srAvg: m.sr, vol1: cb ? r.bbB : r.ob, plOB: f.pl, jamEf1: r.jam,
    nL1: cb ? r.nLb : r.nLo, nH1: cb ? r.nHb : r.nHo, perBcmOB: m.perBcmOB, perTonBB: m.perTonBB, ...bsCtx(s, m, w), ...newCtx(s, m, f, Lx, r) };
}
function warnings(s) {
  const w = [], m = model(s), mx = (k) => Math.max(...m.rows.map((r) => r[k]));
  if (s.pa > 1 || s.pa <= 0) w.push("Ketersediaan fisik alat harus antara 0 dan 100%."); if (s.ua > 1 || s.ua <= 0) w.push("Pemanfaatan alat harus antara 0 dan 100%.");
  if (s.L.ff > 1 || s.Lb.ff > 1) w.push("Faktor pengisian bucket lebih dari 1 tidak wajar."); if (s.L.sf > 1 || s.Lb.sf > 1) w.push("Faktor pengembangan material lebih dari 1 tidak wajar.");
  if (s.kurs <= 0 || s.solar <= 0) w.push("Kurs / harga solar harus > 0.");
  if (s.srBln.some((v) => v < 0)) w.push("SR per bulan tidak boleh negatif."); if (s.p.jam <= 0) w.push("Jam kerja efektif per bulan harus lebih dari 0.");
  if (m.sr > 15) w.push("SR rata-rata " + fmt(m.sr, 2) + " bcm/ton tinggi: periksa rencana tambang.");
  [["Lo", "nLo", "loader OB"], ["Ho", "nHo", "hauler OB"], ["Lb", "nLb", "loader batubara"], ["Hb", "nHb", "hauler batubara"]].forEach(([o, k, n]) => { if (s.own[o] > 0 && mx(k) < Infinity && mx(k) > s.own[o]) w.push(`Unit ${n} dimiliki ${s.own[o]}, kebutuhan puncak ${mx(k)}.`); });
  if (m.gp < 0) w.push("Laba kotor tahunan NEGATIF: biaya lebih besar dari pendapatan pada input saat ini.");
  if (m.f.mf > 1.3 || m.fb.mf > 1.3) w.push("Faktor kecocokan alat lebih dari 1,3: hauler terlalu banyak (antri).");
  if (m.rows.some((r) => r.sisa < 0)) w.push("Cadangan awal tidak cukup: kumulatif Coal melebihi cadangan awal (lihat Sisa Cadangan di 02A).");
  support(s, m).alerts.forEach((x) => w.push(x));
  const NM = { kapasitas: "kapasitas bak", solar: "solar (liter/jam)", harga_ban: "harga ban", harga: "harga beli" };
  ["L", "H", "Lb", "Hb"].forEach((t) => { const x = s[t], k = (x.manual || []).filter((n) => (n === "kapasitas" ? !(x.ton > 0 || x.m3 > 0) : n === "solar" ? !(x.lph > 0) : n === "harga_ban" ? !(x.hBan > 0) : !(x.harga > 0)));
    if (k.length) w.push("Data " + x.nama + " belum lengkap: isi " + k.map((n) => NM[n]).join(", ") + " (02B Ubah spesifikasi dan 03 Parameter biaya). Sementara dihitung 0."); });
  const kosong = Object.values(s.sp).filter((x) => !(x.harga > 0)).map((x) => x.label);
  if (kosong.length) w.push("Biaya alat support belum diisi untuk: " + kosong.join(", ") + ". Biayanya dihitung Rp 0 di 03 sampai 05 sampai harga dan solarnya diisi di 02C.");
  return w;
}
const R = (k, v, w = "H") => `<b class="num" data-f="${k}" data-w="${w}">${v}</b>`;
const inp = (l, p, st = "any") => { const v = p.split(".").reduce((o, k) => o[k], S); return `<label>${l}<input type="number" step="${st}" data-p="${p}" value="${v}"></label>`; };
const tbl = (h, r) => `<div class="sc"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
function bars(lab, ser, col, names, fv) {
  fv = fv || ((v) => (Math.abs(v) >= 1e9 ? fmt(v / 1e9, 1) + " M" : Math.abs(v) >= 1e6 ? fmt(v / 1e6, 0) + " jt" : Math.abs(v) >= 1e4 ? fmt(v / 1e3, 0) + " rb" : fmt(v, v % 1 ? 1 : 0)));
  const n = ser.length, bw = 26, sw = Math.max(n * bw + 14, ...lab.map((l) => l.length * 7 + 8)), all = ser.flat(), mx = Math.max(1, ...all), mn = Math.min(0, ...all), W = Math.max(320, lab.length * sw), T = 22, Hh = 160, y = (v) => T + (mx - v) / (mx - mn || 1) * Hh;
  let o = `<svg viewBox="0 0 ${W} ${T + Hh + 26}" width="${W}" role="img">`;
  lab.forEach((l, i) => { ser.forEach((s, j) => { const v = s[i], x = i * sw + 6 + j * bw, t = y(Math.max(v, 0)), h = Math.max(1, Math.abs(y(v) - y(0)));
    o += `<rect x="${x}" y="${t}" width="${bw - 2}" height="${h}" fill="${col[j]}"/><text x="${x + (bw - 2) / 2}" y="${t - 4}" font-size="11" font-weight="700" text-anchor="middle" fill="#000">${fv(v)}</text>`; });
    o += `<text x="${i * sw + 6}" y="${T + Hh + 19}" font-size="12">${l}</text>`; });
  const lg = names ? `<p class="lg">${names.map((x, j) => `<span><i style="background:${col[j]}"></i>${x}</span>`).join("")}</p>` : "";
  return `<div class="sc">${lg}${o}</svg></div>`;
}
const m0 = () => model(S);
const sup03 = (m) => `<section><h2>Biaya alat support (Rp/jam)</h2><p class="note">Alat support memakai rumus biaya yang sama dengan loader dan hauler. Alat tanpa data di database (compactor, fuel truck, service truck, light vehicle) tampil "isi manual" dan dihitung Rp 0 sampai harganya diisi di 02C.</p>${tbl(["Alat", "Unit", "Kepemilikan / jam", "Operasi / jam", "Total / jam", "Per bulan"], [...m.supItems.map((x) => [x.nama, x.butuh, x.ok ? rp(x.c.own) : "-", x.ok ? rp(x.c.opr) : "-", x.ok ? rp(x.c.tot) : "<b class=neg>isi manual</b>", rp(x.rpBln)]), ["<b>Total alat support</b>", m.supItems.reduce((q, x) => q + x.butuh, 0), "", "", "", "<b>" + rp(m.bSup) + "</b>"]])}</section>`;
const pick = (t) => { const x = S[t], list = DB().filter((a) => kindsOf(t).includes(a.jenis)), ms = [...new Set(list.map((a) => a.merk))], mo = list.filter((a) => a.merk === x.merk);
  return `<label>Merk<select data-sel="${t}" data-k="merk">${ms.map((m) => `<option ${m == x.merk ? "selected" : ""}>${m}</option>`).join("")}</select></label><label>Model<select data-sel="${t}" data-k="model">${mo.map((a) => `<option ${a.model == x.model ? "selected" : ""}>${a.model}</option>`).join("")}</select></label>`; };
const LBL = {
  kurs: "Kurs Rp/USD", solar: "Harga solar (Rp/liter)", bunga: "Bunga per tahun", pel: "Pelumas (% dari biaya solar)", margin: "Margin tarif sewa",
  pph: "Pajak penghasilan badan", ohd: "Biaya umum kantor pusat (% dari pendapatan)", fixed: "Biaya tetap site (Rp/bulan)", tarifOB: "Tarif OB (Rp/bcm)",
  tarifBB: "Tarif batubara (Rp/ton)", dens: "Densitas OB (ton/bcm)", densBB: "Densitas batubara (ton/bcm)",
  sr: "SR (bcm/ton)", pa: "Ketersediaan fisik alat", ua: "Pemanfaatan alat yang siap", ef: "Efisiensi kerja",
  ton: "Kapasitas muatan (ton)", m3: "Kapasitas bak terisi penuh (m³)", sf: "Faktor pengembangan material", jarak: "Jarak angkut satu arah (m)",
  vIsi: "Kecepatan rata-rata saat bermuatan (km/jam)", vKosong: "Kecepatan rata-rata saat kosong (km/jam)", spot: "Waktu manuver dan buang muatan (menit)",
  antri: "Waktu antri di titik muat (menit)", pass: "Jumlah pengisian bucket per hauler", bucket: "Kapasitas bucket (m³)", ff: "Faktor pengisian bucket", ct: "Waktu siklus loader (detik)",
  harga: "Harga alat baru (USD)", umur: "Umur ekonomis (tahun)", jam: "Jam operasi per tahun", sisa: "Nilai sisa (% dari harga)", asr: "Asuransi (% per tahun)",
  lph: "Konsumsi solar (liter/jam)", nBan: "Jumlah ban per unit", hBan: "Harga ban (USD/buah)", uBan: "Umur ban (jam)", fRep: "Faktor perbaikan (× depresiasi)",
  gaji: "Gaji dan tunjangan operator (Rp/bulan)", nOpr: "Jumlah operator per unit" };
const TABS = ["00 Panduan", "01 Dasar Proyek", "02A Plan Produksi", "02B Fleet Matching", "02C Alat Support", "03 Biaya Alat", "04 Biaya Aktivitas", "05 Finansial", "06 Approval", "07 Kontrol"];
let tab = 0;
const V = [
  () => `<section><h2>Panduan 7 Fase</h2><p><b>Singkatan:</b> SR = stripping ratio (bcm OB per ton batubara); OB = overburden.</p><p>Alur: 01 Dasar → 02A Plan Produksi → 02B Fleet Matching → 02C Alat Support → 03 Biaya Alat → 04 Aktivitas → 05 Finansial → 06 Approval → 07 Kontrol. Semua angka hasil <b>bisa diklik</b> (garis putus oranye) untuk melihat asal rumus, alasan, asal angka, dan contoh hitungan. Input otomatis tersimpan (LocalStorage).</p><p class="note">Default dari riset Anda (data_biaya.js): kurs JISDOR 10 Des 2026 Rp18.387, solar industri Rp18.450 (sumber agregator; pembanding retail Pertamina Dexlite Rp23.700 dan Dex Rp25.200, jadi cek kontrak pasokan site), overhead 3%, biaya tetap site Rp1,995 miliar/bulan. Harga alat, solar alat, ban, gaji operator, tarif kontrak masih nilai contoh Excel/asumsi: ganti dengan data site. Dua armada: OB dan batubara (masing-masing loader + hauler). Tiap bulan OB = Coal × SR (02A); jumlah excavator dan dump truck dihitung otomatis di 02B dari OB, Coal, dan jam kerja efektif per bulan.</p>
   <button data-act="xlsx">Ekspor Excel</button> <button data-act="pdf">Ekspor PDF</button> <label>Import Excel<input type="file" id="imp" accept=".xlsx"></label> <button data-act="reset">Reset ke Contoh</button></section>`,
  () => `<section><h2>01 Dasar Proyek</h2><div class="g">${["kurs", "solar", "bunga", "pel", "margin", "pph", "ohd", "fixed", "tarifOB", "tarifBB", "dens", "densBB"].map((k) => inp(LBL[k], k)).join("")}</div></section>
   <section><h2>Target produksi dan SR</h2><p class="note">Coal, SR per bulan, dan OB (= Coal × SR) sekarang diatur di <b>02A Plan Produksi</b>. Jam kerja efektif dan jarak angkut diatur di <b>02B Fleet Matching</b>.</p><button data-tab="2">Buka 02A Plan Produksi</button> <button data-tab="3">Buka 02B Fleet Matching</button></section>`,
  () => { const m = model(S), tot = (k) => m.rows.reduce((a, r) => a + r[k], 0), lab = m.rows.map((r) => "Bulan " + r.m), cell = (p, v) => `<input type="number" step="any" inputmode="decimal" data-p="${p}" value="${v}">`;
    return `<section><h2>02A Plan Produksi (12 bulan)</h2><div class="g">${inp("Cadangan awal (ton)", "cadangan")}</div>
     ${tbl(["Bulan", "SR (bcm/ton)", "Coal (ton)", "OB (bcm)", "Total Material", "Sisa Cadangan (ton)"], [...m.rows.map((r, i) => ["Bulan " + r.m, cell("srBln." + i, S.srBln[i]), cell("bb." + i, S.bb[i]), R("obPlan", fmt(r.ob)), R("totalMaterial", fmt(r.totMat)), R("sisaCadangan", r.sisa < 0 ? "<span class=neg>" + fmt(r.sisa) + "</span>" : fmt(r.sisa))]),
       ["<b>Total</b>", "<b>" + fmt(m.sr, 2) + "</b> rata-rata", "<b>" + fmt(tot("bb")) + "</b>", "<b>" + fmt(tot("ob")) + "</b>", "<b>" + fmt(tot("totMat")) + "</b>", "<b>" + fmt(m.rows[11].sisa) + "</b>"]])}
     <p class="note">Ketik hanya SR dan Coal. OB dihitung otomatis (Coal × SR) dan tidak bisa diketik. Mengubah SR langsung mengubah OB, kebutuhan alat (02B), biaya (03 dan 04), serta laba (05). Total Material menjumlahkan OB (bcm) dan Coal (ton) apa adanya. Klik angka untuk melihat rumusnya.</p></section>
   <section><h2>OB dibanding Coal per bulan</h2>${bars(lab, [m.rows.map((r) => r.ob), m.rows.map((r) => r.bb)], ["#f57c00", "#111"], ["OB (bcm)", "Coal (ton)"])}</section>
   <section><h2>SR per bulan (bcm/ton)</h2>${bars(lab, [m.rows.map((r) => r.sr)], ["#f57c00"], ["SR"], (v) => fmt(v, 1))}</section>`; },
  () => { const m = model(S), f = m.f, fb = m.fb, db = DB(), pc = (v) => fmt(v * 100, 1) + "%", sb = (x) => `<span class="bdg ${x.warna}">${x.status}</span>`,
      selA = (t, k) => { const x = S[t], list = DB().filter((a) => kindsOf(t).includes(a.jenis)), ms = [...new Set(list.map((a) => a.merk))], mo = list.filter((a) => a.merk === x.merk), op = k === "merk" ? ms : mo.map((a) => a.model);
        return `<select data-sel="${t}" data-k="${k}">${op.map((o) => `<option ${o == x[k] ? "selected" : ""}>${o}</option>`).join("")}</select>`; },
      adv = (a, b) => `<h3>${a[0]}</h3><div class="g">${a[1].map((k) => inp(LBL[k], a[2] + "." + k)).join("")}</div><h3>${b[0]}</h3><div class="g">${b[1].map((k) => inp(LBL[k], b[2] + "." + k)).join("")}</div>`;
    return `<section><h2>02B Fleet Matching — Data lapangan</h2><div class="g">${inp("Jarak OB ke Disposal (km)", "p.jarakOB")}${inp("Jarak Coal ke Stockpile (km)", "p.jarakCoal")}${inp("Panjang Jalan Hauling (km)", "p.jalan")}${inp("Luas Pit Aktif (Ha)", "p.luas")}${inp("Jam Kerja Efektif / Bulan (jam)", "p.jam")}</div>
     <p class="note">Jam kerja efektif sudah memperhitungkan ketersediaan dan pemanfaatan alat; dipakai untuk menghitung jumlah alat dan biaya. Panjang jalan dan luas pit dipakai di 02C.</p></section>
    <section><h2>Tabel Fleet Matching</h2>${tbl(["Parameter", "OB (ke Disposal)", "Coal (ke Stockpile)"], [
      ["Loader: merk", selA("L", "merk"), selA("Lb", "merk")], ["Loader: model", selA("L", "model"), selA("Lb", "model")], ["Hauler: merk", selA("H", "merk"), selA("Hb", "merk")], ["Hauler: model", selA("H", "model"), selA("Hb", "model")],
      ["Bucket loader (m³)", fmt(S.L.bucket, 1), fmt(S.Lb.bucket, 1)], ["Kapasitas bak hauler (m³)", fmt(f.cap, 1), fmt(fb.cap, 1)],
      ["Pass (kali pengisian)", R("passLoader", f.pass, "L"), R("passLoader", fb.pass, "Lb")], ["Waktu Loading (menit)", R("waktuLoading", fmt(f.loadMin, 2), "L"), R("waktuLoading", fmt(fb.loadMin, 2), "Lb")],
      ["Waktu jalan bermuatan (menit)", fmt(bagi(S.H.jarak / 1000, S.H.vIsi) * 60, 2), fmt(bagi(S.Hb.jarak / 1000, S.Hb.vIsi) * 60, 2)], ["Waktu buang (menit)", fmt(S.H.spot, 2), fmt(S.Hb.spot, 2)],
      ["Waktu balik kosong (menit)", fmt(bagi(S.H.jarak / 1000, S.H.vKosong) * 60, 2), fmt(bagi(S.Hb.jarak / 1000, S.Hb.vKosong) * 60, 2)], ["Waktu antri (menit)", fmt(S.H.antri, 2), fmt(S.Hb.antri, 2)],
      ["<b>Cycle Time Hauler (menit)</b>", R("cycleTime", fmt(f.cyc, 2)), R("cycleTime", fmt(fb.cyc, 2), "Hb")], ["<b>Jumlah Hauler per Loader</b>", R("haulerPerLoader", fmt(f.hpl, 2)), R("haulerPerLoader", fmt(fb.hpl, 2), "Hb")],
      ["Produktivitas loader (bcm/jam)", R("prodLoader", fmt(f.pl, 1), "L"), R("prodLoader", fmt(fb.pl, 1), "Lb")], ["<b>Status</b>", R("statusPass", sb(f.status), "L"), R("statusPass", sb(fb.status), "Lb")]])}
     <p class="note">Status dari Pass: 5 sampai 9 = <span class="bdg hijau">PAS</span>, 10 sampai 12 = <span class="bdg kuning">BOROS</span>, di bawah 4 atau di atas 12 = <span class="bdg merah">TIDAK COCOK</span>. Pass 4 tidak ada di aturan awal, saya beri <span class="bdg kuning">KURANG PAS</span>. Bila kapasitas bak hauler kosong di database (beberapa Hino), statusnya <span class="bdg merah">ISI KAPASITAS</span>: isi kapasitas di Ubah spesifikasi. Pilih loader dari ${db.filter((a) => ["Excavator", "Wheel Loader"].includes(a.jenis)).length} model dan hauler dari ${db.filter((a) => a.jenis === "Hauler/Dump Truck").length} model di database alat (03).</p>
     <details><summary>Ubah spesifikasi, kecepatan, dan waktu siklus loader</summary>${adv(["OB: hauler", ["ton", "m3", "sf", "vIsi", "vKosong", "spot", "antri"], "H"], ["OB: loader", ["bucket", "ff", "sf", "ct"], "L"])}${adv(["Coal: hauler", ["ton", "m3", "sf", "vIsi", "vKosong", "spot", "antri"], "Hb"], ["Coal: loader", ["bucket", "ff", "sf", "ct"], "Lb"])}<h3>Faktor kerja</h3><div class="g">${["pa", "ua", "ef"].map((k) => inp(LBL[k], k)).join("")}</div></details>
     <button data-act="baru">Tambah Alat Baru</button></section>
    <section><h2>Kebutuhan Fleet Otomatis</h2>${tbl(["Bulan", "OB (bcm)", "Excavator OB", "Dump Truck OB", "Coal (bcm)", "Excavator Coal", "Dump Truck Coal", "Total alat"],
      [...m.rows.map((r) => [r.m, fmt(r.ob), R("kebutuhanUnit", r.nLo), R("dumpTruckButuh", r.nHo), fmt(r.bbB), R("kebutuhanUnit", r.nLb, "Lb"), R("dumpTruckButuh", r.nHb, "Hb"), r.nLo + r.nHo + r.nLb + r.nHb]),
        ["<b>Puncak</b>", "", "<b>" + Math.max(...m.rows.map((r) => r.nLo)) + "</b>", "<b>" + Math.max(...m.rows.map((r) => r.nHo)) + "</b>", "", "<b>" + Math.max(...m.rows.map((r) => r.nLb)) + "</b>", "<b>" + Math.max(...m.rows.map((r) => r.nHb)) + "</b>", "<b>" + unitMax(m) + "</b>"]])}
     <p class="note">Excavator = volume ÷ (produktivitas loader × ${fmt(S.p.jam)} jam), dibulatkan ke atas. Dump Truck = Excavator × Hauler per Loader, dibulatkan ke atas. Coal (ton) dibagi densitas ${S.densBB} ton/bcm agar satuannya sama dengan produktivitas. Hasil ini langsung dipakai di 03 Biaya Alat, 04 Biaya Aktivitas, dan 05 Finansial: tidak ada angka yang diketik manual. Beban loader OB: ${pc(m.rows[5].uLo)} (bulan 6).</p></section>
    <section><h2>Unit dimiliki (0 = tidak dibatasi)</h2><div class="g">${[["Lo", "Loader OB"], ["Ho", "Hauler OB"], ["Lb", "Loader batubara"], ["Hb", "Hauler batubara"]].map((x) => inp(x[1], "own." + x[0])).join("")}</div></section>
    <section><h2>Bandingkan Alat (pilih 2-3)</h2><div class="g">${db.map((a, i) => (a.jenis !== "Hauler/Dump Truck" ? "" : `<label><span><input type=checkbox data-cmp="${i}" ${S.cmp.includes(i) ? "checked" : ""}> ${a.merk} ${a.model}</span></label>`)).join("")}</div>${(() => { const r = S.cmp.filter((i) => db[i] && db[i].jenis === "Hauler/Dump Truck").map((i) => compare(S, db[i])); if (r.length < 2) return "<p class=note>Pilih minimal 2 alat.</p>"; const mn = Math.min(...r.map((x) => x.perBcm)); return tbl(["Alat", "Produktivitas (bcm/jam)", "Biaya per jam", "Biaya per bcm", "Solar (liter/bcm)", ""], r.map((x) => [x.nama, fmt(x.ph, 1), rp(x.tot), rp(x.perBcm), fmt(x.solarBcm, 3), (x.perBcm === mn ? "✔ paling murah" : "") + (x.dummy ? " (harga/solar contoh)" : "")])); })()}</section>`; },
  () => { const m = model(S), u = support(S, m), pct = (ada, butuh) => (ada < butuh ? `<b class="neg">KURANG ${butuh - ada}</b>` : "<b>CUKUP</b>");
    return `${u.alerts.map((a) => `<div class="alarm" role="alert">⚠ ${a}</div>`).join("")}
     <section><h2>02C Alat Support</h2><p class="note">Semua dihitung dari 02B dan 02A: panjang jalan hauling ${fmt(S.p.jalan, 1)} km, luas pit aktif ${fmt(S.p.luas, 1)} Ha, OB bulan puncak ${fmt(u.peakOB)} bcm, alat utama puncak ${u.alatUtama} unit. Ubah angka dasarnya di 02B.</p>
     <div class="g">${inp("Hari hujan per bulan", "sup.hujan")}${inp("Jumlah karyawan", "sup.karyawan")}${inp("Pompa dewatering tersedia (unit)", "sup.pompaAda")}${inp("Water truck tersedia (unit)", "sup.wtAda")}</div></section>
     <section>${tbl(["Alat", "Rumus", "Kebutuhan (unit)", "Tersedia"], [...u.items.map((x) => [x.nama, x.rumus, R(x.fm, x.butuh), x.key === "pompa" ? S.sup.pompaAda + " " + pct(S.sup.pompaAda, x.butuh) : x.key === "waterTruck" ? S.sup.wtAda + " " + pct(S.sup.wtAda, x.butuh) : "-"]), ["<b>Total alat support</b>", "", "<b>" + u.total + "</b>", ""]])}
     <p class="note">Peringatan merah muncul bila pompa atau water truck yang tersedia kurang dari kebutuhan. Isi jumlah yang Anda punya di kotak Tersedia.</p></section>
     <section><h2>Biaya alat support</h2>${tbl(["Alat", "Merk", "Model", "Kebutuhan (unit)", "Biaya per jam", "Biaya per bulan"], [...m.supItems.map((x) => { const sp = S.sp[x.key], L = sp.jenis ? DB().filter((a) => a.jenis === sp.jenis) : [], ms = [...new Set(L.map((a) => a.merk))], mo = L.filter((a) => a.merk === sp.merk).map((a) => a.model),
        sl = (k, op) => `<select data-ssel="${x.key}" data-k="${k}">${op.map((o) => `<option ${o == sp[k] ? "selected" : ""}>${o}</option>`).join("")}</select>`;
        return [x.nama, sp.jenis ? sl("merk", ms) : "isi manual", sp.jenis ? sl("model", mo) : "isi manual", x.butuh, x.ok ? R("biayaSupport", rp(x.rpJam)) : "<b class=neg>isi manual</b>", R("biayaSupport", rp(x.rpBln))]; }),
      ["<b>Total alat support</b>", "", "", "", "", "<b>" + rp(m.bSup) + "</b>"]])}
     <p class="note">Biaya per jam = kepemilikan (depresiasi, bunga, asuransi) + operasi (solar, pelumas, ban, perbaikan, operator), dikali jam kerja ${fmt(S.p.jam)} jam per bulan. Total ini masuk ke biaya bulanan di 04 dan 05. Model dipilih dari database; alat yang datanya kosong harus diisi manual (harga dan solar) di bawah, karena saya tidak mengarang harga. Operator bawaan: 2 untuk alat berat, 1 untuk truk servis dan kendaraan ringan, 0 untuk pompa.</p>
     <details><summary>Ubah harga, solar, dan parameter biaya alat support</summary>${m.supItems.map((x) => `<h3>${x.nama}</h3><div class="g">${["harga", "lph", "umur", "jam", "sisa", "asr", "nBan", "hBan", "uBan", "fRep", "gaji", "nOpr"].map((k) => inp(LBL[k], "sp." + x.key + "." + k)).join("")}</div>`).join("")}</details></section>`; },
  () => { const U = [["L", "Loader OB"], ["H", "Hauler OB"], ["Lb", "Loader batubara"], ["Hb", "Hauler batubara"]], C = { L: m0().cL, H: m0().cH, Lb: m0().cLb, Hb: m0().cHb }, rows = [["Depresiasi", "depresiasi", "d"], ["Bunga", "bunga", "b"], ["Asuransi", "asuransi", "as"], ["Total biaya kepemilikan", "totalOwning", "own"], ["Solar", "solar", "so"], ["Pelumas", "pelumas", "pl"], ["Ban", "ban", "bn"], ["Perbaikan", "perbaikan", "rep"], ["Operator", "operator", "op"], ["Total biaya operasi", "totalOperating", "opr"], ["Total per jam", "totalOperating", "tot"], ["Tarif sewa", "tarifSewa", "sewa"]];
    return `<section><h2>03 Biaya Alat (Rp/jam)</h2>${estNote(S)}<p class="note">ESTIMASI: harga alat memakai harga contoh (data_alat.js: harga_contoh_usd, sama untuk semua model sejenis) dan harga ban memakai contoh karena harga_ban_usd kosong. Isi harga dari penawaran dealer pada Parameter biaya di bawah.</p>${tbl(["Komponen", ...U.map((u) => u[1])], [["Harga beli per unit (Rp)", ...U.map((u) => rp(S[u[0]].harga * S.kurs))], ...rows.map((r) => [r[0], ...U.map((u) => R(r[1], rp(C[u[0]][r[2]]), u[0]))])])}</section>${sup03(m0())}<section><h2>Parameter biaya</h2>${U.map((u) => `<h3>${u[1]}</h3><div class="g">${["harga", "umur", "jam", "sisa", "asr", "lph", "nBan", "hBan", "uBan", "fRep", "gaji", "nOpr"].map((k) => inp(LBL[k], u[0] + "." + k)).join("")}</div>`).join("")}</section>`; },
  () => { const m = model(S), pendTon = S.tarifBB + m.sr * S.tarifOB; return `<section><h2>04 Biaya Aktivitas</h2>${tbl(["Komponen", "Nilai", "Satuan"], [["SR rata-rata", R("stripping", fmt(m.sr, 2)), "bcm/ton"], ["Biaya OB (alat)", rp(m.perBcmOB), "Rp/bcm"], ["Biaya penambangan batubara (alat)", rp(m.perTonBB), "Rp/ton"], ["Biaya batubara termasuk beban OB (SR × biaya OB)", R("biayaTonBB", rp(m.perTonFull)), "Rp/ton"], ["Pendapatan per ton batubara termasuk OB (tarif batubara + SR × tarif OB)", rp(pendTon), "Rp/ton"], ["Biaya alat support (Rp/bulan)", R("biayaSupport", rp(m.bSup)), "Rp/bulan"], ["Total sistem per bcm (termasuk biaya tetap dan alat support)", R("biayaPerBcm", rp(m.perBcm)), "Rp/bcm"], ["Solar", R("solarPerBcm", fmt(m.solarBcm, 3)), "liter/bcm"]])}<p class="note">Biaya per ton batubara termasuk OB dibandingkan dengan pendapatan per ton pada baris di bawahnya: selisihnya adalah margin per ton batubara sebelum overhead dan pajak.</p></section><section><h2>Kebutuhan Investasi Alat (jika dibeli)</h2>${estNote(S)}${(() => { const b = beliSewa(S, m); return tbl(["Alat", "Unit puncak", "Harga beli per unit", "Investasi"], [...b.map((x) => [x.nama, x.pk, x.h > 0 ? rp(x.h) : "<b class=neg>isi manual</b>", x.sup ? rp(x.inv) : R("investasi", rp(x.inv), x.t)]), ["Total", b.reduce((a, x) => a + x.pk, 0), "", rp(b.reduce((a, x) => a + x.inv, 0))]]) + (b.some((x) => x.dummy && !x.sup) ? "<p class=note>Sebagian harga beli masih harga contoh (data_alat.js belum berisi harga beli alat tersebut).</p>" : "") + (b.some((x) => x.sup && x.dummy) ? "<p class=note>Alat support yang harganya belum diisi (isi manual di 02C) dihitung Rp 0.</p>" : ""); })()}</section><section><h2>Simulasi What-If</h2><label>Harga solar naik <span id=v1>0</span>%<input type=range min=-30 max=50 value=0 data-wi></label><label>Ketersediaan fisik alat turun <span id=v2>0</span> poin %<input type=range min=0 max=20 value=0 data-wi></label><label>Kurs naik <span id=v3>0</span>%<input type=range min=-20 max=30 value=0 data-wi></label><label>SR naik <span id=v4>0</span>%<input type=range min=-30 max=50 value=0 data-wi></label><div id=wi></div></section>`; },
  () => { const m = model(S); return `<section><h2>05 Finansial</h2>${tbl(["Bulan", "Pendapatan", "Biaya", "Laba kotor", "Biaya umum kantor pusat", "Pajak", "Laba bersih"], [...m.rows.map((r) => [r.m, rp(r.rev), rp(r.biaya), rp(r.gp), rp(r.oh), rp(r.tax), rp(r.ln)]), ["Total", R("revenue", rp(m.rev)), rp(m.biaya), R("grossProfit", rp(m.gp)), R("overhead", rp(m.rows.reduce((a, r) => a + r.oh, 0))), R("pajak", rp(m.rows.reduce((a, r) => a + r.tax, 0))), R("labaBersih", rp(m.ln))]])}<p class="note">Biaya per bulan = alat OB + alat batubara + alat support (02C) + biaya tetap.</p><h3>Pendapatan (oranye) dibanding biaya (hitam), dalam Rp</h3>${bars(m.rows.map((r) => "Bulan " + r.m), [m.rows.map((r) => r.rev), m.rows.map((r) => r.biaya)], ["#f57c00", "#111"], ["Pendapatan", "Biaya"])}<h3>Biaya per bcm</h3>${bars(["Biaya per bcm", "Tarif OB"], [[m.perBcm, S.tarifOB]], ["#f57c00"], ["Rp per bcm"])}</section><section><h2>Beli dibanding Sewa (12 bulan)</h2>${estNote(S)}${(() => { const b = beliSewa(S, m), T = (f) => b.reduce((a, x) => a + x[f], 0); return tbl(["Alat", "Biaya jika dibeli", "Biaya jika disewa", "Selisih (sewa dikurangi beli)", "Balik modal (bulan)"], [...b.map((x) => [x.nama, rp(x.beli), rp(x.sewa), rp(x.sel = x.sewa - x.beli), x.sup ? (x.bm > 0 ? fmt(x.bm, 1) : "-") : R("balikModal", x.bm > 0 ? fmt(x.bm, 1) : "-", x.t)]), ["Total", rp(T("beli")), rp(T("sewa")), rp(T("sewa") - T("beli")), ""]]) + "<p class=note>Biaya beli = kepemilikan + operasi; sewa = tarif sewa (biaya × (1 + margin)). Balik modal = investasi ÷ hemat kas per bulan (sewa dikurangi operasi, bunga, asuransi).</p>"; })()}</section>`; },
  () => { const w = warnings(S), ok = !w.length; return `<section><h2>06 Approval</h2>${w.length ? w.map((x) => `<p class="neg">✖ ${x}</p>`).join("") : "<p>✔ Validasi lolos.</p>"}<p>Project Manager: <b>${S.appr.pm ? "Disetujui" : "Belum"}</b> <button data-act="pm">Ubah persetujuan Project Manager</button></p><p>Kantor Pusat: <b>${S.appr.ho ? "Disetujui" : "Belum"}</b> <button data-act="ho">Ubah persetujuan Kantor Pusat</button></p><h3>Status Master Budget: ${ok && S.appr.pm && S.appr.ho ? "✔ SIAP DIKUNCI" : "BELUM"}</h3></section>`; },
  () => { const m = model(S), b = { unit: m.nHavg, jam: m.jamAvg, PA: S.pa, UA: S.ua, prod: m.f.ph }, a = { unit: S.ak.unit, jam: m.jamAvg, PA: S.ak.pa, UA: S.ak.ua, prod: S.ak.prod }, ob = (x) => x.unit * x.jam * x.PA * x.UA * x.prod, wf = FM.waterfall.fn(b, a), lain = S.ak.total ? S.ak.total - ob(a) : 0;
    return `<section><h2>07 Kontrol (aktual dibanding anggaran, produksi hauler dalam bcm/bulan)</h2><div class="g">${inp("Unit aktual", "ak.unit")}${inp("Ketersediaan fisik alat aktual", "ak.pa")}${inp("Pemanfaatan alat aktual", "ak.ua")}${inp("Produktivitas aktual (bcm/jam)", "ak.prod")}${inp("Total aktual (bcm, opsional)", "ak.total")}</div>${tbl(["Efek", "bcm/bulan"], [["Anggaran", fmt(ob(b))], ...wf.map((r) => [{ unit: "Jumlah unit", PA: "Ketersediaan fisik alat", UA: "Pemanfaatan alat", prod: "Produktivitas" }[r[0]], R("waterfall", fmt(r[1]))]), ["Lainnya", fmt(lain)], ["Aktual", fmt(S.ak.total || ob(a))]])}${bars(["Jumlah unit", "Ketersediaan fisik", "Pemanfaatan alat", "Produktivitas", "Lainnya"], [[...wf.map((r) => r[1]), lain]], ["#f57c00"])}</section>`; }
];
function render() {
  document.getElementById("tabs").innerHTML = TABS.map((t, i) => `<button class="${i == tab ? "on" : ""}" data-tab="${i}">${t}</button>`).join("");
  document.getElementById("view").innerHTML = V[tab]();
  const nv = document.getElementById("tabs"), on = nv.querySelector(".on"); if (on) nv.scrollLeft = on.offsetLeft - (nv.clientWidth - on.clientWidth) / 2;
  document.getElementById("warn").innerHTML = warnings(S).map((x) => `<div>⚠ ${x}</div>`).join("");
}
function pop(t) { const p = document.getElementById("pop"); p.innerHTML = `<article>${t}<br><br><button data-act="tutup">Tutup</button></article>`; p.hidden = false; }
function explain(k, w) { const f = FM[k]; if (!f) return; const c = ctx(S, w || "H");
  pop(`<b>${f.nama}</b>\n\n<b>Asal rumus:</b> ${f.rumus_teks}\n(kode: ${f.rumus_kode})\n\n<b>Alasan:</b> ${f.alasan}\n\n<b>Asal angka:</b> ${f.asal_angka}\n\n<b>Contoh (angka Anda):</b>\n${f.contoh_perhitungan(c)}\n\n<b>Referensi:</b> ${f.referensi}`); }
function flat(o, p = "", out = {}) { for (const k in o) { const v = o[k], q = p ? p + "." + k : k; if (v && typeof v === "object") flat(v, q, out); else out[q] = v; } return out; }
function setP(p, v) { const k = p.split("."); let o = S; for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = v; }
function whatIf() {
  const g = (i) => +document.querySelectorAll("[data-wi]")[i].value, s2 = J(S); [1, 2, 3, 4].forEach((n, i) => (document.getElementById("v" + n).textContent = g(i)));
  s2.solar *= 1 + g(0) / 100; s2.pa = Math.max(0.01, s2.pa - g(1) / 100); s2.p.jam = S.p.jam * bagi(s2.pa, S.pa); s2.kurs *= 1 + g(2) / 100; s2.srBln = s2.srBln.map((v) => v * (1 + g(3) / 100));
  const a = model(S), b = model(s2), u = (m) => m.rows.reduce((x, r) => Math.max(x, r.nLo + r.nHo + r.nLb + r.nHb), 0);
  document.getElementById("wi").innerHTML = tbl(["", "Awal", "Skenario", "Selisih"], [["Biaya per bcm", rp(a.perBcm), rp(b.perBcm), rp(b.perBcm - a.perBcm)], ["Biaya per ton batubara termasuk OB", rp(a.perTonFull), rp(b.perTonFull), rp(b.perTonFull - a.perTonFull)], ["Laba kotor", rp(a.gp), rp(b.gp), rp(b.gp - a.gp)], ["Total alat puncak (unit)", u(a), u(b), u(b) - u(a)]]) +
    `<p class="note">Kenapa berubah: solar & pelumas naik ikut harga solar; kurs menaikkan depresiasi, bunga, asuransi dan ban (harga dalam USD); Ketersediaan fisik alat turun mengurangi jam efektif sehingga unit bertambah; SR naik menambah volume OB (jumlah alat dan biaya naik) dan membebani tiap ton batubara.</p>`;
}
/* ===== Harga beli, investasi, beli dibanding sewa ===== */
function beliSewa(s, m) {
  const sup = m.supItems.map((x) => { const jm = x.butuh * s.p.jam * 12, c = x.c, h = x.ok ? s.sp[x.key].harga * s.kurs : 0, inv = x.butuh * h, hemat = x.ok ? jm * (c.sewa - (c.opr + c.b + c.as)) / 12 : 0;
    return { nama: x.nama, t: "H", sup: true, pk: x.butuh, h, inv, beli: x.ok ? jm * c.tot : 0, sewa: x.ok ? jm * c.sewa : 0, hemat, bm: bagi(inv, hemat), dummy: !x.ok }; });
  return [["Loader OB", "L", "nLo", m.cL], ["Hauler OB", "H", "nHo", m.cH], ["Loader batubara", "Lb", "nLb", m.cLb], ["Hauler batubara", "Hb", "nHb", m.cHb]].map(([nama, t, n, c]) => {
    const jm = m.rows.reduce((a, r) => a + r[n] * r.jam, 0), pk = Math.max(...m.rows.map((r) => r[n])), h = s[t].harga * s.kurs, inv = pk * h, hemat = jm * (c.sewa - (c.opr + c.b + c.as)) / 12;
    return { nama, t, pk, h, inv, beli: jm * c.tot, sewa: jm * c.sewa, hemat, bm: bagi(inv, hemat), dummy: !!s[t].dummy };
  }).concat(sup);
}
function bsCtx(s, m, w) { const b = beliSewa(s, m)[["L", "H", "Lb", "Hb"].indexOf(w)]; return b ? { unitPuncak: b.pk, hargaBeliRp: b.h, investasi: b.inv, hematBulan: b.hemat } : {}; }
/* ===== Asisten project (khusus project ini) ===== */
const BLN = ["januari", "februari", "maret", "april", "mei", "juni", "juli", "agustus", "september", "oktober", "november", "desember"];
const KOMP = { own: "kepemilikan alat", so: "solar", pl: "pelumas", bn: "ban", rep: "perbaikan", op: "operator" };
function komposisi(m) {
  const t = { own: 0, so: 0, pl: 0, bn: 0, rep: 0, op: 0 };
  [["nLo", m.cL], ["nHo", m.cH], ["nLb", m.cLb], ["nHb", m.cHb]].forEach(([n, c]) => { const jm = m.rows.reduce((a, r) => a + r[n] * r.jam, 0); for (const k in t) t[k] += jm * c[k]; });
  return { t, tot: Object.values(t).reduce((a, b) => a + b, 0) };
}
function alatParam(s, a) {
  const kb = a.jenis === "Hauler/Dump Truck" ? s.H : s.L;
  const hv = a.jenis === "Hauler/Dump Truck"; return Object.assign({}, kb, { ton: hv ? a.kapasitas_bak_ton ?? 0 : a.kapasitas_bak_ton ?? kb.ton, m3: hv ? a.kapasitas_bak_m3 ?? 0 : a.kapasitas_bak_m3 ?? kb.m3, bucket: a.kapasitas_bucket_m3 ?? kb.bucket, harga: hm(a, "harga") ? 0 : hbf(a) ?? a.harga_contoh_usd ?? kb.harga, lph: hm(a, "solar") ? 0 : a.solar_l_per_jam ?? kb.lph, umur: a.umur_ekonomis_tahun ?? kb.umur, jam: a.jam_per_tahun ?? kb.jam, nBan: a.jumlah_ban ?? kb.nBan, uBan: a.umur_ban_jam ?? kb.uBan, hBan: hm(a, "harga_ban") ? 0 : a.harga_ban_usd ?? kb.hBan, gaji: a.gaji_operator_bln ?? kb.gaji });
}
function skenario(s, v, p) {
  const s2 = J(s), f = 1 + p / 100;
  if (v === "solar") s2.solar *= f; else if (v === "kurs") s2.kurs *= f; else if (v === "sr") s2.srBln = s2.srBln.map((x) => x * f); else { s2.pa = Math.min(1, s2.pa * f); s2.p.jam = s.p.jam * bagi(s2.pa, s.pa); }
  return model(s2);
}
const unitMax = (m) => m.rows.reduce((x, r) => Math.max(x, r.nLo + r.nHo + r.nLb + r.nHb), 0);
function tanya(q) {
  const s = S, m = model(s), t = " " + q.toLowerCase().replace(/[?!,]/g, " ") + " ", has = (...w) => w.some((x) => t.includes(x)), nm = t.match(/(\d+(?:[.,]\d+)?)\s*(%|persen)/), n = nm ? parseFloat(nm[1].replace(",", ".")) : null,
    alats = DB().filter((a) => String(a.model).length > 2 && t.includes(" " + String(a.model).toLowerCase() + " ")), alat = alats[0], bi = BLN.findIndex((b) => t.includes(b)), bmm = t.match(/bulan\s*(\d{1,2})/), bl = bi >= 0 ? bi : bmm ? +bmm[1] - 1 : -1, k = komposisi(m),
    scope = alat || ["biaya", "alat", "solar", "hauler", "loader", "excavator", "fleet", "unit", "sr ", " sr", "stripping", "overburden", " ob ", "batubara", "produksi", "target", "kurs", "harga", "beli", "sewa", "laba", "untung", "rugi", "pendapatan", "pajak", "ketersediaan", "pemanfaatan", " ban ", "operator", "investasi", "rumus", "anggaran", "tarif", "jam efektif", "bcm", "dimiliki", "cukup", "proyek", "project", "hitung"].some((w) => t.includes(w));
  if (!scope) return "Saya hanya menjawab pertanyaan seputar project ini: biaya, alat dan fleet, SR, produksi, laba, beli atau sewa, dan rumus.\nContoh: \"Kenapa biaya per bcm tinggi?\", \"Berapa alat dibutuhkan bulan Mei?\", \"Kalau solar naik 10%?\", \"Lebih untung beli atau sewa?\"";
  if (alats.length >= 2) { const r = alats.map((a) => { const H = alatParam(s, a), c = cost(H, s), f = fleet(s, H); return { nama: a.merk + " " + a.model, tot: c.tot, per: bagi(c.tot, f.ph), ph: f.ph, so: bagi(H.lph, f.ph), bn: c.bn }; }), mn = r.reduce((a, b) => (b.per < a.per ? b : a));
    return r.map((x) => `${x.nama}: ${fmt(x.ph, 1)} bcm/jam, ${rp(x.tot)} per jam, ${rp(x.per)} per bcm angkut, solar ${fmt(x.so, 3)} liter/bcm, ban ${rp(x.bn)} per jam`).join("\n") + `\nPaling murah per bcm: ${mn.nama}.`; }
  if (has("kalau", "jika", "seandainya", "andai") && n !== null) {
    const v = has("solar", "bbm") ? "solar" : has("kurs", "dolar") ? "kurs" : has(" sr", "sr ", "stripping") ? "sr" : has("ketersediaan", " pa ") ? "pa" : null;
    if (v) { const sg = has("turun", "kurang", "berkurang", "rendah") ? -1 : 1, b = skenario(s, v, sg * n), why = { solar: `Solar dan pelumas ikut berubah (${fmt((k.t.so + k.t.pl) / k.tot * 100, 1)}% dari total biaya alat), sedangkan kepemilikan alat, ban, dan operator tetap, jadi biaya per bcm berubah lebih kecil dari persentase solar.`, kurs: `Kurs menggerakkan harga alat dan ban yang dalam USD, sehingga depresiasi, bunga, asuransi, dan ban ikut berubah (${fmt((k.t.own + k.t.bn) / k.tot * 100, 1)}% dari total biaya alat).`, sr: "SR mengubah volume OB: unit alat dan biaya naik atau turun, dan tiap ton batubara menanggung beban kupas yang berbeda.", pa: "Ketersediaan fisik alat menentukan jam efektif: jam efektif turun membuat unit bertambah untuk target yang sama." }[v];
      return `Skenario: ${{ solar: "harga solar", kurs: "kurs", sr: "SR", pa: "ketersediaan fisik alat" }[v]} ${sg > 0 ? "naik" : "turun"} ${n}%\nBiaya per bcm: ${rp(m.perBcm)} → ${rp(b.perBcm)} (${fmt(bagi(b.perBcm - m.perBcm, m.perBcm) * 100, 2)}%)\nBiaya per ton batubara termasuk OB: ${rp(m.perTonFull)} → ${rp(b.perTonFull)}\nLaba kotor setahun: ${rp(m.gp)} → ${rp(b.gp)}\nUnit alat puncak: ${unitMax(m)} → ${unitMax(b)}\n\nKenapa: ${why}`; }
  }
  if (bl >= 0 && has("alat", "unit", "fleet", "berapa", "loader", "hauler", "butuh") && !has("cukup")) {
    if (bl > 11) return "Bulan harus 1 sampai 12."; const r = m.rows[bl];
    return `Bulan ${r.m} (jam efektif ${fmt(r.jam, 1)}): target OB ${fmt(r.ob)} bcm dan batubara ${fmt(r.bb)} ton (SR ${fmt(r.sr, 2)}).\nOB: ${r.nLo} loader, ${r.nHo} hauler, ${r.fO.fleet} fleet × ${r.fO.hauler_per_fleet} hauler (beban loader ${fmt(r.uLo * 100, 1)}%).\nBatubara: ${r.nLb} loader, ${r.nHb} hauler, ${r.fB.fleet} fleet × ${r.fB.hauler_per_fleet} hauler (beban loader ${fmt(r.uLb * 100, 1)}%).\nTotal ${r.nLo + r.nHo + r.nLb + r.nHb} unit.\n\nDasar: unit = target ÷ (produktivitas × jam efektif), dibulatkan ke atas; klik angka di Fase 02 untuk rumusnya.`;
  }
  if (has("cukup", "dimiliki", "punya", "kekurangan")) {
    const r = bl >= 0 && bl < 12 ? m.rows[bl] : null, L = [["Loader OB", "Lo", "nLo"], ["Hauler OB", "Ho", "nHo"], ["Loader batubara", "Lb", "nLb"], ["Hauler batubara", "Hb", "nHb"]].map(([nama, o, c]) => { const need = r ? r[c] : Math.max(...m.rows.map((x) => x[c])), own = s.own[o]; return `${nama}: butuh ${need}${r ? "" : " (puncak)"}, dimiliki ${own || "belum diisi"}${own ? (need > own ? ` → KURANG ${need - own}` : " → cukup") : ""}`; });
    return `Kesesuaian alat${r ? " bulan " + r.m : " (kebutuhan puncak)"}:\n` + L.join("\n") + "\n\nIsi \"Unit dimiliki\" di Fase 02 agar perbandingan ini akurat.";
  }
  if (has("beli", "sewa", "investasi", "balik modal", " modal")) {
    const b = beliSewa(s, m), T = (f) => b.reduce((a, x) => a + x[f], 0), dm = b.some((x) => x.dummy);
    return `Beli dibanding sewa (12 bulan, kebutuhan sesuai rencana):\n` + b.map((x) => `${x.nama}: ${x.pk} unit puncak, investasi ${rp(x.inv)}, biaya beli ${rp(x.beli)} vs sewa ${rp(x.sewa)}, balik modal ${x.bm > 0 ? fmt(x.bm, 1) + " bulan" : "tidak tercapai"}`).join("\n") + `\nTotal investasi ${rp(T("inv"))}; biaya beli ${rp(T("beli"))} vs sewa ${rp(T("sewa"))} (${T("sewa") > T("beli") ? "beli lebih hemat " + rp(T("sewa") - T("beli")) : "sewa lebih hemat"}).\n\nCara baca: biaya beli = kepemilikan + operasi; sewa = tarif sewa (biaya × (1 + margin)). Balik modal = investasi ÷ hemat kas per bulan.` + (dm ? "\nCATATAN: sebagian harga beli masih harga contoh, hasil ini belum bisa dijadikan keputusan." : "");
  }
  if (!alat && has(" ban ") && has("kenapa", "mengapa", "mahal", "tinggi", "naik", "biaya")) { const H = s.H, Hb = s.Hb;
    return `Ban hauler OB (${H.nama}): ${H.nBan} ban × ${fmt(H.hBan)} USD × kurs ${fmt(s.kurs)} ÷ ${fmt(H.uBan)} jam = ${rp(m.cH.bn)} per jam per unit.\nBan hauler batubara (${Hb.nama}): ${rp(m.cHb.bn)} per jam per unit.\nBan = ${fmt(k.t.bn / k.tot * 100, 1)}% dari biaya alat 12 bulan (${rp(k.t.bn)}).\nMahal karena harga satu ban dalam USD dikali kurs, umur ban pendek akibat batu dan jalan jelek, dan jumlah hauler yang banyak. Menekan: perpanjang umur ban (perawatan jalan, tekanan angin) dan kurangi jarak angkut.${H.hBan === 7500 ? "\nCatatan: harga ban masih nilai contoh, ganti dengan penawaran dealer." : ""}`; }
  if (has("kenapa", "mengapa", "mahal", "tinggi", "naik") || (alat && has("biaya", "ban"))) {
    if (alat) { const H = alatParam(s, alat), c = cost(H, s), f = fleet(s, H), P = [["kepemilikan", c.own], ["solar", c.so], ["pelumas", c.pl], ["ban", c.bn], ["perbaikan", c.rep], ["operator", c.op]].sort((a, b) => b[1] - a[1]);
      return `${alat.merk} ${alat.model}: ${rp(c.tot)} per jam (${rp(bagi(c.tot, f.ph))} per bcm angkut).\n` + P.map((x) => `${x[0]} ${rp(x[1])} (${fmt(x[1] / c.tot * 100, 1)}%)`).join(", ") + `.\nPaling besar: ${P[0][0]}.${has("ban") ? `\nBan = ${H.nBan} ban × ${fmt(H.hBan)} USD × kurs ${fmt(s.kurs)} ÷ ${fmt(H.uBan)} jam = ${rp(c.bn)} per jam; mahal karena harga per ban tinggi dan umur ban pendek.` : ""}` + (hbf(alat) == null ? "\nCATATAN: harga alat masih harga contoh, jadi porsi kepemilikan belum mencerminkan harga sebenarnya." : ""); }
    const P = Object.entries(k.t).sort((a, b) => b[1] - a[1]);
    return `Biaya per bcm sistem ${rp(m.perBcm)} (OB ${rp(m.perBcmOB)}; batubara ${rp(m.perTonBB)} per ton, ${rp(m.perTonFull)} per ton termasuk beban OB dengan SR ${fmt(m.sr, 2)}).\nKomposisi biaya alat: ` + P.map((x) => `${KOMP[x[0]]} ${fmt(x[1] / k.tot * 100, 1)}%`).join(", ") + `.\nPenyebab terbesar: ${KOMP[P[0][0]]}. Harga solar saat ini ${rp(s.solar)} per liter dan kurs ${rp(s.kurs)}. Biaya tetap site ${rp(s.fixed)} per bulan ikut menambah biaya per bcm.\nUntuk menurunkannya: cek konsumsi solar alat, naikkan ketersediaan fisik alat, atau kurangi jarak angkut.`;
  }
  if (has("stripping", "sr ", " sr", " ob ", "overburden")) {
    const a = m.rows.map((r) => r.sr);
    return `SR rata-rata ${fmt(m.sr, 2)} bcm/ton (bulanan ${fmt(Math.min(...a), 2)} sampai ${fmt(Math.max(...a), 2)}). Total OB ${fmt(m.obT)} bcm untuk ${fmt(m.bbT)} ton batubara.\nBiaya OB ${rp(m.perBcmOB)} per bcm; satu ton batubara menanggung ${fmt(m.sr, 2)} × ${rp(m.perBcmOB)} = ${rp(m.sr * m.perBcmOB)} beban kupas, jadi ${rp(m.perTonFull)} per ton termasuk OB.\nPendapatan per ton termasuk OB: ${rp(s.tarifBB + m.sr * s.tarifOB)}.`;
  }
  if (has("laba", "untung", "rugi", "pendapatan", "margin"))
    return `Setahun: pendapatan ${rp(m.rev)}, biaya ${rp(m.biaya)}, laba kotor ${rp(m.gp)}, laba bersih ${rp(m.ln)}.\nMargin per ton batubara (termasuk OB): ${rp(s.tarifBB + m.sr * s.tarifOB - m.perTonFull)}.${m.gp < 0 ? "\nLaba kotor NEGATIF: tarif tidak menutup biaya; periksa solar, kurs, harga alat, dan biaya tetap." : ""}`;
  if (has("rumus", "asal", "alasan", "cara hitung", "hitung")) return tanyaBebas(q, ctx(S, "H"));
  return `Ringkasan project: SR ${fmt(m.sr, 2)}, unit puncak ${unitMax(m)}, biaya per bcm ${rp(m.perBcm)}, laba kotor setahun ${rp(m.gp)}.\nTanyakan: biaya, jumlah alat per bulan, kecukupan unit, skenario (kalau solar naik 10%), beli atau sewa, SR, laba, atau rumus.`;
}
async function tanyaAI(q, key) {
  const m = model(S), k = komposisi(m), ctxJ = JSON.stringify({ kurs: S.kurs, solar: S.solar, SR: m.sr, OB_bcm: m.obT, batubara_ton: m.bbT, biaya_per_bcm: m.perBcm, biaya_per_ton_termasuk_OB: m.perTonFull, laba_kotor: m.gp, laba_bersih: m.ln, unit_puncak: unitMax(m),
    komposisi_biaya: k.t, per_bulan: m.rows.map((r) => ({ bulan: r.m, ob: r.ob, batubara: r.bb, loaderOB: r.nLo, haulerOB: r.nHo, loaderBB: r.nLb, haulerBB: r.nHb })), beli_sewa: beliSewa(S, m).map((x) => ({ alat: x.nama, investasi: x.inv, beli: x.beli, sewa: x.sewa })), peringatan: warnings(S) }),
    r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01", "anthropic-dangerous-direct-browser-access": "true" },
      body: JSON.stringify({ model: "claude-sonnet-4-6", max_tokens: 700, system: "Anda asisten khusus aplikasi Budget Site Tambang Batubara Open Pit. Jawab dalam bahasa Indonesia, ringkas, hanya soal project ini (biaya, alat, fleet, SR, produksi, laba, beli atau sewa, rumus) dan hanya dari data berikut; jangan mengarang angka. Jika di luar project, tolak singkat. Data project saat ini: " + ctxJ, messages: [{ role: "user", content: q }] }) });
  if (!r.ok) throw new Error("HTTP " + r.status); const j = await r.json(); return j.content.map((c) => c.text || "").join("");
}
async function jawab(q) {
  q = (q || "").trim(); if (!q) return pop("Ketik pertanyaan seputar project.");
  const esc = (x) => String(x).replace(/</g, "&lt;"), key = localStorage.getItem("bstbop_key");
  if (key) { pop("Menyiapkan jawaban AI..."); try { return pop(esc(await tanyaAI(q, key))); } catch (e) { return pop(esc(tanya(q)) + "\n\n(Mode AI gagal: " + esc(e.message) + ". Ditampilkan jawaban bawaan.)"); } }
  pop(esc(tanya(q)));
}
function init() {
  document.addEventListener("click", (e) => { const t = e.target, d = t.dataset;
    if (d.tab) { tab = +d.tab; render(); } else if (d.f) explain(d.f, d.w);
    else if (d.act === "tutup") document.getElementById("pop").hidden = true;
    else if (d.act === "reset") { S = J(DEF); save(); render(); }
    else if (d.act === "pm" || d.act === "ho") { S.appr[d.act] = !S.appr[d.act]; save(); render(); }
    else if (d.act === "pdf") window.print();
    else if (d.act === "baru") { const merk = prompt("Merk:"), mod = prompt("Model:"), ton = +prompt("Kapasitas bak (ton):"), m3 = +prompt("Volume bak heaped (m3):"); if (merk && mod) { S.baru.push({ merk, model: mod, jenis: "Hauler/Dump Truck", kapasitas_bak_ton: ton || null, kapasitas_bak_m3: m3 || null, solar_l_per_jam: null, harga_baru_usd: null, harga_contoh_usd: null }); save(); render(); } }
    else if (d.act === "xlsx") { const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(Object.entries(flat(S))), "Input");
      XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(model(S).rows), "Hasil"); XLSX.writeFile(wb, "Budget_Site_Tambang.xlsx"); }
    else if (t.id === "btnTanya") jawab(document.getElementById("tanya").value);
    else if (t.id === "btnKey") { const kk = prompt("Kunci API Anthropic untuk mode AI (kosongkan untuk menghapus). Disimpan hanya di browser ini:", localStorage.getItem("bstbop_key") || ""); if (kk !== null) localStorage.setItem("bstbop_key", kk.trim()); }
  });
  document.addEventListener("change", (e) => { const t = e.target, d = t.dataset;
    if (d.chk) { S[d.chk] = t.checked; save(); render(); } else if (d.p) { setP(d.p, parseFloat(t.value) || 0); syncJarak(S); save(); render(); }
    else if (d.ssel) { const x = S.sp[d.ssel]; x[d.k] = t.value; const L = DB().filter((a) => a.jenis === x.jenis); if (d.k === "merk") x.model = L.find((a) => a.merk === t.value).model; const a = L.find((a) => a.merk === x.merk && a.model === x.model); if (a) fillSup(x, a); save(); render(); }
    else if (d.sel) { const x = S[d.sel]; x[d.k] = t.value; if (d.k === "merk") x.model = DB().find((a) => kindsOf(d.sel).includes(a.jenis) && a.merk === t.value).model; applyAlat(S, d.sel); save(); render(); }
    else if (d.cmp) { const i = +d.cmp; S.cmp = t.checked ? [...S.cmp, i].slice(-3) : S.cmp.filter((x) => x !== i); save(); render(); }
    else if (t.id === "imp") { const r = new FileReader(); r.onload = (ev) => { const ws = XLSX.read(ev.target.result, { type: "array" }); XLSX.utils.sheet_to_json(ws.Sheets["Input"], { header: 1 }).forEach(([k, v]) => { try { if (typeof v === "number") setP(k, v); } catch (x) {} }); syncJarak(S); save(); render(); }; r.readAsArrayBuffer(t.files[0]); } });
  document.addEventListener("input", (e) => { if (e.target.dataset.wi !== undefined) whatIf(); });
  render();
}
function fillH() { const a = cariAlat(S.H.merk, S.H.model) || S.baru.find((x) => x.merk == S.H.merk && x.model == S.H.model); if (a) { if (a.kapasitas_bak_ton) S.H.ton = a.kapasitas_bak_ton; if (a.kapasitas_bak_m3) S.H.m3 = a.kapasitas_bak_m3; if (a.konsumsi_solar_lph) S.H.lph = a.konsumsi_solar_lph; if (a.harga_baru_usd) S.H.harga = a.harga_baru_usd; } }
if (typeof document !== "undefined" && document.getElementById("view")) init();
if (typeof module !== "undefined") module.exports = { model, cost, fleet, S, warnings, support };
