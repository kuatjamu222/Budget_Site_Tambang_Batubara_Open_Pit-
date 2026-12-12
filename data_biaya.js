/* data_biaya.js - Database biaya real Indonesia untuk Budget Site Tambang Batubara Open Pit (Create by JIM)
 * Diriset 12 Des 2026 dari web. TAHAP 1-3: solar, kurs, HBA, UMP, gaji operator, bunga kredit, PPh badan, faktor perbaikan, tarif kontrak. Bagian lain bernilai null
 * dan berstatus "Belum diriset" - JANGAN dianggap data resmi; isi manual atau tunggu tahap berikutnya.
 * Field wajib: nama_biaya, nilai, satuan, nilai_min, nilai_max, tahun_data, sumber (link), status_data, catatan.
 * status_data: "Resmi" | "Estimasi" | "Rentang Pasar" | "Asumsi Excel (dummy)" | "Belum diriset". */

const B = (nama_biaya, nilai, satuan, nilai_min, nilai_max, tahun_data, sumber, status_data, catatan) =>
  ({ nama_biaya, nilai, satuan, nilai_min, nilai_max, tahun_data, sumber, status_data, catatan });
const BELUM = (nama, satuan) => B(nama, null, satuan, null, null, null, "",
  "Belum diriset", "Data belum dicari/ditemukan di sumber publik, isi manual sesuai penawaran / kontrak site.");

const DATA_BIAYA = {
  meta: { tanggal_riset: "2026-12-12", tahap: "3 dari 3 (selesai riset; item tanpa data publik ditandai Belum diriset)",
    peringatan: "Excel contoh memakai kurs 16.000 dan solar 13.500; data pasar Des 2026 jauh lebih tinggi (lihat di bawah). Perbarui input Fase 01." },

  /* 1. HARGA SOLAR (Rp/liter) - sangat volatil sepanjang 2026 */
  solar: [
    B("Solar subsidi (Biosolar)", 6800, "Rp/liter", 6800, 6800, 2026,
      "https://www.antaranews.com/berita/5903183/harga-bbm-di-spbu-pertamina-stabil-per-7-desember-2026", "Resmi",
      "Per 1-7 Des 2026, tetap. Untuk sektor tertentu saja; kontraktor tambang umumnya tidak berhak memakai solar subsidi."),
    B("Dexlite (CN 51), Jabodetabek", 23700, "Rp/liter", 19700, 23700, 2026,
      "https://katadata.co.id/berita/energi/6b0e2a3c4c161/cek-harga-bbm-nonsubsidi-dari-pertamax-hingga-pertamina-dex-per-1-desember-2026", "Resmi",
      "Berlaku sejak 2 Sep 2026, belum berubah per 7 Des 2026. Rentang = Jul (19.700) s.d. Sep-Des (23.700). Kontan mencatat angka berbeda 24.200 (kemungkinan beda wilayah): cek Pertamina Patra Niaga untuk Kalimantan."),
    B("Pertamina Dex (CN 53), Jabodetabek", 25200, "Rp/liter", 14500, 25200, 2026,
      "https://www.antaranews.com/berita/5889647/harga-bbm-nonsubsidi-di-spbu-pertamina-tak-berubah-per-1-desember", "Resmi",
      "Naik dari 14.500 ke 23.900 pada 18 Apr 2026 (sumber: inilah.com); 25.200 sejak 2 Sep 2026."),
    B("Solar industri B40 (Pertamina Patra Niaga)", 30550, "Rp/liter", 28150, 30550, 2026,
      "https://industri.kontan.co.id/news/harga-solar-industri-b40-naik-jadi-rp-30550-per-liter-ini-penjelasan-pertamina", "Rentang Pasar",
      "Angka periode 15-30 Apr 2026 (terbaru yang ditemukan); harga industri direvisi tiap dua minggu. Harga Des 2026 belum ditemukan: minta penawaran/invoice supplier site (biasanya + ongkos angkut ke Kalimantan).")
  ],

  /* 2. KURS USD-IDR (JISDOR Bank Indonesia) */
  kurs: [
    B("JISDOR terbaru (11 Des 2026)", 18423, "Rp/USD", 17899, 18431, 2026,
      "https://www.lensaindonesia.com/rupiah-melemah-rp18-408-per-dolar-as-dipicu-ketidakpastian-msci/", "Resmi",
      "JISDOR BI. Rentang = 30 Jun 2026 (17.899) s.d. rekor terlemah 3 Des 2026 (18.431, sumber kontan). Referensi resmi harian: https://www.bi.go.id/id/fungsi-utama/moneter/informasi-kurs/default.aspx"),
    B("JISDOR 16 Okt 2026", 18052, "Rp/USD", null, null, 2026,
      "https://economy.okezone.com/read/2026/10/17/278/3248556/rupiah-melemah-tembus-rp18-000-per-dolar-as-tertekan-pengumuman-msci", "Resmi", "Titik data historis 2026."),
    B("Kurs rata-rata 2024", null, "Rp/USD", null, null, 2024, "https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx", "Belum diriset", "Hitung rata-rata dari tabel JISDOR BI."),
    B("Kurs rata-rata 2025", null, "Rp/USD", null, null, 2025, "https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx", "Belum diriset", "Hitung rata-rata dari tabel JISDOR BI."),
    B("Asumsi kurs budget 2026", null, "Rp/USD", null, null, 2026, "", "Belum diriset", "Isi kebijakan kurs budget perusahaan (disarankan di atas JISDOR terbaru).")
  ],

  /* 9. HBA - Harga Batubara Acuan ESDM (USD/ton, FOB Vessel) */
  hba: [
    B("HBA periode I Des 2026 (6.322 GAR)", 136.01, "USD/ton", 130.81, 136.01, 2026,
      "https://news.ddtc.co.id/data-alat/pungutan-komoditas/1824547/harga-batu-bara-acuan-periode-i-desember-2026-naik-jadi-us13601ton", "Resmi",
      "Kepmen ESDM 459.K/MB.01/MEM.B/2026, berlaku 1-14 Des 2026; sebelumnya 130,81. Dasar penetapan: Kepmen ESDM 268/2025. Rilis ESDM: https://esdm.go.id/id/media-center/arsip-berita/awali-desember-2026-harga-batu-bara-acuan-menguat-jadi-usd-13601-per-ton"),
    B("HBA III (3.400 GAR) periode I Des 2026", 51.57, "USD/ton", 50.05, 51.57, 2026,
      "https://ima-api.org/harga-acuan-batu-bara-hba-awal-desember-2026-kalori-tinggi-tembus-us13601-per-ton/", "Resmi", "Naik dari 50,05 (periode II Nov 2026)."),
    B("HBA periode II Jul 2026 (6.322 GAR)", 131.85, "USD/ton", null, null, 2026,
      "https://economy.okezone.com/read/2026/07/17/320/3230662/4-harga-batu-bara-acuan-juli-2026-tertinggi-usd131-85-per-ton", "Resmi", "Kepmen ESDM 285.K/MB.01/MEM.B/2026."),
    B("HBA Des 2025 (pembanding tahunan)", 98.26, "USD/ton", null, null, 2025,
      "https://www.fortuneidn.com/business/harga-batu-bara-acuan-desember-2026-naik-00-5mjpg-fs6tbl", "Resmi", "HBA Des 2026 naik 38,4% dibanding ini. HBA = acuan, BUKAN harga jual aktual kontrak.")
  ],

  /* Aturan teknis yang SUDAH diberikan dalam brief/Excel (belum diverifikasi ke sumber resmi) */
  pelumas_persen_solar: B("Pelumas & filter (% dari biaya solar)", 0.12, "faktor", 0.10, 0.15, 2026, "", "Asumsi Excel (dummy)",
    "12% = nilai di Excel; rentang 10-15% = acuan umum dari brief. Verifikasi ke Caterpillar Performance Handbook (tahap berikutnya)."),
  pph_badan: B("PPh Badan (tarif umum)", 0.22, "faktor", 0.11, 0.22, 2026,
    "https://pajak.go.id/id/artikel/badan-usaha-justru-tidak-terbebani-dengan-pp-202026-ini-penjelasannya", "Resmi",
    "22% = tarif umum (UU HPP 7/2021), tidak berubah di 2026 menurut DJP. Min 11% = fasilitas Pasal 31E (diskon 50%) hanya untuk omzet maks Rp50 miliar/tahun; Tbk dengan syarat tertentu 19%. Kontraktor tambang skala besar umumnya 22%. Aturan pajak/royalti tambang lain (PNBP, royalti) belum diriset."),

  /* BELUM DIRISET - tahap 2 dan 3 */
  gaji_operator: {
    gaji_pokok: B("Gaji operator alat berat (survei pasar)", 5000000, "Rp/bulan", 4000000, 6000000, 2026,
      "https://dealls.com/pengembangan-karir/gaji-pertambangan", "Rentang Pasar",
      "Rp4-6 juta/bulan (Dealls; konfirmasi Listrik Indonesia 15 Jun 2026: https://listrikindonesia.com/detail/20359/mau-kerja-di-tambang-ini-daftar-jabatan-dengan-gaji-fantastis). Nilai = titik tengah. Belum termasuk roster, makan, BPJS, lembur: Excel memakai Rp12 juta/bulan, kemungkinan biaya total per operator, verifikasi ke payroll kontraktor."),
    tunjangan_roster: BELUM("Tunjangan roster", "Rp/bulan"), tunjangan_makan: BELUM("Tunjangan makan", "Rp/bulan"),
    bpjs: BELUM("BPJS", "Rp/bulan"), lembur: BELUM("Lembur", "Rp/jam"),
    ump_kaltim: B("UMP Kalimantan Timur 2026", 3762431, "Rp/bulan", 3680000, 3762431, 2026,
      "https://ekonomi.bisnis.com/read/20251228/12/1939972/lengkap-daftar-ump-2026-di-38-provinsi-berlaku-mulai-1-januari", "Resmi",
      "Naik 5,12% (3.579.313 + 183.117). Sumber lain mencatat 3.680.000 (Kontan/Hukumonline) dan 3.759.313 (Detik): cek SK Gubernur Kaltim. UMK kab/kota lebih tinggi (mis. Berau Rp4,39 juta)."),
    ump_kalsel: B("UMP Kalimantan Selatan 2026", 3725000, "Rp/bulan", 3725000, 3725000, 2026,
      "https://ekonomi.bisnis.com/read/20251228/12/1939972/lengkap-daftar-ump-2026-di-38-provinsi-berlaku-mulai-1-januari", "Resmi",
      "Naik 6,54% (+228.805). Satu sumber (Detik) mencantumkan 3.686.138, tampaknya salah salin dari Kalteng. UMK Kab/Kota dapat lebih tinggi."),
    ump_kalteng: B("UMP Kalimantan Tengah 2026", 3686138, "Rp/bulan", 3686138, 4093071, 2026,
      "https://data.goodstats.id/statistic/simak-besaran-umk-provinsi-kalimantan-tengah-2026-5BtCb", "Resmi",
      "SK Gubernur 188.44/477/2025, naik 6,12%. Maks = UMK Barito Utara Rp4.093.071 (SK 188.44/492/2025). Ada UMSP sektor pertambangan: cek SK untuk nilainya.")
  },
  harga_ban: B("Harga ban OTR (per ukuran/merk)", null, "USD/pcs", null, null, null,
    "https://www.bridgestoneamericas.com/en/newsroom/press-releases/2026/bridgestone-launches-three-tires-at-conexpo-conagg", "Belum diriset",
    "Harga tidak dipublikasikan. Ukuran 27.00R49 untuk hauler kelas 100 ton (mis. HD785, CAT 777) dan 24.00R35 untuk kelas lebih kecil tersedia dari Bridgestone/Michelin/Yokohama. Listing marketplace indotrading tidak dipakai karena harga tidak cocok dengan ukuran. Minta penawaran dealer atau isi manual."),
  oli_dan_grease: BELUM("Oli mesin / hidrolik / grease", "Rp/liter"),
  bunga_leasing: B("Rata-rata bunga kredit rupiah bank (acuan leasing)", 0.0881, "faktor/tahun", 0.0876, 0.0881, 2026,
    "https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/Tren-Penurunan-Suku-Bunga-Kredit-Masih-Berlanjut.aspx", "Rentang Pasar",
    "8,76% (Mar 2026, OJK); 8,81% (Kontan 22 Sep 2026: https://keuangan.kontan.co.id/news/bunga-kredit-perbankan-menanti-arah-kebijakan-suku-bunga-bi). BI-Rate naik 100 bps Apr-Jul 2026 sehingga cenderung naik. Tarif leasing alat berat (Mandiri Tunas, BCA Finance, dll) belum ditemukan dan umumnya di atas rata-rata bank: minta penawaran leasing."),
  asuransi_alat_berat: BELUM("Tarif asuransi alat berat", "%/tahun"),
  faktor_perbaikan: B("Faktor perbaikan (x depresiasi), semua jenis alat", 0.9, "faktor", null, null, 2026,
    "https://www.ringpower.com/media/oujnpuga/caterpillarperfhandbook_ed50.pdf", "Asumsi Excel (dummy)",
    "0,9 = nilai di Excel, TIDAK ditemukan di sumber publik. Form O&O Caterpillar Performance Handbook (bagian Estimating Owning & Operating Costs) memakai biaya repair per jam yang diminta dari dealer Cat, bukan persentase tetap. Untuk Komatsu belum ditemukan. Minta data repair/PM per jam ke Trakindo / United Tractors atau pakai histori maintenance site."),
  tarif_kontrak: {
    ob: B("Pembanding tarif jasa tambang OB+batubara (turunan nilai kontrak)", null, "Rp/bcm", 33400, 39600, 2026,
      "https://bumainternational.com/attachment/028ar1srlyQxydS3yWJe.pdf", "Rentang Pasar",
      "BUKAN tarif resmi. Turunan kasar: kontrak BUMA-PKP (Kalteng) sekitar Rp12 triliun / 359,33 juta bcm = Rp33.400/bcm; Petrosea-SINI (Kalteng) Rp9,3 triliun (https://market.bisnis.com/read/20260724/192/1990675/petrosea-ptro-raih-kontrak-baru-rp93-triliun-dari-grup-sini) / 234,9 juta bcm (https://petrosea.com/wp-content/uploads/2025/12/Press-Release-Perkembangan-Terkini-Proyek-Jasa-Pertambangan-dan-Pembangunan-Hauling-Road_.pdf) = Rp39.600/bcm. Nilai kontrak mencakup batubara dan pekerjaan lain, jarak angkut tidak diketahui, sehingga hanya indikasi kasar. Isi tarif dari kontrak site Anda."),
    hauling: B("Tarif hauling batubara Kalimantan", null, "Rp/ton", null, null, null, "", "Belum diriset",
      "Data tarif per ton tidak dipublikasikan emiten (Adaro, Bukit Asam, ITMG, Bayan). Isi manual sesuai kontrak/tender.")
  },
  biaya_support: BELUM("Mess, catering, air, listrik genset, dewatering, jalan, reklamasi, K3, lingkungan", "Rp/bulan")
};

/* Ambil nilai default untuk input aplikasi; null berarti user wajib mengisi manual */
const getBiaya = (item) => (item && item.nilai !== null && item.nilai !== undefined ? item.nilai : null);
if (typeof module !== "undefined") module.exports = { DATA_BIAYA, getBiaya };
