/* formulas.js - Budget Site Tambang Batubara Open Pit
 * Create by JIM. Semua rumus SELARAS dengan Excel (sheet 01-07) dan budget.py.
 * rumus_kode dibuat dari fungsi asli (fn.toString()) sehingga teks = kode yang dijalankan.
 * Konvensi: pembagi 0 -> hasil 0 (tidak pernah NaN). */

const bagi = (a, b) => (b && isFinite(a / b) ? a / b : 0);
const fmt = (n, d = 0) => (isFinite(n) ? Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d }) : "0");
const rp = (n) => "Rp " + fmt(n);
const pct = (n) => fmt(n * 100, 2) + "%";

/* Contoh angka bawaan = Excel (Excavator PC1250 OB / HD785). Aplikasi mengganti dengan angka user saat ini. */
const DEFAULT_CTX = {
  harga: 1150000, kurs: 16000, sisa: 0.2, umur: 5, jam: 5000, bunga: 0.08, asuransi: 0.02,
  konsumsiSolar: 95, hargaSolar: 13500, pelumas: 0.12, nBan: 6, hargaBan: 7500, umurBan: 4000,
  faktorPerbaikan: 0.9, gaji: 12000000, nOperator: 2, margin: 0.15,
  bucket: 6.7, ff: 0.85, sf: 0.8, ctLoader: 28, efLoader: 0.83, densitas: 2.2,
  payloadBcm: 41.3636, jarak: 2500, vIsi: 22, vKosong: 32, spot: 2.5, antri: 1, pass: 10,
  obTotal: 7200000, bbTotal: 1415000, srAvg: 5.09, vol1: 520000, plOB: 486.19, jamEf1: 413.1, nL1: 3, nH1: 12, perBcmOB: 30000, perTonBB: 25000,
  unitPuncak: 3, investasi: 55200000000, hematBulan: 1000000000,
  prodHauler: 104.71, prodLoader: 486.19, haulerBulat: 5,
  jamTersedia: 540, PA: 0.9, UA: 0.85, target: 520000, kapUnit: 200845, volume: 7200000,
  tarif: 43500, biayaTotal: 0, overheadPct: 0.05, pajakPct: 0.22, jamRusak: 54, jamStandby: 81
};
const hargaRp = (c) => c.harga * c.kurs;
const dep = (c) => bagi(hargaRp(c) * (1 - c.sisa), c.umur * c.jam);
const inv = (c) => hargaRp(c) * ((1 - c.sisa) * (c.umur + 1) / (2 * c.umur) + c.sisa);

const F = (nama, rumus_teks, fn, alasan, asal_angka, contoh, referensi) =>
  ({ nama, rumus_teks, fn, rumus_kode: fn.toString(), alasan, asal_angka, contoh_perhitungan: contoh, referensi });

const FORMULAS = {
  depresiasi: F("Depresiasi (Rp/jam)", "harga x (1 - nilai sisa) / (umur x jam operasi per tahun)",
    (h, s, u, j) => bagi(h * (1 - s), u * j),
    "Alat 'habis' sedikit tiap jam kerja. Seperti mobil: harga beli dikurangi harga jual kembali, dibagi total jam pakainya. Nilai sisa tidak ikut dihabiskan.",
    "Sheet 03_Biaya_Alat kolom Harga, Umur, Jam/thn, Nilai sisa; default dari data_alat.js (harga_baru_usd, umur_ekonomis, jam_operasi_tahun). Kurs dari data_biaya.js (kurs).",
    (c) => `Harga Rp = ${fmt(c.harga)} x ${fmt(c.kurs)} = ${rp(hargaRp(c))}\nBisa disusutkan = ${rp(hargaRp(c))} x (1 - ${c.sisa}) = ${rp(hargaRp(c) * (1 - c.sisa))}\nTotal jam umur = ${c.umur} x ${fmt(c.jam)} = ${fmt(c.umur * c.jam)}\nDepresiasi = ${rp(dep(c))} /jam`,
    "Asumsi Perusahaan; metode garis lurus (Caterpillar Performance Handbook, bab Owning & Operating Cost)"),
  bunga: F("Bunga (Rp/jam)", "investasi rata-rata x bunga% / jam per tahun; investasi rata-rata = harga x [(1 - sisa) x (umur + 1) / (2 x umur) + sisa]",
    (h, s, u, j, b) => bagi(h * ((1 - s) * (u + 1) / (2 * u) + s) * b, j),
    "Uang yang tertanam di alat ada biayanya (bunga leasing/bank). Nilai alat turun tiap tahun, jadi bunga dihitung dari nilai RATA-RATA, bukan harga awal.",
    "Bunga %/thn dari data_biaya.js (bunga_leasing, rentang pasar); harga dan umur dari baris alat.",
    (c) => `Investasi rata-rata = ${rp(inv(c))}\nBunga/tahun = ${rp(inv(c))} x ${pct(c.bunga)} = ${rp(inv(c) * c.bunga)}\nBunga/jam = ${rp(inv(c) * c.bunga)} / ${fmt(c.jam)} = ${rp(bagi(inv(c) * c.bunga, c.jam))}`,
    "Caterpillar Performance Handbook (investasi rata-rata); suku bunga: BI/OJK/leasing (lihat data_biaya.js)"),
  asuransi: F("Asuransi (Rp/jam)", "investasi rata-rata x asuransi% / jam per tahun",
    (h, s, u, j, a) => bagi(h * ((1 - s) * (u + 1) / (2 * u) + s) * a, j),
    "Premi dibayar per tahun atas nilai alat; dibagi jam kerja supaya jadi biaya per jam seperti komponen lain.",
    "Tarif asuransi %/thn dari data_biaya.js (asuransi_alat_berat); investasi rata-rata sama dengan Bunga.",
    (c) => `Asuransi/tahun = ${rp(inv(c))} x ${pct(c.asuransi)} = ${rp(inv(c) * c.asuransi)}\nAsuransi/jam = ${rp(bagi(inv(c) * c.asuransi, c.jam))}`,
    "Asumsi Perusahaan; polis asuransi alat berat"),
  solar: F("Solar (Rp/jam)", "konsumsi solar (liter/jam) x harga solar (Rp/liter)",
    (k, hs) => k * hs,
    "Biaya terbesar alat besar. Mesin menelan sekian liter tiap jam, kali harga di tangki site.",
    "Konsumsi: data_alat.js (konsumsi_solar_lph). Harga: sheet 01_Dasar_Proyek / data_biaya.js (solar_industri).",
    (c) => `Solar = ${c.konsumsiSolar} liter/jam x ${rp(c.hargaSolar)} = ${rp(c.konsumsiSolar * c.hargaSolar)} /jam`,
    "Spesifikasi pabrikan; harga Pertamina/ESDM"),
  pelumas: F("Pelumas & Filter (Rp/jam)", "biaya solar x persentase pelumas",
    (solarJam, p) => solarJam * p,
    "Oli, grease, dan filter sulit dicatat per jam, jadi dipakai rule of thumb: sekian persen dari solar.",
    "Persentase dari data_biaya.js (pelumas_persen_solar, rentang 10-15%); solar dari rumus Solar.",
    (c) => `Pelumas = ${rp(c.konsumsiSolar * c.hargaSolar)} x ${pct(c.pelumas)} = ${rp(c.konsumsiSolar * c.hargaSolar * c.pelumas)} /jam`,
    "Caterpillar Performance Handbook (acuan 10-15%); Asumsi Perusahaan"),
  ban: F("Ban OTR (Rp/jam)", "jumlah ban x harga ban (USD) x kurs / umur ban (jam)",
    (n, hUsd, kurs, umurBan) => bagi(n * hUsd * kurs, umurBan),
    "Ban ukuran besar mahal dan aus oleh batu serta jalan jelek. Total harga set ban dibagi jam hidupnya. Mahal bila harga tinggi atau umur ban pendek.",
    "data_alat.js (jumlah_ban, harga_ban_usd, umur_ban_jam); kurs dari 01_Dasar_Proyek.",
    (c) => `Ban = ${c.nBan} x ${fmt(c.hargaBan)} x ${fmt(c.kurs)} / ${fmt(c.umurBan)} = ${rp(bagi(c.nBan * c.hargaBan * c.kurs, c.umurBan))} /jam`,
    "Dealer ban OTR (Bridgestone, Michelin, dll); Asumsi Perusahaan"),
  perbaikan: F("Perbaikan & Sparepart (Rp/jam)", "depresiasi x faktor perbaikan",
    (depJam, f) => depJam * f,
    "Makin mahal alatnya, makin mahal onderdilnya. Faktor perbaikan memakai depresiasi sebagai patokan.",
    "Faktor dari data_biaya.js (faktor_perbaikan per jenis alat); depresiasi dari rumus Depresiasi.",
    (c) => `Perbaikan = ${rp(dep(c))} x ${c.faktorPerbaikan} = ${rp(dep(c) * c.faktorPerbaikan)} /jam`,
    "Caterpillar Performance Handbook / Komatsu Specs & Application Handbook"),
  operator: F("Operator (Rp/jam)", "gaji per bulan x operator per unit / (jam operasi per tahun / 12)",
    (gaji, n, jam) => bagi(gaji * n, jam / 12),
    "Gaji dibayar per bulan walau alat hanya jalan sekian jam; dua operator per unit karena 2 shift.",
    "data_biaya.js (gaji_operator: pokok, roster, makan, BPJS, lembur); jam dari baris alat.",
    (c) => `Jam/bulan = ${fmt(c.jam)} / 12 = ${fmt(c.jam / 12, 1)}\nOperator = ${rp(c.gaji)} x ${c.nOperator} / ${fmt(c.jam / 12, 1)} = ${rp(bagi(c.gaji * c.nOperator, c.jam / 12))} /jam`,
    "BPS/UMK Pemprov; survei gaji; Asumsi Perusahaan"),
  totalOwning: F("Total Owning Cost (Rp/jam)", "depresiasi + bunga + asuransi",
    (d, b, a) => d + b + a,
    "Biaya yang tetap ada selama alat dimiliki, jalan atau diam.", "Jumlah tiga komponen di atas (sheet 03).",
    (c) => `Owning = ${rp(dep(c))} + ${rp(bagi(inv(c) * c.bunga, c.jam))} + ${rp(bagi(inv(c) * c.asuransi, c.jam))} = ${rp(dep(c) + bagi(inv(c) * (c.bunga + c.asuransi), c.jam))}`,
    "Caterpillar Performance Handbook"),
  totalOperating: F("Total Operating Cost (Rp/jam)", "solar + pelumas + ban + perbaikan + operator",
    (s, p, b, r, o) => s + p + b + r + o,
    "Biaya yang hanya muncul saat alat bekerja.", "Jumlah lima komponen operating (sheet 03).",
    (c) => { const s = c.konsumsiSolar * c.hargaSolar, b = bagi(c.nBan * c.hargaBan * c.kurs, c.umurBan), o = bagi(c.gaji * c.nOperator, c.jam / 12);
      return `${rp(s)} + ${rp(s * c.pelumas)} + ${rp(b)} + ${rp(dep(c) * c.faktorPerbaikan)} + ${rp(o)} = ${rp(s + s * c.pelumas + b + dep(c) * c.faktorPerbaikan + o)} /jam`; },
    "Caterpillar Performance Handbook"),
  tarifSewa: F("Tarif Sewa (Rp/jam)", "(owning + operating) x (1 + margin)",
    (own, opr, m) => (own + opr) * (1 + m),
    "Harga jual per jam ke fase biaya aktivitas: biaya pokok ditambah keuntungan.", "Margin dari input sheet 03 (Asumsi Perusahaan).",
    (c) => { const t = 2862960; return `(${rp(t)}) x (1 + ${pct(c.margin)}) = ${rp(t * (1 + c.margin))} /jam (contoh total biaya Excel PC1250)`; },
    "Asumsi Perusahaan"),
  prodLoader: F("Produktivitas Loader (bcm/jam)", "bucket x fill factor x swell factor x 3600 / cycle time x efisiensi",
    (b, ff, sf, ct, ef) => bagi(b * ff * sf * 3600, ct) * ef,
    "Berapa bank cubic meter yang bisa digali per jam. Bucket diisi tidak penuh (FF), material mengembang (SF), dan alat tidak kerja tiap menit (efisiensi).",
    "data_alat.js (kapasitas_bucket_m3); FF, SF, cycle time, efisiensi: sheet 02_Produksi (input).",
    (c) => `${c.bucket} x ${c.ff} x ${c.sf} x 3600 / ${c.ctLoader} x ${c.efLoader} = ${fmt(bagi(c.bucket * c.ff * c.sf * 3600, c.ctLoader) * c.efLoader, 2)} bcm/jam`,
    "Caterpillar Performance Handbook; Komatsu Specs & Application Handbook"),
  prodHauler: F("Produktivitas Hauler (bcm/jam)", "payload bcm x 60 / cycle time hauler x efisiensi",
    (payload, cycle, ef) => bagi(payload * 60, cycle) * ef,
    "Berapa bcm yang bisa diangkut truk per jam: muatan per trip dikali jumlah trip per jam.", "Payload: data_alat.js; cycle time dari rumus Cycle Time; efisiensi 02_Produksi.",
    (c) => `${fmt(c.payloadBcm, 2)} x 60 / 19,67 x 0,83 = ${fmt(bagi(c.payloadBcm * 60, 19.6723) * 0.83, 2)} bcm/jam`,
    "Komatsu Specs & Application Handbook"),
  cycleTime: F("Cycle Time Hauler (menit)", "loading + (jarak/vIsi x 60) + (jarak/vKosong x 60) + spotting/dumping + antri",
    (pass, ct, km, vi, vk, spot, antri) => (pass * ct) / 60 + bagi(km, vi) * 60 + bagi(km, vk) * 60 + spot + antri,
    "Satu putaran truk: diisi, jalan penuh, balik kosong, manuver buang, dan menunggu.", "Jarak, kecepatan, spot, antri: 02_Produksi (input); pass x cycle time loader.",
    (c) => { const L = c.pass * c.ctLoader / 60, a = c.jarak / 1000 / c.vIsi * 60, b = c.jarak / 1000 / c.vKosong * 60;
      return `Loading ${fmt(L, 2)} + isi ${fmt(a, 2)} + kosong ${fmt(b, 2)} + spot ${c.spot} + antri ${c.antri} = ${fmt(L + a + b + c.spot + c.antri, 2)} menit`; },
    "Komatsu / Caterpillar Handbook"),
  fleetMatching: F("Fleet Matching (hauler per loader & MF)", "ideal = prod loader / prod hauler; MF = n x waktu loading / cycle time",
    (pl, ph) => bagi(pl, ph),
    "Jumlah truk yang pas supaya excavator tidak menganggur dan truk tidak antri. MF mendekati 1 ideal; lebih dari 1 truk antri.", "Hasil Produktivitas Loader dan Hauler.",
    (c) => `Ideal = ${fmt(c.prodLoader, 2)} / ${fmt(c.prodHauler, 2)} = ${fmt(bagi(c.prodLoader, c.prodHauler), 2)} -> dibulatkan ${Math.ceil(bagi(c.prodLoader, c.prodHauler))} unit`,
    "Caterpillar Performance Handbook (match factor)"),
  jamEfektif: F("Jam Efektif per Unit (jam/bulan)", "jam kerja tersedia x PA x UA",
    (jam, pa, ua) => jam * pa * ua,
    "Dari jam kalender, dipotong jam alat rusak (PA) dan jam alat tidak dipakai (UA).", "01_Dasar_Proyek (jam tersedia) dan 02_Produksi (PA, UA).",
    (c) => `${fmt(c.jamTersedia)} x ${c.PA} x ${c.UA} = ${fmt(c.jamTersedia * c.PA * c.UA, 2)} jam`, "Asumsi Perusahaan"),
  biayaPerBcm: F("Biaya per bcm (Rp/bcm)", "(jumlah unit x jam efektif x total biaya per jam) / volume (bcm)",
    (unit, jamEf, biayaJam, vol) => bagi(unit * jamEf * biayaJam, vol),
    "Harga pokok untuk menggali satu bcm; pembanding langsung terhadap tarif kontrak.", "Sheet 04_Biaya_Aktivitas.",
    (c) => `Biaya per bcm = biaya aktivitas / ${fmt(c.volume)} bcm (isi dari sheet 04)`, "Asumsi Perusahaan"),
  biayaPerTon: F("Biaya per ton (Rp/ton)", "biaya aktivitas batubara / ton",
    (biaya, ton) => bagi(biaya, ton),
    "Sama dengan biaya per bcm, tetapi untuk batubara.", "Sheet 04 dan target ton 01_Dasar_Proyek.",
    () => "Biaya per ton = total biaya aktivitas batubara / target ton", "Asumsi Perusahaan"),
  solarPerBcm: F("Solar per bcm (liter/bcm)", "konsumsi solar per jam / produktivitas per jam",
    (lph, prod) => bagi(lph, prod),
    "Berapa liter solar untuk satu bcm; indikator efisiensi bahan bakar.", "Konsumsi: data_alat.js; produktivitas: rumus loader/hauler.",
    (c) => `${c.konsumsiSolar} / ${fmt(c.prodLoader, 2)} = ${fmt(bagi(c.konsumsiSolar, c.prodLoader), 3)} liter/bcm`, "Spesifikasi pabrikan"),
  revenue: F("Revenue (Rp)", "volume OB x tarif OB + ton batubara x tarif batubara",
    (volOB, tarifOB, ton, tarifTon) => volOB * tarifOB + ton * tarifTon,
    "Pendapatan = apa yang dikerjakan dikali tarif kontrak.", "Tarif: 01_Dasar_Proyek (kontrak); volume: target produksi.",
    (c) => `${fmt(c.volume)} x ${rp(c.tarif)} = ${rp(c.volume * c.tarif)} (OB saja)`, "Kontrak"),
  grossProfit: F("Gross Profit (Rp)", "revenue - biaya langsung (alat + aktivitas)",
    (rev, biaya) => rev - biaya, "Sisa uang setelah membayar biaya operasi lapangan.", "Revenue dan sheet 04.", () => "Gross profit = revenue - total biaya aktivitas", "Asumsi Perusahaan"),
  overhead: F("Overhead HO (Rp)", "revenue x overhead%",
    (rev, p) => rev * p, "Kantor pusat meminta bagian dari pendapatan.", "overheadPct dari 05_Finansial.", (c) => `Overhead = revenue x ${pct(c.overheadPct)}`, "Asumsi Perusahaan"),
  pajak: F("Pajak (Rp)", "maks(0, laba sebelum pajak) x tarif PPh badan",
    (ebt, t) => Math.max(0, ebt) * t, "Pajak hanya dikenakan bila untung.", "Tarif dari data_biaya.js (pph_badan 22%).", (c) => `Pajak = laba sebelum pajak x ${pct(c.pajakPct)}`, "DJP / Kemenkeu"),
  labaBersih: F("Laba Bersih (Rp)", "gross profit - overhead - pajak",
    (gp, oh, tax) => gp - oh - tax, "Yang benar-benar tersisa untuk perusahaan.", "Hasil rumus di atas.", () => "Laba bersih = GP - overhead - pajak", "Asumsi Perusahaan"),
  PA: F("PA - Physical Availability", "(jam tersedia - jam rusak) / jam tersedia",
    (tersedia, rusak) => bagi(tersedia - rusak, tersedia), "Seberapa sering alat siap kerja secara fisik.", "Input 02_Produksi / data aktual 07.",
    (c) => `(${c.jamTersedia} - ${c.jamRusak}) / ${c.jamTersedia} = ${pct(bagi(c.jamTersedia - c.jamRusak, c.jamTersedia))}`, "Standar KPI tambang"),
  UA: F("UA - Utilization of Availability", "jam kerja / (jam tersedia - jam rusak)",
    (kerja, siap) => bagi(kerja, siap), "Dari alat yang siap, berapa persen benar-benar dipakai.", "Input 02_Produksi / aktual 07.",
    (c) => `Jam siap = ${c.jamTersedia - c.jamRusak}; UA = jam kerja / jam siap`, "Standar KPI tambang"),
  efisiensi: F("Efisiensi Kerja", "menit efektif per jam / 60",
    (menit) => bagi(menit, 60), "Operator tidak bisa kerja penuh 60 menit per jam (ganti shift, doa, istirahat).", "Input 02_Produksi.",
    () => "50 menit / 60 = 83,33%", "Caterpillar Performance Handbook (tabel efisiensi)"),
  stripping: F("Stripping Ratio (bcm/ton)", "SR = volume overburden (bcm) / produksi batubara (ton)",
    (obBcm, tonBB) => bagi(obBcm, tonBB),
    "Berapa bcm tanah yang harus dibuang untuk mendapat 1 ton batubara. Makin besar SR, makin mahal tiap ton batubara karena beban kupas makin berat.",
    "Sheet 01_Dasar_Proyek (target OB dan target batubara per bulan); bisa juga dibalik: OB = batubara x SR (mode SR di Fase 01).",
    (c) => `SR = ${fmt(c.obTotal)} bcm / ${fmt(c.bbTotal)} ton = ${fmt(bagi(c.obTotal, c.bbTotal), 2)} bcm/ton`,
    "Mine plan site; praktik umum tambang terbuka"),
  kebutuhanUnit: F("Kebutuhan Unit Alat (unit)", "unit = ROUNDUP(volume bulan / (produktivitas per jam x jam efektif bulan))",
    (vol, prod, jamEf) => Math.ceil(bagi(vol, prod * jamEf)),
    "Target bulan harus dikerjakan dalam jam yang tersedia. Satu unit hanya mampu sekian bcm per bulan, jadi target dibagi kemampuan satu unit lalu dibulatkan ke atas (tidak ada 0,4 unit).",
    "Volume dari Fase 01 (OB bcm atau batubara ton / densitas); produktivitas dari Fase 02; jam efektif = jam tersedia x PA x UA.",
    (c) => `Kemampuan 1 unit = ${fmt(c.plOB, 2)} x ${fmt(c.jamEf1, 1)} = ${fmt(c.plOB * c.jamEf1)} bcm/bulan; unit = ${fmt(c.vol1)} / ${fmt(c.plOB * c.jamEf1)} = ${fmt(bagi(c.vol1, c.plOB * c.jamEf1), 2)} -> ${Math.ceil(bagi(c.vol1, c.plOB * c.jamEf1))} unit`,
    "Caterpillar Performance Handbook; Asumsi Perusahaan"),
  fleetPit: F("Fleet di dalam Pit", "jumlah fleet = jumlah loader; hauler per fleet = ROUNDUP(total hauler / jumlah loader)",
    (nLoader, nHauler) => ({ fleet: nLoader, hauler_per_fleet: Math.ceil(bagi(nHauler, nLoader)) }),
    "Satu fleet = satu excavator beserta truk yang melayaninya. Jumlah loader menentukan banyaknya fleet yang bekerja bersamaan di pit.",
    "Hasil Kebutuhan Unit loader dan hauler per bulan (Fase 02).",
    (c) => `Fleet = ${c.nL1} loader; hauler per fleet = ${c.nH1} / ${c.nL1} -> ${Math.ceil(bagi(c.nH1, c.nL1))} unit`,
    "Caterpillar Performance Handbook (fleet matching)"),
  biayaTonBB: F("Biaya per ton Batubara termasuk OB (Rp/ton)", "biaya penambangan batubara per ton + SR x biaya OB per bcm",
    (biayaTonBB, sr, biayaBcmOB) => biayaTonBB + sr * biayaBcmOB,
    "Untuk mendapat 1 ton batubara harus mengupas SR bcm tanah. Biaya kupas itu ikut dibebankan ke tiap ton batubara.",
    "Biaya per ton batubara dan biaya per bcm OB dari Fase 04; SR dari rumus Stripping Ratio.",
    (c) => `${rp(c.perTonBB)} + ${fmt(c.srAvg, 2)} x ${rp(c.perBcmOB)} = ${rp(c.perTonBB + c.srAvg * c.perBcmOB)} /ton`,
    "Praktik umum biaya tambang terbuka"),
  investasi: F("Investasi Alat (Rp)", "investasi = unit puncak x harga beli per unit (USD) x kurs",
    (unit, hargaUsd, kurs) => unit * hargaUsd * kurs,
    "Bila alat dibeli, uang sebesar harga beli semua unit yang bekerja bersamaan pada bulan puncak harus tersedia di awal.",
    "Unit puncak dari Fase 02; harga beli dari data_alat.js (rentang harga beli atau harga contoh); kurs dari Fase 01.",
    (c) => `${c.unitPuncak} x ${fmt(c.harga)} x ${fmt(c.kurs)} = ${rp(c.unitPuncak * c.harga * c.kurs)}`, "Penawaran dealer; Asumsi Perusahaan"),
  balikModal: F("Balik Modal Beli dibanding Sewa (bulan)", "balik modal = investasi / hemat kas per bulan; hemat kas = tarif sewa - (operasi + bunga + asuransi)",
    (inv, hemat) => bagi(inv, hemat),
    "Berapa bulan penghematan dari tidak menyewa dibutuhkan untuk menutup uang pembelian alat.",
    "Investasi dari rumus Investasi Alat; tarif sewa, biaya operasi, bunga, asuransi dari Fase 03.",
    (c) => `${rp(c.investasi)} / ${rp(c.hematBulan)} = ${fmt(bagi(c.investasi, c.hematBulan), 1)} bulan`, "Praktik analisis beli dibanding sewa"),
  waterfall: F("Waterfall Selisih (Rp)", "substitusi berurutan: unit -> PA -> UA -> produktivitas, sisanya Lainnya",
    (b, a) => { const out = (x) => x.unit * x.jam * x.PA * x.UA * x.prod; let cur = { ...b }, rows = [], prev = out(b);
      for (const k of ["unit", "PA", "UA", "prod"]) { cur[k] = a[k]; const now = out(cur); rows.push([k, now - prev]); prev = now; }
      return rows; },
    "Memecah selisih total jadi penyebabnya: satu faktor diganti ke aktual satu per satu.", "Budget dari 02-04; aktual dari 07_Kontrol.",
    () => "Efek = hasil setelah faktor diganti - hasil sebelumnya; selisih sisa = Lainnya", "Asumsi Perusahaan")
};

/* Tanya Bebas: cari rumus paling cocok dari kata kunci */
const SINONIM = { ban: "ban", solar: "solar", bbm: "solar", oli: "pelumas", pelumas: "pelumas", operator: "operator", gaji: "operator",
  depresiasi: "depresiasi", bunga: "bunga", asuransi: "asuransi", sewa: "tarifSewa", cycle: "cycleTime", siklus: "cycleTime",
  fleet: "fleetMatching", pit: "fleetPit", beli: "investasi", investasi: "investasi", modal: "balikModal", balik: "balikModal", sr: "stripping", stripping: "stripping", strip: "stripping", alat: "kebutuhanUnit", unit: "kebutuhanUnit", kebutuhan: "kebutuhanUnit", matching: "fleetMatching", hauler: "prodHauler", loader: "prodLoader", revenue: "revenue", pendapatan: "revenue",
  pajak: "pajak", overhead: "overhead", laba: "labaBersih", waterfall: "waterfall", selisih: "waterfall", pa: "PA", ua: "UA", efisiensi: "efisiensi" };
function tanyaBebas(q, ctx = DEFAULT_CTX) {
  const kata = (q || "").toLowerCase().split(/[^a-z0-9]+/);
  const key = kata.map((k) => SINONIM[k]).find(Boolean);
  if (!key) return "Rumus tidak ditemukan. Coba kata: ban, solar, pelumas, operator, depresiasi, produktivitas, cycle, fleet, revenue, pajak, PA, UA, waterfall.";
  const f = FORMULAS[key];
  return `${f.nama}\nRumus: ${f.rumus_teks}\nKenapa: ${f.alasan}\nAsal angka: ${f.asal_angka}\nContoh:\n${f.contoh_perhitungan(ctx)}\nReferensi: ${f.referensi}`;
}
/* Teks penjelasan (rumus_teks, alasan, asal_angka, referensi) dari riset pengguna; menimpa teks bawaan. rumus_kode & contoh tetap dari kode yang dijalankan. */
const TEKS_PENGGUNA = {"depresiasi":{"rumus_teks":"Harga x (1 - nilai sisa) / (umur x jam per tahun)","alasan":"Alat berat kehilangan nilai karena dipakai. Garis lurus dipilih karena sederhana dan lazim di budget kontraktor. Analogi: mobil 100 juta, tahun ke-5 laku 20 juta, selisih 80 juta dibagi total jam pakai.","asal_angka":"Sheet 03_Biaya_Alat. Harga dari data_alat.js (harga_baru_usd, jika null dipakai harga_contoh_usd) x kurs dari data_biaya.js (key kurs). Nilai sisa/umur: data_biaya.js (nilai_sisa) & data_alat.js (umur_ekonomis_tahun, jam_per_tahun).","referensi":"Asumsi Perusahaan / Caterpillar Performance Handbook (metode garis lurus)"},"bunga":{"rumus_teks":"Investasi rata-rata x bunga% / jam per tahun","alasan":"Modal yang tertanam di alat punya biaya. Nilai alat turun tiap tahun, jadi dipakai investasi rata-rata, bukan harga penuh.","asal_angka":"Sheet 03. Bunga% dari data_biaya.js key bunga (ESTIMASI, belum dari BI/OJK). Harga dan umur sama seperti Depresiasi.","referensi":"Caterpillar Performance Handbook (average annual investment); Asumsi Perusahaan"},"asuransi":{"rumus_teks":"Investasi rata-rata x asuransi% / jam per tahun","alasan":"Alat mahal berisiko rusak/hilang; premi dibebankan per jam supaya masuk tarif.","asal_angka":"Sheet 03. Asuransi% dari data_biaya.js key asuransi (ESTIMASI).","referensi":"Asumsi Perusahaan"},"solar":{"rumus_teks":"Konsumsi liter/jam x harga solar","alasan":"Solar biasanya komponen operating terbesar; harga solar naik langsung menaikkan biaya per bcm.","asal_angka":"Konsumsi: data_alat.js (solar_l_per_jam, ESTIMASI). Harga solar: Sheet 01, default data_biaya.js key solar_industri.","referensi":"ESDM / Pertamina (harga); brosur pabrikan (konsumsi)"},"pelumas":{"rumus_teks":"Biaya solar x pelumas%","alasan":"Oli, grease, dan filter dipakai sebanding dengan jam kerja mesin; praktik umum memperkirakannya sebagai persen dari solar.","asal_angka":"Sheet 03. pct dari data_biaya.js key pelumas_pct (rentang 10-15%, ESTIMASI).","referensi":"Caterpillar Performance Handbook / Asumsi Perusahaan"},"ban":{"rumus_teks":"Jumlah ban x harga ban USD x kurs / umur ban (jam)","alasan":"Ban OTR sangat mahal dan aus oleh jalan tambang; dibagi umur jam agar jadi biaya per jam. Hauler besar seperti HD785 punya 6 ban ukuran raksasa, jadi harganya terasa mahal.","asal_angka":"Sheet 03. Jumlah ban, ukuran: data_alat.js. Harga ban: data_alat.js harga_ban_usd (null: isi manual). Umur: data_biaya.js umur_ban.","referensi":"Asumsi Perusahaan / penawaran dealer ban"},"perbaikan":{"rumus_teks":"Depresiasi x faktor perbaikan%","alasan":"Makin tua alat, makin mahal servis. Handbook memakai faktor terhadap depresiasi supaya skala mengikuti harga alat.","asal_angka":"Sheet 03. Faktor dari data_biaya.js key faktor_perbaikan (ESTIMASI, belum dari Handbook).","referensi":"Caterpillar Performance Handbook / Komatsu"},"operator":{"rumus_teks":"Gaji per bulan x operator per unit / (jam per tahun / 12)","alasan":"Operator digaji bulanan, sedangkan alat dihitung per jam; gaji dibagi jam operasi sebulan.","asal_angka":"Sheet 03. Gaji: data_alat.js gaji_operator_bln / data_biaya.js gaji_operator (Asumsi). UMP Kaltim/Kalsel/Kalteng sebagai lantai.","referensi":"BPS / Pemprov (UMP) / Asumsi Perusahaan"},"totalOwning":{"rumus_teks":"Depresiasi + Bunga + Asuransi","alasan":"Biaya kepemilikan tetap ada walau alat parkir.","asal_angka":"Sheet 03 kolom owning.","referensi":"Caterpillar Performance Handbook"},"totalOperating":{"rumus_teks":"Solar + Pelumas + Ban + Perbaikan + Operator","alasan":"Biaya yang muncul hanya saat alat bekerja.","asal_angka":"Sheet 03 kolom operating.","referensi":"Caterpillar Performance Handbook"},"tarifSewa":{"rumus_teks":"(Owning + Operating) x (1 + margin%)","alasan":"Tarif internal per jam agar tiap alat menutup biayanya plus margin.","asal_angka":"Sheet 03. Margin: data_biaya.js margin_sewa (Asumsi).","referensi":"Asumsi Perusahaan"},"cycleTime":{"rumus_teks":"Loading + Angkut isi + Kembali kosong + Spot/dump + Antri","alasan":"Waktu satu putaran menentukan berapa trip per jam.","asal_angka":"Sheet 02: jarak, kecepatan, spot, antri, pass (input). Waktu loading dari cycle loader.","referensi":"Caterpillar/Komatsu Handbook (cycle time) / time study site"},"prodLoader":{"rumus_teks":"Bucket x Fill Factor x Swell Factor x (3600/cycle detik) x Efisiensi","alasan":"Berapa bcm yang digali per jam: ukuran bucket dikoreksi isian, pengembangan tanah, dan jam efektif.","asal_angka":"Sheet 02: bucket dari data_alat.js (kapasitas_bucket_m3), lainnya input.","referensi":"Caterpillar/Komatsu Performance Handbook"},"prodHauler":{"rumus_teks":"Payload bcm x 60 / cycle menit x Efisiensi","alasan":"Payload dibatasi berat (ton/densitas) atau volume bak (m3 x swell), diambil yang lebih kecil.","asal_angka":"Sheet 02. Kapasitas ton/m3 dari data_alat.js.","referensi":"Caterpillar/Komatsu Handbook"},"fleetMatching":{"rumus_teks":"Ideal = Prod loader / Prod hauler; MF = n x tLoad / cycle","alasan":"Supaya loader tidak menunggu hauler dan hauler tidak antri. MF mendekati 1 ideal.","asal_angka":"Sheet 02 (hasil Prod Loader & Hauler).","referensi":"Caterpillar Handbook (match factor)"},"jamEfektif":{"rumus_teks":"Jam kerja tersedia x PA x UA","alasan":"Alat tidak bekerja sepanjang jam kalender; PA (rusak) dan UA (tak dipakai) memotongnya.","asal_angka":"Sheet 01 (jam kerja, jam hujan) dan Sheet 02 (PA, UA).","referensi":"Asumsi Perusahaan / definisi standar alat berat"},"biayaPerBcm":{"rumus_teks":"Total biaya alat OB / volume OB","alasan":"Dibandingkan dengan tarif kontrak untuk melihat margin per bcm.","asal_angka":"Sheet 04.","referensi":"Kontrak"},"biayaPerTon":{"rumus_teks":"Total biaya alat batubara / volume ton","alasan":"Mengukur biaya hauling & penambangan batubara per ton.","asal_angka":"Sheet 04.","referensi":"Kontrak"},"solarPerBcm":{"rumus_teks":"Total liter solar OB / volume OB","alasan":"Indikator efisiensi bahan bakar; dipakai untuk melihat dampak harga solar.","asal_angka":"Sheet 04.","referensi":"Asumsi Perusahaan"},"revenue":{"rumus_teks":"Volume OB x tarif OB + Volume batubara x tarif batubara","alasan":"Pendapatan kontraktor dari tarif kontrak.","asal_angka":"Sheet 01 (target, tarif; default data_biaya.js tarif_ob / tarif_coal).","referensi":"Kontrak"},"grossProfit":{"rumus_teks":"Revenue - Total biaya site","alasan":"Selisih pendapatan dan seluruh biaya operasional site.","asal_angka":"Sheet 05.","referensi":"Asumsi Perusahaan"},"overhead":{"rumus_teks":"Revenue x overhead%","alasan":"Biaya kantor pusat dialokasikan ke site.","asal_angka":"Sheet 05; data_biaya.js overhead_ho (Asumsi).","referensi":"Asumsi Perusahaan"},"pajak":{"rumus_teks":"max(0, Laba sebelum pajak) x tarif","alasan":"Pajak hanya jika laba positif.","asal_angka":"Sheet 05; data_biaya.js pph_badan (22%).","referensi":"DJP / Kemenkeu (tarif PPh badan 22%)"},"labaBersih":{"rumus_teks":"Gross profit - Overhead - Pajak","alasan":"Laba akhir setelah overhead dan pajak.","asal_angka":"Sheet 05.","referensi":"Asumsi Perusahaan"},"PA":{"rumus_teks":"(Jam tersedia - jam breakdown) / jam tersedia","alasan":"Seberapa sering alat siap secara fisik.","asal_angka":"Sheet 02 (input) & Sheet 07 (aktual).","referensi":"Definisi standar"},"UA":{"rumus_teks":"Jam kerja / (jam tersedia - jam breakdown)","alasan":"Dari alat yang siap, berapa persen benar-benar dipakai.","asal_angka":"Sheet 02 & 07.","referensi":"Definisi standar"},"efisiensi":{"rumus_teks":"Menit efektif per jam / 60","alasan":"Koreksi karena operator istirahat, tunggu, dan lain-lain (mis. 50 menit/60 = 0,83).","asal_angka":"Sheet 02 (input).","referensi":"Caterpillar Handbook"},"stripping":{"rumus_teks":"SR = Volume OB (bcm) / Volume Batubara (ton); total setahun = jumlah OB 12 bulan / jumlah batubara 12 bulan","alasan":"SR menunjukkan berapa banyak tanah penutup yang harus dikupas untuk mendapat 1 ton batubara. Makin besar SR, makin mahal biaya per ton batubara, jadi SR dipakai menilai kelayakan dan membandingkan bulan. Analogi: mengupas 8 karung tanah demi 1 karung batubara berarti SR 8 : 1.","asal_angka":"Sheet 01_Dasar_Proyek dan 02_Produksi: baris Target OB (bcm) dan Target batubara (ton). Keduanya input pengguna (contoh dari Excel), bukan dari data_biaya.js atau data_alat.js.","referensi":"Definisi standar industri pertambangan (stripping ratio) / Asumsi Perusahaan"},"waterfall":{"rumus_teks":"V = n x jam x PA x UA x produktivitas; tiap faktor diganti dari budget ke aktual berurutan","alasan":"Menguraikan selisih volume menjadi penyebab: jumlah unit, PA, UA, produktivitas.","asal_angka":"Sheet 07 (hauler OB sebagai basis).","referensi":"Metode substitusi berurutan (Asumsi Perusahaan)"}};
for (const k in TEKS_PENGGUNA) if (FORMULAS[k]) Object.assign(FORMULAS[k], TEKS_PENGGUNA[k]);
if (typeof module !== "undefined") module.exports = { FORMULAS, tanyaBebas, bagi, fmt, DEFAULT_CTX };
