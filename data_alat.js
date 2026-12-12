/* data_alat.js - Database alat berat (Create by JIM). TAHAP 1: CAT hauler 777, 785, 789 (spek dari cat.com).
 * Hanya spesifikasi yang ditemukan di sumber resmi yang diisi. Harga, solar, ban, gaji, umur, jam: null
 * (tidak dipublikasikan pabrikan) -> aplikasi memakai input user / default Excel. status_data: "Resmi" untuk spek,
 * "Belum diriset" untuk harga. Field ada di setiap alat; null = isi manual sesuai penawaran/kontrak site. */
const NOTE_HARGA = "Harga & konsumsi solar tidak dipublikasikan di cat.com; minta penawaran Trakindo / data fuel log site.";
const A = (o) => Object.assign({
  merk: null, model: null, jenis: null, kapasitas_bucket_m3: null, kapasitas_bak_ton: null, kapasitas_bak_m3: null,
  tenaga_hp: null, berat_ton: null, berat_gross_ton: null, konsumsi_solar_lph: null, harga_baru_usd: null,
  umur_ekonomis_tahun: null, jam_operasi_tahun: null, umur_ban_jam: null, jumlah_ban: 6, harga_ban_usd: null,
  gaji_operator_bulan: null, sumber_spek: "", sumber_harga: "Belum diriset", tahun_data: 2026,
  status_data: "Resmi (spek)", catatan: NOTE_HARGA }, o);

const DATA_ALAT = [
  A({ merk: "CATERPILLAR", model: "777 (07)", jenis: "Hauler/Dump Truck", kapasitas_bak_ton: 91.7, kapasitas_bak_m3: 64.1,
    tenaga_hp: 1025, berat_gross_ton: 164.65,
    sumber_spek: "https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/off-highway-trucks/115560.html",
    catatan: "Target payload 91,7 t (100 ton US); bak X-body heaped SAE 2:1 = 64,1 m3 (dual slope 60,1 m3); mesin C32B 1.025 hp gross (916 hp net); gross machine weight target 164.654 kg. " + NOTE_HARGA }),
  A({ merk: "CATERPILLAR", model: "785", jenis: "Hauler/Dump Truck", kapasitas_bak_ton: 147, kapasitas_bak_m3: 110,
    tenaga_hp: 1600, berat_gross_ton: 255.83,
    sumber_spek: "https://www.cat.com/en_ZA/products/new/equipment/off-highway-trucks/mining-trucks/104480.html",
    catatan: "Payload 147 t (ban 36.00R51; 143 t untuk ban 33.00R51); bak heaped SAE 2:1 = 110 m3 (struck 84 m3); 1.600 hp gross (mesin 3512E, net 1.509 hp); gross weight 255.826 kg; chassis 85.156 kg (ban 33.00R51). " + NOTE_HARGA }),
  A({ merk: "CATERPILLAR", model: "789", jenis: "Hauler/Dump Truck", kapasitas_bak_ton: 193, kapasitas_bak_m3: 144,
    tenaga_hp: 2100, berat_gross_ton: 324.32,
    sumber_spek: "https://www.cat.com/en_US/products/new/equipment/off-highway-trucks/mining-trucks/116180.html",
    catatan: "Payload 193 t; 2.100 hp gross (mesin 3516E, net 1.975 hp); gross weight 324.318 kg; bak HP heaped 144 m3 diambil dari halaman 789 (04): https://www.cat.com/en_ZA/products/new/equipment/off-highway-trucks/mining-trucks/18107706.html. Tersedia bak khusus batubara. " + NOTE_HARGA })
];

/* Daftar model yang diminta tetapi BELUM diriset (tahap berikutnya). Jangan dipakai sebagai data. */
const ALAT_BELUM_DIRISET = {
  CATERPILLAR: ["Excavator 320", "336", "349", "365", "374", "390", "6015B", "6020B", "Hauler 740", "745", "770", "773", "Dozer D6", "D8", "D9", "D10", "D11", "Grader 140", "14M", "16M", "Wheel Loader 966", "972", "980", "992"],
  KOMATSU: ["PC200", "PC300", "PC400", "PC650", "PC1250", "PC2000", "PC3000", "PC5500", "HD325", "HD465", "HD605", "HD785", "HD1500", "D65", "D85", "D155", "D275", "D375", "D475", "GD511", "GD655", "GD705", "GD825", "WA380", "WA470", "WA500", "WA600", "WA900"],
  SANY_XCMG_KOBELCO_HYUNDAI_LAINNYA: "sesuai daftar permintaan awal"
};

const merkList = () => [...new Set(DATA_ALAT.map((a) => a.merk))];
const modelList = (merk) => DATA_ALAT.filter((a) => a.merk === merk).map((a) => a.model);
const cariAlat = (merk, model) => DATA_ALAT.find((a) => a.merk === merk && a.model === model) || null;
if (typeof module !== "undefined") module.exports = { DATA_ALAT, ALAT_BELUM_DIRISET, merkList, modelList, cariAlat };
