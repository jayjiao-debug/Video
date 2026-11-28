#!/usr/bin/env python3
"""采访月老的一天, THE HAND CONTINUITY BAKE (the owner on v8: "There are a lot of rapid jittering around his two arms as
he is trying to move them? Its odd as the speed is too fast and off putting, and motion isnt smooth. There are a lot of
instances"). Reads the motion probe (probe.sh WITHOUT --fix: the hands as the scenes pose them) and writes
src/videos/yuelao/shots/handfix.ts, the corrected hand of each figure on each frame where it differs, in the figure's
own frame (x to its left side as the probe measures, y up, z forward; metres from where it stands). act.ts reads it.
  1. a SNAP (a hand that jumps more than 3 cm in one frame between two slow ones: a pose switch, a hand taken or given
     to the IK, a target that starts somewhere else) is eased out: the hand stays where it was and the offset dies over
     6 to 14 frames (inertialisation: no hand moves faster than the pose around it).
  2. what is still FAST (over 3.5 cm a frame, not walking) or SHAKES (the velocity turns round 3 times in 12 frames)
     is smoothed (a gaussian of 2.5 frames, faded in and out over 6 frames around the run).
  3. on a walk, a hand pinned to the world (a target that does not move with him) is carried with the shoulder's bob
     and sway (its quick part: the shoulder's path less its 5-frame gaussian), faded in and out over 4 frames, so the
     arm swings with the body instead of stretching and folding at every step.
  4. on a walk (and 6 frames round it), a hand put where the arm can only just reach, or past it (the arm straight) is
     drawn in to a soft limit (from 86 to at most 96 percent of the arm's length): at full stretch the elbow pops in and
     out of line at every bob of the body (a straight arm's bend is decided by millimetres). Standing still, a hand at
     full stretch is left where the scene put it (it holds a book, a thread).
  5. a TURN in one frame (the facing jumps more than 0.25 rad between two frames, as when a walk starts or stops and
     the figure takes the path's direction at once) is eased out the same way as a snap (inertialisation over 5 to 14
     frames), written to facefix.ts; act.ts turns the whole figure, its hands with it, by that much. Not where another
     figure stands within 0.9 m (a slower turn would swing a hand through them).
Never across a scene's first frame (a cut) or a frame the figure is hidden. --veto file.json ({figure: [frames]}: where
the clipping checker found a fixed hand deeper in the body, the head or a prop than the scene's own) fades the corrections
out on those frames (and back in over 4 frames each side). Rerun after any change to a scene:
  bash scripts/yuelao/motion/probe.sh --out /tmp/m.jsonl && python3 scripts/yuelao/motion/bake_hands.py /tmp/m.jsonl"""
import json, math, os, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "../../../src/videos/yuelao/shots/handfix.ts")
OUT_FACE = os.path.join(HERE, "../../../src/videos/yuelao/shots/facefix.ts")
TURN_M = 0.25
wrapA = lambda a: (a + math.pi) % (2 * math.pi) - math.pi
CUTS = {0, 637, 1523, 2654, 3182, 3935, 4496, 4955, 5598, 6507}
SNAP_M, SNAP_K, FAST_M, SIG, PAD, RAMP, KEEP = 0.03, 2.5, 0.035, 2.5, 8, 6, 0.003
REACH_A, REACH_B = 0.86, 0.96
WALK = {"walk", "run"}
smooth = lambda x: 0.0 if x <= 0 else 1.0 if x >= 1 else x * x * (3 - 2 * x)

VETO = {}
def main():
    global VETO
    if "--veto" in sys.argv: VETO = json.load(open(sys.argv[sys.argv.index("--veto") + 1]))
    rows = [json.loads(l) for l in open(sys.argv[1])]
    N = rows[-1]["f"] + 1
    figs = sorted({k for r in rows for k in r["figs"]})
    out, report, faces = {}, [], {}
    rows_by_f = {r["f"]: r for r in rows}
    for fig in figs:
        P = np.full((2, N, 3), np.nan); pose = [None] * N; ok = np.zeros(N, bool); FY = np.full(N, np.nan)
        SH = np.full((2, N, 3), np.nan); LR = np.full((2, N), np.nan); TGT = np.zeros((2, N), bool)
        scs = [r["figs"][fig].get("sc", 1.0) for r in rows if fig in r["figs"] and r["figs"][fig]["vis"]]
        sc0 = float(np.median(scs)) if scs else 1.0
        for r in rows:
            g = r["figs"].get(fig); f = r["f"]
            if not g or not g["vis"] or not g.get("at") or len(g["h"]) < 2: continue
            if abs(g.get("sc", 1.0) - sc0) > 0.02 * sc0: continue   # a figure being shrunk or grown away (a vanish): left alone
            c, s = math.cos(-g["fy"]), math.sin(-g["fy"])
            for i in (0, 1):
                h = g["h"][i]
                if not h[6]: continue
                dx, dy, dz = h[0] - g["at"][0], h[1] - g["at"][1], h[2] - g["at"][2]
                P[i, f] = (dx * c + dz * s, dy, -dx * s + dz * c)
                # the shoulder (the rig solves a scaled figure unscaled about its feet: world = at + sc * (local - at))
                if g.get("sh") and g.get("jl") and g.get("hl"):
                    sc = g.get("sc", 1.0); sl, jl, hl = (np.array(g[k][i]) for k in ("sh", "jl", "hl"))
                    sw = np.array(g["at"]) + sc * (sl - np.array(g["at"]))
                    ex, ey, ez = sw[0] - g["at"][0], sw[1] - g["at"][1], sw[2] - g["at"][2]
                    SH[i, f] = (ex * c + ez * s, ey, -ex * s + ez * c)
                    LR[i, f] = sc * (np.linalg.norm(jl - sl) + np.linalg.norm(hl - jl))
                    TGT[i, f] = bool(g.get("hands") and g["hands"][i])
            ok[f] = not np.isnan(P[:, f]).any()
            pose[f] = g.get("pose"); FY[f] = g["fy"]
        # runs: contiguous visible frames inside one scene
        seg_id = np.cumsum([1 if (f in CUTS or not ok[f] or (f > 0 and not ok[f - 1])) else 0 for f in range(N)])
        C = P.copy(); n_snap = n_fast = 0
        for i in (0, 1):
            # 1. snaps
            for f in range(2, N - 1):
                if not (ok[f] and ok[f - 1]) or seg_id[f] != seg_id[f - 1]: continue
                j = np.linalg.norm(P[i, f] - P[i, f - 1])
                vp = np.linalg.norm(P[i, f - 1] - P[i, f - 2]) if ok[f - 2] and seg_id[f - 2] == seg_id[f] else 0
                vn = np.linalg.norm(P[i, f + 1] - P[i, f]) if ok[f + 1] and seg_id[f + 1] == seg_id[f] else 0
                if j > SNAP_M and j > SNAP_K * max(vp, vn):
                    n = int(min(14, max(6, round(j * 100 / 2.2)))); off = P[i, f - 1] - P[i, f]; n_snap += 1
                    for k in range(n):
                        t = f + k
                        if t >= N or not ok[t] or seg_id[t] != seg_id[f]: break
                        C[i, t] += off * (1 - smooth((k + 1) / n))
            # 2. fast and shaking runs, after the snaps are eased
            v = np.zeros(N); vel = np.zeros((N, 3))
            for f in range(1, N):
                if ok[f] and ok[f - 1] and seg_id[f] == seg_id[f - 1]: vel[f] = C[i, f] - C[i, f - 1]; v[f] = np.linalg.norm(vel[f])
            mask = np.zeros(N)
            for f in range(1, N):
                walking = pose[f] in WALK or pose[f - 1] in WALK
                if v[f] > FAST_M and not walking: mask[f] = 1
            flips = [f for f in range(2, N) if v[f] > 0.006 and v[f - 1] > 0.006 and np.dot(vel[f], vel[f - 1]) < -0.5 * v[f] * v[f - 1]]
            for a in range(len(flips)):
                b = a
                while b + 1 < len(flips) and flips[b + 1] - flips[a] <= 12: b += 1
                if b - a >= 2: mask[flips[a]:flips[b] + 1] = 1
            if mask.any():
                # dilate by PAD, ramp RAMP, never across a run boundary
                w = np.zeros(N); idx = np.where(mask > 0)[0]
                for f in idx:
                    for t in range(max(0, f - PAD - RAMP), min(N, f + PAD + RAMP + 1)):
                        if seg_id[t] != seg_id[f] or not ok[t]: continue
                        d = max(0, abs(t - f) - PAD)
                        w[t] = max(w[t], 1 - smooth(d / RAMP))
                # gaussian of each run
                G = C[i].copy(); rad = int(3 * SIG); ker = np.exp(-0.5 * (np.arange(-rad, rad + 1) / SIG) ** 2)
                for sid in np.unique(seg_id[w > 0]):
                    fr = np.where((seg_id == sid) & ok)[0]
                    if len(fr) < 3: continue
                    X = C[i, fr]; Xp = np.concatenate([np.repeat(X[:1], rad, 0), X, np.repeat(X[-1:], rad, 0)])
                    for ax in range(3): G[fr, ax] = np.convolve(Xp[:, ax], ker / ker.sum(), mode="valid")
                n_fast += int((np.diff(np.r_[0, mask]) > 0).sum())
                C[i] = C[i] + (G - C[i]) * w[:, None]
        # 3. carried with the shoulder's bob on a walk
        n_bob = 0
        for i in (0, 1):
            wk = np.array([1.0 if (ok[f] and pose[f] in WALK and not np.isnan(SH[i, f]).any() and (TGT[i, f] or np.linalg.norm(C[i, f] - P[i, f]) > KEEP)) else 0.0 for f in range(N)])
            if not wk.any(): continue
            # the fade: 0 at a walk's first and last frames, 1 four frames in
            fade = np.zeros(N)
            for f in range(N):
                if not wk[f]: continue
                a = f
                while a > 0 and wk[a - 1] and seg_id[a - 1] == seg_id[f]: a -= 1
                b = f
                while b < N - 1 and wk[b + 1] and seg_id[b + 1] == seg_id[f]: b += 1
                fade[f] = smooth(min(f - a, b - f) / 4)
            rad = 10; ker = np.exp(-0.5 * (np.arange(-rad, rad + 1) / 5.0) ** 2); ker /= ker.sum()
            for sid in np.unique(seg_id[wk > 0]):
                fr = np.where((seg_id == sid) & ok & ~np.isnan(SH[i]).any(axis=1))[0]
                if len(fr) < 5: continue
                X = SH[i, fr]; Xp = np.concatenate([np.repeat(X[:1], rad, 0), X, np.repeat(X[-1:], rad, 0)])
                Xs = np.stack([np.convolve(Xp[:, ax], ker, mode="valid") for ax in range(3)], 1)
                for k, f in enumerate(fr):
                    if wk[f] and fade[f] > 0:
                        C[i, f] += (X[k] - Xs[k]) * fade[f]; n_bob += 1
        near_walk = np.zeros(N, bool)
        for f in range(N):
            if pose[f] in WALK: near_walk[max(0, f - 6):min(N, f + 7)] = True
        # 4. the soft reach limit, on hands that are world targets (or have become corrections)
        n_reach = 0
        for i in (0, 1):
            for f in range(N):
                if not ok[f] or np.isnan(LR[i, f]) or np.isnan(SH[i, f]).any(): continue
                if not TGT[i, f] and np.linalg.norm(C[i, f] - P[i, f]) <= KEEP: continue
                if not near_walk[f]: continue           # only where the body bobs (a walk and 6 frames round it): a held book stays put
                v = C[i, f] - SH[i, f]; D = np.linalg.norm(v); a, b = REACH_A * LR[i, f], REACH_B * LR[i, f]
                if D <= a or D < 1e-6: continue
                D2 = a + (b - a) * math.tanh((D - a) / (b - a))
                C[i, f] = SH[i, f] + v * (D2 / D); n_reach += 1
        # 5. turns in one frame
        dlt = np.zeros(N); n_turn = 0
        for f in range(2, N - 1):
            if not (ok[f] and ok[f - 1]) or seg_id[f] != seg_id[f - 1] or np.isnan(FY[f]) or np.isnan(FY[f - 1]): continue
            j = wrapA(FY[f] - FY[f - 1])
            jp = abs(wrapA(FY[f - 1] - FY[f - 2])) if ok[f - 2] and seg_id[f - 2] == seg_id[f] and not np.isnan(FY[f - 2]) else 0
            jn = abs(wrapA(FY[f + 1] - FY[f])) if ok[f + 1] and seg_id[f + 1] == seg_id[f] and not np.isnan(FY[f + 1]) else 0
            close = any(o != fig and rows_by_f.get(f) and rows_by_f[f]["figs"].get(o) and rows_by_f[f]["figs"][o]["vis"] and rows_by_f[f]["figs"][o].get("at")
                        and math.dist(rows_by_f[f]["figs"][o]["at"], rows_by_f[f]["figs"][fig]["at"]) < 0.9 for o in figs)
            if close: continue                         # turning slowly beside someone would swing a hand through them
            if abs(j) > TURN_M and abs(j) > 2.0 * max(jp, jn):
                n = int(min(14, max(5, round(abs(j) / 0.11)))); n_turn += 1
                for k in range(n):
                    t = f + k
                    if t >= N or not ok[t] or seg_id[t] != seg_id[f]: break
                    dlt[t] += -j * (1 - smooth((k + 1) / n))
        fz = {f: round(float(dlt[f]), 4) for f in range(N) if abs(dlt[f]) > 0.005}
        if fz: faces[fig] = fz
        # the veto: back to the scene's own hands on frames where the correction made something clip
        vf = VETO.get(fig, [])
        if vf:
            vw = np.zeros(N)
            for f0 in vf:
                for t in range(max(0, f0 - 6), min(N, f0 + 7)):
                    vw[t] = max(vw[t], 1 - smooth(max(0, abs(t - f0) - 2) / 4))
            C = C + (P - C) * vw[None, :, None]
        # write the frames where a hand moved by more than KEEP
        d = np.linalg.norm(C - P, axis=2)
        fx = {}
        for f in range(N):
            if not ok[f]: continue
            hs = [None, None]
            for i in (0, 1):
                if d[i, f] > KEEP: hs[i] = [round(float(x), 4) for x in C[i, f]]
            if hs[0] or hs[1]: fx[f] = hs
        if fx: out[fig] = fx
        report.append(f"{fig}: {n_snap} snaps eased, {n_fast} fast or shaking runs smoothed, {n_bob} walking hand-frames carried with the shoulder, {n_reach} hand-frames drawn in from full stretch, {n_turn} one-frame turns eased, {len(fx)} frames corrected (largest {np.nanmax(d) * 100 if fx else 0:.1f} cm)")
    lines = ["// GENERATED by scripts/yuelao/motion/bake_hands.py from the motion probe: do not edit by hand. Rerun it after any change",
             "// to a scene (probe.sh WITHOUT --fix, then the bake). THE HAND CONTINUITY of 采访月老的一天 (v9; the owner on v8: \"a lot of",
             "// rapid jittering around his two arms ... the speed is too fast\"): per figure, per frame, the corrected hands in the figure's",
             "// own frame (metres; x = the probe's body x, y up, z forward), null = the scene's own. act.ts applies it.",
             "export const HANDFIX: Record<string, Record<number, [number[] | null, number[] | null]>> = {"]
    for fig, fx in out.items():
        lines.append(f"  {json.dumps(fig)}: {{")
        items = [f"{f}: {json.dumps(h, separators=(',', ':'))}" for f, h in fx.items()]
        for k in range(0, len(items), 6): lines.append("    " + ", ".join(items[k:k + 6]) + ",")
        lines.append("  },")
    lines.append("};")
    open(OUT, "w").write("\n".join(lines) + "\n")
    fl = ["// GENERATED by scripts/yuelao/motion/bake_hands.py from the motion probe: do not edit by hand. Rerun it after any change",
          "// to a scene. THE TURN CONTINUITY (v9): per figure, per frame, how much to add to the scene's facing (radians) where the",
          "// facing jumped in one frame (a walk starting or stopping): the turn is eased over a few frames. act.ts turns the figure",
          "// and its hands together by it.",
          "export const FACEFIX: Record<string, Record<number, number>> = " + json.dumps({k: {str(f): v for f, v in d.items()} for k, d in faces.items()}, separators=(",", ":")) + ";"]
    open(OUT_FACE, "w").write("\n".join(fl) + "\n")
    print("\n".join(report)); print("wrote", os.path.normpath(OUT), os.path.getsize(OUT), "bytes and", os.path.normpath(OUT_FACE))

main()
