// THE DRESSING of the five places (the owner's round 1 notes on review cut v1, 6 Dec 2026: "the film needs more detailed
// background… make everything look coherent… nothing that will look like since people won't be paying attention here
// we will cut costs"). One hand for every surface and every small thing, so no part of a frame is poorer than the
// rest:
//   - big surfaces are PAINTED: flat tones in the house's palette, drawn with lines of the ink pass's own weight (about
//     a centimetre at the distances the lens works at), a few seeded marks of wear; never photographic noise;
//   - what stands out from a surface by a hand's width or more is BUILT (frames, sills, cornices, rails, pipes, signs),
//     so the ink pass outlines it like the figures;
//   - many small things of one paint are one mesh (Batch): the ink pass draws the world eight times a frame.
// Everything here is seeded and pure: the same build gives the same picture on every machine.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { child, paint, rgba, shade, mixc, rng, FONT, type G2, type K, type V3 } from "./kit";

export const INK = "#221c22";
const TAU = Math.PI * 2;
/** set the pen: an ink line `w` px wide */
const pen = (g: G2, w: number, a = 0.88, col = INK) => { g.strokeStyle = rgba(col, a); g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
const line = (g: G2, pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const rr = (g: G2, x: number, y: number, w: number, h: number, r: number, fill?: string, stroke = true) => { g.beginPath(); g.roundRect(x, y, w, h, Math.max(0, Math.min(r, w / 2, h / 2))); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) g.stroke(); };
/** text that fits a width (shrinks to fit) */
export const fitText = (g: G2, s: string, x: number, y: number, maxW: number, size: number, o: { weight?: string; align?: CanvasTextAlign; col?: string; italic?: boolean; base?: CanvasTextBaseline } = {}) => {
  let fs = size; const font = () => `${o.italic ? "italic " : ""}${o.weight ?? "900"} ${fs}px ${FONT}`;
  g.font = font(); while (g.measureText(s).width > maxW && fs > 3) { fs *= 0.94; g.font = font(); }
  g.textAlign = o.align ?? "center"; g.textBaseline = o.base ?? "middle"; if (o.col) g.fillStyle = o.col; g.fillText(s, x, y);
  return fs;
};

// ===================================================================================================== many as one
/** many small shapes of one paint as ONE mesh */
export class Batch {
  gs: THREE.BufferGeometry[] = [];
  private push(g: THREE.BufferGeometry, at: V3, rot?: V3) {
    if (rot) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rot[0], rot[1], rot[2])));
    g.translate(at[0], at[1], at[2]); this.gs.push(g); return this;
  }
  box(w: number, h: number, d: number, at: V3, rot?: V3) { return this.push(new THREE.BoxGeometry(w, h, d), at, rot); }
  cyl(r0: number, r1: number, h: number, at: V3, rot?: V3, seg = 10) { return this.push(new THREE.CylinderGeometry(r1, r0, h, seg), at, rot); }
  ball(r: number, at: V3, sc?: V3) { const g = new THREE.SphereGeometry(r, 12, 8); if (sc) g.scale(sc[0], sc[1], sc[2]); return this.push(g, at); }
  bar(a: V3, b: V3, r: number, seg = 8) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), len = d.length();
    const g = new THREE.CylinderGeometry(r, r, len, seg); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); this.gs.push(g); return this;
  }
  into(k: K, m: THREE.Material | string, o: { cast?: boolean; noink?: boolean } = {}) {
    if (!this.gs.length) return null;
    const g = mergeGeometries(this.gs, false)!; this.gs = [];
    return k.add(g, typeof m === "string" ? k.flat(m) : m, [0, 0, 0], [0, 0, 0], o);
  }
}
/** a box whose texture runs in METRES on every face (a repeating texture lies right on walls, kerbs, steps) */
export const mBox = (k: K, w: number, h: number, d: number, m: THREE.Material, at: V3, rot?: V3, o: { cast?: boolean; noink?: boolean } = {}) => {
  const g = new THREE.BoxGeometry(w, h, d), uv = g.attributes.uv as THREE.BufferAttribute;
  const dims: [number, number][] = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) { const j = f * 4 + i; uv.setXY(j, uv.getX(j) * dims[f][0], uv.getY(j) * dims[f][1]); }
  return k.add(g, m, at, rot, o);
};
/** a repeating painted texture `m` metres square as a material */
const texM = (k: K, t: THREE.Texture, m: number, rough = 0.9) => k.tex(t, rough, [1 / m, 1 / m]);
/** a painted mark lying on the ground (a manhole, a grate, a stain, a puddle): w along x, d along z, turned ry */
export const decal = (k: K, w: number, d: number, at: V3, fn: (g: G2, W: number, H: number) => void, o: { ry?: number; px?: number; lit?: boolean } = {}) => {
  const c = k.card(w, d, fn, at, { lit: o.lit ?? true, alpha: true, px: o.px ?? 220 });
  c.rotation.set(-Math.PI / 2, 0, o.ry ?? 0); c.castShadow = false; c.renderOrder = 1;
  return c;
};

// ===================================================================================================== wear
const blotch = (g: G2, r: () => number, W: number, H: number, n: number, col: string, a: number, s0 = 0.05, s1 = 0.16, wrap = true) => {
  for (let i = 0; i < n; i++) {
    const x = W * r(), y = H * r(), rad = W * (s0 + (s1 - s0) * r()), sy = 0.5 + 0.5 * r();
    for (const [dx, dy] of wrap ? [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]] : [[0, 0]]) {
      g.save(); g.translate(x + dx, y + dy); g.scale(1, sy);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
      g.fillStyle = gr; g.fillRect(-rad, -rad, rad * 2, rad * 2); g.restore();
    }
  }
};
const speck = (g: G2, r: () => number, W: number, H: number, n: number, col: string, a: number, s0: number, s1: number) => {
  g.fillStyle = rgba(col, a);
  for (let i = 0; i < n; i++) { g.beginPath(); g.ellipse(W * r(), H * r(), s0 + (s1 - s0) * r(), (s0 + (s1 - s0) * r()) * 0.7, r() * 3, 0, TAU); g.fill(); }
};
/** a crack: a jagged line with a branch */
const crack = (g: G2, r: () => number, x: number, y: number, len: number, dir: number, w: number, a = 0.6) => {
  pen(g, w, a); const pts: [number, number][] = [[x, y]]; let cx = x, cy = y, d = dir;
  const n = 5 + Math.floor(4 * r());
  for (let i = 0; i < n; i++) { d += (r() - 0.5) * 0.9; cx += Math.cos(d) * len / n; cy += Math.sin(d) * len / n; pts.push([cx, cy]); if (i === 2) { pen(g, w * 0.7, a * 0.8); line(g, [[cx, cy], [cx + Math.cos(d + 1) * len * 0.18, cy + Math.sin(d + 1) * len * 0.18]]); pen(g, w, a); } }
  line(g, pts);
};

// ===================================================================================================== the ground
/** PAVEMENT: stone flags in courses, their joints in ink, cracked corners, old gum, a worn path. `m` metres square. */
export const pavingMat = (k: K, o: { base?: string; m?: number; seed?: number; rough?: number; course?: number } = {}) => {
  const m = o.m ?? 3.6, base = o.base ?? "#7b8087", S = 1024, px = S / m, course = o.course ?? 0.9;
  const t = paint(S, S, (g, W, H) => {
    const r = rng(o.seed ?? 5), rows = Math.round(m / course), rowH = H / rows;
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    const joints: [number, number, number, number][] = [];
    for (let row = 0; row < rows; row++) {
      const n = 3 + (row % 2), ws = Array.from({ length: n }, () => 0.7 + 0.6 * r()), sum = ws.reduce((a, b) => a + b, 0);
      let x = W * r();
      for (const w0 of ws) {
        const w = (w0 / sum) * W, tone = shade(base, 0.93 + 0.13 * r());
        for (const dx of [0, -W]) { g.fillStyle = tone; g.fillRect(x + dx, row * rowH, w, rowH); }
        joints.push([x % W, row * rowH, x % W, (row + 1) * rowH]);
        x = (x + w) % W;
      }
    }
    blotch(g, r, W, H, 10, shade(base, 0.8), 0.22); blotch(g, r, W, H, 8, shade(base, 1.18), 0.18);
    pen(g, 0.011 * px, 0.72);
    for (let row = 0; row <= rows; row++) line(g, [[0, row * rowH], [W, row * rowH]]);
    for (const [x0, y0, x1, y1] of joints) line(g, [[x0, y0], [x1, y1]]);
    for (let i = 0; i < 5; i++) crack(g, r, W * r(), H * r(), W * (0.06 + 0.07 * r()), r() * TAU, 0.006 * px, 0.55);
    speck(g, r, W, H, 26, shade(base, 0.55), 0.5, 0.008 * px, 0.02 * px);
    speck(g, r, W, H, 60, shade(base, 1.25), 0.35, 0.003 * px, 0.007 * px);
  }, true);
  return texM(k, t, m, o.rough ?? 0.55);
};
/** ASPHALT: patched, cracked, polished where the tyres run (the lanes run along the texture's v) */
export const asphaltMat = (k: K, o: { base?: string; m?: number; seed?: number; rough?: number } = {}) => {
  const m = o.m ?? 6, base = o.base ?? "#585d65", S = 1024, px = S / m;
  const t = paint(S, S, (g, W, H) => {
    const r = rng(o.seed ?? 9);
    g.fillStyle = base; g.fillRect(0, 0, W, H);
    blotch(g, r, W, H, 16, shade(base, 0.82), 0.3, 0.06, 0.2); blotch(g, r, W, H, 12, shade(base, 1.14), 0.22, 0.06, 0.18);
    // tyre tracks: two pale bands a lane
    for (const u of [0.2, 0.42, 0.7, 0.92]) { const gr = g.createLinearGradient(W * (u - 0.05), 0, W * (u + 0.05), 0); gr.addColorStop(0, rgba("#8a9099", 0)); gr.addColorStop(0.5, rgba("#8a9099", 0.16)); gr.addColorStop(1, rgba("#8a9099", 0)); g.fillStyle = gr; g.fillRect(W * (u - 0.05), 0, W * 0.1, H); }
    // patches: darker squares of new tar, an ink edge
    for (let i = 0; i < 3; i++) { const x = W * r(), y = H * r(), w = W * (0.1 + 0.12 * r()), h = H * (0.07 + 0.1 * r()); pen(g, 0.012 * px, 0.5); rr(g, x, y, w, h, 0.02 * px, rgba(shade(base, 0.74), 0.9)); }
    for (let i = 0; i < 7; i++) crack(g, r, W * r(), H * r(), W * (0.1 + 0.12 * r()), r() * TAU, 0.008 * px, 0.5);
    speck(g, r, W, H, 180, shade(base, 1.3), 0.3, 0.004 * px, 0.01 * px); speck(g, r, W, H, 90, shade(base, 0.6), 0.35, 0.004 * px, 0.012 * px);
  }, true);
  return texM(k, t, m, o.rough ?? 0.5);
};
/** a kerb of stone blocks (joints every 1.2 m), along z from z0 to z1 at x, or along x */
export const kerb = (k: K, a: V3, b: V3, o: { w?: number; h?: number; col?: string } = {}) => {
  const w = o.w ?? 0.25, h = o.h ?? 0.14, col = o.col ?? "#9da1a6", S = 512;
  const t = paint(S, 64, (g, W, H) => { const r = rng(21); g.fillStyle = col; g.fillRect(0, 0, W, H); for (let i = 0; i < 2; i++) { g.fillStyle = shade(col, 0.92 + 0.12 * r()); g.fillRect(i * W / 2, 0, W / 2, H); } blotch(g, r, W, H, 6, shade(col, 0.8), 0.25, 0.04, 0.1); pen(g, 4, 0.7); for (let i = 0; i <= 2; i++) line(g, [[i * W / 2, 0], [i * W / 2, H]]); }, true);
  const m = k.tex(t, 0.6, [1 / 2.4, 1]);
  const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz), g = new THREE.BoxGeometry(len, h, w), uv = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len);
  return k.add(g, m, [(a[0] + b[0]) / 2, a[1] + h / 2, (a[2] + b[2]) / 2], [0, -Math.atan2(dz, dx), 0]);
};
/** a cast-iron cover in the ground (a manhole, a coal hole) */
export const manhole = (k: K, at: V3, r = 0.36, seed = 1) => decal(k, 2 * r, 2 * r, [at[0], at[1] + 0.006, at[2]], (g, W, H) => {
  const c = W / 2, R = W / 2 - 3, rn = rng(seed);
  g.clearRect(0, 0, W, H); pen(g, W * 0.035, 0.9);
  g.beginPath(); g.arc(c, c, R, 0, TAU); g.fillStyle = "#4a4d52"; g.fill(); g.stroke();
  g.beginPath(); g.arc(c, c, R * 0.86, 0, TAU); g.fillStyle = "#5c6066"; g.fill(); pen(g, W * 0.02, 0.7); g.stroke();
  pen(g, W * 0.022, 0.6); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line(g, [[c + Math.cos(a) * R * 0.3, c + Math.sin(a) * R * 0.3], [c + Math.cos(a) * R * 0.8, c + Math.sin(a) * R * 0.8]]); }
  g.beginPath(); g.arc(c, c, R * 0.3, 0, TAU); g.fillStyle = "#53575d"; g.fill(); g.stroke(); g.beginPath(); g.arc(c, c, R * 0.56, 0, TAU); g.stroke();
  speck(g, rn, W, H, 6, "#8a8f96", 0.4, W * 0.01, W * 0.03);
}, { px: 260 });
/** a drain grate at the kerb */
export const grate = (k: K, at: V3, ry = 0) => decal(k, 0.7, 0.42, [at[0], at[1] + 0.006, at[2]], (g, W, H) => {
  g.clearRect(0, 0, W, H); pen(g, W * 0.03, 0.9); rr(g, 3, 3, W - 6, H - 6, W * 0.03, "#3a3c42");
  g.fillStyle = "#17161a"; for (let i = 0; i < 7; i++) g.fillRect(W * (0.09 + i * 0.122), H * 0.14, W * 0.07, H * 0.72);
}, { ry, px: 300 });
/** a painted road marking (a stop line, a crossing's bars) */
export const marking = (k: K, w: number, d: number, at: V3, ry = 0, col = "#d6d2bc") => decal(k, w, d, [at[0], at[1] + 0.004, at[2]], (g, W, H) => {
  const r = rng(Math.round(at[0] * 31 + at[2] * 17)); g.clearRect(0, 0, W, H); g.fillStyle = col; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = "destination-out"; speck(g, r, W, H, 14, "#000000", 0.75, W * 0.02, W * 0.07); g.globalCompositeOperation = "source-over";
}, { ry, px: 80 });
/** a wet patch that shows the sky (a puddle) */
export const puddle = (k: K, at: V3, w: number, d: number, col: string, seed = 3) => decal(k, w, d, [at[0], at[1] + 0.005, at[2]], (g, W, H) => {
  const r = rng(seed); g.clearRect(0, 0, W, H); g.beginPath();
  const n = 9; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, rad = 0.36 + 0.12 * r(), x = W / 2 + Math.cos(a) * W * rad, y = H / 2 + Math.sin(a) * H * rad; if (i) g.lineTo(x, y); else g.moveTo(x, y); }
  g.closePath(); g.fillStyle = rgba(col, 0.72); g.fill(); pen(g, W * 0.012, 0.35); g.stroke();
  g.fillStyle = rgba("#ffffff", 0.22); g.beginPath(); g.ellipse(W * 0.42, H * 0.42, W * 0.16, H * 0.05, -0.3, 0, TAU); g.fill();
}, { px: 160, lit: false });

// ===================================================================================================== walls
/** a wall's flat colour with brick the toon way: faint courses and a scatter of drawn bricks */
export const paintBrick = (g: G2, x: number, y: number, w: number, h: number, s: number, base: string, seed: number, o: { mortar?: string; dense?: number } = {}) => {
  const r = rng(seed), bh = 0.075 * s, bw = 0.22 * s, mortar = o.mortar ?? shade(base, 0.72);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = base; g.fillRect(x, y, w, h);
  blotch(g, r, w, h, 0, base, 0);
  for (let i = 0; i < Math.round((w * h) / (s * s) * 0.9) + 3; i++) { const bx = x + w * r(), by = y + h * r(), rad = s * (0.3 + 0.6 * r()); const gr = g.createRadialGradient(bx, by, 0, bx, by, rad); const c = r() < 0.5 ? shade(base, 1.12) : shade(base, 0.86); gr.addColorStop(0, rgba(c, 0.3)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(bx - rad, by - rad, rad * 2, rad * 2); }
  // faint courses
  g.strokeStyle = rgba(mortar, 0.28); g.lineWidth = Math.max(1, 0.006 * s);
  for (let yy = y + bh; yy < y + h; yy += bh) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke(); }
  // drawn bricks: little groups, their joints darker
  const groups = Math.round(((w * h) / (s * s)) * (o.dense ?? 1.1));
  for (let i = 0; i < groups; i++) {
    const row = Math.floor(((h / bh) - 2) * r()), bx0 = x + (w - 3 * bw) * r(), n = 1 + Math.floor(3 * r());
    for (let j = 0; j < n; j++) {
      const rw = row + (j % 2), off = (rw % 2) * bw / 2, bx = Math.floor((bx0 + j * bw * 0.5 - x - off) / bw) * bw + x + off, by = y + rw * bh;
      g.fillStyle = rgba(r() < 0.5 ? shade(base, 0.84) : shade(base, 1.1), 0.75); g.fillRect(bx, by, bw, bh);
      pen(g, Math.max(1, 0.008 * s), 0.5); g.strokeRect(bx, by, bw, bh);
    }
  }
  g.restore();
};
export type WinO = { lit?: boolean; night?: boolean; blind?: number; curtain?: string; arch?: boolean; bars?: number; glow?: boolean; shade?: string; frame?: string; stone?: string; sill?: boolean; flower?: boolean };
/** a window on a painted front: stone lintel and sill, the frame, the sash, glass with the sky or a lamp behind it.
 *  (x, y) = its top left, w x h px; s = px a metre. With o.glow only the lit glass is painted (the glow overlay). */
export const paintWindow = (g: G2, x: number, y: number, w: number, h: number, s: number, o: WinO = {}) => {
  const lw = Math.max(1.2, 0.012 * s), stone = o.stone ?? "#cfc6b4", frame = o.frame ?? "#3c3438";
  const glassDay = "#77879a", glassNight = "#1b1e28", lit = "#f4cf82";
  const pane = (px: number, py: number, pw: number, ph: number) => {
    if (o.glow) { if (o.lit) { g.fillStyle = lit; g.fillRect(px, py, pw, ph); } return; }
    g.fillStyle = o.lit ? lit : o.night ? glassNight : glassDay; g.fillRect(px, py, pw, ph);
    if (!o.lit) { g.fillStyle = rgba("#ffffff", o.night ? 0.06 : 0.2); g.beginPath(); g.moveTo(px + pw * 0.1, py + ph); g.lineTo(px + pw * 0.55, py); g.lineTo(px + pw * 0.8, py); g.lineTo(px + pw * 0.35, py + ph); g.closePath(); g.fill(); }
  };
  if (o.glow) { if (o.lit) { g.save(); if (o.arch) { g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.clip(); } pane(x, y, w, h); if (o.curtain) { g.fillStyle = rgba(o.curtain, 0.5); g.fillRect(x, y, w * 0.2, h); g.fillRect(x + w * 0.8, y, w * 0.2, h); } g.restore(); } return; }
  pen(g, lw);
  // the surround
  if (o.sill !== false) { g.fillStyle = stone; g.fillRect(x - 0.07 * s, y + h, w + 0.14 * s, 0.07 * s); g.strokeRect(x - 0.07 * s, y + h, w + 0.14 * s, 0.07 * s); g.fillStyle = rgba(INK, 0.22); g.fillRect(x - 0.05 * s, y + h + 0.07 * s, w + 0.1 * s, 0.035 * s); }
  if (o.arch) {
    g.save(); g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath();
    g.fillStyle = frame; g.fill(); g.clip(); pane(x, y, w, h); g.restore();
    g.beginPath(); g.moveTo(x, y + h); g.lineTo(x, y + w / 2); g.arc(x + w / 2, y + w / 2, w / 2, Math.PI, 0); g.lineTo(x + w, y + h); g.closePath(); g.stroke();
    pen(g, 0.045 * s, 1, stone); g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2 + 0.04 * s, Math.PI, 0); g.stroke(); pen(g, lw); g.beginPath(); g.arc(x + w / 2, y + w / 2, w / 2 + 0.065 * s, Math.PI, 0); g.stroke();
    line(g, [[x + w / 2, y], [x + w / 2, y + h]]); line(g, [[x, y + w / 2], [x + w, y + w / 2]]); for (let i = 1; i < (o.bars ?? 3); i++) line(g, [[x, y + w / 2 + (h - w / 2) * i / (o.bars ?? 3)], [x + w, y + w / 2 + (h - w / 2) * i / (o.bars ?? 3)]]);
    return;
  }
  g.fillStyle = stone; g.fillRect(x - 0.05 * s, y - 0.1 * s, w + 0.1 * s, 0.1 * s); g.strokeRect(x - 0.05 * s, y - 0.1 * s, w + 0.1 * s, 0.1 * s);
  g.fillStyle = frame; g.fillRect(x, y, w, h); pane(x + 0.03 * s, y + 0.03 * s, w - 0.06 * s, h - 0.06 * s);
  // a blind pulled part of the way, or curtains
  if (o.blind) { g.fillStyle = o.lit ? "#fbe9b8" : o.shade ?? "#d9d2be"; g.fillRect(x + 0.03 * s, y + 0.03 * s, w - 0.06 * s, (h - 0.06 * s) * o.blind); pen(g, lw * 0.7, 0.6); line(g, [[x + 0.03 * s, y + 0.03 * s + (h - 0.06 * s) * o.blind], [x + w - 0.03 * s, y + 0.03 * s + (h - 0.06 * s) * o.blind]]); pen(g, lw); }
  if (o.curtain) { g.fillStyle = rgba(o.curtain, o.lit ? 0.75 : 0.9); for (const sd of [0, 1]) { g.beginPath(); const cx = sd ? x + w - 0.03 * s : x + 0.03 * s, d = sd ? -1 : 1; g.moveTo(cx, y + 0.03 * s); g.lineTo(cx + d * w * 0.3, y + 0.03 * s); g.quadraticCurveTo(cx + d * w * 0.26, y + h * 0.5, cx + d * w * 0.1, y + h - 0.03 * s); g.lineTo(cx, y + h - 0.03 * s); g.closePath(); g.fill(); } }
  g.strokeRect(x, y, w, h); line(g, [[x, y + h * 0.5], [x + w, y + h * 0.5]]);
  if ((o.bars ?? 1) > 1) line(g, [[x + w / 2, y], [x + w / 2, y + h]]);
  if (o.flower) { g.fillStyle = "#6a4a36"; g.fillRect(x + w * 0.1, y + h - 0.02 * s, w * 0.8, 0.09 * s); g.strokeRect(x + w * 0.1, y + h - 0.02 * s, w * 0.8, 0.09 * s); g.fillStyle = "#5d7a4e"; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + w * (0.18 + i * 0.16), y + h - 0.04 * s, 0.05 * s, 0, TAU); g.fill(); } }
};
/** a row of windows on a front: n across between x0 and x1, each ww x wh, their tops at y; which = per-window options */
export const windowRow = (g: G2, s: number, x0: number, x1: number, y: number, n: number, ww: number, wh: number, which: (i: number) => WinO) => {
  for (let i = 0; i < n; i++) { const cx = x0 + ((i + 0.5) / n) * (x1 - x0); paintWindow(g, cx - (ww * s) / 2, y, ww * s, wh * s, s, which(i)); }
};
/** a cornice along the top of a painted front: a stone band with a shadow under it and a row of teeth */
export const paintCornice = (g: G2, x: number, y: number, w: number, h: number, s: number, col = "#cfc6b4") => {
  pen(g, Math.max(1.2, 0.012 * s)); g.fillStyle = col; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
  g.fillStyle = rgba(INK, 0.25); g.fillRect(x, y + h, w, h * 0.35);
  g.fillStyle = shade(col, 0.82); for (let xx = x + 0.06 * s; xx < x + w - 0.1 * s; xx += 0.2 * s) g.fillRect(xx, y + h * 0.55, 0.1 * s, h * 0.4);
  line(g, [[x, y + h * 0.5], [x + w, y + h * 0.5]]);
};
/** a shop sign board: a coloured band with fat letters and a thin frame */
export const paintSign = (g: G2, x: number, y: number, w: number, h: number, s: number, text: string, bg: string, fg: string, o: { sub?: string; italic?: boolean } = {}) => {
  pen(g, Math.max(1.2, 0.012 * s)); g.fillStyle = bg; g.fillRect(x, y, w, h); g.strokeRect(x, y, w, h);
  g.strokeStyle = rgba(fg, 0.8); g.lineWidth = Math.max(1, 0.008 * s); g.strokeRect(x + 0.04 * s, y + 0.04 * s, w - 0.08 * s, h - 0.08 * s);
  fitText(g, text, x + w / 2, y + h * (o.sub ? 0.42 : 0.54), w * 0.86, h * (o.sub ? 0.5 : 0.62), { col: fg, italic: o.italic });
  if (o.sub) fitText(g, o.sub, x + w / 2, y + h * 0.8, w * 0.8, h * 0.2, { col: fg, weight: "bold" });
};
/** a glazed shop window with things in it (kind picks the goods) and a stall riser under it */
export const paintShopWindow = (g: G2, x: number, y: number, w: number, h: number, s: number, kind: number, o: { lit?: boolean; glow?: boolean; frame?: string } = {}) => {
  const lw = Math.max(1.2, 0.012 * s), frame = o.frame ?? "#3a3236";
  if (o.glow) { if (o.lit) { g.fillStyle = "#f6d590"; g.fillRect(x + 0.04 * s, y + 0.04 * s, w - 0.08 * s, h - 0.08 * s); } return; }
  pen(g, lw); g.fillStyle = frame; g.fillRect(x, y, w, h);
  const gx = x + 0.04 * s, gy = y + 0.04 * s, gw = w - 0.08 * s, gh = h - 0.08 * s;
  g.fillStyle = o.lit ? "#f6d590" : "#8494a6"; g.fillRect(gx, gy, gw, gh);
  g.save(); g.beginPath(); g.rect(gx, gy, gw, gh); g.clip();
  const r = rng(kind * 97 + 5), floor = gy + gh;
  g.fillStyle = rgba("#2a2430", o.lit ? 0.25 : 0.35); g.fillRect(gx, gy, gw, gh * 0.18);                    // the back of the window, in shade
  pen(g, lw * 0.8, 0.8);
  if (kind % 5 === 0) { // hats on stands
    for (let i = 0; i < 4; i++) { const cx = gx + gw * (0.14 + i * 0.24), top = floor - gh * (0.35 + 0.25 * (i % 2)); line(g, [[cx, floor], [cx, top]]); g.fillStyle = ["#7a2f3a", "#2f4a6a", "#c9a24e", "#3a3a40"][i]; g.beginPath(); g.ellipse(cx, top, 0.13 * s, 0.035 * s, 0, 0, TAU); g.fill(); g.stroke(); rr(g, cx - 0.07 * s, top - 0.1 * s, 0.14 * s, 0.1 * s, 0.03 * s, g.fillStyle as string); }
  } else if (kind % 5 === 1) { // a delicatessen: hanging sausages, jars, a cheese
    for (let i = 0; i < 6; i++) { const cx = gx + gw * (0.1 + i * 0.16); line(g, [[cx, gy], [cx, gy + gh * 0.22]]); rr(g, cx - 0.035 * s, gy + gh * 0.22, 0.07 * s, 0.26 * s, 0.035 * s, i % 2 ? "#8a3a2e" : "#a8523a"); }
    for (let i = 0; i < 5; i++) rr(g, gx + gw * (0.06 + i * 0.18), floor - 0.26 * s, 0.13 * s, 0.26 * s, 0.03 * s, ["#c9a24e", "#8a9a5a", "#b8643a", "#d9cfa8", "#7a8a9a"][i]);
  } else if (kind % 5 === 2) { // shoes on shelves
    for (let row = 0; row < 3; row++) { const sy = floor - gh * (0.12 + row * 0.27); line(g, [[gx, sy], [gx + gw, sy]]); for (let i = 0; i < 4; i++) { const cx = gx + gw * (0.08 + i * 0.24); g.fillStyle = ["#3a2a22", "#7a4a2a", "#2a2a30", "#8a2a2a"][(i + row) % 4]; g.beginPath(); g.moveTo(cx, sy); g.lineTo(cx, sy - 0.08 * s); g.quadraticCurveTo(cx + 0.06 * s, sy - 0.1 * s, cx + 0.09 * s, sy - 0.05 * s); g.quadraticCurveTo(cx + 0.17 * s, sy - 0.05 * s, cx + 0.18 * s, sy); g.closePath(); g.fill(); g.stroke(); } }
  } else if (kind % 5 === 3) { // a drugstore: bottles in rows, a mortar sign
    for (let row = 0; row < 2; row++) for (let i = 0; i < 8; i++) { const cx = gx + gw * (0.05 + i * 0.12), by = floor - gh * (0.02 + row * 0.36), bh = (0.16 + 0.1 * r()) * s; rr(g, cx, by - bh, 0.07 * s, bh, 0.02 * s, ["#4a7a8a", "#8a4e1e", "#5d7a4e", "#b8342e", "#d9cfa8"][Math.floor(r() * 5)]); }
  } else { // a barber: the pole, a chair's back
    rr(g, gx + gw * 0.12, floor - gh * 0.75, 0.12 * s, gh * 0.7, 0.05 * s, "#f2efe6"); g.save(); g.beginPath(); g.rect(gx + gw * 0.12, floor - gh * 0.75, 0.12 * s, gh * 0.7); g.clip(); for (let i = -2; i < 12; i++) { g.fillStyle = i % 2 ? "#c8152f" : "#2e5a9a"; g.beginPath(); const yy = floor - gh * 0.8 + i * 0.12 * s; g.moveTo(gx + gw * 0.12, yy); g.lineTo(gx + gw * 0.12 + 0.12 * s, yy + 0.1 * s); g.lineTo(gx + gw * 0.12 + 0.12 * s, yy + 0.15 * s); g.lineTo(gx + gw * 0.12, yy + 0.05 * s); g.closePath(); g.fill(); } g.restore();
    rr(g, gx + gw * 0.5, floor - gh * 0.55, gw * 0.3, gh * 0.4, 0.06 * s, "#7a2f3a"); rr(g, gx + gw * 0.47, floor - gh * 0.2, gw * 0.36, gh * 0.14, 0.03 * s, "#c9ccd2");
  }
  // the glass: a streak of sky
  if (!o.lit) { g.fillStyle = rgba("#ffffff", 0.18); g.beginPath(); g.moveTo(gx + gw * 0.05, floor); g.lineTo(gx + gw * 0.4, gy); g.lineTo(gx + gw * 0.58, gy); g.lineTo(gx + gw * 0.23, floor); g.closePath(); g.fill(); }
  g.restore(); pen(g, lw); g.strokeRect(x, y, w, h); g.strokeRect(gx, gy, gw, gh);
};
/** a door on a painted front: panelled wood or glazed, a transom over it, a step */
export const paintDoor = (g: G2, x: number, y: number, w: number, h: number, s: number, o: { col?: string; glazed?: boolean; lit?: boolean; glow?: boolean; transom?: number; night?: boolean; knobLeft?: boolean; num?: string } = {}) => {
  const lw = Math.max(1.2, 0.012 * s), col = o.col ?? "#5a3e2a", tr = (o.transom ?? 0) * s;
  if (o.glow) { if (o.lit && o.glazed) { g.fillStyle = "#f6d590"; g.fillRect(x + 0.08 * s, y + tr + 0.1 * s, w - 0.16 * s, h * 0.5); if (tr) g.fillRect(x + 0.04 * s, y + 0.03 * s, w - 0.08 * s, tr - 0.06 * s); } return; }
  pen(g, lw); g.fillStyle = shade(col, 0.8); g.fillRect(x - 0.06 * s, y - 0.06 * s, w + 0.12 * s, h + 0.06 * s); g.strokeRect(x - 0.06 * s, y - 0.06 * s, w + 0.12 * s, h + 0.06 * s);
  if (tr) { g.fillStyle = o.lit ? "#f6d590" : o.night ? "#1b1e28" : "#77879a"; g.fillRect(x, y, w, tr - 0.04 * s); g.strokeRect(x, y, w, tr - 0.04 * s); if (o.num) fitText(g, o.num, x + w / 2, y + tr * 0.45, w * 0.7, tr * 0.6, { col: o.lit ? "#5a3e2a" : "#e9e4d6", weight: "bold" }); }
  g.fillStyle = col; g.fillRect(x, y + tr, w, h - tr); pen(g, lw); g.strokeRect(x, y + tr, w, h - tr);
  if (o.glazed) { g.fillStyle = o.lit ? "#f6d590" : o.night ? "#1b1e28" : "#6f8094"; g.fillRect(x + 0.08 * s, y + tr + 0.1 * s, w - 0.16 * s, (h - tr) * 0.55); g.strokeRect(x + 0.08 * s, y + tr + 0.1 * s, w - 0.16 * s, (h - tr) * 0.55); if (!o.lit) { g.fillStyle = rgba("#ffffff", 0.16); g.fillRect(x + 0.12 * s, y + tr + 0.14 * s, 0.05 * s, (h - tr) * 0.45); } rr(g, x + 0.08 * s, y + tr + (h - tr) * 0.72, w - 0.16 * s, (h - tr) * 0.2, 0.01 * s, shade(col, 0.88)); }
  else { for (const [py, ph] of [[0.08, 0.36], [0.5, 0.42]]) rr(g, x + 0.09 * s, y + tr + (h - tr) * py, w - 0.18 * s, (h - tr) * ph, 0.01 * s, shade(col, 0.88)); }
  g.fillStyle = "#c9a24e"; g.beginPath(); g.arc(o.knobLeft ? x + 0.07 * s : x + w - 0.07 * s, y + tr + (h - tr) * 0.55, 0.028 * s, 0, TAU); g.fill(); g.stroke();
};
/** a poster in a frame (invented bills only): a ground, a fat title, lines of small print, a picture block */
export const paintPoster = (g: G2, x: number, y: number, w: number, h: number, i: number, o: { frame?: string; torn?: boolean } = {}) => {
  const BILLS: [string, string, string, string][] = [["TONIGHT", "8:30", "#e3b743", "#2a2430"], ["A NEW PLAY", "in three acts", "#c43a3a", "#fbf6ec"], ["DANCE", "every Saturday", "#2e5a9a", "#fbf6ec"], ["BOXING", "Friday night", "#f2e6c9", "#c8152f"], ["JAZZ", "all week", "#1f6b5a", "#f2e6c9"], ["REVUE", "40 girls 40", "#6a3a8a", "#f2e6c9"], ["CIRCUS", "coming soon", "#e07a2e", "#2a2430"]];
  const [a, b, bg, fg] = BILLS[i % BILLS.length], lw = Math.max(1.2, w * 0.02);
  pen(g, lw); g.fillStyle = bg; g.fillRect(x, y, w, h);
  fitText(g, a, x + w / 2, y + h * 0.17, w * 0.86, h * 0.2, { col: fg });
  g.fillStyle = rgba(fg, 0.85); g.beginPath(); g.ellipse(x + w / 2, y + h * 0.5, w * 0.3, h * 0.17, 0, 0, TAU); g.fill();
  g.fillStyle = bg; g.beginPath(); g.arc(x + w / 2, y + h * 0.46, w * 0.11, 0, TAU); g.fill(); g.fillRect(x + w * 0.36, y + h * 0.52, w * 0.28, h * 0.12);
  fitText(g, b, x + w / 2, y + h * 0.78, w * 0.8, h * 0.1, { col: fg, weight: "bold", italic: true });
  g.fillStyle = rgba(fg, 0.6); for (let l = 0; l < 2; l++) g.fillRect(x + w * 0.2, y + h * (0.87 + l * 0.045), w * 0.6, h * 0.014);
  if (o.torn) { g.fillStyle = "#8a8274"; g.beginPath(); g.moveTo(x + w, y); g.lineTo(x + w * 0.62, y); g.lineTo(x + w * 0.75, y + h * 0.12); g.lineTo(x + w * 0.9, y + h * 0.1); g.lineTo(x + w, y + h * 0.26); g.closePath(); g.fill(); }
  pen(g, lw); g.strokeRect(x, y, w, h);
  if (o.frame) { pen(g, lw * 2.2, 1, o.frame); g.strokeRect(x - lw, y - lw, w + 2 * lw, h + 2 * lw); pen(g, lw); g.strokeRect(x - lw * 2.2, y - lw * 2.2, w + lw * 4.4, h + lw * 4.4); }
};

/** A PAINTED FRONT as a card standing `off` in front of a wall: `fn` paints it (s px a metre, W x H px); with `glow`
 *  a second, unlit card of only the lit glass lies over it (the gold street, a night street). Returns the card. */
export const front = (k: K, w: number, h: number, at: V3, ry: number, fn: (g: G2, s: number, W: number, H: number, glow: boolean) => void, o: { px?: number; glow?: boolean; alpha?: boolean; ink?: boolean; off?: number; lit?: boolean } = {}) => {
  const px = o.px ?? 160, fwd: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const c = k.card(w, h, (g, W, H) => { if (o.alpha) g.clearRect(0, 0, W, H); fn(g, px, W, H, false); }, at, { ry, lit: o.lit ?? true, alpha: o.alpha, ink: o.ink ?? false, px });
  c.castShadow = false;
  if (o.glow) { const gc = k.card(w, h, (g, W, H) => { g.clearRect(0, 0, W, H); fn(g, px, W, H, true); }, [at[0] + fwd[0] * 0.012, at[1], at[2] + fwd[2] * 0.012], { ry, lit: false, alpha: true, px: Math.min(px, 120) }); (gc.material as THREE.Material).userData.glow = true; }   // (the night's tint leaves it alone: v8_places.ts nightPass)
  return c;
};

// ===================================================================================================== people, far off
/** a painted passer-by in the cast's own proportions (a round white head a third of the height, a small coat, thin
 *  dark legs, the ink outline), for the far pavement where a rig figure would be a dot */
export const paintToon = (g: G2, x: number, yFoot: number, h: number, o: { coat: string; hat?: string; hair?: string; back?: boolean; skirt?: boolean; walk?: number; face?: boolean; scarf?: string; cam?: boolean }) => {
  const R = h * 0.165, hy = yFoot - h + R, lw = Math.max(1.4, h * 0.022);
  pen(g, lw, 1);
  // legs: two thin dark sticks, a stride apart
  const st = (o.walk ?? 0.5) * R * 0.9;
  g.save(); pen(g, Math.max(2, h * 0.035), 1, "#26222a"); line(g, [[x - R * 0.28, yFoot - h * 0.34], [x - R * 0.28 - st, yFoot]]); line(g, [[x + R * 0.28, yFoot - h * 0.34], [x + R * 0.28 + st, yFoot]]); g.restore();
  // the coat: a soft bell from the neck
  const top = hy + R * 0.86, bot = yFoot - h * (o.skirt ? 0.24 : 0.3);
  g.fillStyle = o.coat; g.beginPath(); g.moveTo(x - R * 0.5, top); g.quadraticCurveTo(x - R * 0.95, (top + bot) / 2, x - R * (o.skirt ? 1.05 : 0.8), bot); g.lineTo(x + R * (o.skirt ? 1.05 : 0.8), bot); g.quadraticCurveTo(x + R * 0.95, (top + bot) / 2, x + R * 0.5, top); g.closePath(); g.fill(); pen(g, lw, 1); g.stroke();
  // arms: thin, with a round hand
  for (const sd of [-1, 1]) { pen(g, Math.max(1.6, h * 0.026), 1, shade(o.coat, 0.82)); const hx = x + sd * R * 1.0, hyy = (top + bot) / 2 + R * 0.5; line(g, [[x + sd * R * 0.6, top + R * 0.25], [hx, hyy]]); pen(g, lw * 0.8, 1); g.fillStyle = "#f6efe3"; g.beginPath(); g.arc(hx, hyy, R * 0.16, 0, TAU); g.fill(); g.stroke(); }
  if (o.cam) { pen(g, lw * 0.8, 1); rr(g, x - R * 0.55, top - R * 0.1, R * 1.1, R * 0.7, R * 0.1, "#26232a"); g.fillStyle = "#d9dde2"; g.beginPath(); g.arc(x + R * 0.75, top - R * 0.35, R * 0.38, 0, TAU); g.fill(); g.stroke(); }
  // the head
  pen(g, lw, 1); g.fillStyle = o.back && o.hair ? o.hair : "#f8f3ea"; g.beginPath(); g.arc(x, hy, R, 0, TAU); g.fill(); g.stroke();
  if (o.hair && !o.back) { g.fillStyle = o.hair; g.beginPath(); g.arc(x, hy, R, Math.PI * 1.02, Math.PI * 1.98); g.quadraticCurveTo(x, hy - R * 0.25, x - R * 0.99, hy - R * 0.06); g.closePath(); g.fill(); g.stroke(); }
  if (o.scarf) { g.fillStyle = o.scarf; g.beginPath(); g.arc(x, hy, R * 1.03, Math.PI * 0.9, Math.PI * 2.1); g.quadraticCurveTo(x, hy + R * 0.1, x - R * 0.98, hy + R * 0.3); g.closePath(); g.fill(); g.stroke(); }
  if (o.hat) { g.fillStyle = o.hat; g.beginPath(); g.ellipse(x, hy - R * 0.55, R * 1.3, R * 0.26, 0, 0, TAU); g.fill(); g.stroke(); rr(g, x - R * 0.72, hy - R * 1.32, R * 1.44, R * 0.8, R * 0.2, o.hat); }
  if (o.face && !o.back) { pen(g, lw * 0.9, 1); for (const sd of [-1, 1]) { line(g, [[x + sd * R * 0.36 - R * 0.14, hy + R * 0.05], [x + sd * R * 0.36 + R * 0.14, hy + R * 0.05]]); g.fillStyle = INK; g.beginPath(); g.arc(x + sd * R * 0.36, hy + R * 0.1, R * 0.07, 0, Math.PI); g.fill(); } line(g, [[x - R * 0.08, hy + R * 0.42], [x + R * 0.08, hy + R * 0.42]]); }
};
/** a row of far passers-by on one card (lit, cut out) */
export const folkRow = (k: K, w: number, h: number, at: V3, n: number, seed: number, o: { ry?: number; back?: number; cam?: number; coats?: string[]; px?: number } = {}) =>
  k.card(w, h, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const coats = o.coats ?? ["#5d5a58", "#4a5562", "#7a6a58", "#545e4e", "#3e3c46", "#8a6a5a", "#6a4a4a", "#2f4a5a"], hats = ["#3a3634", "#5a4a3a", "#2a2a32"], hairs = ["#2a2220", "#5a4030", "#8a6a44", "#c9a26a"], r = rng(seed);
    for (let i = 0; i < n; i++) {
      const hh = H * 0.94 * (0.84 + 0.16 * r()), woman = r() < 0.4, back = r() < (o.back ?? 0.5);
      paintToon(g, ((0.5 + i) / n) * W + (r() - 0.5) * (W / n) * 0.4, H * 0.985, hh, { coat: coats[Math.floor(r() * coats.length)], hat: !woman && r() < 0.75 ? hats[Math.floor(r() * hats.length)] : undefined, hair: hairs[Math.floor(r() * hairs.length)], back, skirt: woman, walk: 0.2 + 0.8 * r(), face: true, scarf: woman && r() < 0.4 ? ["#9a4a4a", "#4a6a8a", "#c9a24e"][Math.floor(r() * 3)] : undefined, cam: o.cam !== undefined && i % o.cam === 0 });
    }
  }, at, { px: o.px ?? 150, alpha: true, lit: true, ry: o.ry ?? 0 });

// ===================================================================================================== the sky line
/** a far skyline (a card): three layers of towers going paler with distance, set-backs, water tanks, lit windows at dusk */
export const paintSkyline = (g: G2, W: number, H: number, o: { sky: [string, string]; near: string; far: string; lit?: boolean; seed?: number; night?: boolean }) => {
  const r = rng(o.seed ?? 3), gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, o.sky[0]); gr.addColorStop(1, o.sky[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // soft cloud bands
  for (let i = 0; i < 5; i++) { g.fillStyle = rgba("#ffffff", o.night ? 0.03 : 0.12); g.beginPath(); g.ellipse(W * r(), H * (0.08 + 0.3 * r()), W * (0.12 + 0.15 * r()), H * 0.02, 0, 0, TAU); g.fill(); }
  for (let layer = 0; layer < 3; layer++) {
    const t = layer / 2, col = mixc(o.far, o.near, t), n = 9 + layer * 3, lw = 1 + layer * 0.8;
    let x = -W * 0.02;
    for (let i = 0; i < n + 2 && x < W; i++) {
      const w = W * (0.05 + 0.07 * r()) * (1 - 0.15 * t), h = H * ((0.72 - 0.26 * t) * (0.55 + 0.45 * r())), y = H - h, tone = shade(col, 0.94 + 0.12 * r());
      g.fillStyle = tone; pen(g, lw, 0.35 + 0.35 * t);
      // set-backs: the tower narrows twice toward its top
      g.beginPath(); g.moveTo(x, H); g.lineTo(x, y + h * 0.3); g.lineTo(x + w * 0.14, y + h * 0.3); g.lineTo(x + w * 0.14, y + h * 0.1); g.lineTo(x + w * 0.3, y + h * 0.1); g.lineTo(x + w * 0.3, y); g.lineTo(x + w * 0.7, y); g.lineTo(x + w * 0.7, y + h * 0.1); g.lineTo(x + w * 0.86, y + h * 0.1); g.lineTo(x + w * 0.86, y + h * 0.3); g.lineTo(x + w, y + h * 0.3); g.lineTo(x + w, H); g.closePath(); g.fill(); g.stroke();
      // a water tank or a mast on some roofs
      if (r() < 0.45) { const tx = x + w * (0.34 + 0.2 * r()), tw = w * 0.2, th = tw * 1.1; g.fillStyle = shade(tone, 0.8); g.fillRect(tx, y - th * 1.2, tw, th); g.strokeRect(tx, y - th * 1.2, tw, th); g.beginPath(); g.moveTo(tx - tw * 0.1, y - th * 1.2); g.lineTo(tx + tw / 2, y - th * 1.7); g.lineTo(tx + tw * 1.1, y - th * 1.2); g.closePath(); g.fill(); g.stroke(); line(g, [[tx + tw * 0.15, y - th * 0.2], [tx + tw * 0.15, y]]); line(g, [[tx + tw * 0.85, y - th * 0.2], [tx + tw * 0.85, y]]); }
      else if (r() < 0.3) line(g, [[x + w / 2, y], [x + w / 2, y - h * 0.12]]);
      // windows: a grid of small panes, some lit
      const cols = Math.max(2, Math.round(w / (W * 0.011))), rows = Math.round((h * 0.66) / (H * 0.022));
      for (let a = 0; a < cols; a++) for (let b = 0; b < rows; b++) {
        const wx = x + w * 0.08 + (a / cols) * w * 0.84, wy = y + h * 0.32 + b * H * 0.022, on = o.lit && r() < 0.42;
        g.fillStyle = on ? rgba("#f6cf7e", 0.55 + 0.4 * t) : rgba(shade(tone, o.night ? 0.7 : 0.78), 0.85); g.fillRect(wx, wy, (w * 0.84) / cols * 0.55, H * 0.012);
      }
      x += w * (0.8 + 0.5 * r());
    }
    // a veil of air between the layers
    g.fillStyle = rgba(o.sky[1], 0.2); g.fillRect(0, 0, W, H);
  }
};

// ===================================================================================================== street furniture
/** a mail box of the day: olive drab, a round top, on four feet (origin at its foot, the slot toward +z) */
export const mailbox = (k: K) => {
  const G = "#4d5a3c", b = new Batch();
  k.box(0.42, 0.72, 0.4, G, [0, 0.52, 0], undefined, { r: 0.04 });
  k.cyl(0.21, 0.21, 0.4, G, [0, 0.88, 0], [0, 0, Math.PI / 2], 18);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.04, 0.18, 0.04, [sx * 0.17, 0.09, sz * 0.16]);
  b.into(k, shade(G, 0.7));
  k.box(0.3, 0.05, 0.02, shade(G, 0.6), [0, 0.86, 0.21]);
  k.card(0.3, 0.2, (g, W, H) => { g.fillStyle = G; g.fillRect(0, 0, W, H); fitText(g, "U.S. MAIL", W / 2, H * 0.36, W * 0.9, H * 0.36, { col: "#e9e4d0" }); g.fillStyle = "#e9e4d0"; for (let l = 0; l < 3; l++) g.fillRect(W * 0.18, H * (0.62 + l * 0.11), W * 0.64, H * 0.04); }, [0, 0.58, 0.203], { lit: true, px: 400 });
};
/** a wire litter basket with papers in it */
export const litterBasket = (k: K) => {
  const b = new Batch(), n = 12, r0 = 0.17, r1 = 0.22, h = 0.62;
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; b.bar([Math.cos(a) * r0, 0, Math.sin(a) * r0], [Math.cos(a) * r1, h, Math.sin(a) * r1], 0.008, 6); }
  b.into(k, "#3c4046");
  for (const [y, r] of [[0.01, r0], [0.3, 0.195], [h, r1]] as [number, number][]) k.add(new THREE.TorusGeometry(r, 0.011, 6, 24), k.flat("#3c4046", 0.5), [0, y, 0], [Math.PI / 2, 0, 0]);
  k.cyl(r0 * 0.96, r1 * 0.9, h * 0.6, "#cfc8b4", [0, h * 0.32, 0], undefined, 12);
  k.box(0.2, 0.02, 0.26, "#e9e4d6", [0.03, h * 0.66, 0.02], [0.4, 0.5, 0.2]); k.box(0.16, 0.02, 0.2, "#d9cfa8", [-0.05, h * 0.7, -0.03], [-0.3, 1.2, 0.3]);
};
/** a street-name post: a fluted pole, two enamel blades at right angles */
export const streetSign = (k: K, a: string, b: string, o: { h?: number; lit?: boolean; col?: string } = {}) => {
  const h = o.h ?? 3.0, col = o.col ?? "#23324a", pole = "#2e3034";
  k.cyl(0.035, 0.045, h, pole, [0, h / 2, 0], undefined, 10); k.ball(0.055, pole, [0, h + 0.03, 0]); k.cyl(0.07, 0.09, 0.14, pole, [0, 0.07, 0], undefined, 10);
  const blade = (s: string, y: number, ry: number) => { for (const f of [0, 1]) k.card(0.74, 0.17, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); g.strokeStyle = "#e9e4d6"; g.lineWidth = H * 0.07; g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16); fitText(g, s, W / 2, H * 0.54, W * 0.84, H * 0.6, { col: "#f2efe4", weight: "bold" }); }, [Math.sin(ry) * (f ? -0.006 : 0.006), y, Math.cos(ry) * (f ? -0.006 : 0.006)], { ry: ry + (f ? Math.PI : 0), lit: true, ink: true, px: 420 }); };
  blade(a, h - 0.14, 0); blade(b, h - 0.34, Math.PI / 2);
};
/** a traffic signal of the day: two lamps (red over green) in a dark box on a short post */
export const trafficLight = (k: K, o: { h?: number; on?: "red" | "green"; lit?: boolean } = {}) => {
  const h = o.h ?? 2.5, pole = "#2e3034";
  k.cyl(0.05, 0.06, h, pole, [0, h / 2, 0], undefined, 10); k.cyl(0.09, 0.11, 0.18, pole, [0, 0.09, 0], undefined, 10);
  k.box(0.26, 0.56, 0.2, "#1f2a26", [0, h + 0.28, 0], undefined, { r: 0.03 });
  for (const [y, c, on] of [[0.42, "#e2343c", "red"], [0.14, "#3fbf6a", "green"]] as [number, string, string][]) for (const f of [1, -1]) { k.cyl(0.085, 0.085, 0.03, "#15171a", [0, h + y, f * 0.105], [Math.PI / 2, 0, 0], 16); k.cyl(0.07, 0.07, 0.035, o.lit && o.on === on ? k.glow(c) : k.flat(shade(c, o.on === on ? 0.9 : 0.4), 0.3), [0, h + y, f * 0.11], [Math.PI / 2, 0, 0], 16); }
};
/** bundles of papers tied with string, as they are thrown from the truck */
export const paperBundles = (k: K, n = 3, seed = 1) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const y = (i % 2) * 0.17, x = (i >> 1) * 0.42 + (i % 2) * 0.05, ry = (r() - 0.5) * 0.5, c = child(k, [x, y, (r() - 0.5) * 0.08], ry);
    c.box(0.36, 0.16, 0.26, "#e2dccb", [0, 0.08, 0], undefined, { r: 0.012 });
    const b = new Batch(); for (let l = 1; l < 6; l++) b.box(0.362, 0.004, 0.262, [0, l * 0.026, 0]); b.into(c, "#b9b2a0", { cast: false });
    c.box(0.012, 0.166, 0.266, "#8a6a44", [0.02, 0.08, 0]); c.box(0.366, 0.166, 0.012, "#8a6a44", [0, 0.08, 0.03]);
  }
};
/** a wooden crate (slats) */
export const crate = (k: K, w = 0.5, h = 0.32, d = 0.36, col = "#a8845a") => {
  k.box(w - 0.02, h - 0.02, d - 0.02, shade(col, 0.6), [0, h / 2, 0], undefined, { cast: false });
  const b = new Batch();
  for (let i = 0; i < 3; i++) { const y = h * (0.17 + i * 0.33); b.box(w, h * 0.24, 0.015, [0, y, d / 2]); b.box(w, h * 0.24, 0.015, [0, y, -d / 2]); b.box(0.015, h * 0.24, d, [w / 2, y, 0]); b.box(0.015, h * 0.24, d, [-w / 2, y, 0]); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) b.box(0.035, h, 0.035, [sx * (w / 2 - 0.01), h / 2, sz * (d / 2 - 0.01)]);
  b.into(k, col);
};
/** an awning over a shop: a sloped cloth with stripes and a scalloped valance (origin at the wall, its middle, at the
 *  height of its top edge; it comes out toward +z) */
export const awning = (k: K, w: number, out: number, drop: number, a: string, b: string, o: { text?: string } = {}) => {
  const len = Math.hypot(out, drop), tilt = Math.atan2(drop, out), n = Math.max(4, Math.round(w / 0.3));
  const stripes = (g: G2, W: number, H: number) => { for (let j = 0; j < n; j++) { g.fillStyle = j % 2 ? a : b; g.fillRect((j * W) / n, 0, W / n + 1, H); } pen(g, Math.max(2, W * 0.004), 0.5); for (let j = 1; j < n; j++) line(g, [[(j * W) / n, 0], [(j * W) / n, H]]); };
  const top = k.card(w, len, stripes, [0, -drop / 2, out / 2], { lit: true, ink: true, px: 130 }); top.rotation.set(-Math.PI / 2 + tilt, 0, 0); top.castShadow = true;
  k.card(w, 0.2, (g, W, H) => { g.clearRect(0, 0, W, H); for (let j = 0; j < n; j++) { g.fillStyle = j % 2 ? a : b; g.fillRect((j * W) / n, 0, W / n + 1, H * 0.55); g.beginPath(); g.arc(((j + 0.5) * W) / n, H * 0.55, W / n / 2, 0, Math.PI); g.fill(); } if (o.text) fitText(g, o.text, W / 2, H * 0.32, W * 0.7, H * 0.42, { col: "#f6f1e4" }); pen(g, Math.max(2, H * 0.04), 0.6); line(g, [[0, 2], [W, 2]]); }, [0, -drop - 0.09, out + 0.004], { lit: true, alpha: true, ink: true, px: 180 });
  for (const sx of [-1, 1]) { const side = k.card(out, drop + 0.02, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = b; g.beginPath(); g.moveTo(sx > 0 ? 0 : W, 0); g.lineTo(sx > 0 ? W : 0, H); g.lineTo(sx > 0 ? 0 : W, H); g.closePath(); g.fill(); pen(g, 3, 0.6); g.stroke(); }, [sx * w / 2, -drop / 2, out / 2], { ry: -sx * Math.PI / 2, lit: true, alpha: true, px: 120 }); void side; }
  const bt = new Batch(); for (const sx of [-1, 1]) bt.bar([sx * (w / 2 - 0.02), -drop, out - 0.01], [sx * (w / 2 - 0.02), -drop - 0.5, 0.02], 0.012); bt.into(k, "#2e3034");
};
/** a globe lamp on a bracket (a shop's, a stoop's): the arm from the wall toward +z, the globe hanging */
export const bracketLamp = (k: K, lit: boolean, o: { arm?: number; col?: string; glass?: string } = {}) => {
  const arm = o.arm ?? 0.32, col = o.col ?? "#26262c";
  k.bar([0, 0, 0], [0, 0.04, arm], 0.014, col); k.bar([0, -0.16, 0.02], [0, 0.02, arm * 0.7], 0.009, col); k.box(0.07, 0.2, 0.025, col, [0, -0.06, 0.012]);
  k.cyl(0.05, 0.03, 0.05, col, [0, 0.0, arm], undefined, 10); k.ball(0.085, lit ? k.glow(o.glass ?? "#fff0c8") : k.flat("#dcdccf", 0.3), [0, -0.1, arm], [1, 1.15, 1]);
};
/** a fire escape on a front (the wall at z 0, the front toward +z): platforms at ys, a railing, ladders between */
export const fireEscape = (k: K, x0: number, x1: number, ys: number[], o: { depth?: number; col?: string } = {}) => {
  const d = o.depth ?? 0.55, iron = o.col ?? "#2a2a30", b = new Batch();
  ys.forEach((y, f) => {
    b.box(x1 - x0, 0.03, d, [(x0 + x1) / 2, y, d / 2]);
    b.bar([x0, y + 0.55, d], [x1, y + 0.55, d], 0.013); b.bar([x0, y + 0.28, d], [x1, y + 0.28, d], 0.008);
    for (let t = 0; t <= 1.001; t += 0.125) { const x = x0 + (x1 - x0) * t; b.bar([x, y, d], [x, y + 0.55, d], 0.007, 6); }
    for (const sx of [x0, x1]) { b.bar([sx, y + 0.55, 0.02], [sx, y + 0.55, d], 0.013); b.bar([sx, y, 0.02], [sx, y + 0.55, 0.02], 0.007, 6); }
    for (const sx of [x0 + 0.1, x1 - 0.1]) b.bar([sx, y - 0.02, 0.05], [sx, y - 0.3, 0.02], 0.012);
    if (f > 0) { const a = f % 2 ? x0 + 0.2 : x1 - 0.2, c = f % 2 ? x1 - 0.5 : x0 + 0.5, y0 = ys[f - 1]; b.bar([a, y, 0.3], [c, y0, 0.3], 0.012); b.bar([a, y + 0.02, 0.44], [c, y0 + 0.02, 0.44], 0.012); for (let s2 = 1; s2 < 7; s2++) { const t = s2 / 7; b.bar([a + (c - a) * t, y + (y0 - y) * t, 0.3], [a + (c - a) * t, y + (y0 - y) * t, 0.44], 0.006, 6); } }
  });
  // the drop ladder under the lowest platform
  const y0 = ys[0], lx = x1 - 0.45; b.bar([lx, y0, d - 0.05], [lx, y0 - 1.25, d - 0.05], 0.01); b.bar([lx + 0.3, y0, d - 0.05], [lx + 0.3, y0 - 1.25, d - 0.05], 0.01); for (let yy = y0 - 0.15; yy > y0 - 1.25; yy -= 0.18) b.bar([lx, yy, d - 0.05], [lx + 0.3, yy, d - 0.05], 0.006, 6);
  return b.into(k, k.flat(iron, 0.6));
};
/** a dustbin of the day: a ribbed can with a lid a little askew */
export const ashCan = (k: K, o: { lidOff?: boolean; col?: string } = {}) => {
  const col = o.col ?? "#8f959b";
  k.cyl(0.19, 0.22, 0.6, col, [0, 0.3, 0], undefined, 16);
  const b = new Batch(); for (const y of [0.12, 0.3, 0.48]) b.cyl(0.215, 0.215, 0.025, [0, y, 0], undefined, 16); b.into(k, shade(col, 0.85));
  if (o.lidOff) { k.cyl(0.235, 0.235, 0.03, shade(col, 0.9), [0.3, 0.02, 0.1], [0.05, 0, 0.1], 16); k.ball(0.15, "#4a4640", [0, 0.56, 0], [1, 0.45, 1]); }
  else { k.cyl(0.235, 0.235, 0.035, shade(col, 0.9), [0, 0.62, 0], [0.06, 0, 0.05], 16); k.ball(0.11, shade(col, 0.9), [0, 0.63, 0], [1, 0.5, 1]); k.add(new THREE.TorusGeometry(0.04, 0.008, 6, 12), k.flat(shade(col, 0.7), 0.5), [0, 0.7, 0], [0, 0.3, 0]); }
};
/** a parked saloon of the fifties, simple and round like the cab (origin under its middle, the nose toward +z) */
export const sedan = (k: K, col: string, o: { lit?: boolean } = {}) => {
  const chrome = k.flat("#c9ccd2", 0.35), dark = k.flat("#2f3640", 0.2);
  k.box(1.22, 0.44, 2.9, col, [0, 0.45, 0], undefined, { r: 0.18 }); k.box(1.06, 0.4, 1.4, shade(col, 0.92), [0, 0.84, -0.2], undefined, { r: 0.2 });
  for (const s of [-1, 1]) { k.box(0.02, 0.26, 1.15, dark, [s * 0.535, 0.86, -0.2], undefined, { cast: false }); for (const z of [-0.95, 0.98]) { k.cyl(0.24, 0.24, 0.18, "#1e1c22", [s * 0.57, 0.24, z], [0, 0, Math.PI / 2], 18); k.cyl(0.11, 0.11, 0.19, chrome, [s * 0.57, 0.24, z], [0, 0, Math.PI / 2], 14); } k.box(0.012, 0.03, 2.3, chrome, [s * 0.615, 0.5, 0.05], undefined, { cast: false }); }
  k.box(1.0, 0.24, 0.02, dark, [0, 0.86, 0.5], [-0.35, 0, 0], { cast: false }); k.box(1.0, 0.22, 0.02, dark, [0, 0.86, -0.9], [0.4, 0, 0], { cast: false });
  k.box(1.28, 0.1, 0.1, chrome, [0, 0.3, 1.47], undefined, { r: 0.04 }); k.box(1.28, 0.1, 0.1, chrome, [0, 0.3, -1.47], undefined, { r: 0.04 }); k.box(0.66, 0.16, 0.04, chrome, [0, 0.5, 1.46]);
  for (const s of [-1, 1]) { k.ball(0.09, o.lit ? k.glow("#fff4d0") : k.flat("#e9e4d0", 0.3), [s * 0.44, 0.56, 1.43]); k.ball(0.055, k.flat("#8a2a2a", 0.4), [s * 0.5, 0.56, -1.45]); }
};
/** a bare street tree in an iron guard (winter) */
export const streetTree = (k: K, h = 3.6, seed = 4) => {
  const r = rng(seed), bark = "#4a3f38", b = new Batch();
  k.cyl(0.07, 0.1, h * 0.45, bark, [0, h * 0.225, 0], undefined, 8);
  const grow = (p: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, depth: number) => {
    const q = p.clone().addScaledVector(dir, len); b.bar([p.x, p.y, p.z], [q.x, q.y, q.z], rad, 6);
    if (depth <= 0) return;
    for (let i = 0; i < 2 + (r() < 0.4 ? 1 : 0); i++) { const d = dir.clone().add(new THREE.Vector3((r() - 0.5) * 1.5, 0.25 + 0.5 * r(), (r() - 0.5) * 1.5)).normalize(); grow(q, d, len * (0.62 + 0.2 * r()), rad * 0.62, depth - 1); }
  };
  grow(new THREE.Vector3(0, h * 0.42, 0), new THREE.Vector3(0.05, 1, 0), h * 0.22, 0.05, 3);
  b.into(k, bark);
  const gd = new Batch(); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; gd.bar([Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], [Math.cos(a) * 0.2, 0.9, Math.sin(a) * 0.2], 0.008, 6); } gd.into(k, "#26262c");
  for (const y of [0.3, 0.9]) k.add(new THREE.TorusGeometry(0.2, 0.01, 6, 20), k.flat("#26262c", 0.5), [0, y, 0], [Math.PI / 2, 0, 0]);
  decal(k, 0.9, 0.9, [0, 0.004, 0], (g, W, H) => { g.clearRect(0, 0, W, H); pen(g, W * 0.02, 0.8); rr(g, 4, 4, W - 8, H - 8, W * 0.04, "#5a4e44"); speck(g, rng(seed + 1), W, H, 30, "#3a322c", 0.6, W * 0.01, W * 0.03); }, { px: 120 });
};
export { child, rng, shade, rgba, mixc, paint };
