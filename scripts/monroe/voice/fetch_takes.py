#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: fetch the takes named in takes.json from the voice farm's public branches into <dir>/<run branch>/.
  python3 scripts/monroe/voice/fetch_takes.py <dir> [--gh]
Default: plain https from raw.githubusercontent.com (the repo is public; this is what the Mac uses). --gh = through
`gh api` (the cloud workspace, where raw.githubusercontent.com is not reachable). Files already there are kept."""
import json, os, subprocess, sys, urllib.request
HERE = os.path.dirname(os.path.abspath(__file__)); REPO = "jayjiao-debug/video"
out = sys.argv[1]; gh = "--gh" in sys.argv
T = json.load(open(os.path.join(HERE, "takes.json")))
need = {}
for v in list(T["lines"].values()) + list(T.get("extra", {}).values()): need.setdefault(T["runs"][v[0]], set()).add(v[1] + ".mp3")
n = 0
for br, files in sorted(need.items()):
    d = os.path.join(out, br); os.makedirs(d, exist_ok=True)
    for f in sorted(files | {"report.json"}):
        dst = os.path.join(d, f)
        if os.path.exists(dst) and os.path.getsize(dst) > 0: continue
        if gh: data = subprocess.check_output(["gh", "api", f"repos/{REPO}/contents/{f}?ref={br}", "-H", "Accept: application/vnd.github.raw"])
        else: data = urllib.request.urlopen(f"https://raw.githubusercontent.com/{REPO}/{br}/{f}", timeout=60).read()
        open(dst, "wb").write(data); n += 1
print(f"{n} files fetched into {out} ({sum(len(v) for v in need.values())} takes from {len(need)} runs)")
