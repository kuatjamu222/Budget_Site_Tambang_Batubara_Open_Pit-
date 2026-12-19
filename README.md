# Budget_Site_Tambang_Batubara_Open_Pit-

## Pembaruan: 02A Plan Produksi, 02B Fleet Matching, 02C Alat Support

- **02A Plan Produksi**: tabel 12 bulan (SR bisa diedit, Coal bisa diedit, OB = Coal x SR otomatis, Total Material, Sisa Cadangan) + grafik OB vs Coal dan grafik SR. SR bawaan 6; 5,5; 5; 5; 4,5; 4,5; 4; 4; 5; 5; 5,5; 6. Cadangan awal bawaan 1.500.000 ton (ganti sesuai data Anda).
- **02B Fleet Matching**: input jarak OB ke disposal 2,5 km, jarak Coal ke stockpile 1,5 km, panjang jalan 5 km, luas pit 20 Ha, jam kerja efektif 450 jam/bulan. Pilih loader dan hauler dari dropdown; Pass, Waktu Loading (Pass x 35 detik), Cycle Time, Hauler per Loader, dan Status (PAS / BOROS / TIDAK COCOK) dihitung otomatis. Excavator dan Dump Truck OB dan Coal dihitung otomatis dan langsung dipakai di 03, 04, 05.
- **02C Alat Support**: Grader, Water Truck, Dozer Support, Compactor, Pompa Dewatering, Wheel Loader, Fuel Truck, Service Truck, Light Vehicle dihitung dari input 02B, dengan peringatan "PIT BERISIKO BANJIR, TAMBAH POMPA" dan "JALAN BERDEBU, RISIKO KECELAKAAN".
- Asumsi yang saya pilih (ubah bila perlu): Pass dibulatkan ke bilangan bulat; Pass 4 = KURANG PAS (kuning); Dozer memakai OB bulan puncak; Alat utama = total excavator + dump truck bulan puncak; hari hujan bawaan 15 hari/bulan; karyawan bawaan 120; pompa dan water truck tersedia bawaan 0 (isi unit yang Anda punya).
- **Biaya alat support** (02C) dihitung dengan rumus biaya yang sama seperti loader dan hauler (kepemilikan + operasi), lalu masuk ke 03 (Rp/jam), 04 (Rp/bulan), dan 05 (biaya bulanan dan laba). Model dipilih dari database; Compactor, Fuel Truck, Service Truck, dan Light Vehicle tidak punya data di database, jadi harga dan solarnya HARUS diisi manual (dihitung Rp 0 dan ada peringatan sampai diisi). Investasi beli/sewa belum memasukkan alat support.
- **Investasi beli/sewa** (04 dan 05) sekarang memasukkan 9 alat support selain 4 alat utama.
- **Merk Hino (alat angkut):** 9 dump truck Hino di Indonesia ditambahkan ke data_alat.js (Dutro Dump 115 HD, 136 HD, 136 HDX, 136 HDX LSD, Ranger Dump FG, FM 260 JD, FM 280 JD, FM 285 JD, FM 340). Sumber sekunder: portal otomotif (oto.com, zigwheels.co.id) dan dua skripsi; harga = OTR (bukan harga pabrikan). Kolom `isi_manual` menandai data yang kosong di sumber (solar dan harga ban kosong untuk semua Hino; kapasitas bak atau harga kosong untuk sebagian). Aplikasi memberi peringatan "Data ... belum lengkap" sampai Anda mengisinya, dan status Pass menampilkan ISI KAPASITAS bila kapasitas bak kosong.
- **File tunggal:** `python3 build_single.py` menggabungkan semua file menjadi `dist/index.html` (hanya SheetJS untuk Excel yang tetap dimuat dari internet).
- Jam kerja efektif 450 jam dipakai untuk menghitung jumlah alat dan biaya; mengubah ketersediaan alat di What-If menurunkan jam itu secara proporsional.
- Rumus baru ada di `formulas.js` dan `budget.py` (sama persis). Data lama versi sebelumnya (SR tunggal dan OB manual) dimigrasikan otomatis; OB manual tidak dipakai lagi.

### Menjalankan tes
```
node --test tests/test_formulas.js tests/test_app.js tests/test_render.js tests/test_bundle.js
python3 -m unittest discover tests
```


Repository: https://github.com/kuatjamu222/Budget_Site_Tambang_Batubara_Open_Pit-

Aplikasi web 7 fase (Dasar Proyek → Produksi → Biaya Alat → Biaya Aktivitas → Finansial → Approval → Kontrol), semua hitungan di browser, tanpa backend dan tanpa login. Create by JIM.

## Isi folder
| File | Fungsi |
|---|---|
| index.html | Tampilan utama |
| style.css | Tema oranye/hitam, ramah HP |
| app.js | Logika 7 fase, pilih alat dari database, popup klik angka, Tanya Bebas, What-If, Bandingkan Alat, grafik, import/export |
| formulas.js | Rumus + asal rumus, alasan, asal angka, contoh hitungan, referensi (teks penjelasan dari riset Anda) |
| data_biaya.js | 43 item biaya (riset Anda + item terverifikasi tambahan) dengan sumber, rentang, status |
| data_alat.js | 124 model alat (riset Anda): {"Estimasi":121,"Resmi (spek) / Estimasi (biaya)":3} |
| budget.py | Versi Python untuk uji rumus; bisa membaca data_alat.js dan data_biaya.js |

## Cara pakai di GitHub Pages
1. Upload semua file di folder ini ke root repository `Budget_Site_Tambang_Batubara_Open_Pit-` (nama repo diakhiri tanda hubung).
2. Buka **Settings → Pages**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
3. Buka `https://kuatjamu222.github.io/Budget_Site_Tambang_Batubara_Open_Pit-/`.
4. Input tersimpan otomatis di LocalStorage browser. **Reset ke Contoh** mengembalikan nilai awal dari data_biaya.js dan data_alat.js.

## Kenapa GitHub Pages tidak bisa Python
GitHub Pages hanya menyajikan file statis (HTML, CSS, JavaScript) dan tidak punya server yang menjalankan Python. Karena itu `app.js` + `formulas.js` dipakai untuk website, sedangkan `budget.py` untuk uji rumus di laptop atau Google Colab. Keduanya memakai rumus yang sama.

## Cara jalankan budget.py
- **Google Colab:** upload `budget.py`, `data_alat.js`, `data_biaya.js` ke folder yang sama, lalu `%run budget.py`.
- **Laptop:** `python budget.py`.
- Penjelasan rumus: `tanya_rumus('ban')`. Uji skenario: `uji_solar_naik(0.10)`. Biaya alat dari database: `biaya_alat_db('Caterpillar','777')`.

## Stripping Ratio dan kebutuhan alat
- SR (bcm OB per ton batubara) per bulan dan rata-rata di Fase 01; mode "OB = batubara x SR".
- Fase 02 menghitung unit loader dan hauler OB dan batubara tiap bulan dari target, jam efektif (jam tersedia x PA x UA) dan produktivitas, plus fleet di pit dan beban loader. Isi "Unit dimiliki" untuk peringatan kekurangan alat.
- Fase 04: biaya per bcm OB, per ton batubara, dan per ton batubara termasuk beban OB (SR x biaya OB).

## Penyesuaian terhadap riset Anda
- **data_alat.js:** dipakai apa adanya (124 model). Perubahan: 3 model Caterpillar hauler (777, 785, 789) memakai spek resmi cat.com (nilai lama adalah estimasi kelas, mis. 785 = 136 t/78 m3, resmi 147 t/110 m3). Status tertera di tiap baris.
- **data_biaya.js:** dipakai apa adanya. Item kosong diisi dari riset terverifikasi (solar subsidi, Dexlite, gaji pokok) dan ditambah 6 item (Pertamina Dex, solar industri B40 April, diesel swasta, JISDOR 11 Des, bunga kredit bank, pembanding tarif OB).
- **formulas.js:** teks penjelasan (rumus_teks, alasan, asal_angka, referensi) dari file Anda dipakai untuk rumus yang sama; kode rumus dan contoh hitungan memakai versi yang dijalankan aplikasi. Rumus tambahan: kebutuhan unit, fleet di pit, biaya per ton termasuk OB.
- **Default aplikasi:** kurs Rp18.387, solar industri Rp18.450, pelumas 12%, bunga 8%, overhead 3%, biaya tetap site Rp1,995 miliar/bulan (jumlah fx_*), tarif OB Rp43.500/bcm, batubara Rp44.500/ton, semua dari data_biaya.js.

## Status data dan hal yang perlu dicek
- **Harga solar:** default Rp18.450 (solar industri, sumber agregator hargasolarindustri.com periode 1-14 Des 2026) tidak bisa saya verifikasi ke Pertamina. Harga retail Pertamina per 1 Des 2026: Dexlite Rp23.700, Pertamina Dex Rp25.200; diesel swasta Rp25.420; solar industri B40 April 2026 Rp30.550. Cek kontrak pasokan site, karena solar sangat menentukan biaya.
- **Harga alat dan ban:** semua harga_baru_usd dan harga_ban_usd kosong. Aplikasi memakai harga_contoh_usd (contoh Excel: excavator US$1.150.000, hauler US$900.000 untuk SEMUA model) dan ban contoh, jadi biaya per jam dan perbandingan antar-alat adalah ESTIMASI kasar: perbedaan hanya datang dari solar, payload, dan ban. Isi harga dari penawaran dealer.
- Spesifikasi alat berstatus Estimasi (kelas alat) kecuali 3 model CAT di atas.
- Tarif jasa OB hanya berupa pembanding turunan nilai kontrak (Rp33.400-39.600/bcm); tarif Rp43.500/bcm adalah nilai contoh.
- Gaji operator Rp12 juta/bulan adalah nilai contoh (survei gaji pokok Rp4-6 juta/bulan, belum termasuk tunjangan).

## Keterbatasan
- Alat support (dozer, grader, water truck, pompa) ada di database tetapi belum dihitung jumlahnya; biayanya lewat biaya tetap (fx_*).
- Penyimpanan LocalStorage (IndexedDB belum). Export PDF lewat Print → Save as PDF. Import Excel membaca sheet `Input` dari hasil Export Excel aplikasi.

## Harga beli alat (PENTING: ESTIMASI)
- Harga alat berat baru tidak dipublikasikan pabrikan. Hanya 3 model punya acuan bersumber (Cat 320, Cat 336, Komatsu PC200: artikel machineryplanet.io 2026, sumber sekunder).
- 121 model lain berstatus **Estimasi turunan**: tenaga alat (hp) × sekitar US$ 1.237 per hp (rata-rata 3 acuan itu), rentang 0,7× sampai 1,5×. Ini BUKAN harga pasar dan BUKAN harga pabrikan; kemungkinan paling meleset untuk dozer, grader, dan alat tambang besar. Aplikasi menampilkan catatan ini di Fase 03, 04, dan 05.
- Ganti dengan penawaran dealer (Trakindo, United Tractors, dll.) sebelum dipakai untuk keputusan beli.

## Alat tambahan
Compactor, drill, water truck, pompa, fuel truck, service truck, light tower, dan genset sudah ada di data_alat.js (23 entri) tetapi spesifikasi dan harganya BELUM diverifikasi pabrikan (nilai kosong, isi manual). Total database sekarang 147 entri. Di aplikasi, yang bisa dipilih untuk armada masih excavator, wheel loader, dan hauler.

## Daftar Sumber Data
| Item | Tahun | Status | Link sumber |
|---|---|---|---|
| Kurs budget USD-IDR (JISDOR 10 Des 2026) | 2026 | Resmi | https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx |
| Solar industri (HSD B40/B50) Wilayah I-II | 2026 | Rentang Pasar | https://www.hargasolarindustri.com/ |
| Solar subsidi (Biosolar) | 2026 | Resmi | https://www.antaranews.com/berita/5903183/harga-bbm-di-spbu-pertamina-stabil-per-7-desember-2026 |
| Dexlite | 2026 | Resmi | https://www.antaranews.com/berita/5889647/harga-bbm-nonsubsidi-di-spbu-pertamina-tak-berubah-per-1-desember |
| UMP Kalimantan Timur 2026 | 2026 | Resmi | https://www.kaltimprov.go.id/detailberita/ump-kaltim-2026-ditetapkan-rp-376-juta-berlaku-mulai-1-januari |
| UMP Kalimantan Selatan 2026 | 2026 | Resmi | https://www.kompas.com/kalimantan-timur/copy/2026/01/08/181304788/daftar-ump-2026-se-kalimantan-cek-upah-minimum-terbaru-yang |
| Gaji pokok operator | 2026 | Rentang Pasar | https://dealls.com/pengembangan-karir/gaji-pertambangan |
| Tarif PPh Badan | 2026 | Resmi | https://www.pajak.go.id |
| HBA 6.322 GAR (1-14 Des 2026) | 2026 | Resmi | https://esdm.go.id/id/media-center/arsip-berita/awali-desember-2026-harga-batu-bara-acuan-menguat-jadi-usd-13601-per-ton |
| Solar industri B40 Pertamina Patra Niaga (15-30 Apr 2026) | 2026 | Resmi | https://industri.kontan.co.id/news/harga-solar-industri-b40-naik-jadi-rp-30550-per-liter-ini-penjelasan-pertamina |
| Shell V-Power Diesel / BP Ultimate Diesel | 2026 | Resmi | https://finance.detik.com/energi/d-8777764/daftar-harga-bbm-di-semua-spbu-per-1-desember-2026/amp |
| Kurs JISDOR 11 Des 2026 | 2026 | Resmi | https://www.lensaindonesia.com/rupiah-melemah-rp18-408-per-dolar-as-dipicu-ketidakpastian-msci/ |
| Rata-rata bunga kredit rupiah bank (acuan leasing) | 2026 | Rentang Pasar | https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/Tren-Penurunan-Suku-Bunga-Kredit-Masih-Berlanjut.aspx |
| Pembanding tarif jasa tambang OB+batubara (turunan nilai kontrak) | 2026 | Rentang Pasar | https://bumainternational.com/attachment/028ar1srlyQxydS3yWJe.pdf |
| Spesifikasi/dealer alat Caterpillar | 2026 | Estimasi | https://www.cat.com |
| Spesifikasi/dealer alat Caterpillar | 2026 | Estimasi | https://www.trakindo.co.id |
| Spesifikasi/dealer alat Caterpillar | 2026 | Resmi (spek) / Estimasi (biaya) | https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/off-highway-trucks/115560.html |
| Spesifikasi/dealer alat Caterpillar | 2026 | Resmi (spek) / Estimasi (biaya) | https://www.cat.com/en_ZA/products/new/equipment/off-highway-trucks/mining-trucks/104480.html |
| Spesifikasi/dealer alat Caterpillar | 2026 | Resmi (spek) / Estimasi (biaya) | https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/mining-trucks/116180.html |
| Spesifikasi/dealer alat Komatsu | 2026 | Estimasi | https://www.komatsu.com |
| Spesifikasi/dealer alat Komatsu | 2026 | Estimasi | https://www.unitedtractors.com |
| Spesifikasi/dealer alat SANY | 2026 | Estimasi | https://www.sanyglobal.com |
| Spesifikasi/dealer alat XCMG | 2026 | Estimasi | https://www.xcmg.com |
| Spesifikasi/dealer alat Kobelco | 2026 | Estimasi | https://www.kobelco-global.com |
| Spesifikasi/dealer alat Hyundai | 2026 | Estimasi | https://www.hyundai-ce.com |
| Spesifikasi/dealer alat Hitachi | 2026 | Estimasi | https://www.hitachicm.com |
| Spesifikasi/dealer alat Volvo | 2026 | Estimasi | https://www.volvoce.com |
| Spesifikasi/dealer alat Liebherr | 2026 | Estimasi | https://www.liebherr.com |
| Spesifikasi/dealer alat LiuGong | 2026 | Estimasi | https://www.liugong.com |
| Spesifikasi/dealer alat Shantui | 2026 | Estimasi | https://www.shantui.com |
| Spesifikasi/dealer alat BELAZ | 2026 | Estimasi | https://www.belaz.by |
| Spesifikasi/dealer alat Generik | 2026 | Estimasi | Estimasi |
