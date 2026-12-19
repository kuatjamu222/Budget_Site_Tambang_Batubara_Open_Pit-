# -*- coding: utf-8 -*-
"""budget.py - Budget Site Tambang Batubara Open Pit (Create by JIM)

Versi Python untuk UJI RUMUS di Google Colab / laptop. Tidak perlu install apa pun
(hanya library bawaan Python). Rumus SAMA PERSIS dengan formulas.js dan Excel sheet 01-07.
Aturan: pembagi 0 -> hasil 0 (tidak pernah error / NaN).

Cara pakai di Colab: upload budget.py, lalu jalankan:
    %run budget.py
atau salin seluruh isi ke satu sel dan jalankan.
"""
import math, json, os


def bagi(a, b):
    """Pembagian aman: jika pembagi 0 atau hasil tidak valid, kembalikan 0 (sama dengan bagi() di formulas.js)."""
    try:
        return a / b if b else 0
    except Exception:
        return 0


def rp(n):
    """Format Rupiah titik ribuan, contoh 1234567 -> 'Rp 1.234.567'."""
    return "Rp " + f"{round(n):,}".replace(",", ".")


# ---------------------------------------------------------------- OWNING COST
def depresiasi(harga_rp, sisa, umur, jam):
    """Depresiasi (Rp/jam) = harga x (1 - nilai sisa) / (umur x jam operasi per tahun).
    ASAL: metode garis lurus, Caterpillar Performance Handbook (Owning & Operating Cost).
    ALASAN: alat 'habis' sedikit tiap jam kerja; nilai sisa (harga jual kembali) tidak ikut disusutkan."""
    return bagi(harga_rp * (1 - sisa), umur * jam)


def investasi_rata(harga_rp, sisa, umur):
    """Investasi rata-rata = harga x [(1 - sisa) x (umur + 1) / (2 x umur) + sisa].
    ASAL: Caterpillar Performance Handbook. ALASAN: nilai alat turun tiap tahun, jadi bunga & asuransi
    dihitung dari nilai RATA-RATA, bukan harga awal."""
    return harga_rp * ((1 - sisa) * (umur + 1) / (2 * umur) + sisa) if umur else 0


def bunga(harga_rp, sisa, umur, jam, persen):
    """Bunga (Rp/jam) = investasi rata-rata x bunga% / jam per tahun.
    ALASAN: uang yang tertanam di alat punya biaya (bunga leasing/bank). Suku bunga: lihat data_biaya.js."""
    return bagi(investasi_rata(harga_rp, sisa, umur) * persen, jam)


def asuransi(harga_rp, sisa, umur, jam, persen):
    """Asuransi (Rp/jam) = investasi rata-rata x asuransi% / jam per tahun.
    ALASAN: premi dibayar per tahun atas nilai alat; dibagi jam kerja agar jadi biaya per jam."""
    return bagi(investasi_rata(harga_rp, sisa, umur) * persen, jam)


def total_owning(dep, bng, asr):
    """Total Owning Cost (Rp/jam) = depresiasi + bunga + asuransi.
    ALASAN: biaya yang tetap ada selama alat dimiliki, jalan atau diam."""
    return dep + bng + asr


# -------------------------------------------------------------- OPERATING COST
def solar(konsumsi_lph, harga_solar):
    """Solar (Rp/jam) = konsumsi (liter/jam) x harga solar (Rp/liter).
    ASAL: konsumsi dari data_alat.js, harga dari 01_Dasar_Proyek / data_biaya.js (solar industri).
    ALASAN: biaya terbesar alat besar; mesin menelan sekian liter tiap jam."""
    return konsumsi_lph * harga_solar


def pelumas(solar_jam, persen):
    """Pelumas & Filter (Rp/jam) = biaya solar x persentase pelumas (rentang 10-15%).
    ASAL: rule of thumb Caterpillar Performance Handbook. ALASAN: oli, grease, filter sulit dicatat per jam."""
    return solar_jam * persen


def ban(jumlah_ban, harga_ban_usd, kurs, umur_ban_jam):
    """Ban OTR (Rp/jam) = jumlah ban x harga ban (USD) x kurs / umur ban (jam).
    ALASAN: ban besar mahal dan cepat aus oleh batu serta jalan jelek; mahal bila harga tinggi atau umur pendek."""
    return bagi(jumlah_ban * harga_ban_usd * kurs, umur_ban_jam)


def perbaikan(dep, faktor):
    """Perbaikan & Sparepart (Rp/jam) = depresiasi x faktor perbaikan.
    ASAL: faktor dari Caterpillar Performance Handbook / Komatsu. ALASAN: alat mahal, onderdil mahal."""
    return dep * faktor


def operator(gaji_bulan, n_operator, jam_tahun):
    """Operator (Rp/jam) = gaji per bulan x operator per unit / (jam operasi per tahun / 12).
    ALASAN: gaji dibayar per bulan walau alat hanya jalan sekian jam; 2 operator per unit (2 shift)."""
    return bagi(gaji_bulan * n_operator, jam_tahun / 12)


def total_operating(sol, pel, bn, rep, opr):
    """Total Operating Cost (Rp/jam) = solar + pelumas + ban + perbaikan + operator."""
    return sol + pel + bn + rep + opr


def tarif_sewa(own, opr, margin):
    """Tarif Sewa (Rp/jam) = (owning + operating) x (1 + margin).
    ALASAN: harga jual per jam = biaya pokok + keuntungan."""
    return (own + opr) * (1 + margin)


# ------------------------------------------------------------------ PRODUKSI
def prod_loader(bucket, ff, sf, cycle_detik, efisiensi):
    """Produktivitas Loader (bcm/jam) = bucket x FF x SF x 3600 / cycle time x efisiensi.
    ALASAN: bucket tidak terisi penuh (FF), material mengembang (SF), operator tidak kerja 60 menit penuh."""
    return bagi(bucket * ff * sf * 3600, cycle_detik) * efisiensi


def cycle_time(pass_loader, ct_loader_detik, jarak_km, v_isi, v_kosong, spot, antri):
    """Cycle Time Hauler (menit) = loading + angkut isi + kembali kosong + spotting/dumping + antri.
    loading = pass x cycle loader / 60; waktu jalan = jarak / kecepatan x 60."""
    return (pass_loader * ct_loader_detik) / 60 + bagi(jarak_km, v_isi) * 60 + bagi(jarak_km, v_kosong) * 60 + spot + antri


def prod_hauler(payload_bcm, cycle_menit, efisiensi):
    """Produktivitas Hauler (bcm/jam) = payload bcm x 60 / cycle time x efisiensi."""
    return bagi(payload_bcm * 60, cycle_menit) * efisiensi


def fleet_matching(prod_loader_bcm, prod_hauler_bcm):
    """Hauler ideal per loader = produktivitas loader / produktivitas hauler (dibulatkan ke atas saat dipakai).
    ALASAN: jumlah truk yang pas agar excavator tidak menganggur dan truk tidak antri."""
    return bagi(prod_loader_bcm, prod_hauler_bcm)


def match_factor(n_hauler, loading_menit, cycle_menit):
    """Match Factor MF = n hauler x waktu loading / cycle time. MF ~ 1 ideal; >1 hauler antri; <1 loader menunggu."""
    return bagi(n_hauler * loading_menit, cycle_menit)


def jam_efektif(jam_tersedia, pa, ua):
    """Jam Efektif per unit = jam kerja tersedia x PA x UA."""
    return jam_tersedia * pa * ua


def jumlah_unit(target, kapasitas_per_unit):
    """Jumlah unit = ROUNDUP(target / kapasitas 1 unit per bulan). Pembagi 0 -> 0."""
    return math.ceil(bagi(target, kapasitas_per_unit))


# --------------------------------------------------------- BIAYA PER SATUAN
def biaya_per_bcm(biaya_total, volume_bcm):
    """Biaya per bcm (Rp/bcm) = total biaya aktivitas / volume bcm."""
    return bagi(biaya_total, volume_bcm)


def biaya_per_ton(biaya_total, ton):
    """Biaya per ton (Rp/ton) = total biaya aktivitas batubara / ton."""
    return bagi(biaya_total, ton)


def solar_per_bcm(konsumsi_lph, produktivitas):
    """Solar per bcm (liter/bcm) = konsumsi solar per jam / produktivitas per jam."""
    return bagi(konsumsi_lph, produktivitas)


# ----------------------------------------------------------------- FINANSIAL
def revenue(vol_ob, tarif_ob, ton, tarif_ton):
    """Revenue (Rp) = volume OB x tarif OB + ton batubara x tarif batubara (tarif dari kontrak)."""
    return vol_ob * tarif_ob + ton * tarif_ton


def gross_profit(rev, biaya):
    """Gross Profit (Rp) = revenue - biaya langsung (alat + aktivitas)."""
    return rev - biaya


def overhead(rev, persen):
    """Overhead HO (Rp) = revenue x overhead%. (Asumsi: persen dari revenue.)"""
    return rev * persen


def pajak(laba_sebelum_pajak, tarif=0.22):
    """Pajak (Rp) = maks(0, laba sebelum pajak) x tarif PPh badan (22%). Rugi -> pajak 0."""
    return max(0, laba_sebelum_pajak) * tarif


def laba_bersih(gp, oh, tax):
    """Laba Bersih (Rp) = gross profit - overhead - pajak."""
    return gp - oh - tax


# ------------------------------------------------------------------- KONTROL
def pa(jam_tersedia, jam_rusak):
    """PA (Physical Availability) = (jam tersedia - jam rusak) / jam tersedia."""
    return bagi(jam_tersedia - jam_rusak, jam_tersedia)


def ua(jam_kerja, jam_siap):
    """UA (Utilization of Availability) = jam kerja / jam siap (tersedia - rusak)."""
    return bagi(jam_kerja, jam_siap)


def efisiensi(menit_efektif):
    """Efisiensi kerja = menit efektif per jam / 60."""
    return bagi(menit_efektif, 60)


def waterfall(b, a):
    """Waterfall selisih: hasil = unit x jam x PA x UA x produktivitas. Faktor budget diganti ke aktual
    BERURUTAN (unit -> PA -> UA -> produktivitas); selisih tiap langkah = efek faktor itu. Sisa selisih
    terhadap total aktual = 'Lainnya'. b, a = dict dengan kunci unit, jam, PA, UA, prod."""
    out = lambda x: x["unit"] * x["jam"] * x["PA"] * x["UA"] * x["prod"]
    cur, prev, hasil = dict(b), out(b), []
    for k in ("unit", "PA", "UA", "prod"):
        cur[k] = a[k]
        now = out(cur)
        hasil.append((k, now - prev))
        prev = now
    return hasil


# ------------------------------------------------- STRIPPING RATIO & KEBUTUHAN ALAT
def stripping_ratio(ob_bcm, ton_bb):
    """Stripping Ratio (bcm/ton) = volume overburden (bcm) / produksi batubara (ton).
    ASAL: sheet 01_Dasar_Proyek (baris Strip ratio) dan praktik tambang terbuka.
    ALASAN: berapa bcm tanah yang harus dikupas untuk 1 ton batubara; makin besar SR, makin mahal tiap ton batubara."""
    return bagi(ob_bcm, ton_bb)


def ob_dari_sr(ton_bb, sr):
    """Target OB (bcm) = batubara (ton) x SR. Dipakai pada mode 'OB = batubara x SR' di aplikasi."""
    return ton_bb * sr


def kebutuhan_unit(volume, produktivitas_jam, jam_efektif_bulan):
    """Kebutuhan unit = ROUNDUP(volume bulan / (produktivitas per jam x jam efektif bulan)).
    ALASAN: target bulan harus selesai dalam jam efektif; satu unit hanya mampu sekian bcm per bulan, dibulatkan ke atas."""
    return math.ceil(bagi(volume, produktivitas_jam * jam_efektif_bulan))


def fleet_pit(n_loader, n_hauler):
    """Fleet di pit: jumlah fleet = jumlah loader; hauler per fleet = ROUNDUP(total hauler / loader).
    ALASAN: satu fleet = satu excavator beserta truk yang melayaninya."""
    return {"fleet": n_loader, "hauler_per_fleet": math.ceil(bagi(n_hauler, n_loader))}


def biaya_per_ton_termasuk_ob(biaya_ton_bb, sr, biaya_bcm_ob):
    """Biaya per ton batubara termasuk OB = biaya penambangan batubara per ton + SR x biaya OB per bcm.
    ALASAN: untuk 1 ton batubara harus dikupas SR bcm tanah; biaya kupas dibebankan ke tiap ton batubara."""
    return biaya_ton_bb + sr * biaya_bcm_ob


def kebutuhan_alat(ob_bcm, ton_bb, jam_efektif, dens_bb=1.3):
    """Hitung unit loader, hauler, dan fleet OB + batubara untuk satu bulan (contoh alat Excel:
    PC1250/HD785 untuk OB, PC650/HD465 untuk batubara; produktivitas dari rumus di atas)."""
    pl_o = prod_loader(6.7, 0.85, 0.8, 28, 0.83)
    ph_o = prod_hauler(min(91 / 2.2, 60 * 0.8), cycle_time(10, 28, 2.5, 22, 32, 2.5, 1), 0.83)
    pl_b = prod_loader(4.5, 0.8, 0.75, 25, 0.83)
    ph_b = prod_hauler(min(40 / dens_bb, 36 * 0.75), cycle_time(10, 25, 5.0, 25, 35, 2.5, 1), 0.83)
    bb_bcm = bagi(ton_bb, dens_bb)
    lo, ho = kebutuhan_unit(ob_bcm, pl_o, jam_efektif), kebutuhan_unit(ob_bcm, ph_o, jam_efektif)
    lb, hb = kebutuhan_unit(bb_bcm, pl_b, jam_efektif), kebutuhan_unit(bb_bcm, ph_b, jam_efektif)
    return dict(sr=stripping_ratio(ob_bcm, ton_bb), loader_ob=lo, hauler_ob=ho, fleet_ob=fleet_pit(lo, ho),
                loader_bb=lb, hauler_bb=hb, fleet_bb=fleet_pit(lb, hb), total_alat=lo + ho + lb + hb)


# ========================================== 02A PLAN PRODUKSI, 02B FLEET MATCHING, 02C ALAT SUPPORT
# Rumus di bawah SAMA PERSIS dengan formulas.js (obPlan ... alertWaterTruck).
def _ce(x):
    """CEILING aman dari selisih desimal (4,5/1,5 = 3 tepat). Sama dengan _ce di formulas.js."""
    return math.ceil(x - 1e-9) or 0


def ob_plan(coal_ton, sr):
    """OB (bcm) = Coal (ton) x SR. OB tidak diketik; SR diubah -> OB, fleet, biaya, laba ikut berubah."""
    return coal_ton * sr


def total_material(ob_bcm, coal_ton):
    """Total Material = OB + Coal (bcm dan ton dijumlahkan apa adanya, sesuai definisi 02A)."""
    return ob_bcm + coal_ton


def sisa_cadangan(cadangan_awal, kumulatif_coal):
    """Sisa Cadangan (ton) = Cadangan Awal - Kumulatif Coal."""
    return cadangan_awal - kumulatif_coal


def pass_loader(kapasitas_hauler_m3, bucket_m3):
    """Pass = ROUND(kapasitas bak hauler / bucket loader)."""
    return round(bagi(kapasitas_hauler_m3, bucket_m3) + 1e-12)


def waktu_loading(pass_n, ct_detik=35):
    """Waktu Loading (menit) = Pass x waktu siklus loader (detik, bawaan 35) / 60."""
    return pass_n * ct_detik / 60


def hauler_per_loader(cycle_menit, loading_menit):
    """Jumlah hauler per loader = Cycle Time / Waktu Loading."""
    return bagi(cycle_menit, loading_menit)


def status_pass(pass_n):
    """PAS (hijau) 5-9; BOROS (kuning) 10-12; TIDAK COCOK (merah) <4 atau >12; Pass 4 = KURANG PAS (kuning)."""
    p = round(pass_n + 1e-12)
    if p < 4 or p > 12:
        return ("TIDAK COCOK", "merah")
    if 5 <= p <= 9:
        return ("PAS", "hijau")
    if p >= 10:
        return ("BOROS", "kuning")
    return ("KURANG PAS", "kuning")


def dump_truck_butuh(n_excavator, hauler_per_loader_n):
    """Dump Truck = ROUNDUP(Excavator x Hauler per Loader). Excavator = kebutuhan_unit(volume, prod, jam_kerja)."""
    return _ce(n_excavator * hauler_per_loader_n)


def grader(jalan_km): return _ce(jalan_km / 2)
def water_truck(jalan_km): return _ce(jalan_km / 1.5)
def dozer_support(ob_bcm): return _ce(ob_bcm / 100000)
def compactor(jalan_km): return _ce(jalan_km / 3)
def pompa_dewatering(luas_ha, hari_hujan): return _ce(luas_ha / 2) + _ce(hari_hujan / 5)
def wheel_loader(): return 2
def fuel_truck(alat_utama): return _ce(alat_utama / 15)
def service_truck(alat_utama): return _ce(alat_utama / 20)
def light_vehicle(karyawan): return _ce(karyawan / 10)


def alert_pompa(ada, butuh):
    return "PIT BERISIKO BANJIR, TAMBAH POMPA" if ada < butuh else None


def alert_water_truck(ada, butuh):
    return "JALAN BERDEBU, RISIKO KECELAKAAN" if ada < butuh else None


def biaya_support(unit, biaya_per_jam, jam_kerja):
    """Biaya alat support per bulan = unit x biaya per jam x jam kerja efektif (sama dengan biayaSupport di formulas.js)."""
    return unit * biaya_per_jam * jam_kerja


# ========================================================== CONTOH DATA (= Excel)
KURS, SOLAR, PELUMAS, MARGIN = 16000, 13500, 0.12, 0.15
LOADER = dict(nama="Excavator PC1250", harga=1150000, umur=5, jam=5000, sisa=0.2, bunga=0.08, asr=0.02,
              lph=95, n_ban=0, h_ban=0, u_ban=4000, f_rep=0.9, gaji=12000000, n_opr=2)
HAULER = dict(nama="Hauler HD785", harga=900000, umur=5, jam=5000, sisa=0.2, bunga=0.08, asr=0.02,
              lph=62, n_ban=6, h_ban=7500, u_ban=4000, f_rep=0.9, gaji=12000000, n_opr=2)


def biaya_alat_per_jam(a, kurs=KURS, harga_solar=SOLAR, pel=PELUMAS):
    """Rangkai semua rumus Fase 03: kembalikan owning, operating, total, dan tarif sewa per jam."""
    h = a["harga"] * kurs
    d = depresiasi(h, a["sisa"], a["umur"], a["jam"])
    own = total_owning(d, bunga(h, a["sisa"], a["umur"], a["jam"], a["bunga"]),
                       asuransi(h, a["sisa"], a["umur"], a["jam"], a["asr"]))
    s = solar(a["lph"], harga_solar)
    opr = total_operating(s, pelumas(s, pel), ban(a["n_ban"], a["h_ban"], kurs, a["u_ban"]),
                          perbaikan(d, a["f_rep"]), operator(a["gaji"], a["n_opr"], a["jam"]))
    return dict(owning=own, operating=opr, total=own + opr, tarif_sewa=tarif_sewa(own, opr, MARGIN))


def biaya_per_bcm_sistem(kurs=KURS, harga_solar=SOLAR, pa_=0.9, ua_=0.85, tarif_ob=43500, n_hauler=5):
    """Biaya per bcm 1 loader + n hauler (contoh OB). Produktivitas sistem = min(loader, n x hauler).
    PA/UA ikut menurunkan jam efektif sehingga produktivitas per jam KALENDER = produktivitas x PA x UA."""
    pl = prod_loader(6.7, 0.85, 0.8, 28, 0.83)
    ct = cycle_time(10, 28, 2.5, 22, 32, 2.5, 1)
    ph = prod_hauler(41.3636364, ct, 0.83)
    sistem = min(pl, n_hauler * ph) * pa_ * ua_
    biaya_jam = biaya_alat_per_jam(LOADER, kurs, harga_solar)["total"] + n_hauler * biaya_alat_per_jam(HAULER, kurs, harga_solar)["total"]
    bpb = biaya_per_bcm(biaya_jam, sistem)
    return dict(prod_loader=pl, cycle=ct, prod_hauler=ph, sistem=sistem, biaya_jam=biaya_jam, per_bcm=bpb,
                gross_per_bcm=tarif_ob - bpb)


# ----------------------------------------------------- DATA RISET (data_alat.js, data_biaya.js)
def _muat_js(nama_file, var):
    """Baca array JSON dari file JS data (format: const VAR = [...];). Mengembalikan None jika file tidak ada.
    Di Colab: upload data_alat.js dan data_biaya.js ke folder yang sama dengan budget.py."""
    try:
        folder = os.path.dirname(os.path.abspath(__file__))
    except NameError:
        folder = os.getcwd()
    p = os.path.join(folder, nama_file)
    if not os.path.exists(p):
        return None
    t = open(p, encoding="utf-8").read()
    i = t.index("[", t.index("const " + var))
    return json.loads(t[i:t.rindex("]") + 1])


def nilai_biaya(key, default=None):
    """Ambil nilai item biaya dari data_biaya.js berdasarkan key (contoh: 'kurs', 'solar_industri'). Nilai persen apa adanya (12 = 12%)."""
    for b in _muat_js("data_biaya.js", "DATA_BIAYA") or []:
        if b["key"] == key and b["nilai"] is not None:
            return b["nilai"]
    return default


def cari_alat(merk, model):
    """Cari satu alat di data_alat.js (124 model riset, status ESTIMASI kecuali spek CAT 777/785/789)."""
    for a in _muat_js("data_alat.js", "DATA_ALAT") or []:
        if a["merk"].lower() == merk.lower() and a["model"].lower() == str(model).lower():
            return a
    return None


def biaya_alat_db(merk, model, kurs=None, harga_solar=None):
    """Biaya per jam sebuah alat dari data_alat.js. Harga memakai harga_baru_usd, jika kosong harga_contoh_usd (CONTOH Excel);
    harga ban kosong dipakai contoh 7.500 USD. Kembalikan dict biaya + penanda 'dummy' bila harga contoh dipakai."""
    a = cari_alat(merk, model)
    if not a:
        return None
    kurs = kurs or nilai_biaya("kurs", KURS)
    harga_solar = harga_solar or nilai_biaya("solar_industri", SOLAR)
    e = dict(harga=a["harga_baru_usd"] or a["harga_contoh_usd"], umur=a["umur_ekonomis_tahun"], jam=a["jam_per_tahun"], sisa=0.2, bunga=0.08, asr=0.02,
             lph=a["solar_l_per_jam"], n_ban=a["jumlah_ban"] or 0, h_ban=a["harga_ban_usd"] or (7500 if a["jumlah_ban"] else 0),
             u_ban=a["umur_ban_jam"] or 4000, f_rep=0.9, gaji=a["gaji_operator_bln"] or 12000000, n_opr=2)
    r = biaya_alat_per_jam(e, kurs, harga_solar)
    r["dummy"] = a["harga_baru_usd"] is None
    return r


# ===================================================================== TANYA RUMUS
_DAFTAR = {"depresiasi": depresiasi, "bunga": bunga, "asuransi": asuransi, "solar": solar, "pelumas": pelumas,
           "ban": ban, "perbaikan": perbaikan, "operator": operator, "total_owning": total_owning,
           "total_operating": total_operating, "tarif_sewa": tarif_sewa, "prod_loader": prod_loader,
           "prod_hauler": prod_hauler, "cycle_time": cycle_time, "fleet_matching": fleet_matching,
           "jam_efektif": jam_efektif, "biaya_per_bcm": biaya_per_bcm, "biaya_per_ton": biaya_per_ton,
           "solar_per_bcm": solar_per_bcm, "revenue": revenue, "gross_profit": gross_profit,
           "overhead": overhead, "pajak": pajak, "laba_bersih": laba_bersih, "pa": pa, "ua": ua,
           "efisiensi": efisiensi, "waterfall": waterfall, "stripping_ratio": stripping_ratio,
           "kebutuhan_unit": kebutuhan_unit, "fleet_pit": fleet_pit, "biaya_per_ton_termasuk_ob": biaya_per_ton_termasuk_ob}


def tanya_rumus(nama_rumus):
    """Cetak penjelasan lengkap sebuah rumus (docstring = asal rumus + alasan). Contoh: tanya_rumus('ban').
    Tanpa argumen valid, tampilkan daftar nama rumus."""
    f = _DAFTAR.get(str(nama_rumus).lower().strip())
    if not f:
        print("Rumus tidak ditemukan. Pilihan:", ", ".join(_DAFTAR))
        return
    print("=" * 60, f"\nRUMUS: {f.__name__}\n", "=" * 60, sep="")
    print(f.__doc__)


def uji_solar_naik(persen=0.10):
    """Uji skenario: jika harga solar naik X%, berapa biaya per bcm baru? Mencetak sebelum, sesudah, dan selisih."""
    a = biaya_per_bcm_sistem()
    b = biaya_per_bcm_sistem(harga_solar=SOLAR * (1 + persen))
    naik = bagi(b["per_bcm"] - a["per_bcm"], a["per_bcm"])
    print(f"Solar {rp(SOLAR)} -> {rp(SOLAR * (1 + persen))}/liter (+{persen * 100:.0f}%)")
    print(f"Biaya per bcm: {rp(a['per_bcm'])} -> {rp(b['per_bcm'])} (naik {naik * 100:.2f}%)")
    print(f"Gross profit per bcm (tarif OB Rp 43.500): {rp(a['gross_per_bcm'])} -> {rp(b['gross_per_bcm'])}")
    print("Alasan: solar + pelumas (12% solar) ikut naik; owning, ban, operator tetap, jadi kenaikan total < 10%.")
    return b


if __name__ == "__main__":
    print("== Cek terhadap Excel (PC1250 / HD785) ==")
    for a in (LOADER, HAULER):
        r = biaya_alat_per_jam(a)
        print(a["nama"], "owning", rp(r["owning"]), "| operating", rp(r["operating"]), "| total", rp(r["total"]), "| sewa", rp(r["tarif_sewa"]))
    s = biaya_per_bcm_sistem()
    print(f"Prod loader {s['prod_loader']:.2f} bcm/jam | cycle {s['cycle']:.2f} mnt | prod hauler {s['prod_hauler']:.2f} bcm/jam")
    print("\n== Uji: solar naik 10% ==")
    uji_solar_naik(0.10)
    print("\n== Kebutuhan alat bulan 1 (OB 520.000 bcm, batubara 100.000 ton, jam efektif 413,1) ==")
    print(kebutuhan_alat(520000, 100000, jam_efektif(540, 0.9, 0.85)))
    print("\n== Data riset (butuh data_alat.js & data_biaya.js di folder yang sama) ==")
    k, sl = nilai_biaya("kurs"), nilai_biaya("solar_industri")
    if k:
        r = biaya_alat_db("Caterpillar", "777", k, sl)
        print(f"Kurs {rp(k)} | solar industri {rp(sl)} | CAT 777: total {rp(r['total'])}/jam (harga contoh: {r['dummy']})")
    else:
        print("File data tidak ditemukan; lewati.")
    print("\n== Tanya rumus ==")
    tanya_rumus("ban")
