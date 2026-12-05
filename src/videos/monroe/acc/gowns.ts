// HER GOWNS, v2 "alluring" (Jay, 4 Dec 2026: "make her look alluring and sexy"). Three screen-star looks, each with
// bare shoulders and arms and a narrow waist over a fuller skirt, so the figure reads as an hourglass; nothing more
// revealing than she wore in her films, and nothing from the subway-grate scene.
//   halterBodice + gownSkirt(pleats)  the ivory halter dress: a V of gathered pleats up into a halter, a low back,
//                                     a full sunray-pleated skirt to the knee (the 1955 shape everyone knows)
//   strapless + gownSkirt(satin) + backBow + gloves (pink arms)  the pink satin gown: a straight strapless neckline,
//                                     a collar of diamonds, long gloves, a big bow at the back (1953)
//   sequinBodice + gownSkirt(sequins)  red sequins, her own colour: a halter, a long slim skirt, every sequin a spark
//                                     under the flashbulbs
// The skirts are the kit robe's 3D skirt (plumb, the legs never through), repainted and made fuller round the axis.
import * as THREE from "three";
import type { Acc, OutfitKit, P2, PartKit } from "../../group/kit/rig3d";
import { robe } from "../../../kit/acc/garb";
import { ring, hoopLine, disc, bend, WAIST } from "./wardrobe";

const hex = (col: string) => { const n = parseInt(col.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] as const; };
const shadeHex = (col: string, k: number) => { const [r, g, b] = hex(col); const f = (v: number) => Math.min(255, Math.max(0, Math.round(v * k))).toString(16).padStart(2, "0"); return `#${f(r)}${f(g)}${f(b)}`; };
const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

// ------------------------------------------------------------------------------------------------------ skirts
export type SkirtPaint = (g: CanvasRenderingContext2D, W: number, H: number) => void;
/** a 3D skirt: the kit robe's (to the knee or the ankle), its cloth repainted by `paint`, `full` times wider round
 *  the body's axis (1 = the robe's own) */
export const gownSkirt = (o: { col: string; len: "short" | "long"; full?: number; paint?: SkirtPaint; name: string }): Acc => {
  const r = robe({ col: o.col, band: o.col, sash: false, knot: false, skirt: o.len }), full = o.full ?? 1;
  return {
    ...r, name: o.name, slots: [], key: `mmGown|${o.name}|${r.key}|${full}`, outfit: undefined,
    build: (b: PartKit) => {
      const b2 = Object.create(b) as PartKit;
      let skirt: THREE.Mesh | null = null;
      b2.tex = (w, h, draw, key) => b.tex(w, h, (g) => { draw(g); if (o.paint) o.paint(g, w, h); }, `${key ?? ""}|${o.name}`);
      b2.solid = (on, geo, po) => { const m = b.solid(on, geo, po); if (on === "body" && po?.paint === "cloth") skirt = m; return m; };
      r.build!(b2);
      if (skirt && full !== 1) {
        // fuller: the cloth scaled out round the body's own axis. The robe lays its cloth in the figure's space with the
        // figure's place in it, so a plain scale would also push a figure that stands off the middle sideways: move
        // the mesh back by what the scale pushed the axis (the top row is that axis), every frame after the robe's hook
        const m = skirt as THREE.Mesh, base = m.updateMatrixWorld;
        m.scale.set(full, 1, full);
        m.updateMatrixWorld = function (force?: boolean) {
          base.call(m, force);
          const a = (m.geometry.getAttribute("position") as THREE.BufferAttribute).array, px = a[0] * (1 - full), pz = a[2] * (1 - full);
          if (Math.abs(m.position.x - px) > 1e-6 || Math.abs(m.position.z - pz) > 1e-6) { m.position.set(px, m.position.y, pz); THREE.Object3D.prototype.updateMatrixWorld.call(m, true); }
        };
      }
    },
  };
};
/** sunray pleats: fine light and shadow lines all round */
export const pleats = (col: string, shadow?: string): SkirtPaint => (g, W, H) => {
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  const n = 72;
  for (let i = 0; i < n; i++) {
    const x = (i / n) * W;
    g.fillStyle = shadow ?? shadeHex(col, 0.86); g.fillRect(x, 0, W * 0.0045, H);
    g.fillStyle = shadeHex(col, 1.05); g.fillRect(x + W * 0.0045, 0, W * 0.003, H);
  }
};
/** satin: broad soft lights down the front-left and the back, the sides deeper */
export const satin = (col: string): SkirtPaint => (g, W, H) => {
  g.fillStyle = col; g.fillRect(0, 0, W, H);
  const band = (x: number, w: number, c: string, a: number) => {
    const gr = g.createLinearGradient((x - w) * W, 0, (x + w) * W, 0);
    gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(0.5, c.replace("A", a.toFixed(3))); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect((x - w) * W, 0, 2 * w * W, H);
  };
  band(0.43, 0.05, "rgba(255,255,255,A)", 0.32); band(0.47, 0.012, "rgba(255,255,255,A)", 0.35); band(0.6, 0.04, "rgba(255,255,255,A)", 0.14);
  band(0.27, 0.06, "rgba(80,0,40,A)", 0.12); band(0.73, 0.06, "rgba(80,0,40,A)", 0.12);
  // a few soft folds
  g.strokeStyle = shadeHex(col, 0.88); g.lineWidth = W * 0.006;
  for (const u of [0.36, 0.52, 0.58, 0.66, 0.1, 0.9]) { g.beginPath(); g.moveTo(u * W, H * 0.25); g.lineTo((u + 0.008) * W, H); g.stroke(); }
};
/** sequins: a close scatter of lit and shadowed discs, a few white sparks */
export const sequins = (col: string, seed = 1955): SkirtPaint => (g, W, H) => {
  g.fillStyle = shadeHex(col, 0.92); g.fillRect(0, 0, W, H);
  const R = rnd(seed), step = W / 120, r = step * 0.42;
  for (let row = 0, y = 0; y < H + step; y += step * 0.86, row++) for (let x = (row % 2) * step / 2; x < W + step; x += step) {
    const v = R();
    g.fillStyle = v > 0.93 ? "#ffffff" : v > 0.62 ? shadeHex(col, 1.45) : v > 0.3 ? col : shadeHex(col, 0.72);
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};

// ------------------------------------------------------------------------------------------------------ bodices
const SKIN = "#f6dccb";
/** the waist pinched in for the eye: the sides of the dress shaded deeper, widest at the waist, gone at the bust and
 *  at the hip (the skirt takes over there) */
const contour = (c: OutfitKit, col: string, top: number, k = 0.7, a = 0.42) => {
  const P = c.P, g = c.g;
  for (const s of [-1, 1]) {
    const inner: P2[] = [], n = 14;
    for (let i = 0; i <= n; i++) { const t = lerpN(WAIST - 0.06, top, i / n), w = Math.sin(Math.PI * (i / n) ** 0.8); inner.push(P(s * (88 - 34 * w), t)); }
    g.globalAlpha = a; c.poly([...inner, P(s * 92, top), P(s * 92, WAIST - 0.06)], c.shade(col, k)); g.globalAlpha = 1;
  }
};
const lerpN = (p: number, q: number, t: number) => p + (q - p) * t;
/** THE IVORY HALTER: the dress up to under the arms, a low back, a V of gathered pleats rising into the halter */
export const halterBodice = (o: { col?: string; skin?: string; vee?: number } = {}): Acc => {
  const col = o.col ?? "#fbfaf7", skin = o.skin ?? SKIN, vee = o.vee ?? 0.635;
  return {
    name: "halterBodice", slots: ["coat"], key: ["mmHalter", col, skin, vee].join("|"),
    outfit(c: OutfitKit) {
      const P = c.P, ch = c.chin, pleat = "#cfd3dc", lit = "#ffffff";
      ring(c, 0, 1, skin);
      const half = (s: number): P2[] => [P(0, 0), P(s * 180, 0), P(s * 180, 0.45), P(s * 150, 0.48), P(s * 118, 0.585), P(s * 86, 0.66), P(s * 58, 0.705), P(s * 34, ch - 0.005), P(s * 17, ch + 0.06), P(s * 9, ch + 0.06), ...bend(P(s * 9, ch + 0.01), P(s * 4, vee + 0.04), P(0, vee), 6)];
      c.poly(half(1), col); c.poly(half(-1), col);
      // the pleats: from the waist, fanning up and in to the halter's straps
      for (let i = 1; i <= 7; i++) for (const s of [-1, 1]) {
        const a0 = s * i * 8.5, top = P(s * (8 + i * 1.6), ch + 0.03);
        const pts = [P(a0, WAIST + 0.025), ...bend(P(a0 * 0.98, 0.55), P(a0 * 0.62, 0.69), top, 7).slice(1)];
        c.line(pts, pleat, 3); c.line(pts.map(([x, y]) => [x + 3, y] as P2), lit, 2);
      }
      contour(c, "#9aa1b2", 0.66, 1, 0.3);
      // the waistband, and the dress's edge drawn along the skin
      ring(c, WAIST - 0.024, WAIST + 0.024, "#f3f3f1"); hoopLine(c, WAIST + 0.024, pleat, 2); hoopLine(c, WAIST - 0.024, pleat, 2);
      for (const s of [-1, 1]) c.line(half(s).slice(2), "#b9bfcc", 2.5);
    },
  };
};
/** THE PINK SATIN GOWN's top: strapless (a straight neckline with a soft dip), satin lights, a collar of diamonds */
export const strapless = (o: { col?: string; skin?: string; gem?: string } = {}): Acc => {
  const col = o.col ?? "#ea5e95", skin = o.skin ?? SKIN, gem = o.gem ?? "#ffffff";
  return {
    name: "strapless", slots: ["coat"], key: ["mmStrapless", col, skin, gem].join("|"),
    outfit(c: OutfitKit) {
      const P = c.P, ch = c.chin, g = c.g;
      ring(c, 0, 1, skin);
      const top = (az: number) => 0.655 + 0.022 * Math.exp(-(((Math.abs(az) - 16) / 12) ** 2)) - 0.012 * Math.exp(-((az / 6) ** 2));
      const edge: P2[] = []; for (let az = -180; az <= 180; az += 4) edge.push(P(az, top(az)));
      c.poly([P(-180, 0), ...edge, P(180, 0)], col);
      // satin: a long light down the front-left, deeper sides, the princess seams
      for (const [az, w, a, cl] of [[-26, 14, 0.24, "#ffffff"], [-22, 4, 0.3, "#ffffff"], [70, 30, 0.12, "#5a0a30"], [-70, 30, 0.12, "#5a0a30"]] as [number, number, number, string][]) {
        g.globalAlpha = a; c.poly([P(az - w / 2, top(az) - 0.004), P(az + w / 2, top(az) - 0.004), P(az + w / 2, 0.02), P(az - w / 2, 0.02)], cl); g.globalAlpha = 1;
      }
      contour(c, col, 0.64);
      for (const s of [-1, 1]) c.line(bend(P(s * 22, top(s * 22) - 0.01), P(s * 12, 0.5), P(s * 14, WAIST - 0.05), 8), c.shade(col, 0.85), 2.5);
      c.line(edge, c.shade(col, 0.7), 2.5);
      // the necklace: a collar of stones round the base of the neck, a drop in the middle
      for (let az = -38; az <= 38; az += 5.5) { const t = ch - 0.03 - 0.028 * Math.cos((az / 38) * (Math.PI / 2)); disc(c, az, t, 0.0078, gem, "#8fb6e0", 2); }
      disc(c, 0, ch - 0.088, 0.012, gem, "#8fb6e0", 2.5);
    },
  };
};
/** RED SEQUINS: a halter to the neck (a short V), the whole dress sequinned */
export const sequinBodice = (o: { col?: string; skin?: string } = {}): Acc => {
  const col = o.col ?? "#c8152f", skin = o.skin ?? SKIN;
  return {
    name: "sequinBodice", slots: ["coat"], key: ["mmSequin", col, skin].join("|"),
    outfit(c: OutfitKit) {
      const P = c.P, ch = c.chin, g = c.g, R = rnd(53);
      ring(c, 0, 1, skin);
      const half = (s: number): P2[] => [P(0, 0), P(s * 180, 0), P(s * 180, 0.46), P(s * 140, 0.52), P(s * 104, 0.62), P(s * 74, 0.69), P(s * 44, ch - 0.01), P(s * 22, ch + 0.06), P(s * 11, ch + 0.06), ...bend(P(s * 11, ch + 0.01), P(s * 5, 0.7), P(0, 0.675), 5)];
      const shape = [...half(-1), ...half(1).reverse()];
      c.poly(half(1), c.shade(col, 0.92)); c.poly(half(-1), c.shade(col, 0.92));
      // the sequins, clipped to the dress
      g.save(); g.beginPath(); shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      for (let t = 0.0; t < 0.86; t += 0.012) for (let az = -180 + (Math.round(t / 0.012) % 2) * 2.4; az < 180; az += 4.8) {
        const v = R(), cl = v > 0.94 ? "#ffffff" : v > 0.62 ? c.shade(col, 1.5) : v > 0.3 ? col : c.shade(col, 0.7);
        disc(c, az, t, 0.0042, cl);
      }
      g.restore();
      contour(c, col, 0.68, 0.45, 0.4);
      for (const s of [-1, 1]) c.line(half(s).slice(2), c.shade(col, 0.6), 2.5);
      hoopLine(c, WAIST, c.shade(col, 0.75), 2);
    },
  };
};

// ------------------------------------------------------------------------------------------------------ the bow
/** THE BIG BOW at the back of the waist (the pink gown): a knot, two loops tipped up and out, two tails down the skirt */
export const backBow = (o: { col: string }): Acc => ({
  name: "backBow", slots: [], key: `mmBow|${o.col}`,
  build(b: PartKit) {
    const col = o.col, ink = 0.0062, y = b.Ht * WAIST + 0.005, z = -(b.rb * 1.14 + 0.03);
    const knot = b.solid("body", new THREE.SphereGeometry(1, 18, 12).scale(0.034, 0.03, 0.022), { col, ink }); knot.position.set(0, y, z - 0.012);
    for (const s of [-1, 1]) {
      const loop = b.solid("body", new THREE.SphereGeometry(1, 22, 14).scale(0.082, 0.05, 0.026), { col, ink });
      loop.position.set(s * 0.078, y + 0.016, z - 0.002); loop.rotation.set(0, s * 0.35, s * 0.32);
      const tail = new THREE.BoxGeometry(0.046, 0.2, 0.012).translate(0, -0.1, 0);
      const tm = b.solid("body", tail, { col: shadeHex(col, 0.95), ink }); tm.position.set(s * 0.03, y - 0.01, z - 0.004); tm.rotation.set(-0.2, 0, s * 0.16);
    }
  },
});

/** THE KOREA DRESS (Feb 1954): a plum-purple sequin cocktail dress, a straight-cut sweetheart top on two thin straps
 *  (the strapless top's neckline, sequinned like sequinBodice, plus the straps up over the shoulders) */
export const strapSequinBodice = (o: { col?: string; skin?: string } = {}): Acc => {
  const col = o.col ?? "#6e2a63", skin = o.skin ?? SKIN;
  return {
    name: "strapSequinBodice", slots: ["coat"], key: ["mmStrapSeq", col, skin].join("|"),
    outfit(c: OutfitKit) {
      const P = c.P, ch = c.chin, g = c.g, R = rnd(54);
      ring(c, 0, 1, skin);
      const top = (az: number) => 0.645 + 0.026 * Math.exp(-(((Math.abs(az) - 18) / 12) ** 2)) - 0.016 * Math.exp(-((az / 6) ** 2));
      const edge: P2[] = []; for (let az = -180; az <= 180; az += 4) edge.push(P(az, top(az)));
      const shape = [P(-180, 0), ...edge, P(180, 0)];
      c.poly(shape, c.shade(col, 0.92));
      g.save(); g.beginPath(); shape.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
      for (let t = 0.0; t < 0.7; t += 0.012) for (let az = -180 + (Math.round(t / 0.012) % 2) * 2.4; az < 180; az += 4.8) {
        const v = R(), cl = v > 0.94 ? "#ffffff" : v > 0.62 ? c.shade(col, 1.6) : v > 0.3 ? col : c.shade(col, 0.7);
        disc(c, az, t, 0.0042, cl);
      }
      g.restore();
      contour(c, col, 0.62);
      c.line(edge, c.shade(col, 0.6), 2.5);
      // the two thin straps: from the top's peaks up over the shoulders to the back
      for (const s of [-1, 1]) { c.line([P(s * 20, top(s * 20) - 0.004), P(s * 24, (top(20) + ch) / 2), P(s * 30, ch + 0.02), P(s * 150, ch + 0.02), P(s * 160, top(160))], c.shade(col, 0.8), 5); }
      hoopLine(c, WAIST, c.shade(col, 0.75), 2);
    },
  };
};
