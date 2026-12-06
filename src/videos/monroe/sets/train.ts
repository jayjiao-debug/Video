// THE CAR of scene B, rebuilt for the owner's round 1 notes on review cut v1 (6 Dec 2026: "the newspaper, window going
// through tunnel, the floor, walls, door, etc the small stuff"; and of her reflection: "make this like a reflection").
// The staging is the approved still's (sets/v8_places.ts p2Subway keeps the figures, the camera, the lamps); this file is
// only the car itself and what goes by outside it:
//   - the walls are built round REAL window and door openings (one painted picture of the whole wall on the pieces:
//     riveted panels, the belt rail, the kick band), with aluminium sashes, latches and dark glass in every opening;
//   - outside each side, from the glass outward: the STATION (a lit tiled platform on a long card: it slides in from
//     ahead when the film says so), the tunnel's LAMPS (they pass over whatever the glass reflects), the steel COLUMNS
//     between the tracks, the tunnel WALL with its cables. All of it scrolls with one number, `ride` (metres run);
//     `stop` is the ride at which the station's near end reaches the corner window;
//   - her reflection is a second figure of her that the shot stands beyond the corner window (shots/segB.ts): the dark
//     pane dims it and keeps the ink pass off it, the lamps pass over it and the station wipes it away, as in a real
//     window at night;
//   - the floor (ribbed lino, the worn path, door plates, litter), the cane benches with their heater grilles, the doors
//     (kick plates, rubber edges, glass), the end door with the next car swaying behind it, the ceiling's panels and
//     vents, a route map, the car's number, the emergency cord.
// The train runs toward -z (the brakes throw everyone down the car), so the world outside goes by toward +z.
import * as THREE from "three";
import { child, paint, rgba, shade, mixc, rng, FONT, type G2, type K, type V3, type SetDef } from "./kit";
import { Batch, fitText, INK, mBox, paintToon } from "./dress";
import { strap, ceilingFan, paintAd } from "./v8_props";
import { NOINK } from "../../../kit/fx/ink";

export const CAR = {
  X: 1.2, Z0: -6, Z1: 3.5, TOP: 2.0,
  /** the windows: sill and head, and each one's run along the car (both sides alike) */
  WY0: 0.89, WY1: 1.51, WIN: [[-5.3, -4.4], [-4.1, -3.2], [-2.95, -2.45], [-1.15, -0.25], [0.05, 0.95], [1.25, 2.15], [2.45, 3.35]] as [number, number][],
  /** the side doors: two leaves that meet at z -1.8 */
  DOOR: [-2.25, -1.35] as [number, number], DOOR_H: 1.86,
  /** where the station's near end is when ride = stop: the far edge of the corner window */
  STATION_Z: -5.3,
};
const { X, Z0, Z1, TOP, WY0, WY1, WIN, DOOR, DOOR_H } = CAR;
const CREAM = "#d9dcc4", GREEN = "#4f6e5c", KICK = "#2f3d36", ALU = "#b9bdc2", DOORC = "#8f998c";
const TAU = Math.PI * 2;
const pen = (g: G2, w: number, a = 0.8, col = INK) => { g.strokeStyle = rgba(col, a); g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; };
const seg = (g: G2, x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };
/** a row of rivets from (x0, y0) to (x1, y1), one every `step` px */
const rivets = (g: G2, x0: number, y0: number, x1: number, y1: number, step: number, r: number, col: string) => {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / step));
  for (let i = 0; i <= n; i++) {
    const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
    g.fillStyle = rgba(shade(col, 0.62), 0.9); g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    g.fillStyle = rgba(shade(col, 1.12), 0.9); g.beginPath(); g.arc(x - r * 0.3, y - r * 0.3, r * 0.45, 0, TAU); g.fill();
  }
};
const blot = (g: G2, x: number, y: number, rad: number, col: string, a: number, sy = 1) => {
  g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(-rad, -rad, 2 * rad, 2 * rad); g.restore();
};
/** word-like dashes of small print between x0 and x1 on the line y (newsprint, notices) */
export const smallPrint = (g: G2, r: () => number, x0: number, x1: number, y: number, h: number, col: string, short = 0) => {
  g.fillStyle = col; let x = x0; const end = x1 - (x1 - x0) * short;
  while (x < end - h) { const w = h * (1.2 + 3.2 * r()); g.fillRect(x, y, Math.min(w, end - x), h); x += w + h * 0.9; }
};

// ------------------------------------------------------------------------------------------------- the paintings
/** ONE PICTURE OF A SIDE WALL (u along the car from Z0 to Z1, v from the floor to TOP): no words (the other wall shows
 *  it mirrored) */
const paintWall = (g: G2, W: number, H: number) => {
  const s = W / (Z1 - Z0), PX = (z: number) => (z - Z0) * s, PY = (y: number) => H - y * s, r = rng(41);
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  // (the cream goes a touch grey toward the belt rail and under the roof: hands and smoke)
  { const gr = g.createLinearGradient(0, PY(1.12), 0, PY(0.85)); gr.addColorStop(0, rgba("#8a8468", 0)); gr.addColorStop(1, rgba("#8a8468", 0.2)); g.fillStyle = gr; g.fillRect(0, PY(1.12), W, PY(0.85) - PY(1.12)); }
  { const gr = g.createLinearGradient(0, PY(TOP), 0, PY(1.78)); gr.addColorStop(0, rgba("#7a7460", 0.22)); gr.addColorStop(1, rgba("#7a7460", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, PY(1.78)); }
  g.fillStyle = GREEN; g.fillRect(0, PY(0.85), W, PY(0.12) - PY(0.85));
  g.fillStyle = KICK; g.fillRect(0, PY(0.12), W, H - PY(0.12));
  for (let i = 0; i < 60; i++) blot(g, W * r(), PY(0.2 + 1.7 * r()), s * (0.08 + 0.2 * r()), r() < 0.5 ? "#ffffff" : "#5a5440", 0.05);
  // the belt rail under the windows, the letterboard seam over them
  pen(g, s * 0.012, 0.75); seg(g, 0, PY(0.85), W, PY(0.85)); pen(g, s * 0.006, 0.4, "#f4f2e2"); seg(g, 0, PY(0.862), W, PY(0.862));
  pen(g, s * 0.007, 0.4); seg(g, 0, PY(1.62), W, PY(1.62)); rivets(g, 0, PY(1.645), W, PY(1.645), s * 0.09, s * 0.0055, CREAM);
  pen(g, s * 0.006, 0.45); seg(g, 0, PY(0.12), W, PY(0.12)); seg(g, 0, PY(0.5), W, PY(0.5)); rivets(g, 0, PY(0.525), W, PY(0.525), s * 0.09, s * 0.0055, GREEN);
  // the panel seams: one between every two openings, riveted both sides
  const cuts = [...WIN, DOOR].sort((a, b) => a[0] - b[0]), seams: number[] = [Z0 + 0.3];
  for (let i = 0; i + 1 < cuts.length; i++) seams.push((cuts[i][1] + cuts[i + 1][0]) / 2);
  for (const z of seams) {
    pen(g, s * 0.007, 0.42); seg(g, PX(z), 0, PX(z), PY(0.12));
    for (const d of [-0.018, 0.018]) { rivets(g, PX(z + d), PY(1.98), PX(z + d), PY(0.9), s * 0.075, s * 0.0055, CREAM); rivets(g, PX(z + d), PY(0.8), PX(z + d), PY(0.16), s * 0.075, s * 0.0055, GREEN); }
  }
  // each opening sits in a shallow shadow; a streak of old rain-rust under its corners
  for (const [a, b] of WIN) {
    pen(g, s * 0.014, 0.28); g.strokeRect(PX(a) - s * 0.012, PY(WY1) - s * 0.012, PX(b) - PX(a) + s * 0.024, PY(WY0) - PY(WY1) + s * 0.024);
    for (const z of [a + 0.03, b - 0.03]) { const gr = g.createLinearGradient(0, PY(WY0), 0, PY(0.86)); gr.addColorStop(0, rgba("#6a5a3a", 0.3)); gr.addColorStop(1, rgba("#6a5a3a", 0)); g.fillStyle = gr; g.fillRect(PX(z) - s * 0.008, PY(WY0), s * 0.016, PY(0.86) - PY(WY0)); }
  }
  // the door posts: bare steel, hand-worn
  for (const z of DOOR) { g.fillStyle = "#9aa096"; g.fillRect(PX(z) - s * 0.05, PY(DOOR_H + 0.02), s * 0.1, PY(0) - PY(DOOR_H + 0.02)); pen(g, s * 0.006, 0.5); g.strokeRect(PX(z) - s * 0.05, PY(DOOR_H + 0.02), s * 0.1, PY(0) - PY(DOOR_H + 0.02)); blot(g, PX(z), PY(1.1), s * 0.09, "#e6e8dc", 0.5, 2.5); }
  // scuffs along the kick band
  pen(g, s * 0.004, 0.25, "#9aa69c"); for (let i = 0; i < 90; i++) { const x = W * r(), y = PY(0.02 + 0.09 * r()); seg(g, x, y, x + s * (0.03 + 0.1 * r()), y + s * 0.01 * (r() - 0.5)); }
};
/** one picture of the two leaves of a side door (u across both, v from the floor to the door's head) */
const paintDoor = (g: G2, W: number, H: number) => {
  const s = W / 0.9, PY = (y: number) => H - y * s, r = rng(7);
  g.fillStyle = DOORC; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) blot(g, W * r(), H * r(), s * (0.08 + 0.12 * r()), r() < 0.5 ? "#ffffff" : "#4a5448", 0.07);
  for (const x0 of [0, 0.45]) {
    const L = x0 * s, wd = 0.45 * s;
    // the pressed panel under the glass, the kick plate, the sash's shadow
    pen(g, s * 0.007, 0.45); g.beginPath(); g.roundRect(L + s * 0.06, PY(0.92), wd - s * 0.12, PY(0.36) - PY(0.92), s * 0.02); g.stroke();
    pen(g, s * 0.004, 0.3, "#e8ecde"); g.beginPath(); g.roundRect(L + s * 0.068, PY(0.912), wd - s * 0.136, PY(0.368) - PY(0.912), s * 0.016); g.stroke();
    g.fillStyle = "#7c817a"; g.fillRect(L, PY(0.3), wd, PY(0) - PY(0.3)); pen(g, s * 0.006, 0.55); seg(g, L, PY(0.3), L + wd, PY(0.3));
    rivets(g, L + s * 0.03, PY(0.27), L + wd - s * 0.03, PY(0.27), s * 0.075, s * 0.006, "#7c817a");
    pen(g, s * 0.003, 0.3, "#c9cdc4"); for (let i = 0; i < 26; i++) { const x = L + wd * r(), y = PY(0.02 + 0.24 * r()); seg(g, x, y, x + s * (0.02 + 0.07 * r()), y - s * 0.03 * r()); }
    pen(g, s * 0.012, 0.3); g.strokeRect(L + s * 0.085 - s * 0.01, PY(1.52) - s * 0.01, wd - s * 0.17 + s * 0.02, PY(1.0) - PY(1.52) + s * 0.02);
    rivets(g, L + s * 0.03, PY(1.8), L + wd - s * 0.03, PY(1.8), s * 0.075, s * 0.006, DOORC);
  }
  // the rubber edges where the leaves meet, a finger pull each
  g.fillStyle = "#1e1c22"; g.fillRect(W / 2 - s * 0.022, 0, s * 0.044, H); pen(g, s * 0.004, 0.5, "#4a4a52"); seg(g, W / 2, 0, W / 2, H);
  for (const d of [-1, 1]) { g.fillStyle = "#3a3e3a"; g.beginPath(); g.roundRect(W / 2 + d * s * 0.075 - s * 0.018, PY(1.02), s * 0.036, s * 0.12, s * 0.018); g.fill(); pen(g, s * 0.005, 0.6); g.stroke(); }
};
/** the floor (x across, z down the canvas from Z0): ribbed lino, the path worn down the middle, grime at the benches,
 *  door plates, seams, a little litter */
const paintFloor = (g: G2, W: number, H: number) => {
  const s = W / (2 * X), PX = (x: number) => (x + X) * s, PY = (z: number) => (z - Z0) * s, r = rng(23);
  g.fillStyle = "#5b5650"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#4a4642"; for (let x = 0; x < W; x += s * 0.03) g.fillRect(x, 0, s * 0.012, H);
  { const gr = g.createLinearGradient(PX(-0.55), 0, PX(0.55), 0); gr.addColorStop(0, rgba("#a89c88", 0)); gr.addColorStop(0.3, rgba("#a89c88", 0.26)); gr.addColorStop(0.7, rgba("#a89c88", 0.26)); gr.addColorStop(1, rgba("#a89c88", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
  for (const sd of [-1, 1]) { const gr = g.createLinearGradient(PX(sd * 0.62), 0, PX(sd * 1.0), 0); gr.addColorStop(0, rgba("#1e1c1c", 0)); gr.addColorStop(1, rgba("#1e1c1c", 0.5)); g.fillStyle = gr; g.fillRect(Math.min(PX(sd * 0.62), PX(sd * 1.2)), 0, s * 0.58, H); }
  for (let i = 0; i < 46; i++) blot(g, W * r(), H * r(), s * (0.05 + 0.16 * r()), r() < 0.6 ? "#2a2626" : "#b8ac98", 0.14, 0.6 + r());
  // seams across, with their screws
  for (let z = Z0 + 1.15; z < Z1; z += 2.4) { pen(g, s * 0.008, 0.6); seg(g, 0, PY(z), W, PY(z)); rivets(g, s * 0.1, PY(z) + s * 0.03, W - s * 0.1, PY(z) + s * 0.03, s * 0.2, s * 0.007, "#5b5650"); }
  // the door plates: diamond steel with a worn yellow edge
  for (const sd of [-1, 1]) {
    const x0 = Math.min(PX(sd * 0.86), PX(sd * X)), wd = s * 0.34, y0 = PY(DOOR[0] - 0.04), hh = s * (DOOR[1] - DOOR[0] + 0.08);
    g.fillStyle = "#84888a"; g.fillRect(x0, y0, wd, hh);
    g.save(); g.beginPath(); g.rect(x0, y0, wd, hh); g.clip(); pen(g, s * 0.004, 0.35, "#3a3e42");
    for (let d = -hh; d < wd + hh; d += s * 0.035) { seg(g, x0 + d, y0, x0 + d + hh, y0 + hh); seg(g, x0 + d, y0 + hh, x0 + d + hh, y0); }
    g.restore();
    pen(g, s * 0.006, 0.6); g.strokeRect(x0, y0, wd, hh);
    g.fillStyle = rgba("#c9a23e", 0.8); g.fillRect(sd > 0 ? x0 - s * 0.04 : x0 + wd, y0, s * 0.04, hh);
    for (let i = 0; i < 9; i++) blot(g, x0 + wd * r(), y0 + hh * r(), s * 0.07, "#d8dcdc", 0.22);
  }
  // litter: a trodden page of a newspaper, two ticket stubs, old gum
  g.save(); g.translate(PX(-0.42), PY(-3.05)); g.rotate(0.5); g.fillStyle = "#cfc8b6"; g.fillRect(-s * 0.15, -s * 0.11, s * 0.3, s * 0.22); pen(g, s * 0.004, 0.5); g.strokeRect(-s * 0.15, -s * 0.11, s * 0.3, s * 0.22);
  g.fillStyle = "#3a3634"; g.fillRect(-s * 0.13, -s * 0.095, s * 0.2, s * 0.022); for (let l = 0; l < 7; l++) smallPrint(g, r, -s * 0.13, s * 0.13, -s * 0.06 + l * s * 0.022, s * 0.007, "#7a7468");
  blot(g, s * 0.03, 0, s * 0.1, "#3a3430", 0.35); g.restore();
  for (const [x, z, a, c] of [[0.5, -2.6, 0.3, "#c8a25a"], [-0.2, -4.9, 1.2, "#d8cfc0"], [0.15, -0.9, 2.0, "#c8a25a"]] as [number, number, number, string][]) { g.save(); g.translate(PX(x), PY(z)); g.rotate(a); g.fillStyle = c; g.fillRect(-s * 0.025, -s * 0.012, s * 0.05, s * 0.024); pen(g, s * 0.003, 0.5); g.strokeRect(-s * 0.025, -s * 0.012, s * 0.05, s * 0.024); g.restore(); }
  for (let i = 0; i < 14; i++) { g.fillStyle = rgba("#262222", 0.55); g.beginPath(); g.ellipse(PX(-0.6 + 1.2 * r()), H * r(), s * (0.008 + 0.01 * r()), s * 0.008, r() * 3, 0, TAU); g.fill(); }
};
/** the ceiling from below (x across, the canvas's top at Z1): riveted panels, two vent strips, soot round the bulbs */
const paintCeiling = (g: G2, W: number, H: number) => {
  const s = W / (2 * X), PX = (x: number) => (x + X) * s, PY = (z: number) => (Z1 - z) * s, r = rng(5);
  g.fillStyle = "#e6e3d2"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 30; i++) blot(g, W * r(), H * r(), s * (0.1 + 0.3 * r()), r() < 0.5 ? "#ffffff" : "#8a8468", 0.07);
  for (let z = Z0 + 0.5; z < Z1; z += 1.2) blot(g, PX(0), PY(z), s * 0.26, "#6a6048", 0.2);
  for (let z = Z0 + 1.1; z < Z1; z += 1.2) { pen(g, s * 0.008, 0.45); seg(g, 0, PY(z), W, PY(z)); rivets(g, s * 0.06, PY(z) + s * 0.025, W - s * 0.06, PY(z) + s * 0.025, s * 0.1, s * 0.007, "#e6e3d2"); }
  for (const sd of [-1, 1]) {
    g.fillStyle = "#b9b6a4"; g.fillRect(PX(sd * 0.34) - s * 0.05, 0, s * 0.1, H); pen(g, s * 0.006, 0.5); seg(g, PX(sd * 0.34) - s * 0.05, 0, PX(sd * 0.34) - s * 0.05, H); seg(g, PX(sd * 0.34) + s * 0.05, 0, PX(sd * 0.34) + s * 0.05, H);
    g.fillStyle = "#3a3a36"; for (let y = 0; y < H; y += s * 0.045) g.fillRect(PX(sd * 0.34) - s * 0.035, y, s * 0.07, s * 0.018);
  }
};
/** the end wall round its door (u across the car, v from the floor to the roof): the same paint as the sides, a fuse
 *  cupboard on the left */
const paintEnd = (g: G2, W: number, H: number) => {
  const s = W / (2 * X), PX = (x: number) => (x + X) * s, PY = (y: number) => H - y * s, r = rng(13);
  g.fillStyle = CREAM; g.fillRect(0, 0, W, H);
  { const gr = g.createLinearGradient(0, PY(1.12), 0, PY(0.85)); gr.addColorStop(0, rgba("#8a8468", 0)); gr.addColorStop(1, rgba("#8a8468", 0.2)); g.fillStyle = gr; g.fillRect(0, PY(1.12), W, PY(0.85) - PY(1.12)); }
  { const gr = g.createLinearGradient(0, 0, 0, PY(1.8)); gr.addColorStop(0, rgba("#7a7460", 0.26)); gr.addColorStop(1, rgba("#7a7460", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, PY(1.8)); }
  g.fillStyle = GREEN; g.fillRect(0, PY(0.85), W, PY(0.12) - PY(0.85)); g.fillStyle = KICK; g.fillRect(0, PY(0.12), W, H - PY(0.12));
  for (let i = 0; i < 24; i++) blot(g, W * r(), H * r(), s * (0.08 + 0.2 * r()), r() < 0.5 ? "#ffffff" : "#5a5440", 0.05);
  pen(g, s * 0.012, 0.75); seg(g, 0, PY(0.85), W, PY(0.85)); pen(g, s * 0.006, 0.45); seg(g, 0, PY(0.12), W, PY(0.12));
  for (const sd of [-1, 1]) for (const x of [0.36, 1.14]) { rivets(g, PX(sd * x), PY(2.1), PX(sd * x), PY(0.9), s * 0.075, s * 0.0055, CREAM); rivets(g, PX(sd * x), PY(0.8), PX(sd * x), PY(0.16), s * 0.075, s * 0.0055, GREEN); }
  rivets(g, 0, PY(1.93), W, PY(1.93), s * 0.09, s * 0.0055, CREAM); pen(g, s * 0.007, 0.4); seg(g, 0, PY(1.9), W, PY(1.9));
  // the fuse cupboard: a pressed door with louvres and a ring pull
  const cx = PX(-0.78), cw = s * 0.52, cy = PY(1.52), ch = PY(0.98) - PY(1.52);
  g.fillStyle = shade(CREAM, 0.95); g.beginPath(); g.roundRect(cx - cw / 2, cy, cw, ch, s * 0.02); g.fill(); pen(g, s * 0.008, 0.6); g.stroke();
  pen(g, s * 0.006, 0.5); for (let i = 0; i < 6; i++) seg(g, cx - cw * 0.3, cy + ch * (0.56 + i * 0.06), cx + cw * 0.3, cy + ch * (0.56 + i * 0.06));
  g.beginPath(); g.arc(cx + cw * 0.34, cy + ch * 0.3, s * 0.018, 0, TAU); g.stroke();
  for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) rivets(g, cx + dx * cw * 0.44, cy + ch * (0.5 + dy * 0.43), cx + dx * cw * 0.44, cy + ch * (0.5 + dy * 0.43), 1, s * 0.006, CREAM);
};
/** the dark glass of a window at night: a veil, a streak of the car's light across it, the ceiling bulbs in it, dust
 *  along the sill */
const paintPane = (g: G2, W: number, H: number) => {
  g.clearRect(0, 0, W, H); g.fillStyle = "rgba(9,12,18,0.54)"; g.fillRect(0, 0, W, H);
  const st = g.createLinearGradient(0, H, W * 0.6, 0); st.addColorStop(0.3, "rgba(205,218,240,0)"); st.addColorStop(0.42, "rgba(205,218,240,0.2)"); st.addColorStop(0.5, "rgba(205,218,240,0.05)"); st.addColorStop(0.56, "rgba(205,218,240,0.15)"); st.addColorStop(0.64, "rgba(205,218,240,0)");
  g.fillStyle = st; g.fillRect(0, 0, W, H);
  for (const x of [0.22, 0.74]) blot(g, W * x, H * 0.08, W * 0.06, "#ffe2a8", 0.4, 0.5);
  const d = g.createLinearGradient(0, H * 0.84, 0, H); d.addColorStop(0, "rgba(150,150,140,0)"); d.addColorStop(1, "rgba(150,150,140,0.2)"); g.fillStyle = d; g.fillRect(0, H * 0.84, W, H * 0.16);
};
/** THE TUNNEL WALL (one period P_WALL metres long, y from -0.3 to 2.3): concrete in the car's own light, cable runs
 *  on brackets, form seams, a refuge niche, a painted marker */
const P_WALL = 12, P_COL = 9.6, P_LIT = 21, Y_OUT0 = 0.6, Y_OUT1 = 1.8;
const paintTunnel = (g: G2, W: number, H: number) => {
  const s = W / P_WALL, PY = (y: number) => H - (y - Y_OUT0) * s, r = rng(91);
  g.fillStyle = "#252a33"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 40; i++) blot(g, W * r(), H * r(), s * (0.2 + 0.5 * r()), r() < 0.5 ? "#0e1014" : "#363e4a", 0.35);
  g.fillStyle = "#14171c"; g.fillRect(0, PY(0.82), W, H);
  for (let z = 0.4; z < P_WALL; z += 3) { pen(g, s * 0.02, 0.6, "#2c313b"); seg(g, z * s, 0, z * s, H); }
  for (const [y, c] of [[1.42, "#414856"], [1.34, "#39404c"], [1.27, "#454d5c"], [1.02, "#333946"]] as [number, string][]) { pen(g, s * 0.022, 1, c); seg(g, 0, PY(y), W, PY(y)); }
  for (let z = 0.9; z < P_WALL; z += 1.5) { g.fillStyle = "#4a5262"; g.fillRect(z * s - s * 0.02, PY(1.46), s * 0.04, PY(1.22) - PY(1.46)); }
  g.fillStyle = "#0b0d11"; g.fillRect(7.1 * s, PY(1.62), s * 0.8, H); pen(g, s * 0.03, 1, "#39404c"); g.strokeRect(7.1 * s, PY(1.62), s * 0.8, H);
  g.fillStyle = "#8f959e"; g.fillRect(4.4 * s, PY(1.2), s * 0.22, s * 0.16); g.fillStyle = "#1f232b"; g.fillRect(4.45 * s, PY(1.16), s * 0.12, s * 0.03); g.fillRect(4.45 * s, PY(1.1), s * 0.08, s * 0.03);
  g.fillStyle = "#6a3030"; g.fillRect(10.3 * s, PY(1.5), s * 0.14, s * 0.2);
};
/** the steel columns between the tracks (cut out; one period P_COL) */
const paintColumns = (g: G2, W: number, H: number) => {
  const s = W / P_COL; g.clearRect(0, 0, W, H);
  for (const z of [0.7, 3.1, 5.3, 7.9]) {
    g.fillStyle = "#0d0f13"; g.fillRect(z * s, 0, s * 0.2, H); g.fillStyle = "#333a46"; g.fillRect(z * s, 0, s * 0.035, H); g.fillStyle = "#1c2028"; g.fillRect(z * s + s * 0.165, 0, s * 0.035, H);
    g.fillStyle = "#454d5a"; for (let y = s * 0.04; y < H; y += s * 0.12) { g.beginPath(); g.arc(z * s + s * 0.1, y, s * 0.012, 0, TAU); g.fill(); }
  }
};
/** the tunnel's lamps (see-through but for the lights; one period P_LIT): bare bulbs in the dark, one blue signal */
const paintLamps = (g: G2, W: number, H: number) => {
  const s = W / P_LIT, PY = (y: number) => H - (y - Y_OUT0) * s; g.clearRect(0, 0, W, H);
  for (const [z, y, col, k] of [[1.6, 1.36, "#ffe7ad", 1], [7.9, 1.4, "#ffe7ad", 0.9], [11.2, 1.22, "#a9d6ff", 0.8], [14.6, 1.38, "#ffe7ad", 1], [19.3, 1.33, "#ffd98a", 0.9]] as [number, number, string, number][]) {
    blot(g, z * s, PY(y), s * 0.42 * k, col, 0.5); blot(g, z * s, PY(y), s * 0.16 * k, col, 0.95); blot(g, z * s, PY(y), s * 0.07 * k, "#ffffff", 1);
    const st = g.createLinearGradient(z * s - s * 0.9, 0, z * s + s * 0.9, 0); st.addColorStop(0, rgba(col, 0)); st.addColorStop(0.5, rgba(col, 0.3)); st.addColorStop(1, rgba(col, 0)); g.fillStyle = st; g.fillRect(z * s - s * 0.9, PY(y) - s * 0.012, s * 1.8, s * 0.024);
  }
};
/** THE STATION as the windows see it (LS metres of platform, y from Y_OUT0 to Y_OUT1): white tile, the name band with
 *  its "42" tablets, green riveted columns, people waiting, a bench, the way out */
const LS = 22;
const paintStation = (g: G2, W: number, H: number, flip: boolean) => {
  const s = W / LS, PY = (y: number) => H - (y - Y_OUT0) * s, r = rng(77);
  g.fillStyle = "#ece6d4"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 50; i++) blot(g, W * r(), H * r(), s * (0.3 + 0.6 * r()), r() < 0.5 ? "#ffffff" : "#b8ae94", 0.12);
  pen(g, 1, 0.22, "#8a8068"); for (let x = 0; x < W; x += s * 0.055) seg(g, x, 0, x, PY(0.93)); for (let y = PY(Y_OUT1); y < PY(0.93); y += s * 0.055) seg(g, 0, y, W, y);
  // the wainscot of darker tile, the platform's edge
  g.fillStyle = "#b9b196"; g.fillRect(0, PY(1.02), W, PY(0.93) - PY(1.02)); pen(g, s * 0.008, 0.5); seg(g, 0, PY(1.02), W, PY(1.02));
  g.fillStyle = "#8d8a82"; g.fillRect(0, PY(0.93), W, H); g.fillStyle = "#c9a23e"; g.fillRect(0, PY(0.93), W, s * 0.02); pen(g, s * 0.008, 0.6); seg(g, 0, PY(0.93), W, PY(0.93));
  // the name band and its tablets
  g.fillStyle = "#2f5a4c"; g.fillRect(0, PY(1.49), W, PY(1.37) - PY(1.49)); pen(g, s * 0.008, 0.6); seg(g, 0, PY(1.49), W, PY(1.49)); seg(g, 0, PY(1.37), W, PY(1.37));
  g.fillStyle = "#e8e2cf"; for (let x = 0; x < W; x += s * 0.11) g.fillRect(x, PY(1.39), s * 0.035, s * 0.02);
  const word = (t: string, x: number, y: number, mw: number, size: number, col: string) => { g.save(); g.translate(x, y); if (flip) g.scale(-1, 1); fitText(g, t, 0, 0, mw, size, { col }); g.restore(); };
  for (let z = 2.2; z < LS; z += 4.4) {
    g.fillStyle = "#1c1c22"; g.fillRect(z * s - s * 0.3, PY(1.5), s * 0.6, PY(1.2) - PY(1.5)); pen(g, s * 0.012, 0.9, "#e8e2cf"); g.strokeRect(z * s - s * 0.27, PY(1.47), s * 0.54, PY(1.23) - PY(1.47));
    word("42", z * s, (PY(1.5) + PY(1.2)) / 2, s * 0.46, s * 0.22, "#f2ecd9");
  }
  // the way out, a bench, a scale
  g.fillStyle = "#1f3a32"; g.fillRect(13.0 * s, PY(1.3), s * 0.7, s * 0.16); pen(g, s * 0.008, 0.7); g.strokeRect(13.0 * s, PY(1.3), s * 0.7, s * 0.16); word("EXIT", 13.35 * s, PY(1.3) + s * 0.085, s * 0.6, s * 0.12, "#f2ecd9");
  for (const z of [6.4, 17.2]) { g.fillStyle = "#7a5a3a"; g.fillRect(z * s, PY(1.08), s * 0.9, s * 0.035); g.fillRect(z * s, PY(1.0), s * 0.9, s * 0.03); pen(g, s * 0.006, 0.7); g.strokeRect(z * s, PY(1.08), s * 0.9, s * 0.035); g.fillStyle = "#3a3634"; for (const d of [0.06, 0.82]) g.fillRect((z + d) * s, PY(1.0), s * 0.025, s * 0.07); }
  // people waiting (small: the platform is across the track bed)
  const coats = ["#5d5a58", "#4a5562", "#7a6a58", "#545e4e", "#8a5a4a", "#2f4a5a", "#6a4a5a"], hats = ["#3a3634", "#5a4a3a", "#2a2a32"], hairs = ["#2a2220", "#5a4030", "#8a6a44"];
  for (const z of [1.2, 3.4, 4.1, 7.9, 9.3, 9.9, 11.6, 14.9, 16.0, 18.9, 20.6]) {
    const woman = r() < 0.4;
    g.save(); g.translate(z * s, 0); if (flip) g.scale(-1, 1);
    paintToon(g, 0, PY(0.925), s * (0.4 + 0.05 * r()), { coat: coats[Math.floor(r() * coats.length)], hat: !woman && r() < 0.7 ? hats[Math.floor(r() * hats.length)] : undefined, hair: hairs[Math.floor(r() * hairs.length)], back: r() < 0.25, skirt: woman, walk: 0.3 * r(), face: true });
    g.restore();
  }
  // the columns at the platform's edge: riveted green steel, a number plate each
  for (let z = 0.9; z < LS; z += 2.3) {
    g.fillStyle = "#2c4a40"; g.fillRect(z * s - s * 0.06, 0, s * 0.12, H); g.fillStyle = "#3f6456"; g.fillRect(z * s - s * 0.06, 0, s * 0.03, H); pen(g, s * 0.008, 0.8); seg(g, z * s - s * 0.06, 0, z * s - s * 0.06, H); seg(g, z * s + s * 0.06, 0, z * s + s * 0.06, H);
    g.fillStyle = "#1c1c22"; g.fillRect(z * s - s * 0.05, PY(1.34), s * 0.1, s * 0.1); word("42", z * s, PY(1.34) + s * 0.052, s * 0.085, s * 0.07, "#f2ecd9");
  }
};
/** the next car through the end door's glass: its own end door and, past it, the lit car going away */
const paintNextCar = (g: G2, W: number, H: number) => {
  g.fillStyle = "#16171c"; g.fillRect(0, 0, W, H);
  const cx = W / 2, x0 = W * 0.17, x1 = W * 0.83, y0 = H * 0.12, y1 = H * 0.86;
  g.fillStyle = "#cfd0b8"; g.fillRect(x0, y0, x1 - x0, y1 - y0);
  g.fillStyle = "#e4e1cf"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y0); g.lineTo(cx + W * 0.1, H * 0.34); g.lineTo(cx - W * 0.1, H * 0.34); g.closePath(); g.fill();
  g.fillStyle = "#456052"; g.beginPath(); g.moveTo(x0, H * 0.6); g.lineTo(cx - W * 0.1, H * 0.5); g.lineTo(cx - W * 0.1, H * 0.62); g.lineTo(x0, y1); g.closePath(); g.fill(); g.beginPath(); g.moveTo(x1, H * 0.6); g.lineTo(cx + W * 0.1, H * 0.5); g.lineTo(cx + W * 0.1, H * 0.62); g.lineTo(x1, y1); g.closePath(); g.fill();
  g.fillStyle = "#57524c"; g.beginPath(); g.moveTo(x0, y1); g.lineTo(cx - W * 0.1, H * 0.62); g.lineTo(cx + W * 0.1, H * 0.62); g.lineTo(x1, y1); g.closePath(); g.fill();
  g.fillStyle = "#8f998c"; g.fillRect(cx - W * 0.1, H * 0.34, W * 0.2, H * 0.28); g.fillStyle = "#16171c"; g.fillRect(cx - W * 0.055, H * 0.38, W * 0.11, H * 0.11);
  for (const [k, y] of [[0.12, 0.2], [0.42, 0.27], [0.7, 0.315]] as [number, number][]) blot(g, cx, H * y, W * (0.09 - 0.05 * k), "#fff2c8", 1);
  pen(g, W * 0.012, 1, "#5a3a2a"); for (const sd of [-1, 1]) for (const k of [0.15, 0.4, 0.62]) { const x = cx + sd * W * (0.27 - 0.17 * k), y = H * (0.22 + 0.12 * k); seg(g, x, y, x, y + H * (0.12 - 0.06 * k)); g.beginPath(); g.arc(x, y + H * (0.15 - 0.075 * k), W * (0.03 - 0.014 * k), 0, TAU); g.stroke(); }
  // heads of the people in it
  for (const [x, y, rr, c] of [[0.3, 0.6, 0.075, "#5d5a58"], [0.69, 0.57, 0.06, "#4a5562"], [0.42, 0.52, 0.04, "#7a6a58"]] as [number, number, number, string][]) {
    g.fillStyle = c; g.beginPath(); g.roundRect(W * (x - rr * 0.9), H * y + W * rr * 0.6, W * rr * 1.8, H * 0.3, W * rr * 0.7); g.fill(); pen(g, W * 0.012, 1); g.stroke();
    g.fillStyle = "#f8f3ea"; g.beginPath(); g.arc(W * x, H * y, W * rr, 0, TAU); g.fill(); g.stroke(); g.fillStyle = "#3a3634"; g.beginPath(); g.ellipse(W * x, H * y - W * rr * 0.62, W * rr * 1.2, W * rr * 0.3, 0, 0, TAU); g.fill(); g.stroke();
  }
  pen(g, W * 0.03, 1, "#2a2c30"); g.strokeRect(x0, y0, x1 - x0, y1 - y0);
};
/** the route map by the end door (invented lines, our own words) */
const paintMap = (g: G2, W: number, H: number) => {
  g.fillStyle = "#efe9d8"; g.fillRect(0, 0, W, H); pen(g, W * 0.012, 0.9); g.strokeRect(W * 0.01, H * 0.01, W * 0.98, H * 0.98);
  g.fillStyle = "#2a2430"; fitText(g, "SUBWAY ROUTES", W / 2, H * 0.1, W * 0.8, H * 0.1, { col: "#2a2430" });
  g.fillStyle = "#bcd3d6"; g.beginPath(); g.moveTo(W * 0.7, H * 0.18); g.bezierCurveTo(W * 0.62, H * 0.45, W * 0.86, H * 0.6, W * 0.74, H * 0.96); g.lineTo(W * 0.97, H * 0.96); g.lineTo(W * 0.97, H * 0.18); g.closePath(); g.fill();
  const lines: [string, [number, number][]][] = [["#c8152f", [[0.08, 0.3], [0.3, 0.32], [0.48, 0.5], [0.6, 0.86]]], ["#2e5a9a", [[0.14, 0.9], [0.22, 0.6], [0.4, 0.42], [0.66, 0.3], [0.9, 0.26]]], ["#2f7a4e", [[0.06, 0.6], [0.3, 0.7], [0.52, 0.72], [0.9, 0.56]]], ["#e08a2e", [[0.34, 0.2], [0.36, 0.48], [0.3, 0.92]]]];
  for (const [c, pts] of lines) {
    pen(g, W * 0.018, 1, c); g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(W * x, H * y) : g.moveTo(W * x, H * y))); g.stroke();
    for (const [x, y] of pts) { g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(W * x, H * y, W * 0.016, 0, TAU); g.fill(); pen(g, W * 0.006, 1); g.stroke(); }
  }
  const r = rng(3); for (let i = 0; i < 9; i++) smallPrint(g, r, W * (0.06 + 0.1 * (i % 3)), W * (0.2 + 0.1 * (i % 3)), H * (0.4 + 0.055 * i), H * 0.012, "#6a6460");
};

// --------------------------------------------------------------------------------------------------- the build
/** a vertical quad at x from z0 to z1 (u0 at z0, u1 at z1), y0 to y1 */
const quadX = (x: number, z0: number, z1: number, y0: number, y1: number, u0: number, u1: number) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute([x, y0, z0, x, y0, z1, x, y1, z1, x, y1, z0], 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([-Math.sign(x), 0, 0, -Math.sign(x), 0, 0, -Math.sign(x), 0, 0, -Math.sign(x), 0, 0], 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, 0, u1, 0, u1, 1, u0, 1], 2));
  g.setIndex([0, 1, 2, 0, 2, 3]);
  return g;
};
/** a box whose paint is a picture laid on a plane: uv from each corner's place (u along `ua`, v up) */
const pictureBox = (w: number, h: number, d: number, at: V3, uv: (x: number, y: number, z: number) => [number, number]) => {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(at[0], at[1], at[2]);
  const p = g.attributes.position as THREE.BufferAttribute, t = g.attributes.uv as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const [u, v] = uv(p.getX(i), p.getY(i), p.getZ(i)); t.setXY(i, u, v); }
  return g;
};

/** THE CAR. `hold` = the hands that hold a strap (those straps hang down to the hand). Returns the lamps and the
 *  set's own numbers (SetDef.param: ride, stop). */
export const trainCar = (k: K, hold: V3[]): { lamps: NonNullable<SetDef["lamps"]>; param: NonNullable<SetDef["param"]> } => {
  const basic = (t: THREE.Texture, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ map: t, side: THREE.DoubleSide, ...o });
  const chromeM = k.flat("#c9ccd2", 0.3), aluM = k.flat(ALU, 0.4);
  const LEN = Z1 - Z0;

  // ---- the floor and the ceiling
  k.floor(-X, X, Z0, Z1, k.tex(paint(576, 2280, paintFloor), 0.8, [1 / (2 * X), 1 / LEN]));
  { const g = new THREE.PlaneGeometry(2 * X, LEN).rotateX(Math.PI / 2).translate(0, TOP + 0.174, (Z0 + Z1) / 2); k.add(g, k.tex(paint(480, 1900, paintCeiling), 0.95), [0, 0, 0], [0, 0, 0], { cast: false }); }
  k.box(2 * X + 0.2, 0.05, LEN, "#e6e3d2", [0, TOP + 0.2, (Z0 + Z1) / 2], undefined, { cast: false });

  // ---- the side walls round their openings, the doors, the glass
  const wallM = k.tex(paint(3990, 840, paintWall), 0.9), doorM = k.tex(paint(378, 782, paintDoor), 0.7);
  const paneM = basic(paint(256, 176, paintPane), { transparent: true, depthWrite: true, side: THREE.FrontSide });
  const walls = new Batch(), doors = new Batch(), sash = new Batch(), chrome = new Batch(), dark = new Batch(), panes: THREE.BufferGeometry[] = [];
  const wuv = (_x: number, y: number, z: number): [number, number] => [(z - Z0) / LEN, y / TOP];
  const duv = (_x: number, y: number, z: number): [number, number] => [(z - DOOR[0]) / (DOOR[1] - DOOR[0]), y / DOOR_H];
  const pane = (s: number, z0: number, z1: number, y0: number, y1: number) => { const g = new THREE.PlaneGeometry(z1 - z0, y1 - y0).rotateY(-s * Math.PI / 2).translate(s * (X + 0.0), (y0 + y1) / 2, (z0 + z1) / 2); panes.push(g); };
  for (const s of [-1, 1]) {
    const piece = (z0: number, z1: number, y0: number, y1: number) => walls.gs.push(pictureBox(0.08, y1 - y0, z1 - z0, [s * X, (y0 + y1) / 2, (z0 + z1) / 2], wuv));
    for (const [a, b] of [[Z0, DOOR[0]], [DOOR[1], Z1]]) { piece(a, b, 0, WY0); piece(a, b, WY1, TOP); }
    piece(DOOR[0], DOOR[1], DOOR_H, TOP);
    const cuts = [...WIN, DOOR].sort((p, q) => p[0] - q[0]); let z = Z0;
    for (const [a, b] of cuts) { if (a > z) piece(z, a, WY0, WY1); z = b; }
    if (z < Z1) piece(z, Z1, WY0, WY1);
    for (const [a, b] of WIN) {
      // the sash: an aluminium frame proud of the wall, a vent bar across the top third, a latch on the sill
      const xi = s * (X - 0.052), mid = (a + b) / 2;
      sash.box(0.03, 0.034, b - a + 0.068, [xi, WY0 - 0.017, mid]).box(0.03, 0.034, b - a + 0.068, [xi, WY1 + 0.017, mid]);
      sash.box(0.03, WY1 - WY0, 0.034, [xi, (WY0 + WY1) / 2, a - 0.017]).box(0.03, WY1 - WY0, 0.034, [xi, (WY0 + WY1) / 2, b + 0.017]);
      sash.box(0.02, 0.022, b - a, [s * (X - 0.03), 1.365, mid]);
      sash.box(0.03, 0.03, 0.07, [s * (X - 0.062), WY0 + 0.012, mid]).box(0.016, 0.05, 0.02, [s * (X - 0.074), WY0 + 0.04, mid]);
      pane(s, a, b, WY0, WY1);
    }
    // the two leaves: each a frame round its glass, set back in the wall
    for (const [a, b] of [[DOOR[0], -1.8], [-1.8, DOOR[1]]]) {
      const leaf = (z0: number, z1: number, y0: number, y1: number) => doors.gs.push(pictureBox(0.04, y1 - y0, z1 - z0, [s * X, (y0 + y1) / 2, (z0 + z1) / 2], duv));
      leaf(a, b, 0, 1.0); leaf(a, b, 1.52, DOOR_H); leaf(a, a + 0.085, 1.0, 1.52); leaf(b - 0.085, b, 1.0, 1.52);
      pane(s, a + 0.085, b - 0.085, 1.0, 1.52);
      sash.box(0.012, 0.02, b - a - 0.15, [s * (X - 0.024), 0.995, (a + b) / 2]).box(0.012, 0.02, b - a - 0.15, [s * (X - 0.024), 1.525, (a + b) / 2]);
    }
    // the door's engine box over it, the grab bars by it
    dark.box(0.07, 0.11, DOOR[1] - DOOR[0] + 0.16, [s * (X - 0.075), DOOR_H + 0.07, -1.8]);
    for (const z0 of [DOOR[0] - 0.1, DOOR[1] + 0.1]) { chrome.bar([s * (X - 0.1), 0.92, z0], [s * (X - 0.1), 1.5, z0], 0.014); chrome.box(0.06, 0.03, 0.03, [s * (X - 0.07), 0.92, z0]).box(0.06, 0.03, 0.03, [s * (X - 0.07), 1.5, z0]); }
    // the rails that hold the advertising cards, and the cards
    chrome.box(0.012, 0.014, LEN, [s * (X - 0.085), 1.665, (Z0 + Z1) / 2]).box(0.012, 0.014, LEN, [s * (X - 0.085), 1.935, (Z0 + Z1) / 2]);
    for (let i = 0, z0 = Z0 + 0.5; z0 < Z1 - 0.5; z0 += 0.85, i++) k.card(0.78, 0.24, (g, W, H) => paintAd(g, W, H, i + (s > 0 ? 3 : 0)), [s * (X - 0.1), 1.8, z0 + 0.4], { ry: -s * Math.PI / 2, lit: true, ink: true, px: 420 });
    // the cove up to the ceiling
    k.box(0.5, 0.06, LEN, "#e0ddca", [s * (X - 0.2), TOP + 0.08, (Z0 + Z1) / 2], [0, 0, s * 0.5], { cast: false });
    // the long benches: cane seats in their frames, a heater grille under each, an end screen at the doors
    const caneT = paint(256, 256, (g, W, H) => {
      g.fillStyle = "#c9a45e"; g.fillRect(0, 0, W, H); pen(g, 2.2, 0.55, "#9a7840");
      for (let i = -H; i < W + H; i += 11) { seg(g, i, 0, i + H, H); seg(g, i, H, i + H, 0); }
      g.fillStyle = "#b08a4c"; for (let x = 5; x < W; x += 11) for (let y = 5; y < H; y += 11) g.fillRect(x - 1.5, y - 1.5, 3, 3);
      pen(g, 14, 1, "#8f6c36"); g.strokeRect(0, 0, W, H); pen(g, 2.5, 0.7); g.strokeRect(8, 8, W - 16, H - 16);
    }, true);
    const cane = k.tex(caneT, 0.9, [1 / 0.44, 1 / 0.44]);
    const grilleT = paint(256, 160, (g, W, H) => {
      g.fillStyle = "#3a4a40"; g.fillRect(0, 0, W, H); pen(g, 3, 0.6); g.strokeRect(0, 0, W, H);
      g.fillStyle = "#1c2420"; g.beginPath(); g.roundRect(W * 0.14, H * 0.24, W * 0.72, H * 0.5, 6); g.fill(); pen(g, 2.5, 0.8); g.stroke();
      g.fillStyle = "#56685c"; for (let y = H * 0.3; y < H * 0.7; y += 11) g.fillRect(W * 0.17, y, W * 0.66, 5);
      rivets(g, W * 0.06, H * 0.12, W * 0.94, H * 0.12, W * 0.22, 3, "#3a4a40"); rivets(g, W * 0.06, H * 0.88, W * 0.94, H * 0.88, W * 0.22, 3, "#3a4a40");
    }, true);
    const grille = k.tex(grilleT, 0.9, [1 / 0.6, 1 / 0.38]);
    for (const [za, zb] of [[Z0 + 0.25, -2.3], [-1.3, Z1]] as [number, number][]) {
      mBox(k, 0.42, 0.06, zb - za, cane, [s * (X - 0.27), 0.42, (za + zb) / 2]);
      mBox(k, 0.08, 0.42, zb - za, cane, [s * (X - 0.08), 0.68, (za + zb) / 2], [0, 0, -s * 0.12]);
      mBox(k, 0.36, 0.38, zb - za, grille, [s * (X - 0.27), 0.19, (za + zb) / 2], undefined, { cast: false });
      chrome.box(0.02, 0.02, zb - za, [s * (X - 0.475), 0.44, (za + zb) / 2]);
    }
    for (const z0 of [-2.3, -1.3]) { dark.box(0.46, 0.86, 0.03, [s * (X - 0.27), 0.5, z0]); chrome.box(0.47, 0.025, 0.04, [s * (X - 0.27), 0.94, z0]); }
    // the rail with its straps
    chrome.bar([s * 0.5, 1.66, Z0 + 0.2], [s * 0.5, 1.66, Z1], 0.018);
    for (let z0 = Z0 + 0.45; z0 < Z1; z0 += 0.34) if (!hold.some(([hx, , hz]) => Math.abs(hx - s * 0.5) < 0.2 && Math.abs(hz - z0) < 0.17)) strap(child(k, [s * 0.5, 1.4, z0]), 0.15);
    for (const [hx, hy, hz] of hold) if (Math.abs(hx - s * 0.5) < 0.2) strap(child(k, [s * 0.5, hy - 0.07, hz]), 1.66 - hy - 0.05);
    for (let z0 = Z0 + 0.6; z0 < Z1; z0 += 1.9) chrome.bar([s * 0.5, 1.66, z0], [s * 0.5, TOP + 0.17, z0], 0.01);
  }
  walls.into(k, wallM, { cast: false }); doors.into(k, doorM, { cast: false });

  // ---- the end wall, its door, the next car behind the glass
  const endM = k.tex(paint(1008, 924, paintEnd), 0.9), HT = TOP + 0.2;
  const euv = (x: number, y: number): [number, number] => [(x + X) / (2 * X), y / HT];
  const end = new Batch();
  for (const [x0, x1, y0, y1] of [[-X, -0.31, 0, HT], [0.31, X, 0, HT], [-0.31, 0.31, DOOR_H, HT]]) end.gs.push(pictureBox(x1 - x0, y1 - y0, 0.08, [(x0 + x1) / 2, (y0 + y1) / 2, Z0], euv));
  end.into(k, endM, { cast: false });
  const leaf = new Batch(), ez = Z0 + 0.03;
  leaf.box(0.62, 1.02, 0.04, [0, 0.51, ez]).box(0.62, DOOR_H - 1.58, 0.04, [0, (1.58 + DOOR_H) / 2, ez]).box(0.13, 0.56, 0.04, [-0.245, 1.3, ez]).box(0.13, 0.56, 0.04, [0.245, 1.3, ez]);
  leaf.into(k, k.flat(DOORC, 0.6), { cast: false });
  { const g = new THREE.PlaneGeometry(0.36, 0.56).translate(0, 1.3, ez); panes.push(g); }
  k.box(0.6, 0.26, 0.012, k.flat("#7c817a", 0.5), [0, 0.15, ez + 0.024], undefined, { cast: false });
  sash.box(0.4, 0.022, 0.014, [0, 1.01, ez + 0.024]).box(0.4, 0.022, 0.014, [0, 1.59, ez + 0.024]).box(0.022, 0.6, 0.014, [-0.19, 1.3, ez + 0.024]).box(0.022, 0.6, 0.014, [0.19, 1.3, ez + 0.024]);
  chrome.box(0.05, 0.14, 0.03, [0.25, 0.95, ez + 0.035]).bar([0.25, 0.9, ez + 0.06], [0.25, 1.0, ez + 0.06], 0.012);
  for (const y of [0.3, 1.6]) dark.box(0.03, 0.12, 0.02, [-0.3, y, ez + 0.03]);
  const next = k.card(0.66, 0.9, paintNextCar, [0, 1.32, Z0 - 0.3], { px: 420 });
  k.card(0.55, 0.14, (g, W, H) => { g.fillStyle = "#f2efe4"; g.fillRect(0, 0, W, H); pen(g, H * 0.07, 0.9); g.strokeRect(H * 0.04, H * 0.04, W - H * 0.08, H * 0.92); fitText(g, "NO SMOKING", W / 2, H * 0.54, W * 0.86, H * 0.56, { col: "#b9242c" }); }, [-0.78, 1.72, Z0 + 0.046], { lit: true, ink: true, px: 500 });
  k.card(0.5, 0.42, paintMap, [0.76, 1.36, Z0 + 0.046], { lit: true, ink: true, px: 500 });
  k.card(0.24, 0.085, (g, W, H) => { g.fillStyle = "#24352e"; g.fillRect(0, 0, W, H); pen(g, H * 0.08, 0.9, "#d9c9a0"); g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H * 0.84); fitText(g, "6512", W / 2, H * 0.54, W * 0.7, H * 0.66, { col: "#e6d9b4" }); }, [0, 1.955, Z0 + 0.046], { lit: true, ink: true, px: 600 });
  // the emergency cord: a red handle on a cord from the roof, its notice
  dark.bar([1.0, 1.52, Z0 + 0.09], [1.0, HT - 0.03, Z0 + 0.09], 0.005);
  k.box(0.05, 0.1, 0.03, k.flat("#b9242c", 0.5), [1.0, 1.48, Z0 + 0.09], undefined, { r: 0.012 });
  k.card(0.2, 0.06, (g, W, H) => { g.fillStyle = "#b9242c"; g.fillRect(0, 0, W, H); fitText(g, "EMERGENCY", W / 2, H * 0.54, W * 0.88, H * 0.6, { col: "#f6efe0" }); }, [1.0, 1.66, Z0 + 0.046], { lit: true, ink: true, px: 600 });

  // ---- the poles, the fans, the bulbs
  for (let z = Z0 + 1.3; z < Z1; z += 2.3) for (const s of [-1, 1]) chrome.cyl(0.022, 0.022, TOP + 0.2, [s * 0.62, (TOP + 0.2) / 2, z], undefined, 12);
  for (let z = Z0 + 1.6; z < Z1; z += 2.4) ceilingFan(child(k, [0, TOP + 0.18, z]));
  const lamps: NonNullable<SetDef["lamps"]> = [];
  for (let z = Z0 + 0.5; z < Z1; z += 1.2) { dark.cyl(0.03, 0.03, 0.05, [0, TOP + 0.15, z]); k.ball(0.045, k.glow("#fff2d0"), [0, TOP + 0.09, z]); if (z > -5.8 && z < 1) lamps.push({ at: [0, TOP - 0.05, z], col: "#ffe2b0", k: 1.4, dist: 2.6 }); }
  sash.into(k, aluM); chrome.into(k, chromeM); dark.into(k, k.flat("#3a4a40", 0.7));

  // ---- what goes by outside: the tunnel wall, the columns, the lamps; the station; the glass over it all
  const wallT = paint(1200, 120, paintTunnel, true), colT = paint(768, 96, paintColumns, true), litT = paint(1260, 72, paintLamps, true);
  const ZA = Z0 - 2.5, ZB = Z1 + 2;
  const out = (x: number, t: THREE.Texture, P: number, m: THREE.Material, order = 0) => {
    for (const s of [-1, 1]) { const me = k.add(quadX(s * x, ZA, ZB, Y_OUT0, Y_OUT1, ZA / P, ZB / P), m, [0, 0, 0], [0, 0, 0], { cast: false, noink: true }); me.receiveShadow = false; me.renderOrder = order; }
    void t;
  };
  out(2.2, wallT, P_WALL, basic(wallT));
  out(1.9, colT, P_COL, basic(colT, { alphaTest: 0.5 }));
  out(1.27, litT, P_LIT, basic(litT, { transparent: true, depthWrite: false }), 8);
  const station = new THREE.Group(); station.visible = false; k.group.add(station);
  for (const s of [-1, 1]) {
    const m = basic(paint(4400, 240, (g, W, H) => paintStation(g, W, H, s < 0)), { toneMapped: false });
    const me = new THREE.Mesh(quadX(s * (X - 0.01), -LS, 0, Y_OUT0, Y_OUT1, s > 0 ? 0 : 1, s > 0 ? 1 : 0), m); me.layers.set(NOINK); station.add(me);
  }
  { const b = new Batch(); b.gs.push(...panes); const me = b.into(k, paneM, { cast: false })!; me.receiveShadow = false; me.renderOrder = 10; }

  let ride = 0, stop = 1e6;
  const upd = () => {
    wallT.offset.x = -ride / P_WALL; colT.offset.x = -ride / P_COL; litT.offset.x = -ride / P_LIT;
    const edge = CAR.STATION_Z + (ride - stop);
    station.visible = edge > Z0 - 1; station.position.z = edge;
    next.position.x = 0.014 * Math.sin(ride * 0.83) + 0.006 * Math.sin(ride * 2.1);
  };
  upd();
  return { lamps, param: (name, v) => { if (name === "ride") ride = v; else if (name === "stop") stop = v; else return; upd(); } };
};
void mixc; void FONT;
