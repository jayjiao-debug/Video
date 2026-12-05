// HER CLOTHES in 采访玛丽莲·梦露的一天 (design, gate 1, 4 Dec 2026): what she wears in each year, painted on the body's
// wrap (OutfitKit: az = degrees round the body, 0 = the front; t = height, 0 = the body's bottom .. 1 = its top), the
// knee-length lower half in 3D from the kit robe's skirt (its cloth hangs plumb and the legs never come through).
// High necklines only, nothing tight: the glamour is in the face, the hair and the light, never in the body.
//   coatBase(col)  the kit robe as the 3D lower half (to the knee) of a coat or a dress; paint over it
//   trench(o)      NEW YORK 1955, incognito: a belted beige trench coat, double-breasted, notched lapels, a dark
//                  turtleneck in the V
import type { Acc, OutfitKit, P2 } from "../../group/kit/rig3d";
import { robe } from "../../../kit/acc/garb";

export const ring = (c: OutfitKit, t0: number, t1: number, col: string) => c.poly([c.P(-180, t1), c.P(180, t1), c.P(180, t0), c.P(-180, t0)], col);
export const hoopLine = (c: OutfitKit, t: number, col: string, lw: number) => c.line([c.P(-180, t), c.P(180, t)], col, lw);
export const disc = (c: OutfitKit, az: number, t: number, rm: number, col: string, stroke?: string, lw = 4) => {
  const [x, y] = c.P(az, t), rx = (c.az(rm, t) / 360) * c.W, ry = rm * c.pxUp(t), g = c.g;
  for (const dx of [0, -c.W, c.W]) {
    if (x + dx + rx < 0 || x + dx - rx > c.W) continue;
    g.beginPath(); g.ellipse(x + dx, y, rx, ry, 0, 0, 7); g.fillStyle = col; g.fill();
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
  }
};
export const bend = (a: P2, k: P2, b: P2, n = 10): P2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, s = 1 - t; return [s * s * a[0] + 2 * s * t * k[0] + t * t * b[0], s * s * a[1] + 2 * s * t * k[1] + t * t * b[1]] as P2; });
/** where the kit robe's sash sits: its skirt takes over just below it */
export const WAIST = 0.385;

/** the kit robe as the 3D lower half of a coat or a dress, to the knee (its own painting is covered by the garment
 *  painted after it; its skirt keeps a seam line down the front, right of the middle: a coat's opening) */
export const coatBase = (col: string): Acc => robe({ col, band: col, sash: false, knot: false, skirt: "short" });

export type TrenchO = { col?: string; inner?: string; button?: string; belt?: string };
/** THE TRENCH COAT (see the head of this file). Goes after coatBase(col) */
export const trench = (o: TrenchO = {}): Acc => {
  const col = o.col ?? "#cdb38b", inner = o.inner ?? "#2c2b35", btn = o.button ?? "#5b4636";
  return {
    name: "trench", slots: [], key: ["mmTrench", col, inner, btn, o.belt ?? ""].join("|"),
    outfit(c) {
      const P = c.P, ch = c.chin, ink = c.shade(col, 0.42), belt = o.belt ?? c.shade(col, 0.88), seam = c.shade(col, 0.76);
      ring(c, 0, 1, col);
      // folds: the back pleat and a soft fold each side
      for (const az of [-150, -112, 112, 150, 180]) c.line([P(az, 0.86), P(az + 1.5, WAIST + 0.05)], seam, 5);
      // the turtleneck in the V of the lapels, up to the chin
      c.poly([P(-17, 1), P(17, 1), P(15, ch - 0.06), P(0, 0.6), P(-15, ch - 0.06)], inner);
      c.line([P(-10, ch - 0.02), P(10, ch - 0.02)], c.shade(inner, 1.6), 4);
      // the collar and the notched lapels, each side
      for (const s of [-1, 1]) {
        const lapel: P2[] = [P(s * 16, 1), P(s * 34, ch + 0.02), P(s * 31, ch - 0.07), P(s * 37, ch - 0.1), ...bend(P(s * 37, ch - 0.1), P(s * 30, 0.66), P(s * 3, 0.585), 8), P(s * 14, ch - 0.06)];
        c.poly(lapel, c.shade(col, 1.04), ink, 5);
        c.line([P(s * 31, ch - 0.07), P(s * 23, ch - 0.035)], ink, 4);
      }
      // the storm flap over her right shoulder
      c.line([P(-38, 0.86), P(-44, 0.72), P(-24, 0.68)], seam, 5);
      // double-breasted: two rows of three buttons above the belt
      for (const s of [-1, 1]) for (const t of [0.555, 0.485, 0.42]) disc(c, s * 12, t, 0.0115, btn, c.shade(btn, 0.5), 3);
      // the belt, tied, its buckle a little off the middle
      const h = 0.03;
      ring(c, WAIST - h, WAIST + h, belt); hoopLine(c, WAIST + h, ink, 4); hoopLine(c, WAIST - h, ink, 4);
      const a = c.az(0.028, WAIST);
      c.poly([P(-10 - a, WAIST + 0.048), P(-10 + a, WAIST + 0.048), P(-10 + a, WAIST - 0.048), P(-10 - a, WAIST - 0.048)], "#6b5440", c.shade("#6b5440", 0.5), 4);
      c.poly([P(-10 - a * 0.45, WAIST + 0.022), P(-10 + a * 0.45, WAIST + 0.022), P(-10 + a * 0.45, WAIST - 0.022), P(-10 - a * 0.45, WAIST - 0.022)], belt);
      // epaulettes on the shoulders
      for (const s of [-1, 1]) c.poly([P(s * 62, 0.985), P(s * 92, 0.985), P(s * 92, 0.945), P(s * 62, 0.945)], c.shade(col, 0.95), ink, 3);
    },
  };
};

// ------------------------------------------------------------------------------------------------------- the years
/** a 3D skirt to the knee alone (the kit robe's skirt without its painted robe): under a garment painted on the body,
 *  or under the look's own top. Its cloth keeps the robe's seam line down the front (a pleat) */
export const skirt3d = (col: string, name = "skirt3d", len: "short" | "long" = "short"): Acc => {
  const r = robe({ col, band: col, sash: false, knot: false, skirt: len });
  return { ...r, name, slots: [], key: "mmSkirt|" + r.key, outfit: undefined };
};

/** THE FACTORY, 1944: denim overalls (a bib with a pocket, straps that cross at the back, brass buttons) over a pale
 *  work shirt; the trousers are the look's own (bottom "jeans" in the denim) */
export const overalls = (o: { denim?: string; shirt?: string; stitch?: string; brass?: string } = {}): Acc => {
  const denim = o.denim ?? "#4f6f9a", shirt = o.shirt ?? "#e9e2d0", stitch = o.stitch ?? "#d8a75e", brass = o.brass ?? "#c99a3c";
  return {
    name: "overalls", slots: ["coat"], key: ["mmOveralls", denim, shirt, stitch, brass].join("|"),
    outfit(c) {
      const P = c.P, ch = c.chin, ink = c.shade(denim, 0.45), shInk = c.shade(shirt, 0.6);
      ring(c, 0, 1, shirt);
      // the shirt's pointed collar and its placket
      for (const s of [-1, 1]) c.poly([P(s * 3, ch + 0.01), P(s * 26, ch + 0.01), P(s * 9, ch - 0.075)], c.shade(shirt, 1.04), shInk, 3);
      c.line([P(0, ch - 0.02), P(0, 0.75)], shInk, 3);
      // the trousers' top and the bib
      ring(c, 0, WAIST + 0.03, denim);
      c.poly([P(-23, WAIST + 0.03), P(23, WAIST + 0.03), P(19, 0.75), P(-19, 0.75)], denim, ink, 4);
      c.line([P(-17, 0.735), P(17, 0.735)], stitch, 3);
      c.poly([P(-10, 0.66), P(10, 0.66), P(9, 0.56), P(-9, 0.56)], c.shade(denim, 0.92), stitch, 3);
      // the straps over the shoulders, crossed at the back
      for (const s of [-1, 1]) {
        c.line([P(s * 17, 0.74), P(s * 34, 1)], ink, 22); c.line([P(s * 17, 0.74), P(s * 34, 1)], denim, 15);
        c.line([P(s * 146, 1), P(-s * 168, WAIST + 0.04)], ink, 22); c.line([P(s * 146, 1), P(-s * 168, WAIST + 0.04)], denim, 15);
        disc(c, s * 17, 0.735, 0.012, brass, c.shade(brass, 0.5), 3);
        disc(c, s * 84, WAIST + 0.05, 0.01, brass, c.shade(brass, 0.5), 3);
      }
      // a stitched seam round the waist and a hammer loop
      c.line([P(-180, WAIST + 0.02), P(180, WAIST + 0.02)], stitch, 3);
      c.line([P(-64, WAIST - 0.02), P(-64, WAIST - 0.12)], c.shade(denim, 0.8), 6);
    },
  };
};

/** KOREA, 1954: an olive army field jacket (four flap pockets, a buttoned front, a drawstring waist) with a shearling
 *  collar in 3D (the Romeo friar's cowl, in cream); the trousers are the look's own */
export const fieldJacket = (o: { col?: string; button?: string } = {}): Acc => {
  const col = o.col ?? "#6f6d48", btn = o.button ?? "#3e3a26";
  return {
    name: "fieldJacket", slots: ["coat"], key: ["mmField", col, btn].join("|"),
    outfit(c) {
      const P = c.P, ink = c.shade(col, 0.45), seam = c.shade(col, 0.78);
      ring(c, 0, 1, col);
      ring(c, 0, 0.05, c.shade(col, 0.9)); hoopLine(c, 0.05, seam, 4);
      // the front: a placket and its buttons
      c.line([P(-3, 1), P(-3, 0.02)], ink, 4); c.line([P(4, 1), P(4, 0.02)], seam, 3);
      for (const t of [0.8, 0.66, 0.52, 0.38, 0.24, 0.11]) disc(c, 0.5, t, 0.008, btn, c.shade(btn, 0.6), 2);
      // the drawstring waist
      c.line([P(-180, 0.44), P(180, 0.44)], seam, 4);
      // four pockets with flaps
      for (const s of [-1, 1]) for (const [t0, t1, a0, a1] of [[0.7, 0.53, 14, 38], [0.34, 0.12, 13, 41]] as number[][]) {
        c.poly([P(s * a0, t0 - 0.035), P(s * a1, t0 - 0.035), P(s * a1, t1), P(s * a0, t1)], c.shade(col, 0.97), ink, 3);
        c.poly([P(s * (a0 - 1), t0), P(s * (a1 + 1), t0), P(s * (a1 + 1), t0 - 0.045), P(s * (a0 + a1) / 2, t0 - 0.065), P(s * (a0 - 1), t0 - 0.045)], c.shade(col, 1.06), ink, 3);
        disc(c, s * (a0 + a1) / 2, t0 - 0.045, 0.006, btn);
      }
      // epaulettes
      for (const s of [-1, 1]) c.poly([P(s * 60, 0.985), P(s * 92, 0.985), P(s * 92, 0.95), P(s * 60, 0.95)], c.shade(col, 0.94), ink, 3);
    },
  };
};

/** a knit top: ribbed collar (turtle: up to the chin), ribbed hem, fine ribs down the body */
export const knit = (o: { col: string; neck?: "turtle" | "crew" }): Acc => ({
  name: "knit", slots: ["coat"], key: ["mmKnit", o.col, o.neck ?? "turtle"].join("|"),
  outfit(c) {
    const P = c.P, ch = c.chin, rib = c.shade(o.col, o.col < "#555555" ? 1.5 : 0.86);
    ring(c, 0, 1, o.col);
    for (let az = -180; az < 180; az += 9) c.line([P(az, 0.92), P(az, 0.08)], rib, 1.5);
    const top = o.neck === "crew" ? ch - 0.04 : ch - 0.1;
    ring(c, top, 1, c.shade(o.col, 0.94)); for (let az = -180; az < 180; az += 6) c.line([P(az, 1), P(az, top)], rib, 2.5);
    ring(c, 0, 0.06, c.shade(o.col, 0.94)); for (let az = -180; az < 180; az += 6) c.line([P(az, 0.06), P(az, 0)], rib, 2.5);
    hoopLine(c, top, rib, 3); hoopLine(c, 0.06, rib, 3);
  },
});

/** FOX, 1955: a fitted suit (her lipstick red): notched lapels, a white blouse buttoned to the throat with a soft bow,
 *  three buttons; the jacket's flared hem in 3D (peplumOf) over the skirt (skirt3d) */
export const suitJacket = (o: { col?: string; blouse?: string; button?: string } = {}): Acc => {
  const col = o.col ?? "#c41e2e", blouse = o.blouse ?? "#fbf6ec", btn = o.button ?? "#2a2228";
  return {
    name: "suitJacket", slots: ["coat"], key: ["mmSuit", col, blouse, btn].join("|"),
    outfit(c) {
      const P = c.P, ch = c.chin, ink = c.shade(col, 0.42);
      ring(c, 0, 1, col);
      // the blouse in the V, up to the throat, and its bow
      c.poly([P(-15, 1), P(15, 1), P(0, 0.62)], blouse);
      c.poly([P(-1, ch - 0.02), P(-13, ch + 0.01), P(-14, ch - 0.06)], blouse, c.shade(blouse, 0.62), 3);
      c.poly([P(1, ch - 0.02), P(13, ch + 0.01), P(14, ch - 0.06)], blouse, c.shade(blouse, 0.62), 3);
      c.line([P(-2, ch - 0.035), P(-7, ch - 0.13)], c.shade(blouse, 0.7), 5); c.line([P(2, ch - 0.035), P(6, ch - 0.12)], c.shade(blouse, 0.7), 5);
      disc(c, 0, ch - 0.03, 0.011, blouse, c.shade(blouse, 0.6), 3);
      // the lapels
      for (const s of [-1, 1]) {
        c.poly([P(s * 15, 1), P(s * 30, ch + 0.01), P(s * 27, ch - 0.06), P(s * 33, ch - 0.085), ...bend(P(s * 33, ch - 0.085), P(s * 22, 0.68), P(s * 1, 0.6), 8)], c.shade(col, 1.08), ink, 4);
      }
      // the front edge and the buttons, fitted at the waist
      c.line([P(0, 0.6), P(0, 0.02)], ink, 4);
      for (const t of [0.53, 0.45, 0.37]) disc(c, 0, t, 0.011, btn, c.shade(btn, 1.8), 2);
      for (const az of [-38, 38]) c.line([P(az, 0.62), P(az * 0.8, WAIST), P(az, 0.2)], c.shade(col, 0.85), 4);
    },
  };
};

/** THE PRESS, 1956: a black sheath with a high round neck, velvet sheen down the lit side, a short string of pearls
 *  at the base of the throat (long white gloves: the arms' colour, set on the person) */
export const sheath = (o: { col?: string; pearl?: string } = {}): Acc => {
  const col = o.col ?? "#211e28", pearl = o.pearl ?? "#fbf6ea";
  return {
    name: "sheath", slots: ["coat"], key: ["mmSheath", col, pearl].join("|"),
    outfit(c) {
      const P = c.P, ch = c.chin;
      ring(c, 0, 1, col);
      for (const [az, w, a] of [[-34, 26, 0.16], [-30, 10, 0.12]] as number[][]) {
        c.g.globalAlpha = a; c.poly([P(az - w / 2, 0.95), P(az + w / 2, 0.95), P(az + w / 2, 0.02), P(az - w / 2, 0.02)], "#ffffff"); c.g.globalAlpha = 1;
      }
      hoopLine(c, WAIST, c.shade(col, 1.6), 3);
      for (let az = -36; az <= 36; az += 6) { const t = ch - 0.035 - 0.03 * Math.cos((az / 36) * (Math.PI / 2)); disc(c, az, t, 0.0085, pearl, c.shade(pearl, 0.55), 2); }
    },
  };
};

/** a cardigan: buttoned up with a round white collar (1946), or open over a dark top (1962, oversized, patch pockets) */
export const cardigan = (o: { col: string; open?: boolean; inner?: string; collar?: string; button?: string }): Acc => {
  const inner = o.inner ?? "#2a2a31", collar = o.collar ?? "#fbf6ec", btn = o.button ?? "#f4efe2";
  return {
    name: "cardigan", slots: ["coat"], key: ["mmCardigan", o.col, !!o.open, inner, collar, btn].join("|"),
    outfit(c) {
      const P = c.P, ch = c.chin, ink = c.shade(o.col, 0.5), rib = c.shade(o.col, 0.86);
      ring(c, 0, 1, o.col);
      for (let az = -180; az < 180; az += 10) c.line([P(az, 0.92), P(az, 0.08)], rib, 1.5);
      ring(c, 0, 0.07, c.shade(o.col, 0.95)); for (let az = -180; az < 180; az += 6) c.line([P(az, 0.07), P(az, 0)], rib, 2.5);
      if (o.open) {
        // open: the dark top shows in a long V down the front; ribbed edges; two patch pockets
        c.poly([P(-12, 1), P(12, 1), P(9, 0.42), P(5, 0.02), P(-5, 0.02), P(-9, 0.42)], inner);
        for (const s of [-1, 1]) {
          c.line([P(s * 12, 1), P(s * 9, 0.42), P(s * 5, 0.02)], c.shade(o.col, 0.9), 12); c.line([P(s * 12, 1), P(s * 9, 0.42), P(s * 5, 0.02)], ink, 3);
          c.poly([P(s * 18, 0.3), P(s * 40, 0.3), P(s * 40, 0.12), P(s * 18, 0.12)], c.shade(o.col, 0.97), ink, 3);
        }
        ring(c, ch - 0.05, 1, inner);
      } else {
        // buttoned up to a round white collar
        c.line([P(0, ch), P(0, 0.02)], ink, 3);
        for (let t = 0.8; t > 0.05; t -= 0.12) disc(c, 2, t, 0.008, btn, c.shade(btn, 0.6), 2);
        for (const s of [-1, 1]) {
          const flap: P2[] = [P(s * 1, ch + 0.01), P(s * 30, ch + 0.01), ...bend(P(s * 30, ch + 0.01), P(s * 28, ch - 0.09), P(s * 3, ch - 0.08), 8)];
          c.poly(flap, collar, c.shade(collar, 0.6), 3);
        }
      }
    },
  };
};
