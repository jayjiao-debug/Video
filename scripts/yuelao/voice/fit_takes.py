#!/usr/bin/env python3
"""采访月老的一天: fit re-recorded takes to the picture, so that NO LINE'S START MOVES (the scenes keep their lengths, so
the music, the effects and every shot stay where they are).

  fit_takes.py <old lines dir> <lines.json> <new prep dir> <out lines dir> <out cuts.json> <out after.json> ID [ID ...]

old lines dir = the lines the picture is cut to (<id>.wav, takes.py render); new prep dir = prep_lines.py's output for
the new takes (lines/<id>.wav, line_cuts.json). Per line:
  * a SHORTER take is padded with silence at its end (its slot keeps its length);
  * a LONGER take first grows into the pause the script holds after the line (the lines file's "after"), which keeps at
    least AFTER_MIN s: the line gets longer, its pause shorter by the same amount, the next line starts where it did
    (v8: 月老's own voice is unhurried, and speeding it up to an older voice's lengths would take that away). A line
    with a fact card keeps the pause its card needs;
  * what is still over loses pause time inside the line (each pause at a comma or full stop keeps at least MINP s);
  * the rest is tempo-fitted (ffmpeg atempo); over WARN_T it prints a WARNING (retake the line instead).
Writes the fitted lines into <out lines dir> (the other lines are copied from the old dir), the character times of the
fitted lines into <out cuts.json>, <new prep dir>/fit.json (what takes.py records per line) and <out after.json>:
{id: the new "after"} for the lines whose pause changed (apply_after.py writes them into the lines file).
The base pause is the lines file's "after_v7" when it has one (the pause before this fit), so a second run starts
from the same place."""
import json, os, re, subprocess, sys, shutil
import numpy as np
SR = 48000; MINP = 0.22; WARN_T = 1.06; XF = 0.01; AFTER_MIN = 0.35; STEP = 0.01; CARD_PAD = 0.05


def load(f):
    return np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).copy()


def save(y, f):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "pcm_s16le", f], input=y.astype(np.float32).tobytes(), check=True)


def main():
    old_dir, lines_json, prep, out_dir, out_cuts, out_after, *ids = sys.argv[1:]
    LF = json.load(open(lines_json)); spec = {l["id"]: l for l in LF["lines"]}
    nxt = {a["id"]: b for a, b in zip(LF["lines"], LF["lines"][1:])}; gap = float(LF.get("gap", 0.18))
    nc = {c["id"]: c for c in json.load(open(os.path.join(prep, "line_cuts.json")))}
    os.makedirs(out_dir, exist_ok=True)
    for f in os.listdir(old_dir):
        if f.endswith(".wav"): shutil.copy(os.path.join(old_dir, f), os.path.join(out_dir, f))
    res = []; FIT = {}; AFTER = {}
    for lid in ids:
        x = load(os.path.join(prep, "lines", lid + ".wav")); c = nc[lid]
        T0 = round(len(load(os.path.join(old_dir, lid + ".wav"))) / SR, 4)
        after0 = float(spec[lid].get("after_v7", spec[lid].get("after", 0)))
        room0 = after0 - AFTER_MIN
        if spec[lid].get("card"):
            # a fact card is shown from the line's end for its card_hold seconds and must be gone before the next line
            # starts (gen_timing.py warns otherwise): the pause is the card's, the line may take only what is spare
            room0 = min(room0, after0 + gap + float(nxt.get(lid, {}).get("pre", 0)) - float(spec[lid].get("card_hold") or after0) - float(spec[lid].get("card_delay", 0)) - CARD_PAD)
        room0 = max(room0, 0.0)
        grow = min(max(len(x) / SR - T0, 0.0), room0)
        grow = np.ceil(grow / STEP - 1e-6) * STEP if grow > 0 else 0.0       # whole hundredths, so the starts after it land where they did
        grow = min(grow, np.floor(room0 / STEP + 1e-6) * STEP)
        T = round(T0 + grow, 4); N = int(round(T * SR))
        if grow > 0: AFTER[lid] = round(after0 - grow, 2)
        v0 = c["kept"][0]
        chars = [[ch, a - v0, b - v0] for ch, a, b in c["chars"]]
        note = ["grows +%.2f s into its pause (%.2f -> %.2f)" % (grow, after0, after0 - grow)] if grow > 0 else []
        fit = {"cuts": [], "tempo": None, "samples": N, "q16": True}
        over = len(x) / SR - T
        if over > 0:
            last = max(i for i, ch in enumerate(chars) if re.match(r"[一-鿿]", ch[0]))
            pauses = [(i, a, b) for i, (ch, a, b) in enumerate(chars) if i < last and ch in "，。？！、,.?!…" and b - a > MINP]
            room = sum(b - a - MINP for _, a, b in pauses)
            take = min(over, room)
            cuts = []
            for i, a, b in pauses:
                r = take * (b - a - MINP) / room if room > 0 else 0
                if r > 0.005:
                    m = (a + b) / 2; cuts.append((m - r / 2, m + r / 2))
            if cuts:
                parts = []; t = 0.0; f = int(XF * SR)
                for a, b in cuts:
                    p = x[int(t * SR): int(a * SR)].copy()
                    if len(p) > 2 * f: p[-f:] *= np.linspace(1, 0, f)
                    if parts and len(p) > 2 * f: p[:f] *= np.linspace(0, 1, f)
                    parts.append(p); t = b
                p = x[int(t * SR):].copy()
                if len(p) > 2 * f: p[:f] *= np.linspace(0, 1, f)
                parts.append(p); x = np.concatenate(parts); fit["cuts"] = [[a, b] for a, b in cuts]

                def sh(tm):
                    s = 0.0
                    for a, b in cuts:
                        if tm >= b: s += b - a
                        elif tm > a: s += tm - a
                    return tm - s
                chars = [[ch, sh(a), sh(b)] for ch, a, b in chars]
                note.append("pauses -%.2f s" % sum(b - a for a, b in cuts))
            k = len(x) / SR / T
            if k > 1.0005:
                if k > WARN_T: note.append("WARNING tempo %.3f over %.2f" % (k, WARN_T))
                tmp = "/tmp/fit_%s.wav" % lid; save(x, tmp)
                x = np.frombuffer(subprocess.check_output(["ffmpeg", "-v", "error", "-i", tmp, "-af", "atempo=%.5f" % k, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]), np.float32).copy()
                chars = [[ch, a / k, b / k] for ch, a, b in chars]; fit["tempo"] = round(k, 5)
                note.append("tempo x%.3f" % k)
        if len(x) < N:
            if len(x) / SR < T - 0.002: note.append("padded +%.2f s" % (T - len(x) / SR))
            x = np.concatenate([x, np.zeros(N - len(x), np.float32)])
        x = x[:N].copy(); f = int(0.008 * SR); x[-f:] *= np.linspace(1, 0, f)
        save(x, os.path.join(out_dir, lid + ".wav")); FIT[lid] = fit
        res.append({"id": lid, "kept": [0.0, T], "chars": [[ch, round(min(a, T), 3), round(min(b, T), 3)] for ch, a, b in chars], "dur": T,
                    "heard": c.get("heard"), "take": (c.get("take") or "") + "+fit"})
        print(lid, "slot %.2f take %.2f" % (T0, c["dur"]), ", ".join(note) or "as is")
    json.dump(res, open(out_cuts, "w"), ensure_ascii=False, indent=0)
    json.dump(FIT, open(os.path.join(prep, "fit.json"), "w"), indent=0)
    json.dump(AFTER, open(out_after, "w"), indent=0)
    print(len(ids), "lines fitted;", len(AFTER), "grew into their pauses")


if __name__ == "__main__":
    main()
