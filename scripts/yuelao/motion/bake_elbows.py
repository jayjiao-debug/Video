#!/usr/bin/env python3
"""采访月老的一天, THE ELBOW BAKE: reads a motion probe made WITH the hand fix and WITHOUT the elbow fix
    bash scripts/yuelao/motion/probe.sh --fix --out /tmp/m_fix.jsonl
    python3 scripts/yuelao/motion/bake_elbows.py /tmp/m_fix.jsonl [src/videos/yuelao/shots/elbowfix.ts]
and writes shots/elbowfix.ts: for the frames round each ELBOW FLIP, a point the elbow should bend toward, in the
figure's own frame (x = its left, y = up, z = forward) and in the rig's own solving space (a scaled figure solves
unscaled about its feet); act() puts the elbow on the arm's own circle nearest that point.

An elbow flip: the elbow jerks (its acceleration in the figure's frame is over JERK cm/frame^2 and well over the hand's). It happens when a hand passes close in front of the shoulder (the arm folds and the bend direction is decided
by a few millimetres) or when the arm grazes the body and the rig's swivel jumps to the other side. On screen the
elbow pops up over the hand, or down under it, in a frame: the "jittering around his arms" of the owner's v8 note.
The bake swings the bend round smoothly instead, over a window that grows with the size of the jerk: the bend before
the flip is carried along as the arm turns (each frame the least turn that keeps it square to the arm, so it never
jumps however fast the arm swings past the shoulder), and twisted round the arm a little more each frame until it
arrives at the bend after. Never across a
cut. Run it after bake_hands.py, and again after any change to a scene."""
import json, sys, math
import numpy as np

CUTS = [0, 637, 1523, 2654, 3182, 3935, 4496, 4955, 5598, 6507, 6864]
MERGE = 4            # flips this close are one event
PAD_MIN, PAD_MAX = 4, 10

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "src/videos/yuelao/shots/elbowfix.ts"
rows = [json.loads(l) for l in open(src)]
F = [r["f"] for r in rows]
idx = {f: i for i, f in enumerate(F)}
seg_of = lambda f: max(i for i, c in enumerate(CUTS) if f >= c)
figs = sorted({k for r in rows for k in r["figs"]})


def body(g, p, point=True):
    a, fy = g["at"], g["fy"]
    c, s = math.cos(-fy), math.sin(-fy)
    dx, dy, dz = (p[0] - a[0], p[1] - a[1], p[2] - a[2]) if point else (p[0], p[1], p[2])
    return np.array([dx * c + dz * s, dy, -dx * s + dz * c])


def unit(v):
    n = np.linalg.norm(v)
    return v / n if n > 1e-9 else None


def ang(a, b):
    return math.degrees(math.acos(max(-1.0, min(1.0, float(np.dot(a, b))))))


def slerp(a, b, t):
    d = max(-1.0, min(1.0, float(np.dot(a, b))))
    th = math.acos(d)
    if th < 1e-4:
        return a.copy()
    return (math.sin((1 - t) * th) * a + math.sin(t * th) * b) / math.sin(th)


def smooth(x):
    x = min(1.0, max(0.0, x))
    return x * x * (3 - 2 * x)


JERK = 4.5           # cm/frame^2
OUT_Y, OUT_Z = -0.25, -0.25   # the outside of the arm (with x = its own side): where the bend goes when nothing else says


def perp(v, ax):
    return v - np.dot(v, ax) * ax


fix = {}
report = []
for fig in figs:
    for arm in (0, 1):
        side = -1.0 if arm == 0 else 1.0           # arm 0 is the right (on the figure's -x side in its own frame)
        P = {}
        scs = [r["figs"][fig].get("sc", 1.0) for r in rows if fig in r["figs"] and r["figs"][fig]["vis"]]
        sc0 = float(np.median(scs)) if scs else 1.0
        for f in F:
            g = rows[idx[f]]["figs"].get(fig)
            if not g or not g.get("vis") or not g.get("at") or not g.get("sh") or not g.get("jl") or len(g["hl"]) <= arm:
                continue
            if abs(g.get("sc", 1.0) - sc0) > 0.02 * sc0:
                continue
            # all in the rig's own solving space (sh, jl, hl): the space the elbow is put in
            P[f] = (body(g, g["sh"][arm]), body(g, g["jl"][arm]), body(g, g["hl"][arm]), g)
        bad = []
        for f in sorted(P):
            if f - 1 not in P or f + 1 not in P or not (seg_of(f - 1) == seg_of(f) == seg_of(f + 1)):
                continue
            if math.dist(P[f - 1][3]["at"], P[f + 1][3]["at"]) > 0.3:
                continue
            aj = np.linalg.norm(P[f + 1][1] - 2 * P[f][1] + P[f - 1][1]) * 100
            ah = np.linalg.norm(P[f + 1][2] - 2 * P[f][2] + P[f - 1][2]) * 100
            if aj > JERK and aj > 2 * ah + 0.5:
                bad.append((f, aj))
        ev = []
        for f, a in bad:
            if ev and f - ev[-1][1] <= MERGE:
                ev[-1][1] = f
                ev[-1][2] = max(ev[-1][2], a)
            else:
                ev.append([f, f, a])
        # each event's window; windows that overlap (or touch) become one, so no frame is eased twice
        wins = []
        for f0, f1, top in ev:
            pad = int(min(PAD_MAX, max(PAD_MIN, round(top / 3.0))))
            s_lo, s_hi = CUTS[seg_of(f0)], CUTS[seg_of(f0) + 1] - 1
            ws, we = max(s_lo, f0 - 1 - pad), min(s_hi, f1 + 1 + pad)
            if wins and ws <= wins[-1][4] + 1 and seg_of(ws) == seg_of(wins[-1][3]):
                w0 = wins[-1]
                wins[-1] = [w0[0], f1, max(w0[2], top), w0[3], max(w0[4], we)]
            else:
                wins.append([f0, f1, top, ws, we])
        for f0, f1, top, ws, we in wins:
            while ws not in P and ws < f0 - 1:
                ws += 1
            while we not in P and we > f1 + 1:
                we -= 1
            if ws not in P or we not in P or we - ws < 3:
                continue

            def bend(f):
                S, J, E = P[f][0], P[f][1], P[f][2]
                ax = unit(E - S)
                return unit(perp(J - S, ax)) if ax is not None else None
            ba, bb = bend(ws), bend(we)
            if ba is None or bb is None:
                continue
            # carry the bend along as the arm turns (parallel transport: each frame the least turn that keeps it square to
            # the arm), from the bend before the flip, and twist it round the arm, a little more each frame, so that it
            # arrives at the bend after
            o_mid = unit(np.array([side, OUT_Y, OUT_Z]))
            fr = [f for f in range(ws, we + 1) if f in P]
            fwd, axs = {}, {}
            prev = ba
            for f in fr:
                S, J, E = P[f][0], P[f][1], P[f][2]
                ax = unit(E - S)
                if ax is None:
                    ax = axs[fr[fr.index(f) - 1]] if fr.index(f) else np.array([0.0, -1.0, 0.0])
                axs[f] = ax
                b = unit(perp(prev, ax))
                if b is None:
                    b = unit(perp(o_mid, ax))
                fwd[f] = prev = b
            axe = axs[we]
            th = math.atan2(float(np.dot(np.cross(fwd[we], bb), axe)), float(np.dot(fwd[we], bb)))
            for f in fr[1:-1]:
                S, J, E = P[f][0], P[f][1], P[f][2]
                ax, b = axs[f], fwd[f]
                k = smooth((f - ws) / (we - ws))
                t = k * th
                bdir = b * math.cos(t) + np.cross(ax, b) * math.sin(t) + ax * np.dot(ax, b) * (1 - math.cos(t))
                mid = S + ax * (np.dot(J - S, ax))
                want = mid + bdir * 0.3
                slot = fix.setdefault(fig, {}).setdefault(f, [None, None])
                slot[arm] = [round(float(x), 4) for x in want]
            report.append((fig, arm, f0, f1, round(top, 1), ws, we))

for r in report:
    print(f"{r[0]:>16} arm {'RL'[r[1]]}  jerk {r[2]}-{r[3]}  up to {r[4]} cm/f2  eased over {r[5]}-{r[6]}")
n = sum(len(v) for v in fix.values())
with open(out, "w") as fo:
    fo.write("// GENERATED by scripts/yuelao/motion/bake_elbows.py: do not edit by hand. Re-bake after any change to a scene.\n")
    fo.write("// For the frames round each elbow flip: a point the elbow bends toward, in the figure's own frame (solving space), [right arm, left arm].\n")
    fo.write("export const ELBOWFIX: Record<string, Record<number, [number[] | null, number[] | null]>> = ")
    fo.write(json.dumps({k: {str(f): v for f, v in sorted(d.items())} for k, d in fix.items()}, separators=(",", ":")))
    fo.write(";\n")
print(f"{len(report)} elbow jerks eased, {n} frames -> {out}")
