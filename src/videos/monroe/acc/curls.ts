// HER CURLS, SCULPTED AS ONE MASS (design v3, 4 Dec 2026). The first two tries (round puffs set round the Romeo crown
// shell) read as a ring of balls under a striped band. A 1950s set is one soft mass whose curls show as rounded lobes
// with grooves between them, so here the hair is ONE solid: a dome over the head whose radius is the soft union of a
// base and its curls (each curl a rounded bump on the ball; a roll when it has two ends), with
//   - a hairline of its own: high at the forehead, down to the jaw at the sides and the nape. Where the hair ends blunt
//     (the curls' ends) the edge rolls under in a half round; where it ends soft (the forehead) it thins out;
//   - curls that hang lower at their middle, so the lower edge is scalloped (dip);
//   - paint made from the same curls: a lit crest and a dark groove for each, a drawn curl line (a "6") on the round
//     ones, a light streak along the rolls, and the parting.
// Its ink hull outlines the mass, and wherever one curl stands in front of another the hull draws the line between
// them, the way curls are drawn.
//   curlMass(o)  the hair (o: MassO). name o.name ?? "curls"
// Head units: the head's radius = 1; x = the person's left, y = up, z = the face side, from the head's centre.
// Azimuth a (deg) from the face, + = the person's left (screen right); elevation e (deg) up from the head's middle.
import * as THREE from "three";
import type { Acc, PartKit, Rig } from "../../group/kit/rig3d";
import { shade } from "../../group/kit/rigacc/shapes";
import { meshOf } from "../../wanbi/acc/envoy";
import { markFreeDepth } from "../../romeo/acc/hair";

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const sm = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const rgb = (col: string) => { const c = new THREE.Color(col); return [c.r * 255, c.g * 255, c.b * 255]; };
const dir = (aDeg: number, eRad: number, out = V()) => { const a = rad(aDeg), ce = Math.cos(eRad); return out.set(ce * Math.sin(a), Math.sin(eRad), ce * Math.cos(a)); };

/** ONE CURL: centred at azimuth a, elevation e (deg); with a1 / e1 it is a roll from (a, e) to (a1, e1). w = its
 *  radius (deg across the ball), h = how far it stands out over the base (head units). spin = which way its drawn curl
 *  turns (+1 / -1; 0 = no curl line), turn = where that line starts (deg round the curl; 0 = toward + azimuth, 90 =
 *  up; default under it). dip = how far (deg) the hairline hangs lower under it (a curl's end at the edge) */
export type Lobe = { a: number; e: number; a1?: number; e1?: number; w: number; h: number; spin?: 1 | -1 | 0; turn?: number; dip?: number; line?: number };
export type MassO = {
  /** the hairline: [azimuth, elevation deg] keys round the head, eased between neighbours */
  line: [number, number][];
  /** the base's thickness (head units) by azimuth, and the dome's radius at the crown (its volume) */
  th: [number, number][]; top: number;
  /** degrees over which the hair thickens from its edge, by azimuth (0 = blunt: the edge rolls under) */
  feather: [number, number][];
  lobes: Lobe[];
  /** the colours (light / deep: the crests and the grooves; mark: the drawn curl lines; null = none; seam: a thin line
   *  where two curls meet and round each curl's foot, drawn in paint where the black ink no longer goes, see
   *  outerInkOnly; null / undefined = none) */
  col: string; light?: string; deep?: string; mark?: string | null; seam?: string | null;
  /** the parting's azimuth (deg; null = none) */
  part?: number | null;
  /** how soft the joins between curls are (head units; default 0.016); round = a curl's profile (1 = a dome with steep
   *  sides, more = softer feet that run into the next: waves) */
  k?: number; round?: number;
  /** the hat flag (deg from the crown): the rig cuts its own painted hair back under it (see romeo hairShell) */
  hat?: number; paint?: "hair" | "cloth"; ink?: number; name?: string;
  /** the part of the mass below this height at the back is drawn at its true depth against the collar (romeo napeY) */
  napeY?: number;
  /** the radius the edge tucks into, by azimuth (default 0.97: inside the skin; a scarf over hair tucks into the hair) */
  skin?: [number, number][];
  /** cloth (a scarf): no curls painted, soft folds that fan out from a knot at this azimuth / elevation instead */
  folds?: { a: number; e: number; n: number };
  /** slicked hair: comb lines from the hairline back over the head, closing in on a point at the nape (pole: azimuth,
   *  elevation deg; default the middle of the back, a little low); no curls painted */
  comb?: { n: number; pole?: [number, number] };
  /** a print of dots (a bandana): their colour, the step between them and their radius (deg on the ball) */
  dots?: { col: string; step: number; r: number };
  /** true = its ink hull also draws the lines inside the mass (where one part stands in front of another); default:
   *  only its outline and its edge (see outerInkOnly) */
  innerInk?: boolean;
};

type Prep = Lobe & { A: THREE.Vector3; B: THREE.Vector3; n: THREE.Vector3 | null; ang: number; wr: number; E: THREE.Vector3; N: THREE.Vector3; e0: number; e1x: number };
const prep = (L: Lobe): Prep => {
  const A = dir(L.a, rad(L.e)), B = dir(L.a1 ?? L.a, rad(L.e1 ?? L.e)), c = V().crossVectors(A, B), s = c.length();
  const E = V(Math.cos(rad(L.a)), 0, -Math.sin(rad(L.a))), N = V().crossVectors(A, E).normalize();
  return { ...L, A, B, n: s > 1e-5 ? c.divideScalar(s) : null, ang: Math.acos(clamp(A.dot(B), -1, 1)), wr: rad(L.w), E, N, e0: Math.min(L.e, L.e1 ?? L.e) - L.w, e1x: Math.max(L.e, L.e1 ?? L.e) + L.w };
};
const Q = V();
/** the angle (rad) from P (a unit vector) to the curl's middle (a point, or the arc of a roll) */
const dist = (L: Prep, P: THREE.Vector3) => {
  if (!L.n) return Math.acos(clamp(P.dot(L.A), -1, 1));
  const s = P.dot(L.n);
  Q.copy(P).addScaledVector(L.n, -s);
  const q = Q.length();
  if (q > 1e-6) {
    Q.divideScalar(q);
    const qa = Math.acos(clamp(Q.dot(L.A), -1, 1)), qb = Math.acos(clamp(Q.dot(L.B), -1, 1));
    if (qa <= L.ang + 1e-6 && qb <= L.ang + 1e-6) return Math.asin(Math.min(1, Math.abs(s)));
  }
  return Math.min(Math.acos(clamp(P.dot(L.A), -1, 1)), Math.acos(clamp(P.dot(L.B), -1, 1)));
};
/** a curl's profile: 1 on its middle line .. 0 at its edge (round, with a steep side: grooves between curls) */
const bump = (x: number, p = 0.6) => (x >= 1 ? 0 : Math.pow(1 - x * x, p));
/** a table round the head (see MassO.line), eased between keys */
const mkTab = (t: [number, number][]) => {
  const p = [...t].sort((x, y) => x[0] - y[0]), n = p.length;
  return (aDeg: number) => {
    if (n === 1) return p[0][1];
    const a = wrap(aDeg);
    let i = -1;
    for (let k = 0; k < n; k++) if (p[k][0] <= a) i = k;
    const [a0, v0] = i === -1 ? [p[n - 1][0] - 360, p[n - 1][1]] : p[i];
    const [a1, v1] = i === -1 ? p[0] : i === n - 1 ? [p[0][0] + 360, p[0][1]] : p[i + 1];
    return lerp(v0, v1, sm((a - a0) / Math.max(1e-6, a1 - a0)));
  };
};
/** the map's height for an elevation (deg), as the Romeo shell's */
const EL0 = -72;
const vOf = (elDeg: number) => clamp((elDeg - EL0) / (90 - EL0), 0, 1);

/** the solved shape of one MassO (shared by the mesh and its paint). hull: the shape its ink hull is drawn from (see
 *  massGeo): the same curls without the steep lip round each one's foot, a dome a little wider instead
 *  (1 - p x^2 >= (1 - x^2)^p for p < 1, so it never dips inside the hair), and softer joins */
const solve = (o: MassO, hull = false) => {
  const lobes = o.lobes.map(prep), line = mkTab(o.line), thT = mkTab(o.th), feaT = mkTab(o.feather), pw = o.round ?? 0.6, skinT = mkTab(o.skin ?? [[0, 0.97]]);
  const k = (o.k ?? 0.016) * (hull ? 1.8 : 1), lip = hull && pw < 1, reach = lip ? 1 / Math.sqrt(pw) : 1;
  const prof = (x: number) => (lip ? Math.max(0, 1 - pw * x * x) : bump(x, pw));
  /** the hairline's elevation (deg) at azimuth a: the line, lower under the curls that hang (dip), and never in the
   *  face's zone (within 64 deg of the face it stays above height 0.22) */
  const edge = (aDeg: number) => {
    let e = line(aDeg);
    for (const L of lobes) {
      if (!L.dip) continue;
      const x = (Math.abs(wrap(aDeg - L.a)) * Math.cos(rad(L.e))) / L.w;
      if (x < 1) e -= L.dip * bump(x);
    }
    // (a floor that eases away past the temple: a hard step there drew a jagged ink line down the hairline)
    const A = Math.abs(wrap(aDeg));
    e = Math.max(e, lerp(15.5, -90, sm((A - 60) / 14)));
    return e;
  };
  /** the radius of the hair's outer surface over the unit vector P at elevation eR (rad), azimuth aDeg */
  const outer = (P: THREE.Vector3, eR: number, aDeg: number) => {
    const th = thT(aDeg), base = 1 + th + (o.top - 1 - th) * Math.pow(Math.max(0, Math.sin(eR)), 1.6);
    let S = 1;
    for (const L of lobes) {
      const m = (reach - 1) * L.wr;
      if (eR < rad(L.e0) - 0.02 - m || eR > rad(L.e1x) + 0.02 + m) continue;
      const d = dist(L, P);
      if (d < L.wr * reach) S += Math.exp((L.h * prof(d / L.wr)) / k) - 1;
    }
    return base + k * Math.log(S);
  };
  return { lobes, edge, outer, feaT, k, pw, skinT };
};

const NC = 360, NR = 56, NROLL = 9;
/** the mesh, and the mesh its ink hull is drawn from: the same grid with the hull's shape (solve(o, true)) and the same
 *  rolled edge. The mesh's own curls have a steep lip round their feet (the grooves); seen edge-on, a lip turns its
 *  back to the camera in thin slivers and its hull drew splinters and dots across the hair (Jay, 4 Dec: "dark parts and
 *  particles on her hair"). The hull's shape has no lips and never dips inside the hair, so the outline round the mass
 *  and the lines where one curl really stands in front of another stay, and the splinters go */
const massGeo = (b: PartKit, o: MassO, low: boolean[]) => {
  const { edge, outer, feaT, skinT } = solve(o), hs = solve(o, true), pos: number[] = [], hpos: number[] = [], uv: number[] = [], idx: number[] = [], v = V(), P = V(), ROWS = NROLL + 1 + NR;
  for (let j = 0; j <= NC; j++) {
    const aDeg = -180 + (360 * j) / NC, a = rad(aDeg), u = j / NC, e0 = rad(edge(aDeg)), F = rad(feaT(aDeg));
    const R0 = (e: number) => outer(dir(aDeg, e, P), e, aDeg), Rh = (e: number) => hs.outer(dir(aDeg, e, P), e, aDeg);
    const at = (e: number, r: number, out: number[]) => { const ce = Math.cos(e); b.toM(v.set(r * ce * Math.sin(a), r * Math.sin(e), r * ce * Math.cos(a))); out.push(v.x, v.y, v.z); };
    const put = (e: number, r: number, rh = r) => {
      at(e, r, pos); at(e, rh, hpos); uv.push(u, vOf((e * 180) / Math.PI));
      low.push(o.napeY !== undefined && Math.abs(aDeg) > 90 && r * Math.sin(e) < o.napeY);
    };
    // the edge rolls under in a half round from inside the skin to the outer surface (a blunt end: the curls' ends;
    // a soft one is a small lip)
    // (the roll's size runs smoothly with the feather: a size that jumped from column to column drew a torn edge)
    const sk = skinT(aDeg), soft = sm(F / rad(6)), rho = Math.max(0.008, ((R0(e0 + rad(3)) - sk) * (1 - soft) + 0.03 * soft) / 2), dE = rho / (sk + rho), ec = e0 + dE, top = sk + 2 * rho;
    for (let i = 0; i <= NROLL; i++) { const ph = -Math.PI / 2 + (Math.PI * i) / NROLL; put(ec - dE * Math.cos(ph), sk + rho + rho * Math.sin(ph)); }
    for (let i = 1; i <= NR; i++) {
      const e = ec + (Math.PI / 2 - ec) * (i / NR), r = R0(e), rh = Math.max(r, Rh(e)), f = F > 1e-3 ? sm((e - ec) / F) : 1;
      put(e, top + (r - top) * f, top + (rh - top) * f);
    }
  }
  for (let j = 0; j < NC; j++) for (let i = 0; i < ROWS - 1; i++) {
    const A0 = j * ROWS + i, B0 = (j + 1) * ROWS + i;
    idx.push(A0, A0 + 1, B0, B0, A0 + 1, B0 + 1);
  }
  // (the normals must point out: checked against the head's middle)
  const g = meshOf(pos, uv, idx), Pp = g.attributes.position, N = g.attributes.normal;
  let s = 0;
  for (let i = 0; i < Pp.count; i += 7) s += Pp.getX(i) * N.getX(i) + Pp.getY(i) * N.getY(i) + Pp.getZ(i) * N.getZ(i);
  if (s >= 0) return { g, h: meshOf(hpos, uv, idx) };
  for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  return { g: meshOf(pos, uv, idx), h: meshOf(hpos, uv, idx) };
};

/** THE PAINT, from the same curls: each curl lit on its crest and dark in its grooves (where it meets another curl or
 *  sinks into the base), a drawn curl line on the round ones, a light streak along the rolls, the base darker toward
 *  the edge, and the parting */
const massMap = (b: PartKit, o: MassO, key: string) => b.tex(2048, 1024, (g) => {
  const W = 2048, H = 1024, { lobes, edge, pw } = solve(o), img = g.createImageData(W, H), P = V();
  const C = rgb(o.col), L0 = rgb(o.light ?? shade(o.col, 1.25)), D = rgb(o.deep ?? shade(o.col, 0.72)), M = o.mark === null ? null : rgb(o.mark ?? shade(o.col, 0.62)), SM = o.seam ? rgb(o.seam) : null;
  const edgeAt = new Float32Array(W);
  for (let x = 0; x < W; x++) edgeAt[x] = edge(-180 + (360 * (x + 0.5)) / W);
  for (let y = 0; y < H; y++) {
    const eDeg = EL0 + (1 - (y + 0.5) / H) * (90 - EL0), eR = rad(eDeg), row = lobes.filter((L) => eDeg >= L.e0 - 2 && eDeg <= L.e1x + 2);
    for (let x = 0; x < W; x++) {
      const aDeg = -180 + (360 * (x + 0.5)) / W;
      dir(aDeg, eR, P);
      let b1 = 0, b2 = 0, L1: Prep | null = null, d1 = 0;
      for (const L of row) {
        const d = dist(L, P);
        if (d >= L.wr) continue;
        const bb = L.h * bump(d / L.wr, pw);
        if (bb > b1) { b2 = b1; b1 = bb; L1 = L; d1 = d; } else if (bb > b2) b2 = bb;
      }
      // the base: darker toward the edge (and under it: the roll's underside)
      const up = sm((eDeg - edgeAt[x]) / 22);
      let dark = 0.26 * (1 - up), lit = 0.22 * sm((eDeg - 30) / 45), mark = 0, seam = 0;
      if (o.folds) { dark *= 1.4; lit = 0.3 * sm((eDeg - 20) / 50); L1 = null; }
      if (o.comb) { lit = 0.34 * sm((eDeg - 10) / 55); L1 = null; }
      if (L1) {
        const t = d1 / L1.wr;
        // grooves: where two curls meet, and round a curl's foot
        const groove = b2 > 0.004 ? 1 - sm((b1 - b2) / 0.026) : 0, foot = sm((t - 0.8) / 0.2);
        dark = Math.max(dark * (1 - 0.6 * (1 - t)), 0.45 * groove, 0.16 * foot);
        // the seam: thin, where two curls meet (their heights cross) and round a curl's foot on the base
        if (SM) seam = Math.max(b2 > 0.004 ? 1 - sm((b1 - b2) / 0.01) : 0, 0.85 * (1 - sm(Math.abs(t - 0.93) / 0.05)) * (b2 > 0.004 ? 0.4 : 1));
        if (!L1.n) {
          // a round curl: the crest lit toward the key (up and to the screen's left: -x); the drawn curl, a "6"
          const lx = P.dot(L1.E) / Math.sin(L1.wr), ly = P.dot(L1.N) / Math.sin(L1.wr);
          lit = Math.max(lit, 0.85 * (1 - sm(Math.hypot(lx + 0.16, ly - 0.22) / 0.55)));
          const spin = L1.spin ?? 1;
          if (spin !== 0 && M) {
            const r = Math.hypot(lx, ly), th = Math.atan2(ly, lx), th0 = rad(L1.turn ?? -90), span = 1.15 * Math.PI;
            const dt = ((((th - th0) * spin) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI), tt = dt / span;
            if (tt <= 1) {
              const rt = lerp(0.66, 0.42, tt), wd = 0.1 * Math.pow(Math.sin(Math.PI * tt), 0.7);
              mark = (1 - sm((Math.abs(r - rt) - wd / 2) / 0.03)) * Math.pow(Math.sin(Math.PI * tt), 0.4);
            }
          }
        } else {
          // a roll: a light streak along its upper side, its underside dark
          const across = Math.asin(clamp(P.dot(L1.n), -1, 1)) / L1.wr, upSide = Math.sign(L1.n.y || 1);
          const s = across * upSide;
          lit = Math.max(lit, 0.95 * (1 - sm(Math.abs(s - 0.3) / 0.3)));
          dark = Math.max(dark, 0.42 * sm((-s - 0.2) / 0.6));
          // a drawn line along its upper side, where the hair above it folds in (the wave's S, read from the front)
          if (L1.line && M) {
            const along = clamp(Math.acos(clamp(Q.copy(P).addScaledVector(L1.n, -P.dot(L1.n)).normalize().dot(L1.A), -1, 1)) / Math.max(1e-4, L1.ang), 0, 1);
            const fade = Math.pow(Math.sin(Math.PI * clamp(along * 1.05, 0, 1)), 0.5);
            mark = Math.max(mark, L1.line * fade * (1 - sm((Math.abs(s - 0.8) - 0.05) / 0.06)));
          }
        }
      }
      const o4 = (y * W + x) * 4;
      for (let c = 0; c < 3; c++) {
        let v = C[c];
        v = lerp(v, D[c], clamp(dark, 0, 1));
        v = lerp(v, L0[c], clamp(lit, 0, 1) * (1 - dark));
        if (M) v = lerp(v, M[c], clamp(mark, 0, 1) * 0.62);
        if (SM) v = lerp(v, SM[c], clamp(seam, 0, 1) * 0.85);
        img.data[o4 + c] = clamp(v, 0, 255);
      }
      img.data[o4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  // cloth: soft folds that fan out from the knot, up over the head, each a darker band with a lit edge beside it
  if (o.folds) {
    const X = (aDeg: number) => ((aDeg + 180) / 360) * W, Y = (eDeg: number) => H * (1 - vOf(eDeg)), F = o.folds;
    g.lineCap = "round";
    for (let i = 0; i < F.n; i++) {
      const u = (i + 0.5) / F.n - 0.5, a1 = F.a + u * 190, e1 = 22 + 46 * (1 - Math.abs(u) * 2) * 0.6;
      for (const dx of [-W, 0, W]) for (const [col, w, al, off] of [[o.deep ?? shade(o.col, 0.72), 14, 0.35, 0], [o.light ?? shade(o.col, 1.2), 8, 0.4, 9]] as const) {
        g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = al;
        const xa = X(F.a) + dx + off, xb = X(wrap(a1)) + (a1 > 180 ? W : a1 < -180 ? -W : 0) + dx + off;
        g.beginPath(); g.moveTo(xa, Y(F.e + 4)); g.quadraticCurveTo((xa + xb) / 2 + u * 120, Y((F.e + e1) / 2 + 6), xb, Y(e1)); g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  // slicked hair: comb lines. Each is a half circle on the ball from the forehead's side of the axis to the nape's,
  // drawn only where it is on the hair, as a dark groove with a lit edge beside it
  if (o.comb) {
    const X = (aDeg: number) => ((aDeg + 180) / 360) * W, Y = (eDeg: number) => H * (1 - vOf(eDeg)), Cm = o.comb;
    const [pa, pe] = Cm.pole ?? [180, -16], Pn = dir(pa, rad(pe)), Qf = Pn.clone().negate();
    const U = V(0, 1, 0).cross(Pn).normalize(), Vv = Pn.clone().cross(U).normalize(), c = V();
    g.lineCap = "round"; g.lineJoin = "round";
    for (let i = 0; i < Cm.n; i++) {
      const phi = ((i + 0.5) / Cm.n) * 2 * Math.PI + 0.07 * Math.sin(i * 2.3), m = U.clone().multiplyScalar(Math.cos(phi)).addScaledVector(Vv, Math.sin(phi));
      const runs: [number, number][][] = [];
      let cur: [number, number][] = [];
      for (let k = 0; k <= 160; k++) {
        const t = (k / 160) * Math.PI;
        c.copy(Qf).multiplyScalar(Math.cos(t)).addScaledVector(m, Math.sin(t));
        const aD = (Math.atan2(c.x, c.z) * 180) / Math.PI, eD = (Math.asin(clamp(c.y, -1, 1)) * 180) / Math.PI;
        const inHair = eD > edge(aD) + 3 && eD < 84;
        if (inHair && cur.length && Math.abs(aD - cur[cur.length - 1][0]) > 180) { runs.push(cur); cur = []; }
        if (inHair) cur.push([aD, eD]); else if (cur.length) { runs.push(cur); cur = []; }
      }
      if (cur.length) runs.push(cur);
      for (const run of runs) {
        if (run.length < 4) continue;
        for (const [col, w, al, off] of [[o.deep ?? shade(o.col, 0.6), 7, 0.5, 0], [o.light ?? shade(o.col, 1.6), 4, 0.42, 6]] as const) {
          g.strokeStyle = col; g.lineWidth = w; g.globalAlpha = al;
          for (const dx of [-W, 0, W]) {
            g.beginPath();
            run.forEach(([aD, eD], j) => { const x = X(aD) + dx + off * Math.cos(rad(eD)), y = Y(eD); if (j) g.lineTo(x, y); else g.moveTo(x, y); });
            g.stroke();
          }
        }
      }
    }
    g.globalAlpha = 1;
  }
  // a print of dots, even on the ball (the step widens toward the crown as the columns close up)
  if (o.dots) {
    const X = (aDeg: number) => ((aDeg + 180) / 360) * W, Y = (eDeg: number) => H * (1 - vOf(eDeg)), Dt = o.dots;
    g.fillStyle = Dt.col; g.globalAlpha = 0.95;
    let row = 0;
    for (let e = EL0 + Dt.step / 2; e < 86; e += Dt.step * 0.87, row++) {
      const da = Dt.step / Math.max(0.2, Math.cos(rad(e))), ry = (Dt.r / (90 - EL0)) * H, rx = (Dt.r / Math.max(0.2, Math.cos(rad(e))) / 360) * W;
      for (let a = -180 + (row % 2) * da / 2; a < 180; a += da) { g.beginPath(); g.ellipse(X(a), Y(e), rx, ry, 0, 0, 7); g.fill(); }
    }
    g.globalAlpha = 1;
  }
  // the parting: a fine dark line from the hairline up toward the crown
  if (o.part !== null && o.part !== undefined) {
    const X = (aDeg: number) => ((aDeg + 180) / 360) * W, Y = (eDeg: number) => H * (1 - vOf(eDeg)), e0 = edge(o.part);
    g.strokeStyle = o.seam ?? shade(o.col, 0.45); g.lineCap = "round"; g.globalAlpha = 0.9;
    // (short, and fading out up the crown: a long thin line there read as a crack)
    for (let i = 0; i < 12; i++) {
      const t0 = i / 12, t1 = (i + 1) / 12, p = (t: number) => [X(o.part! * (1 - 0.1 * t)), Y(e0 + 1 + 13 * t)] as const;
      g.lineWidth = lerp(6, 2, t0); g.globalAlpha = 0.6 * (1 - t0);
      g.beginPath(); g.moveTo(...p(t0)); g.lineTo(...p(t1)); g.stroke();
    }
    g.globalAlpha = 1;
  }
}, key);

/** HER HAIR WITHOUT BLACK LINES INSIDE IT (Jay, 4 Dec: "there are lines in the hair ... rather highlight using
 *  yellow"). The ink hull of a mass drew a line wherever one curl stands in front of another; those lines broke into
 *  splinters and dashes as she turns, and they read as cracks. Now the hull draws only where the pixel is not already
 *  the figure's own head: round the outside of the hair and along its edge over the face (the skin's pixels carry a
 *  bit of their own), never across the hair. The curls are drawn by the paint instead (the gold grooves, massMap).
 *  How: the rig marks every pixel its head parts draw with the figure's id in the stencil (the hair too), and the
 *  hull is drawn after the hair (its material is made after the hair's, the order three.js draws one layer in); the
 *  hull's stencil test becomes "not this id". Call once after the rig built the figure. */
export const outerInkOnly = (r: Rig): number => {
  let n = 0;
  r.group.traverse((o3) => {
    const m = o3 as THREE.Mesh;
    if (!m.isMesh || !m.userData.mmOuterInk) return;
    const sid = (m.material as THREE.Material).stencilRef;
    for (const c of m.children) {
      const h = c as THREE.Mesh;
      if (!h.isMesh || !h.userData.hull || h.userData.depthOnly || Array.isArray(h.material)) continue;
      const hm = h.material as THREE.Material;
      if (!hm.stencilWrite) continue;
      hm.stencilFunc = THREE.NotEqualStencilFunc; hm.stencilRef = sid; hm.stencilFuncMask = 0xff; n++;
    }
  });
  // and the head ball's own line stays off the hair too: where her curls are thin (round the jaw) the ball's outline
  // came up through them as a dark diagonal. The rig's skin hull already skips the skin's own pixels (stencil
  // sid | SKIN_BIT); tested on the id bits alone it skips every pixel of her head, the hair's included, and still
  // draws round her face against everything else
  const pts = (r as unknown as { skinPts?: ArrayLike<number> }).skinPts;
  if (n && pts) r.group.traverse((o3) => {
    const m = o3 as THREE.Mesh;
    if (!m.isMesh || m.userData.hull || m.userData.depthOnly || m.geometry.attributes.position?.array !== pts) return;
    for (const c of m.children) {
      const h = c as THREE.Mesh;
      if (!h.isMesh || !h.userData.hull || h.userData.depthOnly || Array.isArray(h.material)) continue;
      const hm = h.material as THREE.Material;
      if (hm.stencilWrite && hm.stencilFunc === THREE.NotEqualStencilFunc) hm.stencilFuncMask = 0x7f;
    }
  });
  return n;
};

/** THE HAIR (see the head of this file) */
export const curlMass = (o: MassO): Acc => {
  const key = ["mmMass", JSON.stringify(o)].join("|");
  return {
    name: o.name ?? "curls", slots: o.hat ? ["hat", "crown"] : [], key, noHairProps: true,
    ...(o.hat ? { hat: { rim: o.hat, hair: "cut" as const, shade: false } } : {}),
    build(b) {
      const low: boolean[] = [], { g, h } = massGeo(b, o, low), po = { col: "#ffffff", map: massMap(b, o, key), paint: o.paint ?? "hair", ink: o.ink ?? 0.0085 } as const;
      // (PartKit.solid draws geo.userData.hull as the part's ink hull, see massGeo)
      const inked = (q: THREE.BufferGeometry, hq: THREE.BufferGeometry) => { q.userData.hull = () => hq; return q; };
      const solid = (q: THREE.BufferGeometry) => { const m = b.solid("head", q, po); if (!o.innerInk) m.userData.mmOuterInk = true; return m; };
      if (o.napeY === undefined || !g.index) { solid(inked(g, h)); return; }
      const ix = g.index.array, up: number[] = [], dn: number[] = [];
      for (let t = 0; t + 2 < ix.length; t += 3) (low[ix[t]] && low[ix[t + 1]] && low[ix[t + 2]] ? dn : up).push(ix[t], ix[t + 1], ix[t + 2]);
      const part = (src: THREE.BufferGeometry, ids: number[]) => { const q = new THREE.BufferGeometry(); for (const k of Object.keys(src.attributes)) q.setAttribute(k, src.attributes[k]); q.setIndex(ids); return q; };
      solid(inked(part(g, up), part(h, up)));
      if (dn.length) markFreeDepth(solid(inked(part(g, dn), part(h, dn))));
    },
  };
};
