#!/usr/bin/env python3
"""frame_scan.py <frames dir> <from> <to> [procs=4] [first=<from>]

Looks at EVERY frame of a rendered sequence (<frames dir>/<frame, 5 digits>.jpg) for faults a look at one frame a
second cannot find:

1. one-frame faults: a frame that differs from both of its neighbours while the neighbours agree with each other.
   A flashbulb is one too (the list names every such frame: the ones the film means are known from its beats);
2. a render process gone wrong: cloud_render.sh renders with N interleaved processes (process k makes frames
   first + k, first + k + N, ...). For every stretch of 240 frames, how far each process's frames are from the mean of
   their two neighbours: when one process is well off the others, its frames are flagged.

Why: on 6 Dec 2026 one of four processes lost its lights 22 seconds before the end of the film (eight white frames,
then every lit surface black: hair, coat, street), so every fourth frame of the ending was wrong. One still a second
showed nothing; a chance comparison of two renders of the same frame did. Run this after every cloud render, before
the frames are put together. Exit code 1 when a process is flagged.
"""
import os
import sys

import numpy as np
from PIL import Image

d, a, b = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
n = int(sys.argv[4]) if len(sys.argv) > 4 else 4
first = int(sys.argv[5]) if len(sys.argv) > 5 else a


def load(f):
    p = os.path.join(d, "%05d.jpg" % f)
    if not os.path.exists(p):
        return None
    return np.asarray(Image.open(p).convert("RGB").resize((135, 240), Image.BILINEAR)).astype(np.float32)


missing = [f for f in range(a, b + 1) if not os.path.exists(os.path.join(d, "%05d.jpg" % f))]
if missing:
    print("frame_scan: %d frames are missing (first %s)" % (len(missing), missing[:5]))
    sys.exit(2)

one, err = [], {}
prev2, prev = load(a), load(a + 1)
for f in range(a + 2, b + 1):
    cur = load(f)
    d01, d12, d02 = np.abs(prev - prev2).mean(), np.abs(cur - prev).mean(), np.abs(cur - prev2).mean()
    if d01 > 6 and d12 > 6 and d02 < 0.5 * min(d01, d12):
        one.append((f - 1, float(d01), float(d12), float(d02)))
    err[f - 1] = float(np.abs(prev - (prev2 + cur) / 2).mean())
    prev2, prev = prev, cur

print("frame_scan %d..%d: %d one-frame faults (a flashbulb is one: check each against the film's beats)" % (a, b, len(one)))
for f, x, y, z in one:
    print("  frame %d (process %d): %.1f and %.1f from its neighbours, which are %.1f apart" % (f, (f - first) % n, x, y, z))

W, bad = 240, []
for s in range(a + 1, b, W):
    med = []
    for k in range(n):
        v = [err[f] for f in range(s, min(s + W, b)) if f in err and (f - first) % n == k]
        med.append(float(np.median(v)) if v else 0.0)
    lo, hi = min(med), max(med)
    if hi > 0.25 and hi > 1.6 * max(lo, 1e-6):
        # the process that is off is the one whose NEIGHBOURS are fine: its own error is the largest
        bad.append((s, min(s + W, b) - 1, int(np.argmax(med)), med))
if bad:
    print("frame_scan: A RENDER PROCESS IS OFF in %d stretch(es):" % len(bad))
    for s, e, k, med in bad:
        print("  frames %d-%d: process %d (median error by process: %s)" % (s, e, k, " ".join("%.2f" % m for m in med)))
    print("render that process's frames of those stretches again with a fresh process (cloud_render.sh patch), then scan again")
    sys.exit(1)
print("frame_scan: the %d processes agree over the whole range" % n)
