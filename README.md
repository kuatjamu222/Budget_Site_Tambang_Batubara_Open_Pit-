# Budget_Site_Tambang_Batubara_Open_Pit-

Repository: https://github.com/kuatjamu222/Budget_Site_Tambang_Batubara_Open_Pit-

Aplikasi web 7 fase (Dasar Proyek → Produksi → Biaya Alat → Biaya Aktivitas → Finansial → Approval → Kontrol), semua hitungan di browser, tanpa backend dan tanpa login.
Create by JIM.

## Isi folder
| File | Fungsi |
|---|---|
| index.html | Tampilan utama |
| style.css | Tema oranye/hitam, ramah HP |
| app.js | Logika 7 fase, popup klik angka, Tanya Bebas, What-If, Bandingkan Alat, grafik, import/export |
| formulas.js | 28 rumus + asal rumus, alasan, asal angka, contoh hitungan, referensi |
| data_biaya.js | Database biaya Indonesia 2026 (solar, kurs, HBA, UMP, bunga, PPh) dengan sumber |
| data_alat.js | Database alat (saat ini CAT 777 (07), 785, 789) |
| budget.py | Versi Python untuk uji rumus (rumus sama persis dengan formulas.js) |

## Fitur Stripping Ratio & Kebutuhan Alat
- **Stripping Ratio (SR, bcm OB per ton batubara):** Fase 01 menampilkan SR per bulan dan rata-rata. Mode otomatis "OB = batubara x SR" membuat target OB mengikuti target batubara.
- **Kebutuhan alat dan fleet (Fase 02):** tiap bulan dihitung jumlah loader dan hauler untuk OB dan batubara dari target, jam efektif (jam tersedia x PA x UA), dan produktivitas alat; plus fleet di pit (jumlah loader x hauler per fleet) dan beban loader (%). Isi "Unit dimiliki" untuk mendapat peringatan bila kebutuhan puncak melebihi unit yang ada.
- **Biaya (Fase 04):** biaya per bcm OB, per ton batubara, dan per ton batubara termasuk beban OB (SR x biaya OB), dibandingkan dengan pendapatan per ton.

## Cara pakai di GitHub Pages
1. Upload semua file di folder ini ke root repository `Budget_Site_Tambang_Batubara_Open_Pit-` (nama repo diakhiri tanda hubung).
2. Buka **Settings → Pages**, pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu Save.
3. Tunggu 1-2 menit, buka `https://kuatjamu222.github.io/Budget_Site_Tambang_Batubara_Open_Pit-/`.
4. Input tersimpan otomatis di LocalStorage browser. Tombol **Reset ke Contoh** mengembalikan nilai awal.

## Kenapa GitHub Pages tidak bisa Python
GitHub Pages hanya menyajikan file statis (HTML, CSS, JavaScript) ke browser dan tidak punya server yang menjalankan Python. Karena itu `app.js` + `formulas.js` dipakai untuk website, sedangkan `budget.py` dipakai untuk uji rumus di laptop atau Google Colab. Keduanya memakai rumus yang sama persis.

## Cara jalankan budget.py
- **Google Colab:** upload `budget.py`, jalankan `%run budget.py` (tanpa install apa pun).
- **Laptop:** `python budget.py`.
- Penjelasan satu rumus: `tanya_rumus('ban')`. Uji skenario: `uji_solar_naik(0.10)`.

## Status data (jujur)
- Terverifikasi dengan link: solar (Des 2026), kurs JISDOR, HBA, UMP Kaltim/Kalsel/Kalteng 2026, gaji operator (rentang), bunga kredit bank, PPh badan 22%, spesifikasi CAT 777 (07)/785/789.
- **Asumsi Excel (dummy):** pelumas 12% dari solar, faktor perbaikan 0,9, overhead 5%, harga alat, konsumsi solar alat, harga/umur ban, gaji operator Rp12 juta/bulan, tarif OB Rp43.500/bcm dan batubara Rp44.500/ton. Ganti dengan data site.
- **Belum diriset (null):** tunjangan operator, harga ban OTR, tarif leasing alat berat, asuransi, tarif hauling, biaya support site, kurs rata-rata 2024/2025, serta 57+ model alat lain (CAT excavator/dozer/grader/loader/hauler lain, Komatsu, Sany, XCMG, Kobelco, Hyundai, Hitachi, Volvo, Liebherr, Liugong, Shantui, Belaz). Gunakan tombol **Tambah Alat Baru** atau isi manual.
- Tarif jasa OB hanya berupa pembanding turunan nilai kontrak (Rp33.400-39.600/bcm), bukan tarif resmi.

## Keterbatasan versi ini
- Dua armada terpisah (OB dan batubara, masing-masing loader + hauler) dengan produktivitas dan jarak angkut sendiri. Alat support (dozer, grader, water truck, pompa) belum dimodelkan, gunakan input Fixed cost. Biaya tetap (fixed) tidak dialokasikan ke biaya per ton batubara.
- Penyimpanan: LocalStorage (IndexedDB belum). Export PDF memakai fungsi cetak browser (Print → Save as PDF).
- Import Excel membaca sheet `Input` dari hasil Export Excel aplikasi ini.

## Daftar Sumber Data
| Item | Tahun | Status | Link sumber |
|---|---|---|---|
| Solar subsidi (Biosolar) | 2026 | Resmi | https://www.antaranews.com/berita/5903183/harga-bbm-di-spbu-pertamina-stabil-per-7-desember-2026 |
| Dexlite (CN 51), Jabodetabek | 2026 | Resmi | https://katadata.co.id/berita/energi/6b0e2a3c4c161/cek-harga-bbm-nonsubsidi-dari-pertamax-hingga-pertamina-dex-per-1-desember-2026 |
| Pertamina Dex (CN 53), Jabodetabek | 2026 | Resmi | https://www.antaranews.com/berita/5889647/harga-bbm-nonsubsidi-di-spbu-pertamina-tak-berubah-per-1-desember |
| Solar industri B40 (Pertamina Patra Niaga) | 2026 | Rentang Pasar | https://industri.kontan.co.id/news/harga-solar-industri-b40-naik-jadi-rp-30550-per-liter-ini-penjelasan-pertamina |
| JISDOR terbaru (11 Des 2026) | 2026 | Resmi | https://www.lensaindonesia.com/rupiah-melemah-rp18-408-per-dolar-as-dipicu-ketidakpastian-msci/ |
| JISDOR terbaru (11 Des 2026) | 2026 | Resmi | https://www.bi.go.id/id/fungsi-utama/moneter/informasi-kurs/default.aspx |
| JISDOR 16 Okt 2026 | 2026 | Resmi | https://economy.okezone.com/read/2026/10/17/278/3248556/rupiah-melemah-tembus-rp18-000-per-dolar-as-tertekan-pengumuman-msci |
| Kurs rata-rata 2024 | 2024 | Belum diriset | https://www.bi.go.id/id/statistik/informasi-kurs/jisdor/default.aspx |
| HBA periode I Des 2026 (6.322 GAR) | 2026 | Resmi | https://news.ddtc.co.id/data-alat/pungutan-komoditas/1824547/harga-batu-bara-acuan-periode-i-desember-2026-naik-jadi-us13601ton |
| HBA periode I Des 2026 (6.322 GAR) | 2026 | Resmi | https://esdm.go.id/id/media-center/arsip-berita/awali-desember-2026-harga-batu-bara-acuan-menguat-jadi-usd-13601-per-ton |
| HBA III (3.400 GAR) periode I Des 2026 | 2026 | Resmi | https://ima-api.org/harga-acuan-batu-bara-hba-awal-desember-2026-kalori-tinggi-tembus-us13601-per-ton/ |
| HBA periode II Jul 2026 (6.322 GAR) | 2026 | Resmi | https://economy.okezone.com/read/2026/07/17/320/3230662/4-harga-batu-bara-acuan-juli-2026-tertinggi-usd131-85-per-ton |
| HBA Des 2025 (pembanding tahunan) | 2025 | Resmi | https://www.fortuneidn.com/business/harga-batu-bara-acuan-desember-2026-naik-00-5mjpg-fs6tbl |
| PPh Badan (tarif umum) | 2026 | Resmi | https://pajak.go.id/id/artikel/badan-usaha-justru-tidak-terbebani-dengan-pp-202026-ini-penjelasannya |
| Gaji operator alat berat (survei pasar) | 2026 | Rentang Pasar | https://dealls.com/pengembangan-karir/gaji-pertambangan |
| Gaji operator alat berat (survei pasar) | 2026 | Rentang Pasar | https://listrikindonesia.com/detail/20359/mau-kerja-di-tambang-ini-daftar-jabatan-dengan-gaji-fantastis |
| UMP Kalimantan Timur 2026 | 2026 | Resmi | https://ekonomi.bisnis.com/read/20251228/12/1939972/lengkap-daftar-ump-2026-di-38-provinsi-berlaku-mulai-1-januari |
| UMP Kalimantan Tengah 2026 | 2026 | Resmi | https://data.goodstats.id/statistic/simak-besaran-umk-provinsi-kalimantan-tengah-2026-5BtCb |
| Harga ban OTR (per ukuran/merk) | - | Belum diriset | https://www.bridgestoneamericas.com/en/newsroom/press-releases/2026/bridgestone-launches-three-tires-at-conexpo-conagg |
| Rata-rata bunga kredit rupiah bank (acuan leasing) | 2026 | Rentang Pasar | https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/Tren-Penurunan-Suku-Bunga-Kredit-Masih-Berlanjut.aspx |
| Rata-rata bunga kredit rupiah bank (acuan leasing) | 2026 | Rentang Pasar | https://keuangan.kontan.co.id/news/bunga-kredit-perbankan-menanti-arah-kebijakan-suku-bunga-bi |
| Faktor perbaikan (x depresiasi), semua jenis alat | 2026 | Asumsi Excel (dummy) | https://www.ringpower.com/media/oujnpuga/caterpillarperfhandbook_ed50.pdf |
| Pembanding tarif jasa tambang OB+batubara (turunan nilai kontrak) | 2026 | Rentang Pasar | https://bumainternational.com/attachment/028ar1srlyQxydS3yWJe.pdf |
| CATERPILLAR 777 (07) (spek) | 2026 | Resmi (spek) | https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/off-highway-trucks/115560.html |
| CATERPILLAR 785 (spek) | 2026 | Resmi (spek) | https://www.cat.com/en_ZA/products/new/equipment/off-highway-trucks/mining-trucks/104480.html |
| CATERPILLAR 789 (spek) | 2026 | Resmi (spek) | https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/mining-trucks/116180.html |
| CATERPILLAR 789 (spek) | 2026 | Resmi (spek) | https://www.cat.com/en_ZA/products/new/equipment/off-highway-trucks/mining-trucks/18107706.html |
