// THE STREET (place "street", island x 400): the pavement in front of 小满's office tower, a winter evening in a big city.
// The tower's podium wall stands at z = STREET.wallZ (grey stone cladding); in the middle three steps go up to a landing
// and a glass double door (a warm lobby behind it, 云海大厦 over it); to the left a small noodle shop in the podium (its
// lit window, a red 面 sign box, a menu board, ONE round table with two stools); to the right a street lamp, a parked
// delivery scooter, a bare tree in a pavement square with year-end fairy lights. Above the podium the tower's glass shaft
// rises from x -0.6 to the right; to its LEFT the sky is open over the podium roof and the far skyline: the full moon
// stands there (upper left from the steps).
// PARAMS
//   time  "dusk" | "night"   19:00 (blue-orange twilight) | 22:00+ (dark, full moon, shop closing, few office windows)
//   door  0..1               the glass double door's two leaves slide apart
//   lit   0..1               share of the tower's office windows lit (at night x0.45); HER window stays lit if lit > 0
//   moon  0..1               extra glow of the moon (a bigger halo and ring)
import * as THREE from "three";
import type { Kit } from "../../../kit/props/kit";
import { Part } from "../../../kit/props/kit";
import type { PlaceDef } from "../../../kit/day/sets";
import { BAKED_LIGHT } from "../../../kit/day/sets";
import type { CastLight } from "../../group/kit/cast";
import type { EnvSpec } from "../../bt/pbr";
import type { PlaceBuild, PlaceLook, ParamValue } from "../../../kit/day/types";
import { ceilQuad } from "../../romeo/sets/parts/b_common";
import { ISLAND, STREET as S } from "../places";
import { maker, boxG, paint, rng, css, blotch, NOINK, glowCard, lightPool, levelQuad, tileUV, bar, FONT, lightRig, V, flatFace } from "./common";
import { buildLobby } from "./lobby";
import { buildAvenue } from "./avenue";

const X0 = ISLAND.street;
const WZ: number = S.wallZ, WB = WZ - 0.3;             // the podium wall's front and back faces
const POD = 4.4, CORN = 4.65;                  // the podium's top, its cornice's top
const FAR_X = -96, RIGHT_X = 152;                             // how far the street goes on to the left (scene J looks down it)
const BAY = { x0: -2.0, x1: 2.0, top: 3.4 };   // the glazed entrance bay
const SHOP = { x0: -5.2, x1: -2.2, y0: 0.45, y1: 2.7, back: WZ - 2.2 };
const TW = { x0: -0.6, cols: 10, cw: 1.5, fh: 3.6, floors: 25 };   // the tower shaft (front face at z = WB)
const LAMP_HEAD = V(1.45, 2.95, S.lamp.z);
/** the moon: its direction from the usual camera spot (0.3, 1.5, 1.6): 26 deg left of -z, 40 deg up; 150 m away */
const MOON_DIR = (() => { const az = (-26 * Math.PI) / 180, el = (40 * Math.PI) / 180; return V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)); })();
const MOON_AT = V(0.3, 1.5, 1.6).addScaledVector(MOON_DIR, 150);
/** the moon's centre (street local), for a camera that tilts up to it */
export const MOON_LOCAL: [number, number, number] = [MOON_AT.x, MOON_AT.y, MOON_AT.z];
/** HER window: third floor up (the second office floor over the podium), the third column right of the tower's left edge */
const HERS = { i: 2, j: 1 };
export const STREET_HER_WINDOW = { x: TW.x0 + TW.cw * (HERS.i + 0.5), y: CORN + TW.fh * HERS.j + 2.25, z: WB } as const;

export type StreetTime = "dusk" | "night";
type TL = {
  key: [number, number, number]; keyCol: string; keyK: number; hemi: [string, string, number]; lampK: number;
  env: number; tint: string; sky: number; skyline: string; tower: string; shop: number; shopPool: number; lobby: number; spill: number; moon: boolean; litK: number; cast: Partial<CastLight>;
};
const TL_: Record<StreetTime, TL> = {
  dusk: {
    key: [-0.45, 0.55, 0.7], keyCol: "#ffb890", keyK: 0.6, hemi: ["#7a8cd0", "#363648", 1.3], lampK: 3.5,
    env: 1.0, tint: "#f0f0ff", sky: 0, skyline: "#5d6688", tower: "#8c98bc", shop: 1.0, shopPool: 0.3, lobby: 0.84, spill: 0.22, moon: false, litK: 1,
    cast: flatFace({ key: [0.62, 0.5, 0.6], tint: [1.0, 0.88, 0.76], tintK: 0.55, gain: 0.96, grad: 0.22, shade: [0.92, 0.96, 1.4], shadeK: 0.44, broad: 0.24, sheen: 0.16, edge: 0.16 }) as unknown as Partial<CastLight>,
  },
  night: {
    key: [-0.4, 0.8, 0.45], keyCol: "#9fb2e0", keyK: 0.25, hemi: ["#3e4c80", "#1a1822", 1.0], lampK: 9,
    env: 0.4, tint: "#a4acc4", sky: 1, skyline: "#222a44", tower: "#4c5674", shop: 0.62, shopPool: 0.16, lobby: 0.9, spill: 0.42, moon: true, litK: 0.45,
    cast: flatFace({ key: [0.66, 0.52, 0.54], tint: [1.0, 0.8, 0.6], tintK: 0.72, gain: 0.9, grad: 0.24, shade: [0.88, 0.94, 1.5], shadeK: 0.5, broad: 0.3, sheen: 0.26, edge: 0.2 }, 0.1) as unknown as Partial<CastLight>,
  },
};
const FILL: EnvSpec = {
  frame: "world",
  stops: [[-90, [0.2, 0.19, 0.22]], [0, [0.36, 0.38, 0.48]], [90, [0.4, 0.45, 0.62]]],
  boxes: [{ az: 100, el: 20, rot: 0, w: 40, h: 24, soft: 18, col: [0.95, 0.78, 0.6] }],
};
const LOOK: PlaceLook = {
  bg: "#141a2e",
  ao: { aoRadius: 0.5, distanceFalloff: 1.0, intensity: 1.6, color: "#1c1e2c" },
  cast: { bodyGrad: 0.16, sideTint: [0.9, 0.92, 1.0], wrap: [30, 60], bodySat: 0.13, lift: 0.03, contactLen: 0.3, ...TL_.dusk.cast, ...BAKED_LIGHT } as unknown as CastLight,
  fill: FILL,
  bloom: 0.5,
};
const PARAMS: Record<string, ParamValue> = { time: "dusk", door: 0, lit: 0.5, moon: 0 };

// ===================================================================================================== paintings
const paverTex = () => paint(512, 512, (g, W, H) => {
  const r = rng(401), n = 4, c = W / n;
  g.fillStyle = "#56585e"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const k = r(), base = k < 0.33 ? "#8d8f95" : k < 0.66 ? "#85878d" : "#929398";
    g.fillStyle = base; g.fillRect(i * c + 3, j * c + 3, c - 6, c - 6);
    for (let q = 0; q < 4; q++) blotch(g, i * c + c * r(), j * c + c * r(), c * (0.15 + 0.3 * r()), r() < 0.5 ? "#77797f" : "#9c9da2", 0.18);
  }
  const r2 = rng(402);
  for (let q = 0; q < 6; q++) blotch(g, W * r2(), H * r2(), W * (0.05 + 0.08 * r2()), "#5e6066", 0.12);   // old stains
}, true);
const stoneTex = (seed: number, base: string) => paint(512, 512, (g, W, H) => {
  const r = rng(seed); g.fillStyle = "#4e5258"; g.fillRect(0, 0, W, H);
  const cw = W / 2, ch = H / 4;
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
    g.fillStyle = base; g.fillRect(i * cw + 2, j * ch + 2, cw - 4, ch - 4);
    for (let q = 0; q < 5; q++) blotch(g, i * cw + cw * r(), j * ch + ch * r(), cw * (0.12 + 0.3 * r()), r() < 0.5 ? "#6c7076" : "#8a8e94", 0.14);
  }
  for (let q = 0; q < 4; q++) { const x = W * r(); g.fillStyle = css("#555a62", 0.12); g.fillRect(x, 0, 6 + 10 * r(), H); }   // rain streaks
}, true);
const graniteTex = () => paint(256, 256, (g, W, H) => {
  const r = rng(405); g.fillStyle = "#9c9a96"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 18; i++) blotch(g, W * r(), H * r(), W * (0.08 + 0.15 * r()), r() < 0.5 ? "#8a8884" : "#aaa8a2", 0.18);
}, true);
const towerTex = () => paint(128, 256, (g, W, H) => {
  // one cell: 1.5 m x 3.6 m; spandrel at the bottom (0.95 m), glass above, mullions at the sides
  const sp = H * (0.95 / 3.6);
  const gr = g.createLinearGradient(0, 0, 0, H - sp); gr.addColorStop(0, "#56688c"); gr.addColorStop(1, "#3a4866");
  g.fillStyle = gr; g.fillRect(0, 0, W, H - sp);
  g.fillStyle = css("#9aaccc", 0.16); g.beginPath(); g.moveTo(W * 0.15, 0); g.lineTo(W * 0.45, 0); g.lineTo(W * 0.2, H - sp); g.lineTo(W * 0.02, H - sp); g.fill();
  g.fillStyle = "#5d6270"; g.fillRect(0, H - sp, W, sp);
  g.fillStyle = "#4a4e5a"; g.fillRect(0, H - sp, W, 4);
  g.fillStyle = "#6c7280"; g.fillRect(0, 0, 6, H); g.fillRect(W - 6, 0, 6, H);
}, true);
const litWinTex = () => paint(64, 128, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#ffffff"); gr.addColorStop(0.25, "#f2ece2"); gr.addColorStop(1, "#c8bca8");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffffff"; g.fillRect(4, 8, W - 8, 5);                         // a ceiling light strip
  blotch(g, W * 0.5, H * 0.2, W * 0.6, "#ffffff", 0.5);
  g.fillStyle = css("#8a7e6c", 0.35); g.fillRect(0, H * 0.8, W, H * 0.2);       // desks below the sill line
});
const skyTex = (night: boolean) => paint(1024, 512, (g, W, H) => {
  // equirect: canvas top = zenith, middle = horizon
  const gr = g.createLinearGradient(0, 0, 0, H);
  if (night) { gr.addColorStop(0, "#060a18"); gr.addColorStop(0.3, "#0b1328"); gr.addColorStop(0.46, "#1c2846"); gr.addColorStop(0.5, "#2a3452"); gr.addColorStop(1, "#141826"); }
  else { gr.addColorStop(0, "#1a2656"); gr.addColorStop(0.18, "#2c3c78"); gr.addColorStop(0.27, "#5c5a98"); gr.addColorStop(0.34, "#b8748e"); gr.addColorStop(0.41, "#ec9a6c"); gr.addColorStop(0.5, "#f6b878"); gr.addColorStop(1, "#2e2a3a"); }
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const r = rng(night ? 411 : 412);
  if (!night) for (let i = 0; i < 14; i++) blotch(g, W * r(), H * (0.24 + 0.12 * r()), W * (0.04 + 0.05 * r()), "#c47a7c", 0.18);   // pink cloud wisps
});
/** v6 (Jay's note on v5 f4092, "props untextured"): the noodle shop's outdoor table and stools in pale wood, the
 *  grain across the top, a darker ring at the rim */
const tableTex = (seed: number, base: string, grain: string) => paint(256, 256, (g, W, H) => {
  const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) {
    const y0 = r() * H, a = 1.5 + 4 * r(), k = 0.01 + 0.025 * r(), ph = r() * 7;
    g.strokeStyle = css(grain, 0.16 + 0.22 * r()); g.lineWidth = 0.8 + 1.4 * r();
    g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = y0 + a * Math.sin(x * k + ph); if (x === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  }
  g.strokeStyle = css(grain, 0.55); g.lineWidth = 7; g.beginPath(); g.arc(W / 2, H / 2, W / 2 - 4, 0, Math.PI * 2); g.stroke();
});
/** the napkin box's print: cream with a red band and 面 in a circle */
const napkinTex = () => paint(128, 96, (g, W, H) => {
  g.fillStyle = "#f4efe4"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#c8332b"; g.fillRect(0, H * 0.62, W, H * 0.16);
  g.strokeStyle = "#c8332b"; g.lineWidth = 4; g.beginPath(); g.arc(W / 2, H * 0.34, H * 0.2, 0, Math.PI * 2); g.stroke();
  g.fillStyle = "#c8332b"; g.font = `900 ${Math.round(H * 0.26)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("面", W / 2, H * 0.35);
});
/** a soft contact shadow */
const shadowTex = () => paint(64, 64, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2);
  gr.addColorStop(0, "rgba(22,18,26,0.6)"); gr.addColorStop(0.5, "rgba(22,18,26,0.38)"); gr.addColorStop(1, "rgba(22,18,26,0)");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
});
const moonTex = () => paint(256, 256, (g, W) => {
  const c = W / 2, R = W * 0.48;
  g.clearRect(0, 0, W, W);
  const gr = g.createRadialGradient(c - R * 0.2, c - R * 0.2, R * 0.1, c, c, R); gr.addColorStop(0, "#fffbec"); gr.addColorStop(0.8, "#fbefd0"); gr.addColorStop(1, "#efdfb8");
  g.fillStyle = gr; g.beginPath(); g.arc(c, c, R, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(c, c, R, 0, 7); g.clip();
  const r = rng(415);
  for (const [x, y, s] of [[-0.25, -0.2, 0.28], [0.15, -0.3, 0.2], [0.25, 0.05, 0.24], [-0.05, 0.25, 0.18], [-0.35, 0.15, 0.14]]) blotch(g, c + x * R, c + y * R, s * R, "#d8cba8", 0.55);
  for (let i = 0; i < 9; i++) { g.strokeStyle = css("#e2d4b0", 0.6); g.lineWidth = 2; g.beginPath(); g.arc(c + (r() - 0.5) * R * 1.4, c + (r() - 0.5) * R * 1.4, 4 + 8 * r(), 0, 7); g.stroke(); }
  g.restore();
});
const cloudTex = () => paint(512, 256, (g, W, H) => {
  g.clearRect(0, 0, W, H); const r = rng(417);
  for (let k = 0; k < 3; k++) { const y = H * (0.3 + 0.22 * k); for (let i = 0; i < 26; i++) { const x = W * (0.08 + 0.84 * r()); g.fillStyle = css("#ffffff", 0.05 + 0.06 * r()); g.beginPath(); g.ellipse(x, y + 10 * (r() - 0.5), W * (0.04 + 0.08 * r()), 5 + 7 * r(), 0, 0, 7); g.fill(); } }
});
const ringTex = () => paint(256, 256, (g, W) => {
  const c = W / 2, gr = g.createRadialGradient(c, c, 0, c, c, c);
  gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(0.62, "rgba(255,255,255,0)"); gr.addColorStop(0.8, "rgba(255,255,255,0.9)"); gr.addColorStop(0.86, "rgba(255,240,220,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, W, W);
});
const skylineTex = () => paint(2048, 512, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  const r = rng(421); let x = 0;
  const tops: [number, number, number][] = [];
  while (x < W) {
    const w = 50 + 110 * r(), h = H * (0.3 + 0.62 * r() * r());
    g.fillStyle = "#ffffff"; g.fillRect(x, H - h, w, h);
    if (r() < 0.3) g.fillRect(x + w * 0.4, H - h - 30, 4, 30);    // a mast
    tops.push([x, w, h]); x += w + 6 * r();
  }
  for (const [bx, w, h] of tops) for (let y = H - h + 10; y < H - 6; y += 12) for (let q = bx + 6; q < bx + w - 6; q += 10) if (r() < 0.16) { g.fillStyle = r() < 0.6 ? "#ffd99a" : "#e6eeff"; g.fillRect(q, y, 5, 6); }
  for (const [bx, w, h] of tops) if (h > H * 0.62) { g.fillStyle = "#ff5040"; g.fillRect(bx + w / 2 - 3, H - h - 4, 6, 6); }
});
/** v8 (the owner: "more detailed background"): THE BACK OF THE NOODLE SHOP behind scene F's table, seen through the
 *  window (3.0 x 2.75 m at 512 px a metre, drawn with the props' brown line). Left: the hatch into the kitchen (the hood
 *  and its lamp, a ladle, a skimmer and a cleaver on the rail, two stock pots on the range, the order slips pegged up).
 *  Right: the five menu tags on the beam (where they always hung), the licence and the hygiene card under them, the
 *  lantern, a short shelf with bowls and the flask. Along the bottom the counter: the chopstick tub, the
 *  pay-by-code stand, two steamers, the lucky cat. THE TOP HALF METRE STAYS PLAIN AND IN SHADE: in the three-shot the
 *  REC row lies over that part of the window. */
const SHOP_INK = "#3b2415";
type ShopPen = ReturnType<typeof shopPen>;
/** the pen the shop's walls are drawn with: metres from the wall's left and from the floor */
const shopPen = (g: CanvasRenderingContext2D, m: number, H: number) => {
  const X = (u: number) => u * m, Y = (v: number) => H - v * m;
  const path = (pts: number[][], close = true) => { g.beginPath(); pts.forEach(([u, v], i) => (i ? g.lineTo(X(u), Y(v)) : g.moveTo(X(u), Y(v)))); if (close) g.closePath(); };
  const stroke = (w: number, col = SHOP_INK) => { g.strokeStyle = col; g.lineWidth = w * m; g.lineJoin = "round"; g.lineCap = "round"; g.stroke(); };
  const shape = (pts: number[][], fill: string, w = 0.011) => { path(pts); g.fillStyle = fill; g.fill(); if (w) stroke(w); };
  const box = (u0: number, v0: number, u1: number, v1: number, fill: string, w = 0.011) => shape([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], fill, w);
  const oval = (u: number, v: number, ru: number, rv: number, fill: string, w = 0.011, rot = 0) => { g.beginPath(); g.ellipse(X(u), Y(v), ru * m, rv * m, rot, 0, 7); g.fillStyle = fill; g.fill(); if (w) stroke(w); };
  const rod = (pts: number[][], w: number, col: string) => { path(pts, false); stroke(w + 0.012); path(pts, false); stroke(w, col); };
  const tint = (u0: number, v0: number, u1: number, v1: number, col: string) => { g.fillStyle = col; g.fillRect(X(u0), Y(v1), (u1 - u0) * m, (v1 - v0) * m); };
  const puff = (u: number, v: number, r: number, a: number, col = "#ffffff") => blotch(g, X(u), Y(v), r * m, col, a);
  const text = (s: string, u: number, v: number, size: number, col: string) => { g.fillStyle = col; g.font = `bold ${Math.round(size * m)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, X(u), Y(v)); };
  /** the wall itself: lamp-lit cream, in shade under the ceiling; white tiles from v0 to v1 with the red line over them */
  const wall = (W: number, wide: number, t0: number, t1: number) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#8a5f37"); gr.addColorStop(0.25, "#b58653"); gr.addColorStop(0.44, "#e6bd82"); gr.addColorStop(0.6, "#eec58a"); gr.addColorStop(1, "#d2a166");
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    tint(0, t0, wide, t1, "#f4ecda");
    g.strokeStyle = "rgba(158,128,94,0.5)"; g.lineWidth = 2; g.beginPath();
    for (let v = t1 - 0.1; v > t0; v -= 0.1) { g.moveTo(0, Y(v)); g.lineTo(W, Y(v)); }
    for (let u = 0.05; u < wide; u += 0.1) { g.moveTo(X(u), Y(t1)); g.lineTo(X(u), Y(t0)); }
    g.stroke();
    tint(0, t1, wide, t1 + 0.025, "#b8322a");
  };
  return { X, Y, path, stroke, shape, box, oval, rod, tint, puff, text, wall };
};
const shopTex = () => paint(1536, 1408, (g, W, H) => {
  const m = W / 3.0, pen: ShopPen = shopPen(g, m, H), { X, Y, path, stroke, shape, box, oval, rod, tint, puff, text } = pen;
  const SHADOW = "rgba(80,44,18,0.18)", STEEL = "#9a9fa5";
  pen.wall(W, 3, 1.0, 1.36);
  // the beam the tags hang from; the lantern's cord (behind the fourth tag)
  tint(0, 2.645, 3, 2.75, "#5c3b22"); tint(0, 2.645, 3, 2.662, "#7a5433"); path([[0, 2.645], [3, 2.645]], false); stroke(0.008);
  path([[2.5, 2.645], [2.5, 2.03]], false); stroke(0.006);
  ["牛肉面", "炸酱面", "酸辣粉", "排骨面", "馄饨"].forEach((s, i) => {
    const u = 1.43 + i * 0.297, v0 = 2.062, v1 = 2.578, n = [...s].length, step = 0.128;
    path([[u + 0.125, 2.645], [u + 0.125, v1]], false); stroke(0.006);
    tint(u + 0.016, v0 - 0.022, u + 0.266, v1 - 0.022, SHADOW);
    box(u, v0, u + 0.25, v1, "#bb3229");
    g.strokeStyle = "#f0c98a"; g.lineWidth = 0.006 * m; g.strokeRect(X(u + 0.022), Y(v1 - 0.022), 0.206 * m, (v1 - v0 - 0.044) * m);
    [...s].forEach((ch, k) => text(ch, u + 0.125, (v0 + v1) / 2 + ((n - 1) * step) / 2 - k * step, 0.105, "#fff4e0"));
  });

  // ---- the hatch into the kitchen
  const h0 = 0.16, h1 = 1.42, hb = 1.12, ht = 2.02;
  g.save(); path([[h0, hb], [h1, hb], [h1, ht], [h0, ht]]); g.clip();
  const kg = g.createLinearGradient(0, Y(ht), 0, Y(hb)); kg.addColorStop(0, "#c2a070"); kg.addColorStop(0.4, "#f3e2bc"); kg.addColorStop(1, "#e6cf9e");
  g.fillStyle = kg; g.fillRect(X(h0), Y(ht), (h1 - h0) * m, (ht - hb) * m);
  g.strokeStyle = "rgba(150,118,80,0.4)"; g.lineWidth = 2; g.beginPath();
  for (let v = hb + 0.05; v < ht; v += 0.1) { g.moveTo(X(h0), Y(v)); g.lineTo(X(h1), Y(v)); }
  for (let u = h0 + 0.03; u < h1; u += 0.1) { g.moveTo(X(u), Y(ht)); g.lineTo(X(u), Y(hb)); }
  g.stroke();
  puff(0.79, 1.66, 0.55, 0.55, "#fff4cf");                                                    // the hood's lamp on the tiles
  shape([[0.3, ht + 0.02], [1.28, ht + 0.02], [1.37, 1.8], [0.21, 1.8]], "#c3c7cb");         // the hood
  shape([[0.34, ht], [0.5, ht], [0.43, 1.81], [0.26, 1.81]], "rgba(255,255,255,0.4)", 0);
  for (let i = 0; i < 4; i++) for (const v of [1.93, 1.87]) { path([[0.62 + i * 0.17, v], [0.72 + i * 0.17, v]], false); stroke(0.014, "#7c8188"); }
  box(0.19, 1.74, 1.39, 1.8, "#a6abb0");
  rod([[0.27, 1.69], [1.33, 1.69]], 0.012, STEEL);                                            // the rail, and what hangs from it
  rod([[0.4, 1.69], [0.4, 1.57]], 0.012, STEEL); oval(0.4, 1.535, 0.045, 0.04, "#cfd3d6");
  rod([[0.54, 1.69], [0.54, 1.585]], 0.012, STEEL); oval(0.54, 1.535, 0.052, 0.05, "#e3e5e6");
  for (const d of [-0.022, 0, 0.022]) { path([[0.54 + d, 1.572], [0.54 + d, 1.498]], false); stroke(0.004, "#8b9096"); path([[0.5, 1.535 + d], [0.58, 1.535 + d]], false); stroke(0.004, "#8b9096"); }
  rod([[0.7, 1.69], [0.7, 1.63]], 0.014, "#6b4a2e"); box(0.655, 1.5, 0.745, 1.63, "#d5d8db"); tint(0.662, 1.507, 0.738, 1.522, "rgba(255,255,255,0.7)");
  path([[1.3, 1.69], [1.3, 1.42]], false); stroke(0.006);
  for (let i = 0; i < 7; i++) oval(1.3 + (i % 2 ? 0.03 : -0.03), 1.635 - i * 0.034, 0.034, 0.014, i % 3 ? "#c8301f" : "#a82418", 0.006, i % 2 ? -0.6 : 0.6);
  const pot = (u0: number, u1: number, v1: number, col: string, hi: string) => {
    box(u0 - 0.055, v1 - 0.105, u0, v1 - 0.06, "#8b9096"); box(u1, v1 - 0.105, u1 + 0.055, v1 - 0.06, "#8b9096");      // its handles
    box(u0, hb - 0.03, u1, v1, col);
    tint(u0 + 0.035, hb, u0 + 0.075, v1 - 0.03, hi); tint(u1 - 0.075, hb, u1 - 0.008, v1 - 0.012, "rgba(60,66,76,0.2)");
    box(u0 - 0.018, v1 - 0.012, u1 + 0.018, v1 + 0.022, hi);                                                               // the rolled rim
  };
  pot(0.27, 0.71, 1.47, "#c5c9cd", "#eceeef");
  pot(0.81, 1.21, 1.4, "#b4b9be", "#dfe2e4");
  oval(0.5, 1.527, 0.215, 0.032, "#d9dcde", 0.011, -0.1); oval(0.505, 1.566, 0.03, 0.02, SHOP_INK, 0);   // pot one's lid, tipped up
  rod([[1.03, 1.42], [1.17, 1.62]], 0.016, STEEL);                                                      // a ladle standing in pot two
  for (const [u, v, r, a] of [[0.36, 1.57, 0.1, 0.5], [0.43, 1.71, 0.13, 0.4], [0.37, 1.87, 0.16, 0.3], [0.99, 1.5, 0.09, 0.4], [0.95, 1.64, 0.12, 0.3], [1.01, 1.8, 0.15, 0.22]]) puff(u, v, r, a);
  g.restore();
  // the order slips pegged on a wire across it
  path([[h0, 1.975], [h1, 1.975]], false); stroke(0.004, "#6b4a2e");
  [-0.05, 0.04, -0.02, 0.06].forEach((rot, i) => {
    g.save(); g.translate(X(0.5 + i * 0.2), Y(1.975)); g.rotate(rot);
    g.fillStyle = "#fbf6ea"; g.fillRect(-0.04 * m, 0, 0.08 * m, 0.125 * m); g.strokeStyle = SHOP_INK; g.lineWidth = 0.006 * m; g.strokeRect(-0.04 * m, 0, 0.08 * m, 0.125 * m);
    g.fillStyle = "rgba(90,80,70,0.6)"; for (let k = 0; k < 3; k++) g.fillRect(-0.027 * m, (0.034 + k * 0.028) * m, (0.054 - 0.014 * (k % 2)) * m, 0.006 * m);
    g.fillStyle = "#c8322a"; g.fillRect(-0.012 * m, -0.01 * m, 0.024 * m, 0.024 * m);
    g.restore();
  });
  // its frame, the steel shelf the bowls are passed over, the bell
  box(h0 - 0.055, hb, h0, ht + 0.055, "#8a5a36"); box(h1, hb, h1 + 0.055, ht + 0.055, "#8a5a36"); box(h0 - 0.055, ht, h1 + 0.055, ht + 0.055, "#9a6840");
  tint(h0 - 0.1, hb - 0.09, h1 + 0.1, hb - 0.055, SHADOW);
  box(h0 - 0.1, hb - 0.055, h1 + 0.1, hb, "#cfd2d5"); tint(h0 - 0.09, hb - 0.02, h1 + 0.09, hb - 0.009, "rgba(255,255,255,0.65)");
  shape([[1.3, hb], [1.4, hb], [1.385, hb + 0.045], [1.315, hb + 0.045]], "#e8b04a", 0.008); oval(1.35, hb + 0.055, 0.014, 0.012, "#f6d98a", 0.006);

  // ---- under the tags: the licence, the hygiene card, the lantern
  tint(1.635, 1.765, 1.935, 1.975, SHADOW);
  box(1.62, 1.78, 1.92, 1.99, "#8a5a36"); box(1.642, 1.802, 1.898, 1.968, "#fbf4e2", 0.005);
  text("营业执照", 1.77, 1.936, 0.04, "#b8322a");
  g.fillStyle = "rgba(90,80,70,0.55)"; for (let k = 0; k < 4; k++) g.fillRect(X(1.665), Y(1.898 - k * 0.022), (0.15 - 0.03 * (k % 2)) * m, 0.006 * m);
  g.beginPath(); g.arc(X(1.855), Y(1.838), 0.022 * m, 0, 7); stroke(0.006, "#c8322a");
  tint(2.015, 1.765, 2.185, 1.975, SHADOW);
  box(2.0, 1.78, 2.17, 1.99, "#ffffff"); tint(2.006, 1.948, 2.164, 1.984, "#3aa655");
  oval(2.085, 1.865, 0.056, 0.056, "#3aa655", 0.006);
  oval(2.065, 1.882, 0.008, 0.01, "#ffffff", 0); oval(2.105, 1.882, 0.008, 0.01, "#ffffff", 0);
  g.beginPath(); g.arc(X(2.085), Y(1.87), 0.03 * m, 0.18 * Math.PI, 0.82 * Math.PI); stroke(0.008, "#ffffff");
  puff(2.5, 1.86, 0.42, 0.3, "#ff8a5a");
  box(2.465, 2.0, 2.535, 2.035, "#e8b04a", 0.008);
  oval(2.5, 1.86, 0.15, 0.16, "#d8402e");
  for (const k of [0.38, 0.72]) { g.beginPath(); g.ellipse(X(2.5), Y(1.86), 0.15 * k * m, 0.16 * m, 0, 0, 7); stroke(0.006, "rgba(120,24,16,0.55)"); }
  oval(2.44, 1.925, 0.026, 0.05, "rgba(255,226,196,0.5)", 0, 0.35);
  box(2.465, 1.685, 2.535, 1.718, "#e8b04a", 0.008);
  for (const d of [-0.022, 0, 0.022]) { path([[2.5 + d, 1.685], [2.5 + d * 1.4, 1.615]], false); stroke(0.007, "#e8b04a"); }

  // ---- the shelf, right of where his hat stands in the three-shot (things behind the hat read as things on it):
  //      three bowls under the lantern, the flask
  tint(2.32, 1.345, 2.94, 1.4, SHADOW);
  for (const u of [2.4, 2.84]) shape([[u, 1.4], [u + 0.1, 1.4], [u, 1.3]], "#7a5232", 0.008);
  box(2.3, 1.4, 2.96, 1.44, "#9a6840");
  const bu = 2.5;
  shape([[bu - 0.125, 1.515], [bu + 0.125, 1.515], [bu + 0.07, 1.44], [bu - 0.07, 1.44]], "#f6f1e6");
  for (let i = 0; i < 2; i++) { const v = 1.515 + i * 0.03; shape([[bu - 0.125, v + 0.03], [bu + 0.125, v + 0.03], [bu + 0.113, v], [bu - 0.113, v]], i % 2 ? "#f6f1e6" : "#ece5d6"); }
  for (let i = 0; i < 3; i++) tint(bu - 0.112, 1.497 + i * 0.03, bu + 0.112, 1.505 + i * 0.03, "#3a6ea8");
  box(2.73, 1.44, 2.875, 1.69, "#c93a2e"); tint(2.745, 1.46, 2.768, 1.67, "rgba(255,255,255,0.3)"); oval(2.812, 1.56, 0.034, 0.04, "#f6e6c2", 0.005);
  box(2.762, 1.69, 2.843, 1.755, "#cfd3d6"); rod([[2.875, 1.66], [2.93, 1.64], [2.93, 1.52], [2.875, 1.5]], 0.014, "#cfd3d6");

  // ---- the counter: the planked front with its red band, the top; what stands on it
  tint(0, 0, 3, 0.985, "#8f5c36");
  g.beginPath(); for (let u = 0.1; u < 3; u += 0.2) { g.moveTo(X(u), Y(0.985)); g.lineTo(X(u), Y(0)); } stroke(0.006, "rgba(59,36,21,0.45)");
  tint(0, 0.72, 3, 0.8, "#b8322a"); tint(0, 0.728, 3, 0.736, "#e8b04a"); tint(0, 0.784, 3, 0.792, "#e8b04a");
  tint(0, 0.9, 3, 0.985, "rgba(59,36,21,0.22)");
  box(-0.1, 0.985, 3.1, 1.05, "#b9814f"); tint(0, 1.03, 3, 1.042, "rgba(255,236,200,0.5)");
  for (const [d, t] of [[-0.035, 1.34], [-0.012, 1.36], [0.012, 1.33], [0.035, 1.35]]) rod([[1.565 + d * 0.5, 1.15], [1.565 + d, t]], 0.008, "#d9b678");
  box(1.51, 1.05, 1.62, 1.21, "#4f7d5a"); tint(1.522, 1.06, 1.544, 1.2, "rgba(255,255,255,0.25)");
  box(2.22, 1.05, 2.38, 1.072, "#d0d4d8", 0.006); box(2.235, 1.072, 2.365, 1.262, "#ffffff"); tint(2.241, 1.212, 2.359, 1.256, "#2aae67");
  { const r = rng(433); g.fillStyle = "#26303a"; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (r() < 0.55 || (i < 2 && j < 2) || (i > 3 && j < 2) || (i < 2 && j > 3)) g.fillRect(X(2.252 + i * 0.016), Y(1.196 - j * 0.016), 0.014 * m, 0.014 * m); }
  const s0 = 2.42, s1 = 2.74;
  for (let i = 0; i < 2; i++) { const v = 1.05 + i * 0.1; box(s0, v, s1, v + 0.1, "#e0bd7c"); tint(s0 + 0.006, v + 0.014, s1 - 0.006, v + 0.03, "#b98f52"); tint(s0 + 0.006, v + 0.068, s1 - 0.006, v + 0.084, "#b98f52"); }
  g.beginPath(); g.moveTo(X(s0 - 0.012), Y(1.25)); g.quadraticCurveTo(X((s0 + s1) / 2), Y(1.37), X(s1 + 0.012), Y(1.25)); g.closePath(); g.fillStyle = "#d2aa66"; g.fill(); stroke(0.011);
  oval((s0 + s1) / 2, 1.312, 0.026, 0.014, "#8a5a36", 0.006);
  puff(2.5, 1.37, 0.09, 0.28); puff(2.63, 1.5, 0.12, 0.18);
  const cu = 2.868, cb = 1.05;                                                                           // the lucky cat, its paw up
  oval(cu - 0.098, cb + 0.262, 0.03, 0.058, "#f8f4ea", 0.011, 0.25);
  oval(cu, cb + 0.105, 0.098, 0.106, "#f8f4ea");
  for (const k of [-1, 1]) shape([[cu + k * 0.084, cb + 0.285], [cu + k * 0.062, cb + 0.345], [cu + k * 0.024, cb + 0.298]], "#f8f4ea");
  oval(cu, cb + 0.235, 0.09, 0.078, "#f8f4ea");
  for (const k of [-1, 1]) { shape([[cu + k * 0.07, cb + 0.292], [cu + k * 0.061, cb + 0.325], [cu + k * 0.04, cb + 0.3]], "#f0a0a0", 0); g.beginPath(); g.arc(X(cu + k * 0.035), Y(cb + 0.24), 0.017 * m, Math.PI, 2 * Math.PI); stroke(0.007); path([[cu + k * 0.05, cb + 0.218], [cu + k * 0.1, cb + 0.224]], false); stroke(0.004); }
  oval(cu, cb + 0.222, 0.008, 0.006, "#d84030", 0);
  box(cu - 0.066, cb + 0.156, cu + 0.066, cb + 0.178, "#d84030", 0.006); oval(cu, cb + 0.15, 0.019, 0.019, "#f2c24a", 0.006);
  oval(cu + 0.022, cb + 0.075, 0.036, 0.046, "#f2c24a", 0.006);

  // the lamp's pool in the middle of the wall; the counter's front falling into shade
  puff(1.5, 1.55, 1.3, 0.12, "#fff0c8");
  const vg = g.createLinearGradient(0, Y(0.95), 0, H); vg.addColorStop(0, "rgba(60,30,10,0)"); vg.addColorStop(1, "rgba(60,30,10,0.3)"); g.fillStyle = vg; g.fillRect(0, Y(0.95), W, H - Y(0.95));
});
/** v8: the shop's right wall (2.2 m from the back, u = 0, to the window, by 2.75 m; the three-shot sees it edge-on at the
 *  right of the window). The tiles and the red line come round from the back wall; a poster of the house noodles; an
 *  apron on a row of hooks. Its top stays plain and in shade, like the others. */
const shopRightTex = () => paint(704, 880, (g, W, H) => {
  const m = W / 2.2, pen: ShopPen = shopPen(g, m, H), { X, Y, path, stroke, shape, box, oval, tint, puff, text } = pen;
  pen.wall(W, 2.2, 0, 1.36);
  tint(0, 0, 2.2, 0.1, "#8f5c36");
  // the poster
  tint(0.585, 1.465, 1.345, 2.005, "rgba(80,44,18,0.18)");
  box(0.56, 1.49, 1.32, 2.03, "#fbf1dc");
  tint(0.572, 1.9, 1.308, 2.018, "#bb3229"); text("招牌牛肉面", 0.94, 1.958, 0.085, "#fff4e0");
  puff(0.86, 1.82, 0.12, 0.5); puff(0.98, 1.84, 0.1, 0.4);
  shape([[0.68, 1.72], [1.2, 1.72], [1.1, 1.56], [0.78, 1.56]], "#f6f1e6"); tint(0.71, 1.69, 1.17, 1.705, "#3a6ea8");
  oval(0.94, 1.725, 0.26, 0.045, "#b9682c"); oval(0.86, 1.735, 0.07, 0.02, "#7a3a1c", 0.006); oval(1.02, 1.728, 0.06, 0.018, "#7a3a1c", 0.006);
  for (const u of [0.74, 0.8, 1.1, 1.14]) oval(u, 1.722, 0.014, 0.008, "#4f8a3a", 0);
  text("¥18", 1.2, 1.535, 0.06, "#bb3229");
  // the hooks and the apron
  box(1.52, 1.78, 2.08, 1.81, "#8a5a36");
  for (const u of [1.6, 1.8, 2.0]) { path([[u, 1.78], [u, 1.74], [u + 0.025, 1.74]], false); stroke(0.01, "#5c626c"); }
  shape([[1.72, 1.74], [1.88, 1.74], [1.93, 1.2], [1.67, 1.2]], "#f6f1e6"); path([[1.76, 1.74], [1.8, 1.79], [1.84, 1.74]], false); stroke(0.008);
  box(1.735, 1.36, 1.865, 1.48, "#ece2cc", 0.006); tint(1.672, 1.2, 1.928, 1.225, "#bb3229");
  void oval; void X; void Y;
});
/** v8: the front of the low counter that stands before the hatch (1.3 x 0.95 m): the same planks and red band */
const shopCounterTex = () => paint(512, 374, (g, W, H) => {
  const m = W / 1.3, { tint, stroke } = shopPen(g, m, H), Y = (v: number) => H - v * m;
  tint(0, 0, 1.3, 0.95, "#96623a");
  g.beginPath(); for (let u = 0.05; u < 1.3; u += 0.2) { g.moveTo(u * m, 0); g.lineTo(u * m, H); } stroke(0.006, "rgba(59,36,21,0.45)");
  tint(0, 0.67, 1.3, 0.75, "#b8322a"); tint(0, 0.678, 1.3, 0.686, "#e8b04a"); tint(0, 0.734, 1.3, 0.742, "#e8b04a");
  tint(0, 0.86, 1.3, 0.95, "rgba(59,36,21,0.22)"); tint(0, 0, 1.3, 0.08, "rgba(59,36,21,0.3)");
  const vg = g.createLinearGradient(0, Y(0.6), 0, H); vg.addColorStop(0, "rgba(60,30,10,0)"); vg.addColorStop(1, "rgba(60,30,10,0.25)"); g.fillStyle = vg; g.fillRect(0, Y(0.6), W, H - Y(0.6));
});
/** THE SHOP'S LEFT WALL (v6, owner's note 21 on v5: "set too linear, cheap"): what the step scenes see through the
 *  window, behind his head. 2.2 m (u: from the window, 0, to the back, 1) by 2.75 m. Cream tiles to 1 m, a lit drinks
 *  fridge by the window, the price board over a shelf with a lucky cat and jars, a wall clock, a 福 diamond, a calendar.
 *  Its top 0.8 m stays plain and in shade (in scene F that part of the glass is behind the REC label). */
const shopSideTex = () => paint(704, 880, (g, W, H) => {
  const m = W / 2.2, yOf = (y: number) => H - y * (H / 2.75);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#8a5f37"); gr.addColorStop(0.3, "#c08c56"); gr.addColorStop(0.6, "#e2b67c"); gr.addColorStop(1, "#d6a66c");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // the tiles (to 1 m), their grout, a red skirting strip
  g.fillStyle = "#efe6d2"; g.fillRect(0, yOf(1.0), W, yOf(0) - yOf(1.0));
  g.strokeStyle = "rgba(150,128,100,0.55)"; g.lineWidth = 2;
  for (let y = 0; y <= 1.0; y += 0.15) { g.beginPath(); g.moveTo(0, yOf(y)); g.lineTo(W, yOf(y)); g.stroke(); }
  for (let x = 0; x <= 2.2; x += 0.15) { g.beginPath(); g.moveTo(x * m, yOf(1.0)); g.lineTo(x * m, yOf(0)); g.stroke(); }
  g.fillStyle = "#b8322a"; g.fillRect(0, yOf(1.04), W, 10);
  // the drinks fridge by the window: a steel box, its glass door lit, rows of bottles and cans
  const fx0 = 0.12 * m, fx1 = 0.78 * m, fy0 = yOf(1.85), fy1 = yOf(0.02);
  g.fillStyle = "#b9bcc2"; g.fillRect(fx0, fy0, fx1 - fx0, fy1 - fy0);
  g.fillStyle = "#e8f2f8"; g.fillRect(fx0 + 12, fy0 + 40, fx1 - fx0 - 24, fy1 - fy0 - 70);
  g.fillStyle = "#c8322a"; g.fillRect(fx0, fy0, fx1 - fx0, 34); g.fillStyle = "#fff4e0"; g.font = `bold 24px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("冰 镇 饮 料", (fx0 + fx1) / 2, fy0 + 18);
  const cols = ["#e0402e", "#2f8a4a", "#f2b630", "#3a6ec0", "#f4f0e6", "#e06a2a"];
  for (let row = 0; row < 5; row++) {
    const y = fy0 + 70 + row * ((fy1 - fy0 - 110) / 5);
    g.fillStyle = "rgba(120,130,140,0.55)"; g.fillRect(fx0 + 14, y + 52, fx1 - fx0 - 28, 4);
    for (let i = 0; i < 7; i++) { g.fillStyle = cols[(row * 3 + i) % cols.length]; const bx = fx0 + 22 + i * ((fx1 - fx0 - 44) / 7); g.fillRect(bx, y + 8 + (i % 2) * 8, 18, 44 - (i % 2) * 8); g.fillRect(bx + 5, y + (i % 2) * 8, 8, 10); }
  }
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.moveTo(fx0 + 20, fy0 + 44); g.lineTo(fx0 + 60, fy0 + 44); g.lineTo(fx0 + 30, fy1 - 30); g.lineTo(fx0 + 20, fy1 - 30); g.fill();
  // the price board (red, gold edge) with five dishes and their prices
  const px0 = 0.95 * m, px1 = 2.02 * m, py0 = yOf(1.95), py1 = yOf(1.32);
  g.fillStyle = "#9a2a22"; g.fillRect(px0 - 6, py0 - 6, px1 - px0 + 12, py1 - py0 + 12); g.fillStyle = "#c8362c"; g.fillRect(px0, py0, px1 - px0, py1 - py0);
  g.strokeStyle = "#f2c24a"; g.lineWidth = 4; g.strokeRect(px0 + 8, py0 + 8, px1 - px0 - 16, py1 - py0 - 16);
  g.textAlign = "left"; g.fillStyle = "#fff4e0"; g.font = `bold 30px ${FONT}`;
  [["牛肉面", "18"], ["炸酱面", "15"], ["酸辣粉", "14"], ["馄  饨", "12"]].forEach(([a, b], i) => { const y = py0 + 40 + i * 40; g.fillStyle = "#fff4e0"; g.fillText(a, px0 + 26, y); g.fillStyle = "#f2c24a"; g.fillText(b, px1 - 66, y); });
  // the shelf under it: a lucky cat (its paw up), jars of chilli oil, a stack of bowls
  const sy = yOf(1.16); g.fillStyle = "#7a4a2a"; g.fillRect(0.95 * m, sy, 1.1 * m, 10);
  g.fillStyle = "#f8f4ea"; g.beginPath(); g.arc(1.12 * m, sy - 30, 26, 0, 7); g.fill(); g.beginPath(); g.arc(1.12 * m, sy - 64, 20, 0, 7); g.fill();
  g.fillStyle = "#d84030"; g.fillRect(1.12 * m - 22, sy - 46, 44, 7); g.fillStyle = "#f2c24a"; g.beginPath(); g.arc(1.12 * m, sy - 30, 8, 0, 7); g.fill();
  g.fillStyle = "#f8f4ea"; g.fillRect(1.12 * m + 14, sy - 98, 12, 30);
  for (let i = 0; i < 3; i++) { const x = 1.35 * m + i * 44; g.fillStyle = "#a8281e"; g.fillRect(x, sy - 46, 32, 46); g.fillStyle = "#f2e6c8"; g.fillRect(x - 2, sy - 52, 36, 8); }
  for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#f4f0e6" : "#e6e0d2"; g.beginPath(); g.ellipse(1.86 * m, sy - 6 - i * 12, 34, 9, 0, 0, 7); g.fill(); g.fillStyle = "#3a6ea8"; g.fillRect(1.86 * m - 30, sy - 8 - i * 12, 60, 3); }
  // a wall clock, a 福 diamond, a calendar (all under the shaded top band)
  g.fillStyle = "#f6f2e8"; g.beginPath(); g.arc(1.72 * m, yOf(2.18), 34, 0, 7); g.fill(); g.strokeStyle = "#4a3a2a"; g.lineWidth = 5; g.stroke();
  g.lineWidth = 4; g.beginPath(); g.moveTo(1.72 * m, yOf(2.18)); g.lineTo(1.72 * m, yOf(2.18) - 22); g.moveTo(1.72 * m, yOf(2.18)); g.lineTo(1.72 * m + 16, yOf(2.18) + 6); g.stroke();
  g.save(); g.translate(1.18 * m, yOf(2.2)); g.rotate(Math.PI / 4); g.fillStyle = "#c8322a"; g.fillRect(-36, -36, 72, 72); g.restore();
  g.fillStyle = "#f2c24a"; g.font = `bold 50px ${FONT}`; g.textAlign = "center"; g.fillText("福", 1.18 * m, yOf(2.2) + 2);
  g.fillStyle = "#f4ead8"; g.fillRect(0.88 * m, yOf(0.98) + 0, 0, 0);
  g.fillStyle = "#efe4cf"; g.fillRect(2.06 * m, yOf(1.9), 0.11 * m, 0.42 * m); g.fillStyle = "#c8322a"; g.fillRect(2.06 * m, yOf(1.9), 0.11 * m, 22);
  // a soft fall-off of the lamp light toward the back and the floor
  const sh = g.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, "rgba(0,0,0,0)"); sh.addColorStop(1, "rgba(60,30,10,0.25)"); g.fillStyle = sh; g.fillRect(0, 0, W, H);
});
/** v8 (the owner: "more detailed background"): the closed front right of the steps is A FLORIST AFTER HOURS (3.4 x 2.6 m;
 *  the frame's own mullions stand at 1.13 and 2.27 m). Through the two window panes: a stepped stand of buckets and
 *  bouquets under the one small lamp left on, a string of fairy lights along the top, hanging plants. The right pane is
 *  the door: its pull, the round mark, the card on its string (休息中), the green exit light inside. No lettering in the top
 *  half metre (the REC row's battery lies over it in the film's last look). */
const floristTex = () => paint(1088, 832, (g, W, H) => {
  const m = W / 3.4, X = (u: number) => u * m, Y = (v: number) => H - v * m, r = rng(471);
  const rect = (u0: number, v0: number, u1: number, v1: number, col: string) => { g.fillStyle = col; g.fillRect(X(u0), Y(v1), (u1 - u0) * m, (v1 - v0) * m); };
  const dot = (u: number, v: number, rad: number, col: string) => { g.fillStyle = col; g.beginPath(); g.arc(X(u), Y(v), rad * m, 0, 7); g.fill(); };
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#3b465e"); gr.addColorStop(1, "#283044"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // the room: its back wall a shade lighter, a shelf of small pots, the floor
  rect(0, 0.3, 3.4, 2.6, "#343d55"); rect(0, 0, 3.4, 0.3, "#232a3a");
  rect(0.2, 1.62, 2.1, 1.66, "#1e2433");
  for (let i = 0; i < 7; i++) { const u = 0.36 + i * 0.26; rect(u - 0.05, 1.66, u + 0.05, 1.75, "#5a4a44"); for (let k = 0; k < 5; k++) dot(u - 0.05 + 0.025 * k, 1.78 + 0.03 * r(), 0.03, r() < 0.5 ? "#3f6a4a" : "#335a40"); }
  // the stand: three steps of buckets, a bunch in each (the back row first)
  const FLOWERS = [["#c8505a", "#e07882"], ["#e08aa0", "#f0b4c4"], ["#f0e0c0", "#fff4e0"], ["#e8c050", "#f4d878"], ["#b890d8", "#d0b4e8"], ["#f4f4f0", "#ffffff"]];
  const bunch = (u: number, v: number, pal: string[]) => {
    for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + 0.8 * r()), d = 0.07 + 0.1 * r(); g.fillStyle = r() < 0.5 ? "#3f6a4a" : "#2f5a3a"; g.beginPath(); g.ellipse(X(u + Math.cos(a) * d), Y(v + 0.03 + Math.sin(a) * d * 0.9), 0.05 * m, 0.02 * m, -a, 0, 7); g.fill(); }
    for (let i = 0; i < 16; i++) { const a = Math.PI * r(), d = 0.14 * Math.sqrt(r()); dot(u + Math.cos(a) * d, v + 0.07 + Math.sin(a) * d * 1.1, 0.026 + 0.014 * r(), pal[r() < 0.6 ? 0 : 1]); }
  };
  [[0.72, [0.65, 1.05, 1.45]], [0.42, [0.45, 0.85, 1.25, 1.65]], [0.12, [0.25, 0.65, 1.05, 1.45, 1.85]]].forEach(([v, us], row) => {
    const y = v as number;
    rect(0.08 + 0.14 * (2 - row), y - 0.05, 2.02 - 0.14 * (2 - row) + 0.1, y, "#4a3a34");
    (us as number[]).forEach((u, i) => {
      rect(u - 0.085, y, u + 0.085, y + 0.2, "#66707e"); rect(u - 0.095, y + 0.18, u + 0.095, y + 0.2, "#7c8694"); rect(u - 0.07, y + 0.02, u - 0.045, y + 0.17, "rgba(255,255,255,0.14)");
      bunch(u, y + 0.2, FLOWERS[(i * 2 + row * 3 + 1) % FLOWERS.length]);
    });
  });
  // plants hanging from the ceiling
  for (const u of [0.32, 1.72]) {
    g.strokeStyle = "#1e2433"; g.lineWidth = 0.008 * m; g.beginPath(); g.moveTo(X(u), 0); g.lineTo(X(u), Y(2.22)); g.stroke();
    rect(u - 0.09, 2.12, u + 0.09, 2.22, "#5a4a44");
    for (let k = 0; k < 16; k++) { const du = (r() - 0.5) * 0.3, len = 0.12 + 0.4 * r(); g.strokeStyle = r() < 0.5 ? "#3f6a4a" : "#335a40"; g.lineWidth = 0.02 * m; g.lineCap = "round"; g.beginPath(); g.moveTo(X(u + du * 0.5), Y(2.2)); g.quadraticCurveTo(X(u + du), Y(2.26), X(u + du * 1.25), Y(2.2 - len)); g.stroke(); }
  }
  // night in the room, then the lamp left on over the stand
  g.fillStyle = "rgba(18,24,44,0.42)"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#161b28"; g.lineWidth = 0.008 * m; g.beginPath(); g.moveTo(X(1.05), 0); g.lineTo(X(1.05), Y(1.92)); g.stroke();
  blotch(g, X(1.05), Y(1.2), 1.05 * m, "#ffc680", 0.3); blotch(g, X(1.05), Y(1.78), 0.34 * m, "#ffd9a0", 0.55);
  g.fillStyle = "#2a2f3c"; g.beginPath(); g.moveTo(X(0.97), Y(1.84)); g.lineTo(X(1.13), Y(1.84)); g.lineTo(X(1.09), Y(1.95)); g.lineTo(X(1.01), Y(1.95)); g.closePath(); g.fill();
  dot(1.05, 1.83, 0.028, "#fff0c8");
  // the fairy lights along the top of the window: a string in swags, a bulb every nine centimetres
  g.strokeStyle = "#141824"; g.lineWidth = 0.006 * m; g.beginPath();
  const bulbs: [number, number][] = [];
  for (let k = 0; k < 4; k++) { const u0 = 0.06 + k * 0.54, u1 = u0 + 0.54; g.moveTo(X(u0), Y(2.42)); g.quadraticCurveTo(X((u0 + u1) / 2), Y(2.2), X(u1), Y(2.42)); for (let i = 1; i < 6; i++) { const t = i / 6; bulbs.push([u0 + 0.54 * t, 2.42 - 0.22 * 2 * t * (1 - t)]); } }
  g.stroke();
  for (const [u, v] of bulbs) { blotch(g, X(u), Y(v - 0.012), 0.06 * m, "#ffd890", 0.5); dot(u, v - 0.012, 0.012, "#fff2c8"); }
  // ---- the door (the right pane): its leaf, the pull, the mark, the card; the exit light inside
  rect(2.36, 0, 2.375, 2.24, "#1a1f2c"); rect(3.3, 0, 3.315, 2.24, "#1a1f2c"); rect(2.36, 2.225, 3.315, 2.24, "#1a1f2c");
  rect(2.45, 0, 3.26, 0.52, "rgba(20,24,36,0.55)"); rect(2.45, 0.5, 3.26, 0.54, "rgba(60,70,92,0.6)");            // the till's counter in the dark
  blotch(g, X(3.14), Y(2.02), 0.3 * m, "#48d88a", 0.3); rect(3.04, 1.98, 3.24, 2.06, "#3fca7e"); rect(3.07, 2.0, 3.12, 2.04, "#e8fff0");
  rect(2.455, 0.72, 2.485, 1.5, "#9aa4b6"); rect(2.455, 0.72, 2.463, 1.5, "#c8d0de");
  g.strokeStyle = "rgba(240,226,220,0.85)"; g.lineWidth = 0.012 * m; g.beginPath(); g.arc(X(2.86), Y(1.66), 0.17 * m, 0, 7); g.stroke();
  for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; g.fillStyle = "rgba(244,214,222,0.9)"; g.beginPath(); g.ellipse(X(2.86 + Math.cos(a) * 0.07), Y(1.66 - Math.sin(a) * 0.07), 0.05 * m, 0.032 * m, a, 0, 7); g.fill(); }
  dot(2.86, 1.66, 0.028, "#f0d070");
  g.fillStyle = "rgba(240,226,220,0.9)"; g.font = `bold ${Math.round(0.085 * m)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("一束花店", X(2.86), Y(1.38));
  g.strokeStyle = "#c8ccd4"; g.lineWidth = 0.005 * m; g.beginPath(); g.moveTo(X(2.72), Y(1.02)); g.lineTo(X(2.86), Y(1.16)); g.lineTo(X(3.0), Y(1.02)); g.stroke();
  rect(2.67, 0.84, 3.05, 1.02, "#f6efe0"); g.fillStyle = "#b8322a"; g.font = `bold ${Math.round(0.1 * m)}px ${FONT}`; g.fillText("休息中", X(2.86), Y(0.928));
  // the glass: the street's light slanting across each pane, the lamp post's glow in it
  g.fillStyle = "rgba(170,190,235,0.08)";
  for (const [u, w] of [[0.5, 0.42], [1.02, 0.12], [1.66, 0.34], [2.78, 0.36]]) { g.beginPath(); g.moveTo(X(u), 0); g.lineTo(X(u + w), 0); g.lineTo(X(u + w - 0.62), H); g.lineTo(X(u - 0.62), H); g.closePath(); g.fill(); }
  blotch(g, X(0.5), Y(2.25), 0.5 * m, "#ffb870", 0.1);
});
/** box leaves for the hedges on the steps' cheek walls (tiles: every dab is drawn again across the edges) */
const boxLeafTex = () => paint(256, 256, (g, W, H) => {
  const r = rng(467);
  g.fillStyle = "#44703a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 1200; i++) {
    const x = W * r(), y = H * r(), a = r() * Math.PI, s = 4 + 5 * r(), k = r();
    g.fillStyle = k < 0.3 ? "#2c5527" : k < 0.62 ? "#3b6830" : k < 0.9 ? "#5a8c42" : "#7aa852";
    for (const [dx, dy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) { g.beginPath(); g.ellipse(x + dx, y + dy, s, s * 0.5, a, 0, 7); g.fill(); }
  }
}, true);
/** a clipped box hedge along z, standing on y = 0: a rounded square in section, round at both ends, its top and sides
 *  gently lumpy (uv: three times round it, four to the metre along it; the seam runs underneath) */
const hedgeG = (len: number, w: number, h: number, seed: number) => {
  const nz = 40, nc = 16, pos: number[] = [], uv: number[] = [], idx: number[] = [], r = rng(seed), ph = [r() * 7, r() * 7];
  for (let i = 0; i <= nz; i++) {
    const z = -len / 2 + (len * i) / nz, e = Math.min(1, (len / 2 - Math.abs(z)) / (w * 0.55)), end = Math.max(0.002, Math.sqrt(Math.max(0, 1 - (1 - e) * (1 - e))));
    for (let j = 0; j <= nc; j++) {
      const t = -Math.PI / 2 + (2 * Math.PI * j) / nc, c = Math.cos(t), s = Math.sin(t);
      const lump = 1 + 0.08 * Math.sin(z * 27 + ph[0] + 1.3 * c) * Math.max(0, s + 0.3) + 0.035 * Math.sin(z * 61 + ph[1] + 3 * t);
      pos.push((w / 2) * Math.sign(c) * Math.pow(Math.abs(c), 0.62) * end * lump, h / 2 + (h / 2) * Math.sign(s) * Math.pow(Math.abs(s), 0.62) * end * (s > 0 ? lump : 1), z);
      uv.push((3 * j) / nc, z * 4);
    }
  }
  for (let i = 0; i < nz; i++) for (let j = 0; j < nc; j++) { const a = i * (nc + 1) + j, b = a + nc + 1; idx.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  return g;
};
/** a ginkgo leaf, four colours side by side (fan with the notch, veins, the stalk), on clear ground */
const ginkgoTex = () => paint(256, 64, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  ["#f0c23a", "#e2a826", "#f4d466", "#c98a2a"].forEach((col, i) => {
    const cx = i * 64 + 32, cy = 50;
    g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy);
    for (let a = -62; a <= 62; a += 4) { const t = (a * Math.PI) / 180, notch = Math.abs(a) < 6 ? 0.8 : 1, r = 30 * notch * (1 - 0.06 * Math.cos(a * 0.25)); g.lineTo(cx + Math.sin(t) * r, cy - Math.cos(t) * r * 1.05); }
    g.closePath(); g.fill();
    g.strokeStyle = "rgba(120,80,20,0.45)"; g.lineWidth = 1;
    for (let a = -54; a <= 54; a += 12) { const t = (a * Math.PI) / 180; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.sin(t) * 27, cy - Math.cos(t) * 28); g.stroke(); }
    g.strokeStyle = "rgba(110,70,20,0.8)"; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + 3, cy + 12); g.stroke();
  });
});
const shopSignTex = () => paint(512, 128, (g, W, H) => {
  g.fillStyle = "#c22a22"; g.fillRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(255,255,255,0.18)"); gr.addColorStop(1, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#ffe8d0"; g.lineWidth = 4; g.strokeRect(10, 10, W - 20, H - 20);
  g.fillStyle = "#ffffff"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold 96px ${FONT}`; g.fillText("面", W / 2, H / 2 + 4);
  g.font = `bold 30px ${FONT}`; g.fillText("张记", 90, H / 2); g.fillText("牛肉面", W - 100, H / 2);
});
const glassDecalTex = () => paint(512, 96, (g, W, H) => {
  g.clearRect(0, 0, W, H); g.fillStyle = "#c8302a"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold 46px ${FONT}`; g.fillText("手 工 拉 面", W / 2, H / 2);
});
const menuTex = () => paint(256, 384, (g, W, H) => {
  g.fillStyle = "#2c3a32"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 8; i++) blotch(g, W * Math.abs(Math.sin(i * 2.3)), H * Math.abs(Math.cos(i * 1.7)), 60, "#4a5a50", 0.2);
  g.fillStyle = "#f4f0e0"; g.textBaseline = "top"; g.textAlign = "center"; g.font = `bold 34px ${FONT}`; g.fillText("今日面单", W / 2, 22);
  g.textAlign = "left"; g.font = `26px ${FONT}`;
  [["牛肉面", "18"], ["小  面", "12"], ["酸辣粉", "14"], ["排骨面", "22"], ["加  蛋", "+2"]].forEach(([a, b], i) => {
    g.fillStyle = "#f4f0e0"; g.fillText(a, 28, 90 + i * 52); g.fillStyle = "#f2c24a"; g.fillText(b, 176, 90 + i * 52);
  });
  g.strokeStyle = "#f08a8a"; g.lineWidth = 3; g.beginPath(); g.moveTo(28, 352); g.lineTo(228, 352); g.stroke();
});
const plateTex = () => paint(512, 84, (g, W, H) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#4a505a"); gr.addColorStop(1, "#353a42");
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = "#f6f1e6"; g.textAlign = "center"; g.textBaseline = "middle";
  g.font = `bold 46px ${FONT}`; g.fillText("云 海 大 厦", W / 2, H * 0.42);
  g.font = `14px ${FONT}`; g.fillStyle = "#c8ccd4"; g.fillText("Y U N H A I   T O W E R", W / 2, H * 0.84);
});
const ceilTex = () => paint(256, 256, (g, W, H) => {
  g.fillStyle = "#e4c89a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { blotch(g, W * (i + 0.5) / 3, H * (j + 0.5) / 3, 30, "#ffffff", 0.9); }
});
const grateTex = () => paint(256, 256, (g, W, H) => {
  g.fillStyle = "#3e3c3a"; g.fillRect(0, 0, W, H);
  g.strokeStyle = "#5a5856"; g.lineWidth = 7; g.strokeRect(6, 6, W - 12, H - 12);
  for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(24 + i * 15, 24); g.lineTo(24 + i * 15, H - 24); g.stroke(); }
  g.fillStyle = "#2c2a28"; g.beginPath(); g.arc(W / 2, H / 2, 40, 0, 7); g.fill();
});
const manholeTex = () => paint(256, 256, (g, W) => {
  const c = W / 2; g.clearRect(0, 0, W, W);
  g.fillStyle = "#4e4e52"; g.beginPath(); g.arc(c, c, c - 2, 0, 7); g.fill();
  g.strokeStyle = "#666870"; g.lineWidth = 5; g.beginPath(); g.arc(c, c, c - 14, 0, 7); g.stroke();
  for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(c - 90, 50 + i * 20); g.lineTo(c + 90, 50 + i * 20); g.stroke(); }
  g.fillStyle = "#4e4e52"; g.fillRect(c - 50, c - 18, 100, 36); g.fillStyle = "#6a6c74"; g.font = `bold 26px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("污 水", c, c);
});
const boxTex = () => paint(256, 256, (g, W, H) => {
  g.fillStyle = "#f2c230"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#e0ac20"; g.fillRect(0, H - 30, W, 30);
  g.fillStyle = "#d8dce2"; g.fillRect(0, H * 0.58, W, 16);          // a reflective strip
  g.fillStyle = "#3a3a40"; g.font = `bold 40px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("外卖", W / 2, H * 0.36);
});
/** the lobby light down the steps: v 0 at the door (canvas bottom), 1 two and a half metres out; widening as it goes */
const spillTex = () => paint(128, 128, (g, W, H) => {
  g.clearRect(0, 0, W, H);
  for (let k = 0; k < 10; k++) {
    const s = k / 10, a = 0.11;
    g.fillStyle = css("#ffffff", a); g.beginPath();
    const wb = W * (0.26 + 0.06 * s), wt = W * (0.42 + 0.06 * s), top = H * (0.1 + 0.85 * (1 - s));
    g.moveTo(W / 2 - wb, H); g.lineTo(W / 2 + wb, H); g.lineTo(W / 2 + wt, top); g.lineTo(W / 2 - wt, top); g.closePath(); g.fill();
  }
});
const softDot = () => paint(32, 32, (g, Sz) => { const gr = g.createRadialGradient(Sz / 2, Sz / 2, 0, Sz / 2, Sz / 2, Sz / 2); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.4, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, Sz, Sz); });

// ===================================================================================================== the build
const build = (K: Kit): PlaceBuild => {
  const group = new THREE.Group(); group.name = "street";
  const Mk = maker(K, group), X = (x: number) => X0 + x;
  const UNLIT = { cast: false, receive: false, noink: true } as const;
  const decal = (m: THREE.Material) => { Object.assign(m, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); return m; };

  // ------------------------------------------------------------------------------------------ the ground
  const mPave = Mk.tex(paverTex(), 0.92);
  Mk.mesh("street.pavement", levelQuad(X(FAR_X), X(RIGHT_X), WZ, 2.2, 0, (x, z) => [x / 2, -z / 2]), mPave, { cast: false });
  const mKerb = Mk.tex(graniteTex(), 0.9);
  Mk.mesh("street.kerb", tileUV(boxG(X(FAR_X), X(RIGHT_X), -0.14, 0.03, 2.2, 2.4), 1), mKerb);
  Mk.mesh("street.road", levelQuad(X(FAR_X - 20), X(RIGHT_X + 20), 2.4, 24, -0.12), Mk.flat("#3d4049", 0.95), { cast: false });
  {
    // the road's paint: the cycle lane's line, the dashed middle line, the far lane's line
    const quads = (list: [number, number, number, number][], y: number) => {
      const pos: number[] = [], idx: number[] = []; let n = 0;
      for (const [x0, x1, z0, z1] of list) { pos.push(x0, y, z0, x1, y, z0, x1, y, z1, x0, y, z1); idx.push(n, n + 2, n + 1, n, n + 3, n + 2); n += 4; }
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
    };
    const lines: [number, number, number, number][] = [[X(FAR_X), X(RIGHT_X), 4.66, 4.78], [X(FAR_X), X(RIGHT_X), 12.3, 12.42]];
    for (let x = FAR_X + 1; x < RIGHT_X; x += 6) if (x < -16.5 || x > -9.5) lines.push([X(x), X(x + 2.2), 8.44, 8.56]);
    for (let z = 2.75; z < 23.5; z += 0.9) lines.push([X(-15.2), X(-10.8), z, z + 0.45]);                // a zebra crossing down the street
    Mk.mesh("street.road.paint", quads(lines, -0.116), decal(Mk.flat("#a9adb8", 0.9)), { cast: false });
  }
  Mk.mesh("street.grate", levelQuad(X(4.0), X(5.2), -2.2, -1.0, 0.004, (x, z) => [(x - X(4.0)) / 1.2, (-1.0 - z) / 1.2]), decal(Mk.tex(grateTex(), 0.8)), { cast: false });
  Mk.mesh("street.manhole", new THREE.CircleGeometry(0.33, 28).rotateX(-Math.PI / 2).translate(X(3.4), 0.004, 1.1), decal(K.flat("#ffffff", { map: manholeTex(), rough: 0.7 })), { cast: false });

  // ------------------------------------------------------------------------------------------ the podium wall
  const mStone = Mk.tex(stoneTex(403, "#6e7580"), 0.9), mDark = Mk.tex(stoneTex(404, "#535964"), 0.9);
  const wall = (x0: number, x1: number, y0: number, y1: number, m: THREE.Material = mStone, z0 = WB, z1 = WZ) => Mk.mesh("street.wall", tileUV(boxG(X(x0), X(x1), y0, y1, z0, z1), 2.4), m);
  wall(FAR_X, SHOP.x0, 0, POD); wall(SHOP.x0, SHOP.x1, 0, SHOP.y0); wall(SHOP.x0, SHOP.x1, SHOP.y1, POD);
  wall(SHOP.x1, BAY.x0, 0, POD); wall(BAY.x0, BAY.x1, 0, S.steps.landingY); wall(BAY.x0, BAY.x1, BAY.top, POD); wall(BAY.x1, RIGHT_X, 0, POD);
  wall(FAR_X, RIGHT_X, POD, CORN, mDark, WB, WZ + 0.14);                                       // the cornice
  wall(FAR_X, RIGHT_X, 0, 0.18, mDark, WZ - 0.02, WZ + 0.03);                                  // a dark plinth
  Mk.mesh("street.podium.roof", boxG(X(FAR_X), X(TW.x0), POD, CORN - 0.05, -40, WB), mDark, { cast: false });
  // the front to the right of the steps: a florist after hours (v8; it was one flat blue pane)
  Mk.mesh("street.closedfront", new THREE.PlaneGeometry(3.4, 2.6).translate(X(5.0), 1.75, WZ + 0.006), Mk.basic("#c4cad8", { map: floristTex() }), UNLIT);

  // ------------------------------------------------------------------------------------------ the steps
  const mStep = Mk.tex(graniteTex(), 0.85), st = S.steps;
  for (let k = 1; k <= st.n; k++) {
    const front = st.front - st.run * (k - 1);
    Mk.mesh("street.step", tileUV(boxG(X(st.x0), X(st.x1), st.rise * (k - 1), st.rise * k, WZ, front), 1), mStep);
  }
  Mk.mesh("street.cheek", tileUV(boxG(X(st.x0 - 0.24), X(st.x0), 0, st.landingY + 0.1, WZ, st.front), 1), mDark);
  Mk.mesh("street.cheek", tileUV(boxG(X(st.x1), X(st.x1 + 0.24), 0, st.landingY + 0.1, WZ, st.front), 1), mDark);

  // ------------------------------------------------------------------------------------------ the lobby (warm, unlit paint)
  // (v8: sets/lobby.ts, rebuilt: painted walls, floor and ceiling, and its things as drawn props with their own outline)
  const LZ = WB - 5.0, LY = st.landingY;
  const lobby = buildLobby(K, group, { X, x0: BAY.x0, x1: BAY.x1, front: WB, back: LZ, floor: LY, ceil: 3.6 });
  const lobbyMats = lobby.mats;
  // the sill between the glass and the room (the podium wall's top) is the room's stone, not the street's
  { const m = Mk.basic("#d2b68c"); lobbyMats.push([m, m.color.clone()]); Mk.mesh("street.lobby.sill", levelQuad(X(BAY.x0), X(BAY.x1), WB, WZ - 0.05, LY + 0.002), m, UNLIT); }

  // ------------------------------------------------------------------------------------------ the glass front and its door
  const P = new Part(K);
  const mSteel = Mk.flat("#5c626c", 0.45), mGlass = new THREE.MeshBasicMaterial({ color: "#a8c4e0", transparent: true, opacity: 0.14, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const gZ = WZ - 0.04, D = S.door, dh = LY + D.h, hw = D.w / 2;
  const frame = (x0: number, x1: number, y0: number, y1: number, z: number, t = 0.06, into = P) => {
    into.add(mSteel, boxG(X(x0), X(x1), y0, y0 + t, z - 0.03, z + 0.03), 0.005); into.add(mSteel, boxG(X(x0), X(x1), y1 - t, y1, z - 0.03, z + 0.03), 0.005);
    into.add(mSteel, boxG(X(x0), X(x0) + t, y0, y1, z - 0.03, z + 0.03), 0.005); into.add(mSteel, boxG(X(x1) - t, X(x1), y0, y1, z - 0.03, z + 0.03), 0.005);
  };
  // v8: no frosted band across the glass (a white bar through the hat of anyone sitting on the steps and across the room
  // behind them). The glass reads by its steel frames, its tint, and one slant of the street's light on each fixed pane.
  const sheenT = paint(128, 256, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    for (const [x, w, a] of [[0.16, 0.2, 0.5], [0.44, 0.07, 0.34]] as const) { g.fillStyle = css("#ffffff", a); g.beginPath(); g.moveTo(W * (x + 0.36), 0); g.lineTo(W * (x + 0.36 + w), 0); g.lineTo(W * (x + w - 0.1), H); g.lineTo(W * (x - 0.1), H); g.closePath(); g.fill(); }
  });
  const mSheen = new THREE.MeshBasicMaterial({ map: sheenT, color: "#dfeaff", transparent: true, opacity: 0.13, depthWrite: false, fog: false, side: THREE.DoubleSide });
  for (const [a, b] of [[BAY.x0, -hw], [hw, BAY.x1]] as const) {
    frame(a, b, LY, BAY.top, gZ); P.add(mGlass, new THREE.PlaneGeometry(b - a, BAY.top - LY).translate(X((a + b) / 2), (BAY.top + LY) / 2, gZ), 0);
    P.add(mSheen, new THREE.PlaneGeometry(b - a - 0.14, BAY.top - LY - 0.14).translate(X((a + b) / 2), (BAY.top + LY) / 2, gZ + 0.004), 0);
  }
  frame(-hw, hw, dh, BAY.top, gZ); P.add(mGlass, new THREE.PlaneGeometry(D.w, BAY.top - dh).translate(X(0), (BAY.top + dh) / 2, gZ), 0);
  P.add(mSteel, boxG(X(-hw - 0.04), X(hw + 0.04), dh - 0.04, dh + 0.04, gZ - 0.14, gZ + 0.03), 0.005);   // the door head
  const leaves: THREE.Group[] = [];
  for (const sgn of [-1, 1]) {
    const lg = new THREE.Group(); lg.name = "street.door.leaf"; group.add(lg); leaves.push(lg);
    // (each leaf hangs 3 cm clear of the floor, as a sliding door does: the old thread runs out UNDER it, not through its rail)
    const L = new Part(K), x0 = sgn < 0 ? -hw : 0, x1 = sgn < 0 ? 0 : hw, z = gZ - 0.09, GAP = 0.03;
    frame(x0, x1, LY + GAP, dh - 0.04, z, 0.05, L);
    L.add(mGlass, new THREE.PlaneGeometry(hw - 0.04, dh - LY - GAP - 0.06).translate(X((x0 + x1) / 2), (LY + GAP + dh) / 2, z), 0);
    L.add(mSteel, bar(V(X(sgn * 0.12), LY + 0.7, z + 0.06), V(X(sgn * 0.12), LY + 1.5, z + 0.06), 0.016), 0.004);   // the pull bar
    L.into(lg, "street.door.leaf", { cast: false, receive: true });
  }
  // the sign plate over the door
  P.add(mSteel, boxG(X(-1.18), X(1.18), 3.5, 3.9, WZ, WZ + 0.05), 0.006);
  const mPlate = Mk.basic("#ffffff", { map: plateTex() });
  Mk.mesh("street.sign.plate", new THREE.PlaneGeometry(2.3, 0.38).translate(X(0), 3.7, WZ + 0.052), mPlate, UNLIT);
  frame(3.3, 6.7, 0.45, 3.05, WZ + 0.03); for (const x of [4.43, 5.57]) P.add(mSteel, boxG(X(x - 0.03), X(x + 0.03), 0.45, 3.05, WZ, WZ + 0.06), 0.005);   // the dark shopfront's frame
  // the lobby's glow sits INSIDE, behind anyone who walks in the lobby: a person behind the glass is a solid person in a
  // bright room (in front of the glass it washed her out like a ghost)
  const doorGlow = glowCard(1.7, "#ffcf8a", 0.3); doorGlow.position.set(X(0), 1.6, WB - 1.0); group.add(doorGlow);

  // v6 (owner's note 21 on v5, "set too linear, cheap and uninteresting"): a dark anti-slip strip behind each nose; a
  // planter of clipped box on each cheek wall; fallen ginkgo leaves blown against the risers, the cheeks and the wall
  // (the bare tree's) and a few across the pavement
  {
    const noseT = paint(256, 16, (g, W, H) => { g.fillStyle = "#3c3a37"; g.fillRect(0, 0, W, H); g.fillStyle = "#5a5651"; for (let x = 0; x < W; x += 8) g.fillRect(x, 3, 4, H - 6); });
    noseT.wrapS = THREE.RepeatWrapping;
    const mNose = decal(Mk.tex(noseT, 0.7));
    for (let k = 1; k <= st.n; k++) {
      const front = st.front - st.run * (k - 1), y = st.rise * k + 0.0012;
      Mk.mesh("street.nose.dark", levelQuad(X(st.x0 + 0.03), X(st.x1 - 0.03), front - 0.075, front - 0.035, y, (x) => [(x - X(st.x0)) / 0.25, 0]), mNose, { cast: false });
    }
    // v8: ONE CLIPPED BOX HEDGE in each trough (six outlined green balls in a row read as striped melons)
    const mTrough = Mk.tex(stoneTex(406, "#5d636d"), 0.9), mSoil = Mk.flat("#3a2a20", 0.95), mBox = Mk.tex(boxLeafTex(), 0.9);
    [[st.x0 - 0.235, st.x0 - 0.005], [st.x1 + 0.005, st.x1 + 0.235]].forEach(([c0, c1], i) => {
      const top = st.landingY + 0.1, z0 = st.front - 1.5, z1 = st.front - 0.06;
      P.add(mTrough, boxG(X(c0), X(c1), top, top + 0.1, z0, z1), 0.006);
      P.add(mSoil, boxG(X(c0 + 0.02), X(c1 - 0.02), top + 0.1, top + 0.102, z0 + 0.02, z1 - 0.02), 0);
      P.add(mBox, hedgeG(z1 - z0 - 0.12, 0.2, 0.2, 463 + i).translate(X((c0 + c1) / 2), top + 0.085, (z0 + z1) / 2), 0.005);
    });
    // the leaves: one sheet of small quads, each laid flat with its own turn and colour (the bark and box above are lit,
    // so these are too); never outlined (too small), never checked (dust)
    const rl = rng(461), pos: number[] = [], uv: number[] = [], idx: number[] = [];
    const leaf = (x: number, z: number, y: number) => {
      const s = 0.026 + 0.012 * rl(), a = rl() * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a), v = Math.floor(rl() * 4), n = pos.length / 3, yy = y + 0.0015 + 0.0004 * (n % 5);
      for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(X(x) + s * (u * c - w * sn), yy, z + s * (u * sn + w * c)); uv.push((v + (u + 1) / 2) / 4, (w + 1) / 2); }
      idx.push(n, n + 2, n + 1, n, n + 3, n + 2);
    };
    for (let i = 0; i < 40; i++) { const x = rl() < 0.75 ? -6 + 4.0 * rl() : 1.9 + 1.6 * rl(); leaf(x, WZ + 0.05 + 0.3 * rl() * rl(), 0); }                              // along the wall
    for (let k = 1; k <= st.n; k++) for (let i = 0; i < 9; i++) leaf(st.x0 + 0.1 + (st.x1 - st.x0 - 0.2) * rl(), st.front - st.run * k + 0.025 + 0.05 * rl() * rl(), st.rise * k);   // against each riser
    for (let i = 0; i < 12; i++) leaf(st.x0 + 0.1 + (st.x1 - st.x0 - 0.2) * rl(), st.front + 0.025 + 0.06 * rl() * rl(), 0);                                      // against the first riser
    for (let i = 0; i < 14; i++) { const sd2 = rl() < 0.5 ? -1 : 1; leaf((sd2 < 0 ? st.x0 - 0.3 : st.x1 + 0.3) - sd2 * 0.06 * rl() + sd2 * 0.1 * rl(), st.front - 1.4 * rl(), 0); }   // by the cheeks
    for (let i = 0; i < 46; i++) { const u = rl(); leaf(-4.6 + 7.4 * rl(), st.front + 0.15 + 2.6 * u * u, 0); }                                                    // across the pavement
    // v8: and on down the street (scene J's long look): blown along the kerb and the wall, lying thinner the further on;
    // a few in the gutter
    for (let i = 0; i < 190; i++) { const x = -4.6 - 34 * rl() * rl(), k = rl(); leaf(x, k < 0.3 ? 2.14 - 0.5 * rl() * rl() : k < 0.52 ? WZ + 0.06 + 0.45 * rl() * rl() : WZ + 0.4 + 5.2 * rl(), 0); }
    for (let i = 0; i < 34; i++) leaf(-4 - 26 * rl() * rl(), 2.44 + 0.4 * rl() * rl(), -0.12);
    const lg = new THREE.BufferGeometry(); lg.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); lg.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); lg.setIndex(idx); lg.computeVertexNormals();
    const mLeaf = K.flat("#ffffff", { map: ginkgoTex(), rough: 0.8 }); mLeaf.alphaTest = 0.5; mLeaf.transparent = false; decal(mLeaf);
    Mk.mesh("street.leaves.dust", lg, mLeaf, { cast: false, noink: true });
  }

  // ------------------------------------------------------------------------------------------ the noodle shop
  const shopMats: [THREE.MeshBasicMaterial, THREE.Color][] = [];
  const sb = (c: string, map?: THREE.Texture) => { const m = Mk.basic(c, { map: map ?? null }); shopMats.push([m, m.color.clone()]); return m; };
  const sw = SHOP.x1 - SHOP.x0, scx = (SHOP.x0 + SHOP.x1) / 2, sd = WB - SHOP.back;
  Mk.mesh("street.shop.back", new THREE.PlaneGeometry(sw, 2.75).translate(X(scx), 1.375, SHOP.back), sb("#ffffff", shopTex()), UNLIT);
  Mk.mesh("street.shop.floor", levelQuad(X(SHOP.x0), X(SHOP.x1), SHOP.back, WB, 0.05), sb("#9a7656"), UNLIT);
  Mk.mesh("street.shop.ceil", ceilQuad(X(SHOP.x0), X(SHOP.x1), SHOP.back, WB, 2.75, (x, z) => [x / 1.5, z / 1.5]), sb("#ffe6b8", ceilTex()), UNLIT);
  Mk.mesh("street.shop.side", new THREE.PlaneGeometry(sd, 2.75).rotateY(Math.PI / 2).translate(X(SHOP.x0), 1.375, (WB + SHOP.back) / 2), sb("#ffffff", shopSideTex()), UNLIT);
  Mk.mesh("street.shop.side", new THREE.PlaneGeometry(sd, 2.75).rotateY(-Math.PI / 2).translate(X(SHOP.x1), 1.375, (WB + SHOP.back) / 2), sb("#ffffff", shopRightTex()), UNLIT);
  // the low counter before the hatch: a planked front, a paler top that overhangs
  Mk.mesh("street.shop.counter", boxG(X(SHOP.x0 + 0.1), X(SHOP.x0 + 1.4), 0.05, 0.985, SHOP.back + 0.5, SHOP.back + 1.0), sb("#8a5834"), UNLIT);
  Mk.mesh("street.shop.counter", new THREE.PlaneGeometry(1.3, 0.935).translate(X(SHOP.x0 + 0.75), 0.05 + 0.935 / 2, SHOP.back + 1.002), sb("#ffffff", shopCounterTex()), UNLIT);
  Mk.mesh("street.shop.counter", boxG(X(SHOP.x0 + 0.07), X(SHOP.x0 + 1.43), 0.985, 1.03, SHOP.back + 0.47, SHOP.back + 1.03), sb("#bd8552"), UNLIT);
  Mk.mesh("street.shop.counter", new THREE.PlaneGeometry(1.36, 0.045).translate(X(SHOP.x0 + 0.75), 1.0075, SHOP.back + 1.031), sb("#a06c40"), UNLIT);
  const sgZ = WZ - 0.06;
  frame(SHOP.x0, SHOP.x1, SHOP.y0, SHOP.y1, sgZ);
  P.add(mSteel, boxG(X(scx - 0.03), X(scx + 0.03), SHOP.y0, SHOP.y1, sgZ - 0.03, sgZ + 0.03), 0.005);
  P.add(mGlass, new THREE.PlaneGeometry(sw, SHOP.y1 - SHOP.y0).translate(X(scx), (SHOP.y0 + SHOP.y1) / 2, sgZ), 0);
  Mk.mesh("street.shop.decal", new THREE.PlaneGeometry(1.6, 0.3).translate(X(scx), 0.85, sgZ + 0.035), Mk.basic("#ffffff", { map: glassDecalTex(), transparent: true }), UNLIT);
  // the sign box: red, its face lit
  const mRed = Mk.flat("#a8261e", 0.6);
  P.add(mRed, boxG(X(SHOP.x0 + 0.1), X(SHOP.x1 - 0.1), 2.85, 3.45, WZ, WZ + 0.24), 0.007);
  const mSign = Mk.basic("#ffffff", { map: shopSignTex() });
  Mk.mesh("street.shop.sign", new THREE.PlaneGeometry(sw - 0.24, 0.56).translate(X(scx), 3.15, WZ + 0.243), mSign, UNLIT);
  const signGlow = glowCard(1.6, "#ff5a40", 0.18); signGlow.scale.set(1.3, 0.55, 1); signGlow.position.set(X(scx), 3.15, WZ + 0.26); group.add(signGlow);
  const shopGlow = glowCard(1.9, "#ffc070", 0.22); shopGlow.scale.set(1.1, 0.8, 1); shopGlow.position.set(X(scx), 1.55, WZ + 0.1); group.add(shopGlow);
  // steam over the pots (behind the glass)
  const steamTex = softDot(), steams: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), new THREE.MeshBasicMaterial({ map: steamTex, color: "#ffffff", transparent: true, opacity: 0.3, depthWrite: false, fog: false })); m.layers.set(NOINK); m.renderOrder = 3; group.add(m); steams.push(m); }
  // the menu board (an A-frame), the table, its two stools
  {
    const mb = new THREE.Group(); mb.position.set(X(-5.75), 0, WZ + 0.75); mb.rotation.y = 0.35; group.add(mb);
    const Q = new Part(K), mWood = Mk.flat("#7a5232", 0.8);
    const mt = new THREE.Matrix4().makeRotationX(-0.16);
    Q.add(mWood, new THREE.BoxGeometry(0.58, 0.9, 0.04).translate(0, 0.45, 0), 0.005, mt);
    Q.add(mWood, new THREE.BoxGeometry(0.58, 0.9, 0.04).translate(0, 0.45, 0), 0.005, new THREE.Matrix4().makeRotationX(0.16).setPosition(0, 0, -0.29));
    Q.into(mb, "street.menuboard");
    const face = Mk.mesh("street.menu", new THREE.PlaneGeometry(0.48, 0.72).translate(0, 0.47, 0.021).applyMatrix4(mt), Mk.basic("#e8e8e8", { map: menuTex() }), { ...UNLIT, into: mb });
    void face;
  }
  {
    const T = S.table, mTop = Mk.tex(tableTex(401, "#dcc39a", "#a07a4c"), 0.6), mLeg = Mk.flat("#4a4e56", 0.4), mSeat = Mk.tex(tableTex(403, "#b07a4c", "#6e4626"), 0.7);
    P.add(mTop, new THREE.CylinderGeometry(T.r, T.r, 0.035, 40).translate(X(T.x), T.top - 0.0175, T.z), 0.006);
    // contact shadows: under the table's foot, under each stool (names end in "contact": the checkers skip them)
    const mShadow = Mk.basic("#ffffff", { map: shadowTex(), transparent: true }); mShadow.polygonOffset = true; mShadow.polygonOffsetFactor = -2; mShadow.polygonOffsetUnits = -2;
    const shadow = (x: number, z: number, r: number, y = 0) => { const m = Mk.mesh("street.table.contact", new THREE.PlaneGeometry(2 * r, 2 * r).rotateX(-Math.PI / 2).translate(X(x), y + 0.0015, z), mShadow, { cast: false, receive: false, noink: true }); m.renderOrder = 2; };
    shadow(T.x, T.z, 0.42);
    for (const st of S.stools) shadow(st.x, st.z, 0.24);
    shadow(T.x - 0.08, T.z - 0.24, 0.045, T.top); shadow(T.x + 0.06, T.z - 0.25, 0.04, T.top); shadow(T.x + 0.15, T.z - 0.245, 0.075, T.top);
    P.add(mLeg, new THREE.CylinderGeometry(0.035, 0.035, T.top - 0.05, 10).translate(X(T.x), (T.top - 0.05) / 2 + 0.02, T.z), 0.005);
    P.add(mLeg, new THREE.CylinderGeometry(0.22, 0.24, 0.025, 44).translate(X(T.x), 0.0125, T.z), 0.005);
    for (const s of S.stools) {
      P.add(mSeat, new THREE.CylinderGeometry(0.16, 0.15, 0.04, 20).translate(X(s.x), s.top - 0.02, s.z), 0.006);
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.785; P.add(mLeg, bar(V(X(s.x) + 0.1 * Math.cos(a), s.top - 0.04, s.z + 0.1 * Math.sin(a)), V(X(s.x) + 0.14 * Math.cos(a), 0, s.z + 0.14 * Math.sin(a)), 0.012), 0.004); }
    }
    // a chopstick tube full of chopsticks, a vinegar bottle with its red label, a printed napkin box (at the table's back edge)
    P.add(Mk.flat("#3a6e5a", 0.6), new THREE.CylinderGeometry(0.03, 0.03, 0.12, 14).translate(X(T.x - 0.08), T.top + 0.06, T.z - 0.24), 0.004);
    for (let k = 0; k < 7; k++) { const a = k * 0.9, rr = 0.012 + 0.006 * (k % 2); P.add(Mk.flat(k % 3 ? "#d8b57a" : "#c9a265", 0.6), boxG(X(T.x - 0.08 + rr * Math.cos(a)) - 0.003, X(T.x - 0.08 + rr * Math.cos(a)) + 0.003, T.top + 0.1, T.top + 0.19 + 0.012 * (k % 3), T.z - 0.24 + rr * Math.sin(a) - 0.003, T.z - 0.24 + rr * Math.sin(a) + 0.003), 0.0015); }
    P.add(Mk.flat("#5a2e22", 0.3), lathe_([[0.025, 0], [0.025, 0.1], [0.01, 0.14], [0.01, 0.16]]).translate(X(T.x + 0.06), T.top, T.z - 0.25), 0.004);
    P.add(Mk.flat("#c8332b", 0.6), new THREE.CylinderGeometry(0.0258, 0.0258, 0.045, 16, 1, true).translate(X(T.x + 0.06), T.top + 0.055, T.z - 0.25), 0.001);
    P.add(Mk.flat("#f2c14e", 0.4), new THREE.CylinderGeometry(0.0108, 0.0108, 0.012, 12).translate(X(T.x + 0.06), T.top + 0.166, T.z - 0.25), 0.001);
    P.add(Mk.tex(napkinTex(), 0.8), boxG(X(T.x + 0.1), X(T.x + 0.2), T.top, T.top + 0.07, T.z - 0.29, T.z - 0.2), 0.004);
    P.add(Mk.flat("#ffffff", 0.9), boxG(X(T.x + 0.135), X(T.x + 0.165), T.top + 0.07, T.top + 0.09, T.z - 0.255, T.z - 0.235), 0.0015);
  }

  // ------------------------------------------------------------------------------------------ the street lamp
  const mPole = Mk.flat("#3e444e", 0.5), Lp = S.lamp;
  P.add(mPole, new THREE.CylinderGeometry(0.12, 0.14, 0.3, 14).translate(X(Lp.x), 0.15, Lp.z), 0.006);
  P.add(mPole, new THREE.CylinderGeometry(0.045, 0.065, Lp.h, 12).translate(X(Lp.x), Lp.h / 2, Lp.z), 0.006);
  P.add(mPole, bar(V(X(Lp.x), Lp.h - 0.1, Lp.z), V(X(LAMP_HEAD.x + 0.15), LAMP_HEAD.y + 0.12, Lp.z), 0.03), 0.005);
  P.add(mPole, boxG(X(LAMP_HEAD.x - 0.25), X(LAMP_HEAD.x + 0.22), LAMP_HEAD.y + 0.04, LAMP_HEAD.y + 0.14, Lp.z - 0.13, Lp.z + 0.13), 0.006);
  const mLens = Mk.basic("#ffe2b0"); mLens.color.multiplyScalar(2.2);
  Mk.mesh("street.lamp.lens", new THREE.PlaneGeometry(0.4, 0.2).rotateX(Math.PI / 2).translate(X(LAMP_HEAD.x - 0.015), LAMP_HEAD.y + 0.035, Lp.z), mLens, UNLIT);
  const lampGlow = glowCard(0.75, "#ffc888", 0.55); lampGlow.position.set(X(LAMP_HEAD.x), LAMP_HEAD.y - 0.05, Lp.z); group.add(lampGlow);
  const lampPool = lightPool(V(X(1.0), 0.003, -1.2), V(0, 1, 0), 4.6, 4.0, "#ffb870", 0.22); group.add(lampPool);
  // THE STREET GOING ON TO THE LEFT (scene J: her own thread runs away down it). The same lamp every 9 m, each with its
  // pool on the pavement; a few closed fronts and one all-night shop in the podium wall; the far crossing's buildings.
  const farGlows: THREE.Object3D[] = [], farPools: THREE.Mesh[] = [];
  // (to the right the lamps between 20 and 40 m are left out: in scene J's last look they would stand right behind his head)
  const LAMPS_X = [...Array.from({ length: 10 }, (_, i) => -9.5 - 9 * i), Lp.x + 9, ...Array.from({ length: 12 }, (_, i) => Lp.x + 40 + 9 * i)];
  for (const lx of LAMPS_X) {
    const hx = lx - 0.65;
    P.add(mPole, new THREE.CylinderGeometry(0.12, 0.14, 0.3, 14).translate(X(lx), 0.15, Lp.z), 0.006);
    P.add(mPole, new THREE.CylinderGeometry(0.045, 0.065, Lp.h, 12).translate(X(lx), Lp.h / 2, Lp.z), 0.006);
    P.add(mPole, bar(V(X(lx), Lp.h - 0.1, Lp.z), V(X(hx + 0.15), LAMP_HEAD.y + 0.12, Lp.z), 0.03), 0.005);
    P.add(mPole, boxG(X(hx - 0.25), X(hx + 0.22), LAMP_HEAD.y + 0.04, LAMP_HEAD.y + 0.14, Lp.z - 0.13, Lp.z + 0.13), 0.006);
    Mk.mesh("street.lamp.lens", new THREE.PlaneGeometry(0.4, 0.2).rotateX(Math.PI / 2).translate(X(hx - 0.015), LAMP_HEAD.y + 0.035, Lp.z), mLens, UNLIT);
    const g = glowCard(0.75, "#ffc888", 0.55); g.position.set(X(hx), LAMP_HEAD.y - 0.05, Lp.z); group.add(g); farGlows.push(g);
    const pool = lightPool(V(X(lx - 1.1), 0.003, -0.9), V(0, 1, 0), 4.8, 4.8, "#ffb870", 0.22); group.add(pool); farPools.push(pool);
  }
  {
    // closed fronts (dark glass, one small light left on) and THE ALL-NIGHT SHOP (便利店): a bright window, a teal sign, its light on the pavement
    const dark = paint(256, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#343e54"); gr.addColorStop(1, "#262e40"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = css("#8aa0c8", 0.12); g.beginPath(); g.moveTo(40, 0); g.lineTo(120, 0); g.lineTo(60, H); g.lineTo(0, H); g.fill(); g.fillStyle = css("#ffd090", 0.55); g.fillRect(170, 110, 34, 12); g.fillStyle = "#1c2230"; g.fillRect(W / 2 - 3, 0, 6, H); });
    const mDarkFront = Mk.basic("#b4bccc", { map: dark });
    for (const fx of [-9.6, 17.5, 26.5, 41, 52.5, 68, 83, 99, 117, 134]) Mk.mesh("street.closedfront", new THREE.PlaneGeometry(3.6, 2.5).translate(X(fx), 1.6, WZ + 0.006), mDarkFront, UNLIT);
    const shop = paint(768, 448, (g, W, H) => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#f4faff"); gr.addColorStop(1, "#dbe8f4"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = rng(77), cols = ["#e8584e", "#f2b840", "#58a8e0", "#6cc070", "#f08a4c", "#b07ad8", "#f4f4f4"];
      for (let row = 0; row < 4; row++) { g.fillStyle = "#b8c4d2"; g.fillRect(20, 96 + row * 84, W * 0.62, 6); for (let x = 26; x < W * 0.62; x += 16 + 10 * r()) { g.fillStyle = cols[Math.floor(r() * cols.length)]; const h = 30 + 30 * r(); g.fillRect(x, 96 + row * 84 - h, 12, h); } }
      g.fillStyle = "#c8d6e4"; g.fillRect(W * 0.66, 0, 6, H); g.fillRect(W * 0.83, 0, 6, H);                        // the door's frames
      g.fillStyle = "#7c8ea4"; g.fillRect(W * 0.7, H * 0.5, 40, 8); g.fillRect(W * 0.87, H * 0.5, 40, 8);           // its handles
      g.fillStyle = "#e6eef6"; g.fillRect(W * 0.68, H * 0.72, W * 0.3, H * 0.28);
    });
    const mShop = Mk.basic("#ffffff", { map: shop }); mShop.color.multiplyScalar(1.25);
    Mk.mesh("street.allnight", new THREE.PlaneGeometry(4.6, 2.5).translate(X(-20.5), 1.55, WZ + 0.006), mShop, UNLIT);
    const sign = paint(768, 96, (g, W, H) => { g.fillStyle = "#1e9a86"; g.fillRect(0, 0, W, H); g.fillStyle = "#ffffff"; g.fillRect(0, H * 0.78, W, H * 0.08); g.font = `bold 60px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("24H 便利店", W / 2, H * 0.42); });
    const mSign24 = Mk.basic("#ffffff", { map: sign }); mSign24.color.multiplyScalar(1.3);
    P.add(Mk.flat("#16705f", 0.6), boxG(X(-22.9), X(-18.1), 2.9, 3.48, WZ, WZ + 0.2), 0.006);
    Mk.mesh("street.allnight.sign", new THREE.PlaneGeometry(4.7, 0.5).translate(X(-20.5), 3.19, WZ + 0.205), mSign24, UNLIT);
    const sg = glowCard(3.6, "#dff0ff", 0.26); sg.scale.set(1.3, 0.75, 1); sg.position.set(X(-20.5), 1.6, WZ + 0.12); group.add(sg); farGlows.push(sg);
    const sp = lightPool(V(X(-20.5), 0.003, WZ + 1.7), V(0, 1, 0), 6.0, 3.6, "#d8ecff", 0.3); group.add(sp);
  }
  // v8: THE AVENUE (sets/avenue.ts): the shops and their signs further down, the flats over them, the lit trees, the planted
  // strip in the road, the street's continuation to the horizon and the city at its end, the stars
  const avenue = buildAvenue(K, group, { X, wallZ: WZ, wallBack: WB, pod: POD, corn: CORN, farX: FAR_X, rightX: RIGHT_X, lampZ: Lp.z, eye: [-0.9, 1.5, 1.95], moon: MOON_DIR });
  const shopPool = lightPool(V(X(scx), 0.003, WZ + 1.4), V(0, 1, 0), 4.2, 3.0, "#ffb060", 0.3); group.add(shopPool);
  // the lobby light down the steps (one sheet over the treads and risers, a little proud of them)
  const spill = (() => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [], e = 0.004, xa = st.x0, xb = st.x1;
    const U = (x: number) => (x - xa) / (xb - xa), Vv = (z: number) => Math.min(1, (z - WZ) / 2.6);
    const quad = (p: [number, number, number][], uvq: [number, number][]) => { const b = pos.length / 3; for (let i = 0; i < 4; i++) { pos.push(X(p[i][0]), p[i][1], p[i][2]); uv.push(...uvq[i]); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const tread = (y: number, z0: number, z1: number) => quad([[xa, y, z1], [xb, y, z1], [xb, y, z0], [xa, y, z0]], [[U(xa), Vv(z1)], [U(xb), Vv(z1)], [U(xb), Vv(z0)], [U(xa), Vv(z0)]]);
    const riser = (z: number, y0: number, y1: number) => quad([[xa, y0, z], [xb, y0, z], [xb, y1, z], [xa, y1, z]], [[U(xa), Vv(z)], [U(xb), Vv(z)], [U(xb), Vv(z)], [U(xa), Vv(z)]]);
    for (let k = st.n; k >= 1; k--) {
      const front = st.front - st.run * (k - 1), back = k === st.n ? WZ : front - st.run;
      tread(st.rise * k + e, back, front); riser(front + e, st.rise * (k - 1), st.rise * k);
    }
    tread(e, st.front, Math.min(-0.2, st.front + 2.0));
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    const m = new THREE.MeshBasicMaterial({ map: spillTex(), color: "#ffc684", transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const mesh = new THREE.Mesh(g, m); mesh.name = "street.spill"; mesh.layers.set(NOINK); mesh.renderOrder = 4; mesh.castShadow = mesh.receiveShadow = false; group.add(mesh);
    return mesh;
  })();

  // ------------------------------------------------------------------------------------------ the delivery scooter
  {
    const sc = new THREE.Group(); sc.name = "street.scooter"; sc.position.set(X(S.scooter.x), 0, S.scooter.z); sc.rotation.y = S.scooter.yaw; group.add(sc);
    const Q = new Part(K), mTyre = Mk.flat("#26262c", 0.9), mHub = Mk.flat("#9a9ea6", 0.4), mBody = Mk.flat("#2f5a8e", 0.45), mWhite = Mk.flat("#e4e6ea", 0.5), mSeat = Mk.flat("#2a2a30", 0.7);
    const R = 0.22;
    for (const wx of [-0.55, 0.62]) { Q.add(mTyre, new THREE.TorusGeometry(R - 0.055, 0.055, 8, 22).translate(wx, R, 0), 0.006); Q.add(mHub, new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14).rotateX(Math.PI / 2).translate(wx, R, 0), 0.004); }
    Q.add(mBody, boxG(-0.3, 0.38, 0.2, 0.3, -0.17, 0.17), 0.006);                                   // the footboard
    Q.add(mBody, boxG(-0.78, -0.22, 0.28, 0.62, -0.19, 0.19), 0.006);                               // the rear body
    Q.add(mWhite, boxG(-0.8, -0.5, 0.36, 0.56, -0.195, 0.195), 0.004);                              // its side panel
    Q.add(mBody, boxG(-0.75, -0.42, 0.42, 0.5, -0.1, 0.1).translate(0, 0, 0), 0);                   // (fender fill)
    Q.add(mSeat, boxG(-0.7, -0.14, 0.62, 0.71, -0.15, 0.15), 0.006);                                // the seat
    Q.add(mBody, new THREE.BoxGeometry(0.13, 0.72, 0.34), 0.006, new THREE.Matrix4().makeRotationZ(-0.3).setPosition(0.44, 0.6, 0));   // the leg shield
    for (const dz of [-0.07, 0.07]) Q.add(mHub, bar(V(0.62, R, dz), V(0.52, 0.92, dz), 0.022), 0.004);                                   // the fork
    Q.add(mBody, new THREE.BoxGeometry(0.2, 0.16, 0.28), 0.006, new THREE.Matrix4().makeRotationZ(-0.3).setPosition(0.53, 0.96, 0));   // the head
    Q.add(mHub, bar(V(0.5, 1.03, -0.32), V(0.5, 1.03, 0.32), 0.016), 0.004);                        // the handlebar
    for (const dz of [-0.3, 0.3]) { Q.add(mSeat, bar(V(0.5, 1.03, dz * 0.9), V(0.5, 1.03, dz * 1.12), 0.024), 0.004); Q.add(mHub, bar(V(0.5, 1.04, dz * 0.75), V(0.46, 1.25, dz * 0.85), 0.007), 0.003); Q.add(mSeat, new THREE.CylinderGeometry(0.04, 0.04, 0.015, 10).rotateZ(Math.PI / 2).translate(0.46, 1.27, dz * 0.85), 0.003); }
    Q.add(mWhite, new THREE.CylinderGeometry(0.055, 0.055, 0.03, 14).rotateZ(Math.PI / 2).translate(0.64, 0.97, 0), 0.003);   // the headlight
    Q.add(mHub, boxG(-0.86, -0.3, 0.71, 0.73, -0.16, 0.16), 0.004);                                 // the rack
    Q.add(K.flat("#ffffff", { map: boxTex(), rough: 0.6 }), boxG(-0.9, -0.34, 0.73, 1.17, -0.23, 0.23), 0.007);   // THE YELLOW BOX
    Q.add(Mk.flat("#d89a18", 0.6), boxG(-0.92, -0.32, 1.17, 1.2, -0.25, 0.25), 0.005);             // its lid
    Q.add(Mk.flat("#c0302a", 0.5), boxG(-0.83, -0.79, 0.4, 0.48, -0.12, 0.12), 0.003);              // the tail light
    Q.add(mHub, bar(V(-0.1, 0.2, 0.17), V(-0.2, 0.0, 0.3), 0.012), 0.003);                          // the side stand
    Q.into(sc, "street.scooter", { cast: true, receive: true });
  }

  // ------------------------------------------------------------------------------------------ the tree (bare, fairy lights)
  const fairyPts: number[] = [];
  {
    const r = rng(441), mBark = Mk.flat("#5a4c44", 0.9), base = V(X(4.6), 0, -1.6);
    const branch = (a: THREE.Vector3, d: THREE.Vector3, len: number, rad: number, depth: number) => {
      const b = a.clone().addScaledVector(d, len);
      P.add(mBark, bar(a, b, rad, rad * 0.68, 7), depth >= 1 ? 0.005 : 0);
      if (depth <= 1) for (let q = 0; q < 3; q++) { const t = 0.3 + 0.7 * r(); fairyPts.push(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t); }
      if (depth > 0) {
        const n = depth >= 3 ? 3 : 2;
        for (let i = 0; i < n; i++) {
          const yaw = r() * Math.PI * 2, tilt = 0.35 + 0.45 * r(), nd = d.clone().multiplyScalar(0.6).add(V(Math.cos(yaw) * Math.sin(tilt), Math.cos(tilt), Math.sin(yaw) * Math.sin(tilt))).normalize();
          branch(b, nd, len * (0.62 + 0.15 * r()), rad * 0.68, depth - 1);
        }
      }
    };
    branch(base, V(0.02, 1, 0).normalize(), 2.0, 0.09, 4);
  }
  {
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(fairyPts, 3));
    const m = new THREE.PointsMaterial({ map: softDot(), color: "#ffd890", size: 0.09, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
    const pts = new THREE.Points(g, m); pts.layers.set(NOINK); pts.frustumCulled = false; pts.name = "street.fairy"; pts.renderOrder = 5; group.add(pts);
  }
  P.into(group, "street.dressing", { cast: true, receive: true });

  // ------------------------------------------------------------------------------------------ the tower shaft, its windows
  const mTower = Mk.basic("#8c98bc", { map: towerTex() });
  const facade = (w: number, h: number) => { const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * w / TW.cw, uv.getY(i) * h / TW.fh); return g; };
  const TWW = TW.cols * TW.cw, TWH = TW.floors * TW.fh;
  Mk.mesh("street.tower.front", facade(TWW, TWH).translate(X(TW.x0 + TWW / 2), CORN + TWH / 2, WB), mTower, { cast: false, receive: false });
  Mk.mesh("street.tower.side", facade(24, TWH).rotateY(-Math.PI / 2).translate(X(TW.x0), CORN + TWH / 2, WB - 12), mTower, { cast: false, receive: false });
  const NW = TW.cols * TW.floors, wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.32, 2.42), new THREE.MeshBasicMaterial({ map: litWinTex(), color: "#ffffff", fog: false }), NW);
  wins.name = "street.tower.lit"; wins.layers.set(NOINK); wins.frustumCulled = false; wins.castShadow = wins.receiveShadow = false; group.add(wins);
  {
    const r = rng(451), list: { i: number; j: number; k: number }[] = [];
    for (let j = 0; j < TW.floors; j++) for (let i = 0; i < TW.cols; i++) list.push({ i, j, k: i === HERS.i && j === HERS.j ? -1 : r() });
    list.sort((a, b) => a.k - b.k);
    const mt = new THREE.Matrix4(), col = new THREE.Color(), rc = rng(452);
    list.forEach((w, n) => {
      mt.makeTranslation(X(TW.x0 + TW.cw * (w.i + 0.5)), CORN + TW.fh * w.j + 2.25, WB + 0.01); wins.setMatrixAt(n, mt);
      if (w.k < 0) col.set("#ffd8a0").multiplyScalar(1.35); else col.set(rc() < 0.55 ? "#ffd9a6" : "#e2ecff").multiplyScalar(0.8 + 0.25 * rc());
      wins.setColorAt(n, col);
    });
    wins.instanceMatrix.needsUpdate = true; if (wins.instanceColor) wins.instanceColor.needsUpdate = true;
  }

  // ------------------------------------------------------------------------------------------ the sky, the far city, the moon
  const skyD = skyTex(false), skyN = skyTex(true);
  const mSky = new THREE.MeshBasicMaterial({ map: skyD, side: THREE.BackSide, fog: false, depthWrite: false });
  const sky = Mk.mesh("street.sky", new THREE.SphereGeometry(300, 48, 24).translate(X(0), 0, 0), mSky, UNLIT); sky.renderOrder = -10;
  const mSkyline = new THREE.MeshBasicMaterial({ map: skylineTex(), color: "#5d6688", transparent: true, alphaTest: 0.4, fog: false });
  Mk.mesh("street.skyline", new THREE.PlaneGeometry(320, 80).translate(X(-40), 38, -112), mSkyline, UNLIT);
  const moonG = new THREE.Group(); moonG.name = "street.moon"; moonG.position.set(X(MOON_AT.x), MOON_AT.y, MOON_AT.z); group.add(moonG);
  const mMoon = new THREE.MeshBasicMaterial({ map: moonTex(), transparent: true, depthWrite: false, fog: false }); mMoon.color.setRGB(1.5, 1.45, 1.35);
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(10, 10), mMoon); moon.layers.set(NOINK); moon.renderOrder = 2; moonG.add(moon);
  const halo = glowCard(16, "#d6e0ff", 0.4); halo.position.z = -0.5; halo.renderOrder = 1; moonG.add(halo);
  const halo2 = glowCard(34, "#a8b8ec", 0.0); halo2.position.z = -0.8; halo2.renderOrder = 1; moonG.add(halo2);
  const mRing = new THREE.MeshBasicMaterial({ map: ringTex(), color: "#e8eeff", transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mRing); ring.layers.set(NOINK); ring.renderOrder = 1; ring.position.z = -0.6; moonG.add(ring);
  const cloud = new THREE.Mesh(new THREE.PlaneGeometry(44, 22), new THREE.MeshBasicMaterial({ map: cloudTex(), color: "#9eaad0", transparent: true, depthWrite: false, fog: false }));
  cloud.layers.set(NOINK); cloud.renderOrder = 3; cloud.position.set(3, -5.5, 0.4); moonG.add(cloud);
  moonG.lookAt(X(0.3), 1.5, 1.6);

  // ------------------------------------------------------------------------------------------ light
  const Lr = lightRig(group, { dir: TL_.dusk.key, k: TL_.dusk.keyK, col: TL_.dusk.keyCol, at: [X(0), 0, -1.5], half: 9, hemi: TL_.dusk.hemi, point: { col: "#ffc07a", k: TL_.dusk.lampK, at: [X(1.2), 2.7, -1.2], dist: 9 } });
  Lr.point.decay = 1.4;

  // this place's own painted materials (Mk.tex makes a fresh one per call): their env share and colour follow the hour
  const own: [THREE.MeshStandardMaterial, number, THREE.Color][] = [];
  for (const m of [mPave, mKerb, mStone, mDark, mStep]) { const q = m as THREE.MeshStandardMaterial; own.push([q, q.envMapIntensity, q.color.clone()]); }
  let time: StreetTime = "dusk", door = 0, lit = 0.5, moonK = 0;
  const applyLit = () => {
    const L = TL_[time];
    wins.count = lit <= 0 ? 0 : Math.max(1, Math.round(lit * L.litK * NW));
  };
  const applyLive = () => {
    const L = TL_[time];
    for (const lg of leaves) lg.position.x = (lg === leaves[0] ? -1 : 1) * 0.8 * door;
    (spill.material as THREE.MeshBasicMaterial).opacity = L.spill * (1 + 0.8 * door);
    doorGlow.material.opacity = 0.26 + 0.24 * door;
    halo.scale.setScalar(1 + 0.5 * moonK); halo.material.opacity = 0.4 + 0.25 * moonK;
    halo2.material.opacity = 0.3 * moonK; mRing.opacity = 0.08 + 0.16 * moonK;
    mMoon.color.setRGB(1.5, 1.45, 1.35).multiplyScalar(1 + 0.25 * moonK);
  };
  const applyTime = (tm: StreetTime) => {
    time = tm; const L = TL_[tm];
    Lr.key.color.set(L.keyCol); Lr.key.intensity = L.keyK;
    Lr.key.position.copy(Lr.key.target.position).addScaledVector(V(...L.key).normalize(), 30);
    Lr.hemi.color.set(L.hemi[0]); Lr.hemi.groundColor.set(L.hemi[1]); Lr.hemi.intensity = L.hemi[2];
    Lr.point.intensity = L.lampK;
    for (const [m, e, c] of own) { m.envMapIntensity = e * L.env; m.color.copy(c).multiply(new THREE.Color(L.tint)); }
    mSky.map = L.sky ? skyN : skyD; mSky.needsUpdate = true;
    mSkyline.color.set(L.skyline); mTower.color.set(L.tower);
    for (const [m, c] of shopMats) m.color.copy(c).multiplyScalar(L.shop);
    for (const [m, c] of lobbyMats) m.color.copy(c).multiplyScalar(L.lobby);
    shopPool.material instanceof THREE.MeshBasicMaterial && (shopPool.material.opacity = L.shopPool);
    shopGlow.material.opacity = 0.22 * L.shop;
    lampPool.material instanceof THREE.MeshBasicMaterial && (lampPool.material.opacity = tm === "night" ? 0.3 : 0.18);
    for (const fp of farPools) fp.material instanceof THREE.MeshBasicMaterial && (fp.material.opacity = tm === "night" ? 0.3 : 0.18);
    mPlate.color.setRGB(1, 1, 1).multiplyScalar(tm === "night" ? 1.15 : 1.0);
    moonG.visible = L.moon; avenue.night(tm === "night");
    applyLit(); applyLive();
  };
  applyTime("dusk");

  return {
    group,
    view(c: THREE.Vector3) {
      lampGlow.lookAt(c); for (const g of farGlows) g.lookAt(c); doorGlow.lookAt(c.x, doorGlow.position.y, Math.max(c.z, doorGlow.position.z + 0.5));
      lobby.view(c); avenue.view(c);
      moonG.lookAt(c);
      for (const s of steams) s.lookAt(c);
    },
    animate(t: number) {
      steams.forEach((s, i) => {
        const ph = (t * 0.22 + i / 3) % 1;
        s.position.set(X(SHOP.x0 + [0.42, 0.98, 0.7][i] + 0.05 * Math.sin(t * 1.3 + i)), [1.5, 1.44, 1.52][i] + 0.62 * ph, SHOP.back + 0.3);   // over the two pots in the hatch
        s.scale.setScalar(0.5 + 0.7 * ph); (s.material as THREE.MeshBasicMaterial).opacity = 0.32 * Math.sin(Math.PI * ph) * TL_[time].shop;
      });
    },
    setParam(name: string, v: ParamValue) {
      if (name === "time") applyTime(v === "night" ? "night" : "dusk");
      else if (name === "door") { door = Math.max(0, Math.min(1, Number(v))); applyLive(); }
      else if (name === "lit") { lit = Math.max(0, Math.min(1, Number(v))); applyLit(); }
      else if (name === "moon") { moonK = Math.max(0, Math.min(1, Number(v))); applyLive(); }
    },
    cast(): Partial<CastLight> {
      const c = { ...TL_[time].cast } as Record<string, unknown>;
      if (door > 0) { c.edge = (Number(c.edge) || 0.14) + 0.1 * door; c.gain = (Number(c.gain) || 0.9) + 0.04 * door; }
      return c as Partial<CastLight>;
    },
  };
};
/** a small turned bottle */
const lathe_ = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 12);

export const STREET_PLACE: PlaceDef = { look: LOOK, params: PARAMS, build };
