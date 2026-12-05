#!/usr/bin/env python3
"""The voice request for 采访玛丽莲·梦露的一天: one single-line take per line (named by the line id), from monroe_lines.json.
  python3 scripts/monroe/voice/make_request.py <request id> <out request.json> [--seed 1956] [--lines A04,B03] [--skip A05,A08]
        [--who mm,ji] [--tag r2] [--stability 0.5] [--text 'A04=[dry] Three blocks. You with the papers?' ...]
A line with "build" (the stutters, cut from her own take of the line) is never sent. --text tries another direction for
one line (the words must stay the same)."""
import argparse, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
ap = argparse.ArgumentParser(); ap.add_argument("id"); ap.add_argument("out"); ap.add_argument("--seed", type=int, default=1956)
ap.add_argument("--lines", default=""); ap.add_argument("--skip", default=""); ap.add_argument("--who", default=""); ap.add_argument("--tag", default="")
ap.add_argument("--stability", type=float, default=0.5); ap.add_argument("--text", action="append", default=[])
a = ap.parse_args()
D = json.load(open(os.path.join(HERE, "monroe_lines.json"), encoding="utf8")); CAST = json.load(open(os.path.join(HERE, "voices.json")))["cast"]
SPOKEN = D["engine"]["spoken"]
want, skip, who = (set(filter(None, x.split(","))) for x in (a.lines, a.skip, a.who))
alt = dict(t.split("=", 1) for t in a.text)
words = lambda s: re.sub(r"[^a-z0-9一-鿿]", "", re.sub(r"\[[^\]]*\]", "", s).lower())
items = []
for l in D["lines"]:
    if l.get("build") or (want and l["id"] not in want) or l["id"] in skip or (who and l["who"] not in who): continue
    c = CAST[l["who"]]; lang = SPOKEN[l["who"]]; said = l["en"] if lang == "en" else l["zh"]
    text = alt.get(l["id"], l.get("tts", said))
    assert words(text) == words(said), (l["id"], text, said)
    items.append({"type": "dialogue", "name": l["id"] + (("_" + a.tag) if a.tag else ""), "lang": lang, "model": "eleven_v4", "seed": a.seed, "settings": {"stability": a.stability},
                  "lines": [{"text": text, "voice": {**({"owner": c["owner"]} if c.get("owner") else {}), "voice_id": c["voice_id"], "name": c["name"]}}]})   # no owner = the account's own voice (her designed voice)
json.dump({"id": a.id, "own_branch": True, "model_prefs": ["eleven_v4"], "words": True, "items": items}, open(a.out, "w"), ensure_ascii=False, indent=1)
print(len(items), "takes,", sum(len(i["lines"][0]["text"]) for i in items), "characters")
