// HER FACE in 采访玛丽莲·梦露的一天 (design, gate 1, 4 Dec 2026). Two people in one face:
//   NORMA JEANE  open eyes with one small lash, soft low brows in the hair's colour, a small natural mouth, a faint
//                beauty mark. Plain, awake, a little shy.
//   MARILYN      heavy lids that come down over the top of the pupil, a black wing and three lashes at the outer end,
//                thin high-arched brows, LIPSTICK RED lips round whatever mouth the rig draws, a gloss light on the
//                lower lip, a dark beauty mark on her left cheek. The red is the film's lead colour.
// The switch between them is a swap of two figures with the same Look under a blink or the spotlight's flash (the
// series' rule: swaps, never animated accessories), so each accessory here is made for one state and never changes.
// Everything rides on the rig's own face: the rig's expression, blink, gaze and talking mouth are read off what it
// drew (the way romeo/acc/eyes.ts reads it) and only restyled, so rigMood, rigSpeak and the blinks keep working.
// Units: u = 1 % of the head's width, from the middle of the eye line, x = screen right, y = down (rig3d.ts FaceKit).
//   mmEyes(o)     her eyes, every open, half and shut eye redrawn; o.state "nj" | "mm"; o.iris = a colour for a
//                 coloured iris (the Jane Eyre way) or null for the series' ink pupil
//   archBrows(o)  her brows redrawn along the rig's own: "mm" thin and high-arched, "nj" soft and low
//   lipstick(o)   red lips laid round the rig's mouth, whatever it is doing (shut, smiling, talking, laughing)
//   beautyMark(o) the mark on her left cheek (screen right)
import type { Acc, FaceKit, P2 } from "../../group/kit/rig3d";

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smoothstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const rad = (d: number) => (d * Math.PI) / 180;
const hex = (col: string) => { const n = parseInt(col.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const; };

export type MMState = "nj" | "mm";

// ------------------------------------------------------------------------------------------------------- reading
/** the rig's eye kind for each expression (rig3d.ts FACES; not exported): what it draws when the eye is open */
export type RigEye = "dot" | "lid" | "down" | "slit" | "bead" | "shut" | "ring" | "squeeze";
export const RIG: Record<string, RigEye> = {
  smile: "dot", lick: "dot", neutral: "lid", stern: "lid", smug: "lid", huff: "lid", rage: "lid", scheming: "lid",
  sad: "down", focus: "down", deadpan: "slit", cool: "slit", hush: "slit", speechless: "bead",
  relief: "shut", relief_open: "shut", grin: "shut", happy: "shut", smile_closed: "shut", sleep: "shut", sigh: "shut", whistle: "shut", gloom: "shut",
  laughcry: "shut", shock: "ring", nervous: "ring", aghast: "ring", laugh: "squeeze", wince: "squeeze",
};
export const trace = (f: FaceKit, pts: P2[]) => { const g = f.g; g.beginPath(); pts.forEach((p, i) => { const [a, b] = f.px(p[0], p[1]); if (i) g.lineTo(a, b); else g.moveTo(a, b); }); g.closePath(); };
export const clipTo = (f: FaceKit, pts: P2[], fn: () => void) => { f.g.save(); trace(f, pts); f.g.clip(); fn(); f.g.restore(); };
export const wipe = (f: FaceKit, pts: P2[]) => { const g = f.g; g.save(); g.globalCompositeOperation = "destination-out"; trace(f, pts); g.fillStyle = "#000"; g.fill(); g.restore(); };
export const box = (x0: number, y0: number, x1: number, y1: number): P2[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

/** the dark ink the rig drew inside a box (u): its bounding box and the middle of its lower half */
export const readInk = (f: FaceKit, x0: number, y0: number, x1: number, y1: number) => {
  const u = f.u, [pxa, pya] = f.px(x0, y0), [pxb, pyb] = f.px(x1, y1);
  const X = Math.round(pxa), Y = Math.round(pya), Wd = Math.max(1, Math.round(pxb - pxa)), Hd = Math.max(1, Math.round(pyb - pya)), d = f.g.getImageData(X, Y, Wd, Hd).data;
  let l = Wd, r = -1, t = Hd, b = -1;
  for (let yy = 0; yy < Hd; yy++) for (let xx = 0; xx < Wd; xx++) {
    const k = (yy * Wd + xx) * 4;
    if (d[k + 3] < 150 || d[k] + d[k + 1] + d[k + 2] > 330) continue;
    if (xx < l) l = xx; if (xx > r) r = xx; if (yy < t) t = yy; if (yy > b) b = yy;
  }
  if (r < 0) return null;
  const mid = Math.round((t + b) / 2);
  let n = 0, sx = 0;
  for (let yy = mid; yy <= b; yy++) for (let xx = l; xx <= r; xx++) { const k = (yy * Wd + xx) * 4; if (d[k + 3] >= 150 && d[k] + d[k + 1] + d[k + 2] <= 330) { n++; sx += xx; } }
  return { l: x0 + l / u, r: x0 + (r + 1) / u, t: y0 + t / u, b: y0 + (b + 1) / u, w: (r - l + 1) / u, h: (b - t + 1) / u, cx: n ? x0 + sx / n / u : (x0 + x1) / 2 };
};
/** the blink (0, 0.5, 1) and the gaze (-1..1) on the rig's own eye at side s */
export const blinkGaze = (f: FaceKit, s: number, kind: RigEye): { lid: number; gaze: number } => {
  const x0 = s * f.sp, e = readInk(f, x0 - 12, -9, x0 + 12, 8.2);
  if (!e || kind === "shut" || kind === "squeeze") return { lid: 0, gaze: 0 };
  let lid = 0;
  if (kind === "dot") lid = e.h < 6 ? 1 : e.w > 13 ? 0.5 : 0;
  else if (kind === "bead") lid = e.w > 10 ? 1 : 0;
  else if (kind === "lid") lid = e.h < 4.8 ? 1 : e.h < 9 ? 0.5 : 0;
  else if (kind === "down") lid = e.h < 4.8 ? 1 : e.h < 7.2 ? 0.5 : 0;
  else lid = e.h < 4.8 ? 1 : 0;
  const k = kind === "dot" || kind === "bead" ? 2.2 : 3.6;
  return { lid, gaze: lid >= 1 ? 0 : clamp((e.cx - x0) / k, -1, 1) };
};

// ------------------------------------------------------------------------------------------------------- eyes
/** ONE EYE'S SETTING: open = how far the lids are apart 0..1 (under 0.12: shut as `shut`); round = the lid's arch 0..1;
 *  tilt = the lid line's slope (deg, + = the inner end lower: a hard look); pk = the pupil's size against her usual one */
export type EyeSet = { open: number; round?: number; tilt?: number; pk?: number; shut?: "smile" | "sleep" | "line" };
/** NORMA JEANE: awake and open, the pupil whole under a lightly arched lid */
const NJ_EYES: Record<string, EyeSet> = {
  smile: { open: 0.95, round: 0.55 }, lick: { open: 1, round: 0.6, pk: 1.06 }, neutral: { open: 0.84, round: 0.4 },
  sad: { open: 0.6, round: 0.2, tilt: -9 }, focus: { open: 0.55, round: 0.2, tilt: -3 },
  smug: { open: 0.62, round: 0.3, tilt: 3 }, stern: { open: 0.6, tilt: 8 }, huff: { open: 0.56, tilt: 9 }, rage: { open: 0.5, tilt: 12 }, scheming: { open: 0.5, tilt: 9 },
  deadpan: { open: 0.36 }, cool: { open: 0.4, tilt: 2 }, hush: { open: 0.4, tilt: 2 }, speechless: { open: 0.9, pk: 0.55 },
  relief: { open: 0, shut: "smile" }, relief_open: { open: 0, shut: "smile" }, grin: { open: 0, shut: "smile" }, happy: { open: 0, shut: "smile" }, smile_closed: { open: 0, shut: "smile" },
  laughcry: { open: 0, shut: "smile" }, sleep: { open: 0, shut: "sleep" }, sigh: { open: 0, shut: "line" }, whistle: { open: 0, shut: "line" }, gloom: { open: 0, shut: "line" },
};
/** MARILYN: the heavy lid. Her lids rest low over the pupil even when she beams (the lid line crosses the pupil's upper
 *  third); only surprise opens them */
const MM_EYES: Record<string, EyeSet> = {
  smile: { open: 0.58, round: 0.55 }, lick: { open: 0.66, round: 0.6, pk: 1.06 }, neutral: { open: 0.52, round: 0.45 },
  sad: { open: 0.46, round: 0.2, tilt: -8 }, focus: { open: 0.42, round: 0.25, tilt: -3 },
  smug: { open: 0.44, round: 0.4, tilt: 2 }, stern: { open: 0.48, tilt: 7 }, huff: { open: 0.46, tilt: 8 }, rage: { open: 0.46, tilt: 11 }, scheming: { open: 0.4, tilt: 7 },
  deadpan: { open: 0.32 }, cool: { open: 0.36, round: 0.4, tilt: 1 }, hush: { open: 0.36, round: 0.4, tilt: 1 }, speechless: { open: 0.8, pk: 0.55 },
  relief: { open: 0, shut: "smile" }, relief_open: { open: 0, shut: "smile" }, grin: { open: 0, shut: "smile" }, happy: { open: 0, shut: "smile" }, smile_closed: { open: 0, shut: "smile" },
  laughcry: { open: 0, shut: "smile" }, sleep: { open: 0, shut: "sleep" }, sigh: { open: 0, shut: "line" }, whistle: { open: 0, shut: "line" }, gloom: { open: 0, shut: "line" },
};

export type MMEyesO = {
  state: MMState;
  /** a coloured iris (her blue) round the ink pupil, with the Jane Eyre lights; null / undefined = the series' ink pupil */
  iris?: string | null;
  /** the wing at the lid's outer end (0 = none; default 1 for "mm", 0 for "nj") */
  wing?: number;
  /** lash flicks at the outer end (default 3 for "mm", 1 for "nj") and their length */
  lashes?: number; lashLen?: number;
  /** the lid line's weight against the pen (default 1.15 "mm", 0.95 "nj"); the pupil's size (1.1); the almond's width */
  lidK?: number; pupilK?: number; wide?: number;
};
/** one eye at (x, y); s = +1 the eye on screen right (her left); lid = the blink on top of the setting; gaze -1..1 */
const drawEye = (f: FaceKit, x: number, y: number, s: number, E: EyeSet, lid: number, gaze: number, o: Required<Omit<MMEyesO, "iris">> & { iris: string | null }) => {
  const PEN = f.PEN, INK = f.INK;
  let open = E.open;
  if (lid >= 1) open = 0; else if (lid > 0) open = Math.min(open, 0.5) * 0.62;
  const tilt = -s * (E.tilt ?? 0), hw = 8.4 * o.wide;
  const rot = (p: P2): P2 => { const a = rad(tilt), c = Math.cos(a), sn = Math.sin(a), dx = p[0] - x, dy = p[1] - y; return [x + dx * c - dy * sn, y + dx * sn + dy * c]; };
  const R = (a: P2[]) => a.map(rot);
  // the wing: from the outer end of the lid line out and up, thinning to a point
  const wingAt = (ox: number, oy: number, w0: number) => {
    if (o.wing <= 0) return;
    const L = 6.6 * o.wing, up = 3.0 * o.wing;
    f.fill(R([[ox - s * 1.2, oy - w0 / 2], ...f.quad([ox, oy - w0 / 2], [ox + s * L * 0.55, oy - w0 / 2 - up * 0.3], [ox + s * L, oy - up], 8), ...f.quad([ox + s * L, oy - up], [ox + s * L * 0.45, oy + w0 * 0.42 - up * 0.1], [ox - s * 1.2, oy + w0 / 2], 8)]), INK, 0);
  };
  // the lashes: short tapered flicks along the outer third of the lid line, the last one longest, all leaning out
  const lashesOn = (pts: P2[], lw: number) => {
    const n = o.lashes;
    if (n <= 0) return;
    for (let i = 0; i < n; i++) {
      const t = n === 1 ? 0.86 : lerp(0.66, 0.93, i / (n - 1)), k = s > 0 ? t : 1 - t, idx = Math.round(k * (pts.length - 1));
      const [px, py] = pts[idx], len = o.lashLen * lerp(2.6, 3.8, n === 1 ? 1 : i / (n - 1)), ang = rad(lerp(-62, -24, n === 1 ? 0.6 : i / (n - 1)));
      const tip: P2 = [px + s * Math.cos(ang) * len, py + Math.sin(ang) * len], mid: P2 = [px + s * Math.cos(ang) * len * 0.45, py + Math.sin(ang) * len * 0.62];
      f.fill(R([[px - s * lw * 0.42, py], mid, tip, [px + s * lw * 0.42, py + lw * 0.1]]), INK, 0);
    }
  };
  if (open < 0.12) {
    // shut: one line. "smile" bulges up (delight), "sleep" hangs, "line" is flat; the lashes ride on it
    const kind = E.shut ?? (lid >= 1 ? "sleep" : "line"), dy = kind === "smile" ? -4.4 : kind === "sleep" ? 3.4 : 0.8, y0 = y + (kind === "smile" ? 2.2 : kind === "sleep" ? -0.6 : 0);
    const pts = f.quad([x - hw * 0.94, y0], [x, y0 + dy * 2], [x + hw * 0.94, y0], 14);
    f.line(R(pts), PEN * o.lidK);
    if (kind === "smile") lashesOn(pts, PEN * o.lidK); else wingAt(x + s * hw * 0.94, y0, PEN * 0.85);
    return;
  }
  const pk = o.pupilK * (E.pk ?? 1), iris = o.iris;
  const rx = (iris ? 6.1 : 5.6) * pk, ry = (iris ? 6.3 : 5.8) * pk;
  // (wide open, the lid line rests on the pupil's top; as the eye narrows it comes down over it: half at 0.45)
  const lw = (PEN + 0.35) * o.lidK, cy = y + 1.4, drop = lerp(0.66, 0, smoothstep(0.22, 0.88, open)) * 2 * ry, yL = cy - ry - lw * 0.3 + drop;
  const arch = 0.6 + 2.4 * (E.round ?? 0) * clamp(open / 0.7, 0, 1), gx = gaze * 2.6;
  const lidPts = f.quad([x - hw, yL + arch * 0.55], [x, yL - arch * 1.45], [x + hw, yL + arch * 0.55], 16);
  clipTo(f, R([...lidPts, [x + hw + 3, cy + ry + 5], [x - hw - 3, cy + ry + 5]]), () => {
    if (iris) {
      // the Jane Eyre eye: a ring of ink, the coloured iris lighter toward the bottom, the ink pupil, two lights
      const [r0, g0, b0] = hex(iris), g = f.g, [cxp, cyp] = f.px(x + gx, cy), gr = g.createLinearGradient(cxp, cyp - ry * f.u, cxp, cyp + ry * f.u);
      gr.addColorStop(0, `rgb(${Math.round(r0 * 0.62)},${Math.round(g0 * 0.62)},${Math.round(b0 * 0.62)})`); gr.addColorStop(1, `rgb(${Math.min(255, Math.round(r0 * 1.18))},${Math.min(255, Math.round(g0 * 1.18))},${Math.min(255, Math.round(b0 * 1.15))})`);
      f.fill(f.arc(x + gx, cy, rx, ry), INK, 0);
      g.save(); trace(f, f.arc(x + gx, cy, rx - 1.15, ry - 1.15)); g.fillStyle = gr; g.fill(); g.restore();
      f.fill(f.arc(x + gx, cy + 0.2, rx * 0.46, ry * 0.46), INK, 0);
      const m = Math.min(rx, ry);
      f.fill(f.arc(x + gx - 0.36 * rx, cy - 0.32 * ry, 0.3 * m, 0.3 * m), "#ffffff", 0);
      f.fill(f.arc(x + gx + 0.36 * rx, cy + 0.36 * ry, 0.13 * m, 0.13 * m), "#ffffff", 0);
    } else {
      f.fill(f.arc(x + gx, cy, rx, ry), INK, 0);
      const m = Math.min(rx, ry * 0.9);
      f.fill(f.arc(x + gx - 0.34 * rx, cy - 0.3 * ry, 0.3 * m, 0.3 * m), "#ffffff", 0);
      f.fill(f.arc(x + gx + 0.34 * rx, cy + 0.38 * ry, 0.13 * m, 0.13 * m), "#ffffff", 0);
    }
  });
  f.line(R(lidPts), lw);
  wingAt(x + s * hw, yL + arch * 0.55, lw);
  lashesOn(lidPts, lw);
};
/** the wipe round the rig's eye: 10.6 u each side of its middle, from 8.6 above to 7.9 below */
export const EYE_BOX = (x: number): P2[] => box(x - 10.6, -8.6, x + 10.6, 7.9);
/** HER EYES (see the head of this file). Ring eyes (shock), squeezed eyes (laugh) and spirals keep the rig's own */
export const mmEyes = (o: MMEyesO): Acc => {
  const mm = o.state === "mm";
  const O = { state: o.state, iris: o.iris ?? null, wing: o.wing ?? (mm ? 1 : 0), lashes: o.lashes ?? (mm ? 3 : 1), lashLen: o.lashLen ?? (mm ? 1.05 : 0.8),
    lidK: o.lidK ?? (mm ? 1.15 : 0.95), pupilK: o.pupilK ?? 1.1, wide: o.wide ?? 0.98 };
  const T = mm ? MM_EYES : NJ_EYES;
  return {
    name: "mmEyes", slots: [], key: `mmEyes|${JSON.stringify(O)}`,
    face(f) {
      if (f.lens) return;
      const E = T[f.expr as string];
      if (!E) return;
      const kind = RIG[f.expr as string] ?? "shut";
      for (const s of [-1, 1]) {
        const x = s * f.sp, { lid, gaze } = blinkGaze(f, s, kind);
        wipe(f, EYE_BOX(x));
        drawEye(f, x, 0.4, s, E, lid, gaze, O);
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- brows
/** the brow the rig drew over the eye at side s: its top edge at the inner end, the middle and the outer end */
const browOf = (f: FaceKit, s: number) => {
  const x0 = s * f.sp, D = 6.2;
  const top = (x: number) => { const e = readInk(f, x - 0.6, -38, x + 0.6, -9.5); return e ? e.t : null; };
  const yi = top(x0 - s * D), ym = top(x0), yo = top(x0 + s * D);
  if (yi === null || ym === null || yo === null) return null;
  return { x0, D, yi, ym, yo };
};
export type BrowO = { state: MMState; col?: string; weight?: number; arch?: number; lift?: number; len?: number };
/** HER BROWS. "mm": thin, a high arch that peaks two thirds of the way out and falls to a fine tail (the pencilled
 *  1950s brow); "nj": a softer, lower, fuller brow in the hair's colour. Both follow the rig's own brow (its height and
 *  slope carry the expression), which is wiped first */
export const archBrows = (o: BrowO): Acc => {
  const mm = o.state === "mm", weight = o.weight ?? (mm ? 2.5 : 3.1), arch = o.arch ?? (mm ? 3.6 : 1.9), lift = o.lift ?? 0, len = o.len ?? (mm ? 1.08 : 1);
  return {
    name: "archBrows", slots: [], key: `mmBrows|${o.state}|${o.col ?? ""}|${weight}|${arch}|${lift}|${len}`,
    face(f) {
      const col = o.col ?? (mm ? "#4a3326" : f.look.hairCol);
      // (the rig sets its brows 4u higher over the dot eyes than over the lids: hers come down most of that way, so a
      // smile does not lift them into her hairline)
      const drop = RIG[f.expr as string] === "dot" ? (mm ? 3.4 : 2.2) : 0;
      for (const s of [-1, 1]) {
        const B = browOf(f, s);
        if (!B) continue;
        // wipe the rig's brow: a band from just above its top edge to below its weight, over its length
        const yTop = Math.min(B.yi, B.ym, B.yo) - 1.2, yBot = Math.max(B.yi, B.ym, B.yo) + f.PEN + 2.2;
        wipe(f, box(B.x0 - 11.5, yTop, B.x0 + 11.5, Math.min(yBot, -8.9)));
        // the new brow: the inner end where the rig's was, the tail past its outer end; peak at t = 0.62
        const xi = B.x0 - s * 7.2 * len, xo = B.x0 + s * 9.4 * len, n = 18, upper: P2[] = [], lower: P2[] = [];
        for (let k = 0; k <= n; k++) {
          const t = k / n, x = lerp(xi, xo, t), base = lerp(B.yi, B.yo, t) + (B.ym - (B.yi + B.yo) / 2) * 4 * t * (1 - t);
          // the arch: up to the peak, then down faster to the tail
          const a = t < 0.62 ? Math.sin((t / 0.62) * Math.PI / 2) : Math.cos(((t - 0.62) / 0.38) * Math.PI / 2) * 0.92 + 0.08 * (1 - (t - 0.62) / 0.38);
          const y = base + drop - lift - arch * a + (t > 0.62 ? 1.4 * ((t - 0.62) / 0.38) ** 2 : 0);
          const w = weight * (t < 0.15 ? lerp(0.82, 1, t / 0.15) : lerp(1, 0.22, ((t - 0.15) / 0.85) ** 1.25));
          upper.push([x, y - w * 0.45]); lower.push([x, y + w * 0.55]);
        }
        f.fill([...upper, ...lower.reverse()], col, 0);
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- lips
export type LipO = { /** the lipstick (default her red) */ col?: string; /** the lips' line and the mouth's inside */ deep?: string;
  /** upper / lower lip thickness at the middle (u) */ up?: number; low?: number; /** a white gloss light on the lower lip, 0..1 */ gloss?: number;
  /** recolour the rig's black mouth line into the deep red (default true) */ tint?: boolean };
/** LIPSTICK: whatever mouth the rig drew (a tiny shut mouth, a smile's arc, a talking or laughing open mouth) gets
 *  lips round it: the mouth's ink is found column by column, an upper lip with a cupid's bow is laid above its top
 *  edge and a fuller lower lip below its bottom edge, thinning to nothing at the corners; under the mouth, so the
 *  teeth and the opening stay. The mouth's black line becomes the deep red. Read off the drawing, so it follows every
 *  mouth of every expression and every syllable of the talking mouth. */
export const lipstick = (o: LipO = {}): Acc => {
  const col = o.col ?? "#cf1f2e", deep = o.deep ?? "#5c0b17", up = o.up ?? 2.6, low = o.low ?? 3.6, gloss = o.gloss ?? 0.7, tint = o.tint ?? true;
  return {
    name: "lipstick", slots: [], key: `mmLips|${col}|${deep}|${up}|${low}|${gloss}|${tint}`,
    face(f) {
      const g = f.g, u = f.u, my = f.mouth[1];
      // the mouth's region: everything the rig draws for a mouth lies within x +-24, y 9..34 (the jaw-drop goes lower)
      const X0 = -26, X1 = 26, Y0 = my - 9.5, Y1 = my + 16;
      const [pxa, pya] = f.px(X0, Y0), [pxb, pyb] = f.px(X1, Y1);
      const PX = Math.round(pxa), PY = Math.round(pya), W = Math.round(pxb - pxa), H = Math.round(pyb - pya);
      const img = g.getImageData(PX, PY, W, H), d = img.data;
      // column by column: the top and bottom of anything drawn (ink, teeth, tongue)
      const top = new Float64Array(W).fill(NaN), bot = new Float64Array(W).fill(NaN);
      let xl = W, xr = -1;
      for (let xx = 0; xx < W; xx++) for (let yy = 0; yy < H; yy++) {
        const k = (yy * W + xx) * 4;
        if (d[k + 3] < 140) continue;
        // (a blush or a cheek tint is soft and pale: only solid marks count)
        const lum = d[k] + d[k + 1] + d[k + 2];
        if (lum > 600 && d[k + 3] < 250) continue;
        if (isNaN(top[xx])) top[xx] = yy;
        bot[xx] = yy;
        if (xx < xl) xl = xx; if (xx > xr) xr = xx;
      }
      if (xr < 0) return;
      // fill the gaps (an open smile's arc has columns with no ink at its corners only)
      const cx = (xl + xr) / 2, hw = Math.max(1, (xr - xl) / 2);
      // the lips' outline, in canvas pixels: the upper edge over the columns, then the lower edge back
      const upperE: [number, number][] = [], lowerE: [number, number][] = [];
      const ext = 0.9 * u;
      for (let xx = Math.floor(xl - ext); xx <= Math.ceil(xr + ext); xx++) {
        const c = clamp(xx, xl, xr);
        let yt = top[c], yb = bot[c];
        if (isNaN(yt)) { let k = 1; while (isNaN(top[clamp(c - k, xl, xr)]) && isNaN(top[clamp(c + k, xl, xr)]) && k < W) k++; const a = top[clamp(c - k, xl, xr)], b = top[clamp(c + k, xl, xr)]; yt = isNaN(a) ? b : a; yb = isNaN(a) ? bot[clamp(c + k, xl, xr)] : bot[clamp(c - k, xl, xr)]; }
        const t = clamp((xx - cx) / (hw + ext), -1, 1), body = Math.pow(Math.max(0, 1 - t * t), 0.55);
        // the cupid's bow: two soft peaks at t = +-0.32 and a dip at the middle
        const bow = 1 + 0.22 * Math.exp(-(((Math.abs(t) - 0.32) / 0.16) ** 2)) - 0.42 * Math.exp(-((t / 0.11) ** 2));
        upperE.push([PX + xx, PY + yt - up * u * body * bow]);
        lowerE.push([PX + xx, PY + yb + low * u * Math.pow(Math.max(0, 1 - t * t), 0.7)]);
      }
      g.save();
      g.globalCompositeOperation = "destination-over";
      g.beginPath(); upperE.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); for (let i = lowerE.length - 1; i >= 0; i--) g.lineTo(lowerE[i][0], lowerE[i][1]); g.closePath();
      g.fillStyle = col; g.fill();
      g.restore();
      // the black of the mouth becomes the deep red (its line between the lips, the inside of an open mouth)
      if (tint) {
        const im2 = g.getImageData(PX, PY, W, H), e = im2.data, [dr, dg, db] = hex(deep);
        for (let k = 0; k < e.length; k += 4) {
          if (e[k + 3] < 60) continue;
          const lum = e[k] + e[k + 1] + e[k + 2];
          if (lum < 200) { const a = 1 - lum / 200; e[k] = Math.round(lerp(e[k], dr, a)); e[k + 1] = Math.round(lerp(e[k + 1], dg, a)); e[k + 2] = Math.round(lerp(e[k + 2], db, a)); }
        }
        g.putImageData(im2, PX, PY);
      }
      // the gloss: a soft white light on the lower lip, left of the middle (the light comes from screen left)
      if (gloss > 0) {
        const lx = PX + cx - hw * 0.26, ly = PY + (bot[Math.round(cx)] ?? H / 2) + low * u * 0.5, rr = Math.max(2, hw * 0.24);
        const gr = g.createRadialGradient(lx, ly, 0, lx, ly, rr);
        gr.addColorStop(0, `rgba(255,255,255,${(0.95 * gloss).toFixed(3)})`); gr.addColorStop(0.42, `rgba(255,255,255,${(0.8 * gloss).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.save(); g.translate(lx, ly); g.scale(1, 0.45); g.translate(-lx, -ly); g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, rr, 0, 7); g.fill(); g.restore();
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- the mark
/** HER BEAUTY MARK: on her left cheek (screen right), out from the corner of the mouth and up toward the cheekbone */
export const beautyMark = (o: { x?: number; y?: number; r?: number; col?: string } = {}): Acc => {
  const x = o.x ?? 18.5, y = o.y ?? 11.6, r = o.r ?? 1.35, col = o.col ?? "#3a241d";
  return {
    name: "beautyMark", slots: [], key: `mmMark|${x}|${y}|${r}|${col}`,
    face(f) { f.fill(f.arc(x, y, r, r * 0.92, 0, 360, 14), col, 0); },
  };
};
