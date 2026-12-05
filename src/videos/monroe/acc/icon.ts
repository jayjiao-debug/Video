// HER FACE, v3: "I want people to recognise her the moment they look at her" (Jay, 4 Dec 2026, on v2: the eyes can be
// smaller, the lips more normal shaped). v2 was a glamour cartoon (big doll eyes, a heart-shaped mouth) and could have
// been any pin-up. v3 draws what her make-up actually did to her face, smaller and closer to life:
//   iconEyes(o)  the "bedroom eyes": almond eyes about two thirds of v2's size, the upper lid lowered over the top
//                quarter of the iris (half of it on her knowing looks), a soft crease above with a warm shadow in the
//                fold, black liner thickening outward into a short wing, lashes only on the outer third (she wore half
//                lashes), a fine lower line on the outer half, a blue iris with two lights. Shut: a happy arc, or the
//                slow lowered lid with the lashes down (the kiss, the blink)
//   iconLips(o)  natural lips: wider than v2 (about three quarters of the eye spacing), a soft bow, the lower lip
//                fuller than the upper, red that darkens toward the corners and is lightest in the middle, gloss on the
//                lower lip. Her smile is parted on a row of upper teeth; an open mouth (talking, laughing) becomes lips
//                round a dark opening with the upper teeth; a small o becomes a rounded pucker (the kiss)
// Everything is read off the rig's own drawing (blink, gaze, the talking mouth), so the acting and the lip-sync keep
// working. Units: u = 1 % of the head's width from the middle of the eye line, x screen right, y down.
import type { Acc, FaceKit, P2 } from "../../group/kit/rig3d";
import { RIG, wipe, clipTo, trace, blinkGaze, box } from "./face";
import { clamp, lerp, rad, hex, rgba, shadeHex, taper, along, quad } from "./glam";

const bump = (t: number, p: number) => Math.sin(Math.PI * Math.pow(clamp(t, 0, 1), p));
const curve = (n: number, fn: (t: number) => P2): P2[] => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

// ------------------------------------------------------------------------------------------------------- eyes
/** cover = how much of the iris the upper lid hides (0 none, 0.5 the top half, < 0 white shows above it); tilt = the
 *  lid's slope (deg, + = a hard look); low = the lower lid (1 at rest, smaller = pushed up by a smile); iris = its size
 *  against her usual one; shut = drawn shut as a happy arc ("smile") or the lowered lid ("down") */
type IconSet = { cover: number; tilt?: number; low?: number; iris?: number; shut?: "smile" | "down" };
const UP: IconSet = { cover: 1, shut: "smile" }, DOWN: IconSet = { cover: 1, shut: "down" };
const ICON: Record<string, IconSet> = {
  neutral: { cover: 0.24 }, smile: { cover: 0.3, low: 0.62 }, lick: { cover: 0.3, low: 0.7 },
  smug: { cover: 0.44, tilt: 2, low: 0.78 }, cool: { cover: 0.48, tilt: 1, low: 0.82 }, hush: { cover: 0.48, tilt: 1, low: 0.82 }, scheming: { cover: 0.46, tilt: 7, low: 0.8 },
  deadpan: { cover: 0.54 }, focus: { cover: 0.42, tilt: -2 }, sad: { cover: 0.36, tilt: -7, low: 1.05 },
  stern: { cover: 0.38, tilt: 7 }, huff: { cover: 0.4, tilt: 8 }, rage: { cover: 0.38, tilt: 11 },
  speechless: { cover: 0.04 }, shock: { cover: -0.16, iris: 0.82 }, aghast: { cover: -0.18, iris: 0.76 }, nervous: { cover: -0.08, iris: 0.86, tilt: -4 },
  relief: UP, relief_open: UP, grin: UP, happy: UP, smile_closed: UP, laughcry: UP, laugh: UP, wince: UP,
  sleep: DOWN, sigh: DOWN, whistle: DOWN, gloom: DOWN,
};

export type IconEyesO = {
  /** her blue */ iris?: string;
  /** the warm shadow in the lid's fold; null = none */ shadow?: string | null;
  /** size against v3's own (1 = about two thirds of v2) */ size?: number;
  /** lash length factor and count (on the outer third) */ lash?: number; lashes?: number;
  /** the side drawn shut in a happy arc whatever the expression: +1 = her left (screen right), -1 = her right */
  wink?: 1 | -1 | 0;
  /** how far out from the rig's eye positions (u) and how far down the eyes sit */ out?: number; down?: number;
  /** the wing (true) and how far the outer corner is lifted (u) */ wing?: boolean; lift?: number;
  /** the crease line above the lid */ crease?: boolean;
};

const drawIconEye = (f: FaceKit, x: number, y: number, s: number, E: IconSet, lid: number, gaze: number, o: Required<IconEyesO>) => {
  const INK = f.INK, PEN = f.PEN, k = o.size, g = f.g;
  let shut: "smile" | "down" | null = o.wink === s ? "smile" : E.shut ?? null, cover = E.cover;
  if (!shut && lid >= 1) shut = "down";
  else if (!shut && lid > 0) cover = lerp(cover, 0.92, lid);
  const tilt = -s * (E.tilt ?? 0);
  const rot = (p: P2): P2 => { const a = rad(tilt), c = Math.cos(a), sn = Math.sin(a), dx = p[0] - x, dy = p[1] - y; return [x + dx * c - dy * sn, y + dx * sn + dy * c]; };
  const R = (a: P2[]) => a.map(rot);
  // every curve runs from the inner corner (t = 0) to the outer one (t = 1), on both sides
  const hw = 8.3 * k, I: P2 = [x - s * hw, y + 0.5 * k], O: P2 = [x + s * hw, y - o.lift * k];
  const X = (t: number) => lerp(I[0], O[0], t), base = (t: number) => lerp(I[1], O[1], Math.min(t, 1));
  const creaseUp = (t: number) => 1.2 * k + 5.6 * k * Math.sin(Math.PI * Math.pow(clamp(t / 1.12, 0, 1), 0.85));
  const crease = curve(26, (t) => { const tt = lerp(0.06, 1.12, t); return [X(tt), base(tt) - creaseUp(tt) - Math.max(0, tt - 1) * 4 * k]; });
  const fold = (line: P2[], a0: number) => {
    // the warm shadow in the fold, deepest toward the outer end
    if (!o.shadow) return;
    const band = R([...crease, ...line.slice().reverse()]), [cx, cy] = f.px(...rot([X(0.74), base(0.74) - creaseUp(0.74)]));
    const gr = g.createRadialGradient(cx, cy, 0, cx, cy, hw * 1.3 * f.u);
    gr.addColorStop(0, rgba(o.shadow, a0)); gr.addColorStop(0.55, rgba(o.shadow, a0 * 0.45)); gr.addColorStop(1, rgba(o.shadow, 0));
    g.save(); trace(f, band); g.fillStyle = gr; g.fill(); g.restore();
  };
  const creaseLine = () => {
    if (!o.crease) return;
    const m = Math.floor(crease.length * 0.56), col = "#8d6858";
    f.fill(R(taper(crease.slice(0, m + 1), 0.1, PEN * 0.24)), col, 0);
    f.fill(R(taper(crease.slice(m), PEN * 0.24, 0.1)), col, 0);
  };
  const lash = (p: P2, L: number, deg: number, w: number) => {
    // a lash curls: out from the lid, then bending further outward (deg from straight up toward the outer side;
    // over 90 points down)
    const a = rad(deg), tip: P2 = [p[0] + s * Math.sin(a) * L, p[1] - Math.cos(a) * L], mid: P2 = [p[0] + s * Math.sin(a) * L * 0.3, p[1] - Math.cos(a) * L * 0.66];
    f.fill(R(taper(quad(p, mid, tip, 8), w, 0.1)), INK, 0);
  };
  const wing = (line: P2[], dy: number) => {
    if (!o.wing) return;
    const w = quad(along(line, 0.9), [O[0] + s * 1.6 * k, O[1] - 0.4 * k + dy], [O[0] + s * 3.7 * k, O[1] - 2.3 * k + dy], 10);
    f.fill(R(taper(w, PEN * 1.15, 0.12)), INK, 0);
  };
  if (shut === "down") {
    // the slow shut: the lid comes down to a hanging lash line, its lashes pointing down and out, the fold's shadow over it
    const ln = curve(24, (t) => [X(t), base(t) + 1.7 * k * bump(t, 1.05) + 0.7 * k]);
    fold(ln, 0.42); creaseLine();
    f.fill(R(taper(ln, PEN * 0.34, PEN * 1.05, 1.3)), INK, 0);
    wing(ln, 0.6 * k);
    [0.56, 0.7, 0.84, 0.97].forEach((t, i) => lash(along(ln, t), lerp(1.9, 3.0, i / 3) * o.lash * k, lerp(166, 118, i / 3), PEN * 0.55));
    return;
  }
  if (shut === "smile") {
    // delight: an arc up, two lashes flicking out at its outer end
    const ln = curve(24, (t) => [X(t), base(t) - 2.7 * k * bump(t, 1.0) + 1.4 * k]);
    f.fill(R(taper(ln, PEN * 0.4, PEN * 1.0, 1.2)), INK, 0);
    [0.86, 0.98].forEach((t, i) => lash(along(ln, t), lerp(2.0, 2.7, i) * o.lash * k, lerp(52, 80, i), PEN * 0.55));
    return;
  }
  // the open eye: the iris sits on the lower lid; the upper lid comes down over it by `cover`
  const PU = 0.8, PL = 1.16, Hl = 3.35 * k * (E.low ?? 1), Ri = 4.0 * k * (E.iris ?? 1);
  const xi = x + s * 0.2 * k + gaze * 2.0 * k, ti = clamp((xi - I[0]) / (O[0] - I[0]), 0.25, 0.75);
  const yLow = (t: number) => base(t) + Hl * bump(t, PL);
  const yc = yLow(ti) - Ri + (cover < 0 ? -0.7 * k : 0.55 * k), lidAt = yc - Ri + 2 * Ri * cover;
  const Hu = Math.max(0.9 * k, (base(ti) - lidAt) / Math.max(0.3, bump(ti, PU)));
  const upper = curve(24, (t) => [X(t), base(t) - Hu * bump(t, PU)]), lower = curve(24, (t) => [X(t), yLow(t)]);
  const eye = R([...upper, ...lower.slice().reverse()]);
  fold(upper, 0.36);
  clipTo(f, eye, () => {
    const [ex, ey] = f.px(...rot([x, (base(0.5) * 2 - Hu + Hl) / 2])), wg = g.createRadialGradient(ex, ey, 0, ex, ey, hw * 1.05 * f.u);
    wg.addColorStop(0, "#ffffff"); wg.addColorStop(0.62, "#fbfafc"); wg.addColorStop(1, "#d8d1e0");
    trace(f, eye); g.fillStyle = wg; g.fill();
    const [icx, icy] = rot([xi, yc]), [cx, cy] = f.px(icx, icy), [r0, g0, b0] = hex(o.iris);
    f.fill(f.arc(icx, icy, Ri, Ri * 1.03), "#1f2440", 0);
    const gr = g.createRadialGradient(cx + 0.15 * Ri * f.u, cy + 0.38 * Ri * f.u, 0, cx, cy, Ri * f.u);
    gr.addColorStop(0, `rgb(${Math.min(255, Math.round(r0 * 1.3 + 40))},${Math.min(255, Math.round(g0 * 1.22 + 40))},${Math.min(255, Math.round(b0 * 1.1 + 25))})`);
    gr.addColorStop(0.55, `rgb(${r0},${g0},${b0})`);
    gr.addColorStop(1, `rgb(${Math.round(r0 * 0.55)},${Math.round(g0 * 0.58)},${Math.round(b0 * 0.7)})`);
    g.save(); trace(f, f.arc(icx, icy, Ri - 0.55, Ri * 1.03 - 0.55)); g.fillStyle = gr; g.fill(); g.restore();
    f.fill(f.arc(icx, icy + 0.2, Ri * 0.44, Ri * 0.46), "#141428", 0);
    // the lid's shadow on the eye
    f.line(R(upper.map(([px, py]): P2 => [px, py + 1.0 * k])), 2.3 * k, "rgba(64,52,96,0.26)");
    // the lights, kept below the lid
    const ly = Math.max(icy - 0.3 * Ri, rot([xi, lidAt])[1] + 0.42 * Ri);
    f.fill(f.arc(icx - 0.36 * Ri, ly, 0.3 * Ri, 0.27 * Ri), "#ffffff", 0);
    f.fill(f.arc(icx + 0.36 * Ri, icy + 0.4 * Ri, 0.12 * Ri, 0.12 * Ri), "rgba(255,255,255,0.85)", 0);
  });
  creaseLine();
  // the fine lower line on the outer half
  f.fill(R(taper(curve(14, (t) => { const tt = lerp(0.45, 1, t); return [X(tt), yLow(tt) + 0.12 * k]; }), 0.08, PEN * 0.32)), "#3a2620", 0);
  // the liner: heavier toward the outer end, on into the wing; then the half lashes on the outer third
  f.fill(R(taper(upper, PEN * 0.36, PEN * 1.25, 1.3)), INK, 0);
  wing(upper, 0);
  const n = o.lashes;
  for (let i = 0; i < n; i++) { const q = n === 1 ? 1 : i / (n - 1); lash(along(upper, lerp(0.64, 0.97, q)), lerp(2.1, 3.5, q) * o.lash * k, lerp(28, 70, q), PEN * 0.72); }
};

/** HER EYES, v3 (see the head of this file) */
export const iconEyes = (o: IconEyesO = {}): Acc => {
  const O: Required<IconEyesO> = { iris: o.iris ?? "#5b8fd4", shadow: o.shadow === undefined ? "#a8786a" : o.shadow, size: o.size ?? 1.08, lash: o.lash ?? 1.25, lashes: o.lashes ?? 4, wink: o.wink ?? 0, out: o.out ?? 0.4, down: o.down ?? 2.0, wing: o.wing ?? true, lift: o.lift ?? 1.0, crease: o.crease ?? true };
  return {
    name: "iconEyes", slots: [], key: `mmIconEyes|${JSON.stringify(O)}`,
    face(f) {
      if (f.lens) return;
      const E = ICON[f.expr as string];
      if (!E) return;
      const kind = RIG[f.expr as string] ?? "shut";
      for (const s of [-1, 1]) {
        const x = s * f.sp, { lid, gaze } = blinkGaze(f, s, kind);
        // (a ring eye is wiped as a disc: a box that low would cut into an open mouth)
        wipe(f, kind === "ring" ? f.arc(x, -1, 13.5, 13.5) : box(x - 12.6, -9.6, x + 12.6, 8.8));
        drawIconEye(f, x + s * O.out, O.down, s, E, lid, gaze, O);
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- lips
export type IconLipO = {
  /** the red, its darker corners, its light middle, the outline */ col?: string; corner?: string; light?: string; deep?: string;
  /** upper and lower lip at their fullest (u); the narrowest a closed mouth gets (half width, u) */ up?: number; low?: number; minW?: number;
  /** gloss 0..1; how much an open mouth is narrowed against the rig's (its talking mouths are cartoon-wide) */ gloss?: number; squash?: number;
};
/** HER LIPS, v3 (see the head of this file) */
export const iconLips = (o: IconLipO = {}): Acc => {
  const col = o.col ?? "#c91f2f", corner = o.corner ?? "#8a1020", light = o.light ?? "#df3a47", deep = o.deep ?? "#560a16";
  const up = o.up ?? 2.6, low = o.low ?? 3.6, minW = o.minW ?? 10.4, gloss = o.gloss ?? 0.8, squash = o.squash ?? 0.58;
  return {
    name: "iconLips", slots: [], key: `mmIconLips|${col}|${corner}|${light}|${deep}|${up}|${low}|${minW}|${gloss}|${squash}`,
    face(f) {
      const g = f.g, u = f.u, [mx, my] = f.mouth;
      // ---- read the rig's mouth (pixels of the box round it)
      const X0 = -30, X1 = 30, Y0 = my - 11, Y1 = Math.min(my + 25, 44);
      const [pxa, pya] = f.px(X0, Y0), [pxb, pyb] = f.px(X1, Y1);
      const PX = Math.round(pxa), PY = Math.round(pya), W = Math.round(pxb - pxa), H = Math.round(pyb - pya);
      const d = g.getImageData(PX, PY, W, H).data;
      const drawn = (q: number) => d[q + 3] >= 140 && !(d[q] + d[q + 1] + d[q + 2] > 600 && d[q + 3] < 250);
      const top = new Float64Array(W).fill(NaN), bot = new Float64Array(W).fill(NaN), cnt = new Float64Array(W);
      let xl = W, xr = -1;
      for (let xx = 0; xx < W; xx++) for (let yy = 0; yy < H; yy++) {
        const q = (yy * W + xx) * 4;
        if (!drawn(q)) continue;
        if (isNaN(top[xx])) top[xx] = yy;
        bot[xx] = yy; cnt[xx]++;
        if (xx < xl) xl = xx; if (xx > xr) xr = xx;
      }
      if (xr < 0) return;
      const cols: number[] = [];
      for (let xx = xl; xx <= xr; xx++) if (!isNaN(top[xx])) cols.push(xx);
      const med = (a: number[]) => { const b = a.slice().sort((p, q) => p - q); return b.length ? b[Math.floor(b.length / 2)] : 0; };
      const thick = med(cols.map((c) => cnt[c])) / u, yMin = Math.min(...cols.map((c) => top[c])), yMax = Math.max(...cols.map((c) => bot[c]));
      // teeth and tongue: white and pink inside, and where the white sits (the upper or the lower half of the opening)
      let wTop = 0, wBot = 0, pink = 0, area = 0;
      for (const xx of cols) for (let yy = top[xx]; yy <= bot[xx]; yy++) {
        const q = (yy * W + xx) * 4;
        if (!drawn(q)) continue;
        area++;
        const r = d[q], gg = d[q + 1], b = d[q + 2];
        if (r > 235 && gg > 235 && b > 235) { if ((yy - top[xx]) / Math.max(1, bot[xx] - top[xx]) < 0.5) wTop++; else wBot++; }
        else if (r > 180 && r - gg > 70 && b < 170) pink++;
      }
      for (let xx = xl; xx <= xr; xx++) if (isNaN(top[xx])) { let a = xx - 1; while (a > xl && isNaN(top[a])) a--; let b = xx + 1; while (b < xr && isNaN(top[b])) b++; top[xx] = (top[a] + top[b]) / 2; bot[xx] = (bot[a] + bot[b]) / 2; }
      const inkW = (xr - xl + 1) / u, inkH = (yMax - yMin + 1) / u, white = wTop + wBot;
      const cls: "line" | "bar" | "o" | "open" = thick <= f.PEN * 1.6 ? "line" : white + pink === 0 && inkH <= 10.5 && inkW > 14 ? "bar" : inkW < 12.5 && white === 0 ? "o" : "open";
      // ---- wipe it; everything below is ours
      g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fillRect(PX + xl - 3, PY + yMin - 3, xr - xl + 7, yMax - yMin + 7); g.restore();
      const inkC = (xl + xr) / 2, inkHW = Math.max(1, (xr - xl) / 2), face0 = (mx - X0) * u;
      const path = (pts: P2[], close = true) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); if (close) g.closePath(); };
      const spot = (lx: number, ly: number, rx: number, ry: number, a: number) => {
        if (a <= 0) return;
        const gr = g.createRadialGradient(lx, ly, 0, lx, ly, rx);
        gr.addColorStop(0, `rgba(255,255,255,${(0.95 * a).toFixed(3)})`); gr.addColorStop(0.45, `rgba(255,255,255,${(0.62 * a).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
        g.save(); g.translate(lx, ly); g.scale(1, ry / rx); g.translate(-lx, -ly); g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, rx, 0, 7); g.fill(); g.restore();
      };
      const sideGrad = (x0: number, x1: number, dk: number) => {
        const lg = g.createLinearGradient(x0, 0, x1, 0);
        lg.addColorStop(0, shadeHex(corner, dk)); lg.addColorStop(0.2, shadeHex(col, dk)); lg.addColorStop(0.5, shadeHex(light, dk)); lg.addColorStop(0.8, shadeHex(col, dk)); lg.addColorStop(1, shadeHex(corner, dk));
        return lg;
      };
      if (cls === "o") {
        // ---- the pucker (a kiss, a whistle): a rounded mouth pushed forward round a small dark opening
        const cx = PX + clamp(inkC, face0 - 2.2 * u, face0 + 2.2 * u), cy = PY + (yMin + yMax) / 2 + 0.6 * u;
        const rx = 6.3 * u, ryU = 3.9 * u, ryL = 4.9 * u, outer: P2[] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a);
          outer.push([cx + rx * c * (1 - 0.08 * Math.abs(sn)), sn < 0 ? cy + ryU * sn * (1 - 0.22 * Math.exp(-((c / 0.2) ** 2))) : cy + ryL * sn]);
        }
        path(outer); g.fillStyle = sideGrad(cx - rx, cx + rx, 1); g.fill();
        g.save(); path(outer); g.clip();
        const sh = g.createRadialGradient(cx, cy + 0.9 * u, 0, cx, cy, rx * 1.05);
        sh.addColorStop(0, "rgba(255,120,130,0.18)"); sh.addColorStop(0.6, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(60,0,10,0.28)");
        g.fillStyle = sh; g.fillRect(cx - rx - 2, cy - ryU - 2, 2 * rx + 4, ryU + ryL + 4);
        g.restore();
        path(outer); g.lineWidth = 0.45 * u; g.strokeStyle = deep; g.lineJoin = "round"; g.stroke();
        // the dark opening and the lips' division running out from it
        g.fillStyle = "#3a0912"; g.beginPath(); g.ellipse(cx, cy - 0.1 * u, 1.7 * u, 2.0 * u, 0, 0, 7); g.fill();
        for (const sd of [-1, 1]) { path(quad([cx + sd * 1.9 * u, cy - 0.05 * u], [cx + sd * 3.4 * u, cy + 0.15 * u], [cx + sd * 5.7 * u, cy - 0.5 * u], 8), false); g.lineWidth = 0.55 * u; g.lineCap = "round"; g.strokeStyle = deep; g.stroke(); }
        spot(cx - 1.4 * u, cy + 2.5 * u, 1.9 * u, 1.0 * u, gloss * 0.85);
        spot(cx - 1.9 * u, cy - 2.0 * u, 0.9 * u, 0.55 * u, gloss * 0.5);
        return;
      }
      // ---- the mouth's middle line (a closed mouth) or its opening, in columns of the new, narrower or wider mouth
      const round = cls === "open" && inkH / inkW > 0.7;
      const cN = cls === "open" ? inkC : clamp(inkC, face0 - 2.2 * u, face0 + 2.2 * u);
      const HW = cls === "open" ? (round ? Math.max(inkHW * 0.85, 6.4 * u) + 1.5 * u : Math.max(inkHW * squash, minW * 0.92 * u)) : clamp(inkHW, minW * u, 12.5 * u);
      const ro = round ? (HW - 1.5 * u) / HW : 1;                                        // the opening's share of the width
      const src = (t: number) => Math.round(clamp(inkC + clamp(t / ro, -1, 1) * inkHW, xl, xr));
      const mid0 = (t: number) => { const c = src(t); return (top[c] + bot[c]) / 2; };
      // a closed mouth keeps the rig's bend at three quarters (a full smile arc stretched this wide reads as a boat)
      const mid = (t: number) => { const ch = lerp(mid0(-1), mid0(1), (t + 1) / 2); return cls === "open" ? mid0(t) : ch + (mid0(t) - ch) * 0.75; };
      const vs = cls === "open" && inkH > 13 ? 0.8 : 1, ins = cls === "open" ? 0.45 * f.PEN * u : 0;
      // (the rig's open mouths hang from high up, its laugh nearly from the eyes: hers opens lower, from her lips)
      const drop = cls === "open" ? Math.max(0, (my - 4.5 - Y0) * u - yMin) : 0;
      const N = 60, T = Array.from({ length: N + 1 }, (_, i) => -1 + (2 * i) / N);
      let oT: number[], oB: number[];
      const smileAmt = mid(0) - (mid(-0.8) + mid(0.8)) / 2, asym = Math.abs(mid(-0.8) - mid(0.8));
      const parted = cls === "line" && smileAmt > 0.9 * u && asym < 2.2 * u;
      if (cls === "open") {
        const yA = (v: number) => yMin + drop + (v - yMin) * vs, cy0 = (yA(top[src(-1)]) + yA(bot[src(-1)]) + yA(top[src(1)]) + yA(bot[src(1)])) / 4;
        oT = T.map((t) => (Math.abs(t) <= ro ? yA(top[src(t)] + ins) : lerp(yA(top[src(Math.sign(t))] + ins), cy0, (Math.abs(t) - ro) / (1 - ro))));
        oB = T.map((t, i) => Math.max(oT[i], Math.abs(t) <= ro ? yA(bot[src(t)] - ins) : lerp(yA(bot[src(Math.sign(t))] - ins), cy0, (Math.abs(t) - ro) / (1 - ro))));
      } else if (parted) {
        const amt = clamp(smileAmt / (2.2 * u), 0.8, 1.6);
        oT = T.map((t) => mid(t) - 0.6 * u * amt * Math.pow(Math.max(0, 1 - t * t), 0.85));
        oB = T.map((t) => mid(t) + 2.4 * u * amt * Math.pow(Math.max(0, 1 - t * t), 0.85));
      } else { oT = T.map((t) => mid(t)); oB = oT.slice(); }
      const h0 = (oB[N / 2] - oT[N / 2]) / u, kOpen = (cls === "bar" ? 0.86 : 1) * (1 - 0.18 * clamp(h0 / 12, 0, 1));
      const shU = (t: number) => {
        const a = Math.abs(t);
        if (round) return Math.pow(Math.max(0, 1 - a ** 3), 0.55);
        return Math.pow(Math.max(0, 1 - Math.pow(a, 1.8)), 1.15) * (1 - 0.3 * Math.exp(-((t / 0.11) ** 2))) + 0.1 * Math.exp(-(((a - 0.24) / 0.09) ** 2)) * (1 - a);
      };
      const shL = (t: number) => (round ? Math.pow(Math.max(0, 1 - Math.abs(t) ** 3), 0.5) : Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.3)), 0.85));
      const xs = T.map((t) => PX + cN + t * HW);
      const uE = T.map((t, i) => PY + oT[i] - up * u * kOpen * shU(t)), lE = T.map((t, i) => PY + oB[i] + low * u * kOpen * shL(t));
      const uI = oT.map((v) => PY + v), lI = oB.map((v) => PY + v);
      const P = (ys: number[]) => ys.map((v, i) => [xs[i], v] as P2);
      const rev = <A>(a: A[]) => a.slice().reverse();
      // ---- the opening: dark red inside, the upper teeth, the lower ones or the tongue when the rig drew them
      const isOpen = cls === "open" || parted;
      if (isOpen) {
        const hole = [...P(uI), ...rev(P(lI))];
        g.save(); path(hole); g.clip();
        const yT = Math.min(...uI), yB = Math.max(...lI), ig = g.createLinearGradient(0, yT, 0, yB);
        ig.addColorStop(0, "#2a060d"); ig.addColorStop(1, "#5a1320");
        g.fillStyle = ig; g.fillRect(xs[0] - 2, yT - 2, xs[N] - xs[0] + 4, yB - yT + 4);
        const allTeeth = cls === "open" && white > 0.55 * area;
        if (pink > 0.04 * area && !allTeeth) {
          const hh = lI[N / 2] - uI[N / 2];
          g.fillStyle = "#c2475a"; g.beginPath(); g.ellipse(xs[N / 2] + 0.5 * u, lI[N / 2] - 0.18 * hh, HW * ro * 0.46, hh * 0.34, 0, 0, 7); g.fill();
          spot(xs[N / 2] - 0.8 * u, lI[N / 2] - 0.3 * hh, HW * 0.16, hh * 0.08, 0.35);
        }
        const band = (from: number[], th: (t: number, i: number) => number, dir: 1 | -1) => {
          const a = P(from.map((v) => v - dir * 0.6)), b = P(from.map((v, i) => v + dir * th(T[i], i)));
          path([...a, ...rev(b)]); g.fillStyle = "#fbf8f1"; g.fill();
        };
        const gap = (i: number) => lI[i] - uI[i], edge = (t: number) => Math.pow(Math.max(0, 1 - Math.abs(t / ro) ** 4), 0.5);
        if (allTeeth) { band(uI, (t, i) => gap(i) / 2, 1); band(lI, (t, i) => gap(i) / 2, -1); path(P(uI.map((v, i) => v + gap(i) / 2)), false); g.lineWidth = 0.5 * u; g.strokeStyle = "#7a3a44"; g.stroke(); }
        else {
          if (parted || wTop > 0 || (cls === "open" && !round)) band(uI, (t, i) => Math.min(3.0 * u, (parted ? 0.72 : 0.5) * gap(i)) * edge(t), 1);
          if (wBot > 0.25 * wTop && wBot > 0) band(lI, (t, i) => Math.min(2.1 * u, 0.26 * gap(i)) * edge(t), -1);
        }
        // the corners of the opening in shadow, a soft line under the upper lip
        const cg = g.createLinearGradient(xs[0], 0, xs[N], 0);
        cg.addColorStop(0, "rgba(40,6,14,0.75)"); cg.addColorStop(0.2, "rgba(40,6,14,0)"); cg.addColorStop(0.8, "rgba(40,6,14,0)"); cg.addColorStop(1, "rgba(40,6,14,0.75)");
        g.fillStyle = cg; g.fillRect(xs[0] - 2, yT - 2, xs[N] - xs[0] + 4, yB - yT + 4);
        path(P(uI.map((v) => v + 0.35 * u)), false); g.lineWidth = 0.8 * u; g.strokeStyle = "rgba(70,14,24,0.3)"; g.stroke();
        g.restore();
      }
      // ---- the lips: the upper one a shade darker (it faces down), both darkest at the corners and light in the middle
      const upperLip = [...P(uE), ...rev(P(uI))], lowerLip = [...P(lI), ...rev(P(lE))];
      path(upperLip); g.fillStyle = sideGrad(xs[0], xs[N], 0.86); g.fill();
      path(lowerLip); g.fillStyle = sideGrad(xs[0], xs[N], 1); g.fill();
      g.save(); path(lowerLip); g.clip();
      const yl0 = Math.min(...lI), yl1 = Math.max(...lE), vg = g.createLinearGradient(0, yl0, 0, yl1);
      vg.addColorStop(0, "rgba(60,0,12,0.22)"); vg.addColorStop(0.35, "rgba(255,255,255,0.05)"); vg.addColorStop(0.75, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(60,0,12,0.3)");
      g.fillStyle = vg; g.fillRect(xs[0] - 2, yl0 - 2, xs[N] - xs[0] + 4, yl1 - yl0 + 4);
      g.restore();
      g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = deep; g.lineWidth = 0.42 * u;
      path(upperLip); g.stroke(); path(lowerLip); g.stroke();
      if (!isOpen) {
        // the line where the lips meet, finest at the corners, and the corners pinched in
        const seam = P(uI).map(([a, b]): P2 => [a / u, b / u]), hN = Math.floor(seam.length / 2);
        const sw = (pts: P2[], w0: number, w1: number) => path(taper(pts, w0, w1).map(([a, b]): P2 => [a * u, b * u]));
        g.fillStyle = deep; sw(seam.slice(0, hN + 1), 0.3, 0.95); g.fill(); sw(seam.slice(hN), 0.95, 0.3); g.fill();
      }
      if (!round) for (const i of [0, N]) { g.fillStyle = deep; g.beginPath(); g.arc(xs[i], uI[i], 0.5 * u, 0, 7); g.fill(); }
      // ---- gloss: a soft light on the lower lip left of the middle with a bright point, small lights on the bow
      const iL = Math.round(N * 0.4), iU = Math.round(N * 0.36), iU2 = Math.round(N * 0.64);
      const lowTh = lE[iL] - lI[iL];
      spot(xs[iL], lI[iL] + lowTh * 0.42, HW * 0.3, lowTh * 0.28, gloss * 0.8);
      spot(xs[iL] - HW * 0.06, lI[iL] + lowTh * 0.38, 0.75 * u, 0.42 * u, gloss);
      for (const ii of [iU, iU2]) { const th = uI[ii] - uE[ii]; spot(xs[ii], uE[ii] + th * 0.4, HW * 0.1, th * 0.2, gloss * 0.5); }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- a smaller head
/** the whole face drawing grown by 1/k round the middle of the head, so that on a head made k times smaller (the
 *  person's headLayer scale) her eyes, brows, mouth and mark keep their size (Jay, 4 Dec: "eyes etc dont change, just
 *  head smaller"). It goes last: it takes everything drawn on the face before it, after the reading and the redrawing */
export const faceScale = (k: number, squash = 0, dy = 0): Acc => ({
  name: "faceScale", slots: [], key: `mmFaceScale|${k}|${squash}|${dy}`,
  face(f) {
    // (a squash in the same headLayer makes the head that share flatter and half that share wider: undone the same way;
    // dy = the whole face moved down that many face units, at its kept size: less chin under the mouth)
    const sx = 1 / (k * (1 + 0.5 * squash)), sy = 1 / (k * (1 - squash));
    if (sx === 1 && sy === 1 && dy === 0) return;
    const g = f.g, cv = g.canvas as HTMLCanvasElement, W = cv.width, H = cv.height;
    const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H;
    tmp.getContext("2d")!.drawImage(cv, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    g.translate(W / 2, H / 2 + dy * f.u * sy); g.scale(sx, sy); g.translate(-W / 2, -H / 2);
    g.drawImage(tmp, 0, 0); g.restore();
  },
});
