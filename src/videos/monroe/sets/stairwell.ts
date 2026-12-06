// THE STAIRWELL of scene C, dressed for the owner's round 1 notes (6 Dec 2026, note 15: "the stairs, walls, etc"; note
// 14: the door upstairs opens and a voice calls her number and her own name). The flight itself is sets/v8_places.ts
// p4Stairs (the approved still's steps, bulb, sheet and cups); this file is what makes it a place people use:
//   - each wall is ONE painted picture: plaster over an old sage dado that climbs with the stairs, its cap rubbed by
//     hands, cracks from the ceiling, a water stain, the paint chipped along the skirting;
//   - built on the walls: the stringers, a handrail on iron brackets, framed photographs of old productions climbing
//     with the flight, a notice board and a switch with its conduit by the sheet, a row of pegs with coats and a hat by
//     the street door, a pipe under the ceiling;
//   - the steps: worn nosings, scuffed risers, the tread worn pale down the middle and dark in the corners; a mat;
//   - THE DOOR at the top is a real door in a real opening: a panelled leaf on hinges (the set's own number `door`,
//     0 shut .. 1 open, turns it), the hall beyond it (warm light, the heads of the people sitting nearest), a line of
//     light under the leaf while it is shut, and a lamp of its own that pours down the flight as it opens.
import * as THREE from "three";
import { paint, rgba, shade, rng, type G2, type K, type V3, type SetDef } from "./kit";
import { Batch, fitText, INK, mBox, paintToon } from "./dress";
import { NOINK } from "../../../kit/fx/ink";

const TAU = Math.PI * 2;
const pen = (g: G2, w: number, a = 0.8, col = INK) => { g.strokeStyle = rgba(col, a); g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; };
const blot = (g: G2, x: number, y: number, rad: number, col: string, a: number, sy = 1) => {
  g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(-rad, -rad, 2 * rad, 2 * rad); g.restore();
};
const crack = (g: G2, r: () => number, x: number, y: number, len: number, dir: number, w: number) => {
  pen(g, w, 0.55); let cx = x, cy = y, d = dir; g.beginPath(); g.moveTo(cx, cy);
  for (let i = 0; i < 9; i++) { d += (r() - 0.5) * 0.8; cx += Math.cos(d) * len / 9; cy += Math.sin(d) * len / 9; g.lineTo(cx, cy); if (i === 4) { g.stroke(); pen(g, w * 0.6, 0.45); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(d + 1.1) * len * 0.2, cy + Math.sin(d + 1.1) * len * 0.2); g.stroke(); pen(g, w, 0.55); g.beginPath(); g.moveTo(cx, cy); } }
  g.stroke();
};

export type StairDims = { X: number; RISE: number; RUN: number; N: number; H: number; Z0: number; Z1: number };
/** the line of the nosings (the floor at the foot, the flight, the landing) */
const baseY = (D: StairDims, z: number) => (z >= 0 ? 0 : z <= -D.N * D.RUN ? D.N * D.RISE : (-z / D.RUN) * D.RISE);

/** ONE WALL (u along it, v up): `zOf` gives the z of a px column */
const paintWall = (D: StairDims, seed: number, zAt: (u: number) => number) => (g: G2, W: number, H: number) => {
  const r = rng(seed), s = H / D.H, PY = (y: number) => H - y * s, zOf = (x: number) => zAt(x / W);
  g.fillStyle = "#cfc6a8"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 26; i++) blot(g, W * r(), H * r(), W * (0.04 + 0.08 * r()), r() < 0.5 ? "#b8ae90" : "#ddd6bc", 0.4);
  // the ceiling's smoke, a water stain with its tide line
  { const gr = g.createLinearGradient(0, 0, 0, s * 0.7); gr.addColorStop(0, rgba("#7a6e52", 0.34)); gr.addColorStop(1, rgba("#7a6e52", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, s * 0.7); }
  { const x = W * (0.3 + 0.4 * r()), y = s * 0.25; blot(g, x, y, s * 0.55, "#9a8658", 0.4, 0.8); pen(g, s * 0.006, 0.3, "#7a6238"); g.beginPath(); g.ellipse(x, y, s * 0.42, s * 0.3, 0.2, 0.3, 2.9); g.stroke(); g.beginPath(); g.ellipse(x + s * 0.1, y + s * 0.05, s * 0.25, s * 0.2, 0.1, 0.5, 2.6); g.stroke(); }
  // peeled patches: the older green paint, the grey plaster under it, an ink edge on the lit side
  for (let i = 0; i < 5; i++) {
    const x = W * r(), y = PY(1.4 + 1.8 * r()), w = s * (0.22 + 0.25 * r()), h = s * (0.1 + 0.14 * r());
    g.fillStyle = i % 2 ? "#8fa08a" : "#a8a49a"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.6, y - h * 0.4, x + w, y + h * 0.2, x + w * 0.8, y + h); g.bezierCurveTo(x + w * 0.4, y + h * 1.3, x - w * 0.1, y + h * 0.9, x, y); g.fill();
    pen(g, s * 0.005, 0.4); g.stroke();
  }
  // cracks from the ceiling
  for (let i = 0; i < 4; i++) crack(g, r, W * (0.08 + 0.84 * r()), 0, s * (0.5 + 0.7 * r()), Math.PI / 2 + (r() - 0.5) * 0.5, s * 0.007);
  // THE DADO climbs with the stairs: sage paint to a hand above the hip, a dark cap line, the paint chipped
  const top = (x: number) => PY(baseY(D, zOf(x)) + 0.92), cols = 90;
  g.fillStyle = "#84947f"; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= cols; i++) g.lineTo(W * i / cols, top(W * i / cols)); g.lineTo(W, H); g.closePath(); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 30; i++) blot(g, W * r(), H * r(), W * (0.03 + 0.06 * r()), r() < 0.5 ? "#6e7e6a" : "#98a892", 0.4);
  for (let i = 0; i < 40; i++) { const x = W * r(), y = top(x) + s * (0.05 + 0.8 * r()); g.fillStyle = r() < 0.6 ? "#cfc6a8" : "#a8a49a"; g.beginPath(); g.ellipse(x, y, s * (0.01 + 0.03 * r()), s * (0.006 + 0.012 * r()), r() * 3, 0, TAU); g.fill(); }
  // (shoes and bags along the skirting)
  pen(g, s * 0.005, 0.3, "#3a4238"); for (let i = 0; i < 70; i++) { const x = W * r(), y = top(x) + s * (0.62 + 0.26 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * (0.03 + 0.1 * r()), y + s * 0.03 * (r() - 0.5)); g.stroke(); }
  g.restore();
  pen(g, s * 0.03, 1, "#5d6c5a"); g.beginPath(); for (let i = 0; i <= cols; i++) { const x = W * i / cols; if (i) g.lineTo(x, top(x) + s * 0.012); else g.moveTo(x, top(x) + s * 0.012); } g.stroke();
  pen(g, s * 0.008, 0.8); g.beginPath(); for (let i = 0; i <= cols; i++) { const x = W * i / cols; if (i) g.lineTo(x, top(x) - s * 0.004); else g.moveTo(x, top(x) - s * 0.004); } g.stroke();
  // hands along the cap
  for (let i = 0; i < 24; i++) { const x = W * r(); blot(g, x, top(x) - s * 0.06, s * 0.14, "#6a5e44", 0.16, 0.5); }
};
/** a framed photograph of an old production (invented): a stage, two or three players, a caption */
const paintPhoto = (i: number) => (g: G2, W: number, H: number) => {
  const r = rng(300 + i);
  g.fillStyle = "#e9e3d2"; g.fillRect(0, 0, W, H);
  const x0 = W * 0.12, y0 = H * 0.1, w = W * 0.76, h = H * 0.66;
  g.fillStyle = ["#8a8474", "#77756c", "#8f8676"][i % 3]; g.fillRect(x0, y0, w, h);
  g.fillStyle = ["#6a6456", "#5a5850", "#6e6658"][i % 3]; g.fillRect(x0, y0 + h * 0.72, w, h * 0.28);
  g.fillStyle = rgba("#d8d2c0", 0.5); g.beginPath(); g.moveTo(x0 + w * 0.5, y0); g.lineTo(x0 + w * 0.1, y0 + h * 0.75); g.lineTo(x0 + w * 0.9, y0 + h * 0.75); g.closePath(); g.fill();
  g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
  const n = 2 + (i % 2);
  for (let k = 0; k < n; k++) paintToon(g, x0 + w * (0.25 + 0.5 * k / Math.max(1, n - 1)), y0 + h * (0.9 + 0.04 * r()), h * (0.5 + 0.08 * r()), { coat: ["#4a4844", "#6a665e", "#3a3836"][k % 3], hair: "#3a3632", skirt: (k + i) % 2 === 0, walk: 0.2, face: true });
  g.restore();
  pen(g, W * 0.012, 0.8); g.strokeRect(x0, y0, w, h);
  g.fillStyle = "#6a6458"; for (let l = 0; l < 2; l++) g.fillRect(W * (0.24 + 0.06 * l), H * (0.83 + 0.05 * l), W * (0.52 - 0.12 * l), H * 0.014);
};
/** the notice board by the sheet (our own words) */
const paintBoard = (g: G2, W: number, H: number) => {
  const r = rng(52);
  g.fillStyle = "#a8845a"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 400; i++) { g.fillStyle = rgba(r() < 0.5 ? "#8a6840" : "#c09a6a", 0.5); g.fillRect(W * r(), H * r(), 3, 2); }
  const note = (x: number, y: number, w: number, h: number, a: number, col: string, head: string, lines: number, pin: string) => {
    g.save(); g.translate(W * x, H * y); g.rotate(a); g.shadowColor = "rgba(40,25,10,0.4)"; g.shadowBlur = 6; g.shadowOffsetY = 3; g.fillStyle = col; g.fillRect(-W * w / 2, 0, W * w, H * h); g.shadowColor = "transparent";
    pen(g, 2, 0.5); g.strokeRect(-W * w / 2, 0, W * w, H * h);
    fitText(g, head, 0, H * h * 0.2, W * w * 0.86, H * h * 0.2, { col: "#2a2430" });
    g.fillStyle = "#6a6460"; for (let l = 0; l < lines; l++) g.fillRect(-W * w * 0.4, H * h * (0.4 + l * 0.14), W * w * (0.8 - 0.25 * ((l * 3) % 2)), H * 0.012);
    g.fillStyle = pin; g.beginPath(); g.arc(0, H * 0.025, W * 0.018, 0, TAU); g.fill(); pen(g, 1.5, 0.8); g.stroke(); g.restore();
  };
  note(0.27, 0.07, 0.44, 0.42, -0.04, "#efe9d8", "CLASS", 4, "#b9242c");
  note(0.74, 0.1, 0.4, 0.3, 0.06, "#e3d9a8", "TUES · FRI  11 A.M.", 2, "#2e5a9a");
  note(0.3, 0.56, 0.42, 0.34, 0.03, "#d9e0d6", "ROOM TO LET", 3, "#c9a23e");
  note(0.75, 0.48, 0.38, 0.44, -0.05, "#efe9d8", "QUIET ON THE STAIRS", 4, "#2f7a4e");
};
/** THE HALL through the open door, as the stairs see it (from below: the far wall's tall windows, the beams, the work
 *  light, the heads of the people in the nearest chairs) */
const paintHall = (g: G2, W: number, H: number) => {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#f6e2b4"); gr.addColorStop(1, "#fbe9c2"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // beams across the ceiling, the far wall, two tall windows of winter light
  g.fillStyle = "#c9a878"; g.fillRect(0, 0, W, H * 0.2); pen(g, W * 0.006, 0.6); for (const y of [0.06, 0.13, 0.2]) { g.fillStyle = "#8a6a44"; g.fillRect(0, H * (y - 0.018), W, H * 0.036); g.beginPath(); g.moveTo(0, H * (y + 0.018)); g.lineTo(W, H * (y + 0.018)); g.stroke(); }
  for (const x of [0.2, 0.62]) {
    g.fillStyle = "#fffdf2"; g.beginPath(); g.moveTo(W * x, H * 0.82); g.lineTo(W * x, H * 0.42); g.arc(W * (x + 0.09), H * 0.42, W * 0.09, Math.PI, 0); g.lineTo(W * (x + 0.18), H * 0.82); g.closePath(); g.fill(); pen(g, W * 0.008, 0.7, "#8a6a44"); g.stroke();
    g.beginPath(); g.moveTo(W * (x + 0.09), H * 0.33); g.lineTo(W * (x + 0.09), H * 0.82); g.moveTo(W * x, H * 0.56); g.lineTo(W * (x + 0.18), H * 0.56); g.moveTo(W * x, H * 0.7); g.lineTo(W * (x + 0.18), H * 0.7); g.stroke();
  }
  // the work light on its stand, lit
  blot(g, W * 0.5, H * 0.5, W * 0.3, "#fff6d8", 0.9); pen(g, W * 0.008, 0.8, "#3a3430"); g.beginPath(); g.moveTo(W * 0.5, H * 0.52); g.lineTo(W * 0.5, H); g.stroke(); g.fillStyle = "#fffbe8"; g.beginPath(); g.arc(W * 0.5, H * 0.5, W * 0.03, 0, TAU); g.fill(); g.stroke();
  // the nearest row: the backs of heads, hats, a chair back
  const hats = ["#3a3634", "#5a4a3a", "", "#2a2a32", ""], hairs = ["#2a2220", "#5a4030", "#8a6a44", "#3a2a22", "#c9a26a"];
  for (let i = 0; i < 5; i++) {
    const x = W * (0.1 + 0.2 * i), y = H * (0.9 + 0.02 * ((i * 3) % 2)), R = W * 0.07;
    g.fillStyle = ["#5d5a58", "#4a5562", "#7a6a58", "#545e4e", "#6a4a4a"][i]; g.beginPath(); g.roundRect(x - R * 0.9, y + R * 0.7, R * 1.8, R * 3, R * 0.6); g.fill(); pen(g, W * 0.008, 1); g.stroke();
    g.fillStyle = hairs[i]; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.stroke();
    if (hats[i]) { g.fillStyle = hats[i]; g.beginPath(); g.ellipse(x, y - R * 0.5, R * 1.3, R * 0.28, 0, 0, TAU); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - R * 0.7, y - R * 1.3, R * 1.4, R * 0.8, R * 0.2); g.fill(); g.stroke(); }
  }
};
/** the door's face: four pressed panels, old cream paint gone brown at the hand, a notice */
const paintLeaf = (g: G2, W: number, H: number) => {
  const r = rng(71);
  g.fillStyle = "#7a5a3c"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 20; i++) blot(g, W * r(), H * r(), W * (0.1 + 0.2 * r()), r() < 0.5 ? "#5e422a" : "#94704c", 0.3);
  pen(g, W * 0.004, 0.25, "#4a3220"); for (let i = 0; i < 26; i++) { const x = W * r(); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + W * 0.02, H * 0.3, x - W * 0.02, H * 0.7, x + W * 0.01, H); g.stroke(); }
  for (const [x, y, w, h] of [[0.1, 0.06, 0.34, 0.36], [0.56, 0.06, 0.34, 0.36], [0.1, 0.52, 0.34, 0.42], [0.56, 0.52, 0.34, 0.42]]) {
    g.fillStyle = "#6c4e32"; g.fillRect(W * x, H * y, W * w, H * h); pen(g, W * 0.012, 0.8); g.strokeRect(W * x, H * y, W * w, H * h); pen(g, W * 0.006, 0.4, "#a8845c"); g.strokeRect(W * (x + 0.02), H * (y + 0.012), W * (w - 0.04), H * (h - 0.024));
  }
  blot(g, W * 0.14, H * 0.47, W * 0.14, "#3a2818", 0.5, 1.6);
  g.save(); g.translate(W * 0.5, H * 0.445); g.rotate(-0.03); g.fillStyle = "#efe9d8"; g.fillRect(-W * 0.2, 0, W * 0.4, H * 0.07); pen(g, W * 0.005, 0.6); g.strokeRect(-W * 0.2, 0, W * 0.4, H * 0.07); fitText(g, "IN SESSION", 0, H * 0.037, W * 0.34, H * 0.045, { col: "#b9242c" }); g.restore();
  pen(g, W * 0.014, 0.9); g.strokeRect(0, 0, W, H);
};

/** DRESS THE STAIRWELL. Returns the set's own number (`door`) and the place the caller stands. */
export const dressStairwell = (k: K, D: StairDims): { param: NonNullable<SetDef["param"]> } => {
  const { X, RISE, RUN, N } = D, TOPZ = -N * RUN, LY = N * RISE, XI = X - 0.05, LEN = D.Z1 - D.Z0;
  const wood = new Batch(), dark = new Batch(), iron = new Batch(), rail = new Batch();
  const slope = Math.atan2(RISE, RUN), run = Math.hypot(N * RUN, N * RISE);

  // ---- the walls: one picture each (u from the wall's own start: the left wall runs from the street to the top, the
  // right wall from the top to the street)
  const wallL = k.tex(paint(1736, 1008, paintWall(D, 61, (u) => D.Z1 - u * LEN)), 0.95, [1 / LEN, 1 / D.H]);
  const wallR = k.tex(paint(1736, 1008, paintWall(D, 62, (u) => D.Z0 + u * LEN)), 0.95, [1 / LEN, 1 / D.H]);
  k.wall(-X, D.Z1, -X, D.Z0, 0, D.H, wallL, 0.1); k.wall(X, D.Z0, X, D.Z1, 0, D.H, wallR, 0.1);
  // the ceiling: old distemper, a crack, the rose the bulb's cord hangs from
  k.box(2 * X, 0.06, LEN, k.tex(paint(256, 1024, (g, W, H) => {
    const r = rng(9); g.fillStyle = "#b9b094"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) blot(g, W * r(), H * r(), W * (0.2 + 0.4 * r()), r() < 0.5 ? "#9a9076" : "#c9c0a4", 0.4);
    crack(g, r, W * 0.3, H * 0.2, H * 0.3, 1.3, 3); crack(g, r, W * 0.7, H * 0.55, H * 0.25, 1.8, 2.5);
    blot(g, W * 0.5, H * 0.43, W * 0.5, "#6a5e44", 0.4);
  }), 0.95), [0, D.H + 0.02, (D.Z0 + D.Z1) / 2], undefined, { cast: false });
  dark.cyl(0.06, 0.045, 0.03, [0, D.H - 0.025, -1.5]);

  // ---- the stringers along both walls, the skirting at the foot and on the landing
  for (const s of [-1, 1]) {
    wood.box(0.03, 0.3, run + 0.1, [s * (XI - 0.012), LY / 2 + 0.07, TOPZ / 2], [slope, 0, 0]);
    wood.box(0.03, 0.14, D.Z1, [s * (XI - 0.012), 0.07, D.Z1 / 2]).box(0.03, 0.14, 1.0, [s * (XI - 0.012), LY + 0.07, TOPZ - 0.5]);
  }
  // the handrail on the right wall: a round rail on iron brackets, turned down at both ends
  const hy = (z: number) => baseY(D, z) + 0.82, hx = XI - 0.075;
  rail.bar([hx, hy(0.25), 0.25], [hx, hy(TOPZ - 0.1), TOPZ - 0.1], 0.024).ball(0.03, [hx, hy(0.25), 0.25]).ball(0.03, [hx, hy(TOPZ - 0.1), TOPZ - 0.1]);
  for (let z = 0.0; z > TOPZ - 0.05; z -= 0.75) { iron.bar([XI, hy(z) - 0.07, z], [hx, hy(z) - 0.022, z], 0.008).box(0.012, 0.07, 0.04, [XI - 0.006, hy(z) - 0.07, z]); }
  // a pipe under the ceiling, its clips
  iron.bar([-(XI - 0.05), D.H - 0.12, D.Z1 - 0.05], [-(XI - 0.05), D.H - 0.12, D.Z0 + 0.1], 0.016);
  for (let z = D.Z1 - 0.5; z > D.Z0; z -= 1.2) iron.box(0.05, 0.02, 0.03, [-(XI - 0.03), D.H - 0.1, z]);

  // ---- the photographs climbing the left wall with the flight (frames built, pictures painted)
  [-0.95, -1.75, -2.55].forEach((z, i) => {
    const y = baseY(D, z) + 1.52, w = 0.3, h = 0.36, tilt = (i - 1) * 0.02;
    const c = k.card(w, h, paintPhoto(i), [-(XI - 0.022), y, z], { ry: Math.PI / 2, lit: true, ink: true, px: 500 }); c.rotation.z = tilt;
    wood.box(0.03, 0.03, w + 0.05, [-(XI - 0.015), y + h / 2 + 0.01, z], [tilt, 0, 0]).box(0.03, 0.03, w + 0.05, [-(XI - 0.015), y - h / 2 - 0.01, z], [tilt, 0, 0]);
    wood.box(0.03, h + 0.05, 0.03, [-(XI - 0.015), y, z - w / 2 - 0.01], [tilt, 0, 0]).box(0.03, h + 0.05, 0.03, [-(XI - 0.015), y, z + w / 2 + 0.01], [tilt, 0, 0]);
    iron.bar([-(XI - 0.005), y + h / 2 + 0.02, z], [-(XI - 0.005), y + h / 2 + 0.16, z], 0.003);
  });
  // ---- by the sheet: the notice board, the switch and its conduit
  k.card(0.5, 0.38, paintBoard, [-(XI - 0.03), 1.42, 1.38], { ry: Math.PI / 2, lit: true, ink: true, px: 500 });
  for (const [dy, dz, hh, ww] of [[0.2, 0, 0.03, 0.56], [-0.2, 0, 0.03, 0.56], [0, 0.265, 0.43, 0.03], [0, -0.265, 0.43, 0.03]]) wood.box(0.035, hh, ww, [-(XI - 0.018), 1.42 + dy, 1.38 + dz]);
  dark.cyl(0.035, 0.035, 0.03, [-(XI - 0.015), 1.2, 0.9], [0, 0, Math.PI / 2], 14).box(0.03, 0.03, 0.012, [-(XI - 0.035), 1.21, 0.9]);
  iron.bar([-(XI - 0.01), 1.23, 0.9], [-(XI - 0.01), D.H - 0.13, 0.9], 0.007);
  // ---- by the street door, right: a row of pegs, two coats and a hat on them; an umbrella in the corner
  wood.box(0.025, 0.09, 1.0, [XI - 0.013, 1.42, 1.55]);
  for (let i = 0; i < 5; i++) iron.bar([XI - 0.02, 1.42, 1.15 + i * 0.2], [XI - 0.09, 1.45, 1.15 + i * 0.2], 0.008);
  const coat = (z: number, col: string, len: number) => {
    const g = new THREE.CylinderGeometry(0.07, 0.11, len, 10, 1); g.scale(0.5, 1, 1); g.translate(XI - 0.075, 1.4 - len / 2, z);
    k.add(g, k.flat(col), [0, 0, 0], [0, 0, 0]);
    k.box(0.05, 0.05, 0.2, col, [XI - 0.075, 1.4, z], undefined, { r: 0.02 });
  };
  coat(1.35, "#5d5a58", 0.62); coat(1.75, "#6a4a3a", 0.56);
  dark.cyl(0.085, 0.085, 0.012, [XI - 0.09, 1.5, 1.15], [0, 0, 0.5], 14).cyl(0.055, 0.05, 0.06, [XI - 0.095, 1.535, 1.15], [0, 0, 0.5], 14);
  iron.bar([XI - 0.08, 0.02, 2.05], [XI - 0.04, 0.78, 2.1], 0.012); dark.cyl(0.02, 0.02, 0.1, [XI - 0.037, 0.82, 2.104], [0.07, 0, 0.05]);
  // a mat at the foot
  { const c = k.card(0.62, 0.4, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#5a4a38"; g.beginPath(); g.roundRect(2, 2, W - 4, H - 4, 8); g.fill(); pen(g, 3, 0.8); g.stroke(); pen(g, 2, 0.35, "#8a765a"); for (let x = 10; x < W - 6; x += 9) { g.beginPath(); g.moveTo(x, 8); g.lineTo(x, H - 8); g.stroke(); } blot(g, W * 0.5, H * 0.5, W * 0.3, "#2a2018", 0.4, 0.6); }, [0.0, 0.006, 1.55], { lit: true, alpha: true, px: 300 }); c.rotation.set(-Math.PI / 2, 0, 0.04); c.castShadow = false; }

  // ---- the steps: nosings worn pale, risers scuffed, the wear down the middle of each tread
  const noseM = k.flat("#8a6646", 0.7), nose = new Batch();
  const wearT = paint(256, 64, (g, W, H) => {
    g.clearRect(0, 0, W, H);
    const m = g.createLinearGradient(0, 0, W, 0); m.addColorStop(0.14, rgba("#b89468", 0)); m.addColorStop(0.36, rgba("#b89468", 0.55)); m.addColorStop(0.64, rgba("#b89468", 0.55)); m.addColorStop(0.86, rgba("#b89468", 0)); g.fillStyle = m; g.fillRect(0, 0, W, H);
    for (const x of [0, W]) blot(g, x, H * 0.4, W * 0.16, "#241810", 0.6, 1.2);
    const b = g.createLinearGradient(0, 0, 0, H); b.addColorStop(0, rgba("#241810", 0.45)); b.addColorStop(0.35, rgba("#241810", 0)); g.fillStyle = b; g.fillRect(0, 0, W, H);
  });
  const wearM = k.M.paint({ map: wearT, roughness: 0.85, transparent: true, depthWrite: false } as never), wears: THREE.BufferGeometry[] = [];
  const scuffT = paint(256, 64, (g, W, H) => {
    const r = rng(33); g.fillStyle = "#5e4230"; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 16; i++) blot(g, W * r(), H * r(), W * (0.05 + 0.1 * r()), r() < 0.5 ? "#4a3222" : "#735440", 0.5);
    pen(g, 2, 0.35, "#2a1c12"); for (let i = 0; i < 22; i++) { const x = W * (0.2 + 0.6 * r()), y = H * (0.3 + 0.7 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * (0.02 + 0.05 * r()) * (r() < 0.5 ? -1 : 1), y - H * 0.25 * r()); g.stroke(); }
    pen(g, 2.5, 0.5); g.beginPath(); g.moveTo(0, 1.5); g.lineTo(W, 1.5); g.stroke();
  }, true);
  const scuffM = k.tex(scuffT, 0.9, [1 / (2 * X), 1 / RISE]);
  for (let i = 0; i < N; i++) {
    const top = (i + 1) * RISE, zf = -i * RUN;
    nose.box(2 * X - 0.02, 0.036, 0.034, [0, top + 0.002, zf + 0.022]);
    mBox(k, 2 * X - 0.024, RISE - 0.03, 0.012, scuffM, [0, top - RISE / 2 - 0.015, zf + 0.018], undefined, { cast: false });
    wears.push(new THREE.PlaneGeometry(2 * X - 0.04, RUN).rotateX(-Math.PI / 2).translate(0, top + 0.0165, zf - RUN / 2 + 0.01));
  }
  nose.into(k, noseM);
  { const b = new Batch(); b.gs.push(...wears); const me = b.into(k, wearM, { cast: false, noink: true })!; me.renderOrder = 1; }

  // ---- THE DOOR at the top: the wall round its opening, the frame, the leaf on its hinges, the hall beyond
  const DX0 = -0.23, DX1 = 0.47, DH = 1.2, DZ = TOPZ - 1.0;
  const wallT = k.tex(paint(512, 512, paintWall({ ...D, H: 1.3 }, 63, () => 5)), 0.95, [1, 1]);
  k.box(DX0 + X, D.H - LY, 0.1, wallT, [(-X + DX0) / 2, LY + (D.H - LY) / 2, DZ], undefined, { cast: false });
  k.box(X - DX1, D.H - LY, 0.1, wallT, [(DX1 + X) / 2, LY + (D.H - LY) / 2, DZ], undefined, { cast: false });
  if (D.H - LY - DH > 0.005) k.box(DX1 - DX0, D.H - LY - DH, 0.1, wallT, [(DX0 + DX1) / 2, LY + DH + (D.H - LY - DH) / 2, DZ], undefined, { cast: false });
  for (const x of [DX0 - 0.04, DX1 + 0.04]) wood.box(0.08, DH + 0.05, 0.14, [x, LY + DH / 2, DZ + 0.03]);
  wood.box(DX1 - DX0 + 0.16, 0.08, 0.14, [(DX0 + DX1) / 2, LY + DH + 0.04, DZ + 0.03]).box(DX1 - DX0, 0.025, 0.14, [(DX0 + DX1) / 2, LY + 0.012, DZ + 0.03]);
  // the hall beyond (unlit, bright), boxed in so nothing dark shows past the leaf
  k.card(2.6, 2.4, paintHall, [0.1, LY + 1.35, DZ - 1.5], { px: 220 });
  k.box(0.04, 2.6, 1.6, k.glow("#f2d9a6"), [-0.9, LY + 1.2, DZ - 0.8], undefined, { cast: false, noink: true }); k.box(0.04, 2.6, 1.6, k.glow("#f2d9a6"), [1.1, LY + 1.2, DZ - 0.8], undefined, { cast: false, noink: true });
  k.box(2.2, 0.04, 1.6, k.glow("#e6c890"), [0.1, LY - 0.02, DZ - 0.85], undefined, { cast: false, noink: true });
  // the leaf: hinged on the right post, opening into the hall
  const hinge = new THREE.Group(); hinge.position.set(DX1, LY, DZ + 0.02); k.group.add(hinge);
  const leafW = DX1 - DX0 - 0.01;
  { const me = new THREE.Mesh(new THREE.BoxGeometry(leafW, DH - 0.02, 0.04), k.flat("#6c4e32", 0.8)); me.position.set(-leafW / 2, DH / 2, 0); me.castShadow = true; me.receiveShadow = true; hinge.add(me); }
  { const t = paint(350, 600, paintLeaf), m = k.M.paint({ map: t, roughness: 0.85 } as never); const me = new THREE.Mesh(new THREE.PlaneGeometry(leafW, DH - 0.02), m); me.position.set(-leafW / 2, DH / 2, 0.0205); me.receiveShadow = true; hinge.add(me); }
  { const me = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), k.flat("#b8964a", 0.35)); me.position.set(-leafW + 0.07, DH * 0.47, 0.05); hinge.add(me); }
  // the line of light under the leaf and down its edge while it is shut
  const leak = new THREE.Group(); k.group.add(leak);
  { const m = k.glow("#ffe9b8"); for (const [w, h, x, y] of [[leafW, 0.014, (DX0 + DX1) / 2, LY + 0.03], [0.008, DH - 0.06, DX0 + 0.004, LY + DH / 2]]) { const me = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); me.position.set(x, y, DZ + 0.045); me.layers.set(NOINK); leak.add(me); } }
  // the door's own lamp: the hall's light down the flight (a little leaks under the leaf when it is shut)
  const lamp = new THREE.PointLight("#ffd9a0", 0, 5.5, 1.6); lamp.position.set(0.1, LY + 0.75, TOPZ - 0.55); k.group.add(lamp);

  wood.into(k, k.flat("#4e3626", 0.8)); dark.into(k, k.flat("#2e2a2c", 0.6)); iron.into(k, k.flat("#3a3a40", 0.5)); rail.into(k, k.flat("#6a4a30", 0.6));
  const set = (v: number) => { const o = Math.max(0, Math.min(1, v)); hinge.rotation.y = -1.9 * o; leak.visible = o < 0.04; lamp.intensity = 0.5 + 4.2 * o; };
  set(0);
  return { param: (name, v) => { if (name === "door") set(v); } };
};
void shade;
