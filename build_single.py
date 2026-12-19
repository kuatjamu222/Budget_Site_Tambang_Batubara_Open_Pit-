"""Gabungkan index.html + style.css + formulas.js + data_biaya.js + data_alat.js + app.js menjadi SATU file: dist/index.html
Jalankan: python3 build_single.py   (satu-satunya yang tetap dimuat dari internet: SheetJS untuk ekspor/impor Excel)"""
import os, re
d = os.path.dirname(os.path.abspath(__file__)); R = lambda f: open(os.path.join(d, f), encoding="utf8").read()
h = R("index.html")
h = h.replace('<link rel="stylesheet" href="style.css">', "<style>\n" + R("style.css") + "\n</style>")
for f in ["formulas.js", "data_biaya.js", "data_alat.js", "app.js"]:
    tag = f'<script src="{f}"></script>'; assert tag in h, f
    h = h.replace(tag, "<script>\n" + R(f).replace("</script", "<\\/script") + "\n</script>")
assert not re.search(r'(src|href)="(?!https?:)[^"#]+\.(js|css)"', h), "masih ada file lokal"
os.makedirs(os.path.join(d, "dist"), exist_ok=True); open(os.path.join(d, "dist", "index.html"), "w", encoding="utf8").write(h)
print("OK", len(h), "byte")
