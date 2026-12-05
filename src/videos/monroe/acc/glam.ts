// HER FACE, v2: "more alluring" (Jay, 4 Dec 2026: "she is not charming enough ... make her look alluring and sexy").
// The v1 Marilyn face read sleepy: small dark eyes under flat heavy lids, and a small lopsided red mouth lost in a big
// white face. v2 keeps the house head (round, white, black ink, a drawn face) and redraws the features bigger and
// softer, the 1950s screen-glamour way:
//   glamEyes(o)  big almond eyes, the outer corner lifted (a cat-eye), a large glossy blue iris with two lights, a
//                heavy but arched lid line that sweeps into a wing, four long curled lashes and a lower lash line,
//                a soft rose shadow on the lid. Shut eyes: a happy arc with lashes, or a lowered "sultry" curve
//                with the lashes down (the kiss, the slow blink). o.wink = the side drawn shut (a swap figure)
//   glamLips(o)  full red lips, never smaller than ~16 % of the face, centred: a closed mouth becomes softly parted
//                lips with a sliver of teeth when it smiles (her signature); an open mouth (talking, laughing) gets
//                full lips round whatever the rig drew; two-tone red, a crisp line, gloss on both lips
//   blush(o)     soft round rose on the apples of the cheeks
// Everything is read off the rig's own drawing (blink, gaze, the talking mouth), as in face.ts, so the acting and the
// lip-sync keep working. Units: u = 1 % of the head's width from the middle of the eye line, x screen right, y down.
import type { Acc, FaceKit, P2 } from "../../group/kit/rig3d";
import { RIG, wipe, clipTo, trace, blinkGaze, box } from "./face";

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const rad = (d: number) => (d * Math.PI) / 180;
export const hex = (col: string) => { const n = parseInt(col.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const; };
export const rgba = (col: string, a: number) => { const [r, g, b] = hex(col); return `rgba(${r},${g},${b},${a.toFixed(3)})`; };
export const shadeHex = (col: string, k: number) => { const [r, g, b] = hex(col); const f = (v: number) => clamp(Math.round(v * k), 0, 255).toString(16).padStart(2, "0"); return `#${f(r)}${f(g)}${f(b)}`; };

/** a tapered band along a polyline: w0 wide at its start, w1 at its end (u) */
export const taper = (pts: P2[], w0: number, w1: number, pw = 1): P2[] => {
  const n = pts.length, up: P2[] = [], dn: P2[] = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = lerp(w0, w1, Math.pow(i / (n - 1), pw)) / 2, nx = -dy / l, ny = dx / l;
    up.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); dn.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
  }
  return [...up, ...dn.reverse()];
};
/** a point along a polyline at share t of its points */
export const along = (pts: P2[], t: number): P2 => {
  const k = clamp(t, 0, 1) * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(k)), f = k - i;
  return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)];
};
export const quad = (a: P2, c: P2, b: P2, n = 16): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * c[0] + t * t * b[0], s * s * a[1] + 2 * s * t * c[1] + t * t * b[1]] as P2; });

// ------------------------------------------------------------------------------------------------------- eyes
/** open = how far the lid has risen 0..1; tilt = the lid's slope (deg, + = a hard look); low = the lower lid (1 = at
 *  rest, smaller = pushed up by a smile); shut = drawn shut as a happy arc ("smile") or a lowered curve ("down") */
type GlamSet = { open: number; tilt?: number; low?: number; shut?: "smile" | "down" };
const GLAM: Record<string, GlamSet> = {
  smile: { open: 0.62, low: 0.72 }, lick: { open: 0.66, low: 0.8 }, neutral: { open: 0.56 },
  sad: { open: 0.46, tilt: -8, low: 1.1 }, focus: { open: 0.4, tilt: -3 },
  smug: { open: 0.42, tilt: 3, low: 0.78 }, stern: { open: 0.46, tilt: 8 }, huff: { open: 0.46, tilt: 9 }, rage: { open: 0.44, tilt: 12 }, scheming: { open: 0.38, tilt: 8, low: 0.8 },
  deadpan: { open: 0.3 }, cool: { open: 0.36, tilt: 2, low: 0.82 }, hush: { open: 0.36, tilt: 2, low: 0.82 }, speechless: { open: 0.86 },
  relief: { open: 0, shut: "smile" }, relief_open: { open: 0, shut: "smile" }, grin: { open: 0, shut: "smile" }, happy: { open: 0, shut: "smile" }, smile_closed: { open: 0, shut: "smile" },
  laughcry: { open: 0, shut: "smile" }, sleep: { open: 0, shut: "down" }, sigh: { open: 0, shut: "down" }, whistle: { open: 0, shut: "down" }, gloom: { open: 0, shut: "down" },
};

export type GlamEyesO = {
  /** the iris colour (her blue) */ iris?: string;
  /** the lid shadow (a soft rose); null = none */ shadow?: string | null;
  /** size of the whole eye against the v2 default (1) */ size?: number;
  /** lash length factor (1) and count (4) */ lash?: number; lashes?: number;
  /** the side drawn shut in a happy arc whatever the expression: +1 = her left (screen right), -1 = her right */
  wink?: 1 | -1 | 0;
  /** how far in from the rig's eye positions the eyes sit (u) and how far down */ inset?: number; down?: number;
  /** the wing at the lid's outer end (true), and how far the outer corner is lifted (u, 2.8: a cat-eye; ~1 rounder) */
  wing?: boolean; lift?: number;
};

const drawGlamEye = (f: FaceKit, x: number, y: number, s: number, E: GlamSet, lid: number, gaze: number, o: Required<GlamEyesO>) => {
  const INK = f.INK, PEN = f.PEN, k = o.size, g = f.g;
  let open = E.open;
  if (lid >= 1) open = 0; else if (lid > 0) open = Math.min(open, 0.48) * 0.55;
  const tilt = -s * (E.tilt ?? 0), hw = 9.4 * k;
  const rot = (p: P2): P2 => { const a = rad(tilt), c = Math.cos(a), sn = Math.sin(a), dx = p[0] - x, dy = p[1] - y; return [x + dx * c - dy * sn, y + dx * sn + dy * c]; };
  const R = (a: P2[]) => a.map(rot);
  const lashFan = (base: P2[], ts: number[], lens: number[], angs: number[], w: number, dir: 1 | -1) => {
    ts.forEach((t, i) => {
      const p = along(base, t), L = lens[i] * o.lash * k, a = rad(angs[i]);
      // a lash curls: out from the lid, then bending further outward
      const tip: P2 = [p[0] + s * Math.sin(a) * L, p[1] - dir * Math.cos(a) * L], mid: P2 = [p[0] + s * Math.sin(a) * L * 0.28, p[1] - dir * Math.cos(a) * L * 0.62];
      f.fill(R(taper(quad(p, mid, tip, 8), w, 0.12)), INK, 0);
    });
  };
  const shadowBand = (curve: P2[], h: number, a0: number) => {
    if (!o.shadow) return;
    const top = curve.map(([px, py], i): P2 => [px, py - h * Math.sin((Math.PI * i) / (curve.length - 1)) - 0.6]);
    const [, ya] = f.px(x, y - h - 4), [, yb] = f.px(x, y + 1.5), gr = g.createLinearGradient(0, yb, 0, ya);
    gr.addColorStop(0, rgba(o.shadow, a0)); gr.addColorStop(0.55, rgba(o.shadow, a0 * 0.55)); gr.addColorStop(1, rgba(o.shadow, 0));
    g.save(); trace(f, R([...curve, ...top.reverse()])); g.fillStyle = gr; g.fill(); g.restore();
  };
  const shut = E.shut ?? (open < 0.12 ? (lid >= 1 ? "down" : "down") : null);
  if (o.wink === s || shut) {
    const kind = o.wink === s ? "smile" : shut!;
    if (kind === "smile") {
      // delight: an arc up, the lashes flicking up and out from its outer end
      const pts = quad([x - s * hw * 0.92, y + 2.2], [x + s * 0.4, y - 5.6], [x + s * hw * 0.95, y + 1.0], 18);
      shadowBand(pts, 3.2 * k, 0.32);
      f.fill(R(taper(pts, PEN * 0.8, PEN * 1.25, 1.4)), INK, 0);
      lashFan(pts, [0.82, 0.92, 1.0], [2.6, 3.4, 3.9], [38, 58, 76], PEN * 0.9, 1);
    } else {
      // the slow, sultry shut: the lid curve hangs, its lashes point down and out, the rose shadow over it
      const pts = quad([x - s * hw * 0.94, y + 0.2], [x + s * 0.2, y + 6.6], [x + s * hw * 0.98, y - 0.8], 18);
      shadowBand(pts, 5.4 * k, 0.5);
      f.fill(R(taper(pts, PEN * 0.75, PEN * 1.3, 1.3)), INK, 0);
      lashFan(pts, [0.56, 0.68, 0.8, 0.92, 1.0], [2.2, 2.8, 3.3, 3.8, 3.6], [150, 140, 128, 112, 92], PEN * 0.8, 1);
    }
    return;
  }
  // the almond: inner corner low, outer corner lifted
  const I: P2 = [x - s * hw, y + 1.0], O: P2 = [x + s * hw, y + 1.0 - o.lift], ym = (I[1] + O[1]) / 2;
  const hU = lerp(1.6, 10.4, open) * k, hL = 4.6 * (E.low ?? 1) * k;
  const upper = quad(I, [x - s * 0.9, ym - 2 * hU], O, 20), lower = quad(I, [x + s * 1.2, ym + 2 * hL], O, 20);
  const eye = R([...upper, ...lower.slice().reverse()]);
  shadowBand(upper, 4.6 * k, 0.5);
  clipTo(f, eye, () => {
    g.fillStyle = "#ffffff"; trace(f, eye); g.fill();
    // the iris, its ring, the pupil and the lights; a soft shade under the upper lid
    const ix = x + s * 0.4 + gaze * 2.4, iy = y + 0.6, rx = 6.3 * k, ry = 6.7 * k, [cx, cy] = f.px(ix, iy);
    f.fill(f.arc(ix, iy, rx, ry), INK, 0);
    const [r0, g0, b0] = hex(o.iris), gr = g.createLinearGradient(cx, cy - ry * f.u, cx, cy + ry * f.u);
    gr.addColorStop(0, `rgb(${Math.round(r0 * 0.5)},${Math.round(g0 * 0.5)},${Math.round(b0 * 0.55)})`);
    gr.addColorStop(0.55, `rgb(${r0},${g0},${b0})`);
    gr.addColorStop(1, `rgb(${Math.min(255, Math.round(r0 * 1.32 + 30))},${Math.min(255, Math.round(g0 * 1.25 + 30))},${Math.min(255, Math.round(b0 * 1.12 + 20))})`);
    g.save(); trace(f, f.arc(ix, iy, rx - 1.0, ry - 1.0)); g.fillStyle = gr; g.fill(); g.restore();
    f.fill(f.arc(ix, iy + 0.3, rx * 0.42, ry * 0.42), INK, 0);
    f.line(R(upper.map(([px, py]): P2 => [px, py + 1.6])), 2.6, "rgba(70,60,110,0.22)");
    const m = Math.min(rx, ry);
    f.fill(f.arc(ix - 0.34 * rx, iy - 0.3 * ry, 0.34 * m, 0.3 * m), "#ffffff", 0);
    f.fill(f.arc(ix + 0.38 * rx, iy + 0.34 * ry, 0.14 * m, 0.14 * m), "#ffffff", 0);
    f.fill(f.arc(ix + 0.05 * rx, iy + 0.52 * ry, 0.08 * m, 0.08 * m), "rgba(255,255,255,0.8)", 0);
  });
  // the lower lash line on the outer part, two small lashes at its end
  // (every curve here runs from the inner corner to the outer one, on both sides)
  const lowOut = lower.filter((_, i) => i >= 8);
  f.fill(R(taper(lowOut, PEN * 0.18, PEN * 0.5)), INK, 0);
  lashFan(lower, [0.84, 0.95], [1.5, 2.0], [128, 116], PEN * 0.42, -1 as 1 | -1);
  // the lid line: heavier toward the outer end, sweeping on into the wing
  f.fill(R(taper(upper, PEN * 0.72, PEN * 1.45)), INK, 0);
  if (o.wing) {
    const wing = quad(O, [O[0] + s * 2.6 * k, O[1] - 0.9 * k], [O[0] + s * 4.9 * k, O[1] - 3.3 * k], 8);
    f.fill(R(taper(wing, PEN * 1.4, 0.15)), INK, 0);
  }
  // the lashes: four long ones on the outer half, curling up and out, the outermost longest
  const n = o.lashes, ts = Array.from({ length: n }, (_, i) => lerp(0.56, 0.95, n === 1 ? 1 : i / (n - 1)));
  const lens = ts.map((_, i) => lerp(3.3, 5.6, n === 1 ? 1 : i / (n - 1))), angs = ts.map((_, i) => lerp(20, 64, n === 1 ? 1 : i / (n - 1)));
  lashFan(upper, ts, lens, angs, PEN * 0.95, 1);
};

/** HER EYES, v2 (see the head of this file). Ring eyes (shock), squeezed eyes (laugh) and spirals keep the rig's own */
export const glamEyes = (o: GlamEyesO = {}): Acc => {
  const O: Required<GlamEyesO> = { iris: o.iris ?? "#4f86d6", shadow: o.shadow === undefined ? "#d9879d" : o.shadow, size: o.size ?? 1.24, lash: o.lash ?? 1.12, lashes: o.lashes ?? 4, wink: o.wink ?? 0, inset: o.inset ?? 0.2, down: o.down ?? 2.4, wing: o.wing ?? true, lift: o.lift ?? 2.8 };
  return {
    name: "glamEyes", slots: [], key: `mmGlamEyes|${JSON.stringify(O)}`,
    face(f) {
      if (f.lens) return;
      const E = GLAM[f.expr as string];
      if (!E) return;
      const kind = RIG[f.expr as string] ?? "shut";
      for (const s of [-1, 1]) {
        const x = s * f.sp, { lid, gaze } = blinkGaze(f, s, kind);
        wipe(f, box(x - 12, -9.4, x + 12, 8.6));
        drawGlamEye(f, x - s * O.inset, O.down, s, E, lid, gaze, O);
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- lips
export type GlamLipO = { col?: string; deep?: string; up?: number; low?: number; minW?: number; gloss?: number; teeth?: boolean };
/** HER LIPS, v2 (see the head of this file) */
export const glamLips = (o: GlamLipO = {}): Acc => {
  const col = o.col ?? "#d0202f", deep = o.deep ?? "#5a0a16", up = o.up ?? 3.3, low = o.low ?? 4.7, minW = o.minW ?? 8.2, gloss = o.gloss ?? 0.85, teeth = o.teeth ?? true;
  return {
    name: "glamLips", slots: [], key: `mmGlamLips|${col}|${deep}|${up}|${low}|${minW}|${gloss}|${teeth}`,
    face(f) {
      const g = f.g, u = f.u, [mx, my] = f.mouth;
      const X0 = -28, X1 = 28, Y0 = my - 10, Y1 = my + 17;
      const [pxa, pya] = f.px(X0, Y0), [pxb, pyb] = f.px(X1, Y1);
      const PX = Math.round(pxa), PY = Math.round(pya), W = Math.round(pxb - pxa), H = Math.round(pyb - pya);
      const d = g.getImageData(PX, PY, W, H).data;
      const top = new Float64Array(W).fill(NaN), bot = new Float64Array(W).fill(NaN);
      let xl = W, xr = -1, ext = 0;
      for (let xx = 0; xx < W; xx++) for (let yy = 0; yy < H; yy++) {
        const k = (yy * W + xx) * 4;
        if (d[k + 3] < 140) continue;
        const lum = d[k] + d[k + 1] + d[k + 2];
        if (lum > 600 && d[k + 3] < 250) continue;
        if (isNaN(top[xx])) top[xx] = yy;
        bot[xx] = yy;
        if (xx < xl) xl = xx; if (xx > xr) xr = xx;
      }
      if (xr < 0) return;
      // a line or an opening: the median count of drawn pixels per column (a smirk's hooked end does not count)
      const counts: number[] = [];
      for (let xx = xl; xx <= xr; xx++) {
        if (isNaN(top[xx])) continue;
        ext = Math.max(ext, bot[xx] - top[xx]);
        let n = 0; for (let yy = top[xx]; yy <= bot[xx]; yy++) { const k = (yy * W + xx) * 4; if (d[k + 3] >= 140) n++; }
        counts.push(n);
      }
      counts.sort((p, q) => p - q);
      const med = counts.length ? counts[Math.floor(counts.length / 2)] : 0;
      // fill the columns with nothing drawn (between the ends of an open smile's arc) from their neighbours
      for (let xx = xl; xx <= xr; xx++) if (isNaN(top[xx])) { let a = xx - 1; while (a > xl && isNaN(top[a])) a--; let b = xx + 1; while (b < xr && isNaN(top[b])) b++; top[xx] = (top[a] + top[b]) / 2; bot[xx] = (bot[a] + bot[b]) / 2; }
      const closed = med <= f.PEN * u * 1.4;
      const inkC = (xl + xr) / 2, inkHW = Math.max(1, (xr - xl) / 2), hwN = Math.max(inkHW, minW * u);
      // the new middle: a closed mouth is redrawn, centred within 2u of the face's middle; an open one stays put
      const face0 = (mx - X0) * u, cN = closed ? clamp(inkC, face0 - 2.2 * u, face0 + 2.2 * u) : inkC;
      const src = (xn: number) => clamp(inkC + ((xn - cN) / hwN) * inkHW, xl, xr);
      const seamAt = (xn: number) => { const c = Math.round(src(xn)); return (top[c] + bot[c]) / 2; };
      const upperE: P2[] = [], lowerE: P2[] = [], seam: P2[] = [];
      for (let xn = Math.floor(cN - hwN); xn <= Math.ceil(cN + hwN); xn++) {
        const t = clamp((xn - cN) / hwN, -1, 1), body = Math.pow(Math.max(0, 1 - t * t), 0.5), body2 = Math.pow(Math.max(0, 1 - t * t), 0.62);
        const bow = 1 + 0.26 * Math.exp(-(((Math.abs(t) - 0.34) / 0.17) ** 2)) - 0.46 * Math.exp(-((t / 0.12) ** 2));
        const c = Math.round(src(xn)), yt = closed ? seamAt(xn) - 0.45 * u : top[c], yb = closed ? seamAt(xn) + 0.45 * u : bot[c];
        upperE.push([PX + xn, PY + yt - up * u * body * bow]);
        lowerE.push([PX + xn, PY + yb + low * u * body2]);
        seam.push([PX + xn, PY + seamAt(xn)]);
      }
      const path = (pts: P2[], close = true) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); if (close) g.closePath(); };
      if (closed) {
        // wipe the rig's line, then lay the lips and draw the seam (and the sliver of teeth when it smiles)
        g.save(); g.globalCompositeOperation = "destination-out"; g.fillStyle = "#000"; g.fillRect(PX + xl - 2, PY + Math.min(...Array.from(top).filter((v) => !isNaN(v))) - 2, xr - xl + 4, ext + 6); g.restore();
      }
      g.save(); g.globalCompositeOperation = closed ? "source-over" : "destination-over";
      const yMid = PY + (closed ? seamAt(cN) : (top[Math.round(inkC)] + bot[Math.round(inkC)]) / 2);
      const grd = g.createLinearGradient(0, yMid - up * u, 0, yMid + low * u);
      grd.addColorStop(0, shadeHex(col, 0.8)); grd.addColorStop(0.45, shadeHex(col, 0.86)); grd.addColorStop(0.55, col); grd.addColorStop(1, shadeHex(col, 1.08));
      path([...upperE, ...lowerE.slice().reverse()]); g.fillStyle = grd; g.fill();
      g.lineWidth = 0.55 * u; g.strokeStyle = deep; g.lineJoin = "round"; g.stroke();
      g.restore();
      if (closed) {
        const smile = seamAt(cN) - (seamAt(cN - hwN * 0.85) + seamAt(cN + hwN * 0.85)) / 2;
        if (teeth && smile > 0.5 * u) {
          const tb: P2[] = [], te: P2[] = [];
          for (let i = 0; i <= 20; i++) { const t = lerp(-0.58, 0.58, i / 20), xn = cN + t * hwN, sy = PY + seamAt(xn), th = 1.35 * u * Math.pow(1 - (t / 0.58) ** 2, 0.6); tb.push([PX + xn, sy - 0.2 * u]); te.push([PX + xn, sy + th]); }
          path([...tb, ...te.reverse()]); g.fillStyle = "#fbfaf7"; g.fill();
        }
        path(seam, false); g.lineWidth = 0.95 * u; g.strokeStyle = deep; g.lineCap = "round"; g.stroke();
      } else {
        // the black of an open mouth becomes the deep red
        const im2 = g.getImageData(PX, PY, W, H), e = im2.data, [dr, dg, db] = hex(deep);
        for (let k = 0; k < e.length; k += 4) {
          if (e[k + 3] < 60) continue;
          const lum = e[k] + e[k + 1] + e[k + 2];
          if (lum < 200) { const a = 1 - lum / 200; e[k] = Math.round(lerp(e[k], dr, a)); e[k + 1] = Math.round(lerp(e[k + 1], dg, a)); e[k + 2] = Math.round(lerp(e[k + 2], db, a)); }
        }
        g.putImageData(im2, PX, PY);
      }
      // gloss: a soft light on the lower lip left of the middle, a smaller one on the upper lip
      if (gloss > 0) {
        const spot = (lx: number, ly: number, rr: number, a: number, sq: number) => {
          const gr = g.createRadialGradient(lx, ly, 0, lx, ly, rr);
          gr.addColorStop(0, `rgba(255,255,255,${(0.95 * a).toFixed(3)})`); gr.addColorStop(0.45, `rgba(255,255,255,${(0.7 * a).toFixed(3)})`); gr.addColorStop(1, "rgba(255,255,255,0)");
          g.save(); g.translate(lx, ly); g.scale(1, sq); g.translate(-lx, -ly); g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, rr, 0, 7); g.fill(); g.restore();
        };
        const lowMid = lowerE[Math.round(lowerE.length * 0.4)], upMid = upperE[Math.round(upperE.length * 0.3)];
        spot(lowMid[0], lowMid[1] - low * u * 0.42, hwN * 0.27, gloss, 0.42);
        spot(upMid[0], upMid[1] + up * u * 0.45, hwN * 0.12, gloss * 0.7, 0.5);
      }
    },
  };
};

// ------------------------------------------------------------------------------------------------------- blush
/** soft rose on the apples of the cheeks, below and outside the eyes */
export const blush = (o: { col?: string; k?: number; x?: number; y?: number } = {}): Acc => {
  const col = o.col ?? "#f07c90", k = o.k ?? 0.42, dx = o.x ?? 3.2, y = o.y ?? 11.2;
  return {
    name: "glamBlush", slots: [], key: `mmBlush|${col}|${k}|${dx}|${y}`,
    face(f) {
      const g = f.g;
      for (const s of [-1, 1]) {
        const [cx, cy] = f.px(s * (f.sp + dx), y), rr = 8.6 * f.u, gr = g.createRadialGradient(cx, cy, 0, cx, cy, rr);
        gr.addColorStop(0, rgba(col, k)); gr.addColorStop(0.55, rgba(col, k * 0.55)); gr.addColorStop(1, rgba(col, 0));
        g.save(); g.translate(cx, cy); g.scale(1, 0.62); g.translate(-cx, -cy); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.restore();
      }
    },
  };
};
