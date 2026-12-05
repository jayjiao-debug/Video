// THE SIDE CAST of 采访玛丽莲·梦露的一天 (design, gate 1, 4 Dec 2026): the people round her, each with fewer means
// than she has (three faces, no symbols, less movement), told apart by build, hair, colour and one prop.
//   fedora(o)     a 1950s press fedora: pinched crown, brim snapped down in front, a band with a PRESS card
//   pressCam(o)   a Speed Graphic press camera held at the chest, its flash reflector up beside it
//   cigar(o)      drawn on the face at the corner of the mouth, with its smoke (a 3D cigar would sit in the face zone)
//   slick(o)      slicked-back short hair as a sculpted shell with comb lines (DiMaggio, the executive)
//   paperCup(o)   a 1956 paper cup of coffee in one hand: plain white, a thin band, open, the coffee showing (Maureen)
// westernHat is a copy of the rig's own (group/kit/rigacc/cowboyhat.ts, not exported there), unchanged.
import * as THREE from "three";
import { sunkHull, type Acc, type P2 } from "../../group/kit/rig3d";
import { shade, turned } from "../../group/kit/rigacc/shapes";
import { curlMass } from "./curls";

const smooth = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const rad = (d: number) => (d * Math.PI) / 180;

type WesternO = {
  a: number; b: number; foot: number; h: number; top: number; dent: number; dentW: number; sag: number;
  rIn: number; y: number; out: (az: number) => number; lift: (az: number, t: number) => number; thick: number; taper: number; fillet: number; seg?: number;
};
/** A western hat as ONE smooth surface: the underside of the brim from where it comes out of the skin, the rounded
 *  edge, the top of the brim, up the crown and over its creased top. PartKit.brim cannot make this brim (its slope is
 *  the same all round the head) and a lathe cannot make this crown (it is not round), so the shape is built here.
 *  Why one surface that starts at the skin: a crown that stands in the head on a hidden foot (the way a lathe-turned
 *  crown is put on) and a brim with a hidden root both lie just under the skin, and where such a hidden wall is edge
 *  on to the camera the renderer's depth error lets one pixel of it show through the hair. So nothing of this hat is
 *  inside the head: its only open edge runs just under the skin (the ball of radius 1 in head units).
 *  toM = PartKit.toM: every point goes through the head's own shape and the hat's tilt, so the hat sits on any head
 *  the way it sits on a round one. uv.y = 0 on the brim, then the height above the brim / h (for a band painted round
 *  the crown). One vertex per position. Use it with PartKit.solid("head", ...), left at the head's origin. */
export const westernHat = (toM: (v: THREE.Vector3) => THREE.Vector3, o: WesternO) => {
  const NA = o.seg ?? 72, NU = 7, NE = 6, NB = 7, NC = 4, NW = 4, NF = 6, NT = 9, SKIN = 0.985, tau = o.top;
  const pos: number[] = [], uv: number[] = [], up: number[] = [], idx: number[] = [], v = new THREE.Vector3();
  // the crown's profile above the brim, in units of (its foot radius, h): the wall leans in to P0, the shoulder turns
  // over to P1, the top runs in to the middle
  const P0 = [tau + (1 - tau) * 0.3, 0.7], C = [tau, 1], P1 = [tau * 0.62, 1];
  let NP = 0;
  for (let i = 0; i < NA; i++) {
    const a = -Math.PI + (2 * Math.PI * i) / NA, az = (a * 180) / Math.PI, sn = Math.sin(a), cs = Math.cos(a);
    const rc = 1 / Math.hypot(sn / o.a, cs / o.b), rE = o.out(az);                       // toward a: the crown's foot radius, the brim's edge radius
    const put = (r: number, y: number, tv: number, out = 1) => { toM(v.set(r * sn, y, r * cs)); pos.push(v.x, v.y, v.z); uv.push(i / NA, tv); up.push(out); };   // out: see sunkHull
    // the brim: its middle line, the direction it runs in (it leans as the brim rolls up), its two faces
    const mid = (t: number) => [o.rIn + (rE - o.rIn) * t, o.y + o.lift(az, t)], tAt = (r: number) => (r - o.rIn) / (rE - o.rIn);
    const dir = (t: number) => { const p = mid(Math.max(0, t - 1e-3)), q = mid(Math.min(1, t + 1e-3)), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
    const half = (t: number) => (o.thick * (1 + (o.taper - 1) * t)) / 2;
    const face = (t: number, s: number) => { const [r, y] = mid(t), [dr, dy] = dir(t), h = s * half(t); return [r - dy * h, y + dr * h]; };   // s = 1: the top, -1: the underside
    let t0 = 0;                                                                          // where the underside comes out of the skin
    if (Math.hypot(...face(0, -1)) < SKIN) { let hi = 1; for (let k = 0; k < 24; k++) { const m = (t0 + hi) / 2; if (Math.hypot(...face(m, -1)) < SKIN) t0 = m; else hi = m; } }
    // the crown: its wall's radius at a height (below the shoulder), and a point of it by profile place (rho, eta)
    const wallR = (y: number) => rc * (1 - (1 - tau) * Math.min(1, Math.max(0, (y - o.foot) / o.h)));
    const crown = (rho: number, eta: number) => {
      const r = rc * rho, x = r * sn, z = r * cs, w = smooth((eta - 0.4) / 0.6), s = Math.min(1, Math.abs(z) / (o.b * tau));
      return [r, o.foot + o.h * eta * (1 - w * o.sag * (1 - s * s)) - w * o.dent * Math.exp(-((x / o.dentW) ** 2))];
    };
    // the corner K where the top of the brim meets the wall, rounded from A (on the brim) to B (on the wall)
    let K = face(tAt(rc), 1); K = face(tAt(wallR(K[1])), 1);
    const tA = tAt(wallR(K[1]) + o.fillet), A = face(tA, 1), B = [wallR(K[1] + o.fillet), K[1] + o.fillet], etaB = (B[1] - o.foot) / o.h, band = (y: number) => Math.max(0, (y - K[1]) / o.h);
    const n0 = pos.length / 3;
    for (let k = 0; k <= NU; k++) { const p = face(t0 + ((1 - t0) * k) / NU, -1); put(p[0], p[1], 0, k === NU ? 1 : 0); }                                    // underside, skin -> edge
    for (let j = 1; j < NE; j++) { const an = -Math.PI / 2 + (Math.PI * j) / NE, c = Math.cos(an), s = Math.sin(an), [r, y] = mid(1), [dr, dy] = dir(1), h = half(1); put(r + (dr * c - dy * s) * h, y + (dy * c + dr * s) * h, 0); }
    for (let k = 0; k <= NB; k++) { const p = face(1 - ((1 - tA) * k) / NB, 1); put(p[0], p[1], 0, k === 0 ? 1 : 0); }                                      // top of the brim, edge -> A
    for (let k = 1; k <= NC; k++) { const t = k / NC, s = 1 - t, y = s * s * A[1] + 2 * s * t * K[1] + t * t * B[1]; put(s * s * A[0] + 2 * s * t * K[0] + t * t * B[0], y, band(y), t); }
    for (let k = 1; k <= NW; k++) { const eta = etaB + ((P0[1] - etaB) * k) / NW, p = crown(1 - (1 - tau) * eta, eta); put(p[0], p[1], band(p[1])); }   // the wall, B -> P0
    for (let k = 1; k <= NF; k++) { const t = k / NF, s = 1 - t, p = crown(s * s * P0[0] + 2 * s * t * C[0] + t * t * P1[0], s * s * P0[1] + 2 * s * t * C[1] + t * t * P1[1]); put(p[0], p[1], band(p[1])); }
    for (let k = 1; k < NT; k++) { const p = crown(P1[0] * (1 - k / NT), 1); put(p[0], p[1], 1); }                                         // the top, toward the middle
    NP = pos.length / 3 - n0;
  }
  const apex = NA * NP, top = o.foot + o.h * (1 - o.sag) - o.dent;
  toM(v.set(0, top, 0)); pos.push(v.x, v.y, v.z); uv.push(0.5, 1); up.push(1);
  for (let i = 0; i < NA; i++) {
    const i1 = (i + 1) % NA;
    for (let j = 0; j < NP - 1; j++) { const a = i * NP + j, b = i1 * NP + j, c = a + 1, d = b + 1; idx.push(a, b, c, b, d, c); }
    idx.push(i * NP + NP - 1, i1 * NP + NP - 1, apex);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  // the ink hull: the brim's two flat faces lie inside the brim; the outline comes out at the rim of the free edge
  // and, over the rounding at the crown's foot, for the crown
  return sunkHull(g, up);
};


/** A PRESS FEDORA (see the head of this file). tilt = degrees toward the person's left; card = the PRESS card's colour
 *  (null = none) */
export const fedora = (o: { col?: string; band?: string; tilt?: number; card?: string | null } = {}): Acc => {
  const col = o.col ?? "#5b544b", band = o.band ?? "#24201d", tilt = o.tilt ?? 4, card = o.card === undefined ? "#f6f1e4" : o.card;
  return {
    name: "fedora", slots: ["hat", "crown"], key: `mmFedora|${col}|${band}|${tilt}|${card}`,
    hat: { rim: 38, hair: "keep", shade: false },
    build(b) {
      b.tilt(tilt, 0);
      const map = b.tex(256, 256, (g) => {
        g.fillStyle = col; g.fillRect(0, 0, 256, 256);
        g.fillStyle = band; g.fillRect(0, 256 * (1 - 0.33), 256, 256 * 0.2);
        if (card) {
          // the card tucked in the band, front left: white, a red stripe, the word as three dark bars
          const x0 = 256 * (0.5 + 22 / 360);
          g.fillStyle = card; g.fillRect(x0, 256 * (1 - 0.47), 30, 256 * 0.24);
          g.fillStyle = "#b5121f"; g.fillRect(x0, 256 * (1 - 0.47), 30, 7);
          g.fillStyle = "#2a2522"; for (let k = 0; k < 3; k++) g.fillRect(x0 + 5, 256 * (1 - 0.43) + 9 + k * 9, 20 - k * 4, 4);
        }
      }, `mmFedora|${col}|${band}|${card}`);
      const side = (az: number) => Math.sin(rad(az)) ** 2, front = (az: number) => Math.cos(rad(az));
      b.shadow({ y: 0.72, r: 1.05, rSide: 0.95 });
      b.solid("head", westernHat(b.toM, {
        a: 0.6, b: 0.66, foot: 0.7, h: 0.86, top: 0.86, dent: 0.2, dentW: 0.2, sag: 0.08,
        rIn: 0.48, y: 0.78, thick: 0.085, taper: 0.8, fillet: 0.05,
        out: (az) => 1.0 + 0.04 * front(az) - 0.02 * side(az),
        // snapped down over the eyes in front, turned up at the back and a little at the sides
        lift: (az, t) => (front(az) > 0 ? -0.13 * front(az) * t * t : -0.12 * front(az) * t * t) + 0.05 * side(az) * t * t,
      }), { map });
    },
  };
};

/** A SPEED GRAPHIC: a black box with the lens forward and the flash reflector (the big round dish everyone knows) up
 *  on a chrome handle at its side: the flash of the film, the frame her switch happens under. side = which side the
 *  flash is on (+1 = the person's left). at "ready" = held low at the belly, the dish clear of the head (the hands go
 *  to its sides); at "shoot" = up in front of the face, the dish beside the head: the paparazzi shape */
export const pressCam = (o: { side?: 1 | -1; body?: string; chrome?: string; at?: "ready" | "shoot" } = {}): Acc => {
  const s = o.side ?? 1, body = o.body ?? "#24211f", chrome = o.chrome ?? "#c9ccd2", at = o.at ?? "ready";
  return {
    name: "pressCam", slots: [], key: `mmPressCam|${s}|${body}|${chrome}|${at}`,
    build(b) {
      const ink = 0.0055, W = 0.14, H = 0.12, D = 0.095, rd = 0.085, up = at === "shoot";
      // at "shoot" everything rides on the head (put in head units: the head is drawn over the body's own parts, so a
      // camera on the body in front of the face hid behind it); at "ready" on the body
      const on = up ? "head" : "body";
      const P = (m: THREE.Mesh, x: number, y: number, zz: number) => { if (up) b.put(m, x / b.R, y / b.R, zz / b.R); else m.position.set(x, y, zz); };
      const y = up ? 0.012 : b.Ht * 0.5, z = up ? b.R + D / 2 + 0.014 : b.bodyR(0.5, 0) + 0.06;
      P(b.solid(on, new THREE.BoxGeometry(W, H, D), { col: body, ink }), 0, y, z);
      // the lens on its short bellows, a chrome ring, the little viewfinder on top
      P(b.solid(on, new THREE.BoxGeometry(W * 0.62, H * 0.62, 0.03), { col: "#141217", ink }), 0, y - 0.004, z + D / 2 + 0.015);
      P(b.solid(on, new THREE.CylinderGeometry(0.03, 0.034, 0.04, 20).rotateX(Math.PI / 2), { col: "#16141a", ink }), 0, y - 0.004, z + D / 2 + 0.045);
      P(b.solid(on, new THREE.CylinderGeometry(0.037, 0.037, 0.01, 20).rotateX(Math.PI / 2), { col: chrome, ink: ink * 0.7 }), 0, y - 0.004, z + D / 2 + 0.034);
      P(b.solid(on, new THREE.BoxGeometry(0.05, 0.022, 0.03), { col: chrome, ink: ink * 0.7 }), -s * 0.025, y + H / 2 + 0.011, z - 0.01);
      // the dish: up and out from the camera's side; at "ready" kept under the head's round bottom with a margin
      let dx = s * (W / 2 + 0.06), dy = y + 0.1;
      if (!up) {
        const ax = Math.min(Math.abs(dx), b.R * 0.95), under = b.headY - b.R + (b.R - Math.sqrt(b.R * b.R - ax * ax));
        dy = Math.min(dy, under - rd - 0.012);
      } else dx = s * (W / 2 + 0.075);
      const hy0 = y - H * 0.3, hy1 = dy - 0.03;
      P(b.solid(on, new THREE.CylinderGeometry(0.014, 0.014, hy1 - hy0, 12), { col: chrome, ink: ink * 0.8 }), s * (W / 2 + 0.012), (hy0 + hy1) / 2, z);
      P(b.solid(on, new THREE.CylinderGeometry(0.01, 0.01, Math.abs(dx) - W / 2, 10).rotateZ(Math.PI / 2), { col: chrome, ink: ink * 0.7 }), s * (W / 2 + (Math.abs(dx) - W / 2) / 2), hy1, z);
      // (a closed shallow cone, its wide face to the front, a grey ring inside it for the bowl: an open lathe faced its
      // culled inside to the lens and drew as a black disc)
      P(b.solid(on, new THREE.CylinderGeometry(rd, 0.026, 0.045, 32).rotateX(Math.PI / 2).rotateY(s * 0.22), { col: "#f2f3f6", ink }), dx, dy, z);
      P(b.solid(on, new THREE.CylinderGeometry(rd * 0.72, rd * 0.72, 0.004, 32).rotateX(Math.PI / 2).rotateY(s * 0.22), { col: "#cfd3da", ink: 0 }), dx + s * 0.005, dy, z + 0.024);
      P(b.solid(on, new THREE.SphereGeometry(0.02, 14, 10), { col: "#ffffff", ink: ink * 0.6 }), dx + s * 0.008, dy, z + 0.034);
    },
  };
};

/** A GARRISON CAP (the US Army's folding side cap, 1944): a long, low tent with a crease along its top, draped over the
 *  crown (each point is set on the head's own shape through toM, so its rim follows the head) and tipped toward the
 *  wearer's right */
export const garrisonCap = (o: { col?: string; tip?: number } = {}): Acc => {
  const col = o.col ?? "#5f5a3d", tip = o.tip ?? 0.26;
  return {
    name: "garrisonCap", slots: [], key: `mmGarrison|${col}|${tip}`,
    build(b) {
      const a = 0.9, bw = 0.23, Hc = 0.34, sink = 0.04, NS = 44, NL = 48;
      const C = new THREE.Vector3(-Math.sin(tip), Math.cos(tip), 0), Tl = new THREE.Vector3(0, 0, 1), Tw = new THREE.Vector3().crossVectors(Tl, C).normalize();
      const pos: number[] = [], idx: number[] = [], v = new THREE.Vector3();
      for (let i = 0; i <= NS; i++) {
        const sl = -a + (2 * a * i) / NS, q = Math.abs(sl) / a;
        const half = bw * Math.sqrt(Math.max(0, 1 - Math.pow(q, 4))), top = Hc * Math.sqrt(Math.max(0, 1 - Math.pow(q, 6)));
        for (let k = 0; k < NL; k++) {
          const w = k / NL;
          let t: number, h: number;
          if (w < 1 / 3) { t = -half + 2 * half * (w * 3); h = -sink; }
          else {
            const side = w < 2 / 3 ? 1 : -1, vv = side > 0 ? (w - 1 / 3) * 3 : 1 - (w - 2 / 3) * 3;
            t = side * half * (1 - vv); h = -sink + (top + sink) * Math.min(1, vv + 0.1 * Math.sin(Math.PI * vv));
          }
          v.copy(C).addScaledVector(Tl, sl).addScaledVector(Tw, t).normalize().multiplyScalar(1 + h);
          b.toM(v);
          pos.push(v.x, v.y, v.z);
        }
      }
      for (let i = 0; i < NS; i++) for (let k = 0; k < NL; k++) {
        const a0 = i * NL + k, a1 = i * NL + ((k + 1) % NL), b0 = a0 + NL, b1 = a1 + NL;
        idx.push(a0, b0, a1, a1, b0, b1);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      // outward faces: the crease's middle vertex must face away from the head's middle, else flip the winding
      const mid = (NS / 2) * NL + Math.round(NL / 2), n = g.attributes.normal as THREE.BufferAttribute, pp = g.attributes.position as THREE.BufferAttribute;
      if (n.getX(mid) * pp.getX(mid) + n.getY(mid) * pp.getY(mid) + n.getZ(mid) * pp.getZ(mid) < 0) {
        const r: number[] = []; for (let j = 0; j < idx.length; j += 3) r.push(idx[j], idx[j + 2], idx[j + 1]);
        g.setIndex(r); g.computeVertexNormals();
      }
      b.solid("head", g, { col, ink: 0.0062 });
    },
  };
};

/** A CIGAR drawn on the face at the corner of the mouth (screen right by default), lit, with a wisp of smoke */
export const cigar = (o: { side?: 1 | -1 } = {}): Acc => {
  const s = o.side ?? 1;
  return {
    name: "cigar", slots: [], key: `mmCigar|${s}`,
    face(f) {
      const U = (x: number, y: number): P2 => [s * x, y], g = f.g;
      f.fill([U(8, 18.4), U(26, 21.8), U(25.3, 25), U(7.5, 21.4)], "#7a4a2a", 0.55);
      f.fill([U(26, 21.8), U(29, 22.4), U(28.3, 25.6), U(25.3, 25)], "#9d9893", 0);
      f.fill([U(29, 22.4), U(30.1, 22.6), U(29.4, 25.8), U(28.3, 25.6)], "#e2622a", 0);
      g.save(); g.strokeStyle = "rgba(210,210,215,0.8)"; g.lineWidth = f.u * 1.1; g.lineCap = "round";
      const a = f.px(s * 30.6, 21.4), c1 = f.px(s * 34, 15), c2 = f.px(s * 28, 10), e = f.px(s * 33, 4);
      g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], e[0], e[1]); g.stroke(); g.restore();
    },
  };
};

/** SLICKED-BACK HAIR: a smooth short shell from the forehead to the top of the ears and the nape, comb lines drawn
 *  back from the front */
export const slick = (o: { col: string; front?: number; name?: string }): Acc => curlMass({
  line: [[0, o.front ?? 40], [-40, 34], [-70, 14], [-95, 6], [-130, -8], [180, -12], [40, 34], [70, 14], [95, 6], [130, -8]],
  th: [[0, 0.07], [90, 0.055], [180, 0.045]], feather: [[0, 4], [90, 2], [180, 5]], top: 1.12, lobes: [{ a: 0, e: 62, w: 34, h: 0.05, spin: 0 }],
  comb: { n: 30 }, col: o.col, light: shade(o.col, 2.1), deep: shade(o.col, 0.55), mark: null, part: null, k: 0.03, round: 1.5, hat: 56, ink: 0.008, name: o.name ?? "slick",
});

/** ELLA'S HAIR: a short crop of close curls, the ears clear */
export const crop = (o: { col: string; light?: string; deep?: string; mark?: string }): Acc => {
  const lobes: { a: number; e: number; w: number; h: number; spin: 1 | -1 }[] = [];
  const rows: [number, number, number][] = [[74, 4, 0.075], [56, 9, 0.088], [38, 13, 0.095], [20, 14, 0.095], [2, 14, 0.088], [-14, 10, 0.08]];
  rows.forEach(([e, n, h], r) => {
    for (let k = 0; k < n; k++) {
      const a = -180 + (360 * (k + (r % 2) * 0.5)) / n, w = Math.min(16, 0.62 * (360 / n) * Math.cos(rad(e)) + 4);
      if (Math.abs(a) < 34 && e < 30) continue;
      lobes.push({ a, e, w, h, spin: (k + r) % 2 ? 1 : -1 });
    }
  });
  return curlMass({
    line: [[0, 36], [-35, 31], [-62, 16], [-80, 4], [-100, 0], [-140, -12], [180, -18], [35, 31], [62, 16], [80, 4], [100, 0], [140, -12]],
    th: [[0, 0.05], [90, 0.05], [180, 0.06]], feather: [[0, 3], [70, 0], [180, 0], [-70, 0]], top: 1.16, lobes, k: 0.012, round: 0.7,
    col: o.col, light: o.light ?? shade(o.col, 1.9), deep: o.deep ?? shade(o.col, 0.6), mark: o.mark ?? shade(o.col, 0.45), part: null, hat: 56, ink: 0.0085, name: "crop",
  });
};

/** small pearl drops at the ears (below the hair, beside the jaw) */
export const earrings = (o: { col?: string } = {}): Acc => ({
  name: "earrings", slots: [], key: `mmEarrings|${o.col ?? ""}`,
  build(b) {
    for (const sx of [-1, 1]) {
      const m = b.solid("head", new THREE.SphereGeometry(b.R * 0.07, 14, 10), { col: o.col ?? "#fbf6ea", ink: 0.004 });
      b.put(m, sx * 0.97, -0.28, 0.08);
    }
  },
});

/** A 1956 PAPER CUP OF COFFEE held in one hand (Maureen brings two): plain white paper that tapers down, one thin band
 *  under the rim, no lid, the coffee showing a little below the rim. hand 0 = the person's right. Sizes in metres.
 *  Held as the rig's own takeaway cup is (rigacc/coffeecup.ts): on the hand's outer side and a little forward, so it
 *  never swings into the hip of a wide build. */
export const paperCup = (o: { hand?: 0 | 1; col?: string; band?: string; coffee?: string } = {}): Acc => {
  const hand = o.hand ?? 0, col = o.col ?? "#fbf8f0", band = o.band ?? "#4f78a8", coffee = o.coffee ?? "#4a2e22";
  return {
    name: "paperCup", slots: [hand ? "hand1" : "hand0"], key: `mmPaperCup|${col}|${band}|${coffee}|${hand}`,
    build(b) {
      const g = b.held(hand, { offset: [hand ? 0.038 : -0.038, -0.05, 0.02] });
      const H = 0.092, rb = 0.023, rt = 0.034, rAt = (y: number) => rb + ((rt - rb) * y) / H, dip = 0.007;
      // the cup: solid paper with a rolled rim and a shallow well at the top (its floor is the coffee's level)
      b.solid(g, turned([[0, 0], [rb, 0], [rt, H], [rt - 0.0035, H], [rt - 0.0045, H - dip], [0, H - dip]], 0.002, 32), { col });
      // the coffee: a thin disc just above the well's floor
      b.solid(g, turned([[0, H - dip + 0.0004], [rt - 0.0047, H - dip + 0.0004], [rt - 0.0047, H - dip + 0.0018], [0, H - dip + 0.0018]], 0.0005, 32), { col: coffee, ink: 0 });
      // the band: a narrow ring standing a hair proud of the paper
      const y0 = H - 0.022, y1 = H - 0.014, gap = 0.0012;
      b.solid(g, turned([[0, y0], [rAt(y0) + gap, y0], [rAt(y1) + gap, y1], [0, y1]], 0.001, 32), { col: band, ink: 0.003 });
    },
  };
};
