// THE AVENUE: the street going on to the left of 云海大厦, which scene J looks down when 小满 follows her own thread
// with her eyes (place "street"; built by sets/street.ts).
// v8 (the owner at 3:44 on v7, on the frame of that long look: "Lets make this scene more detailed and higher quality").
// What was wrong with the old one: the street ran 95 m and stopped at ONE flat wall of city (a row of plain blocks with
// big square windows, the same picture stretched across the far end); the road beside it was bare; the wall along it was
// one grey podium with a few dark fronts; the sky was a plain gradient.
// THE STREET NOW, from her feet to the horizon:
//   our side   the podium's shops are open: a lit front, a name board and a lit sign sticking out over the pavement for
//              each (药房, 奶茶, 烧烤, 理发, 网咖, 宾馆), their light on the pavers; beyond them a block of flats over the
//              shops, its end wall toward us with people's windows lit
//   pavement   a bare tree wound in year-end lights between every two lamps (the tree by the tower is the first of them),
//              each in its own pit
//   road       a planted strip down the road with the same lit trees; a cycle mark in the cycle lane
//   far end    the street does not stop: it runs on to the vanishing point between two more rows of buildings, lamps and
//              lit trees shrinking along it, cars' lights on it, and THE CITY at its end in the haze, one tall tower with
//              a lit crown standing where the street points
//   sky        stars (none in the moon's halo)
// HOW: near things a person could walk round are geometry (the signs, the strip); everything far is paint (the kit's rule:
// far or small detail sparkles as geometry). Beyond the end of the built street (x -94) there is ONE painting of the
// street's continuation, drawn in true perspective FOR THE SPOT SHE STANDS ON (`eye`: every point of it is a real point of
// the street projected from there onto the painting's plane, so the built kerbs, lines and roofs run on into the painted
// ones), and behind it the far city on a second sheet. The lit trees are flat cards across the street: she only ever
// sees them from along it.
import * as THREE from "three";
import type { Kit } from "../../../kit/props/kit";
import { Part } from "../../../kit/props/kit";
import { maker, boxG, paint, rng, css, mix, blotch, levelQuad, tileUV, bar, NOINK, glowCard, lightPool, FONT, V } from "./common";

type G2 = CanvasRenderingContext2D;
export type AvenueAt = {
  /** world x of a street-local x */
  X: (x: number) => number;
  /** the podium wall's front and back faces (z), the podium's top and its cornice's top (y), where the built street ends (x) */
  wallZ: number; wallBack: number; pod: number; corn: number; farX: number; rightX: number;
  /** the lamps' line (z) */
  lampZ: number;
  /** the spot she looks down the street from (street-local): the far painting is drawn for it */
  eye: [number, number, number];
  /** the moon's direction (no stars round it) */
  moon: THREE.Vector3;
};
export type Avenue = {
  /** the glows turn to the lens */
  view(c: THREE.Vector3): void;
  /** night: the stars come out */
  night(on: boolean): void;
};

// ---------------------------------------------------------------------------------------------------- small tools
const WARM = ["#ffd9a0", "#ffc878", "#ffe6c0", "#ffb866"], COOL = ["#dfeaff", "#bcd4ff"];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const pick = <T>(r: () => number, l: T[]): T => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const poly = (g: G2, pts: [number, number][], col: string) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const disc = (g: G2, x: number, y: number, r: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** a small lamp: a hot core in a soft halo */
const lamp = (g: G2, x: number, y: number, r: number, core: string, halo: string, a = 1) => { blotch(g, x, y, r * 3.4, halo, 0.42 * a); disc(g, x, y, r, css(core, a)); };

/** A BARE STREET TREE drawn on a canvas, foot at (x, base), about H tall: its wood (trunk, limbs, twigs), or the string of
 *  small lamps wound up the trunk and along every limb but the twigs. The same seed gives the same tree for both. */
const tree2d = (g: G2, x: number, base: number, H: number, seed: number, part: "wood" | "lamps", col: string, halo = "#ffb85a") => {
  const r = rng(seed), rl = rng(seed + 7919), step = Math.max(2.6, H * 0.0125), rc = Math.max(0.7, H * 0.0028);
  const limb = (x0: number, y0: number, ang: number, len: number, wd: number, depth: number) => {
    const bend = (r() - 0.5) * 0.24, x1 = x0 + Math.sin(ang) * len, y1 = y0 - Math.cos(ang) * len;
    const cx = (x0 + x1) / 2 + Math.cos(ang) * len * bend, cy = (y0 + y1) / 2 + Math.sin(ang) * len * bend;
    if (part === "wood") { g.strokeStyle = col; g.lineWidth = Math.max(0.8, wd); g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.stroke(); }
    else if (depth >= 1) {
      const n = Math.max(2, Math.round(len / step));
      for (let i = 0; i <= n; i++) {
        const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), c = t * t, off = (i % 2 ? 1 : -1) * wd * 0.42 + (rl() - 0.5) * wd * 0.3;   // wound round: one side, then the other
        lamp(g, a * x0 + b * cx + c * x1 + Math.cos(ang) * off, a * y0 + b * cy + c * y1 + Math.sin(ang) * off, rc * (0.8 + 0.5 * rl()), col, halo);
      }
    }
    if (depth > 0) {
      const n = depth >= 3 ? 3 : 2;
      for (let i = 0; i < n; i++) { const sp = (i - (n - 1) / 2) * (0.5 + 0.22 * r()) + (r() - 0.5) * 0.18; limb(x1, y1, ang * 0.7 + sp, len * (0.64 + 0.14 * r()), wd * 0.66, depth - 1); }
    }
  };
  limb(x, base, (r() - 0.5) * 0.06, H * 0.33, H * 0.034, 4);
};
const TREE = { w: 5.4, h: 6.0, cw: 512, ch: 568, seeds: [3, 11, 24] };
/** the three trees side by side: their wood, or their lamps */
const treeAtlas = (part: "wood" | "lamps") => paint(TREE.cw * 3, TREE.ch, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  TREE.seeds.forEach((s, i) => {
    g.save(); g.beginPath(); g.rect(i * TREE.cw, 0, TREE.cw, H); g.clip();
    tree2d(g, (i + 0.5) * TREE.cw, H - 2, H * 0.98, s, part, part === "wood" ? "#4a3a31" : "#fff0c8");
    g.restore();
  });
});

// ---------------------------------------------------------------------------------------------------- the far city
/** A FAR CITY AT NIGHT on clear ground: `wide` metres of it across the canvas, its towers up to `tall` metres. Three ranks,
 *  the farthest (the tallest, the palest) first; after each rank everything painted so far sinks into the haze toward the
 *  ground, so the ranks stand apart. Windows are small lit cells in each tower's own pattern (rooms, floors, glass).
 *  `mark`: one tall tower at `at` metres from the left, `h` tall: stepped, lines of light up its corners, a lit crown. */
export const towersTex = (seed: number, W: number, H: number, wide: number, tall: number, mark?: { at: number; h: number }) => paint(W, H, (g) => {
  g.clearRect(0, 0, W, H);
  const ppm = W / wide, r = rng(seed), M = (m: number) => m * ppm, HAZE = "#3c4874";
  const beacon = (x: number, y: number) => { blotch(g, x, y, 9, "#ff5040", 0.55); g.fillStyle = "#ff7060"; g.fillRect(x - 1.5, y - 1.5, 3, 3); };
  type Rank = { body: string; lo: number; hi: number; w0: number; w1: number; gap: number; px: number; py: number; a: number };
  const tower = (x: number, w: number, h: number, R: Rank) => {
    const top = H - h, k = r(), cap = r(), lit = 0.2 + 0.32 * r(), warm = r() < 0.7;
    let y0 = top + 4;
    g.fillStyle = R.body;
    if (cap < 0.3) g.fillRect(x, top, w, h);
    else if (cap < 0.62) { const sb = h * (0.07 + 0.1 * r()); g.fillRect(x, top + sb, w, h - sb); g.fillRect(x + w * 0.2, top, w * 0.6, sb + 1); y0 = top + sb + 4; }
    else if (cap < 0.82) { const sl = Math.min(h * 0.16, w * 0.7) * (r() < 0.5 ? 1 : -1); poly(g, [[x, top + Math.max(0, sl)], [x + w, top + Math.max(0, -sl)], [x + w, H], [x, H]], R.body); y0 = top + Math.abs(sl) + 4; }
    else { const s1 = h * 0.06, s2 = h * 0.05; g.fillRect(x, top + s1 + s2, w, h); g.fillRect(x + w * 0.14, top + s2, w * 0.72, s1 + 1); g.fillRect(x + w * 0.3, top, w * 0.4, s2 + 1); y0 = top + s1 + s2 + 4; }
    g.fillStyle = css("#6c7cb4", 0.13); g.fillRect(x, y0 - 4, Math.max(2, w * 0.12), H - y0 + 4);          // the flank that catches the city's glow
    g.fillStyle = css("#0c1024", 0.2); g.fillRect(x + w - Math.max(2, w * 0.08), y0 - 4, Math.max(2, w * 0.08), H - y0 + 4);
    const col = () => css(warm ? pick(r, WARM) : r() < 0.5 ? pick(r, COOL) : pick(r, WARM), R.a * (0.55 + 0.45 * r()));
    if (k < 0.45) {
      // rooms: a grid of small windows, some lit
      for (let yy = y0; yy < H - 4; yy += R.py) for (let xx = x + 3; xx < x + w - R.px + 3; xx += R.px) if (r() < lit) { g.fillStyle = col(); g.fillRect(xx, yy, R.px - 3, R.py - 4); }
    } else if (k < 0.76) {
      // office floors: a run of each floor still lit, its posts across it
      for (let yy = y0; yy < H - 4; yy += R.py) if (r() < lit + 0.2) {
        const a = x + 3 + (w - 6) * 0.6 * r(), b = Math.min(x + w - 3, a + (w - 6) * (0.18 + 0.55 * r()));
        g.fillStyle = col(); g.fillRect(a, yy, b - a, R.py - 5);
        g.fillStyle = R.body; for (let m = a + R.px; m < b; m += R.px) g.fillRect(m, yy, 1.5, R.py - 5);
      }
    } else {
      // glass: tall panes that catch the sky, a few floors lit right across, a line of light up both corners, the top lit
      for (let xx = x + 2; xx < x + w - 2; xx += R.px) if (r() < 0.5) { g.fillStyle = css("#7890c8", 0.07 + 0.1 * r()); g.fillRect(xx, y0, R.px - 2, H - y0); }
      for (let yy = y0 + R.py; yy < H - 4; yy += R.py) if (r() < 0.14) { g.fillStyle = css(pick(r, COOL), R.a * 0.7); g.fillRect(x + 3, yy, w - 6, 2); }
      const led = r() < 0.5 ? "#8fe6ff" : "#ffd27a"; g.fillStyle = css(led, R.a * 0.85); g.fillRect(x, y0 - 4, 2, H - y0 + 4); g.fillRect(x + w - 2, y0 - 4, 2, H - y0 + 4);
      const gr = g.createLinearGradient(0, y0 - 4, 0, y0 + h * 0.07); gr.addColorStop(0, css("#e8f4ff", R.a * 0.9)); gr.addColorStop(1, css("#e8f4ff", 0)); g.fillStyle = gr; g.fillRect(x + 2, y0 - 4, w - 4, h * 0.07 + 4);
    }
    if (h > M(tall * 0.5) && r() < 0.8) { const mh = M(tall * 0.05) * (0.6 + 0.8 * r()); g.fillStyle = R.body; g.fillRect(x + w / 2 - 1, top - mh, 2, mh + 2); beacon(x + w / 2, top - mh); }
    else if (r() < 0.25) { g.fillStyle = css(r() < 0.5 ? "#ff6a5a" : "#fff0d0", R.a * 0.9); g.fillRect(x + w * 0.25, top - 5, w * 0.5, 4); }     // a lit name on the roof
  };
  const RANKS: Rank[] = [
    { body: "#2a3560", lo: 0.42, hi: 0.92, w0: 10, w1: 22, gap: 9, px: 7, py: 8, a: 0.66 },
    { body: "#252f56", lo: 0.28, hi: 0.68, w0: 12, w1: 26, gap: 7, px: 8, py: 9, a: 0.8 },
    { body: "#1c2546", lo: 0.14, hi: 0.42, w0: 14, w1: 30, gap: 5, px: 10, py: 11, a: 1 },
  ];
  RANKS.forEach((R, ri) => {
    let x = -M(8) * r();
    while (x < W) {
      const w = M(R.w0 + (R.w1 - R.w0) * r()), h = M(tall * (R.lo + (R.hi - R.lo) * r() * r()));
      // (every rank leaves the tall tower's place free: it stands alone, from its foot to its crown)
      if (!(mark && x + w > M(mark.at - 11) && x < M(mark.at + 11))) tower(x, w, h, R);
      x += w + M(R.gap * r() * r());
    }
    if (ri === 0 && mark) {
      // THE TALL TOWER: five tiers stepping in, fins of light up its faces, gold along every edge, a lit lantern, a spire
      const cx = M(mark.at), hh = M(mark.h), bw = M(15), rm = rng(seed + 5);
      const tiers: [number, number, number][] = [[1, 0, 0.5], [0.84, 0.5, 0.72], [0.68, 0.72, 0.86], [0.5, 0.86, 0.95], [0.3, 0.95, 1]];
      for (const [ws, a, b] of tiers) {
        const x0 = cx - (bw * ws) / 2, x1 = cx + (bw * ws) / 2, yt = H - hh * b, yb = H - hh * a;
        const gr = g.createLinearGradient(x0, 0, x1, 0); gr.addColorStop(0, "#34406e"); gr.addColorStop(0.5, "#2a3560"); gr.addColorStop(1, "#222b52"); g.fillStyle = gr; g.fillRect(x0, yt, x1 - x0, yb - yt + 1);
        for (let xx = x0 + 5; xx < x1 - 4; xx += 9) { g.fillStyle = css("#9fb4ee", 0.2); g.fillRect(xx, yt + 3, 1.5, yb - yt - 3); }                                  // the fins
        for (let yy = yt + 6; yy < yb - 4; yy += 8) for (let xx = x0 + 7.5; xx < x1 - 8; xx += 9) if (rm() < 0.46) { g.fillStyle = css(pick(rm, WARM), 0.28 + 0.34 * rm()); g.fillRect(xx, yy, 5, 4); }
        g.fillStyle = css("#ffd98a", 0.92); g.fillRect(x0, yt, 2.5, yb - yt); g.fillRect(x1 - 2.5, yt, 2.5, yb - yt); g.fillStyle = css("#ffe9b8", 0.85); g.fillRect(x0, yt, x1 - x0, 2.5);
      }
      const cw = bw * 0.3, top = H - hh, lh = hh * 0.05;
      blotch(g, cx, top + lh * 0.5, bw * 0.5, "#ffdca0", 0.26);
      const gr = g.createLinearGradient(0, top, 0, top + lh); gr.addColorStop(0, "#fff8e0"); gr.addColorStop(1, css("#ffd98a", 0.9)); g.fillStyle = gr; g.fillRect(cx - cw / 2 + 2.5, top + 2.5, cw - 5, lh - 2.5);
      const sp = hh * 0.12; poly(g, [[cx - 3, top], [cx + 3, top], [cx + 1, top - sp], [cx - 1, top - sp]], "#3a4674"); beacon(cx, top - sp);
    }
    // the haze: everything so far sinks into it toward the ground
    g.globalCompositeOperation = "source-atop";
    const gr = g.createLinearGradient(0, H - M(tall * 0.7), 0, H); gr.addColorStop(0, css(HAZE, 0)); gr.addColorStop(1, css(HAZE, ri === 2 ? 0.3 : 0.5));
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = "source-over";
  });
});

// ---------------------------------------------------------------------------------------------------- the street beyond
/** THE STREET'S CONTINUATION, painted for the eye at E on the sheet x = xp (zL = the sheet's +z edge, y0 its foot; `wide`
 *  by `tall` metres). pr(d, z, y) puts a real point of the street (d metres down it from the eye) where its ray crosses
 *  the sheet; everything is drawn far to near. */
const beyondTex = (E: [number, number, number], xp: number, zL: number, y0: number, wide: number, tall: number, W: number, H: number, S: { wallZ: number; lampZ: number; lampH: number }) => paint(W, H, (g) => {
  g.clearRect(0, 0, W, H);
  const D = E[0] - xp, ppm = W / wide;
  void tall;
  const pr = (d: number, z: number, y: number): [number, number] => { const k = D / d; return [(zL - (E[2] + (z - E[2]) * k)) * ppm, H - (E[1] + (y - E[1]) * k - y0) * ppm]; };
  const VP: [number, number] = [(zL - E[2]) * ppm, H - (E[1] - y0) * ppm], sc = (d: number) => (ppm * D) / d;      // (px per metre at d)
  const FARZ = 28;                                                                                                     // the far side's building line
  // ---- the light gathered in the air where the street ends (the ground is painted over it: it stays as dark as the built road)
  blotch(g, VP[0], VP[1] - 1.5 * ppm, 12 * ppm, "#ff9a62", 0.26); blotch(g, VP[0], VP[1] - 0.4 * ppm, 4.5 * ppm, "#ffc890", 0.42);
  // ---- the ground: road, both pavements, their kerbs and lines, all running to the vanishing point
  const ROAD = "#11132a", PAVE = "#0f172c", LINE = "#566080";
  poly(g, [pr(D, FARZ + 3, 0), pr(D, S.wallZ - 0.2, 0), VP], ROAD);
  poly(g, [pr(D, 2.3, 0), pr(D, S.wallZ - 0.2, 0), VP], PAVE); poly(g, [pr(D, FARZ + 3, 0), pr(D, 24, 0), VP], PAVE);
  for (const [z, w, a] of [[4.72, 0.12, 0.7], [12.36, 0.12, 0.7], [2.3, 0.16, 0.45], [24, 0.16, 0.45]] as const) poly(g, [pr(D, z - w / 2, 0), pr(D, z + w / 2, 0), VP], css(LINE, a));
  // the crossing at the end of the block: its zebra
  for (let z = 2.75; z < 23.5; z += 0.9) poly(g, [pr(100.5, z, 0), pr(100.5, z + 0.45, 0), pr(104.5, z + 0.45, 0), pr(104.5, z, 0)], css(LINE, 0.8));
  // the planted strip down the road goes on
  poly(g, [pr(D, 9.6, 0), pr(D, 9.3, 0.7), VP, pr(D, 8.0, 0)], "#0c1c1c");
  // the far lamps' light lying on the road, where it runs out
  { const [sx, sy] = pr(330, 7, 0); g.save(); g.beginPath(); g.moveTo(...pr(D, FARZ + 3, 0)); g.lineTo(...pr(D, S.wallZ - 0.2, 0)); g.lineTo(...VP); g.closePath(); g.clip(); blotch(g, sx, sy, 2.4 * ppm, "#ffb070", 0.3); g.restore(); }

  // ---- the buildings along both sides (far to near): each a street front seen along its length and the end wall that faces us
  type Bld = { d0: number; d1: number; h: number; side: 1 | -1; seed: number; lit: number; sign?: string };
  const BLDS: Bld[] = [
    { d0: 97, d1: 119, h: 16.5, side: -1, seed: 31, lit: 0.42 }, { d0: 121, d1: 152, h: 15, side: -1, seed: 32, lit: 0.5 }, { d0: 154, d1: 205, h: 13, side: -1, seed: 33, lit: 0.4 },
    { d0: 208, d1: 300, h: 30, side: -1, seed: 34, lit: 0.45 }, { d0: 304, d1: 560, h: 18, side: -1, seed: 35, lit: 0.4 },
    { d0: 100, d1: 136, h: 19, side: 1, seed: 41, lit: 0.45 }, { d0: 138, d1: 172, h: 30, side: 1, seed: 42, lit: 0.5 }, { d0: 174, d1: 230, h: 16, side: 1, seed: 43, lit: 0.4 },
    { d0: 233, d1: 330, h: 34, side: 1, seed: 44, lit: 0.5, sign: "#ff5a48" }, { d0: 334, d1: 560, h: 22, side: 1, seed: 45, lit: 0.4 },
  ];
  BLDS.sort((a, b) => b.d0 - a.d0);
  for (const b of BLDS) {
    const r = rng(b.seed), zf = b.side > 0 ? FARZ : S.wallZ, zb = zf + b.side * 17, k = clamp01((b.d0 - 95) / 280);
    const body = css(mix("#1d2442", "#2d3862", k)), front = css(mix("#232b4c", "#303c66", k)), a = 1 - 0.45 * k;
    const warm = () => css(r() < 0.78 ? pick(r, WARM) : pick(r, COOL), a * (0.6 + 0.4 * r()));
    // the street front (lit from below by its own shops)
    const q: [number, number][] = [pr(b.d0, zf, 0), pr(b.d1, zf, 0), pr(b.d1, zf, b.h), pr(b.d0, zf, b.h)];
    poly(g, q, front);
    const FL = 3.2, BAY = 3.4, nf = Math.floor((b.h - 4.4) / FL);
    for (let j = 0; j < nf; j++) for (let d = b.d0 + 1; d < b.d1 - BAY; d += BAY) if (r() < b.lit) { const y = 5.3 + j * FL; poly(g, [pr(d, zf, y), pr(d + 1.7, zf, y), pr(d + 1.7, zf, y + 1.5), pr(d, zf, y + 1.5)], warm()); }
    for (let d = b.d0 + 0.5; d < b.d1 - 2; ) { const w = 4 + 5 * r(); if (r() < 0.8) poly(g, [pr(d, zf, 0.5), pr(d + w - 0.8, zf, 0.5), pr(d + w - 0.8, zf, 3.1), pr(d, zf, 3.1)], css(r() < 0.6 ? pick(r, WARM) : pick(r, ["#e8f4ff", "#ffd0e0", "#c8f0e0"]), a * 0.9)); d += w; }     // its shops
    // the end wall that faces us
    const [x0, yt] = pr(b.d0, zf, b.h), [x1, yb] = pr(b.d0, zb, 0), gx = Math.min(x0, x1), gw = Math.abs(x1 - x0), s = sc(b.d0);
    g.fillStyle = body; g.fillRect(gx, yt, gw, yb - yt);
    g.fillStyle = css("#0e1226", 0.25); g.fillRect(gx, yt, gw, Math.max(1.5, 0.35 * s));                                 // the parapet's shade
    for (let j = 0; j < nf; j++) for (let i = 0; i < 4; i++) {
      const wx = gx + (1.6 + i * 4.0) * s, wy = pr(b.d0, zf, 5.3 + j * FL + 1.5)[1], lit = r() < b.lit;
      g.fillStyle = lit ? warm() : css("#121830", 0.8); g.fillRect(wx, wy, 1.7 * s, 1.5 * s);
      if (lit && s > 9) { g.fillStyle = body; g.fillRect(wx + 0.82 * s, wy, Math.max(1, 0.07 * s), 1.5 * s); }
    }
    if (b.sign) { const sy = yt - 2.2 * s; blotch(g, gx + gw / 2, sy + 1.1 * s, 5 * s, b.sign, 0.35); g.fillStyle = css(b.sign, 0.95); for (let i = 0; i < 4; i++) g.fillRect(gx + gw / 2 - 4.2 * s + i * 2.3 * s, sy, 1.6 * s, 1.8 * s); }   // four lit characters on the roof
    else if (r() < 0.6) { g.fillStyle = body; g.fillRect(gx + gw * (0.2 + 0.4 * r()), yt - 1.6 * s, 2.4 * s, 1.6 * s + 1); }                                                                                                          // a tank on the roof
  }

  // ---- along the street (far to near): the lamps, the lit trees on the pavement and in the planted strip, cars
  // (every light thins out with distance, so they do not pile into one ball at the vanishing point)
  const CAR_AWAY = [118, 141, 163, 196, 232, 271, 318], CAR_TO = [127, 152, 181, 214, 255, 306];
  for (let d = 400; d > D + 0.5; d -= 1) {
    const s = sc(d), far = clamp01((400 - d) / 180), i9 = (v: number, o: number) => { const m = (((v - o) % 9) + 9) % 9; return Math.min(m, 9 - m) < 0.5; };
    if (i9(d, 8.6)) {
      // (the lamps stand every 9 m on both sides; the eye is 8.6 m short of the first)
      for (const z of [S.lampZ, FARZ - 1.8]) { const [hx, hy] = pr(d, z, S.lampH), [fx, fy] = pr(d, z, 0); if (d < 230) { g.strokeStyle = "#1a2036"; g.lineWidth = Math.max(1, 0.09 * s); g.beginPath(); g.moveTo(fx, fy); g.lineTo(hx, hy); g.stroke(); } lamp(g, hx, hy, Math.max(1.2, 0.13 * s), "#ffe6b8", "#ffb870", 0.25 + 0.75 * far); }
    }
    if (i9(d, 4.1)) {
      // (the lit trees stand half-way between the lamps)
      for (const [z, y] of [[S.lampZ + 0.3, 0], [8.8, 0.06]] as const) {
        const [fx, fy] = pr(d, z, y), seed = 300 + d + (z > 0 ? 50 : 0);
        if (d < 250) { tree2d(g, fx, fy, 6 * s * 0.98, seed, "wood", css(mix("#4a3a31", "#39405e", clamp01((d - 95) / 200)))); g.globalAlpha = 0.35 + 0.65 * far; tree2d(g, fx, fy, 6 * s * 0.98, seed, "lamps", "#fff0c8"); g.globalAlpha = 1; }
        else for (let q = 0; q < 5; q++) lamp(g, fx + (((q * 7) % 5) - 2) * 0.5 * s, fy - (1.6 + 0.75 * q) * s, 1, "#fff0c8", "#ffb85a", 0.2 + 0.5 * far);
      }
    }
    for (const [list, lanes, away] of [[CAR_AWAY, [6.6, 10.4], true], [CAR_TO, [14.5, 18.2, 21.8], false]] as const) {
      const n = list.indexOf(d); if (n < 0) continue;
      // a car seen end-on: its body, its cabin and glass, its two lamps (red going away, white coming), their light on the road
      const z = lanes[n % lanes.length], [cx, gy] = pr(d, z, 0), bodyC = ["#141a30", "#1c1a2c", "#101826"][n % 3];
      blotch(g, cx, gy, 1.1 * s, away ? "#ff3020" : "#ffe6b0", (away ? 0.1 : 0.2) * (0.4 + 0.6 * far));
      if (d < 240) {
        g.fillStyle = bodyC; g.fillRect(cx - 0.9 * s, gy - 1.2 * s, 1.8 * s, 0.9 * s);
        poly(g, [[cx - 0.78 * s, gy - 1.2 * s], [cx + 0.78 * s, gy - 1.2 * s], [cx + 0.62 * s, gy - 1.58 * s], [cx - 0.62 * s, gy - 1.58 * s]], bodyC);
        poly(g, [[cx - 0.66 * s, gy - 1.22 * s], [cx + 0.66 * s, gy - 1.22 * s], [cx + 0.54 * s, gy - 1.5 * s], [cx - 0.54 * s, gy - 1.5 * s]], away ? "#232c4a" : "#2c3a5c");
        g.fillStyle = "#070a16"; g.fillRect(cx - 0.8 * s, gy - 0.34 * s, 0.34 * s, 0.34 * s); g.fillRect(cx + 0.46 * s, gy - 0.34 * s, 0.34 * s, 0.34 * s);
      }
      for (const o of [-0.66, 0.66]) lamp(g, cx + o * s, gy - 0.84 * s, Math.max(1, 0.1 * s), away ? "#ff6a58" : "#fff6e0", away ? "#ff3020" : "#ffe0a8", 0.45 + 0.55 * far);
    }
  }
  // (nothing below the ground's own line: the sheet's foot is clear, and the built road shows under it)
  g.clearRect(0, H + y0 * ppm, W, -y0 * ppm + 1);
});

// ---------------------------------------------------------------------------------------------------- the flats
/** a home's window: its frame and sill; lit (the room's light, a curtain drawn part way, sometimes someone's things on the
 *  sill) or dark glass that catches a little sky */
const homeWin = (g: G2, r: () => number, x: number, y: number, w: number, h: number, lit: string | null, o: { curtain?: boolean; thing?: "plant" | "cat" } = {}) => {
  if (lit) blotch(g, x + w / 2, y + h / 2, Math.max(w, h) * 1.05, lit, 0.2);
  g.fillStyle = "#15192c"; g.fillRect(x - 4, y - 4, w + 8, h + 8);
  if (lit) {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, css(mix(lit, "#ffffff", 0.35))); gr.addColorStop(1, css(mix(lit, "#b06a30", 0.25)));
    g.fillStyle = gr; g.fillRect(x, y, w, h);
    blotch(g, x + w * (0.3 + 0.4 * r()), y + h * 0.12, w * 0.4, "#ffffff", 0.55);                                    // the ceiling lamp
    if (o.curtain !== false) {
      const cw = w * (0.22 + 0.2 * r()), left = r() < 0.5, cx = left ? x : x + w - cw;
      g.fillStyle = css(mix(lit, "#8a4a2a", 0.5), 0.8); g.fillRect(cx, y, cw, h);
      g.strokeStyle = css("#5a2e1a", 0.3); g.lineWidth = 2; for (let q = cx + 5; q < cx + cw; q += 9) { g.beginPath(); g.moveTo(q, y); g.lineTo(q, y + h); g.stroke(); }
    }
    if (o.thing === "plant") { const px = x + w * 0.74, py = y + h; g.fillStyle = "#3a2a22"; g.fillRect(px - 9, py - 14, 18, 14); g.fillStyle = "#2c5a34"; for (const [dx, dy, rr] of [[-8, -24, 10], [6, -28, 11], [0, -38, 9]]) disc(g, px + dx, py + dy, rr, "#2c5a34"); }
    if (o.thing === "cat") { const px = x + w * 0.3, py = y + h; g.fillStyle = "#2a2028"; g.beginPath(); g.ellipse(px, py - 13, 12, 14, 0, 0, 7); g.fill(); disc(g, px + 2, py - 31, 8.5, "#2a2028"); poly(g, [[px - 5, py - 36], [px - 3, py - 45], [px + 1, py - 38]], "#2a2028"); poly(g, [[px + 4, py - 38], [px + 8, py - 45], [px + 10, py - 35]], "#2a2028"); g.strokeStyle = "#2a2028"; g.lineWidth = 4; g.beginPath(); g.moveTo(px - 10, py - 4); g.quadraticCurveTo(px - 24, py - 6, px - 22, py - 20); g.stroke(); }
  } else {
    g.fillStyle = "#131931"; g.fillRect(x, y, w, h);
    poly(g, [[x + w * 0.1, y], [x + w * 0.42, y], [x + w * 0.2, y + h], [x, y + h], [x, y + h * 0.4]], css("#8aa0d0", 0.09));
  }
  g.fillStyle = "#1b2036"; g.fillRect(x + w / 2 - 2, y, 4, h); g.fillRect(x, y + h * 0.3, w, 3);                        // the bars
  g.fillStyle = "#474c66"; g.fillRect(x - 7, y + h + 4, w + 14, 5);                                                       // the sill
};
/** an air conditioner's outdoor box on its bracket, the stain under it */
const airCon = (g: G2, x: number, y: number, s: number) => {
  g.fillStyle = css("#0e1226", 0.22); g.fillRect(x + 0.1 * s, y + 0.6 * s, 0.14 * s, 1.5 * s);
  g.fillStyle = "#1a1e32"; g.fillRect(x - 0.04 * s, y + 0.58 * s, 0.93 * s, 0.07 * s);
  g.fillStyle = "#434a64"; g.fillRect(x, y, 0.85 * s, 0.58 * s); g.fillStyle = "#59617e"; g.fillRect(x, y, 0.85 * s, 0.07 * s);
  disc(g, x + 0.3 * s, y + 0.32 * s, 0.2 * s, "#262b42"); g.strokeStyle = "#3a415a"; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 0.1 * s, y + 0.32 * s); g.lineTo(x + 0.5 * s, y + 0.32 * s); g.moveTo(x + 0.3 * s, y + 0.12 * s); g.lineTo(x + 0.3 * s, y + 0.52 * s); g.stroke();
  g.fillStyle = "#30364e"; for (let i = 0; i < 4; i++) g.fillRect(x + 0.58 * s, y + (0.14 + 0.1 * i) * s, 0.2 * s, 0.035 * s);
};
/** a wall of the flats: old pale render gone dark at night, the floors' bands, the rain's streaks, the street's glow from below */
const flatsWall = (g: G2, r: () => number, W: number, H: number, s: number, floors: number, floorH: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#272b44"); gr.addColorStop(0.7, "#2c3048"); gr.addColorStop(1, "#383650");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) blotch(g, W * r(), H * r(), W * (0.03 + 0.07 * r()), r() < 0.5 ? "#20243c" : "#343850", 0.22);
  for (let j = 0; j <= floors; j++) { const y = H - j * floorH * s; g.fillStyle = "#32364f"; g.fillRect(0, y - 0.22 * s, W, 0.22 * s); g.fillStyle = css("#0e1226", 0.3); g.fillRect(0, y, W, 0.05 * s); }
  for (let i = 0; i < 16; i++) { const x = W * r(), l = H * (0.15 + 0.5 * r()); const sg = g.createLinearGradient(0, 0, 0, l); sg.addColorStop(0, css("#0e1226", 0.24)); sg.addColorStop(1, css("#0e1226", 0)); g.fillStyle = sg; g.fillRect(x, 0, 3 + 7 * r(), l); }
  g.fillStyle = "#3c415c"; g.fillRect(0, 0, W, 0.28 * s); g.fillStyle = css("#0e1226", 0.35); g.fillRect(0, 0.28 * s, W, 0.08 * s);          // the parapet's cap
};
const FLATS = { floors: 3, floorH: 3.0, parapet: 0.6, deep: 13.1, long: 26 };
/** THE FLATS' END WALL (toward us; canvas left = the street corner): on each floor a glazed balcony at the corner, two rooms'
 *  windows, a small frosted one between them; the boxes of their air conditioners, a drainpipe */
const gableTex = () => paint(1024, 752, (g, W, H) => {
  const r = rng(611), s = W / FLATS.deep, FH = FLATS.floorH * s;
  flatsWall(g, r, W, H, s, FLATS.floors, FLATS.floorH);
  const LIT: (string | null)[][] = [["#ffd08a", null, "#eef4ff", "#ffc070"], [null, "#a8c8ff", null, null], ["#ffd9a0", "#ffc878", null, "#ffe2b0"]];   // [balcony, room, small, room] from the lowest floor up
  for (let j = 0; j < FLATS.floors; j++) {
    const y1 = H - j * FH - 0.25 * s, L = LIT[j];                                                                           // (this floor's floor line)
    // the glazed balcony at the corner: three panes, washing on its rail, a rail across the bottom
    const bx = 0.5 * s, bw = 2.5 * s, bh = 2.25 * s, by = y1 - 0.45 * s - bh;
    if (L[0]) blotch(g, bx + bw / 2, by + bh / 2, bw, L[0], 0.2);
    g.fillStyle = "#15192c"; g.fillRect(bx - 5, by - 5, bw + 10, bh + 10);
    if (L[0]) { const gr = g.createLinearGradient(0, by, 0, by + bh); gr.addColorStop(0, css(mix(L[0], "#ffffff", 0.3))); gr.addColorStop(1, css(mix(L[0], "#b06a30", 0.3))); g.fillStyle = gr; } else g.fillStyle = "#131931";
    g.fillRect(bx, by, bw, bh);
    if (L[0]) {
      const cols = ["#5a6a9a", "#b8584a", "#e8e0d0", "#4a7a6a", "#c8a058"]; g.fillStyle = "#2a2c3e"; g.fillRect(bx, by + 0.2 * s, bw, 3);
      for (let i = 0; i < 5; i++) { const cx = bx + (0.3 + i * 0.47) * s, cw = (0.3 + 0.1 * r()) * s, chh = (0.45 + 0.4 * r()) * s; g.fillStyle = css(cols[(i + j * 2) % 5], 0.82); g.fillRect(cx - cw / 2, by + 0.24 * s, cw, chh); poly(g, [[cx - cw / 2 - 5, by + 0.3 * s], [cx, by + 0.2 * s], [cx + cw / 2 + 5, by + 0.3 * s]], css(cols[(i + j * 2) % 5], 0.82)); }
    } else poly(g, [[bx + bw * 0.1, by], [bx + bw * 0.4, by], [bx + bw * 0.18, by + bh], [bx, by + bh], [bx, by + bh * 0.4]], css("#8aa0d0", 0.09));
    g.fillStyle = "#1b2036"; for (const q of [1 / 3, 2 / 3]) g.fillRect(bx + bw * q - 2, by, 4, bh); g.fillRect(bx, by + bh * 0.62, bw, 4);
    g.fillStyle = "#474c66"; g.fillRect(bx - 9, by + bh + 5, bw + 18, 6);
    // the rooms and the small frosted window between them
    homeWin(g, r, 4.3 * s, y1 - 0.95 * s - 1.5 * s, 1.7 * s, 1.5 * s, L[1], { thing: j === 2 ? "cat" : undefined });
    homeWin(g, r, 9.3 * s, y1 - 0.95 * s - 1.5 * s, 1.7 * s, 1.5 * s, L[3], { thing: j === 0 ? "plant" : undefined });
    const sx = 7.25 * s, sy = y1 - 1.6 * s - 0.8 * s; g.fillStyle = "#15192c"; g.fillRect(sx - 3, sy - 3, 0.7 * s + 6, 0.8 * s + 6); g.fillStyle = L[2] ? css(mix(L[2], "#9ab0c8", 0.3)) : "#161c34"; g.fillRect(sx, sy, 0.7 * s, 0.8 * s); if (L[2]) blotch(g, sx + 0.35 * s, sy + 0.4 * s, 0.9 * s, L[2], 0.16);
    airCon(g, 6.25 * s, y1 - 0.9 * s, s); if (j !== 1) airCon(g, 11.35 * s, y1 - 0.9 * s, s);
  }
  // the drainpipe, its clips; the lamp light from the street up the corner
  g.fillStyle = "#3a405a"; g.fillRect(8.42 * s, 0.36 * s, 0.13 * s, H); g.fillStyle = css("#0e1226", 0.3); g.fillRect(8.55 * s, 0.36 * s, 0.05 * s, H);
  g.fillStyle = "#4c5370"; for (let y = 1.2 * s; y < H; y += 2.1 * s) g.fillRect(8.38 * s, y, 0.21 * s, 0.08 * s);
  const up = g.createLinearGradient(0, H, 0, H * 0.45); up.addColorStop(0, css("#ffb070", 0.2)); up.addColorStop(1, css("#ffb070", 0)); g.fillStyle = up; g.fillRect(0, 0, W, H);
});
/** THE FLATS' STREET FRONT (seen along its length): the same windows and balconies, bay after bay */
const flatsFrontTex = () => paint(1536, 568, (g, W, H) => {
  const r = rng(617), s = W / FLATS.long, FH = FLATS.floorH * s;
  flatsWall(g, r, W, H, s, FLATS.floors, FLATS.floorH);
  for (let j = 0; j < FLATS.floors; j++) for (let i = 0; i < 7; i++) {
    const x = (0.9 + i * 3.5) * s, y1 = H - j * FH - 0.25 * s, lit = r() < 0.5 ? (r() < 0.8 ? pick(r, WARM) : pick(r, COOL)) : null;
    if (i % 2) homeWin(g, r, x + 0.5 * s, y1 - 0.9 * s - 1.5 * s, 1.7 * s, 1.5 * s, lit); else homeWin(g, r, x + 0.2 * s, y1 - 0.45 * s - 2.2 * s, 2.3 * s, 2.2 * s, lit, { curtain: false });
    if (r() < 0.6) airCon(g, x + 2.5 * s, y1 - 0.9 * s, s * 0.9);
  }
  const up = g.createLinearGradient(0, H, 0, H * 0.4); up.addColorStop(0, css("#ffb070", 0.22)); up.addColorStop(1, css("#ffb070", 0)); g.fillStyle = up; g.fillRect(0, 0, W, H);
});
/** what stands on the flats' roof against the sky: a water tank on its frame, two sun heaters (a sloping bed of tubes, its
 *  tank along the top), the stair's head with its lamp on, an aerial */
const roofTex = () => paint(1024, 176, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  const s = W / FLATS.deep, B = "#2a2f4a", HI = "#444c6c", LO = "#1c2138";
  g.fillStyle = LO; for (const q of [1.5, 2.5, 3.5]) g.fillRect(q * s - 2, H - 0.6 * s, 4, 0.6 * s); g.fillRect(1.4 * s, H - 0.32 * s, 2.2 * s, 3);
  g.fillStyle = B; g.fillRect(1.3 * s, H - 1.7 * s, 2.4 * s, 1.1 * s); g.fillStyle = HI; g.fillRect(1.3 * s, H - 1.7 * s, 2.4 * s, 0.1 * s); g.fillRect(1.3 * s, H - 1.2 * s, 2.4 * s, 0.04 * s); g.fillStyle = css("#0e1226", 0.3); g.fillRect(3.3 * s, H - 1.7 * s, 0.4 * s, 1.1 * s);   // the tank
  for (const x of [4.9, 6.7]) {
    poly(g, [[x * s, H], [(x + 0.18) * s, H], [(x + 1.28) * s, H - 0.92 * s], [(x + 1.1) * s, H - 0.92 * s]], "#232946");
    g.strokeStyle = "#3a4468"; g.lineWidth = 2; for (let q = 0.15; q < 1; q += 0.2) { g.beginPath(); g.moveTo((x + 0.09 + 1.1 * q) * s - 5, H - 0.92 * q * s); g.lineTo((x + 0.09 + 1.1 * q) * s + 9, H - 0.92 * q * s); g.stroke(); }
    g.fillStyle = HI; g.fillRect((x + 0.72) * s, H - 1.16 * s, 0.98 * s, 0.28 * s); disc(g, (x + 0.72) * s, H - 1.02 * s, 0.14 * s, HI); disc(g, (x + 1.7) * s, H - 1.02 * s, 0.14 * s, HI); g.fillStyle = "#5a6384"; g.fillRect((x + 0.72) * s, H - 1.14 * s, 0.98 * s, 0.05 * s);
    g.fillStyle = LO; g.fillRect((x + 1.5) * s, H - 0.9 * s, 3, 0.9 * s);
  }
  g.fillStyle = B; g.fillRect(9.2 * s, H - 1.6 * s, 2.3 * s, 1.6 * s); g.fillStyle = HI; g.fillRect(9.1 * s, H - 1.6 * s, 2.5 * s, 0.1 * s); blotch(g, 10.0 * s, H - 0.85 * s, 0.8 * s, "#ffcf8a", 0.22); g.fillStyle = "#ffcf8a"; g.fillRect(9.75 * s, H - 1.15 * s, 0.5 * s, 0.6 * s);         // the stair's head, its lamp on
  g.strokeStyle = "#333a58"; g.lineWidth = 3; g.beginPath(); g.moveTo(8.3 * s, H); g.lineTo(8.3 * s, 8); g.moveTo(7.95 * s, 18); g.lineTo(8.65 * s, 18); g.moveTo(8.05 * s, 30); g.lineTo(8.55 * s, 30); g.stroke();                                                                     // the aerial
});

// ---------------------------------------------------------------------------------------------------- the shops
type Shop = { x: number; name: string; blade: string; bg: string; ink: string; tone: [string, string]; light: string; kind: "shelves" | "counter" | "tables" | "closed" | "screens" };
const SHOPS: Shop[] = [
  { x: -30.0, name: "康宁大药房", blade: "药房", bg: "#1f9d57", ink: "#ffffff", tone: ["#f6fbff", "#dcecf0"], light: "#e6f6ff", kind: "shelves" },
  { x: -41.7, name: "手作奶茶", blade: "奶茶", bg: "#ffcc55", ink: "#6a3a18", tone: ["#fff2d6", "#f2c98a"], light: "#ffd9a0", kind: "counter" },
  { x: -53.5, name: "老王烧烤", blade: "烧烤", bg: "#e2472b", ink: "#fff3d6", tone: ["#ffd9a0", "#e89a50"], light: "#ffb060", kind: "tables" },
  { x: -65.3, name: "丽人理发", blade: "理发", bg: "#f2f3f8", ink: "#2a3040", tone: ["#2c3448", "#222a3c"], light: "#c8d4ff", kind: "closed" },
  { x: -77.1, name: "极速网咖", blade: "网咖", bg: "#141c44", ink: "#74ecff", tone: ["#3a3a8a", "#241c5a"], light: "#8a8cff", kind: "screens" },
  { x: -88.9, name: "如意宾馆", blade: "宾馆", bg: "#8e1f2a", ink: "#ffd98a", tone: ["#ffe6c0", "#e6b47a"], light: "#ffc890", kind: "counter" },
];
/** the lit sign that sticks out over the pavement (0.62 x 1.5 m): its two characters one over the other, its mark above them */
const bladeTex = (s: Shop, n: number) => paint(128, 310, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(mix(s.bg, "#ffffff", 0.14))); gr.addColorStop(1, css(mix(s.bg, "#000000", 0.1)));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = css(s.ink, 0.7); g.lineWidth = 4; g.strokeRect(7, 7, W - 14, H - 14);
  const cx = W / 2;
  if (n === 0) { g.fillStyle = s.ink; g.fillRect(cx - 9, 26, 18, 56); g.fillRect(cx - 28, 45, 56, 18); }                                                                         // the chemist's cross
  else if (n === 1) { poly(g, [[cx - 22, 34], [cx + 22, 34], [cx + 15, 84], [cx - 15, 84]], s.ink); g.fillStyle = "#fff6e0"; g.fillRect(cx - 22, 34, 44, 9); g.strokeStyle = s.ink; g.lineWidth = 5; g.beginPath(); g.moveTo(cx + 6, 36); g.lineTo(cx + 16, 14); g.stroke(); }   // a cup and its straw
  else if (n === 2) { g.fillStyle = "#ffd75a"; g.beginPath(); g.moveTo(cx, 18); g.bezierCurveTo(cx + 34, 52, cx + 22, 86, cx, 86); g.bezierCurveTo(cx - 22, 86, cx - 30, 60, cx - 10, 44); g.bezierCurveTo(cx - 6, 56, cx + 4, 46, cx, 18); g.fill(); }                        // a flame
  else if (n === 3) { g.save(); g.beginPath(); g.rect(20, 22, W - 40, 62); g.clip(); for (let i = -4; i < 10; i++) poly(g, [[i * 22, 84], [i * 22 + 11, 84], [i * 22 + 51, 22], [i * 22 + 40, 22]], i % 2 ? "#d8362e" : "#2f58b8"); g.restore(); }                                  // the barber's stripes
  else if (n === 4) { g.strokeStyle = s.ink; g.lineWidth = 5; g.strokeRect(cx - 26, 30, 52, 36); g.fillStyle = s.ink; g.fillRect(cx - 14, 74, 28, 6); }                               // a screen
  else { g.fillStyle = s.ink; for (let i = 0; i < 3; i++) { const x = cx - 30 + i * 30; poly(g, [[x, 42], [x + 6, 58], [x - 10, 48], [x + 10, 48], [x - 6, 58]], s.ink); } }          // three stars
  g.fillStyle = s.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 92px ${FONT}`;
  if (n === 4) { g.shadowColor = s.ink; g.shadowBlur = 14; }
  [...s.blade].forEach((ch, i) => g.fillText(ch, cx, 148 + i * 100));
  g.shadowBlur = 0;
});
/** the name board over a front (4.2 x 0.5 m) */
const fasciaTex = (s: Shop) => paint(512, 62, (g, W, H) => {
  g.fillStyle = s.bg; g.fillRect(0, 0, W, H);
  g.fillStyle = css(s.ink, 0.8); g.fillRect(0, H - 7, W, 3);
  g.fillStyle = s.ink; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 40px ${FONT}`; g.fillText([...s.name].join(" "), W / 2, H * 0.46);
});
/** a shop's glass front (3.8 x 2.6 m) with what is inside */
const frontTex = (s: Shop, seed: number) => paint(380, 260, (g, W, H) => {
  const r = rng(seed), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, s.tone[0]); gr.addColorStop(1, s.tone[1]);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cols = ["#e8584e", "#f2b840", "#58a8e0", "#6cc070", "#f08a4c", "#b07ad8", "#f4f4f4"];
  if (s.kind === "shelves") for (let row = 0; row < 4; row++) { g.fillStyle = "#b8c8d4"; g.fillRect(12, 62 + row * 46, W * 0.6, 4); for (let x = 16; x < W * 0.6 - 8; x += 9 + 6 * r()) { g.fillStyle = pick(r, cols); const h = 16 + 18 * r(); g.fillRect(x, 62 + row * 46 - h, 7, h); } }
  if (s.kind === "counter") { g.fillStyle = css("#7a4a2a", 0.85); g.fillRect(10, H * 0.58, W * 0.58, H * 0.42); g.fillStyle = css("#5a3018", 0.9); g.fillRect(10, H * 0.56, W * 0.6, 7); for (let i = 0; i < 3; i++) { g.fillStyle = css("#3a2a20", 0.85); g.fillRect(24 + i * 66, 26, 54, 40); g.fillStyle = css("#ffe9c0", 0.9); for (let q = 0; q < 3; q++) g.fillRect(30 + i * 66, 34 + q * 10, 30 + 10 * r(), 3); } disc(g, 120, H * 0.5, 13, "#3a2c2a"); g.fillStyle = "#3a2c2a"; g.fillRect(104, H * 0.52, 32, 30); }
  if (s.kind === "tables") { for (let i = 0; i < 3; i++) { const x = 40 + i * 78; g.fillStyle = css("#5a3018", 0.9); g.fillRect(x - 28, H * 0.66, 56, 6); g.fillRect(x - 3, H * 0.66, 6, H * 0.3); for (const o of [-20, 18]) { disc(g, x + o, H * 0.5, 11, "#3a2420"); g.fillStyle = "#3a2420"; g.fillRect(x + o - 12, H * 0.52, 24, 36); } } for (let i = 0; i < 5; i++) blotch(g, 40 + 50 * i, 50 + 20 * r(), 40, "#ffffff", 0.25); }
  if (s.kind === "screens") for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) { const x = 18 + i * 44, y = 90 + row * 66; blotch(g, x + 15, y + 10, 30, "#9ad8ff", 0.5); g.fillStyle = "#c8f0ff"; g.fillRect(x, y, 30, 20); g.fillStyle = "#1a1640"; g.fillRect(x + 4, y + 26, 22, 34); disc(g, x + 15, y + 22, 9, "#1a1640"); }
  if (s.kind === "closed") { poly(g, [[30, 0], [110, 0], [60, H], [0, H], [0, H * 0.3]], css("#8aa0c8", 0.14)); blotch(g, W * 0.3, H * 0.4, 50, "#ffd090", 0.5); g.fillStyle = "#ffd9a0"; g.fillRect(W * 0.3 - 12, H * 0.4 - 4, 24, 8); for (const x of [60, 150]) { g.fillStyle = "#1a2032"; g.fillRect(x, H * 0.5, 44, H * 0.5); disc(g, x + 22, H * 0.46, 20, "#1a2032"); } }
  // the door at the far end of the front: two glass leaves, their handles
  const dx = W * 0.68; g.fillStyle = css("#ffffff", 0.16); g.fillRect(dx, 14, W - dx - 8, H - 14);
  g.fillStyle = "#2a3040"; g.fillRect(dx - 5, 0, 6, H); g.fillRect(dx + (W - dx) / 2 - 6, 14, 5, H); g.fillRect(W - 8, 0, 8, H); g.fillRect(dx, 10, W - dx, 6);
  g.fillStyle = "#c8ccd4"; g.fillRect(dx + (W - dx) / 2 - 20, H * 0.5, 8, 30); g.fillRect(dx + (W - dx) / 2 + 6, H * 0.5, 8, 30);
  g.fillStyle = "#2a3040"; g.fillRect(0, 0, W, 8); g.fillRect(0, 0, 8, H); g.fillRect(0, H - 14, dx, 14);
});

// ---------------------------------------------------------------------------------------------------- the ground's marks
/** the cycle lane's mark: a bicycle, an arrow ahead of it (the canvas's top is ahead) */
const cycleTex = () => paint(128, 256, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.strokeStyle = "#ffffff"; g.fillStyle = "#ffffff"; g.lineWidth = 7; g.lineCap = "round"; g.lineJoin = "round";
  for (const x of [34, 94]) { g.beginPath(); g.arc(x, 196, 23, 0, 7); g.stroke(); }
  g.beginPath(); g.moveTo(34, 196); g.lineTo(54, 156); g.lineTo(86, 156); g.lineTo(94, 196); g.moveTo(54, 156); g.lineTo(68, 196); g.lineTo(34, 196); g.moveTo(68, 196); g.lineTo(86, 156); g.moveTo(48, 148); g.lineTo(62, 148); g.moveTo(84, 146); g.lineTo(96, 142); g.stroke();
  g.fillRect(58, 54, 12, 62); poly(g, [[40, 62], [64, 18], [88, 62]], "#ffffff");
});
/** a tree's pit: soil in an iron grating's frame */
const pitTex = () => paint(128, 128, (g, W, H) => {
  g.fillStyle = "#585a62"; g.fillRect(0, 0, W, H); g.fillStyle = "#3a3c44"; g.fillRect(6, 6, W - 12, H - 12);
  g.strokeStyle = "#62646c"; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(14 + i * 12.5, 10); g.lineTo(14 + i * 12.5, H - 10); g.stroke(); }
  disc(g, W / 2, H / 2, 30, "#2a211c"); const r = rng(88); for (let i = 0; i < 14; i++) blotch(g, W / 2 + 40 * (r() - 0.5), H / 2 + 40 * (r() - 0.5), 8, "#3a2e26", 0.5);
});
/** the planted strip's clipped hedge: dark leaves, lighter where the lamps catch them */
const hedgeTex = () => paint(256, 128, (g, W, H) => {
  const r = rng(93); g.fillStyle = "#2a5236"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 160; i++) blotch(g, W * r(), H * r(), 7 + 12 * r(), r() < 0.5 ? "#1e4028" : "#3c6c44", 0.4);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css("#6a9a5a", 0.25)); gr.addColorStop(0.4, css("#6a9a5a", 0)); gr.addColorStop(1, css("#0c1a14", 0.4)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}, true);

// ==================================================================================================== the build
export const buildAvenue = (K: Kit, group: THREE.Group, A: AvenueAt): Avenue => {
  const Mk = maker(K, group), X = A.X, WZ = A.wallZ, UP = V(0, 1, 0);
  const UNLIT = { cast: false, receive: false, noink: true } as const;
  const P = new Part(K), glows: THREE.Object3D[] = [];
  /** a sheet lying on a surface (a front on the wall, a face on its box, a mark on the road): it never fights what is behind it, however far */
  const decal = <T extends THREE.Material>(m: T, k = 1) => { Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2 * k, polygonOffsetUnits: -2 * k }); return m; };
  /** a painted sheet that stands across the street, facing up it (+x): its left edge is its +z end */
  const across = (w: number, h: number, x: number, y: number, z: number) => new THREE.PlaneGeometry(w, h).rotateY(Math.PI / 2).translate(X(x), y, z);
  const sheet = (name: string, geo: THREE.BufferGeometry, map: THREE.Texture, order: number, col = "#ffffff") => {
    const m = Mk.mesh(name, geo, new THREE.MeshBasicMaterial({ map, color: col, transparent: true, depthWrite: false, fog: false }), UNLIT); m.renderOrder = order; return m;
  };

  /** light hanging in the air over the far city: a soft oval with no edge, w by h, across the street */
  const airTex = paint(128, 128, (g, S) => {
    const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    for (const [t, a] of [[0, 1], [0.15, 0.86], [0.3, 0.62], [0.45, 0.38], [0.6, 0.2], [0.75, 0.085], [0.9, 0.02], [1, 0]]) gr.addColorStop(t, `rgba(255,255,255,${a})`);
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
  });
  const air = (w: number, h: number, col: string, a: number, x: number, y: number, z: number, order: number) => {
    const m = Mk.mesh("avenue.air", across(w, h, x, y, z), new THREE.MeshBasicMaterial({ map: airTex, color: col, transparent: true, opacity: a, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }), UNLIT); m.renderOrder = order; return m;
  };

  // ------------------------------------------------------------------------------------------ the sky: stars
  const stars = new THREE.Group(); stars.name = "avenue.stars"; group.add(stars);
  {
    const rs = rng(977), dot = paint(32, 32, (g, S) => { const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.3, "rgba(255,255,255,0.7)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, S, S); });
    const sets: { pos: number[]; col: number[] }[] = [{ pos: [], col: [] }, { pos: [], col: [] }, { pos: [], col: [] }], R = 280, c = new THREE.Color();
    for (let i = 0; i < 760; i++) {
      const az = rs() * Math.PI * 2, el = Math.asin(0.2 + 0.8 * rs()), b = rs(), t = rs(), k = b > 0.94 ? 2 : b > 0.66 ? 1 : 0;
      const dir = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
      if (dir.angleTo(A.moon) < 0.27) continue;                                                     // none in the moon's halo
      c.set(t < 0.2 ? "#ffe6c8" : t < 0.5 ? "#dce8ff" : "#ffffff").multiplyScalar((0.5 + 0.5 * rs()) * clamp01((el - 0.2) / 0.25 + 0.35));   // (fainter toward the city's glow)
      sets[k].pos.push(X(0) + dir.x * R, 1.5 + dir.y * R, 1.6 + dir.z * R); sets[k].col.push(c.r, c.g, c.b);
    }
    sets.forEach((s, k) => {
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(s.pos, 3)); g.setAttribute("color", new THREE.Float32BufferAttribute(s.col, 3));
      const pts = new THREE.Points(g, new THREE.PointsMaterial({ map: dot, size: [0.7, 1.0, 1.45][k], vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
      pts.layers.set(NOINK); pts.frustumCulled = false; pts.renderOrder = -9.5; pts.name = "avenue.stars"; stars.add(pts);
    });
  }

  // ------------------------------------------------------------------------------------------ the far city and the street beyond
  const E = A.eye, XP = A.farX + 2;
  {
    // the glow over the city (behind its towers), the towers, the haze in front of them, then the street's continuation
    air(560, 190, "#b8627c", 0.26, -306, 6, E[2] - 10, -9.2);
    sheet("avenue.city", across(320, 90, -300, 43, -40), towersTex(701, 4096, 1152, 320, 74, { at: 120 - (E[2] - 3.0), h: 71 }), -9);
    air(250, 44, "#ff9c6c", 0.2, -200, 3, E[2], -8.5);
    sheet("avenue.beyond", across(48, 24, XP, 11.8, 2), beyondTex(E, XP, 26, -0.2, 48, 24, 3072, 1536, { wallZ: WZ, lampZ: A.lampZ, lampH: 2.95 }), -8);
    // the same city the other way (scene J's last look: he goes off down the street to the right), low under her REC row
    sheet("avenue.city.right", new THREE.PlaneGeometry(150, 19).rotateY(-Math.PI / 2).translate(X(A.rightX - 2), 9, 10), towersTex(709, 2048, 260, 150, 18), -9);
    const cg2 = glowCard(60, "#ffb878", 0.12); cg2.scale.set(1.6, 0.36, 1); cg2.position.set(X(A.rightX - 4), 3, 0); cg2.rotation.y = -Math.PI / 2; group.add(cg2);
  }

  // ------------------------------------------------------------------------------------------ the flats over the far shops
  {
    const x0 = A.farX, x1 = x0 + FLATS.long, y0 = A.corn - 0.05, h = FLATS.floors * FLATS.floorH + FLATS.parapet, zf = A.wallBack, zb = zf - FLATS.deep;
    Mk.mesh("avenue.flats.end", across(FLATS.deep, h, x1, y0 + h / 2, (zf + zb) / 2), new THREE.MeshBasicMaterial({ map: gableTex(), fog: false }), UNLIT);
    Mk.mesh("avenue.flats.front", new THREE.PlaneGeometry(FLATS.long, h).translate(X((x0 + x1) / 2), y0 + h / 2, zf), new THREE.MeshBasicMaterial({ map: flatsFrontTex(), fog: false }), UNLIT);
    sheet("avenue.flats.roof", across(FLATS.deep, 2.3, x1 - 1.2, y0 + h + 1.15 - 0.02, (zf + zb) / 2), roofTex(), 0);
  }

  // ------------------------------------------------------------------------------------------ the shops along our side
  {
    const mBox = Mk.flat("#2c303c", 0.6), mArm = Mk.flat("#3e444e", 0.5);
    SHOPS.forEach((s, n) => {
      // the sign over the pavement: a lit box on two arms, its face both ways
      const z0 = WZ + 0.24, z1 = WZ + 0.86, y0 = 2.45, y1 = 3.95, zc = (z0 + z1) / 2, yc = (y0 + y1) / 2;
      P.add(mBox, boxG(X(s.x) - 0.07, X(s.x) + 0.07, y0 - 0.03, y1 + 0.03, z0 - 0.03, z1 + 0.03), 0.012);
      for (const y of [y0 + 0.2, y1 - 0.2]) P.add(mArm, bar(V(X(s.x), y, WZ), V(X(s.x), y, z0), 0.022), 0.006);
      const mFace = decal(Mk.basic("#ffffff", { map: bladeTex(s, n) }), 4); mFace.color.multiplyScalar(1.15);
      Mk.mesh("avenue.sign", across(z1 - z0, y1 - y0, s.x + 0.072, yc, zc), mFace, UNLIT);
      Mk.mesh("avenue.sign", new THREE.PlaneGeometry(z1 - z0, y1 - y0).rotateY(-Math.PI / 2).translate(X(s.x - 0.072), yc, zc), mFace, UNLIT);
      const gl = glowCard(1.25, s.bg === "#f2f3f8" || s.bg === "#141c44" ? s.light : s.bg, 0.2); gl.position.set(X(s.x + 0.1), yc, zc); group.add(gl); glows.push(gl);
      // its front (the glass, what is inside), the name board over it, their light on the pavement
      const fx = s.x - 2.3, mFront = decal(Mk.basic("#ffffff", { map: frontTex(s, 500 + n) }), 2); mFront.color.multiplyScalar(s.kind === "closed" ? 1 : 1.12);
      Mk.mesh("avenue.front", new THREE.PlaneGeometry(3.8, 2.6).translate(X(fx), 1.6, WZ + 0.006), mFront, UNLIT);
      Mk.mesh("avenue.front.name", new THREE.PlaneGeometry(4.2, 0.5).translate(X(fx), 3.2, WZ + 0.034), decal(Mk.basic("#ffffff", { map: fasciaTex(s) }), 4), UNLIT);
      P.add(mBox, boxG(X(fx - 2.14), X(fx + 2.14), 2.93, 3.47, WZ, WZ + 0.018), 0.008);
      if (s.kind !== "closed") { const wg = glowCard(2.6, s.light, 0.2); wg.scale.set(1.25, 0.8, 1); wg.position.set(X(fx), 1.6, WZ + 0.12); group.add(wg); glows.push(wg); }
      group.add(lightPool(V(X(fx), 0.003, WZ + 1.5), UP, 5.4, 3.4, s.light, s.kind === "closed" ? 0.1 : 0.26));
    });
  }

  // ------------------------------------------------------------------------------------------ the lit trees, the planted strip
  {
    // (cards across the street, far ones first: she only sees them from along it; none on the thread's line)
    const KERB_Z = A.lampZ + 0.3, MID_Z = 8.8, list: { x: number; z: number; y: number; v: number; s: number; flip: boolean }[] = [];
    const rt = rng(733);
    for (let x = -23; x > A.farX + 4; x -= 9) { list.push({ x, z: KERB_Z, y: 0, v: Math.floor(rt() * 3), s: 0.92 + 0.14 * rt(), flip: rt() < 0.5 }); list.push({ x: x - 0.4, z: MID_Z, y: 0.06, v: Math.floor(rt() * 3), s: 0.92 + 0.14 * rt(), flip: rt() < 0.5 }); }
    list.sort((a, b) => a.x - b.x);
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    list.forEach((t, n) => {
      const hw = (TREE.w / 2) * t.s, hh = TREE.h * t.s, u0 = (t.v + (t.flip ? 1 : 0)) / 3, u1 = (t.v + (t.flip ? 0 : 1)) / 3;
      pos.push(X(t.x), t.y, t.z + hw, X(t.x), t.y, t.z - hw, X(t.x), t.y + hh, t.z - hw, X(t.x), t.y + hh, t.z + hw); uv.push(u0, 0, u1, 0, u1, 1, u0, 1);
      idx.push(n * 4, n * 4 + 1, n * 4 + 2, n * 4, n * 4 + 2, n * 4 + 3);
    });
    const cards = new THREE.BufferGeometry(); cards.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); cards.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); cards.setIndex(idx);
    const wood = Mk.mesh("avenue.trees", cards, new THREE.MeshBasicMaterial({ map: treeAtlas("wood"), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }), UNLIT); wood.renderOrder = 1; wood.frustumCulled = false;
    const mLamps = new THREE.MeshBasicMaterial({ map: treeAtlas("lamps"), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }); mLamps.color.multiplyScalar(1.5);
    const lamps = Mk.mesh("avenue.trees.lamps", cards, mLamps, UNLIT); lamps.renderOrder = 5; lamps.frustumCulled = false;
    // each pavement tree's pit, the lamps' light under every tree
    const mPit = decal(K.flat("#ffffff", { map: pitTex(), rough: 0.9 }));
    for (const t of list) {
      if (t.z === KERB_Z) Mk.mesh("avenue.pit", levelQuad(X(t.x) - 0.65, X(t.x) + 0.65, t.z - 0.65, t.z + 0.65, 0.002, (x, z) => [(x - X(t.x)) / 1.3 + 0.5, (z - t.z) / 1.3 + 0.5]), mPit, { cast: false, noink: true });
      group.add(lightPool(V(X(t.x), t.y + 0.004, t.z), UP, 5.2, 4.4, "#ffc47a", 0.13));
    }
    // the planted strip down the road: its kerb, its clipped hedge
    const sx0 = A.farX, sx1 = -19;
    Mk.mesh("avenue.strip", tileUV(boxG(X(sx0), X(sx1), -0.12, 0.06, 8.0, 9.6), 1), Mk.flat("#8c8a86", 0.9), { cast: false, noink: true });
    Mk.mesh("avenue.strip.hedge", tileUV(boxG(X(sx0), X(sx1 - 0.4), 0.06, 0.74, 8.3, 9.3), 1.6, 0.68), Mk.tex(hedgeTex(), 0.95), { cast: false, noink: true });
  }

  // ------------------------------------------------------------------------------------------ the cycle lane's mark
  {
    const m = K.flat("#a9adb8", { map: cycleTex(), rough: 0.9 }); m.alphaTest = 0.5; m.transparent = false; decal(m);
    const xa = -18.8, xb = -16.4, za = 2.95, zb = 4.15;      // (ahead is -x: the canvas's top; its left is the road side, +z)
    Mk.mesh("avenue.cycle.dust", levelQuad(X(xa), X(xb), za, zb, -0.1155, (x, z) => [(zb - z) / (zb - za), (X(xb) - x) / (xb - xa)]), m, { cast: false, noink: true });
  }

  P.into(group, "avenue.dressing", { cast: false, receive: true });
  return {
    view(c: THREE.Vector3) { for (const g of glows) g.lookAt(c); },
    night(on: boolean) { stars.visible = on; },
  };
};
