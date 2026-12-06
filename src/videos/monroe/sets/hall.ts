// THE HALL of scene D, dressed for the owner's round 1 notes (6 Dec 2026, note 17: "the back ground can be more
// detailed, everything looking coherent ... such as the desks, people, wall, door etc."; note 18: "Door clipping and
// jittering"). The room itself is sets/v8_places.ts p5Hall (its size, where the table, the chairs, the flat and the
// work light stand: the film's staging depends on them); this file is what the lens sees in it:
//   - the END WALL is one painted picture: plaster gone grey with smoke, a boarded dado with its cap rail, the old
//     chancel arch plastered over (the room was a church), a picture rail, a clock, the day's scenes chalked on a
//     blackboard, a pipe, cracks; and the room's one rule on a card hung from the rail;
//   - the FLOOR is boards with joints, nails, knots and scuffs, and a rehearsal room's tape marks on the playing area;
//   - the FLAT is a stage flat: scenic canvas painted as a waterfront saloon's wall (a dado, faded stripes, a ship in a
//     frame, scuffs), a door frame, and a panelled leaf on a pin that stands IN FRONT of the frame, so the open leaf
//     lies clear of the post and of the canvas (v1's leaf turned inside the post: it clipped, and it shimmered);
//   - the TABLE has an apron, square legs and a drawer, and the rings of old glasses on its top;
//   - the CHAIRS are wooden folding chairs with two slats in the back and stretchers (all of them one mesh);
//   - the PEOPLE in the painted rows are drawn at the cast's own size and in its own way (a round head with an ink
//     line, hair or a hat seen from behind, a collar, the coat's back), one to a chair;
//   - enamel shades hang down the middle of the room.
import * as THREE from "three";
import { paint, rgba, shade, mixc, rng, child, type G2, type K, type V3 } from "./kit";
import { Batch, fitText, INK, decal } from "./dress";

const TAU = Math.PI * 2;
const pen = (g: G2, w: number, a = 0.85, col = INK) => { g.strokeStyle = rgba(col, a); g.lineWidth = w; g.lineCap = "round"; g.lineJoin = "round"; };
const blot = (g: G2, x: number, y: number, rad: number, col: string, a: number, sy = 1) => {
  g.save(); g.translate(x, y); g.scale(1, sy); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rad); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); g.fillStyle = gr; g.fillRect(-rad, -rad, 2 * rad, 2 * rad); g.restore();
};
const crack = (g: G2, r: () => number, x: number, y: number, len: number, dir: number, w: number) => {
  pen(g, w, 0.5); let cx = x, cy = y, d = dir; g.beginPath(); g.moveTo(cx, cy);
  for (let i = 0; i < 9; i++) { d += (r() - 0.5) * 0.8; cx += Math.cos(d) * len / 9; cy += Math.sin(d) * len / 9; g.lineTo(cx, cy); }
  g.stroke();
};

// ============================================================================================================ floor
/** boards 14 cm wide running across the room: 2.64 m x 1.4 m of them (the picture repeats) */
const paintBoards = (g: G2, W: number, H: number) => {
  const r = rng(51), n = 10, bh = H / n;
  for (let i = 0; i < n; i++) {
    const y = i * bh;
    g.fillStyle = mixc("#9a7450", r() < 0.5 ? "#80603e" : "#ad8a62", 0.42 * r()); g.fillRect(0, y, W, bh + 1);
    pen(g, 1, 0.15, "#5a3c22");
    for (let j = 0; j < 6; j++) { const yy = y + bh * (0.12 + 0.76 * r()), w1 = bh * 0.1 * (r() - 0.5), w2 = bh * 0.1 * (r() - 0.5); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(W * 0.33, yy + w1, W * 0.66, yy + w2, W, yy); g.stroke(); }
    // an end joint, two nails each side of it; a knot now and then
    const x = W * (0.08 + 0.84 * r());
    pen(g, 2, 0.6); g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + bh); g.stroke();
    g.fillStyle = rgba("#2a2018", 0.7); for (const dx of [-8, 8]) for (const dy of [0.25, 0.75]) { g.beginPath(); g.arc(x + dx, y + bh * dy, 1.9, 0, TAU); g.fill(); }
    if (r() < 0.35) { const kx = W * (0.1 + 0.8 * r()), ky = y + bh * (0.3 + 0.4 * r()); g.fillStyle = rgba("#5a3c22", 0.5); g.beginPath(); g.ellipse(kx, ky, bh * 0.2, bh * 0.12, 0, 0, TAU); g.fill(); pen(g, 1, 0.3, "#3a2414"); g.beginPath(); g.ellipse(kx, ky, bh * 0.34, bh * 0.2, 0, 0, TAU); g.stroke(); }
  }
  pen(g, 2.2, 0.6); for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(0, i * bh); g.lineTo(W, i * bh); g.stroke(); }
  for (let i = 0; i < 46; i++) { const x = W * (0.04 + 0.92 * r()), y = H * (0.04 + 0.92 * r()); pen(g, 1 + 2 * r(), 0.08 + 0.1 * r(), r() < 0.7 ? "#ead8b8" : "#4a3220"); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * 0.03 * (r() - 0.5), y + H * 0.08 * (r() - 0.5)); g.stroke(); }
};
export const hallFloor = (k: K) => k.tex(paint(1024, 544, paintBoards, true), 0.82, [1 / 2.64, 1 / 1.4]);

// ========================================================================================================= end wall
/** the end wall, 8 m x 4.6 m (x -4..4, y 0..4.6), as one picture */
const paintEndWall = (g: G2, W: number, H: number) => {
  const r = rng(52), s = W / 8, X = (x: number) => (x + 4) * s, Y = (y: number) => H - y * s;
  g.fillStyle = "#b7ac94"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 44; i++) blot(g, W * r(), H * r(), s * (0.3 + 0.8 * r()), r() < 0.5 ? "#a39880" : "#c8bfa8", 0.33);
  { const gr = g.createLinearGradient(0, 0, 0, s * 1.5); gr.addColorStop(0, rgba("#5e523e", 0.42)); gr.addColorStop(1, rgba("#5e523e", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, s * 1.5); }
  // the old chancel arch, plastered over: paler, the brick showing through, its edge a crack
  {
    const cx = X(-0.35), half = s * 1.55, spring = Y(2.95), top = Y(4.3), base = Y(1.15);
    const path = () => { g.beginPath(); g.moveTo(cx - half, base); g.lineTo(cx - half, spring); g.quadraticCurveTo(cx - half * 0.95, top + s * 0.3, cx, top); g.quadraticCurveTo(cx + half * 0.95, top + s * 0.3, cx + half, spring); g.lineTo(cx + half, base); g.closePath(); };
    path(); g.fillStyle = rgba("#cbc2ac", 0.6); g.fill();
    g.save(); path(); g.clip(); pen(g, Math.max(1, s * 0.005), 0.11, "#7a6048");
    for (let y = 1.2, row = 0; y < 4.3; y += 0.09, row++) { g.beginPath(); g.moveTo(cx - half, Y(y)); g.lineTo(cx + half, Y(y)); g.stroke(); for (let x = -half + (row % 2) * s * 0.11; x < half; x += s * 0.22) { g.beginPath(); g.moveTo(cx + x, Y(y)); g.lineTo(cx + x, Y(y + 0.09)); g.stroke(); } }
    g.restore();
    pen(g, s * 0.014, 0.4, "#6a5e48"); path(); g.stroke();
    g.save(); g.translate(s * 0.012, s * 0.012); pen(g, s * 0.006, 0.35, "#e2dac6"); path(); g.stroke(); g.restore();
  }
  crack(g, r, X(1.9), 0, s * 1.3, 1.4, s * 0.008); crack(g, r, X(-2.9), 0, s * 1.0, 1.7, s * 0.007); crack(g, r, X(3.2), Y(2.2), s * 0.8, 0.4, s * 0.006);
  // the picture rail
  g.fillStyle = "#6e5e46"; g.fillRect(0, Y(3.55), W, s * 0.055); pen(g, s * 0.008, 0.8); for (const y of [3.55, 3.495]) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  g.fillStyle = rgba(INK, 0.14); g.fillRect(0, Y(3.495), W, s * 0.05);
  // a pipe, floor to ceiling, on its brackets
  { const x = X(-2.42), w = s * 0.07; g.fillStyle = rgba(INK, 0.16); g.fillRect(x + w * 0.9, 0, w * 0.7, H); g.fillStyle = "#a59c86"; g.fillRect(x, 0, w, H); g.fillStyle = rgba("#e6dfcc", 0.5); g.fillRect(x + w * 0.2, 0, w * 0.2, H); pen(g, s * 0.008, 0.8); for (const xx of [x, x + w]) { g.beginPath(); g.moveTo(xx, 0); g.lineTo(xx, H); g.stroke(); } for (const y of [0.9, 2.2, 3.6]) { g.fillStyle = "#857c68"; g.fillRect(x - w * 0.35, Y(y), w * 1.7, s * 0.05); g.strokeRect(x - w * 0.35, Y(y), w * 1.7, s * 0.05); } }
  // the dado: boards under a cap rail, a skirting; chairs and boots have been at it
  g.fillStyle = "#5c5646"; g.fillRect(0, Y(1.15), W, s * 1.15);
  for (let i = 0; i < 30; i++) blot(g, W * r(), Y(1.1 * r()), s * (0.15 + 0.3 * r()), r() < 0.5 ? "#474236" : "#72695a", 0.32);
  pen(g, Math.max(1, s * 0.006), 0.42); for (let x = -4; x < 4; x += 0.115) { g.beginPath(); g.moveTo(X(x), Y(1.1)); g.lineTo(X(x), H); g.stroke(); }
  g.fillStyle = "#7a6e58"; g.fillRect(0, Y(1.2), W, s * 0.07); pen(g, s * 0.008, 0.85); for (const y of [1.2, 1.13]) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  g.fillStyle = rgba(INK, 0.16); g.fillRect(0, Y(1.13), W, s * 0.05);
  g.fillStyle = "#4a4438"; g.fillRect(0, Y(0.2), W, s * 0.2); pen(g, s * 0.008, 0.8); g.beginPath(); g.moveTo(0, Y(0.2)); g.lineTo(W, Y(0.2)); g.stroke();
  for (let i = 0; i < 60; i++) { pen(g, s * (0.004 + 0.007 * r()), 0.25 + 0.3 * r(), r() < 0.6 ? "#c9c2a8" : "#2a2a24"); const x = W * r(), y = Y(0.05 + 0.5 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.14 * (r() - 0.5), y + s * 0.03 * (r() - 0.5)); g.stroke(); }
  // THE RULE, on a card hung from the rail by its cord
  {
    const x0 = X(-1.12), x1 = X(0.42), y0 = Y(3.36), y1 = Y(2.96), mx = (x0 + x1) / 2;
    pen(g, s * 0.008, 0.75, "#4a4034"); for (const x of [x0 + s * 0.22, x1 - s * 0.22]) { g.beginPath(); g.moveTo(x, y0); g.lineTo(mx, Y(3.5)); g.stroke(); }
    g.fillStyle = "#3a342c"; g.beginPath(); g.arc(mx, Y(3.5), s * 0.016, 0, TAU); g.fill();
    g.fillStyle = rgba(INK, 0.22); g.fillRect(x0 + s * 0.03, y0 + s * 0.045, x1 - x0, y1 - y0);
    g.fillStyle = "#ece4cc"; g.fillRect(x0, y0, x1 - x0, y1 - y0); blot(g, x0 + (x1 - x0) * 0.8, y1, s * 0.3, "#b9a67c", 0.3);
    pen(g, s * 0.016, 0.9); g.strokeRect(x0, y0, x1 - x0, y1 - y0); pen(g, s * 0.006, 0.6); g.strokeRect(x0 + s * 0.035, y0 + s * 0.035, x1 - x0 - s * 0.07, y1 - y0 - s * 0.07);
    fitText(g, "NO APPLAUSE", mx, (y0 + y1) / 2 - s * 0.035, (x1 - x0) * 0.84, s * 0.21, { col: "#2a2420" });
    fitText(g, "WORK IN PROGRESS", mx, y1 - s * 0.085, (x1 - x0) * 0.5, s * 0.06, { col: "#8a3a2a", weight: "700" });
  }
  // the clock: twenty to twelve (the session is at eleven)
  {
    const cx = X(1.02), cy = Y(2.95), R = s * 0.2;
    blot(g, cx + R * 0.15, cy + R * 0.25, R * 1.5, INK, 0.25);
    g.fillStyle = "#5e4630"; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.fill(); pen(g, s * 0.012, 0.9); g.stroke();
    g.fillStyle = "#efe9d6"; g.beginPath(); g.arc(cx, cy, R * 0.8, 0, TAU); g.fill(); pen(g, s * 0.007, 0.8); g.stroke();
    pen(g, s * 0.008, 0.85); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.62, cy + Math.sin(a) * R * 0.62); g.lineTo(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72); g.stroke(); }
    const hand = (deg: number, len: number, w: number) => { const a = (deg - 90) * Math.PI / 180; pen(g, w, 0.95); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * len, cy + Math.sin(a) * len); g.stroke(); };
    hand(350, R * 0.4, s * 0.016); hand(240, R * 0.6, s * 0.011);
  }
  // the day's scenes, in chalk
  {
    const x0 = X(0.62), x1 = X(1.5), y0 = Y(2.24), y1 = Y(1.34), w = x1 - x0;
    g.fillStyle = rgba(INK, 0.22); g.fillRect(x0 + s * 0.03, y0 + s * 0.04, w, y1 - y0);
    g.fillStyle = "#6a5238"; g.fillRect(x0, y0, w, y1 - y0); pen(g, s * 0.012, 0.9); g.strokeRect(x0, y0, w, y1 - y0);
    g.fillStyle = "#2e3a34"; g.fillRect(x0 + s * 0.05, y0 + s * 0.05, w - s * 0.1, y1 - y0 - s * 0.13); pen(g, s * 0.006, 0.7); g.strokeRect(x0 + s * 0.05, y0 + s * 0.05, w - s * 0.1, y1 - y0 - s * 0.13);
    for (let i = 0; i < 7; i++) blot(g, x0 + w * (0.15 + 0.7 * r()), y0 + (y1 - y0) * (0.15 + 0.6 * r()), s * 0.16, "#aab4ac", 0.16);
    const chalk = "#e6e6da"; fitText(g, "TODAY", x0 + w * 0.5, y0 + s * 0.15, w * 0.4, s * 0.085, { col: chalk, weight: "700" });
    pen(g, s * 0.006, 0.8, chalk); g.beginPath(); g.moveTo(x0 + w * 0.3, y0 + s * 0.21); g.lineTo(x0 + w * 0.7, y0 + s * 0.2); g.stroke();
    fitText(g, "1. THE SEAGULL", x0 + s * 0.1, y0 + s * 0.34, w * 0.76, s * 0.075, { col: chalk, weight: "700", align: "left" });
    fitText(g, "2. ANNA CHRISTIE", x0 + s * 0.1, y0 + s * 0.5, w * 0.76, s * 0.075, { col: chalk, weight: "700", align: "left" });
    fitText(g, "quiet on the stairs!", x0 + s * 0.1, y0 + s * 0.67, w * 0.6, s * 0.05, { col: rgba(chalk, 0.75), weight: "500", align: "left", italic: true });
    g.fillStyle = "#7a6248"; g.fillRect(x0 - s * 0.02, y1 - s * 0.05, w + s * 0.04, s * 0.05); pen(g, s * 0.008, 0.85); g.strokeRect(x0 - s * 0.02, y1 - s * 0.05, w + s * 0.04, s * 0.05);
    g.fillStyle = "#f2f2ea"; g.fillRect(x0 + w * 0.2, y1 - s * 0.075, s * 0.07, s * 0.025); g.fillRect(x0 + w * 0.5, y1 - s * 0.075, s * 0.04, s * 0.025);
  }
};

// =========================================================================================================== the flat
/** the canvas of the flat in metres: x -1.2..1.2, y 0..2.3 (s = px a metre): a waterfront saloon's wall */
const paintFlat = (g: G2, s: number) => {
  const W = 2.4 * s, H = 2.3 * s, r = rng(57), X = (x: number) => (x + 1.2) * s, Y = (y: number) => H - y * s;
  g.fillStyle = "#c4b99e"; g.fillRect(0, 0, W, H);
  for (let x = -1.2; x < 1.2; x += 0.12) { g.fillStyle = rgba("#a89878", 0.5); g.fillRect(X(x), 0, s * 0.045, H); g.fillStyle = rgba("#8a7450", 0.4); g.fillRect(X(x) + s * 0.075, 0, Math.max(1, s * 0.008), H); }
  for (let i = 0; i < 26; i++) blot(g, W * r(), H * 0.6 * r(), s * (0.15 + 0.3 * r()), r() < 0.6 ? "#9a8a68" : "#d8ceb6", 0.3);
  { const gr = g.createLinearGradient(0, 0, 0, s * 0.6); gr.addColorStop(0, rgba("#6a5a3c", 0.42)); gr.addColorStop(1, rgba("#6a5a3c", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, s * 0.6); }
  // the dado: boards in bottle green under a rail, a skirting
  g.fillStyle = "#4e5a48"; g.fillRect(0, Y(0.92), W, s * 0.92);
  for (let i = 0; i < 18; i++) blot(g, W * r(), Y(0.9 * r()), s * (0.1 + 0.2 * r()), r() < 0.5 ? "#38423a" : "#66705c", 0.35);
  pen(g, Math.max(1, s * 0.006), 0.45); for (let x = -1.2; x < 1.2; x += 0.1) { g.beginPath(); g.moveTo(X(x), Y(0.9)); g.lineTo(X(x), H); g.stroke(); }
  g.fillStyle = "#6a5a40"; g.fillRect(0, Y(0.97), W, s * 0.06); pen(g, s * 0.008, 0.85); for (const y of [0.97, 0.91]) { g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); g.stroke(); }
  g.fillStyle = rgba(INK, 0.16); g.fillRect(0, Y(0.91), W, s * 0.04);
  g.fillStyle = "#3e4638"; g.fillRect(0, Y(0.14), W, s * 0.14); pen(g, s * 0.008, 0.8); g.beginPath(); g.moveTo(0, Y(0.14)); g.lineTo(W, Y(0.14)); g.stroke();
  for (let i = 0; i < 30; i++) { pen(g, s * (0.004 + 0.006 * r()), 0.3 + 0.3 * r(), r() < 0.6 ? "#c9c2a8" : "#2a2e26"); const x = W * r(), y = Y(0.02 + 0.32 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * 0.12 * (r() - 0.5), y + s * 0.03 * (r() - 0.5)); g.stroke(); }
  // a ship in a frame, hung a little crooked
  {
    const w = s * 0.36, h = s * 0.27; g.save(); g.translate(X(0.62), Y(1.5)); g.rotate(-0.025);
    g.fillStyle = rgba(INK, 0.22); g.fillRect(-w / 2 + s * 0.02, -h / 2 + s * 0.035, w, h);
    g.fillStyle = "#5a4028"; g.fillRect(-w / 2, -h / 2, w, h); pen(g, s * 0.01, 0.9); g.strokeRect(-w / 2, -h / 2, w, h);
    const iw = w - s * 0.07, ih = h - s * 0.07; g.fillStyle = "#c2c8c0"; g.fillRect(-iw / 2, -ih / 2, iw, ih); g.fillStyle = "#7f9094"; g.fillRect(-iw / 2, ih * 0.14, iw, ih * 0.36);
    pen(g, s * 0.006, 0.8); g.strokeRect(-iw / 2, -ih / 2, iw, ih);
    g.fillStyle = "#2a2622"; g.beginPath(); g.moveTo(-iw * 0.26, ih * 0.1); g.lineTo(iw * 0.3, ih * 0.1); g.lineTo(iw * 0.2, ih * 0.2); g.lineTo(-iw * 0.2, ih * 0.2); g.closePath(); g.fill();
    pen(g, s * 0.005, 0.9); for (const dx of [-0.12, 0.08]) { g.beginPath(); g.moveTo(iw * dx, ih * 0.1); g.lineTo(iw * dx, -ih * 0.36); g.stroke(); g.fillStyle = "#efe9d8"; g.beginPath(); g.moveTo(iw * dx, -ih * 0.33); g.lineTo(iw * (dx + 0.15), ih * 0.03); g.lineTo(iw * dx, ih * 0.05); g.closePath(); g.fill(); g.stroke(); }
    g.restore();
    pen(g, s * 0.004, 0.6, "#4a4034"); g.beginPath(); g.moveTo(X(0.62) - w * 0.3, Y(1.5) - h / 2); g.lineTo(X(0.62), Y(1.5) - h / 2 - s * 0.09); g.lineTo(X(0.62) + w * 0.3, Y(1.5) - h / 2); g.stroke();
  }
  // where two flats are lashed; the scene dock's stencil
  pen(g, Math.max(1, s * 0.006), 0.5); g.beginPath(); g.moveTo(X(0.98), 0); g.lineTo(X(0.98), H); g.stroke();
  fitText(g, "FLAT 7", X(-1.02), Y(2.2), s * 0.2, s * 0.05, { col: rgba(INK, 0.5), weight: "700" });
  // a water mark, and the hands of whoever carries it
  blot(g, X(-0.75), Y(1.9), s * 0.35, "#8a7650", 0.3, 0.7); blot(g, X(1.12), Y(1.2), s * 0.14, "#5a4a34", 0.3, 1.5); blot(g, X(-1.14), Y(1.2), s * 0.14, "#5a4a34", 0.3, 1.5);
};
/** one face of the door: six panels in dark stained wood, a brass plate by the knob (`edge` = which side the knob is) */
const paintLeaf = (g: G2, W: number, H: number, edge: 1 | -1) => {
  const r = rng(73);
  g.fillStyle = "#72583e"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 16; i++) blot(g, W * r(), H * r(), W * (0.12 + 0.2 * r()), r() < 0.5 ? "#5a4430" : "#8a6e4e", 0.3);
  pen(g, Math.max(1, W * 0.004), 0.22, "#4a3422"); for (let i = 0; i < 22; i++) { const x = W * r(); g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + W * 0.02, H * 0.3, x - W * 0.02, H * 0.7, x + W * 0.01, H); g.stroke(); }
  for (const [x, y, w, h] of [[0.1, 0.045, 0.34, 0.2], [0.56, 0.045, 0.34, 0.2], [0.1, 0.29, 0.34, 0.33], [0.56, 0.29, 0.34, 0.33], [0.1, 0.67, 0.34, 0.27], [0.56, 0.67, 0.34, 0.27]]) {
    g.fillStyle = "#644c34"; g.fillRect(W * x, H * y, W * w, H * h); pen(g, W * 0.012, 0.85); g.strokeRect(W * x, H * y, W * w, H * h);
    pen(g, W * 0.006, 0.4, "#a8845c"); g.beginPath(); g.moveTo(W * (x + 0.02), H * (y + h) - W * 0.02); g.lineTo(W * (x + w - 0.02), H * (y + h) - W * 0.02); g.lineTo(W * (x + w - 0.02), H * y + W * 0.02); g.stroke();
    pen(g, W * 0.006, 0.3, "#2a1e14"); g.beginPath(); g.moveTo(W * (x + 0.02), H * (y + h) - W * 0.02); g.lineTo(W * (x + 0.02), H * y + W * 0.02); g.lineTo(W * (x + w - 0.02), H * y + W * 0.02); g.stroke();
  }
  const px = edge > 0 ? W * 0.9 : W * 0.1;
  g.fillStyle = "#b8964a"; g.fillRect(px - W * 0.045, H * 0.44, W * 0.09, H * 0.13); pen(g, W * 0.006, 0.8); g.strokeRect(px - W * 0.045, H * 0.44, W * 0.09, H * 0.13);
  blot(g, px, H * 0.5, W * 0.16, "#2a1e14", 0.3, 1.4);
  for (let i = 0; i < 14; i++) { pen(g, W * (0.004 + 0.006 * r()), 0.3, r() < 0.5 ? "#c9b48a" : "#2a1e14"); const x = W * r(), y = H * (0.86 + 0.12 * r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * 0.1 * (r() - 0.5), y + H * 0.01 * (r() - 0.5)); g.stroke(); }
  pen(g, W * 0.014, 0.9); g.strokeRect(0, 0, W, H);
};
/** THE STAGE FLAT with its door (LOCAL: the flat's plane is z = 0, its front +z, the doorway x -0.35..0.35). `open` =
 *  how far the leaf stands open (rad): it turns on a pin in FRONT of the hinge post (z +0.07), so it clears the post
 *  and the canvas at every angle (round 1 note 18) */
export const stageFlat = (k: K, open: number) => {
  const w = 2.4, h = 2.3, dw = 0.7, dh = 1.75, PX = 300;
  const part = (x0: number, x1: number, y0: number, y1: number) => {
    k.box(x1 - x0, y1 - y0, 0.05, "#8f8672", [(x0 + x1) / 2, (y0 + y1) / 2, 0]);
    k.card(x1 - x0, y1 - y0, (g) => { g.save(); g.translate(-(x0 + w / 2) * PX, -(h - y1) * PX); paintFlat(g, PX); g.restore(); }, [(x0 + x1) / 2, (y0 + y1) / 2, 0.028], { lit: true, ink: true, px: PX });
  };
  part(-w / 2, -dw / 2 - 0.06, 0, h); part(dw / 2 + 0.06, w / 2, 0, h); part(-dw / 2 - 0.06, dw / 2 + 0.06, dh + 0.06, h);
  const wood = new Batch();
  for (const sx of [-1, 1]) wood.box(0.06, dh + 0.03, 0.09, [sx * (dw / 2 + 0.03), (dh + 0.03) / 2, 0]);
  wood.box(dw + 0.12, 0.06, 0.09, [0, dh + 0.03, 0]).box(dw, 0.02, 0.09, [0, 0.01, 0]);
  wood.into(k, "#5e4630");
  // the leaf on its pin
  const pin = child(k, [-dw / 2 - 0.005, 0, 0.07], -open), lw = dw - 0.02, lh = dh - 0.03;
  pin.box(lw, lh, 0.035, "#6e563e", [lw / 2, lh / 2 + 0.015, 0]);
  for (const sz of [1, -1] as const) pin.card(lw, lh, (g, W, H) => paintLeaf(g, W, H, sz), [lw / 2, lh / 2 + 0.015, sz * 0.0195], { lit: true, ink: true, px: PX, ry: sz < 0 ? Math.PI : 0 });
  for (const sz of [1, -1]) pin.ball(0.026, k.flat("#c9a24e", 0.35), [lw - 0.07, 0.86, sz * 0.045]);
  for (const y of [0.22, 0.9, 1.52]) pin.cyl(0.011, 0.011, 0.09, "#3a3530", [0, y, 0], undefined, 8);
  // behind: the braces, a stage weight on the foot of each
  const brace = new Batch(), iron = new Batch();
  for (const sx of [-1, 1]) { brace.bar([sx * (w / 2 - 0.1), h * 0.8, -0.03], [sx * (w / 2 - 0.1), 0.02, -0.46], 0.02); iron.box(0.2, 0.09, 0.14, [sx * (w / 2 - 0.1), 0.045, -0.47]); }   // (the end wall is 0.58 behind the flat: the feet stand in front of it)
  brace.into(k, "#8a7458"); iron.into(k, "#3a3a40");
};

// ========================================================================================================== the table
const paintTableTop = (g: G2, W: number, H: number) => {
  const r = rng(58);
  g.fillStyle = "#6e4e34"; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 14; i++) blot(g, W * r(), H * r(), W * (0.1 + 0.2 * r()), r() < 0.5 ? "#5a3e28" : "#866244", 0.35);
  pen(g, Math.max(1, W * 0.003), 0.25, "#3e2a1a"); for (let i = 0; i < 26; i++) { const y = H * r(); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(W * 0.3, y + H * 0.03 * (r() - 0.5), W * 0.7, y + H * 0.03 * (r() - 0.5), W, y); g.stroke(); }
  for (const x of [0.33, 0.67]) { pen(g, Math.max(1, W * 0.004), 0.5); g.beginPath(); g.moveTo(0, H * x); g.lineTo(W, H * x); g.stroke(); }   // three boards
  for (let i = 0; i < 7; i++) { const x = W * (0.12 + 0.76 * r()), y = H * (0.15 + 0.7 * r()), rad = W * (0.035 + 0.012 * r()); pen(g, W * 0.006, 0.28, r() < 0.5 ? "#d9c6a0" : "#2a1c10"); g.beginPath(); g.arc(x, y, rad, r() * TAU, r() * TAU + 4.5); g.stroke(); }   // rings
  for (let i = 0; i < 16; i++) { pen(g, W * 0.003, 0.3, "#d9c6a0"); const x = W * r(), y = H * r(); g.beginPath(); g.moveTo(x, y); g.lineTo(x + W * 0.1 * (r() - 0.5), y + H * 0.1 * (r() - 0.5)); g.stroke(); }
  blot(g, W * 0.82, H * 0.3, W * 0.025, "#1a120a", 0.8);                                                   // a burn
  { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgba(INK, 0.22)); gr.addColorStop(0.12, rgba(INK, 0)); gr.addColorStop(0.88, rgba(INK, 0)); gr.addColorStop(1, rgba(INK, 0.22)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
};
/** THE TABLE (LOCAL, its middle at the origin): the same top as before (0.9 x 0.6, at 0.64), on legs, with an apron and a drawer */
export const playTable = (k: K) => {
  const w = new Batch();
  w.box(0.9, 0.04, 0.6, [0, 0.62, 0]);
  // (the legs stand 15 cm in from each end, under an overhanging top: she sits down at its corner, and her coat needs the room)
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) w.box(0.05, 0.6, 0.05, [sx * 0.3, 0.3, sz * 0.25]);
  for (const sz of [-1, 1]) w.box(0.55, 0.065, 0.02, [0, 0.5675, sz * 0.25]);
  for (const sx of [-1, 1]) w.box(0.02, 0.065, 0.45, [sx * 0.3, 0.5675, 0]);
  w.into(k, "#6a4a32");
  const d = new Batch(); d.box(0.3, 0.048, 0.012, [0.02, 0.5675, 0.262]); d.into(k, "#5a3e28");
  k.ball(0.014, k.flat("#c9a24e", 0.35), [0.02, 0.5675, 0.274]);
  k.card(0.9, 0.6, paintTableTop, [0, 0.6406, 0], { rx: -Math.PI / 2, lit: true, px: 300 });
};

// ========================================================================================================= the chairs
/** a wooden folding chair into the two batches (the seat's top at 0.455, the legs' lines as before: the cast sits on it) */
export const chairInto = (wood: Batch, iron: Batch, at: V3, ry: number) => {
  const c = Math.cos(ry), sn = Math.sin(ry), T = (x: number, y: number, z: number): V3 => [at[0] + x * c + z * sn, at[1] + y, at[2] - x * sn + z * c], rot: V3 = [0, ry, 0];
  wood.box(0.4, 0.03, 0.38, T(0, 0.44, 0), rot);
  wood.box(0.38, 0.06, 0.022, T(0, 0.81, -0.19), rot); wood.box(0.38, 0.05, 0.022, T(0, 0.68, -0.133), rot);
  for (const s of [-1, 1]) { iron.bar(T(s * 0.18, 0, 0.18), T(s * 0.18, 0.86, -0.2), 0.014); iron.bar(T(s * 0.18, 0, -0.18), T(s * 0.18, 0.44, 0.17), 0.014); }
  iron.bar(T(-0.18, 0.1, 0.134), T(0.18, 0.1, 0.134), 0.01); iron.bar(T(-0.18, 0.1, -0.134), T(0.18, 0.1, -0.134), 0.01);
};

// ========================================================================================================= the people
const COATS = ["#4a4a52", "#5a4e44", "#3e4450", "#6a5a4a", "#4f5a4a", "#5d5a6e", "#3a3634", "#6a4a4a", "#7a6a58", "#2f4a5a"], HAIRS = ["#2a2220", "#5a4030", "#8a6a44", "#3a2a22", "#9a9690", "#c9a26a", "#70442a"];
/** a row of people on their chairs, seen from behind, at the cast's size: `xs` = each chair's place across the card
 *  (0..1; a negative one is an empty chair), R = the head's radius and headY its middle, in px */
export const paintBacks = (g: G2, W: number, H: number, xs: number[], seed: number, R: number, headY: number) => {
  const r = rng(seed); g.clearRect(0, 0, W, H);
  for (const u of xs) {
    const coat = COATS[Math.floor(r() * COATS.length)], hair = HAIRS[Math.floor(r() * HAIRS.length)], kind = r(), woman = r() < 0.4, jx = r() - 0.5, jy = r() - 0.5, tilt = (r() - 0.5) * 0.14;
    if (u < 0) continue;
    const x = u * W + jx * R * 0.3, y = headY + jy * R * 0.18, lw = Math.max(1.6, R * 0.085), top = y + R * 0.78, sh = R * (woman ? 0.98 : 1.14);
    // the coat's back: a soft bell from the neck to the seat; a seam; the collar
    pen(g, lw, 1); g.fillStyle = coat;
    g.beginPath(); g.moveTo(x - R * 0.42, top); g.quadraticCurveTo(x - sh, top + R * 0.2, x - sh, top + R * 1.0); g.lineTo(x - sh * 0.95, H + 4); g.lineTo(x + sh * 0.95, H + 4); g.lineTo(x + sh, top + R * 1.0); g.quadraticCurveTo(x + sh, top + R * 0.2, x + R * 0.42, top); g.closePath(); g.fill(); g.stroke();
    pen(g, lw * 0.6, 0.45); g.beginPath(); g.moveTo(x, top + R * 0.34); g.lineTo(x, H); g.stroke();
    g.fillStyle = shade(coat, 1.28); pen(g, lw * 0.7, 1); g.beginPath(); g.ellipse(x, top + R * 0.13, R * 0.54, R * 0.2, 0, 0, TAU); g.fill(); g.stroke();
    g.save(); g.translate(x, y); g.rotate(tilt);
    pen(g, lw, 1);
    if (woman) {
      // her hair all round, rolled at the nape; waves; some in a small hat, some in a scarf
      g.fillStyle = hair; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(0, R * 0.74, R * 0.78, R * 0.3, 0, 0, TAU); g.fill(); g.stroke();
      pen(g, lw * 0.55, 0.5, shade(hair, 0.62)); for (const a of [-0.5, 0, 0.5]) { g.beginPath(); g.arc(a * R * 0.9, -R * 0.1, R * 0.7, Math.PI * 0.25, Math.PI * 0.75); g.stroke(); }
      pen(g, lw, 1);
      if (kind < 0.28) { g.fillStyle = ["#7a3a3a", "#3a5a6a", "#2a2a32", "#8a6a2a"][Math.floor(kind * 14) % 4]; g.beginPath(); g.ellipse(0, -R * 0.74, R * 0.82, R * 0.3, 0, 0, TAU); g.fill(); g.stroke(); }
      else if (kind < 0.42) { g.fillStyle = ["#9a4a4a", "#4a6a8a", "#c9a24e"][Math.floor(kind * 50) % 3]; g.beginPath(); g.arc(0, 0, R * 1.03, Math.PI * 0.94, Math.PI * 2.06); g.quadraticCurveTo(0, R * 0.9, -R * 1.02, R * 0.2); g.closePath(); g.fill(); g.stroke(); }
    } else {
      // the back of his head: the neck's skin, his hair down to the nape (or a bald crown), his ears; a hat on one in three
      g.fillStyle = "#f3e7d9"; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * R * 0.99, R * 0.12, R * 0.14, R * 0.2, 0, 0, TAU); g.fill(); g.stroke(); }
      g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.clip();
      g.fillStyle = hair; g.fillRect(-R, -R, 2 * R, R * 1.36); g.beginPath(); g.ellipse(0, R * 0.36, R * 0.72, R * 0.24, 0, 0, Math.PI); g.fill();
      if (kind < 0.16) { g.fillStyle = "#f3e7d9"; g.beginPath(); g.ellipse(0, -R * 0.42, R * 0.62, R * 0.52, 0, 0, TAU); g.fill(); }
      g.restore(); g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
      if (kind > 0.64) {
        const hat = ["#3a3634", "#5a4a3a", "#2a2a32", "#6a6258"][Math.floor(kind * 40) % 4];
        g.fillStyle = hat; g.beginPath(); g.ellipse(0, -R * 0.5, R * 1.36, R * 0.3, 0, 0, TAU); g.fill(); g.stroke();
        g.beginPath(); g.roundRect(-R * 0.78, -R * 1.34, R * 1.56, R * 0.9, R * 0.26); g.fill(); g.stroke();
        g.fillStyle = shade(hat, 0.6); g.fillRect(-R * 0.76, -R * 0.66, R * 1.52, R * 0.16);
      }
    }
    g.restore();
  }
};

// ============================================================================================================ the room
/** DRESS THE HALL: the end wall's picture, the shades, the tape on the playing area, the work light's cable */
export const dressHall = (k: K) => {
  k.card(8, 4.6, paintEndWall, [0, 2.3, -5.128], { lit: true, px: 150 });
  // three enamel shades down the middle of the room (off: it is day)
  const cord = new Batch(), enamel = new Batch(), white = new Batch();
  for (const [x, y, z] of [[-0.2, 3.25, -3.6], [-0.2, 3.25, -1.0], [-0.2, 3.25, 1.9]]) {
    cord.cyl(0.006, 0.006, 4.6 - y - 0.2, [x, (4.6 + y + 0.2) / 2, z]); enamel.cyl(0.25, 0.035, 0.17, [x, y + 0.115, z], undefined, 20).cyl(0.04, 0.04, 0.06, [x, y + 0.2, z]);
    white.cyl(0.236, 0.236, 0.006, [x, y + 0.027, z], undefined, 20).ball(0.05, [x, y + 0.02, z]);
  }
  cord.into(k, "#2a2a2e", { cast: false }); enamel.into(k, "#3e5a4a", { cast: false }); white.into(k, "#e9e4d6", { cast: false });
  // the tape of a rehearsal room: her mark (a T), the table's corners
  decal(k, 0.3, 0.26, [-0.88, 0.004, -2.98], (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#e6dfc4"; g.fillRect(W * 0.04, H * 0.06, W * 0.92, H * 0.2); g.fillRect(W * 0.41, H * 0.06, W * 0.18, H * 0.88); }, { ry: -0.3 });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) decal(k, 0.16, 0.16, [0.35 + sx * 0.5, 0.004, -3.55 + sz * 0.35], (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = "#c9b44e"; g.fillRect(sx < 0 ? 0 : W * 0.72, 0, W * 0.28, H); g.fillRect(0, sz > 0 ? H * 0.72 : 0, W, H * 0.28); });
  // the work light's cable, to the wall
  {
    const pts = ([[1.3, 0.012, -4.2], [1.56, 0.012, -4.0], [1.5, 0.012, -3.62], [2.1, 0.012, -3.75], [2.9, 0.012, -4.4], [3.7, 0.012, -5.0]] as V3[]).map(([x, y, z]) => new THREE.Vector3(x, y, z));
    k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 48, 0.011, 6), k.flat("#26262a"), [0, 0, 0], [0, 0, 0], { cast: false });
  }
};
