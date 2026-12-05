#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the DENSE sounds as stems, one clip each, so the mix has one cue for each kind (the kit's build.py
opens one input per cue). Every sound sits on the picture's own frame (beats.json, written by beats.ts from the shots' beats).
  make_stems.py <beats.json> <clips dir>     reads the cut clips make_el.py wrote there; writes stem_*.mp3 beside them and
                                             stems.json (each stem's first frame and the gain that brought it to -1.3 dBFS)
  stem_steps    her heels: every footfall of her walk in scene A (the street, on past the rack, out of the crowd, down
                the stairs: softer with each step down)
  stem_bulbs    the press: one pop for each of the pack's flashes (a pitch per press man) and a volley on each burst
  stem_marquee  the title's eleven characters: a rising run of bulbs clicking on
  stem_motif    her four notes on the piano, left unfinished (G C E D): one recorded note played at four pitches
Seeded: the same files every time."""
import json, os, subprocess, sys
import numpy as np
SR = 48000; FPS = 30

def load(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).copy()

def save_mp3(y, f):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "256k", f],
                   input=np.clip(y, -1, 1).astype(np.float32).tobytes(), check=True)

def rs(x, rate):
    """sampler style: pitch and length together"""
    n = int(len(x) / rate); return np.interp(np.arange(n) * rate, np.arange(len(x)), x).astype(np.float32)

def onset(x):
    return int(np.argmax(np.abs(x) > 0.25 * np.abs(x).max())) / SR

class Stem:
    def __init__(self, f0, f1, tail=1.5):
        self.f0 = f0; self.y = np.zeros(int(((f1 - f0) / FPS + tail) * SR), np.float32)
    def put(self, frame, x, db=0.0, sync=0.0, off=0.0):
        i = int(round(((frame - self.f0) / FPS + off - sync) * SR))
        if i < 0: x = x[-i:]; i = 0
        m = min(len(x), len(self.y) - i)
        if m > 0: self.y[i:i + m] += x[:m] * 10 ** (db / 20)
    def save(self, d, name, peak=-1.3):
        k = 10 ** (peak / 20) / max(1e-9, float(np.abs(self.y).max()))
        save_mp3(self.y * k, os.path.join(d, name + ".mp3")); return {"from": self.f0, "gain_db": round(20 * np.log10(k), 2), "len": round(len(self.y) / SR, 3)}

if __name__ == "__main__":
    B = json.load(open(sys.argv[1])); A = B["A"]; d = sys.argv[2]
    C = {n: load(os.path.join(d, n + ".mp3")) for n in ["sfx_step_a", "sfx_step_b", "sfx_step_c", "sfx_pop", "sfx_tick", "sfx_note"]}
    on = {n: onset(x) for n, x in C.items()}
    rng = np.random.default_rng(1956); out = {}

    # her heels
    walks = [(A["STEPS_IN"], -3.0, 0.0), (A["STEPS_ON"], -3.0, 0.0), (A["STEPS_OUT"], 0.0, 0.0), (A["STEPS_DOWN"], -1.0, -15.0)]
    S = Stem(A["STEPS_IN"][0] - 2, A["STEPS_DOWN"][-1]); i = 0
    for frames, db, fall in walks:
        for j, f in enumerate(frames):
            n = "sfx_step_c" if i % 7 == 6 else ("sfx_step_a", "sfx_step_b")[i % 2]; r = 1 + rng.uniform(-0.04, 0.04)
            S.put(f, rs(C[n], r), db + fall * j / max(1, len(frames) - 1) + rng.uniform(-1.5, 1.5), on[n] / r); i += 1
    out["stem_steps"] = S.save(d, "stem_steps")

    # the press's bulbs
    MAN = [0.84, 0.93, 1.0, 1.08, 1.17, 0.89, 1.26]
    S = Stem(A["BURSTS"][0] - 2, max(A["FLASHES"][-1][0], A["BURSTS"][-1]))
    for f, man in A["FLASHES"]:
        r = MAN[man % len(MAN)] * (1 + rng.uniform(-0.03, 0.03)); S.put(f, rs(C["sfx_pop"], r), -10 + rng.uniform(-3, 3), on["sfx_pop"] / r)
    for f, db in zip(A["BURSTS"], [-4.0, -7.0, -4.0, -7.0, -7.0, -7.0]):
        for off, r, g in [(0.0, 0.78, 0.0), (0.021, 1.0, -3.0), (0.052, 1.3, -5.0)]: S.put(f, rs(C["sfx_pop"], r), db + g, on["sfx_pop"] / r, off)
    out["stem_bulbs"] = S.save(d, "stem_bulbs")

    # the marquee
    S = Stem(A["LIT"][0] - 2, A["LIT"][-1]); n = len(A["LIT"])
    for j, f in enumerate(A["LIT"]):
        r = 0.9 * 2 ** (0.75 * j / (n - 1)); S.put(f, rs(C["sfx_tick"], r), -6 + 6 * j / (n - 1), on["sfx_tick"] / r)
    out["stem_marquee"] = S.save(d, "stem_marquee")

    # her four notes: G3 C4 E4 D4 from one C4 that is 19 cents flat (258.7 Hz)
    NOTE = [(A["SHRUG"], 196.0, -3.0), (A["SHRUG"] + 19, 261.63, -2.0), (A["SHRUG"] + 38, 329.63, 0.0), (A["a11"] + 7, 293.66, -2.0)]
    S = Stem(NOTE[0][0] - 2, NOTE[-1][0], tail=4.5)
    for f, hz, db in NOTE:
        r = hz / 258.7; S.put(f, rs(C["sfx_note"], r), db, on["sfx_note"] / r)
    out["stem_motif"] = S.save(d, "stem_motif"); out["stem_motif"]["notes"] = [n[0] for n in NOTE]
    json.dump(out, open(os.path.join(d, "stems.json"), "w"), indent=1)
    print("make_stems:", json.dumps(out))
