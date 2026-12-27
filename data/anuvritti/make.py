#!/usr/bin/env python3
"""Makes anuvritti.tsv from aRt.html: the words that each sūtra takes from earlier ones, and which sūtra each comes from.
Run: python3 data/anuvritti/make.py

aRt.html gives the words. The origins are worked out here: a word that the sūtra before also carried keeps its
origin; any other comes from the nearest earlier sūtra that has it as its own. GPL, like aRt.html (see README.md)."""
import html, pathlib, re
R = pathlib.Path(__file__).parent
C = dict(zip("कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळ", "kKgGNcCjJYwWqQRtTdDnpPbBmyrlvSzshL"))
V = dict(zip("अआइईउऊऋॠऌॡएऐओऔ", "aAiIuUfFxXeEoO")); M = dict(zip("ािीुूृॄॢॣेैोौ", "AiIuUfFxXeEoO")); O = {"ं": "M", "ः": "H"}
# Sounds that sandhi exchanges are written alike, so that झल् and झलि or रुः and रु can be told but अत् and अद् match
SAME = str.maketrans(dict(H="s", r="s", M="m", N="m", Y="m", R="n", I="i", U="u", A="a", g="k", j="c", q="w", d="t", b="p", S="s", z="s", D="t", G="k", B="p"))
def slp(s):
    o = ""
    for i, x in enumerate(s):
        n = s[i + 1:i + 2]
        if x in C: o += C[x] + ("" if n and (n in M or n == "्") else "a")
        else: o += V.get(x) or M.get(x) or O.get(x) or ""
    return o
key = lambda w: slp(w).translate(SAME)
def words(s):
    s = html.unescape(re.sub(r"<[^>]*>", " ", s)); s = re.sub(r'font color="[^"]*">|BR>|[<>?_/-]', "", s).replace("च:", "च").replace("9", "अ")
    s = s.replace("संहितायाम्दीर्घः", "संहितायाम् दीर्घः").replace("दीर्घःसंहितायाम्", "दीर्घः संहितायाम्")
    return [w for w in s.split() if slp(w)]
text = re.sub(r"<!--.*?-->", " ", (R / "aRt.html").read_text(encoding="utf-8"), flags=re.S)
parts = re.split(r"<font color=blue>\s*(\d)-(\d)-(\d+)", text)
rows, seen = [], set()
for a, p, n, body in zip(parts[1::4], parts[2::4], parts[3::4], parts[4::4]):
    if (a, p, n) in seen: continue  # 6.3.43 is repeated inside the line of 6.3.44
    seen.add((a, p, n))
    own, _, rest = body.partition("</font>")
    rows.append((".".join((a, p, n)), words(own), words(rest)))
rows.sort(key=lambda r: [int(x) for x in r[0].split(".")])
own_of = {c: o for c, o, _ in rows}
home, before, out, lost, total = {}, {}, [], 0, 0
for code, own, carried in rows:
    now, groups, last = {}, [], None
    for w in carried:
        k = key(w); total += 1
        # च belongs to the word before it, as in परः च
        j = last if w == "च" and last and "च" in own_of[last] else before.get(k) or home.get(k)
        lost += not j
        now[k] = j; last = j or last
        if groups and groups[-1][0] == (j or "?"): groups[-1][1].append(w)
        else: groups.append((j or "?", [w]))
    before = now
    for w in own: home[key(w)] = code
    if groups: out.append(code + "\t" + "; ".join(f"{j} {' '.join(w)}" for j, w in groups))
(R / "anuvritti.tsv").write_text("code\tcarried\n" + "\n".join(out) + "\n", encoding="utf-8")
print(f"{len(rows)} sutras, {len(out)} with carried words, {total} words, {lost} without an origin")
