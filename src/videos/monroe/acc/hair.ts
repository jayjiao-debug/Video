// HER HAIR in 采访玛丽莲·梦露的一天 (design v3, gate 1, 4 Dec 2026): one sculpted mass of curls each (acc/curls.ts),
// laid out here. What makes it hers at phone size: platinum; short, to the jaw; the most volume at the temples and on
// the crown (an upside-down egg round the face); one big wave rising from a side parting on her left and rolling across
// the forehead to her right temple, where it turns under; the brows and the face left clear.
//   STYLES   "classic"  the 1953 set: round curls in three rows to the jaw, the big forehead wave
//            "waves"    softer: fewer, longer curls brushed into waves, a smoother forehead roll
//            "bold"     the 1956 set: the same, bigger (the strongest silhouette)
//            "soft"     the same woman at home: the set let down, flatter, a loose side sweep, no drawn curls
//            "long"     Norma Jeane at 18 (1944): brown curls to the shoulders, parted, no wave
//   herHair(style, colours, o)   the accessories for one style
//   scarf(o)                     the 1955 headscarf, over the soft style (the wave shows under its edge)
//   bandana(o)                   the 1944 factory bandana, over the long brown curls, knotted on top
// Head units: the head's radius = 1; x = the person's left, y = up, z = the face side, from the head's centre.
// Azimuth a (deg) from the face, + = the person's left (screen right); elevation e (deg) up from the head's middle.
import * as THREE from "three";
import type { Acc } from "../../group/kit/rig3d";
import { shade } from "../../group/kit/rigacc/shapes";
import { markFreeDepth } from "../../romeo/acc/hair";
import { curlMass, type Lobe, type MassO } from "./curls";

const rad = (d: number) => (d * Math.PI) / 180;

/** the same curl on both sides (azimuth, the roll's end, the curl's turn mirrored) */
const both = (L: Lobe): Lobe[] => [L, { ...L, a: -L.a, a1: L.a1 === undefined ? undefined : -L.a1, spin: L.spin ? (-L.spin as 1 | -1) : L.spin, turn: L.turn === undefined ? undefined : 180 - L.turn }];
/** scale a set of curls (size k, height kh) */
const grow = (ls: Lobe[], k: number, kh = k): Lobe[] => ls.map((L) => ({ ...L, w: L.w * k, h: L.h * kh }));
/** mirror a whole style to the other parting */
const flip = (ls: Lobe[]): Lobe[] => ls.map((L) => ({ ...L, a: -L.a, a1: L.a1 === undefined ? undefined : -L.a1, spin: L.spin ? (-L.spin as 1 | -1) : L.spin, turn: L.turn === undefined ? undefined : 180 - L.turn }));
const flipT = (t: [number, number][]): [number, number][] => t.map(([a, v]) => [a === 180 || a === -180 ? a : -a, v]);

/** a roll round the back of the head at elevation e, from azimuth `from` on one side through the back to -from (a
 *  chain of short rolls, so it follows the head); dip = scallops along its lower edge (one per link) */
const ringRoll = (e: number, w: number, h: number, from: number, dip = 0): Lobe[] => {
  const n = 5, out: Lobe[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = from + ((360 - 2 * from) * i) / n, a1 = from + ((360 - 2 * from) * (i + 1)) / n, w0 = (x: number) => (x > 180 ? x - 360 : x);
    out.push({ a: w0(a0), e, a1: w0(a1), e1: e, w, h, spin: 0, line: 0.35 });
    if (dip && i > 0) out.push({ a: w0(a0), e: e - w * 0.35, w: w * 0.75, h: h * 0.9, spin: 0, dip });
  }
  return out;
};
export type Style = "classic" | "waves" | "bold" | "soft" | "long";
type Shape = Pick<MassO, "line" | "th" | "feather" | "top" | "lobes" | "part" | "mark" | "round"> & { k?: number };

// the hairline of the short set (parting on her left, +): over the forehead high on the parting's side and lower under
// the wave; down past the temples to the jaw at the sides, to the nape at the back
const SET_LINE: [number, number][] = [
  [0, 35], [-18, 30], [-34, 24], [-48, 19], [-60, 16], [-76, -8], [-92, -26], [-116, -36], [-142, -46], [180, -50],
  [16, 40], [32, 41], [46, 32], [60, 17], [76, -8], [92, -26], [116, -36], [142, -46],
];
const SET_TH: [number, number][] = [[0, 0.06], [40, 0.07], [90, 0.1], [140, 0.12], [180, 0.12], [-40, 0.08], [-90, 0.1], [-140, 0.12]];
// soft (thin) at the forehead on the parting's side, blunt (rolled under) under the wave and round the sides and back
const SET_FEATHER: [number, number][] = [[0, 3], [24, 8], [50, 4], [70, 0], [180, 0], [-70, 0], [-32, 0], [-12, 1]];

/** the short set's curls (classic sizes) */
const SET_LOBES: Lobe[] = [
  // THE WAVE: a roll from the parting across the forehead to her right temple, and the curl it turns under into
  { a: 32, e: 58, a1: -40, e1: 34, w: 16, h: 0.2, spin: 0, line: 0.9 },
  { a: -60, e: 24, w: 15, h: 0.23, spin: -1, turn: 120 }, { a: -73, e: 2, w: 12, h: 0.17, spin: 1, turn: 90 },
  // a second, softer roll above it toward the crown (the hair over the parting rolls too)
  { a: 20, e: 73, a1: -64, e1: 56, w: 15, h: 0.12, spin: 0, line: 0.5 },
  // the parting's side: a curl at the temple and one above it, brushed back
  { a: 52, e: 33, w: 12.5, h: 0.13, spin: 1, turn: 200 },
  { a: 64, e: 56, w: 15, h: 0.12, spin: 1 },
  // round the sides: three rows (the temple, the ear, the jaw), the lowest hanging (the scalloped ends)
  ...both({ a: -80, e: 32, w: 15, h: 0.16, spin: -1 }), ...both({ a: -86, e: 5, w: 15, h: 0.18, spin: 1 }), ...both({ a: -94, e: -20, w: 13, h: 0.15, spin: -1, dip: 7 }),
  // the back: brushed out smooth, its ends turned under in a row of curls at the nape
  ...both({ a: 112, e: -22, w: 14.5, h: 0.13, spin: -1, dip: 7 }), ...both({ a: 136, e: -29, w: 14, h: 0.12, spin: 1, dip: 7 }),
  ...both({ a: 159, e: -33, w: 14, h: 0.12, spin: -1, dip: 6 }), { a: 180, e: -35, w: 13, h: 0.11, spin: 1, dip: 6 },
  // the crown
  ...both({ a: 100, e: 67, w: 20, h: 0.09, spin: 0 }), { a: 142, e: 62, w: 20, h: 0.08, spin: 0 }, { a: -142, e: 62, w: 20, h: 0.08, spin: 0 },
];

export const STYLES: Record<Style, Shape> = {
  classic: { line: SET_LINE, th: SET_TH, feather: SET_FEATHER, top: 1.27, lobes: SET_LOBES, part: 33, round: 0.75 },
  bold: {
    line: SET_LINE.map(([a, e]) => [a, Math.abs(a) > 70 ? e - 3 : e]), th: SET_TH.map(([a, t]) => [a, t + 0.02]), feather: SET_FEATHER, top: 1.34, part: 33,
    lobes: grow(SET_LOBES, 1.1, 1.28), round: 0.75,
  },
  waves: {
    line: SET_LINE, th: SET_TH.map(([a, t]) => [a, t + 0.02]), feather: SET_FEATHER, top: 1.25, part: 33, k: 0.03, round: 1.1,
    lobes: [
      { a: 30, e: 57, a1: -46, e1: 34, w: 17, h: 0.15, spin: 0, line: 0.8 },
      { a: -62, e: 22, a1: -70, e1: 2, w: 13, h: 0.14, spin: 0 },
      { a: 20, e: 74, a1: -66, e1: 56, w: 16, h: 0.1, spin: 0 },
      { a: 50, e: 36, a1: 70, e1: 20, w: 12, h: 0.11, spin: 0 },
      // long waves down the sides and the back, brushed down and turned under at the ends
      ...both({ a: -84, e: 40, a1: -92, e1: -18, w: 15, h: 0.13, spin: 0, dip: 6, line: 0.45 }), ...both({ a: -120, e: 44, a1: -124, e1: -16, w: 16, h: 0.13, spin: 0, dip: 6, line: 0.45 }),
      ...both({ a: -152, e: 46, a1: -154, e1: -20, w: 16, h: 0.12, spin: 0, dip: 6, line: 0.45 }), { a: 180, e: 40, a1: 180, e1: -24, w: 14, h: 0.11, spin: 0, dip: 5 },
      ...both({ a: 100, e: 68, w: 20, h: 0.08, spin: 0 }),
    ],
  },
  soft: {
    // the same set let down: the same curls, flatter and softer, run together (no drawn curl lines), a lower crown
    line: SET_LINE.map(([a, e]) => [a, Math.abs(a) > 70 ? e - 3 : e]), th: SET_TH, feather: SET_FEATHER.map(([a, f]) => [a, f + 2]), top: 1.19, part: 33, mark: null, k: 0.03, round: 1.05,
    lobes: grow(SET_LOBES, 1.12, 0.55),
  },
  long: {
    // to the shoulders: the sides and the back go on down past the jaw; a parting on her left, no wave
    line: [[0, 33], [-20, 33], [-40, 27], [-58, 17], [-66, 15.5], [-80, -30], [-96, -60], [-130, -64], [180, -66], [20, 36], [34, 35], [44, 30], [58, 17], [66, 15.5], [80, -30], [96, -60], [130, -64]],
    th: [[0, 0.05], [40, 0.06], [90, 0.09], [140, 0.11], [180, 0.11], [-40, 0.06], [-90, 0.09], [-140, 0.11]], feather: [[0, 6], [50, 6], [68, 0], [180, 0], [-68, 0], [-50, 6]], top: 1.2, part: 33,
    lobes: [
      // the front: smooth from the parting, a soft roll each side of the forehead (the 1940s way)
      { a: 30, e: 58, a1: -40, e1: 46, w: 13, h: 0.08, spin: 0 },
      { a: -50, e: 34, w: 12, h: 0.1, spin: -1, turn: 120 }, { a: 52, e: 34, w: 12, h: 0.1, spin: 1, turn: 60 },
      // four rows of curls down the sides and the back
      ...both({ a: -80, e: 22, w: 13, h: 0.12, spin: -1 }), ...both({ a: -86, e: -6, w: 13, h: 0.13, spin: 1 }), ...both({ a: -92, e: -32, w: 12, h: 0.13, spin: -1 }), ...both({ a: -98, e: -56, w: 11, h: 0.12, spin: 1, dip: 6 }),
      ...both({ a: -116, e: 30, w: 14, h: 0.12, spin: 1 }), ...both({ a: -120, e: 2, w: 14, h: 0.13, spin: -1 }), ...both({ a: -124, e: -26, w: 13, h: 0.13, spin: 1 }), ...both({ a: -128, e: -56, w: 12, h: 0.12, spin: -1, dip: 6 }),
      ...both({ a: -150, e: 32, w: 15, h: 0.11, spin: -1 }), ...both({ a: -152, e: 2, w: 14, h: 0.12, spin: 1 }), ...both({ a: -154, e: -26, w: 13, h: 0.12, spin: -1 }), ...both({ a: -156, e: -56, w: 12, h: 0.11, spin: 1, dip: 6 }),
      { a: 180, e: 6, w: 14, h: 0.11, spin: 1 }, { a: 180, e: -22, w: 13, h: 0.11, spin: -1 }, { a: 180, e: -54, w: 12, h: 0.1, spin: 1, dip: 5 },
    ],
  },
};

export type HairCols = { col: string; light: string; deep: string; mark?: string | null; seam?: string | null };
/** HER HAIR as accessories: one style, in one colour set; part = the side of the parting (+1 = her left, the default) */
export const herHair = (style: Style, c: HairCols, o: { part?: 1 | -1; tweak?: Partial<MassO> } = {}): Acc[] => {
  const S = STYLES[style], right = (o.part ?? 1) === -1;
  return [curlMass({
    line: right ? flipT(S.line) : S.line, th: right ? flipT(S.th) : S.th, feather: right ? flipT(S.feather) : S.feather, top: S.top,
    lobes: right ? flip(S.lobes) : S.lobes, part: S.part === undefined || S.part === null ? null : right ? -S.part : S.part,
    col: c.col, light: c.light, deep: c.deep, mark: S.mark === null ? null : c.mark, seam: c.seam, k: S.k, round: S.round, hat: 56,
    napeY: style === "long" ? -0.55 : undefined, name: "curls", ...o.tweak,
  })];
};

// ------------------------------------------------------------------------------------------------------- the scarf
/** THE HEADSCARF (New York, 1955): silk over the set let down (wear it with herHair("soft")), from the top of the
 *  forehead over the crown and the sides to the jaw and the nape, where it is tied: a knot and two ends down the back
 *  (the face's zone stays clear). Its shape is the soft set's, blown up and smoothed, so the hair never comes through;
 *  the platinum wave shows under its front edge. col = the silk */
export const scarf = (o: { col: string }): Acc[] => {
  const S = STYLES.soft, light = shade(o.col, 1.12), deep = shade(o.col, 0.78);
  const mass = curlMass({
    line: [[0, 45], [-30, 41], [-52, 30], [-64, 14], [-78, -16], [-92, -32], [-120, -42], [-150, -48], [180, -52], [30, 44], [52, 30], [64, 14], [78, -16], [92, -32], [120, -42], [150, -48]],
    th: S.th.map(([a, t]) => [a, t + 0.075]), feather: [[0, 0], [180, 0]], top: S.top + 0.07, k: 0.05, round: 1.4,
    lobes: S.lobes.map((L) => ({ ...L, w: L.w * 1.35, spin: 0 as const, dip: 0, line: 0 })), innerInk: true,
    // (its edge tucks into the hair, not the skin: in front over the wave, at the sides and the back it stands off the
    // cheek and the nape over the curls)
    skin: [[0, 1.13], [40, 1.12], [70, 1.08], [100, 1.06], [180, 1.06], [-100, 1.06], [-70, 1.08], [-40, 1.12]],
    folds: { a: 180, e: -47, n: 9 },
    col: o.col, light, deep, mark: null, part: null, paint: "cloth", ink: 0.008, name: "scarf",
  });
  const knot: Acc = {
    name: "scarfKnot", slots: [], key: `mmScarfKnot3|${o.col}`,
    build(b) {
      const ink = 0.0068;
      const blob = (x: number, y: number, z: number, r: number, sx: number, sy: number, sz: number, c: string, rz = 0, rx = 0) => {
        const g = new THREE.SphereGeometry(b.R * r, 20, 14); g.scale(sx, sy, sz);
        const m = markFreeDepth(b.solid("head", g, { col: c, paint: "cloth", ink })); b.put(m, x, y, z); m.rotation.z = rz; m.rotation.x = rx; return m;
      };
      // the knot at the nape, just under the scarf's lower edge, and its two ends hanging down the back, splayed
      const e = rad(-47), r = 1.2, y = r * Math.sin(e), z = -r * Math.cos(e);
      blob(0, y, z, 0.15, 1.25, 0.85, 0.75, shade(o.col, 0.96));
      blob(-0.12, y - 0.26, z + 0.02, 0.12, 0.62, 1.6, 0.42, shade(o.col, 0.9), -0.28, 0.25);
      blob(0.13, y - 0.24, z + 0.03, 0.11, 0.6, 1.5, 0.42, shade(o.col, 0.86), 0.34, 0.25);
    },
  };
  return [mass, knot];
};

/** THE FACTORY BANDANA (1944): a cotton square over the brown curls (wear it with herHair("long")), from high on the
 *  forehead (the curls show in front and below it at the sides and the back) over the crown, tied on top at the front
 *  in a knot with two short ends standing up (the war-work way). col = the cotton, dot = its white dots */
export const bandana = (o: { col: string; dot?: string }): Acc[] => {
  const S = STYLES.long, light = shade(o.col, 1.12), deep = shade(o.col, 0.78);
  const mass = curlMass({
    line: [[0, 50], [-30, 46], [-60, 36], [-90, 22], [-120, 8], [-150, -2], [180, -6], [30, 46], [60, 36], [90, 22], [120, 8], [150, -2]],
    th: S.th.map(([a, t]) => [a, t + 0.075]), feather: [[0, 0], [180, 0]], top: S.top + 0.08, k: 0.05, round: 1.4,
    lobes: S.lobes.map((L) => ({ ...L, w: L.w * 1.35, spin: 0 as const, dip: 0, line: 0 })), innerInk: true,
    skin: [[0, 1.08], [90, 1.1], [180, 1.1], [-90, 1.1]],
    folds: { a: 0, e: 66, n: 7 }, dots: o.dot === undefined ? { col: "#fbf6ec", step: 9, r: 1.5 } : { col: o.dot, step: 9, r: 1.5 },
    col: o.col, light, deep, mark: null, part: null, paint: "cloth", ink: 0.008, name: "bandana",
  });
  const knot: Acc = {
    name: "bandanaKnot", slots: [], key: `mmBandanaKnot|${o.col}`,
    build(b) {
      const ink = 0.0068;
      const blob = (x: number, y: number, z: number, r: number, sx: number, sy: number, sz: number, c: string, rz = 0, rx = 0) => {
        const g = new THREE.SphereGeometry(b.R * r, 20, 14); g.scale(sx, sy, sz);
        const m = b.solid("head", g, { col: c, paint: "cloth", ink }); b.put(m, x, y, z); m.rotation.z = rz; m.rotation.x = rx; return m;
      };
      // on top at the front: the knot and its two ends standing up and out like ears
      const e = rad(66), r = 1.26, y = r * Math.sin(e), z = r * Math.cos(e);
      blob(0, y, z, 0.12, 1.2, 0.85, 0.8, shade(o.col, 0.96));
      blob(-0.15, y + 0.12, z - 0.04, 0.1, 0.55, 1.35, 0.4, shade(o.col, 0.92), 0.55, -0.2);
      blob(0.15, y + 0.12, z - 0.04, 0.1, 0.55, 1.35, 0.4, shade(o.col, 0.88), -0.55, -0.2);
    },
  };
  return [mass, knot];
};
