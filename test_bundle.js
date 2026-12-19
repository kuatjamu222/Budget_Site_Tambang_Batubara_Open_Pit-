// Uji file tunggal dist/index.html: tidak ada file lokal, semua skrip inline jalan, fitur utama ada.
const test = require("node:test"), assert = require("node:assert/strict"), vm = require("vm"), fs = require("fs"), path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "dist", "index.html"), "utf8");
test("File tunggal: tidak merujuk file lokal (style.css, formulas.js, data_alat.js, app.js, dst.)", () => {
  assert.ok(!/(src|href)="(?!https?:)[^"#]+\.(js|css)"/.test(html)); assert.ok(html.includes("<style>")); assert.equal((html.match(/<script src="https/g) || []).length, 1, "hanya SheetJS dari CDN"); });
test("File tunggal: semua skrip inline jalan dan aplikasi lengkap (10 tab, Hino, 02A-02C, biaya support)", () => {
  const el = () => ({ innerHTML: "", dataset: {}, scrollLeft: 0, clientWidth: 0, offsetLeft: 0, querySelector: () => null });
  const c = { console, localStorage: { getItem: () => null, setItem() {} }, document: { getElementById: () => el(), addEventListener() {} } }; vm.createContext(c);
  const scripts = [...html.matchAll(/<script>\n([\s\S]*?)\n<\/script>/g)].map((m) => m[1]); assert.equal(scripts.length, 4);
  scripts.forEach((s, i) => vm.runInContext(s, c, { filename: "inline" + i }));
  const r = vm.runInContext(`({ tabs: TABS.length, hino: DATA_ALAT.filter((a) => a.merk === "Hino").length, v: TABS.map((_, i) => V[i]()), m: model(S) })`, c);
  assert.equal(r.tabs, 10); assert.equal(r.hino, 9); r.v.forEach((h, i) => assert.ok(h.length > 100 && !/NaN|undefined|\[object/.test(h), "tab " + i));
  assert.ok(r.v[4].includes("Biaya per bulan") && r.v[3].includes("Tabel Fleet Matching") && r.v[2].includes("OB dibanding Coal")); assert.ok(r.m.bSup > 0); });
