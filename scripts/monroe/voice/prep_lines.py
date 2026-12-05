#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the voice farm made one clip per line. This turns the takes named in takes.json into what
scripts/kit/day/voice/assemble.py reads: <out>/lines/<id>.wav (48 kHz mono, silence trimmed) and <out>/line_cuts.json
(the service's character times, moved with the edits), plus <out>/extra/<name>.wav (takes that are not lines).

  python3 scripts/monroe/voice/prep_lines.py <takes dir (fetch_takes.py)> <out dir>
Only ffmpeg and numpy: the same result in the cloud and on the Mac.
STAGE (post "stage"): her voice on the stage of the room: a tone and a half lower and a twentieth slower.
BUILD: both stutters are cut from the start of her own take of "Gimme a whiskey" (TTS cannot stutter): spans of the raw
take in seconds, with the silences between them."""
import json, os, re, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000; HOP = 480
PRE, POST, FADE, MAXSIL = 0.04, 0.07, 0.008, 0.90
STAGE = {"semitones": -1.5, "tempo": 0.95}
# her "Gimme" in run 02's s1: the G bursts at 0.118 s, the vowel is up by 0.18 s, the m closes about 0.25 s
BUILD = {
    "stutter3": {"text": "G… g-gi—", "parts": [["G", 0.098, 0.200], 0.40, ["g", 0.098, 0.186], 0.12, ["gi", 0.098, 0.262]]},
    "stutter1": {"text": "Gi—", "parts": [["Gi", 0.098, 0.268]]},
}


def load(f):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(raw, np.float32).copy()


def save(y, dst, af=None):
    cmd = ["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-"] + (["-af", af] if af else []) + ["-ar", str(SR), "-c:a", "pcm_s16le", dst]
    subprocess.run(cmd, input=y.astype(np.float32).tobytes(), check=True)


def fade(p, fi=FADE, fo=FADE):
    a, b = int(fi * SR), int(fo * SR)
    if len(p) > a + b:
        p[:a] *= np.linspace(0, 1, a); p[-b:] *= np.linspace(1, 0, b)
    return p


def chars_of(c):
    al = c["alignment"]; out = []; depth = 0
    for ch, a, b in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        if ch == "[": depth += 1
        if depth == 0: out.append([ch, a, b])
        if ch == "]": depth -= 1
    while out and out[0][0] == " ": out.pop(0)
    return out


def trim(x):
    """the take without its silent ends, long inner pauses shortened: (samples, v0, shift(t))"""
    n = len(x) // HOP
    db = 20 * np.log10(np.sqrt((x[: n * HOP].reshape(n, HOP) ** 2).mean(1) + 1e-12)); pk = db.max()
    loud = np.where(db > pk - 48)[0]
    k0 = max(0.0, loud[0] * HOP / SR - PRE); k1 = min(len(x) / SR, (loud[-1] + 1) * HOP / SR + POST)
    removed = []; quiet = db < pk - 40; i = 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]: j += 1
            a, b = i * HOP / SR, j * HOP / SR
            if a > k0 and b < k1 and b - a > MAXSIL: removed.append([a + MAXSIL / 2, b - MAXSIL / 2])
            i = j
        else: i += 1
    keep = []; t = k0
    for a, b in removed:
        keep.append([t, a]); t = b
    keep.append([t, k1])
    y = np.concatenate([fade(x[int(a * SR): int(b * SR)].copy()) for a, b in keep])

    def shift(tm):
        s = 0.0
        for a, b in removed:
            if tm >= b: s += b - a
            elif tm > a: s += tm - a
        return tm - s
    return y, k0, shift(k1), shift


def build(x, spec):
    """a stutter: spans of the raw take with silences between; returns (samples, chars)"""
    parts = [np.zeros(int(PRE * SR), np.float32)]; chars = []; t = PRE
    for p in spec["parts"]:
        if isinstance(p, (int, float)):
            parts.append(np.zeros(int(p * SR), np.float32)); t += p; continue
        word, a, b = p
        seg = fade(x[int(a * SR): int(b * SR)].copy(), 0.004, 0.016); parts.append(seg)
        d = len(seg) / SR
        for k, ch in enumerate(word): chars.append([ch, t + d * k / len(word), t + d * (k + 1) / len(word)])
        chars.append([" ", t + d, t + d]); t += d
    parts.append(np.zeros(int(POST * SR), np.float32))
    return np.concatenate(parts), chars


def main():
    takes, out = sys.argv[1:3]
    T = json.load(open(os.path.join(HERE, "takes.json")))
    os.makedirs(os.path.join(out, "lines"), exist_ok=True); os.makedirs(os.path.join(out, "extra"), exist_ok=True)
    rep = {}
    def clip(run, name):
        br = T["runs"][run]
        if br not in rep: rep[br] = {c["name"]: c for c in json.load(open(os.path.join(takes, br, "report.json")))["clips"]}
        return os.path.join(takes, br, name + ".mp3"), rep[br][name]
    cuts = []
    for lid, v in sorted(T["lines"].items()):
        run, name, o = v[0], v[1], (v[2] if len(v) > 2 else {})
        f, c = clip(run, name); x = load(f)
        if o.get("build"):
            y, chars = build(x, BUILD[o["build"]]); v0, v1 = 0.0, len(y) / SR; heard = BUILD[o["build"]]["text"]
        else:
            y, k0, k1, shift = trim(x); chars = [[ch, shift(a) , shift(b)] for ch, a, b in chars_of(c)]; v0, v1 = k0, k1; heard = c.get("heard")
        af = None; scale = 1.0
        if o.get("post") == "stage":
            r = 2 ** (STAGE["semitones"] / 12); af = "asetrate=%d,aresample=%d,atempo=%.5f" % (round(SR * r), SR, STAGE["tempo"] / r); scale = 1 / STAGE["tempo"]
        dst = os.path.join(out, "lines", lid + ".wav"); save(y, dst, af)
        d = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", dst]).decode())
        cuts.append({"id": lid, "kept": [round(v0 * scale, 3), round(v1 * scale, 3)], "chars": [[ch, round(a * scale, 3), round(b * scale, 3)] for ch, a, b in chars],
                     "dur": round(d, 3), "heard": heard, "take": T["runs"][run] + "/" + name, **({"post": o["post"]} if o.get("post") else {}), **({"build": o["build"]} if o.get("build") else {})})
    for name, v in sorted(T.get("extra", {}).items()):
        f, c = clip(v[0], v[1]); y, *_ = trim(load(f)); save(y, os.path.join(out, "extra", name + ".wav"))
    json.dump(cuts, open(os.path.join(out, "line_cuts.json"), "w"), ensure_ascii=False, indent=0)
    print("%d lines, %.1f s of speech" % (len(cuts), sum(c["dur"] for c in cuts)))


if __name__ == "__main__":
    main()
