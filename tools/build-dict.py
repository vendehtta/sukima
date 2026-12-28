"""Builds dict/*.txt from jamdict.db (PyPI package jamdict-data, a copy of JMdict).

usage: python3 tools/build-dict.py path/to/jamdict.db

One line per entry, tab separated: spellings, readings, word class, rank, usually-kana flag, senses.
A reading that only goes with some spellings is written reading=spelling,spelling.
An entry is copied into the file of every spelling's first character: code point (as hiragana) % 128.
"""
import collections, os, re, sqlite3, sys

N = 128
c = sqlite3.connect(sys.argv[1])
ids = {i for (i,) in c.execute("select idseq from Entry")}


def group(sql):
    d = collections.defaultdict(list)
    for k, *v in c.execute(sql):
        d[k].append(v if len(v) > 1 else v[0])
    return d


kanji, kana, senses = (group(f"select idseq,{x} order by ID") for x in ("ID,text from Kanji", "ID,text from Kana", "ID,ID from Sense"))
kjp, knp, knr = (group(f"select kid,text from {t}") for t in ("KJP", "KNP", "KNR"))
gloss = group("select sid,text from SenseGloss where lang='eng' or lang='' or lang is null")
pos, misc = group("select sid,text from pos"), group("select sid,text from misc")
OLD = re.compile(r"archai|obsolete|obscure|rare", re.I)


def cls(p):
    if re.search(r"^Ichidan", p): return "1"
    if re.search(r"^Godan|^Yodan", p): return "5"
    if re.search(r"^adjective \(keiyoushi\)", p): return "i"
    if re.search(r"^Kuru verb", p): return "k"
    if re.search(r"^suru verb - (irregular|included|special)", p): return "s"
    return ""


def hira(s):
    return "".join(chr(ord(x) - 0x60) if "ァ" <= x <= "ヶ" else x for x in s)


def score(tags):
    nf = [int(t[2:]) for t in tags if t.startswith("nf")]
    return (3 if {"news1", "ichi1", "spec1", "gai1"} & set(tags) else 0) + (2 if "ichi1" in tags else 0) + (2 if nf and min(nf) <= 12 else 1 if nf else 0)


out, n = collections.defaultdict(list), 0
for i in sorted(ids):
    ks, rs, ss, last, classes, uk = kanji[i], kana[i], [], [], set(), 0
    affix = 0
    for sid, _ in senses[i]:
        last = pos[sid] or last
        if any(OLD.search(m) for m in misc[sid]) or not gloss[sid]:
            continue
        classes |= {cls(p) for p in last}
        if not ss and all(re.search("suffix|prefix|counter", p) for p in last): affix = 1
        if not ss and any("kana alone" in m for m in misc[sid]): uk = 1
        ss.append("; ".join(gloss[sid][:4]))
    if not ss or not rs: continue
    n += 1
    tags = [t for k, _ in ks for t in kjp[k]] + [t for k, _ in rs for t in knp[k]]
    line = "\t".join([";".join(t for _, t in ks), ";".join(t + ("=" + ",".join(knr[k]) if knr[k] else "") for k, t in rs),
                      "".join(sorted(classes)), str(max(0, score(tags) - affix)), str(uk), "|".join(x.replace("|", "/").replace("\t", " ") for x in ss[:5])])
    for s in {ord(hira(t)[0]) % N for _, t in ks + rs}: out[s].append(line)

d = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "dict")
os.makedirs(d, exist_ok=True)
for s in range(N):
    open(os.path.join(d, f"{s}.txt"), "w", encoding="utf-8").write("\n".join(out[s]))
print(n, "entries")
