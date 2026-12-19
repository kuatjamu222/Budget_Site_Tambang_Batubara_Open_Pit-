"""Uji rumus budget.py (harus sama dengan formulas.js). Jalankan: python3 -m unittest discover tests"""
import os, sys, unittest
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))
import budget as b


class Rumus02(unittest.TestCase):
    def test_plan_produksi(self):
        self.assertEqual(b.ob_plan(100000, 6), 600000)
        self.assertEqual(b.total_material(600000, 100000), 700000)
        self.assertEqual(b.sisa_cadangan(1500000, 300000), 1200000)

    def test_fleet_matching(self):
        self.assertEqual(b.pass_loader(40, 5), 8)
        self.assertEqual(b.pass_loader(64.1, 6.7), 10)
        self.assertAlmostEqual(b.waktu_loading(8, 35), 280 / 60)
        self.assertAlmostEqual(b.hauler_per_loader(18.67, 4.6667), 4.0, places=1)
        self.assertEqual(b.dump_truck_butuh(4, 3.5), 14)
        self.assertEqual(b.dump_truck_butuh(4, 3.51), 15)

    def test_status_pass(self):
        for p in (5, 6, 9): self.assertEqual(b.status_pass(p), ("PAS", "hijau"))
        for p in (10, 11, 12): self.assertEqual(b.status_pass(p), ("BOROS", "kuning"))
        for p in (0, 3, 13): self.assertEqual(b.status_pass(p), ("TIDAK COCOK", "merah"))
        self.assertEqual(b.status_pass(4), ("KURANG PAS", "kuning"))

    def test_alat_support(self):
        self.assertEqual((b.grader(5), b.grader(4)), (3, 2))
        self.assertEqual((b.water_truck(5), b.water_truck(3), b.water_truck(4.5)), (4, 2, 3))
        self.assertEqual((b.compactor(5), b.compactor(6), b.compactor(6.1)), (2, 2, 3))
        self.assertEqual((b.dozer_support(700000), b.dozer_support(700001)), (7, 8))
        self.assertEqual((b.pompa_dewatering(20, 15), b.pompa_dewatering(20, 0)), (13, 10))
        self.assertEqual(b.wheel_loader(), 2)
        self.assertEqual((b.fuel_truck(15), b.fuel_truck(16)), (1, 2))
        self.assertEqual((b.service_truck(20), b.service_truck(21)), (1, 2))
        self.assertEqual((b.light_vehicle(95), b.light_vehicle(101)), (10, 11))

    def test_peringatan(self):
        self.assertEqual(b.alert_pompa(5, 13), "PIT BERISIKO BANJIR, TAMBAH POMPA")
        self.assertIsNone(b.alert_pompa(13, 13))
        self.assertEqual(b.alert_water_truck(2, 4), "JALAN BERDEBU, RISIKO KECELAKAAN")
        self.assertIsNone(b.alert_water_truck(4, 4))


if __name__ == "__main__":
    unittest.main()


class BiayaSupport(unittest.TestCase):
    def test_biaya_support_bulanan(self):
        self.assertEqual(b.biaya_support(3, 500000, 450), 675000000)
        self.assertEqual(b.biaya_support(0, 500000, 450), 0)
