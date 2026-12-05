#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: measure a built mix by its stems (nobody in the cloud can hear it, so the levels are set by numbers).
  check_mix.py <work dir> [from s] [to s]
<work dir> holds stem_voice.wav, stem_music.wav, stem_amb.wav, stem_sfx.wav (build.py --only <group> --nosafety) and
voice/voice_timing.json. Prints, per second: each stem's level (dBFS rms); per line: the voice against everything else
under it (what a listener has to hear the words through); and the mix's loudness and true peak."""
import json, subprocess, sys
import numpy as np
SR = 48000
W = sys.argv[1]; t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0.0; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else 1e9
def ld(f): return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).astype(np.float64)
db = lambda s: 10 * np.log10(np.mean(s ** 2) + 1e-13) if len(s) else -130.0
S = {g: ld(f"{W}/stem_{g}.wav") for g in ("voice", "music", "amb", "sfx")}
n = min(len(v) for v in S.values()); t1 = min(t1, n / SR)
print("  s    voice  music    amb    sfx")
for a in np.arange(t0, t1, 1.0):
    i, j = int(a * SR), int(min(a + 1, t1) * SR)
    print("%5.1f " % a + " ".join("%6.1f" % db(S[g][i:j]) for g in ("voice", "music", "amb", "sfx")))
T = json.load(open(f"{W}/voice/voice_timing.json"))
print("line   start    end   voice   rest   over")
for l in T["lines"]:
    if l["end"] < t0 or l["start"] > t1: continue
    i, j = int(l["start"] * SR), int(l["end"] * SR); rest = S["music"][i:j] + S["amb"][i:j] + S["sfx"][i:j]
    print("%-5s %6.2f %6.2f  %6.1f %6.1f  %5.1f" % (l["id"], l["start"], l["end"], db(S["voice"][i:j]), db(rest), db(S["voice"][i:j]) - db(rest)))
