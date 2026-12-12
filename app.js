/* app.js - Budget Site Tambang Batubara Open Pit (Create by JIM). Rumus dari formulas.js (sama dgn budget.py). */
const FM = FORMULAS, KEY = "bstbop_v1", J = (o) => JSON.parse(JSON.stringify(o));
const BI = (k, d = null) => { const x = typeof DATA_BIAYA !== "undefined" && DATA_BIAYA.find((i) => i.key === k); return x && x.nilai != null ? x.nilai : d; };
const FIX = ["fx_staf", "fx_mess", "fx_survey", "fx_k3", "fx_jalan", "fx_lain"].reduce((a, k) => a + BI(k, 0), 0);
const DEF = {
  kurs: BI("kurs", 18387), solar: BI("solar_industri", 18450), bunga: BI("bunga", 8) / 100, pel: BI("pelumas_pct", 12) / 100, margin: BI("margin_sewa", 15) / 100,
  pph: BI("pph_badan", 22) / 100, ohd: BI("overhead_ho", 3) / 100, fixed: FIX, pa: 0.9, ua: 0.85, ef: 0.83, dens: 2.2, densBB: 1.3, tarifOB: BI("tarif_ob", 43500), tarifBB: BI("tarif_coal", 44500),
  sr: 5.2, srAuto: false, own: { Lo: 0, Ho: 0, Lb: 0, Hb: 0 },
  jamT: [540, 470, 500, 540, 570, 560, 585, 585, 560, 565, 525, 515],
  ob: [520000, 500000, 480000, 580000, 640000, 680000, 700000, 700000, 680000, 640000, 560000, 520000],
  bb: [100000, 95000, 95000, 115000, 125000, 135000, 140000, 140000, 135000, 125000, 110000, 100000],
  L: { merk: "Komatsu", model: "PC1250", nama: "Komatsu PC1250", bucket: 6.7, ff: 0.85, sf: 0.8, ct: 28, harga: 1150000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 95, nBan: 0, hBan: 0, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  H: { merk: "Caterpillar", model: "777", ton: 91.7, m3: 64.1, sf: 0.8, jarak: 2500, vIsi: 22, vKosong: 32, spot: 2.5, antri: 1, pass: 10,
    harga: 900000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 62, nBan: 6, hBan: 7500, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  Lb: { merk: "Komatsu", model: "PC650", nama: "Komatsu PC650", bucket: 4.5, ff: 0.8, sf: 0.75, ct: 25, harga: 650000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 60, nBan: 0, hBan: 0, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  Hb: { merk: "Komatsu", model: "HD465", nama: "Komatsu HD465", ton: 55, m3: 35, sf: 0.75, jarak: 5000, vIsi: 25, vKosong: 35, spot: 2.5, antri: 1, pass: 10, harga: 450000, umur: 5, jam: 5000, sisa: 0.2, asr: 0.02, lph: 38, nBan: 6, hBan: 4500, uBan: 4000, fRep: 0.9, gaji: 12000000, nOpr: 2 },
  baru: [], appr: { pm: false, ho: false }, ak: { unit: 12, pa: 0.85, ua: 0.8, prod: 95, total: 0 }, cmp: []
};
function applyAlat(o, t) {
  const x = o[t], a = DATA_ALAT.concat(o.baru || []).find((e) => e.merk === x.merk && e.model === x.model); if (!a) return;
  const ld = t === "L" || t === "Lb", set = (k, v) => { if (v != null) x[k] = v; };
  x.nama = a.merk + " " + a.model;
  if (ld) set("bucket", a.kapasitas_bucket_m3); else { set("ton", a.kapasitas_bak_ton); set("m3", a.kapasitas_bak_m3); }
  set("lph", a.solar_l_per_jam); set("harga", a.harga_baru_usd ?? a.harga_contoh_usd); set("umur", a.umur_ekonomis_tahun); set("jam", a.jam_per_tahun);
  set("nBan", a.jumlah_ban); set("uBan", a.umur_ban_jam); set("hBan", a.harga_ban_usd); set("gaji", a.gaji_operator_bln);
  x.dummy = a.harga_baru_usd == null;
}
const kindsOf = (t) => (t === "L" || t === "Lb" ? ["Excavator", "Wheel Loader"] : ["Hauler/Dump Truck"]);
["L", "H", "Lb", "Hb"].forEach((t) => applyAlat(DEF, t));
let S = J(DEF);
try { const t = JSON.parse(localStorage.getItem(KEY)); if (t) S = Object.assign(J(DEF), t); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

function cost(a, s) {
  const h = a.harga * s.kurs, d = FM.depresiasi.fn(h, a.sisa, a.umur, a.jam), b = FM.bunga.fn(h, a.sisa, a.umur, a.jam, s.bunga),
    as = FM.asuransi.fn(h, a.sisa, a.umur, a.jam, a.asr), own = FM.totalOwning.fn(d, b, as), so = FM.solar.fn(a.lph, s.solar),
    pl = FM.pelumas.fn(so, s.pel), bn = FM.ban.fn(a.nBan, a.hBan, s.kurs, a.uBan), rep = FM.perbaikan.fn(d, a.fRep),
    op = FM.operator.fn(a.gaji, a.nOpr, a.jam), opr = FM.totalOperating.fn(so, pl, bn, rep, op);
  return { d, b, as, own, so, pl, bn, rep, op, opr, tot: own + opr, sewa: FM.tarifSewa.fn(own, opr, s.margin) };
}
function fleet(s, H = s.H, L = s.L, dens = s.dens) {
  const pl = FM.prodLoader.fn(L.bucket, L.ff, L.sf, L.ct, s.ef), pay = Math.min(bagi(H.ton, dens), H.m3 * H.sf),
    cyc = FM.cycleTime.fn(H.pass, L.ct, H.jarak / 1000, H.vIsi, H.vKosong, H.spot, H.antri), ph = FM.prodHauler.fn(pay, cyc, s.ef),
    ideal = FM.fleetMatching.fn(pl, ph), nH = Math.ceil(ideal);
  return { pl, pay, cyc, ph, ideal, nH, mf: bagi(nH * H.pass * L.ct / 60, cyc) };
}
const obAt = (s, i) => (s.srAuto ? s.bb[i] * s.sr : s.ob[i]);
function model(s) {
  const f = fleet(s), fb = fleet(s, s.Hb, s.Lb, s.densBB), cL = cost(s.L, s), cH = cost(s.H, s), cLb = cost(s.Lb, s), cHb = cost(s.Hb, s), rows = [];
  for (let m = 0; m < 12; m++) {
    const jam = FM.jamEfektif.fn(s.jamT[m], s.pa, s.ua), ob = obAt(s, m), bb = s.bb[m], bbB = bagi(bb, s.densBB),
      nLo = FM.kebutuhanUnit.fn(ob, f.pl, jam), nHo = FM.kebutuhanUnit.fn(ob, f.ph, jam), nLb = FM.kebutuhanUnit.fn(bbB, fb.pl, jam), nHb = FM.kebutuhanUnit.fn(bbB, fb.ph, jam),
      bOB = (nLo * cL.tot + nHo * cH.tot) * jam, bBB = (nLb * cLb.tot + nHb * cHb.tot) * jam, biaya = bOB + bBB + s.fixed,
      rev = FM.revenue.fn(ob, s.tarifOB, bb, s.tarifBB), gp = FM.grossProfit.fn(rev, biaya), oh = FM.overhead.fn(rev, s.ohd), tax = FM.pajak.fn(gp - oh, s.pph),
      solarL = (nLo * s.L.lph + nHo * s.H.lph + nLb * s.Lb.lph + nHb * s.Hb.lph) * jam;
    rows.push({ m: m + 1, jam, ob, bb, bbB, vol: ob + bbB, sr: FM.stripping.fn(ob, bb), nLo, nHo, nLb, nHb, fO: FM.fleetPit.fn(nLo, nHo), fB: FM.fleetPit.fn(nLb, nHb),
      uLo: bagi(ob, nLo * f.pl * jam), uHo: bagi(ob, nHo * f.ph * jam), uLb: bagi(bbB, nLb * fb.pl * jam), uHb: bagi(bbB, nHb * fb.ph * jam),
      bOB, bBB, biaya, rev, gp, oh, tax, ln: FM.labaBersih.fn(gp, oh, tax), solarL });
  }
  const T = (k) => rows.reduce((a, r) => a + r[k], 0), obT = T("ob"), bbT = T("bb"), vol = T("vol"), biaya = T("biaya"), sr = FM.stripping.fn(obT, bbT),
    perBcmOB = bagi(T("bOB"), obT), perTonBB = bagi(T("bBB"), bbT);
  return { f, fb, cL, cH, cLb, cHb, rows, obT, bbT, vol, biaya, rev: T("rev"), gp: T("gp"), ln: T("ln"), sr, perBcmOB, perTonBB, perTonFull: FM.biayaTonBB.fn(perTonBB, sr, perBcmOB),
    perBcm: bagi(biaya, vol), solarBcm: bagi(T("solarL"), vol), nHavg: T("nHo") / 12, jamAvg: T("jam") / 12 };
}
function compare(s, a) {
  const H = Object.assign({}, s.H, { ton: a.kapasitas_bak_ton ?? s.H.ton, m3: a.kapasitas_bak_m3 ?? s.H.m3, lph: a.solar_l_per_jam ?? s.H.lph, harga: a.harga_baru_usd ?? a.harga_contoh_usd ?? s.H.harga,
    nBan: a.jumlah_ban ?? s.H.nBan, uBan: a.umur_ban_jam ?? s.H.uBan, hBan: a.harga_ban_usd ?? s.H.hBan }), f = fleet(s, H), c = cost(H, s);
  return { nama: a.merk + " " + a.model, ph: f.ph, tot: c.tot, perBcm: bagi(c.tot, f.ph), solarBcm: bagi(H.lph, f.ph), dummy: a.harga_baru_usd == null };
}
const DB = () => DATA_ALAT.concat(S.baru);
function ctx(s, w) {
  const cb = w === "Lb" || w === "Hb", a = { L: s.L, H: s.H, Lb: s.Lb, Hb: s.Hb }[w] || s.H, Lx = cb ? s.Lb : s.L, Hx = cb ? s.Hb : s.H, m = model(s), f = cb ? m.fb : m.f, r = m.rows[0];
  return { harga: a.harga, kurs: s.kurs, sisa: a.sisa, umur: a.umur, jam: a.jam, bunga: s.bunga, asuransi: a.asr, konsumsiSolar: a.lph, hargaSolar: s.solar, pelumas: s.pel,
    nBan: a.nBan, hargaBan: a.hBan, umurBan: a.uBan, faktorPerbaikan: a.fRep, gaji: a.gaji, nOperator: a.nOpr, margin: s.margin, bucket: Lx.bucket, ff: Lx.ff, sf: Lx.sf,
    ctLoader: Lx.ct, efLoader: s.ef, densitas: cb ? s.densBB : s.dens, payloadBcm: f.pay, jarak: Hx.jarak, vIsi: Hx.vIsi, vKosong: Hx.vKosong, spot: Hx.spot, antri: Hx.antri, pass: Hx.pass,
    prodHauler: f.ph, prodLoader: f.pl, haulerBulat: f.nH, jamTersedia: s.jamT[0], PA: s.pa, UA: s.ua, jamRusak: s.jamT[0] * (1 - s.pa), volume: m.obT,
    tarif: s.tarifOB, overheadPct: s.ohd, pajakPct: s.pph, obTotal: m.obT, bbTotal: m.bbT, srAvg: m.sr, vol1: cb ? r.bbB : r.ob, plOB: f.pl, jamEf1: r.jam,
    nL1: cb ? r.nLb : r.nLo, nH1: cb ? r.nHb : r.nHo, perBcmOB: m.perBcmOB, perTonBB: m.perTonBB };
}
function warnings(s) {
  const w = [], m = model(s), mx = (k) => Math.max(...m.rows.map((r) => r[k]));
  if (s.pa > 1 || s.pa <= 0) w.push("Ketersediaan fisik alat harus antara 0 dan 100 persen."); if (s.ua > 1 || s.ua <= 0) w.push("Pemanfaatan alat harus antara 0 dan 100 persen.");
  if (s.L.ff > 1 || s.Lb.ff > 1) w.push("Faktor pengisian bucket lebih dari 1 tidak wajar."); if (s.L.sf > 1 || s.Lb.sf > 1) w.push("Faktor pengembangan material lebih dari 1 tidak wajar.");
  if (s.kurs <= 0 || s.solar <= 0) w.push("Kurs / harga solar harus > 0.");
  if (s.srAuto && s.sr <= 0) w.push("Stripping ratio harus lebih dari 0.");
  if (m.sr > 15) w.push("Stripping ratio rata-rata " + fmt(m.sr, 2) + " bank cubic meter per ton tinggi: periksa rencana tambang.");
  [["Lo", "nLo", "loader overburden"], ["Ho", "nHo", "hauler overburden"], ["Lb", "nLb", "loader batubara"], ["Hb", "nHb", "hauler batubara"]].forEach(([o, k, n]) => { if (s.own[o] > 0 && mx(k) < Infinity && mx(k) > s.own[o]) w.push(`Unit ${n} dimiliki ${s.own[o]}, kebutuhan puncak ${mx(k)}.`); });
  if (m.gp < 0) w.push("Laba kotor tahunan NEGATIF: biaya lebih besar dari pendapatan pada input saat ini.");
  if (m.f.mf > 1.3 || m.fb.mf > 1.3) w.push("Faktor kecocokan alat lebih dari 1,3: hauler terlalu banyak (antri).");
  return w;
}
const R = (k, v, w = "H") => `<b class="num" data-f="${k}" data-w="${w}">${v}</b>`;
const inp = (l, p, st = "any") => { const v = p.split(".").reduce((o, k) => o[k], S); return `<label>${l}<input type="number" step="${st}" data-p="${p}" value="${v}"></label>`; };
const tbl = (h, r) => `<div class="sc"><table><tr>${h.map((x) => `<th>${x}</th>`).join("")}</tr>${r.map((x) => `<tr>${x.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</table></div>`;
function bars(lab, ser, col) {
  const sw = Math.max(38, ...lab.map((l) => l.length * 5 + 8)), all = ser.flat(), mx = Math.max(1, ...all), mn = Math.min(0, ...all), W = Math.max(320, lab.length * sw), Hh = 150, y = (v) => 10 + (mx - v) / (mx - mn || 1) * Hh, bw = 30 / ser.length;
  let o = `<svg viewBox="0 0 ${W} ${Hh + 30}" width="${W}">`;
  lab.forEach((l, i) => { ser.forEach((s, j) => { const v = s[i], t = y(Math.max(v, 0)), h = Math.abs(y(v) - y(0)); o += `<rect x="${i * sw + 4 + j * bw}" y="${t}" width="${bw - 1}" height="${h}" fill="${col[j]}"/>`; });
    o += `<text x="${i * sw + 4}" y="${Hh + 24}" font-size="9">${l}</text>`; });
  return o + "</svg>";
}
const m0 = () => model(S);
const pick = (t) => { const x = S[t], list = DB().filter((a) => kindsOf(t).includes(a.jenis)), ms = [...new Set(list.map((a) => a.merk))], mo = list.filter((a) => a.merk === x.merk);
  return `<label>Merk<select data-sel="${t}" data-k="merk">${ms.map((m) => `<option ${m == x.merk ? "selected" : ""}>${m}</option>`).join("")}</select></label><label>Model<select data-sel="${t}" data-k="model">${mo.map((a) => `<option ${a.model == x.model ? "selected" : ""}>${a.model}</option>`).join("")}</select></label>`; };
const LBL = {
  kurs: "Kurs rupiah per dolar Amerika Serikat", solar: "Harga solar (rupiah per liter)", bunga: "Bunga per tahun", pel: "Pelumas (persen dari biaya solar)", margin: "Margin tarif sewa",
  pph: "Pajak penghasilan badan", ohd: "Biaya umum kantor pusat (persen dari pendapatan)", fixed: "Biaya tetap site (rupiah per bulan)", tarifOB: "Tarif overburden (rupiah per bank cubic meter)",
  tarifBB: "Tarif batubara (rupiah per ton)", dens: "Densitas overburden (ton per bank cubic meter)", densBB: "Densitas batubara (ton per bank cubic meter)",
  sr: "Stripping ratio (bank cubic meter overburden per ton batubara)", pa: "Ketersediaan fisik alat", ua: "Pemanfaatan alat yang siap", ef: "Efisiensi kerja",
  ton: "Kapasitas muatan (ton)", m3: "Kapasitas bak terisi penuh (meter kubik)", sf: "Faktor pengembangan material", jarak: "Jarak angkut satu arah (meter)",
  vIsi: "Kecepatan rata-rata saat bermuatan (kilometer per jam)", vKosong: "Kecepatan rata-rata saat kosong (kilometer per jam)", spot: "Waktu manuver dan buang muatan (menit)",
  antri: "Waktu antri di titik muat (menit)", pass: "Jumlah pengisian bucket per hauler", bucket: "Kapasitas bucket (meter kubik)", ff: "Faktor pengisian bucket", ct: "Waktu siklus loader (detik)",
  harga: "Harga alat baru (dolar Amerika Serikat)", umur: "Umur ekonomis (tahun)", jam: "Jam operasi per tahun", sisa: "Nilai sisa (persen dari harga)", asr: "Asuransi (persen per tahun)",
  lph: "Konsumsi solar (liter per jam)", nBan: "Jumlah ban per unit", hBan: "Harga ban (dolar Amerika Serikat per buah)", uBan: "Umur ban (jam)", fRep: "Faktor perbaikan (kali depresiasi)",
  gaji: "Gaji dan tunjangan operator (rupiah per bulan)", nOpr: "Jumlah operator per unit" };
const TABS = ["00 Panduan", "01 Dasar Proyek", "02 Produksi", "03 Biaya Alat", "04 Biaya Aktivitas", "05 Finansial", "06 Approval", "07 Kontrol"];
let tab = 0;
const V = [
  () => `<section><h2>Panduan 7 Fase</h2><p>Alur: 01 Dasar → 02 Produksi → 03 Biaya Alat → 04 Aktivitas → 05 Finansial → 06 Approval → 07 Kontrol. Semua angka hasil <b>bisa diklik</b> (garis putus oranye) untuk melihat asal rumus, alasan, asal angka, dan contoh hitungan. Input otomatis tersimpan (LocalStorage).</p><p class="note">Default dari riset Anda (data_biaya.js): kurs JISDOR 10 Des 2026 Rp18.387, solar industri Rp18.450 (sumber agregator; pembanding retail Pertamina Dexlite Rp23.700 dan Dex Rp25.200, jadi cek kontrak pasokan site), overhead 3%, biaya tetap site Rp1,995 miliar/bulan. Harga alat, solar alat, ban, gaji operator, tarif kontrak masih nilai contoh Excel/asumsi: ganti dengan data site. Dua armada: overburden dan batubara (masing-masing loader + hauler). Tiap bulan jumlah unit dan fleet dihitung dari target overburden, target batubara (ton ÷ densitas), dan jam efektif.</p>
   <button data-act="xlsx">Ekspor Excel</button> <button data-act="pdf">Ekspor PDF</button> <label>Import Excel<input type="file" id="imp" accept=".xlsx"></label> <button data-act="reset">Reset ke Contoh</button></section>`,
  () => `<section><h2>01 Dasar Proyek</h2><div class="g">${["kurs", "solar", "bunga", "pel", "margin", "pph", "ohd", "fixed", "tarifOB", "tarifBB", "dens", "densBB"].map((k) => inp(LBL[k], k)).join("")}</div></section>
   <section><h2>Stripping Ratio</h2><div class="g">${inp(LBL.sr, "sr")}<label>Mode<span><input type="checkbox" data-chk="srAuto" ${S.srAuto ? "checked" : ""}> Overburden = batubara × stripping ratio</span></label></div><p class="note">Stripping ratio rata-rata saat ini: ${R("stripping", fmt(model(S).sr, 2))} bank cubic meter per ton. Mode otomatis: target overburden per bulan mengikuti target batubara × stripping ratio; mode manual: stripping ratio dihitung dari overburden ÷ batubara.</p></section>
   <section><h2>Kalender & target 12 bulan</h2>${tbl(["Parameter", ...Array.from({ length: 12 }, (_, i) => "Bulan " + (i + 1))], [["Jam tersedia", ...S.jamT.map((v, i) => `<input type=number data-p="jamT.${i}" value=${v}>`)], ["Target overburden (bank cubic meter)", ...S.ob.map((v, i) => (S.srAuto ? fmt(obAt(S, i)) : `<input type=number data-p="ob.${i}" value=${v}>`))], ["Target batubara (ton)", ...S.bb.map((v, i) => `<input type=number data-p="bb.${i}" value=${v}>`)], ["Stripping ratio (bank cubic meter per ton)", ...S.bb.map((v, i) => fmt(bagi(obAt(S, i), v), 2))]])}</section>`,
  () => { const m = model(S), f = m.f, fb = m.fb, db = DB(), ms = [...new Set(db.map((a) => a.merk))], mod = db.filter((a) => a.merk === S.H.merk), pc = (v) => fmt(v * 100, 1) + "%";
    return `<section><h2>02 Produksi — Armada Overburden</h2><h3>Hauler overburden</h3><div class="g">${pick("H")}${["ton", "m3", "sf", "jarak", "vIsi", "vKosong", "spot", "antri", "pass"].map((k) => inp(LBL[k], "H." + k)).join("")}</div><h3>Loader overburden</h3><div class="g">${pick("L")}${["bucket", "ff", "sf", "ct"].map((k) => inp(LBL[k], "L." + k)).join("")}${["pa", "ua", "ef"].map((k) => inp(LBL[k], k)).join("")}</div><button data-act="baru">Tambah Alat Baru</button><p class="note">Memilih model mengisi spesifikasi dari data_alat.js (124 model riset Anda). Status data alat: ESTIMASI, kecuali spek CAT 777/785/789 (cat.com). Harga alat memakai harga contoh bila harga_baru_usd kosong.</p></section>
    <section><h2>Armada Batubara</h2><h3>Loader batubara</h3><div class="g">${pick("Lb")}${["bucket", "ff", "sf", "ct"].map((k) => inp(LBL[k], "Lb." + k)).join("")}</div><h3>Hauler batubara</h3><div class="g">${pick("Hb")}${["ton", "m3", "sf", "jarak", "vIsi", "vKosong", "spot", "antri", "pass"].map((k) => inp(LBL[k], "Hb." + k)).join("")}</div>
    <h3>Unit dimiliki (0 = tidak dibatasi)</h3><div class="g">${[["Lo", "Loader overburden"], ["Ho", "Hauler overburden"], ["Lb", "Loader batubara"], ["Hb", "Hauler batubara"]].map((x) => inp(x[1], "own." + x[0])).join("")}</div></section>
    <section><h2>Produktivitas & Fleet Matching</h2>${tbl(["Parameter", "Overburden", "Batubara"], [["Produktivitas loader (bank cubic meter per jam)", R("prodLoader", fmt(f.pl, 2), "L"), R("prodLoader", fmt(fb.pl, 2), "Lb")], ["Muatan hauler per trip (bank cubic meter)", fmt(f.pay, 2), fmt(fb.pay, 2)], ["Waktu siklus hauler (menit)", R("cycleTime", fmt(f.cyc, 2)), R("cycleTime", fmt(fb.cyc, 2), "Hb")], ["Produktivitas hauler (bank cubic meter per jam)", R("prodHauler", fmt(f.ph, 2)), R("prodHauler", fmt(fb.ph, 2), "Hb")], ["Jumlah hauler ideal per loader", R("fleetMatching", fmt(f.ideal, 2)), R("fleetMatching", fmt(fb.ideal, 2), "Hb")], ["Hauler per loader (dibulatkan) / faktor kecocokan alat", f.nH + " / " + fmt(f.mf, 2), fb.nH + " / " + fmt(fb.mf, 2)]])}</section>
    <section><h2>Kebutuhan Alat & Fleet di Pit (sesuai target overburden, batubara, dan jam efektif)</h2>${tbl(["Bulan", "Jam efektif", "Overburden (bank cubic meter)", "Batubara (ton)", "Stripping ratio", "Loader overburden", "Hauler overburden", "Fleet overburden", "Beban loader overburden", "Loader batubara", "Hauler batubara", "Fleet batubara", "Beban loader batubara", "Total alat"],
      m.rows.map((r) => [r.m, fmt(r.jam, 1), fmt(r.ob), fmt(r.bb), R("stripping", fmt(r.sr, 2)), R("kebutuhanUnit", r.nLo), R("kebutuhanUnit", r.nHo), R("fleetPit", r.fO.fleet + " fleet × " + r.fO.hauler_per_fleet + " hauler"), pc(r.uLo), R("kebutuhanUnit", r.nLb, "Lb"), R("kebutuhanUnit", r.nHb, "Hb"), R("fleetPit", r.fB.fleet + " fleet × " + r.fB.hauler_per_fleet + " hauler", "Hb"), pc(r.uLb), r.nLo + r.nHo + r.nLb + r.nHb]))}
      <p class="note">Fleet = jumlah loader; "a fleet × b hauler" = a fleet dengan b hauler per fleet. Beban loader = volume ÷ kemampuan unit terpasang (mendekati 100% = pas, rendah = alat kebanyakan karena pembulatan). Puncak: loader overburden ${Math.max(...m.rows.map((r) => r.nLo))}, hauler overburden ${Math.max(...m.rows.map((r) => r.nHo))}, loader batubara ${Math.max(...m.rows.map((r) => r.nLb))}, hauler batubara ${Math.max(...m.rows.map((r) => r.nHb))} unit. Alat support (dozer, grader, water truck, pompa) belum dihitung.</p></section>
    <section><h2>Bandingkan Alat (pilih 2-3)</h2><div class="g">${db.map((a, i) => (a.jenis !== "Hauler/Dump Truck" ? "" : `<label><span><input type=checkbox data-cmp="${i}" ${S.cmp.includes(i) ? "checked" : ""}> ${a.merk} ${a.model}</span></label>`)).join("")}</div>${(() => { const r = S.cmp.filter((i) => db[i] && db[i].jenis === "Hauler/Dump Truck").map((i) => compare(S, db[i])); if (r.length < 2) return "<p class=note>Pilih minimal 2 alat.</p>"; const mn = Math.min(...r.map((x) => x.perBcm)); return tbl(["Alat", "Produktivitas (bank cubic meter per jam)", "Biaya per jam", "Biaya per bank cubic meter", "Solar (liter per bank cubic meter)", ""], r.map((x) => [x.nama, fmt(x.ph, 1), rp(x.tot), rp(x.perBcm), fmt(x.solarBcm, 3), (x.perBcm === mn ? "✔ paling murah" : "") + (x.dummy ? " (harga/solar contoh)" : "")])); })()}</section>`; },
  () => { const U = [["L", "Loader overburden"], ["H", "Hauler overburden"], ["Lb", "Loader batubara"], ["Hb", "Hauler batubara"]], C = { L: m0().cL, H: m0().cH, Lb: m0().cLb, Hb: m0().cHb }, rows = [["Depresiasi", "depresiasi", "d"], ["Bunga", "bunga", "b"], ["Asuransi", "asuransi", "as"], ["Total biaya kepemilikan", "totalOwning", "own"], ["Solar", "solar", "so"], ["Pelumas", "pelumas", "pl"], ["Ban", "ban", "bn"], ["Perbaikan", "perbaikan", "rep"], ["Operator", "operator", "op"], ["Total biaya operasi", "totalOperating", "opr"], ["Total per jam", "totalOperating", "tot"], ["Tarif sewa", "tarifSewa", "sewa"]];
    return `<section><h2>03 Biaya Alat (Rp/jam)</h2><p class="note">ESTIMASI: harga alat memakai harga contoh (data_alat.js: harga_contoh_usd, sama untuk semua model sejenis) dan harga ban memakai contoh karena harga_ban_usd kosong. Isi harga dari penawaran dealer pada Parameter biaya di bawah.</p>${tbl(["Komponen", ...U.map((u) => u[1])], rows.map((r) => [r[0], ...U.map((u) => R(r[1], rp(C[u[0]][r[2]]), u[0]))]))}</section><section><h2>Parameter biaya</h2>${U.map((u) => `<h3>${u[1]}</h3><div class="g">${["harga", "umur", "jam", "sisa", "asr", "lph", "nBan", "hBan", "uBan", "fRep", "gaji", "nOpr"].map((k) => inp(LBL[k], u[0] + "." + k)).join("")}</div>`).join("")}</section>`; },
  () => { const m = model(S), pendTon = S.tarifBB + m.sr * S.tarifOB; return `<section><h2>04 Biaya Aktivitas</h2>${tbl(["Komponen", "Nilai", "Satuan"], [["Stripping ratio rata-rata", R("stripping", fmt(m.sr, 2)), "bank cubic meter per ton"], ["Biaya overburden (alat)", rp(m.perBcmOB), "rupiah per bank cubic meter"], ["Biaya penambangan batubara (alat)", rp(m.perTonBB), "rupiah per ton"], ["Biaya batubara termasuk beban overburden (stripping ratio × biaya overburden)", R("biayaTonBB", rp(m.perTonFull)), "rupiah per ton"], ["Pendapatan per ton batubara termasuk overburden (tarif batubara + stripping ratio × tarif overburden)", rp(pendTon), "rupiah per ton"], ["Total sistem per bank cubic meter (termasuk biaya tetap)", R("biayaPerBcm", rp(m.perBcm)), "rupiah per bank cubic meter"], ["Solar", R("solarPerBcm", fmt(m.solarBcm, 3)), "liter per bank cubic meter"]])}<p class="note">Biaya per ton batubara termasuk overburden dibandingkan dengan pendapatan per ton pada baris di bawahnya: selisihnya adalah margin per ton batubara sebelum overhead dan pajak.</p></section><section><h2>Simulasi What-If</h2><label>Harga solar naik <span id=v1>0</span>%<input type=range min=-30 max=50 value=0 data-wi></label><label>Ketersediaan fisik alat turun <span id=v2>0</span> poin persen<input type=range min=0 max=20 value=0 data-wi></label><label>Kurs naik <span id=v3>0</span>%<input type=range min=-20 max=30 value=0 data-wi></label><label>Stripping ratio naik <span id=v4>0</span>%<input type=range min=-30 max=50 value=0 data-wi></label><div id=wi></div></section>`; },
  () => { const m = model(S); return `<section><h2>05 Finansial</h2>${tbl(["Bulan", "Pendapatan", "Biaya", "Laba kotor", "Biaya umum kantor pusat", "Pajak", "Laba bersih"], [...m.rows.map((r) => [r.m, rp(r.rev), rp(r.biaya), rp(r.gp), rp(r.oh), rp(r.tax), rp(r.ln)]), ["Total", R("revenue", rp(m.rev)), rp(m.biaya), R("grossProfit", rp(m.gp)), R("overhead", rp(m.rows.reduce((a, r) => a + r.oh, 0))), R("pajak", rp(m.rows.reduce((a, r) => a + r.tax, 0))), R("labaBersih", rp(m.ln))]])}<h3>Pendapatan (oranye) dibanding biaya (hitam), dalam rupiah</h3>${bars(m.rows.map((r) => "Bulan " + r.m), [m.rows.map((r) => r.rev), m.rows.map((r) => r.biaya)], ["#f57c00", "#111"])}<h3>Biaya per bank cubic meter</h3>${bars(["Biaya per bank cubic meter", "Tarif overburden"], [[m.perBcm, S.tarifOB]], ["#f57c00"])}</section>`; },
  () => { const w = warnings(S), ok = !w.length; return `<section><h2>06 Approval</h2>${w.length ? w.map((x) => `<p class="neg">✖ ${x}</p>`).join("") : "<p>✔ Validasi lolos.</p>"}<p>Project Manager: <b>${S.appr.pm ? "Disetujui" : "Belum"}</b> <button data-act="pm">Ubah persetujuan Project Manager</button></p><p>Kantor Pusat: <b>${S.appr.ho ? "Disetujui" : "Belum"}</b> <button data-act="ho">Ubah persetujuan Kantor Pusat</button></p><h3>Status Master Budget: ${ok && S.appr.pm && S.appr.ho ? "✔ SIAP DIKUNCI" : "BELUM"}</h3></section>`; },
  () => { const m = model(S), b = { unit: m.nHavg, jam: m.jamAvg, PA: S.pa, UA: S.ua, prod: m.f.ph }, a = { unit: S.ak.unit, jam: m.jamAvg, PA: S.ak.pa, UA: S.ak.ua, prod: S.ak.prod }, ob = (x) => x.unit * x.jam * x.PA * x.UA * x.prod, wf = FM.waterfall.fn(b, a), lain = S.ak.total ? S.ak.total - ob(a) : 0;
    return `<section><h2>07 Kontrol (aktual dibanding anggaran, produksi hauler dalam bank cubic meter per bulan)</h2><div class="g">${inp("Unit aktual", "ak.unit")}${inp("Ketersediaan fisik alat aktual", "ak.pa")}${inp("Pemanfaatan alat aktual", "ak.ua")}${inp("Produktivitas aktual (bank cubic meter per jam)", "ak.prod")}${inp("Total aktual (bank cubic meter, opsional)", "ak.total")}</div>${tbl(["Efek", "bank cubic meter per bulan"], [["Anggaran", fmt(ob(b))], ...wf.map((r) => [{ unit: "Jumlah unit", PA: "Ketersediaan fisik alat", UA: "Pemanfaatan alat", prod: "Produktivitas" }[r[0]], R("waterfall", fmt(r[1]))]), ["Lainnya", fmt(lain)], ["Aktual", fmt(S.ak.total || ob(a))]])}${bars(["Jumlah unit", "Ketersediaan fisik", "Pemanfaatan alat", "Produktivitas", "Lainnya"], [[...wf.map((r) => r[1]), lain]], ["#f57c00"])}</section>`; }
];
function render() {
  document.getElementById("tabs").innerHTML = TABS.map((t, i) => `<button class="${i == tab ? "on" : ""}" data-tab="${i}">${t}</button>`).join("");
  document.getElementById("view").innerHTML = V[tab]();
  document.getElementById("warn").innerHTML = warnings(S).map((x) => `<div>⚠ ${x}</div>`).join("");
}
function pop(t) { const p = document.getElementById("pop"); p.innerHTML = `<article>${t}<br><br><button data-act="tutup">Tutup</button></article>`; p.hidden = false; }
function explain(k, w) { const f = FM[k]; if (!f) return; const c = ctx(S, w || "H");
  pop(`<b>${f.nama}</b>\n\n<b>Asal rumus:</b> ${f.rumus_teks}\n(kode: ${f.rumus_kode})\n\n<b>Alasan:</b> ${f.alasan}\n\n<b>Asal angka:</b> ${f.asal_angka}\n\n<b>Contoh (angka Anda):</b>\n${f.contoh_perhitungan(c)}\n\n<b>Referensi:</b> ${f.referensi}`); }
function flat(o, p = "", out = {}) { for (const k in o) { const v = o[k], q = p ? p + "." + k : k; if (v && typeof v === "object") flat(v, q, out); else out[q] = v; } return out; }
function setP(p, v) { const k = p.split("."); let o = S; for (let i = 0; i < k.length - 1; i++) o = o[k[i]]; o[k[k.length - 1]] = v; }
function whatIf() {
  const g = (i) => +document.querySelectorAll("[data-wi]")[i].value, s2 = J(S); [1, 2, 3, 4].forEach((n, i) => (document.getElementById("v" + n).textContent = g(i)));
  s2.solar *= 1 + g(0) / 100; s2.pa = Math.max(0.01, s2.pa - g(1) / 100); s2.kurs *= 1 + g(2) / 100; s2.ob = s2.ob.map((v) => v * (1 + g(3) / 100)); s2.sr *= 1 + g(3) / 100;
  const a = model(S), b = model(s2), u = (m) => m.rows.reduce((x, r) => Math.max(x, r.nLo + r.nHo + r.nLb + r.nHb), 0);
  document.getElementById("wi").innerHTML = tbl(["", "Awal", "Skenario", "Selisih"], [["Biaya per bank cubic meter", rp(a.perBcm), rp(b.perBcm), rp(b.perBcm - a.perBcm)], ["Biaya per ton batubara termasuk overburden", rp(a.perTonFull), rp(b.perTonFull), rp(b.perTonFull - a.perTonFull)], ["Laba kotor", rp(a.gp), rp(b.gp), rp(b.gp - a.gp)], ["Total alat puncak (unit)", u(a), u(b), u(b) - u(a)]]) +
    `<p class="note">Kenapa berubah: solar & pelumas naik ikut harga solar; kurs menaikkan depresiasi, bunga, asuransi dan ban (harga dalam USD); Ketersediaan fisik alat turun mengurangi jam efektif sehingga unit bertambah; Stripping ratio naik menambah volume overburden (jumlah alat dan biaya naik) dan membebani tiap ton batubara.</p>`;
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
    else if (t.id === "btnTanya") pop(tanyaBebas(document.getElementById("tanya").value, ctx(S, "H")).replace(/</g, "&lt;"));
  });
  document.addEventListener("change", (e) => { const t = e.target, d = t.dataset;
    if (d.chk) { S[d.chk] = t.checked; save(); render(); } else if (d.p) { setP(d.p, parseFloat(t.value) || 0); save(); render(); }
    else if (d.sel) { const x = S[d.sel]; x[d.k] = t.value; if (d.k === "merk") x.model = DB().find((a) => kindsOf(d.sel).includes(a.jenis) && a.merk === t.value).model; applyAlat(S, d.sel); save(); render(); }
    else if (d.cmp) { const i = +d.cmp; S.cmp = t.checked ? [...S.cmp, i].slice(-3) : S.cmp.filter((x) => x !== i); save(); render(); }
    else if (t.id === "imp") { const r = new FileReader(); r.onload = (ev) => { const ws = XLSX.read(ev.target.result, { type: "array" }); XLSX.utils.sheet_to_json(ws.Sheets["Input"], { header: 1 }).forEach(([k, v]) => { try { if (typeof v === "number") setP(k, v); } catch (x) {} }); save(); render(); }; r.readAsArrayBuffer(t.files[0]); } });
  document.addEventListener("input", (e) => { if (e.target.dataset.wi !== undefined) whatIf(); });
  render();
}
function fillH() { const a = cariAlat(S.H.merk, S.H.model) || S.baru.find((x) => x.merk == S.H.merk && x.model == S.H.model); if (a) { if (a.kapasitas_bak_ton) S.H.ton = a.kapasitas_bak_ton; if (a.kapasitas_bak_m3) S.H.m3 = a.kapasitas_bak_m3; if (a.konsumsi_solar_lph) S.H.lph = a.konsumsi_solar_lph; if (a.harga_baru_usd) S.H.harga = a.harga_baru_usd; } }
if (typeof document !== "undefined" && document.getElementById("view")) init();
if (typeof module !== "undefined") module.exports = { model, cost, fleet, S, warnings };
