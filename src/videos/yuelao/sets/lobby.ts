// THE LOBBY OF 云海大厦, seen through the glass front of the street (place "street") in scenes F to J: for 75 seconds of
// the film it is what stands behind 月老 on his step, behind 小满 and the rider at the door.
// v8 (the owner at 3:15 on v7, circling the wall picture's two ends and the plant: "Background too needs to be paid
// attention to and free of error here like too low quality and clipping, wrong in general"): rebuilt from nothing.
// What was wrong with the old one: a box of four flat paintings with the same picture mirrored on both side walls, its
// sconce painted over the picture's frame; the lifts, the desk and the plant were a grey patch, a brown box and a green
// egg; nothing in it had a line round it, so next to the drawn people inside it read as a backdrop.
// THE ROOM NOW (4 m wide, 5 m deep, 3.09 m high; a small tower lobby late at night, warm against the blue street):
//   walls     cream stone slabs over a walnut wainscot with a brass rail, lit from a cove under the ceiling
//   LEFT      the tower's picture, 云海 (a sea of clouds: three ranges, mist between them, a red sun, two cranes) in a slim
//             bronze frame with its own picture light; a bench under it; a wall light further in
//   RIGHT     the floor directory by the door; behind the desk a slatted walnut panel with the tower's brass cloud mark
//   BACK      two lifts: steel doors in bronze portals, their floor displays, the call plate between them
//   floor     polished stone squares with a dark border, a mat inside the door, the lamps' shine and the things' shadows
//   things    (drawn like every prop of the film: chunky, their own black outline) the reception desk (fluted walnut, a
//             stone top, the cloud mark, a screen, a sign, the guard's chair), a fiddle-leaf fig in a white pot, a snake
//             plant by the lifts, the bench, three globe lamps hanging over the desk
// Painted detail is paint (the kit's rule: small or far detail sparkles as geometry); a thing gets geometry only if a
// person could walk round it. Everything is unlit paint with its light and shade put in by hand (a face's share of the
// ceiling's light picks one of four tones), and follows the hour through the list of materials this returns.
import * as THREE from "three";
import type { Kit } from "../../../kit/props/kit";
import { Part } from "../../../kit/props/kit";
import { ceilQuad } from "../../romeo/sets/parts/b_common";
import { boxG, paint, rng, css, levelQuad, NOINK, glowCard, FONT, V } from "./common";

type G2 = CanvasRenderingContext2D;
export type LobbyAt = {
  /** world x of a street-local x */
  X: (x: number) => number;
  /** the room: its two side walls (street-local x), its front (the glass wall's inner face) and back (z), floor and ceiling (y) */
  x0: number; x1: number; front: number; back: number; floor: number; ceil: number;
};
export type Lobby = {
  /** every material of the room with its own colour: the street multiplies them by the hour's lobby light */
  mats: [THREE.MeshBasicMaterial, THREE.Color][];
  /** the lamps' glows turn to the lens */
  view(c: THREE.Vector3): void;
};

// ---------------------------------------------------------------------------------------------------- the palette
const PAL = {
  stone: "#ecd8b2", stoneHi: "#f7e8c8", stoneLo: "#dcc294", joint: "#c9ad82",
  walnut: "#8e5c38", walnutHi: "#a8744a", walnutLo: "#6c4328", walnutDeep: "#4c2f1e",
  brass: "#e0b05a", brassHi: "#f6d68c", brassLo: "#b28238",
  bronze: "#3e2c22", steel: "#bcb9b2", steelHi: "#dedbd4", steelLo: "#96938d",
  floor: "#d9bd94", floorLo: "#b99a6e", mat: "#4d423a",
  leaf: "#36924a", leafHi: "#58b058", leafLo: "#28743e", pot: "#ece6da", soil: "#4a352a",
  leather: "#b9753e", charcoal: "#3a3c44",
};
const rr = (g: G2, x: number, y: number, w: number, h: number, r: number) => {
  g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
};
/** a soft shadow under a box (a blurred dark rectangle) */
const shadow = (g: G2, x: number, y: number, w: number, h: number, blur: number, a: number) => {
  g.save(); g.shadowColor = `rgba(40,22,10,${a})`; g.shadowBlur = blur; g.shadowOffsetX = 10000; g.fillStyle = "#000"; g.fillRect(x - 10000, y, w, h); g.restore();
};
/** a soft light: a radial glow stretched to rx by ry */
const glow = (g: G2, x: number, y: number, rx: number, ry: number, col: string, a: number) => {
  g.save(); g.translate(x, y); g.scale(1, ry / rx);
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, css(col, a)); gr.addColorStop(0.5, css(col, a * 0.45)); gr.addColorStop(1, css(col, 0));
  g.fillStyle = gr; g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore();
};
/** THE TOWER'S MARK (云海, cloud and sea): a three-lobed cloud over two waves, in one colour; c = its middle, s = its
 *  width. (v8 first try gave the cloud an inner curl and a tail: it read as a snail.) */
const cloudMark = (g: G2, cx: number, cy: number, s: number, col: string) => {
  g.save(); g.translate(cx, cy); g.scale(s / 2, s / 2);
  g.fillStyle = col; g.strokeStyle = col; g.lineCap = "round"; g.lineJoin = "round";
  // the cloud: three lobes standing on one flat foot
  g.beginPath(); g.arc(-0.4, -0.2, 0.25, 0, 7); g.arc(0.02, -0.38, 0.36, 0, 7); g.arc(0.46, -0.2, 0.24, 0, 7); g.fill();
  g.beginPath(); rr(g, -0.65, -0.26, 1.35, 0.31, 0.15); g.fill();
  // the sea under it: two waves
  g.lineWidth = 0.1;
  for (const [y, a, b] of [[0.3, -0.72, 0.72], [0.56, -0.5, 0.5]] as const) {
    g.beginPath();
    for (let i = 0; i <= 24; i++) { const u = i / 24, x = a + (b - a) * u, yy = y + 0.06 * Math.sin(u * Math.PI * 2 * ((b - a) / 0.72)); if (i) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.stroke();
  }
  g.restore();
};

// ---------------------------------------------------------------------------------------------------- the walls
/** what every wall has: the lit stone (slabs, their joints), the cove's light from the top, (side walls) the walnut
 *  wainscot with its brass rail, the skirting. m = px per metre; jointsAt = the slabs' upright joints (px) */
const wallBase = (g: G2, W: number, H: number, m: number, jointsAt: number[], wainscot: boolean, seed: number) => {
  const yOf = (y: number) => H - y * m, r = rng(seed);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, PAL.stoneHi); gr.addColorStop(0.35, PAL.stone); gr.addColorStop(1, PAL.stoneLo);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // the slabs: each a touch lighter or darker, a faint cloudy vein or two
  const xs = [0, ...jointsAt, W], ys = [0, yOf(2.14), yOf(wainscot ? 0.985 : 1.07), ...(wainscot ? [] : [H])];
  for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
    const x = xs[i], y = ys[j], w = xs[i + 1] - x, h = ys[j + 1] - y, k = r();
    // (no veins: a thin wandering line on a wall reads as a crack, as the old lobby's did)
    g.fillStyle = k < 0.5 ? css("#ffffff", 0.05 + 0.06 * r()) : css("#a0703c", 0.03 + 0.04 * r()); g.fillRect(x, y, w, h);
  }
  g.lineWidth = 2;
  for (const x of jointsAt) { g.strokeStyle = css(PAL.joint, 0.9); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, yOf(wainscot ? 0.985 : 0.1)); g.stroke(); g.strokeStyle = css("#fff6e0", 0.5); g.beginPath(); g.moveTo(x + 2, 0); g.lineTo(x + 2, yOf(wainscot ? 0.985 : 0.1)); g.stroke(); }
  for (const y of ys.slice(1, wainscot ? 2 : 3)) { g.strokeStyle = css(PAL.joint, 0.9); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); g.strokeStyle = css("#fff6e0", 0.5); g.beginPath(); g.moveTo(0, y + 2); g.lineTo(W, y + 2); g.stroke(); }
  // the cove under the ceiling: its light washes the top half metre
  const cove = g.createLinearGradient(0, 0, 0, 0.6 * m); cove.addColorStop(0, "rgba(255,246,222,0.6)"); cove.addColorStop(1, "rgba(255,246,222,0)");
  g.fillStyle = cove; g.fillRect(0, 0, W, 0.6 * m);
  if (wainscot) {
    const y0 = yOf(0.95), y1 = yOf(0.1), wg = g.createLinearGradient(0, y0, 0, y1); wg.addColorStop(0, "#96623c"); wg.addColorStop(1, "#7c4e2e");
    g.fillStyle = wg; g.fillRect(0, y0, W, y1 - y0);
    // the grain: long thin streaks down each panel
    for (let i = 0; i < 520; i++) { const x = W * r(), y = y0 + (y1 - y0) * r(), l = (0.1 + 0.3 * r()) * m; g.fillStyle = r() < 0.6 ? css(PAL.walnutLo, 0.16) : css(PAL.walnutHi, 0.14); g.fillRect(x, y, 1.5, Math.min(l, y1 - y)); }
    // the panels: a joint every 0.8 m, a sunk field inside each
    const pw = 0.8 * m;
    for (let x = 0; x < W + 1; x += pw) {
      g.fillStyle = css(PAL.walnutDeep, 0.85); g.fillRect(x - 1.5, y0, 3, y1 - y0);
      const ix = x + 0.07 * m, iw = pw - 0.14 * m, iy = y0 + 0.08 * m, ih = y1 - y0 - 0.15 * m;
      g.strokeStyle = css(PAL.walnutDeep, 0.6); g.lineWidth = 2.5; g.strokeRect(ix, iy, iw, ih);
      g.strokeStyle = css("#c08a5a", 0.5); g.lineWidth = 1.5; g.beginPath(); g.moveTo(ix + 2.5, iy + ih); g.lineTo(ix + iw, iy + ih); g.lineTo(ix + iw, iy + 2.5); g.stroke();
    }
    // the brass rail and the shade under it
    const ry = yOf(0.985), bg = g.createLinearGradient(0, ry, 0, y0); bg.addColorStop(0, PAL.brassHi); bg.addColorStop(0.5, PAL.brass); bg.addColorStop(1, PAL.brassLo);
    g.fillStyle = bg; g.fillRect(0, ry, W, y0 - ry);
    const sh = g.createLinearGradient(0, y0, 0, y0 + 0.05 * m); sh.addColorStop(0, "rgba(50,26,10,0.4)"); sh.addColorStop(1, "rgba(50,26,10,0)"); g.fillStyle = sh; g.fillRect(0, y0, W, 0.05 * m);
  }
  // the skirting
  g.fillStyle = PAL.bronze; g.fillRect(0, yOf(0.1), W, 0.1 * m + 1); g.fillStyle = css("#7a5a44", 0.8); g.fillRect(0, yOf(0.1), W, 2);
};
/** a wall light: a slim brass body, its light thrown up and down the wall */
const sconce = (g: G2, x: number, y: number, m: number) => {
  glow(g, x, y - 0.3 * m, 0.34 * m, 0.55 * m, "#fff0cc", 0.6); glow(g, x, y + 0.3 * m, 0.3 * m, 0.45 * m, "#fff0cc", 0.42);
  const w = 0.07 * m, h = 0.3 * m, bg = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0); bg.addColorStop(0, PAL.brassLo); bg.addColorStop(0.4, PAL.brassHi); bg.addColorStop(1, PAL.brassLo);
  g.fillStyle = bg; rr(g, x - w / 2, y - h / 2, w, h, w / 2); g.fill();
  g.fillStyle = "#fffbe8"; g.fillRect(x - w * 0.3, y - h / 2 - 3, w * 0.6, 3); g.fillRect(x - w * 0.3, y + h / 2, w * 0.6, 3);
};
/** THE PICTURE (云海, the tower's name): a sea of clouds. Three ranges, each paler with distance, the mist lying between
 *  them in long soft banks with a few rounded heads, a red sun low on the right, two cranes. x, y, w, h = the painting
 *  itself (px); every curve is smooth (sums of sines), nothing is a triangle or a stamped circle row. */
const cloudSea = (g: G2, x: number, y: number, w: number, h: number) => {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const sky = g.createLinearGradient(0, y, 0, y + h); sky.addColorStop(0, "#f3dfc4"); sky.addColorStop(0.55, "#f8ecd8"); sky.addColorStop(1, "#fbf4e8");
  g.fillStyle = sky; g.fillRect(x, y, w, h);
  // the sun and its warmth in the haze
  const sx = x + w * 0.72, sy = y + h * 0.33, sr = h * 0.13;
  glow(g, sx, sy, sr * 4.2, sr * 3.2, "#f6b08a", 0.5);
  g.fillStyle = "#d8553c"; g.beginPath(); g.arc(sx, sy, sr, 0, 7); g.fill();
  const ridge = (base: number, amp: number, col: string, ph: number, peaks: [number, number, number][]) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(x, y + h);
    for (let i = 0; i <= 160; i++) {
      const u = i / 160;
      let up = 0.3 * Math.sin(u * 5.2 + ph) + 0.18 * Math.sin(u * 11.7 + ph * 2.1) + 0.08 * Math.sin(u * 23 + ph * 0.7);
      for (const [c, wd, hg] of peaks) up += hg * Math.exp(-(((u - c) / wd) ** 2));
      g.lineTo(x + w * u, y + h * (base - amp * up));
    }
    g.lineTo(x + w, y + h); g.closePath(); g.fill();
  };
  /** a bank of mist: a long soft-topped band with a few rounded heads, fading out below into the next range */
  const mist = (base: number, heads: [number, number][], a: number) => {
    const yy = y + h * base, gr = g.createLinearGradient(0, yy - h * 0.08, 0, yy + h * 0.2); gr.addColorStop(0, css("#ffffff", 0)); gr.addColorStop(0.35, css("#ffffff", a)); gr.addColorStop(1, css("#ffffff", a * 0.75));
    g.fillStyle = gr; g.fillRect(x, yy - h * 0.08, w, h * 0.3);
    g.fillStyle = css("#ffffff", Math.min(1, a + 0.12));
    for (const [c, rad] of heads) { g.beginPath(); g.ellipse(x + w * c, yy, w * rad, w * rad * 0.42, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(x + w * (c + rad * 0.9), yy + 2, w * rad * 0.62, w * rad * 0.26, 0, Math.PI, 0); g.fill(); g.beginPath(); g.ellipse(x + w * (c - rad * 0.95), yy + 2, w * rad * 0.55, w * rad * 0.22, 0, Math.PI, 0); g.fill(); }
  };
  ridge(0.56, 0.2, "#c3ced2", 0.4, [[0.2, 0.07, 1.0], [0.46, 0.05, 0.7], [0.9, 0.08, 0.8]]);
  mist(0.56, [[0.12, 0.07], [0.62, 0.09]], 0.7);
  ridge(0.74, 0.22, "#93a8b3", 2.3, [[0.33, 0.06, 1.1], [0.6, 0.045, 0.75], [0.05, 0.07, 0.6]]);
  mist(0.75, [[0.3, 0.1], [0.84, 0.08]], 0.82);
  ridge(0.95, 0.2, "#5f7c8c", 4.1, [[0.14, 0.05, 1.15], [0.8, 0.06, 0.95]]);
  // pines on the near range: a few small dark tufts along its two peaks
  g.fillStyle = "#4a6878";
  for (const [c, n] of [[0.14, 5], [0.8, 4]] as const) for (let i = 0; i < n; i++) { const u = c + (i - n / 2) * 0.012, px = x + w * u, py = y + h * (0.95 - 0.2 * (0.3 * Math.sin(u * 5.2 + 4.1) + 0.18 * Math.sin(u * 11.7 + 4.1 * 2.1) + 0.08 * Math.sin(u * 23 + 4.1 * 0.7) + (c < 0.5 ? 1.15 * Math.exp(-(((u - 0.14) / 0.05) ** 2)) : 0.95 * Math.exp(-(((u - 0.8) / 0.06) ** 2))))); g.beginPath(); g.moveTo(px, py - h * 0.05); g.lineTo(px + h * 0.016, py + 2); g.lineTo(px - h * 0.016, py + 2); g.closePath(); g.fill(); }
  mist(0.97, [[0.48, 0.12]], 0.9);
  // two cranes, far off: a pair of soft strokes each
  g.strokeStyle = css("#5a6a74", 0.8); g.lineWidth = Math.max(1.5, h * 0.008); g.lineCap = "round";
  for (const [cx, cy, s] of [[0.44, 0.22, 1], [0.5, 0.29, 0.7]] as const) { const px = x + w * cx, py = y + h * cy, q = h * 0.05 * s; g.beginPath(); g.moveTo(px - q, py - q * 0.25); g.quadraticCurveTo(px - q * 0.4, py - q * 0.6, px, py); g.quadraticCurveTo(px + q * 0.4, py - q * 0.6, px + q, py - q * 0.25); g.stroke(); }
  // its seal
  g.fillStyle = "#c2372c"; rr(g, x + w - h * 0.14, y + h * 0.8, h * 0.075, h * 0.09, 2); g.fill();
  g.restore();
};
const SIDE_W = 2048, SIDE_H = 1266;
/** THE LEFT WALL (u 0 = at the glass, 1 = at the back): the picture, its light, the wall light further in */
const leftTex = () => paint(SIDE_W, SIDE_H, (g, W, H) => {
  const m = W / 5.0, yOf = (y: number) => H - y * m;
  wallBase(g, W, H, m, [1.25 * m, 2.5 * m, 3.75 * m], true, 811);
  // the picture: its shadow on the wall, the bronze frame, a hair of brass, the cream mount, the painting
  const x0 = 0.62 * m, x1 = 2.74 * m, y0 = yOf(2.2), y1 = yOf(1.3), fw = 0.034 * m, mw = 0.055 * m;
  shadow(g, x0 + 4, y0 + 0.03 * m, x1 - x0, y1 - y0, 0.06 * m, 0.45);
  g.fillStyle = PAL.bronze; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = "#5a4232"; g.fillRect(x0, y0, x1 - x0, 3); g.fillRect(x0, y0, 3, y1 - y0);
  g.fillStyle = PAL.brass; g.fillRect(x0 + fw - 3, y0 + fw - 3, x1 - x0 - 2 * fw + 6, y1 - y0 - 2 * fw + 6);
  g.fillStyle = "#f6efe0"; g.fillRect(x0 + fw, y0 + fw, x1 - x0 - 2 * fw, y1 - y0 - 2 * fw);
  cloudSea(g, x0 + fw + mw, y0 + fw + mw, x1 - x0 - 2 * (fw + mw), y1 - y0 - 2 * (fw + mw));
  g.strokeStyle = css("#b8a888", 0.7); g.lineWidth = 1.5; g.strokeRect(x0 + fw + mw, y0 + fw + mw, x1 - x0 - 2 * (fw + mw), y1 - y0 - 2 * (fw + mw));
  // the picture light: a brass bar on two arms over the frame, its warm wash down the top of the picture
  const lx = (x0 + x1) / 2, ly = yOf(2.3), lw = 0.95 * m;
  const wash = g.createLinearGradient(0, y0, 0, y0 + 0.5 * m); wash.addColorStop(0, "rgba(255,238,200,0.32)"); wash.addColorStop(1, "rgba(255,238,200,0)");
  g.fillStyle = wash; g.beginPath(); g.moveTo(lx - lw / 2, y0); g.lineTo(lx + lw / 2, y0); g.lineTo(lx + lw * 0.9, y0 + 0.5 * m); g.lineTo(lx - lw * 0.9, y0 + 0.5 * m); g.closePath(); g.fill();
  glow(g, lx, ly + 0.03 * m, lw * 0.6, 0.12 * m, "#fff2d0", 0.5);
  g.fillStyle = PAL.brassLo; g.fillRect(lx - lw * 0.3, ly, 4, y0 - ly); g.fillRect(lx + lw * 0.3 - 4, ly, 4, y0 - ly);
  const bg = g.createLinearGradient(0, ly - 0.014 * m, 0, ly + 0.016 * m); bg.addColorStop(0, PAL.brassHi); bg.addColorStop(1, PAL.brassLo);
  g.fillStyle = bg; rr(g, lx - lw / 2, ly - 0.014 * m, lw, 0.03 * m, 0.014 * m); g.fill();
  sconce(g, 3.9 * m, yOf(1.95), m);
});
/** THE RIGHT WALL (u 0 = at the back, 1 = at the glass): the floor directory by the door, the slatted panel with the
 *  tower's mark behind the desk, a wall light further in */
const rightTex = () => paint(SIDE_W, SIDE_H, (g, W, H) => {
  const m = W / 5.0, yOf = (y: number) => H - y * m, xOf = (d: number) => W - d * m;   // d = metres from the glass
  wallBase(g, W, H, m, [xOf(3.75), xOf(2.5), xOf(1.25)], true, 823);
  // the slatted panel behind the desk: walnut slats from the rail to 2.62 m, a brass edge, the mark on a dark round
  {
    const a = xOf(3.72), b = xOf(1.98), y0 = yOf(2.62), y1 = yOf(0.985);
    shadow(g, a, y0 + 6, b - a, y1 - y0, 0.04 * m, 0.3);
    g.fillStyle = PAL.walnutDeep; g.fillRect(a, y0, b - a, y1 - y0);
    const pitch = 0.058 * m;
    for (let x = a + 3; x < b - pitch * 0.5; x += pitch) {
      const sg = g.createLinearGradient(x, 0, x + pitch * 0.7, 0); sg.addColorStop(0, "#a36e44"); sg.addColorStop(0.55, PAL.walnut); sg.addColorStop(1, "#73472a");
      g.fillStyle = sg; g.fillRect(x, y0 + 3, pitch * 0.7, y1 - y0 - 3);
    }
    const top = g.createLinearGradient(0, y0, 0, y0 + 0.5 * m); top.addColorStop(0, "rgba(255,240,205,0.35)"); top.addColorStop(1, "rgba(255,240,205,0)"); g.fillStyle = top; g.fillRect(a, y0, b - a, 0.5 * m);
    g.fillStyle = PAL.brass; g.fillRect(a - 3, y0 - 3, b - a + 6, 4); g.fillRect(a - 3, y0, 4, y1 - y0); g.fillRect(b - 1, y0, 4, y1 - y0);
    const cx = (a + b) / 2, cy = yOf(1.86), R = 0.36 * m;
    shadow(g, cx - R, cy - R + 6, 2 * R, 2 * R, 0.05 * m, 0.4);
    g.fillStyle = "#35241a"; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    g.strokeStyle = PAL.brass; g.lineWidth = 5; g.beginPath(); g.arc(cx, cy, R - 4, 0, 7); g.stroke();
    cloudMark(g, cx, cy, R * 1.15, PAL.brassHi);
    glow(g, cx, cy - R * 1.5, R * 1.6, R * 0.9, "#fff0cc", 0.3);
  }
  // the floor directory: a charcoal glass board in a brass edge, its head, nine floors
  {
    const a = xOf(1.5), b = xOf(0.52), y0 = yOf(2.28), y1 = yOf(1.06), w = b - a, h = y1 - y0;
    shadow(g, a + 3, y0 + 8, w, h, 0.05 * m, 0.42);
    g.fillStyle = PAL.brass; rr(g, a - 5, y0 - 5, w + 10, h + 10, 6); g.fill();
    const bd = g.createLinearGradient(a, y0, b, y1); bd.addColorStop(0, "#3c3f48"); bd.addColorStop(1, "#2e3038"); g.fillStyle = bd; g.fillRect(a, y0, w, h);
    g.fillStyle = css("#ffffff", 0.05); g.beginPath(); g.moveTo(a + w * 0.08, y0); g.lineTo(a + w * 0.42, y0); g.lineTo(a + w * 0.12, y1); g.lineTo(a, y1); g.lineTo(a, y0 + h * 0.3); g.closePath(); g.fill();
    cloudMark(g, a + w * 0.2, y0 + h * 0.085, w * 0.2, PAL.brassHi);
    g.fillStyle = PAL.brassHi; g.textAlign = "left"; g.textBaseline = "middle"; g.font = `700 ${Math.round(h * 0.07)}px ${FONT}`; g.fillText("楼层索引", a + w * 0.36, y0 + h * 0.085);
    g.fillStyle = css(PAL.brass, 0.8); g.fillRect(a + w * 0.07, y0 + h * 0.16, w * 0.86, 2);
    const rows: [string, string][] = [["25F", "云顶会议中心"], ["21F", "星河资本"], ["17F", "云海科技"], ["12F", "月光广告"], ["9F", "青禾设计"], ["6F", "蓝鲸物流"], ["3F", "员工食堂"], ["1F", "大堂 · 便利店"], ["B1", "停车场"]];
    rows.forEach(([fl, nm], i) => {
      const yy = y0 + h * (0.225 + 0.083 * i);
      g.fillStyle = PAL.brassHi; g.font = `700 ${Math.round(h * 0.043)}px ${FONT}`; g.fillText(fl, a + w * 0.08, yy);
      g.fillStyle = "#e6e2d8"; g.font = `700 ${Math.round(h * 0.04)}px ${FONT}`; g.fillText(nm, a + w * 0.3, yy);
      g.fillStyle = css("#ffffff", 0.1); g.fillRect(a + w * 0.07, yy + h * 0.04, w * 0.86, 1.5);
    });
  }
  sconce(g, xOf(4.35), yOf(1.95), m);
});
const BACK_W = 1640, BACK_H = 1267;
/** THE BACK WALL: two lifts (steel doors in bronze portals, a floor display over each), the call plate between them */
const backTex = () => paint(BACK_W, BACK_H, (g, W, H) => {
  const m = W / 4.0, yOf = (y: number) => H - y * m, xOf = (x: number) => (x + 2) * m;
  wallBase(g, W, H, m, [xOf(-1.3), xOf(0), xOf(1.3)], false, 829);
  for (const [cx, floorNo, arrow] of [[-0.7, "1", ""], [0.7, "17", "▲"]] as const) {
    const dw = 0.92 * m, dh = 2.12 * m, fw = 0.1 * m, head = 0.24 * m, x = xOf(cx) - dw / 2, y = yOf(0) - dh;
    // the portal: its shadow, the bronze frame, a brass hair inside it
    shadow(g, x - fw, y - head + 6, dw + 2 * fw, dh + head, 0.05 * m, 0.4);
    g.fillStyle = PAL.bronze; g.fillRect(x - fw, y - head, dw + 2 * fw, dh + head);
    g.fillStyle = "#5c4434"; g.fillRect(x - fw, y - head, dw + 2 * fw, 3); g.fillRect(x - fw, y - head, 3, dh + head);
    g.fillStyle = PAL.brass; g.fillRect(x - 3, y - 3, dw + 6, dh + 3);
    // the doors: two brushed steel leaves, lit down their middles, the seam, a slant of the room's light
    for (const s of [0, 1]) {
      const lx = x + (s * dw) / 2, sg = g.createLinearGradient(lx, 0, lx + dw / 2, 0); sg.addColorStop(0, PAL.steelLo); sg.addColorStop(0.5, PAL.steelHi); sg.addColorStop(1, PAL.steel);
      g.fillStyle = sg; g.fillRect(lx, y, dw / 2, dh);
    }
    const vg = g.createLinearGradient(0, y, 0, y + dh); vg.addColorStop(0, "rgba(255,244,220,0.3)"); vg.addColorStop(0.45, "rgba(255,244,220,0)"); vg.addColorStop(1, "rgba(60,40,24,0.22)"); g.fillStyle = vg; g.fillRect(x, y, dw, dh);
    g.save(); g.beginPath(); g.rect(x, y, dw, dh); g.clip(); g.fillStyle = css("#ffffff", 0.16); g.beginPath(); g.moveTo(x + dw * 0.1, y); g.lineTo(x + dw * 0.34, y); g.lineTo(x + dw * 0.02, y + dh * 0.7); g.lineTo(x - dw * 0.2, y + dh * 0.7); g.closePath(); g.fill(); g.restore();
    g.fillStyle = "#6e6b66"; g.fillRect(x + dw / 2 - 1.5, y, 3, dh);
    g.fillStyle = "#58504a"; g.fillRect(x, yOf(0) - 4, dw, 4);
    // the floor display in the portal's head
    const pw = 0.34 * m, ph = 0.12 * m, px = xOf(cx) - pw / 2, py = y - head + (head - ph) / 2;
    g.fillStyle = "#1c1a1c"; rr(g, px, py, pw, ph, 4); g.fill();
    glow(g, xOf(cx), py + ph / 2, pw * 0.5, ph * 0.9, "#ff9a3c", 0.35);
    g.fillStyle = "#ffb050"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 ${Math.round(ph * 0.82)}px ${FONT}`; g.fillText(arrow ? `${arrow} ${floorNo}` : floorNo, xOf(cx), py + ph * 0.55);
  }
  // the call plate
  const cx = xOf(0), cy = yOf(1.12), pw = 0.1 * m, ph = 0.28 * m, bg = g.createLinearGradient(cx - pw / 2, 0, cx + pw / 2, 0); bg.addColorStop(0, PAL.brassLo); bg.addColorStop(0.45, PAL.brassHi); bg.addColorStop(1, PAL.brass);
  shadow(g, cx - pw / 2, cy - ph / 2 + 4, pw, ph, 8, 0.4);
  g.fillStyle = bg; rr(g, cx - pw / 2, cy - ph / 2, pw, ph, 5); g.fill();
  glow(g, cx, cy + ph * 0.2, pw * 0.9, pw * 0.9, "#ffb050", 0.6);
  g.fillStyle = "#6a5030"; g.beginPath(); g.arc(cx, cy - ph * 0.2, pw * 0.26, 0, 7); g.fill();
  g.fillStyle = "#ffc470"; g.beginPath(); g.arc(cx, cy + ph * 0.2, pw * 0.26, 0, 7); g.fill();
});
/** where the room's things stand (street-local x, metres in from the glass): the floor's painter and the builder agree */
const DESK = { x0: 0.35, x1: 1.75, d0: 2.5, d1: 3.1, h: 1.0 }, FIG = { x: -1.5, d: 3.6 }, SNAKE = { x: 1.62, d: 4.55 }, BENCH = { x0: -1.94, x1: -1.5, d0: 1.15, d1: 2.45 };
const LAMPS: [number, number][] = [[-0.95, 1.1], [0.95, 1.1], [-0.95, 2.6], [0.95, 2.6], [-0.95, 4.1], [0.95, 4.1]];   // the ceiling's downlights (x, d)
const PENDANTS: [number, number, number][] = [[0.62, 2.8, 0.62], [1.05, 2.8, 0.46], [1.48, 2.8, 0.72]];                 // the globes over the desk (x, d, drop)
const FLOOR_W = 1024, FLOOR_H = 1280;
/** THE FLOOR (canvas top = the back wall, bottom = the glass; left = the left wall): polished stone squares, a dark
 *  border, the mat inside the door, the lamps' shine, the lift doors' pale reflection, the things' shadows */
const floorTex = () => paint(FLOOR_W, FLOOR_H, (g, W, H) => {
  const m = W / 4.0, xOf = (x: number) => (x + 2) * m, yOf = (d: number) => H - d * m, r = rng(853);
  g.fillStyle = PAL.floor; g.fillRect(0, 0, W, H);
  const t = 0.8 * m;
  for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) {
    const x = i * t, y = H - (j + 1) * t, k = r();
    g.fillStyle = k < 0.5 ? css("#fff0d4", 0.1 + 0.14 * r()) : css("#a8804c", 0.05 + 0.08 * r()); g.fillRect(x, y, t, t);
  }
  g.strokeStyle = css("#a98a60", 0.75); g.lineWidth = 2;
  for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(i * t, 0); g.lineTo(i * t, H); g.stroke(); }
  for (let j = 1; j < 7; j++) { g.beginPath(); g.moveTo(0, H - j * t); g.lineTo(W, H - j * t); g.stroke(); }
  // the dark border along the three walls
  const bw = 0.14 * m; g.fillStyle = "#9a7a54"; g.fillRect(0, 0, bw, H); g.fillRect(W - bw, 0, bw, H); g.fillRect(0, 0, W, bw);
  g.fillStyle = css(PAL.brass, 0.7); g.fillRect(bw, bw, 2.5, H - bw); g.fillRect(W - bw - 2.5, bw, 2.5, H - bw); g.fillRect(bw, bw, W - 2 * bw, 2.5);
  // the lamps' shine on the polish, the lift doors' pale reflection
  for (const [x, d] of LAMPS) glow(g, xOf(x), yOf(d), 0.5 * m, 0.34 * m, "#fff6dc", 0.4);
  for (const x of [-0.7, 0.7]) { const gr = g.createLinearGradient(0, bw, 0, bw + 0.9 * m); gr.addColorStop(0, "rgba(236,232,224,0.34)"); gr.addColorStop(1, "rgba(236,232,224,0)"); g.fillStyle = gr; g.fillRect(xOf(x) - 0.4 * m, bw, 0.8 * m, 0.9 * m); }
  // the mat inside the door: ribbed, a lighter edge
  { const a = xOf(-1.0), b = xOf(1.0), y0 = yOf(1.12), y1 = yOf(0.14); shadow(g, a, y0, b - a, y1 - y0, 10, 0.3); g.fillStyle = PAL.mat; rr(g, a, y0, b - a, y1 - y0, 6); g.fill(); g.fillStyle = css("#6a5c50", 0.9); for (let y = y0 + 8; y < y1 - 6; y += 7) g.fillRect(a + 10, y, b - a - 20, 2.5); g.strokeStyle = css("#7a6a5c", 0.9); g.lineWidth = 3; rr(g, a + 5, y0 + 5, b - a - 10, y1 - y0 - 10, 4); g.stroke(); }
  // the things' shadows: the desk, the bench, the two pots
  shadow(g, xOf(DESK.x0) - 4, yOf(DESK.d1) - 6, (DESK.x1 - DESK.x0) * m + 8, (DESK.d1 - DESK.d0) * m + 0.12 * m, 0.1 * m, 0.5);
  shadow(g, xOf(BENCH.x0), yOf(BENCH.d1) - 4, (BENCH.x1 - BENCH.x0) * m + 0.06 * m, (BENCH.d1 - BENCH.d0) * m + 0.06 * m, 0.08 * m, 0.45);
  for (const [x, d, rad] of [[FIG.x, FIG.d, 0.3], [SNAKE.x, SNAKE.d, 0.22]] as const) glow(g, xOf(x) + 0.03 * m, yOf(d) + 0.04 * m, rad * m, rad * m * 0.9, "#3a2412", 0.5);
});
/** THE CEILING (same lie as the floor): a sunk tray with a glowing rim, six downlights */
const ceilTex = () => paint(512, 640, (g, W, H) => {
  const m = W / 4.0, xOf = (x: number) => (x + 2) * m, yOf = (d: number) => H - d * m;
  g.fillStyle = "#ecd9b6"; g.fillRect(0, 0, W, H);
  const a = 0.42 * m; g.fillStyle = "#fff4da"; rr(g, a, a, W - 2 * a, H - 2 * a, 10); g.fill();
  g.strokeStyle = css("#fffbe8", 0.95); g.lineWidth = 7; rr(g, a, a, W - 2 * a, H - 2 * a, 10); g.stroke();
  g.strokeStyle = css("#c8aa7c", 0.8); g.lineWidth = 2; rr(g, a - 5, a - 5, W - 2 * a + 10, H - 2 * a + 10, 12); g.stroke();
  for (const [x, d] of LAMPS) { glow(g, xOf(x), yOf(d), 0.34 * m, 0.34 * m, "#ffffff", 0.9); g.fillStyle = "#fffdf0"; g.beginPath(); g.arc(xOf(x), yOf(d), 0.07 * m, 0, 7); g.fill(); g.strokeStyle = css("#c0a070", 0.9); g.lineWidth = 2; g.beginPath(); g.arc(xOf(x), yOf(d), 0.085 * m, 0, 7); g.stroke(); }
});
/** the desk's sides: fluted walnut (ten flutes to the half metre), the brass kick at the foot, the lit strip under the top */
const flutedTex = () => paint(256, 512, (g, W, H) => {
  g.fillStyle = PAL.walnut; g.fillRect(0, 0, W, H);
  const p = W / 10;
  for (let i = 0; i < 10; i++) { const sg = g.createLinearGradient(i * p, 0, (i + 1) * p, 0); sg.addColorStop(0, "#74482b"); sg.addColorStop(0.3, "#ae7a4e"); sg.addColorStop(0.75, PAL.walnut); sg.addColorStop(1, "#5e3a22"); g.fillStyle = sg; g.fillRect(i * p, 0, p, H); }
  const top = g.createLinearGradient(0, 0, 0, H * 0.2); top.addColorStop(0, "rgba(255,226,170,0.95)"); top.addColorStop(0.18, "rgba(255,214,150,0.5)"); top.addColorStop(1, "rgba(255,214,150,0)"); g.fillStyle = top; g.fillRect(0, 0, W, H * 0.2);
  const kg = g.createLinearGradient(0, H * 0.92, 0, H); kg.addColorStop(0, PAL.brassHi); kg.addColorStop(1, PAL.brassLo); g.fillStyle = kg; g.fillRect(0, H * 0.92, W, H * 0.08);
  g.fillStyle = css("#3a2414", 0.5); g.fillRect(0, H * 0.915, W, 3);
}, true);
/** the round brass plate with the tower's mark on the desk's front */
const markTex = () => paint(256, 256, (g, W) => {
  g.clearRect(0, 0, W, W); const c = W / 2;
  g.fillStyle = "#35241a"; g.beginPath(); g.arc(c, c, c - 4, 0, 7); g.fill();
  g.strokeStyle = PAL.brass; g.lineWidth = 9; g.beginPath(); g.arc(c, c, c - 10, 0, 7); g.stroke();
  cloudMark(g, c, c, W * 0.58, PAL.brassHi);
});
/** the small standing sign on the desk */
const signTex = () => paint(256, 160, (g, W, H) => {
  g.fillStyle = "#2f3a48"; g.fillRect(0, 0, W, H); g.strokeStyle = PAL.brass; g.lineWidth = 6; g.strokeRect(7, 7, W - 14, H - 14);
  g.fillStyle = "#f4efe2"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `700 56px ${FONT}`; g.fillText("访客登记", W / 2, H * 0.46);
  g.fillStyle = css(PAL.brassHi, 0.9); g.font = `700 20px ${FONT}`; g.fillText("RECEPTION", W / 2, H * 0.8);
});

// ---------------------------------------------------------------------------------------------------- the things
/** the ceiling's light on a face: mostly from above, a little from the door's side */
const LIGHT = V(0.22, 0.78, 0.58).normalize(), TONES = [1.0, 0.88, 0.76, 0.64];
const toneOf = (n: THREE.Vector3) => { const l = n.dot(LIGHT); return l > 0.55 ? 0 : l > 0.12 ? 1 : l > -0.3 ? 2 : 3; };
/** a geometry's triangles sorted into the four tones by the way each faces (non-indexed; position, normal, uv kept) */
const byTone = (geo: THREE.BufferGeometry, flip = false): THREE.BufferGeometry[] => {
  const q = geo.index ? geo.toNonIndexed() : geo, P = q.attributes.position, U = q.attributes.uv, out: { p: number[]; n: number[]; u: number[] }[] = TONES.map(() => ({ p: [], n: [], u: [] }));
  const a = V(), b = V(), c = V(), n = V();
  for (let i = 0; i < P.count; i += 3) {
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, i + 1); c.fromBufferAttribute(P, i + 2);
    n.copy(b).sub(a).cross(c.clone().sub(a)).normalize(); if (flip && n.dot(LIGHT) < 0) n.negate();
    const o = out[toneOf(n)];
    for (let k = 0; k < 3; k++) { o.p.push(P.getX(i + k), P.getY(i + k), P.getZ(i + k)); o.n.push(n.x, n.y, n.z); if (U) o.u.push(U.getX(i + k), U.getY(i + k)); else o.u.push(0, 0); }
  }
  return out.map((o) => { const h = new THREE.BufferGeometry(); h.setAttribute("position", new THREE.Float32BufferAttribute(o.p, 3)); h.setAttribute("normal", new THREE.Float32BufferAttribute(o.n, 3)); h.setAttribute("uv", new THREE.Float32BufferAttribute(o.u, 2)); return h; });
};
/** a leaf: its length along +z from its stalk, its width along x, folded up along its midrib and drooping at its tip.
 *  A CLOSED thin solid (an upper and an under skin that meet at the rim, `thick` apart at the midrib): a flat sheet has
 *  no outline of its own, and its hull lies over it from one side. */
const leafGeo = (len: number, wid: number, fold: number, droop: number, thick = 0.014): THREE.BufferGeometry => {
  const N = 7, pos: number[] = [], st: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, w = i === N ? 0 : Math.max(0.004, (wid / 2) * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.8)), z = len * t, y = -droop * len * t * t, th = thick * Math.sin(Math.PI * Math.min(1, t + 0.08));
    st.push([V(-w, y + fold * w, z), V(0, y + th * 0.5, z), V(w, y + fold * w, z), V(0, y - th * 0.5, z)]);
  }
  const tri = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3) => pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
  for (let i = 0; i < N; i++) {
    const [l0, m0, r0, u0] = st[i], [l1, m1, r1, u1] = st[i + 1];
    tri(l0, m1, m0); tri(l0, l1, m1); tri(m0, m1, r1); tri(m0, r1, r0);   // the upper skin (faces up)
    tri(l0, u0, u1); tri(l0, u1, l1); tri(u0, r1, u1); tri(u0, r0, r1);   // the under skin (faces down)
  }
  { const [l0, m0, r0, u0] = st[0]; tri(l0, m0, u0); tri(m0, r0, u0); }   // the stalk end
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  return g;
};
/** turns a thing made along +z (its width along x) so that +z points along `dir`, its width lying level, at `at` */
const aim = (at: THREE.Vector3, dir: THREE.Vector3, roll = 0): THREE.Matrix4 => {
  const z = dir.clone().normalize(), x = new THREE.Vector3().crossVectors(V(0, 1, 0), z); if (x.lengthSq() < 1e-6) x.set(1, 0, 0); x.normalize();
  const y = new THREE.Vector3().crossVectors(z, x);
  return new THREE.Matrix4().makeBasis(x, y, z).multiply(new THREE.Matrix4().makeRotationZ(roll)).setPosition(at);
};
const lathe = (pts: [number, number][], seg = 28) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

export const buildLobby = (K: Kit, group: THREE.Group, A: LobbyAt): Lobby => {
  const { X } = A, mats: [THREE.MeshBasicMaterial, THREE.Color][] = [], Zd = (d: number) => A.front - d, Y = (y: number) => A.floor + y, Hh = A.ceil - A.floor;
  const reg = <T extends THREE.MeshBasicMaterial>(m: T) => { mats.push([m, m.color.clone()]); return m; };
  const basic = (c: string, map: THREE.Texture | null = null, o: Partial<THREE.MeshBasicMaterialParameters> = {}) => reg(new THREE.MeshBasicMaterial({ color: c, map, fog: false, ...o }));
  const flat = (name: string, geo: THREE.BufferGeometry, m: THREE.Material) => { const x = new THREE.Mesh(geo, m); x.name = name; x.castShadow = x.receiveShadow = false; x.layers.set(NOINK); group.add(x); return x; };
  // ---- the room: five paintings
  const cx = (A.x0 + A.x1) / 2, wd = A.x1 - A.x0, dp = A.front - A.back;
  flat("street.lobby.floor", levelQuad(X(A.x0), X(A.x1), A.back, A.front, A.floor, (x, z) => [(x - X(A.x0)) / wd, (A.front - z) / dp]), basic("#ffffff", floorTex()));
  flat("street.lobby.ceil", ceilQuad(X(A.x0), X(A.x1), A.back, A.front, A.ceil, (x, z) => [(x - X(A.x0)) / wd, (A.front - z) / dp]), basic("#ffffff", ceilTex()));
  flat("street.lobby.back", new THREE.PlaneGeometry(wd, Hh).translate(X(cx), (A.ceil + A.floor) / 2, A.back), basic("#ffffff", backTex()));
  flat("street.lobby.side", new THREE.PlaneGeometry(dp, Hh).rotateY(Math.PI / 2).translate(X(A.x0), (A.ceil + A.floor) / 2, (A.back + A.front) / 2), basic("#ffffff", leftTex()));
  flat("street.lobby.side", new THREE.PlaneGeometry(dp, Hh).rotateY(-Math.PI / 2).translate(X(A.x1), (A.ceil + A.floor) / 2, (A.back + A.front) / 2), basic("#ffffff", rightTex()));

  // ---- the things: every one a closed shell in four tones with its own outline
  const P = new Part(K), toneMats = new Map<string, THREE.MeshBasicMaterial[]>();
  const tones = (col: string, map: THREE.Texture | null = null, side: THREE.Side = THREE.FrontSide) => {
    const key = `${col}|${map ? map.uuid : ""}|${side}`; let l = toneMats.get(key);
    if (!l) { l = TONES.map((k) => basic("#" + new THREE.Color(col).multiplyScalar(k).getHexString(), map, { side })); toneMats.set(key, l); }
    return l;
  };
  /** adds a solid in one colour (or one painting): its faces take their tones, ONE outline round all of it */
  const solid = (geo: THREE.BufferGeometry, col: string, ink = 0.009, o: { map?: THREE.Texture; side?: THREE.Side; m?: THREE.Matrix4; flip?: boolean } = {}) => {
    const g0 = o.m ? geo.clone().applyMatrix4(o.m) : geo, parts = byTone(g0, o.flip), ms = tones(col, o.map ?? null, o.side);
    const pieces = parts.map((g, i) => [ms[i], g] as [THREE.Material, THREE.BufferGeometry]).filter(([, g]) => g.attributes.position.count > 0);
    if (ink > 0) P.shell(pieces, ink); else for (const [m, g] of pieces) P.add(m, g, 0);
  };
  /** a wall of a box as one quad with its own uv run (u along its width in metres / perU, v up its height 0..1) */
  const face = (a: THREE.Vector3, b: THREE.Vector3, h: number, perU: number) => {
    const g = new THREE.BufferGeometry(), w = a.distanceTo(b);
    g.setAttribute("position", new THREE.Float32BufferAttribute([a.x, a.y, a.z, b.x, b.y, b.z, b.x, b.y + h, b.z, a.x, a.y + h, a.z], 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute([0, 0, w / perU, 0, w / perU, 1, 0, 1], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals();
    return g.toNonIndexed();
  };
  // THE RECEPTION DESK: a fluted walnut body, a stone top that oversails it, the mark on its front, a screen, a sign
  {
    const D = DESK, x0 = X(D.x0), x1 = X(D.x1), zf = Zd(D.d0), zb = Zd(D.d1), y0 = Y(0), fl = flutedTex();
    const walls: THREE.BufferGeometry[] = [face(V(x0, y0, zf), V(x1, y0, zf), D.h, 0.5), face(V(x1, y0, zf), V(x1, y0, zb), D.h, 0.5), face(V(x1, y0, zb), V(x0, y0, zb), D.h, 0.5), face(V(x0, y0, zb), V(x0, y0, zf), D.h, 0.5)];
    const ms = tones("#ffffff", fl), pieces: [THREE.Material, THREE.BufferGeometry][] = [];
    for (const w of walls) byTone(w).forEach((g, i) => { if (g.attributes.position.count) pieces.push([ms[i], g]); });
    P.shell(pieces, 0.009);
    solid(boxG(x0 - 0.06, x1 + 0.06, Y(D.h), Y(D.h + 0.07), zb - 0.06, zf + 0.07), "#efe4cf", 0.008);
    // the mark, a flat round on the front (paint on the body: no outline of its own)
    const mk = new THREE.Mesh(new THREE.CircleGeometry(0.2, 32).translate((x0 + x1) / 2, Y(0.52), zf + 0.004), basic("#ffffff", markTex(), { transparent: true, alphaTest: 0.5 }));
    mk.name = "street.lobby.desk.mark"; mk.layers.set(NOINK); mk.castShadow = mk.receiveShadow = false; group.add(mk);
    // the screen (its back to the door) on a short neck, the standing sign, the guard's chair behind
    solid(boxG(X(1.16), X(1.24), Y(D.h + 0.07), Y(D.h + 0.2), zb + 0.2, zb + 0.26), PAL.charcoal, 0.006);
    solid(new THREE.BoxGeometry(0.56, 0.34, 0.035), PAL.charcoal, 0.008, { m: new THREE.Matrix4().makeRotationX(0.1).setPosition(X(1.2), Y(D.h + 0.36), zb + 0.24) });
    const sm = new THREE.Matrix4().makeRotationX(-0.22).setPosition(X(0.66), Y(D.h + 0.155), zf - 0.12);
    solid(new THREE.BoxGeometry(0.26, 0.16, 0.03), "#2f3a48", 0.006, { m: sm });
    const sf = new THREE.Mesh(new THREE.PlaneGeometry(0.25, 0.15).translate(0, 0, 0.0165).applyMatrix4(sm), basic("#ffffff", signTex()));
    sf.name = "street.lobby.desk.sign"; sf.layers.set(NOINK); sf.castShadow = sf.receiveShadow = false; group.add(sf);
    // (the chair's back: a rounded slab, leaning a little)
    const back = new THREE.Shape(); { const w = 0.23, h = 0.33, r = 0.1; back.moveTo(-w + r, -h); back.lineTo(w - r, -h); back.quadraticCurveTo(w, -h, w, -h + r); back.lineTo(w, h - r); back.quadraticCurveTo(w, h, w - r, h); back.lineTo(-w + r, h); back.quadraticCurveTo(-w, h, -w, h - r); back.lineTo(-w, -h + r); back.quadraticCurveTo(-w, -h, -w + r, -h); }
    solid(new THREE.ExtrudeGeometry(back, { depth: 0.09, bevelEnabled: false, curveSegments: 6 }).translate(0, 0, -0.045), "#46505c", 0.009, { m: new THREE.Matrix4().makeRotationX(-0.1).setPosition(X(0.98), Y(0.99), zb - 0.34) });
  }
  // THE BENCH under the picture: a caramel leather seat on a dark plinth
  {
    const B = BENCH;
    solid(boxG(X(B.x0 + 0.04), X(B.x1 - 0.04), Y(0), Y(0.36), Zd(B.d1) + 0.05, Zd(B.d0) - 0.05), "#4a3426", 0.008);
    solid(boxG(X(B.x0), X(B.x1), Y(0.34), Y(0.48), Zd(B.d1), Zd(B.d0)), PAL.leather, 0.009);
  }
  // THE FIDDLE-LEAF FIG: a white pot, a slim trunk, eleven broad leaves wound up it
  {
    const at = V(X(FIG.x), Y(0), Zd(FIG.d));
    const pot = lathe([[0.001, 0], [0.17, 0], [0.19, 0.04], [0.235, 0.44], [0.25, 0.47], [0.25, 0.52], [0.21, 0.52], [0.2, 0.49], [0.001, 0.49]]);
    solid(pot, PAL.pot, 0.009, { m: new THREE.Matrix4().setPosition(at) });
    solid(new THREE.CylinderGeometry(0.2, 0.2, 0.012, 20), PAL.soil, 0, { m: new THREE.Matrix4().setPosition(at.x, at.y + 0.5, at.z) });
    solid(new THREE.CylinderGeometry(0.02, 0.03, 1.2, 8), "#6b4a34", 0.006, { m: new THREE.Matrix4().setPosition(at.x, at.y + 1.08, at.z) });
    const n = 11;
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), az = i * 2.39996 + 0.6, el = 0.32 + 0.75 * t, hgt = 0.74 + 0.98 * t, s = 0.86 + 0.34 * Math.sin(Math.PI * (0.15 + 0.8 * t));
      const dir = V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az)), base = at.clone().add(V(0.02 * Math.sin(az), hgt, 0.02 * Math.cos(az)));
      solid(leafGeo(0.44 * s, 0.27 * s, 0.34, 0.3), i % 3 === 1 ? PAL.leafHi : i % 3 === 2 ? PAL.leafLo : PAL.leaf, 0.007, { m: aim(base, dir, 0.25 * Math.sin(i * 1.7)) });
    }
  }
  // THE SNAKE PLANT by the lifts: a tall charcoal pot, nine upright blades
  {
    const at = V(X(SNAKE.x), Y(0), Zd(SNAKE.d));
    solid(lathe([[0.001, 0], [0.13, 0], [0.15, 0.03], [0.165, 0.6], [0.165, 0.64], [0.14, 0.64], [0.13, 0.62], [0.001, 0.62]], 22), "#4a4d56", 0.009, { m: new THREE.Matrix4().setPosition(at) });
    for (let i = 0; i < 9; i++) {
      const az = i * 2.39996, out = 0.03 + 0.07 * ((i * 37) % 10) / 10, len = 0.55 + 0.4 * (((i * 53) % 10) / 10), lean = 0.08 + 0.16 * (((i * 29) % 10) / 10);
      const dir = V(Math.sin(lean) * Math.sin(az), Math.cos(lean), Math.sin(lean) * Math.cos(az)), base = at.clone().add(V(out * Math.sin(az), 0.62, out * Math.cos(az)));
      solid(leafGeo(len, 0.1, 0.25, 0, 0.02), i % 2 ? "#479c50" : "#318444", 0.006, { m: aim(base, dir, az) });
    }
  }
  // THE THREE GLOBE LAMPS over the desk: a cord, a brass cap, a lit globe
  const glows: THREE.Mesh[] = [];
  for (const [x, d, drop] of PENDANTS) {
    const c = V(X(x), A.ceil - drop, Zd(d));
    solid(boxG(c.x - 0.006, c.x + 0.006, c.y + 0.1, A.ceil, c.z - 0.006, c.z + 0.006), "#4a3a2c", 0);
    solid(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 12), PAL.brass, 0.005, { m: new THREE.Matrix4().setPosition(c.x, c.y + 0.115, c.z) });
    P.add(basic("#fff4d6"), new THREE.SphereGeometry(0.105, 20, 14).translate(c.x, c.y, c.z), 0.006);
    const gl = glowCard(0.62, "#ffd9a0", 0.34); gl.position.copy(c); group.add(gl); glows.push(gl);
  }
  P.into(group, "street.lobby.things", { cast: false, receive: false });
  return { mats, view(c: THREE.Vector3) { for (const gl of glows) gl.lookAt(c); } };
};
