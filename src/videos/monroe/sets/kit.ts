// THE SET KIT of 采访玛丽莲·梦露的一天 (set and prop option sheets, 4 Dec 2026): what every place is built from.
// A place is a function (K) => SetDef. K carries the materials and the light state:
//   state "nj"   Norma Jeane: plain natural light, everything sharp (S1: grey, overcast)
//   state "mm"   Marilyn: the same camera, a warm gold spot (#ffc66b) from the set's glam source, the room a stop darker
//                (the post grade in tools/grade.py adds the defocus, +25 % saturation and the glints)
//   state "dead" S9a only: the porch lamp out, the strobe not firing
// Style: round shapes, flat paint (bt/pbr paint at high roughness), the kit ink pass outlines every lit mesh; far things
// are painted cards (NOINK). Canvases are CPU-backed (willReadFrequently) so none renders black (Sherlock's fix).
import * as THREE from "three";
import type { Mats, EnvSpec } from "../../bt/pbr";
import type { Cam } from "../../wanbi/preview/common";
import type { CastLight } from "../../group/kit/cast";
import { NOINK } from "../../../kit/fx/ink";

export type V3 = [number, number, number];
export type G2 = CanvasRenderingContext2D;
export type State = "nj" | "mm" | "dead";
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const rng = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

/** one rig figure in the place (her, or a side character) */
export type Fig = { who: string; at: V3; facing?: number; pose?: string; expr?: string; turn?: number; gaze?: number; lookDown?: number; hands?: (V3 | null)[]; hide?: string[]; amount?: number; arm?: 0 | 1; seat?: number };
export type SetDef = {
  group: THREE.Group;
  her: Fig;
  others?: Fig[];
  cam: Cam;
  /** the day light: toward the sun / window, its colour and strength, the hemisphere (sky, ground, k) */
  sun: { dir: V3; col: string; k: number; hemi: [string, string, number]; half?: number; at?: V3 };
  /** the glam source (world point the gold spot comes from); none = the set has no Marilyn state */
  glam?: V3;
  bg: string;
  fill?: EnvSpec;
  cast?: Partial<CastLight>;
  /** extra point lights (lamps, stoves) */
  lamps?: { at: V3; col: string; k: number; dist: number }[];
  /** grade hints for tools/grade.py (written to the log): blur strength, darken, the spot's screen centre */
  grade?: Record<string, number | string>;
  /** a living set: the film hands it numbers by name each frame (places.ts: any set param the place itself does not
   *  know; the train's `ride` = metres run, the stairwell's `door` = how far the door upstairs stands open) */
  param?: (name: string, v: number) => void;
};

// --------------------------------------------------------------------------------------------- painting
export const canvasOf = (w: number, h: number) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
export const paint = (w: number, h: number, fn: (g: G2, w: number, h: number) => void, repeat = false) => {
  const c = canvasOf(w, h), g = c.getContext("2d", { willReadFrequently: true })!;
  fn(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  t.anisotropy = 8; t.needsUpdate = true;
  return t;
};
export const FONT = `FrSans, "Noto Sans SC", sans-serif`;
const hx = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const shade = (col: string, k: number) => "#" + hx(col).map((v) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0")).join("");
export const mixc = (a: string, b: string, k: number) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, "0")).join(""); };
export const rgba = (col: string, a: number) => { const [r, g, b] = hx(col); return `rgba(${r},${g},${b},${a})`; };
/** a soft painted tone on a flat colour: a few big blotches (the house's flat-painted hand) */
export const mottled = (base: string, seed: number, k = 0.08, size = 256, n = 18) => paint(size, size, (g, W, H) => {
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const x = W * r(), y = H * r(), rr = W * (0.08 + 0.2 * r());
    for (const [dx, dy] of [[0, 0], [W, 0], [-W, 0], [0, H], [0, -H]]) {
      const gr = g.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, rr);
      gr.addColorStop(0, rgba(r() < 0.5 ? shade(base, 1 + k) : shade(base, 1 - k), 0.5)); gr.addColorStop(1, rgba(base, 0));
      g.fillStyle = gr; g.fillRect(x + dx - rr, y + dy - rr, rr * 2, rr * 2);
    }
  }
}, true);
/** planks / boards: n boards across, soft grain */
export const boards = (base: string, n: number, seed: number, size = 256) => paint(size, size, (g, W, H) => {
  const r = rng(seed), bw = W / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = shade(base, 0.9 + 0.2 * r()); g.fillRect(i * bw, 0, bw, H);
    g.strokeStyle = rgba(shade(base, 0.7), 0.35); g.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) { const x = i * bw + bw * (0.2 + 0.6 * r()); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + 4, H * 0.3, x - 4, H * 0.6, x + 2, H); g.stroke(); }
    g.fillStyle = rgba(shade(base, 0.55), 0.8); g.fillRect(i * bw, 0, 2, H);
  }
}, true);
/** square tiles (floor) */
export const tiles = (a: string, b: string, n: number, grout: string, size = 256) => paint(size, size, (g, W, H) => {
  const s = W / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = grout; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, H); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(W, i * s); g.stroke(); }
}, true);

// --------------------------------------------------------------------------------------------- the builder
export type K = {
  M: Mats; state: State; opt: string;
  group: THREE.Group;
  /** a flat-painted material (cached per colour) */
  flat: (col: string, rough?: number) => THREE.Material;
  /** a material from a texture (repeat set on the texture) */
  tex: (t: THREE.Texture, rough?: number, rep?: [number, number]) => THREE.Material;
  /** a glowing (unlit) material: bulbs, neon, the sky in a window */
  glow: (col: string) => THREE.Material;
  /** add a mesh: geometry, material, position/rotation; cast shadows unless told */
  add: (g: THREE.BufferGeometry, m: THREE.Material, at?: V3, rot?: V3, o?: { cast?: boolean; noink?: boolean; parent?: THREE.Object3D }) => THREE.Mesh;
  box: (w: number, h: number, d: number, m: THREE.Material | string, at: V3, rot?: V3, o?: { cast?: boolean; noink?: boolean; r?: number }) => THREE.Mesh;
  cyl: (r0: number, r1: number, h: number, m: THREE.Material | string, at: V3, rot?: V3, seg?: number) => THREE.Mesh;
  ball: (r: number, m: THREE.Material | string, at: V3, scale?: V3) => THREE.Mesh;
  bar: (a: V3, b: V3, r: number, m: THREE.Material | string) => THREE.Mesh;
  /** a painted card (NOINK, unlit by default): w x h metres at `at`, turned `ry` about y */
  card: (w: number, h: number, fn: (g: G2, W: number, H: number) => void, at: V3, o?: { ry?: number; rx?: number; px?: number; lit?: boolean; alpha?: boolean; ink?: boolean }) => THREE.Mesh;
  /** a painted floor (y = 0 or `y`) x0..x1, z0..z1 */
  floor: (x0: number, x1: number, z0: number, z1: number, m: THREE.Material, y?: number) => THREE.Mesh;
  /** a wall plane: from (x0,z0) to (x1,z1), height h, facing the camera side (+z / toward origin) */
  wall: (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, m: THREE.Material, thick?: number) => THREE.Mesh;
};

export const makeK = (M: Mats, state: State, opt: string, group: THREE.Group): K => {
  const cache = new Map<string, THREE.Material>();
  const flat = (col: string, rough = 0.92) => { const k = col + "|" + rough; let m = cache.get(k); if (!m) cache.set(k, (m = M.paint({ color: col, roughness: rough, specular: 0.2, envMapIntensity: 0.9 }))); return m; };
  const asMat = (m: THREE.Material | string) => (typeof m === "string" ? flat(m) : m);
  const add: K["add"] = (g, m, at = [0, 0, 0], rot = [0, 0, 0], o = {}) => {
    const me = new THREE.Mesh(g, m); me.position.set(...at); me.rotation.set(...rot);
    me.castShadow = o.cast !== false; me.receiveShadow = true;
    if (o.noink) me.layers.set(NOINK);
    (o.parent ?? group).add(me); return me;
  };
  return {
    M, state, opt, group, flat,
    tex: (t, rough = 0.92, rep) => { if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); } return M.paint({ map: t, roughness: rough, specular: 0.2, envMapIntensity: 0.9 }); },
    glow: (col) => { const k = "glow|" + col; let m = cache.get(k); if (!m) cache.set(k, (m = new THREE.MeshBasicMaterial({ color: col, toneMapped: false }))); return m; },
    add,
    box: (w, h, d, m, at, rot, o = {}) => {
      const g = o.r ? roundBox(w, h, d, o.r) : new THREE.BoxGeometry(w, h, d);
      return add(g, asMat(m), at, rot, o);
    },
    cyl: (r0, r1, h, m, at, rot, seg = 20) => add(new THREE.CylinderGeometry(r1, r0, h, seg), asMat(m), at, rot),
    ball: (r, m, at, sc) => { const me = add(new THREE.SphereGeometry(r, 20, 14), asMat(m), at); if (sc) me.scale.set(...sc); return me; },
    bar: (a, b, r, m) => {
      const A = V(...a), B = V(...b), d = B.clone().sub(A), len = d.length();
      const g = new THREE.CylinderGeometry(r, r, len, 10); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()));
      g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      return add(g, asMat(m));
    },
    card: (w, h, fn, at, o = {}) => {
      const px = o.px ?? 200, t = paint(Math.max(8, Math.round(w * px)), Math.max(8, Math.round(h * px)), fn);
      const mat = o.lit ? M.paint({ map: t, roughness: 0.95, transparent: o.alpha, alphaTest: o.alpha ? 0.5 : 0, side: THREE.DoubleSide } as never) : new THREE.MeshBasicMaterial({ map: t, transparent: !!o.alpha, alphaTest: o.alpha ? 0.5 : 0, side: THREE.DoubleSide });
      if (o.lit && o.alpha) { (mat as THREE.MeshStandardMaterial).transparent = false; (mat as THREE.MeshStandardMaterial).alphaTest = 0.5; }
      const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); me.position.set(...at); me.rotation.set(o.rx ?? 0, o.ry ?? 0, 0);
      if (!o.ink) me.layers.set(NOINK);
      me.castShadow = !!o.lit && !!o.alpha; me.receiveShadow = !!o.lit;
      group.add(me); return me;
    },
    floor: (x0, x1, z0, z1, m, y = 0) => {
      const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0).rotateX(-Math.PI / 2).translate((x0 + x1) / 2, y, (z0 + z1) / 2);
      const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0), uv.getY(i) * (z1 - z0));
      return add(g, m, [0, 0, 0], [0, 0, 0], { cast: false });
    },
    wall: (x0, z0, x1, z1, y0, y1, m, thick = 0.12) => {
      const len = Math.hypot(x1 - x0, z1 - z0), g = new THREE.BoxGeometry(len, y1 - y0, thick);
      const uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len, uv.getY(i) * (y1 - y0));
      const me = add(g, m, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [0, -Math.atan2(z1 - z0, x1 - x0), 0], { cast: false });
      return me;
    },
  };
};

/** a box with rounded edges (the house's soft shapes) */
export const roundBox = (w: number, h: number, d: number, r: number, seg = 3) => {
  const rr = Math.min(r, w / 2, h / 2, d / 2), s = new THREE.Shape(), x = w / 2 - rr, y = h / 2 - rr;
  s.moveTo(-x, -h / 2); s.lineTo(x, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -y); s.lineTo(w / 2, y); s.quadraticCurveTo(w / 2, h / 2, x, h / 2);
  s.lineTo(-x, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, y); s.lineTo(-w / 2, -y); s.quadraticCurveTo(-w / 2, -h / 2, -x, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * rr, bevelEnabled: true, bevelSize: rr * 0.98, bevelThickness: rr, bevelSegments: seg, curveSegments: 6 });
  g.translate(0, 0, -(d - 2 * rr) / 2); g.computeVertexNormals();
  return g;
};

/** a flat painted person (crowd, pedestrians, far soldiers): ink outline painted in, round head, simple body */
export const paintFolk = (g: G2, x: number, yFoot: number, h: number, o: { coat: string; skin?: string; hat?: string; helmet?: string; legs?: string; back?: boolean; cam?: boolean; arm?: number }) => {
  const s = h / 10, ink = "#2a2430";
  g.lineWidth = Math.max(1.5, s * 0.35); g.strokeStyle = ink; g.lineJoin = "round";
  // legs
  g.fillStyle = o.legs ?? shade(o.coat, 0.6);
  g.beginPath(); g.roundRect(x - s * 1.4, yFoot - s * 3.6, s * 1.1, s * 3.6, s * 0.4); g.fill(); g.stroke();
  g.beginPath(); g.roundRect(x + s * 0.3, yFoot - s * 3.6, s * 1.1, s * 3.6, s * 0.4); g.fill(); g.stroke();
  // body (a rounded coat)
  g.fillStyle = o.coat; g.beginPath(); g.roundRect(x - s * 2.1, yFoot - s * 7.4, s * 4.2, s * 4.4, s * 1.6); g.fill(); g.stroke();
  // camera raised
  if (o.cam) { g.fillStyle = "#26232a"; g.beginPath(); g.roundRect(x - s * 1.2, yFoot - s * 9.6, s * 2.4, s * 1.5, s * 0.3); g.fill(); g.fillStyle = "#d9dde2"; g.beginPath(); g.arc(x + s * 1.4, yFoot - s * 10.4, s * 0.9, 0, 7); g.fill(); g.stroke(); }
  // head
  g.fillStyle = o.skin ?? "#f6efe3"; g.beginPath(); g.arc(x, yFoot - s * 8.6, s * 1.5, 0, 7); g.fill(); g.stroke();
  if (o.helmet) { g.fillStyle = o.helmet; g.beginPath(); g.ellipse(x, yFoot - s * 9.0, s * 1.75, s * 1.25, 0, Math.PI, 0); g.closePath(); g.fill(); g.stroke(); }
  if (o.hat) { g.fillStyle = o.hat; g.beginPath(); g.ellipse(x, yFoot - s * 9.5, s * 2.1, s * 0.45, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - s * 1.2, yFoot - s * 10.8, s * 2.4, s * 1.3, s * 0.3); g.fill(); g.stroke(); }
};
/** a four-point star glint (painted) */
export const star = (g: G2, x: number, y: number, r: number, col = "#fffdf0") => {
  g.fillStyle = col; g.beginPath();
  const p = [[0, -2.4], [0.32, -0.32], [2.4, 0], [0.32, 0.32], [0, 2.4], [-0.32, 0.32], [-2.4, 0], [-0.32, -0.32]];
  p.forEach(([a, b], i) => (i ? g.lineTo(x + a * r, y + b * r) : g.moveTo(x + a * r, y + b * r))); g.closePath(); g.fill();
};
/** a neutral indoor fill (grey-violet sky, warm floor bounce) */
export const FILL_ROOM: EnvSpec = { frame: "world", stops: [[-90, [0.32, 0.26, 0.22]], [0, [0.42, 0.4, 0.42]], [90, [0.5, 0.5, 0.56]]], boxes: [] };
export const FILL_DAY: EnvSpec = { frame: "world", stops: [[-90, [0.36, 0.3, 0.24]], [0, [0.62, 0.6, 0.62]], [90, [0.56, 0.6, 0.72]]], boxes: [] };
export const FILL_GREY: EnvSpec = { frame: "world", stops: [[-90, [0.3, 0.31, 0.33]], [0, [0.5, 0.52, 0.55]], [90, [0.55, 0.58, 0.62]]], boxes: [] };

/** a K that builds into a new child group placed at `at`, turned `ry`, scaled `s` (props are built this way) */
export const child = (k: K, at: V3 = [0, 0, 0], ry = 0, s = 1, parent?: THREE.Object3D): K => {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.y = ry; g.scale.setScalar(s); (parent ?? k.group).add(g);
  const k2 = makeK(k.M, k.state, k.opt, g);
  // share the material cache by reusing the parent's flat / glow
  return { ...k2, flat: k.flat, glow: k.glow, box: (w, h, d, m, a, r, o) => k2.box(w, h, d, typeof m === "string" ? k.flat(m) : m, a, r, o), cyl: (r0, r1, h, m, a, r, seg) => k2.cyl(r0, r1, h, typeof m === "string" ? k.flat(m) : m, a, r, seg), ball: (r, m, a, sc) => k2.ball(r, typeof m === "string" ? k.flat(m) : m, a, sc), bar: (a, b, r, m) => k2.bar(a, b, r, typeof m === "string" ? k.flat(m) : m) };
};
