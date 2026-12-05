// HER SIGNATURE PIECES (Jay, 4 Dec 2026: "something iconic that she wears"), besides the heels (acc/shoes.ts), the
// diamonds of the pink gown and the pearls of the black dress, which are already in her wardrobe:
//   sunglasses()  black cat-eye sunglasses, drawn on the face like the rig's own glasses: the incognito look of 1955
//                 New York with the headscarf (off come the glasses and the scarf, and she switches). Her arched brows
//                 still show above the frames. Put it after her face accessories (before faceScale).
//   sunglasses({ at: "down" | "up" })  the same pushed down her nose (she peers over them) or lifted onto the scarf
//   heldShades(o) the same pair folded, held upright in her fist (the train)
//   style: "round" (pass 3, 5 Dec) on both: the round dark pair herCoatShades wears (shades() in people.ts, which Jay
//                 approved), so one pair of glasses runs through the film; the cat-eye stays as the default
//   furStole(o)   a white fox stole round her shoulders, the premiere look: a soft fat roll lying on the shoulders,
//                 lower in front, with drawn fur.
import * as THREE from "three";
import type { Acc, P2 } from "../../group/kit/rig3d";

/** a smooth closed curve through the points (Catmull-Rom) */
const loop = (p: P2[], n = 8): P2[] => {
  const out: P2[] = [], N = p.length;
  for (let i = 0; i < N; i++) {
    const a = p[(i - 1 + N) % N], b = p[i], c = p[(i + 1) % N], d = p[(i + 2) % N];
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const f = (q: number, r: number, s: number, w: number) => 0.5 * (2 * r + (-q + s) * t + (2 * q - 5 * r + 4 * s - w) * t2 + (-q + 3 * r - 3 * s + w) * t3);
      out.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]);
    }
  }
  return out;
};

/** at: "on" (over the eyes), "down" (pushed down her nose: she peers over the frames, her eyes show above them) or
 *  "up" (lifted onto the edge of the headscarf, over the brows) */
export const sunglasses = (o: { frame?: string; lens?: string; at?: "on" | "down" | "up"; style?: "cat" | "round" } = {}): Acc => ({
  name: "sunglasses", slots: [], key: `mmSunglasses|${o.frame ?? ""}|${o.lens ?? ""}|${o.at ?? "on"}|${o.style ?? "cat"}`,
  face(f) {
    if (o.style === "round") return roundFace(f, o.at ?? "on");
    const frame = o.frame ?? "#18141a", lens = o.lens ?? "#2b2329", g = f.g, dy = o.at === "down" ? DOWN : o.at === "up" ? UP : 0;
    if (dy) {
      g.save(); g.translate(0, dy * f.u);
      // pushed down her nose they are drawn a size smaller, so her eyes clear the frames and the lenses clear her lips
      if (o.at === "down") { const [bx, by] = f.px(0, -5); g.translate(bx, by); g.scale(DOWN_K, DOWN_K); g.translate(-bx, -by); }
    }
    for (const s of [-1, 1]) {
      const x0 = s * (f.sp + 1.0), y0 = 0.4;
      // the cat-eye: a flat top that sweeps up to a point at the outer corner, a rounder bottom
      const shape = loop([[x0 - s * 10.2, y0 - 5.0], [x0 - s * 2, y0 - 6.4], [x0 + s * 7.2, y0 - 7.8], [x0 + s * 14.6, y0 - 12.6], [x0 + s * 12.8, y0 - 4.2],
        [x0 + s * 8.6, y0 + 4.8], [x0, y0 + 6.6], [x0 - s * 7.6, y0 + 5.0], [x0 - s * 10.6, y0 + 0.6]]);
      f.fill(shape, lens, 2.6);
      g.save(); g.strokeStyle = frame; g.lineJoin = "round";
      f.line(shape.concat([shape[0]]), 2.6, frame);
      g.restore();
      // the lens's light: a soft diagonal band near the top
      g.save(); g.globalAlpha = 0.5;
      f.line([[x0 - s * 6.8, y0 - 3.2], [x0 - s * 3.4, y0 - 4.9]], 1.6, "#d8d0dc");
      g.globalAlpha = 0.3;
      f.line([[x0 - s * 7.6, y0 + 0.4], [x0 - s * 6.2, y0 - 0.5]], 1.1, "#d8d0dc");
      g.restore();
      // the arm, back toward the ear from the top of the outer point
      f.line([[x0 + s * 13.6, y0 - 9.6], [x0 + s * 26, y0 - 7.6]], 2.2, frame);
    }
    f.line([[-(f.sp - 9.2), -4.2], [-2.5, -5.8], [2.5, -5.8], [f.sp - 9.2, -4.2]], 2.3, frame);
    if (dy) g.restore();
  },
});
/** how far (u) the glasses move for "down" and "up" */
const DOWN = 12, UP = -19, DOWN_K = 0.82;

/** THE ROUND PAIR: the same drawing as shades() in people.ts (herCoatShades: two round dark lenses 13.2 x 10.2 u, the
 *  outer top a touch wider, a glint, arms to the ears, a straight bridge), keep the two in step. "down" and "up" move
 *  it as the cat-eye moves (down a size smaller, so her eyes clear the frames) */
const ROUND_COL = "#211d27", ROUND_GLINT = "#8f8aa0";
type FaceArg = Parameters<NonNullable<Acc["face"]>>[0];
const roundFace = (f: FaceArg, at: "on" | "down" | "up") => {
  const g = f.g, dy = at === "down" ? DOWN : at === "up" ? UP_ROUND : 0;
  if (dy) {
    g.save(); g.translate(0, dy * f.u);
    if (at === "down") { const [bx, by] = f.px(0, -5); g.translate(bx, by); g.scale(DOWN_K_ROUND, DOWN_K_ROUND); g.translate(-bx, -by); }
  }
  // the arms still reach the ears: pushed down the nose they slope up to where the ears are
  const armY = at === "down" ? -5.5 - DOWN / DOWN_K_ROUND : -5.5;
  for (const s of [-1, 1]) {
    const x = s * f.sp;
    const pts = f.arc(x, -0.5, 13.2, 10.2).map(([a, b]) => [a + s * (b < -2 ? 1.6 * (-b / 10) : 0), b] as P2);
    f.fill(pts, ROUND_COL, 2.6);
    f.line([[x - 6.5, -5.2], [x - 2.5, -6.6]], 1.6, ROUND_GLINT);
    f.line([[s * (f.sp + 13), -3], [s * 47, armY]], 2.2, ROUND_COL);
  }
  f.line([[-f.sp + 12.6, -2.2], [f.sp - 12.6, -2.2]], 2.4, ROUND_COL);
  if (dy) g.restore();
};
/** the round pair is taller than the cat-eye, so "up" lifts it higher (onto the scarf's edge, her brows clear) and
 *  "down" draws it smaller (her eyes clear the top, the lenses clear her lips) */
const UP_ROUND = -28, DOWN_K_ROUND = 0.74;

/** HER SUNGLASSES, FOLDED, IN HER HAND (the train: "holds them in her fist to the end of the scene"): the same black
 *  cat-eye pair as a small solid, the arms folded behind the lenses, held upright through the fist (more of it shows
 *  below the hand than above), the lenses facing the way her palm faces. hand 0 = her right. Sizes in metres. */
export const heldShades = (o: { hand?: 0 | 1; frame?: string; lens?: string; style?: "cat" | "round" } = {}): Acc => {
  const hand = o.hand ?? 1, frame = o.frame ?? "#18141a", lens = o.lens ?? "#2b2329";
  if (o.style === "round") return heldRound(hand);
  return {
    name: "heldShades", slots: [hand ? "hand1" : "hand0"], key: `mmHeldShades|${frame}|${lens}|${hand}`,
    build(b) {
      const g = b.held(hand, { offset: [0, -0.008, 0.014] });
      // one lens (the cat-eye of the face drawing, 5 cm across): u = across the lens (its inner corner -10.6, its pointed
      // outer corner 14.6), w = top to bottom. Folded and held by the bridge, the pair stands on end: one lens above the
      // fist with its point up, one below with its point down, the bridge (a 1 cm gap) in the fist
      const L = 0.05 / 25, P = loop([[-10.2, -5.0], [-2, -6.4], [7.2, -7.8], [14.6, -12.6], [12.8, -4.2], [8.6, 4.8], [0, 6.6], [-7.6, 5.0], [-10.6, 0.6]], 6);
      const lensShape = (up: 1 | -1, k = 1) => new THREE.Shape(P.map(([u, w]) => new THREE.Vector2((w + 3) * L * k, up * (0.005 + (u + 10.6) * L * k))));
      for (const up of [1, -1] as const) {
        const geo = new THREE.ExtrudeGeometry(lensShape(up), { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 6 });
        geo.translate(0, 0, -0.0025);
        b.solid(g, geo, { col: frame, ink: 0.003 });
        // the dark glass, a little inside the frame and a hair in front of it
        const lg = new THREE.ShapeGeometry(lensShape(up, 0.8));
        lg.translate(0, up * 0.004, 0.0039);
        b.solid(g, lg, { col: lens, ink: 0 });
        const hl = new THREE.BoxGeometry(0.02, 0.0028, 0.0006).rotateZ(up * 0.6).translate(0.004, up * 0.026, 0.0046);
        b.solid(g, hl, { col: "#b9b0be", ink: 0 });
      }
      // the folded arms: a thin black bar down the back of the pair
      b.solid(g, new THREE.BoxGeometry(0.005, 0.1, 0.004).translate(0, 0, -0.0055), { col: frame, ink: 0.002 });
    },
  };
};

/** THE ROUND PAIR, FOLDED, IN HER FIST: the two round lenses of shades() (13.2 x 10.2 u, 5.3 x 4.1 cm) stood on end,
 *  one above the fist and one below, the bridge in the fist, the arms folded down the back. The frames carry a thin
 *  light rim and a glint on each lens, so the dark pair reads against her dark glove. */
const heldRound = (hand: 0 | 1): Acc => ({
  name: "heldShades", slots: [hand ? "hand1" : "hand0"], key: `mmHeldShadesRound|${hand}`,
  build(b) {
    const g = b.held(hand, { offset: [0, -0.008, 0.014] });
    const L = 0.05 / 25, RU = 13.2, RW = 10.2;
    // one lens as an ellipse, its long axis (u) up the fist: centred a bridge-gap plus a lens-half from the fist
    const ell = (up: 1 | -1, k: number, n = 28) => {
      const cy = up * (0.005 + RU * L);
      return new THREE.Shape(Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return new THREE.Vector2(Math.cos(a) * RW * L * k, cy + Math.sin(a) * RU * L * k); }));
    };
    for (const up of [1, -1] as const) {
      // the light rim: a hair larger than the frame and just behind it, so a thin pale edge shows round the frame
      const rim = new THREE.ShapeGeometry(ell(up, 1.1)); rim.translate(0, 0, -0.0032);
      b.solid(g, rim, { col: "#c9c3cf", ink: 0 });
      const geo = new THREE.ExtrudeGeometry(ell(up, 1), { depth: 0.005, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 2, curveSegments: 8 });
      geo.translate(0, 0, -0.0025);
      b.solid(g, geo, { col: ROUND_COL, ink: 0 });
      const lg = new THREE.ShapeGeometry(ell(up, 0.82)); lg.translate(0, 0, 0.0039);
      b.solid(g, lg, { col: "#2b2632", ink: 0 });
      // the glint, as on the face: a short pale stroke at the lens's top
      const hl = new THREE.BoxGeometry(0.014, 0.0026, 0.0006).rotateZ(up * 0.5).translate(-0.006, up * (0.005 + RU * L * 1.45), 0.0046);
      b.solid(g, hl, { col: "#d8d2de", ink: 0 });
    }
    // the folded arms down the back, with a pale edge too
    b.solid(g, new THREE.BoxGeometry(0.005, 0.1, 0.004).translate(0, 0, -0.0055), { col: ROUND_COL, ink: 0 });
    b.solid(g, new THREE.BoxGeometry(0.0072, 0.104, 0.002).translate(0, 0, -0.0078), { col: "#c9c3cf", ink: 0 });
  },
});

export const furStole = (o: { col?: string } = {}): Acc => ({
  name: "furStole", slots: [], key: `mmFurStole|${o.col ?? ""}`,
  build(b) {
    const col = o.col ?? "#fbf9f4", Ht = b.Ht, yc = 0.83 * Ht, NS = 56, NC = 16, pos: number[] = [], uv: number[] = [], idx: number[] = [];
    // a fat soft roll round the shoulders, lower and thinner in front (the throat and the neckline show), fullest over
    // the shoulders, where a stole lies
    for (let i = 0; i <= NS; i++) {
      const a = (i / NS) * Math.PI * 2, azd = (a * 180) / Math.PI, sn = Math.sin(a), cs = Math.cos(a), front = Math.max(0, cs);
      const side = Math.abs(sn), R0 = b.bodyR(0.83, azd) + 0.03 + 0.012 * side, th = 0.034 + 0.016 * side - 0.012 * front, dy = -0.05 * front * front;
      for (let j = 0; j < NC; j++) {
        const p = (j / NC) * Math.PI * 2, rr = R0 + th * 0.9 * Math.cos(p), y = yc + dy + th * 0.85 * Math.sin(p);
        pos.push(rr * sn, y, rr * cs); uv.push(i / NS, j / NC);
      }
    }
    for (let i = 0; i < NS; i++) for (let j = 0; j < NC; j++) { const A = i * NC + j, B = i * NC + ((j + 1) % NC), C = A + NC, D = B + NC; idx.push(A, C, B, B, C, D); }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    // the fur: soft grey-cream flicks along the roll, a warm shade in its underside
    const map = b.tex(512, 128, (cg) => {
      cg.fillStyle = col; cg.fillRect(0, 0, 512, 128);
      const gr = cg.createLinearGradient(0, 0, 0, 128);
      gr.addColorStop(0, "rgba(214,204,190,0.0)"); gr.addColorStop(0.55, "rgba(214,204,190,0.0)"); gr.addColorStop(0.8, "rgba(196,184,170,0.55)"); gr.addColorStop(1, "rgba(214,204,190,0.0)");
      cg.fillStyle = gr; cg.fillRect(0, 0, 512, 128);
      let sd = 7;
      const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
      cg.lineCap = "round";
      for (let k = 0; k < 420; k++) {
        const x = rnd() * 512, y = rnd() * 128, l = 6 + rnd() * 10, a = -0.5 + rnd() * 0.5;
        cg.strokeStyle = rnd() < 0.5 ? "rgba(205,196,184,0.55)" : "rgba(255,255,255,0.9)"; cg.lineWidth = 1.6 + rnd() * 1.6;
        cg.beginPath(); cg.moveTo(x, y); cg.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); cg.stroke();
      }
    }, `mmFur|${col}`);
    b.solid("body", g, { map, paint: "cloth", ink: 0.0085 });
  },
});
