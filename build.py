#!/usr/bin/env python3
"""Join web/, data/ and the engine into the single offline file index.html.  Run: python3 build.py"""
import base64, gzip, json, pathlib
R = pathlib.Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
js = lambda p: json.dumps(json.loads(rd(p)), ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
b64 = lambda f: base64.b64encode((R / "web/fonts" / f).read_bytes()).decode()
face = lambda fam, f, rng, more="": f'@font-face{{font-family:"{fam}";src:url(data:font/woff2;base64,{b64(f)}) format("woff2");unicode-range:{rng};font-display:block;{more}}}'
LATIN, EXT = "U+21-9F,U+A1-FF,U+2B0-2BB,U+2C6,U+2010-201F,U+2022-203A", "U+20,U+A0,U+100-2AF,U+300-36F,U+1E00-1EFF,U+2020"
fonts = [face("Tiro Skt", "tiro-devanagari-sanskrit.woff2", "U+900-97F,U+1CD0-1CFF,U+200C-200D,U+25CC,U+A8E0-A8FF")]
fonts += [face("Noto Telugu", "noto-serif-telugu-telugu-400-normal.woff2", "U+C00-C7F")]
for w, more in {"400-normal": "", "400-italic": "font-style:italic", "700-normal": "font-weight:700"}.items():
    fonts += [face("Gentium Y", f"gentium-book-plus-latin-{w}.woff2", LATIN, more), face("Gentium Y", f"gentium-book-plus-latin-ext-{w}.woff2", EXT, more)]
texts = {"dhatu": rd("data/dhatupatha.tsv")}
pack = lambda b: base64.b64encode(b).decode()
html = rd("web/template.html")
for k, v in {
    "__CSS__": rd("web/style.css").replace("__FONTS__", "\n".join(fonts)), "__N__": str(len(json.loads(rd("data/rules.json")))),
    "__PAGES__": js("data/pratyayakosa-pages.json"),
    "__WORDS__": rd("web/words.js"), "__APP__": rd("web/app.js"),
    "__GLUE__": rd("web/engine/engine.js"), "__WORKER__": rd("web/worker.js"),
    "__WASM__": pack((R / "web/engine/engine.wasm.gz").read_bytes()),
    "__TEXTS__": pack(gzip.compress(json.dumps(texts, ensure_ascii=False).encode(), 9, mtime=0))}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html, encoding="utf-8", newline="\n")
print("index.html", len(html) // 1024, "KB")
