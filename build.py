#!/usr/bin/env python3
"""Join web/ and engine/ into the single offline file index.html.  Run: python3 build.py"""
import json, pathlib, re
R = pathlib.Path(__file__).parent
rd = lambda p: (R / p).read_text(encoding="utf-8")
ORDER = ["text", "core", "noun", "sandhi", "verb", "metre", "roots", "sutras", "main"]
html = rd("web/template.html")
roots = len(re.search(r"TABLE=`(.*?)`", rd("engine/roots.js"), re.S).group(1).split("|"))
sutras = len(re.findall(r'^"\d', rd("engine/sutras.js"), re.M))
for k, v in {"__CSS__": rd("web/style.css"), "__N__": str(sutras), "__R__": str(roots),
             "__ENGINE__": "\n".join(rd(f"engine/{f}.js") for f in ORDER), "__APP__": rd("web/app.js")}.items():
    html = html.replace(k, v)
(R / "index.html").write_text(html, encoding="utf-8", newline="\n")
# The engine alone in one file, for use in other pages: it defines window.PD
(R / "prakriya-dipika.js").write_text("// Prakriya-Dipika, (c) 2026 Dr. Bolli Sathyam, MIT licence. Joined by build.py from engine/.\n" + "\n".join(rd(f"engine/{f}.js") for f in ORDER), encoding="utf-8", newline="\n")
print("index.html", len(html.encode()) // 1024, "KB")
