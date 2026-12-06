#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the voice that calls her real name comes from upstairs, through the door it has just opened
(round 1 note 14: "someone calling from background her actual name"): line C07b is band-limited like a voice in another
room and given the stairwell's echo; every other line is left as it is.
  upstairs.py <voice_48k.wav> <voice_timing.json> <out voice_48k_up.wav>
Only ffmpeg and numpy (the cloud and the Mac alike)."""
import json, subprocess, sys
import numpy as np
SR = 48000
src, timing, out = sys.argv[1:4]
y = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", src, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).astype(np.float32).copy()
T = {l["id"]: l for l in json.load(open(timing))["lines"]}
nxt = sorted(l["start"] for l in T.values() if l["start"] > T["C07b"]["end"])[0]
t0, t1 = T["C07b"]["start"] - 0.03, min(T["C07b"]["end"] + 0.9, nxt - 0.05)
i0, i1 = int(t0 * SR), int(t1 * SR)
seg = y[i0:i1].copy()
p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-af", "highpass=f=300:poles=2,lowpass=f=3000:poles=2,aecho=0.9:0.6:65|150:0.34|0.2,volume=-2dB",
                    "-f", "f32le", "-ar", str(SR), "-ac", "1", "-"], input=seg.tobytes(), capture_output=True, check=True)
wet = np.frombuffer(p.stdout, np.float32)[: len(seg)]
wet = np.pad(wet, (0, len(seg) - len(wet)))
f = int(0.01 * SR); ramp = np.linspace(0, 1, f, dtype=np.float32)
wet[:f] = seg[:f] * (1 - ramp) + wet[:f] * ramp; wet[-f:] = wet[-f:] * (1 - ramp)
y[i0:i1] = wet
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", out], input=y.tobytes(), check=True)
print("upstairs: C07b %.2f-%.2f s as heard from upstairs -> %s" % (t0, t1, out))
