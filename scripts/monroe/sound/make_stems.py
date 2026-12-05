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
  stem_steps_c  her heels on the wooden stairs (scene C: up to the step she sits on; up to the room at the end, softer)
  stem_steps_d  her feet on the boards of the hall (scene D: in through the flat's door to her mark)
  stem_motif_d  her four notes again, under the scene she plays (we do not hear the words): the fourth lands as she stops
  stem_flicks   white light at the end of the street: far bulbs, before any of the pack is seen (scene E)
  stem_bulbs_e  the pack's bulbs, far and dull as they come round the corner, at full strength once they are at the
                steps, and the volley on the switch
  stem_run      the pack runs up the street: ONE recorded man's run laid four times at four speeds, nearer and nearer
  stem_motif_e  the closing card: her four notes, one as each line comes on, and under the pencil the note they were
                waiting for (C, with the C below and its fifth); it rings until just before the camera is switched off
  sfx_exhale    (a clip, not a stem) somebody breathes out through their nose: the recorded breath in, turned round
Seeded: the same files every time (the new stems draw their random numbers after the opening's, so those do not change)."""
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

def lowpass(x, hz):
    """a far sound: a gentle 2-pole low-pass (by FFT: no delay, so the onset stays where it was)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (f / hz) ** 2), len(x)).astype(np.float32)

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

    # ------------------------------------------------------------------------------------------ scenes C, D and E
    Cb, Db, Eb = B["C"], B["D"], B["E"]
    X = {n: load(os.path.join(d, n + ".mp3")) for n in ["sfx_inhale", "sfx_run"]}

    # C: her heels on the wooden stairs (the same recording played slower: lower, duller); softer as she goes up at the end
    S = Stem(Cb["STEPS"][0] - 2, Cb["UPSTEPS"][-1]); i = 0
    for frames, db, fall in [(Cb["STEPS"], 0.0, 0.0), (Cb["UPSTEPS"], -1.0, -7.0)]:
        for j, f in enumerate(frames):
            n = ("sfx_step_a", "sfx_step_b")[i % 2]; r = 0.8 * (1 + rng.uniform(-0.03, 0.03))
            S.put(f, rs(C[n], r), db + fall * j / max(1, len(frames) - 1) + rng.uniform(-1.0, 1.0), on[n] / r); i += 1
    out["stem_steps_c"] = S.save(d, "stem_steps_c")

    # D: her feet on the boards
    S = Stem(Db["INSTEPS"][0] - 2, Db["INSTEPS"][-1])
    for j, f in enumerate(Db["INSTEPS"]):
        n = ("sfx_step_a", "sfx_step_b")[j % 2]; r = 0.86 * (1 + rng.uniform(-0.03, 0.03)); S.put(f, rs(C[n], r), rng.uniform(-1.0, 1.0), on[n] / r)
    out["stem_steps_d"] = S.save(d, "stem_steps_d")

    # D: her four notes under the scene she plays; the fourth (the one that does not come home) lands as she stops
    step = (Db["TALKED"] - Db["TALKS"]) / 3
    NOTE = [(Db["TALKS"] + int(round(k * step)), hz, db) for k, (hz, db) in enumerate([(196.0, -3.0), (261.63, -2.0), (329.63, 0.0), (293.66, -2.0)])]
    S = Stem(NOTE[0][0] - 2, NOTE[-1][0], tail=3.2)
    for f, hz, db in NOTE:
        r = hz / 258.7; S.put(f, rs(C["sfx_note"], r), db, on["sfx_note"] / r)
    out["stem_motif_d"] = S.save(d, "stem_motif_d"); out["stem_motif_d"]["notes"] = [n[0] for n in NOTE]

    # D: somebody breathes out through their nose: the breath in, turned round (its loud end first, then it dies away)
    x = X["sfx_inhale"][::-1].copy(); x = x[int(0.25 * SR): int(0.95 * SR)]; n = len(x); k = np.arange(n)
    x = x * np.minimum(1, k / (0.03 * SR)) * np.minimum(1, (n - k) / (0.35 * SR))
    save_mp3(lowpass(x, 3000) * (10 ** (-1.3 / 20) / max(1e-9, float(np.abs(x).max()))), os.path.join(d, "sfx_exhale.mp3"))

    # E: white light at the end of the street: far bulbs
    S = Stem(Eb["FLICKS"][0] - 2, Eb["FLICKS"][-1])
    for f in Eb["FLICKS"]:
        r = rng.uniform(0.85, 1.1); S.put(f, lowpass(rs(C["sfx_pop"], r), 1400), rng.uniform(-3, 0), on["sfx_pop"] / r)
    out["stem_flicks"] = S.save(d, "stem_flicks")

    # E: the pack's bulbs (far and dull round the corner, full once they are at the steps) and the switch's volley
    S = Stem(Eb["BULBS"][0][0] - 2, Eb["BULBS"][-1][0])
    for f, man in Eb["BULBS"]:
        near = min(1.0, max(0.0, (f - Eb["COMES"]) / (Eb["HERE"] - Eb["COMES"])))
        r = MAN[man % len(MAN)] * (1 + rng.uniform(-0.03, 0.03)); x = rs(C["sfx_pop"], r)
        if near < 1: x = lowpass(x, 900 + 6000 * near ** 2)
        S.put(f, x, -10 - 13 * (1 - near) + rng.uniform(-3, 3), on["sfx_pop"] / r)
    for off, r, g in [(0.0, 0.78, 0.0), (0.021, 1.0, -3.0), (0.052, 1.3, -5.0)]: S.put(Eb["GOLD"], rs(C["sfx_pop"], r), -4.0 + g, on["sfx_pop"] / r, off)
    out["stem_bulbs_e"] = S.save(d, "stem_bulbs_e")

    # E: the pack runs up the street: one man's run, four times, at four speeds; dull and far, then near
    f0, f1 = Eb["TURNBACK"] - 14, Eb["HERE"] + 6; n = int((f1 - f0) / FPS * SR); y = np.zeros(n, np.float32)
    for k, (r, off) in enumerate([(0.92, 0.0), (1.0, 0.11), (1.08, 0.23), (1.17, 0.07)]):
        x = rs(X["sfx_run"], r); x = np.tile(x, 2 + n // len(x)); i = int(off * SR); m = min(len(x), n - i); y[i:i + m] += x[:m] * 10 ** (-1.5 * k / 20)
    t = np.arange(n) / n; y = (lowpass(y, 1200) * (1 - t) + y * t) * 10 ** (-24 * (1 - t) / 20)
    k = int(0.2 * SR); y[-k:] *= np.linspace(1, 0, k)
    S = Stem(f0, f1, tail=0.0); S.y[:len(y)] = y[:len(S.y)]
    out["stem_run"] = S.save(d, "stem_run")

    # E: the closing card: her four notes, one as each line comes on, and under the pencil the note they were waiting for
    c0 = Eb["CARD"][0]; SL = Eb["SLIP"]; home = c0 + Eb["PENCIL"]
    NOTE = [(c0 + SL[0], 196.0, -3.0), (c0 + SL[1], 261.63, -2.0), (c0 + SL[2], 329.63, 0.0), (c0 + SL[3], 293.66, -2.0),
            (home, 261.63, 0.0), (home, 130.81, -5.0), (home + 1, 196.0, -8.0)]
    S = Stem(NOTE[0][0] - 2, Eb["OFF"] - 1, tail=0.0)
    for f, hz, db in NOTE:
        r = hz / 258.7; S.put(f, rs(C["sfx_note"], r), db, on["sfx_note"] / r)
    k = int(0.8 * SR); S.y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2      # it rings until just before the camera is switched off
    out["stem_motif_e"] = S.save(d, "stem_motif_e"); out["stem_motif_e"]["notes"] = [n[0] for n in NOTE]
    json.dump(out, open(os.path.join(d, "stems.json"), "w"), indent=1)
    print("make_stems:", json.dumps(out))
