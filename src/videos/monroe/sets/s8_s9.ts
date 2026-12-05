// S8 · 1956 · New York hotel press conference (the flash wall), S9 · 1962 · her house, 12305 Fifth Helena Drive:
// a the front door (the porch lamp; state "dead": lamp out, strobe not firing), b the living room (no glam source;
// option "B" furnished, no boxes). Where: she at (0, 0, 0) facing +z.
import * as THREE from "three";
import { child, mottled, paint, paintFolk, rgba, shade, boards, tiles, type K, type SetDef } from "./kit";
import { pressMic, PRESS_PLATES, book, speedGraphic, spentPile, doorTile, strobe, reelToReel, flashbulb } from "./props";

// ======================================================================================================== S8
export const s8Press = (k: K): SetDef => {
  const mm = k.state === "mm";
  k.floor(-7, 7, -6, 8, k.tex(mottled("#8a6a5a", 81, 0.05), 0.9, [0.4, 0.4]));
  const wall = k.tex(mottled("#e8d9b5", 82, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-6, -2.4, 6, -2.4, 0, 4.4, wall);
  // pilasters and a heavy curtain behind her, two chandeliers
  for (const x of [-3.4, 3.4]) k.box(0.4, 4.4, 0.25, "#d9c79e", [x, 2.2, -2.3]);
  k.box(4.6, 3.6, 0.12, "#7a6a8a", [0, 1.8, -2.3], undefined, { r: 0.05 });
  for (let i = 0; i < 9; i++) k.box(0.08, 3.5, 0.06, "#6a5a7a", [-2.1 + i * 0.52, 1.8, -2.22]);
  for (const x of [-1.6, 1.8]) { const c = child(k, [x, 3.6, -0.6]); c.cyl(0.01, 0.01, 0.8, "#c9a24e", [0, 0.4, 0]); c.cyl(0.35, 0.12, 0.25, "#c9a24e", [0, 0, 0], undefined, 18); for (let a = 0; a < 8; a++) c.ball(0.05, k.glow("#fff2d0"), [Math.cos(a * 0.785) * 0.38, 0.05, Math.sin(a * 0.785) * 0.38]); c.ball(0.1, k.glow("#fff2d0"), [0, -0.15, 0]); }
  // the long table in front of her (a skirted cloth), the press microphones with plates, the Karamazov volume
  k.box(3.4, 0.6, 0.7, "#f2ead6", [0, 0.3, 0.75], undefined, { r: 0.03 });
  k.box(3.45, 0.04, 0.75, "#f6f0e2", [0, 0.62, 0.75]);
  PRESS_PLATES.forEach(([l, c], i) => pressMic(child(k, [-1.0 + i * 0.36 + (i > 1 ? 0.5 : 0), 0.64, 0.9 + (i % 2) * 0.12], -0.1 + i * 0.05, 1.1), l, c));
  book(child(k, [-1.15, 0.64, 0.75], 0.5, 0.8), false);
  k.cyl(0.035, 0.03, 0.12, k.flat("#cfe0ec", 0.2), [0.95, 0.7, 0.7], undefined, 14);
  // the wall of press cameras toward us: two rig photographers in the foreground, a painted crowd behind them,
  // spent bulbs all over the floor
  k.card(5, 0.85, (g, W, H) => { for (let i = 0; i < 9; i++) paintFolk(g, (0.06 + i * 0.11) * W, H * 0.99, H * 0.95, { coat: ["#3a3a42", "#4a4238", "#2e2e34", "#5a5048"][i % 4], hat: i % 2 ? "#2a2828" : undefined, cam: true, back: true }); }, [0.0, 0.43, 1.55], { px: 200, alpha: true, lit: true });
  // opt "floor": a low camera and the floor covered in spent bulbs (some rolled away); "clean": the same camera, no bulbs
  const low = k.opt === "floor" || k.opt === "clean";
  if (k.opt === "floor") { spentPile(k, -1.9, 1.9, 1.15, 3.4, 70, 81); spentPile(k, -0.9, 0.9, 1.2, 2.4, 25, 83); spentPile(k, -3.0, 3.0, 1.1, 3.9, 14, 85); }
  else if (!low) spentPile(k, -1.8, 1.8, 1.4, 3.0, 30, 81);
  return {
    group: k.group,
    her: { who: "her56", at: [-0.1, 0, 0.1], facing: 0.15, expr: mm ? "beam" : "talk", gaze: 0.2 },
    others: [{ who: "pressShoot", at: [1.25, 0, 2.0], facing: -2.6 }, { who: "press1", at: [-1.3, 0, 2.1], facing: 2.6, expr: "shout" }],
    cam: low ? { pos: [0.55, 0.9, 4.6], look: [-0.1, 0.62, 0.2], fov: 46 } : { pos: [0.6, 1.3, 4.4], look: [-0.1, 1.0, -0.2], fov: 40 },
    sun: { dir: [0.0, 0.8, 0.6], col: "#fff0d8", k: 1.4, hemi: ["#e8d9b5", "#8a6a5a", 1.1], half: 7 },
    glam: [0.6, 1.4, 2.5],
    bg: "#e8d9b5",
    grade: { blur: 5 },
  };
};

// ======================================================================================================== S9a door
export const s9aDoor = (k: K): SetDef => {
  // opt "overlay": the Marilyn state with the porch lamp OFF and no spotlight (the gold is only the post grade);
  // opt "strobe": the photographer holds the 1962 electronic strobe instead of the press camera
  const overlay = k.opt === "overlay", withStrobe = k.opt === "strobe";
  const dusk = k.state === "mm", on = dusk && !overlay, dead = k.state === "dead";
  // the drive (terracotta pavers), the white stucco front, the red tile roof overhang, the heavy door
  k.floor(-8, 8, -3, 8, k.tex(tiles("#b5643c", "#a85a36", 3, "#8a4a2e"), 0.9, [0.6, 0.6]));
  const stucco = k.tex(mottled("#f2ece0", 91, 0.05), 0.95, [0.4, 0.4]);
  k.box(7, 3.2, 0.3, stucco, [-0.3, 1.6, -1.6], undefined, { cast: false });
  k.box(1.4, 2.4, 0.2, stucco, [1.7, 1.2, -0.9]);  // a garden wall jutting out
  // the roof overhang: a sloped slab with clay tile rows
  const roof = k.tex(paint(256, 256, (g, W, H) => { g.fillStyle = "#b5643c"; g.fillRect(0, 0, W, H); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? "#a85434" : "#c06a40"; g.beginPath(); g.ellipse(i * W / 8 + W / 16, j * H / 4 + H / 8, W / 18, H / 9, 0, 0, 7); g.fill(); } g.strokeStyle = "#7a3a24"; g.lineWidth = 2; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * W / 8, 0); g.lineTo(i * W / 8, H); g.stroke(); } }, true), 0.9, [3, 1]);
  k.box(7.4, 0.12, 1.4, roof, [-0.3, 3.35, -1.1], [0.35, 0, 0]);
  for (let x = -3.6; x <= 3.2; x += 0.6) k.cyl(0.05, 0.05, 0.08, "#8a4a2e", [x, 3.1, -0.45], [Math.PI / 2, 0, 0], 8);
  // the door: dark carved wood in an arch, iron studs, the tile beside it, the porch lamp above
  const dr = child(k, [-0.75, 0, -1.43]);
  dr.box(1.1, 2.1, 0.1, "#4a3426", [0, 1.05, 0], undefined, { r: 0.02 });
  for (let i = 0; i < 4; i++) dr.box(0.42, 0.42, 0.03, "#5a4030", [i % 2 ? 0.22 : -0.22, 0.6 + Math.floor(i / 2) * 0.8, 0.06]);
  for (let i = 0; i < 12; i++) dr.ball(0.018, "#2a2a2e", [-0.45 + (i % 4) * 0.3, 0.3 + Math.floor(i / 4) * 0.7, 0.06]);
  dr.ball(0.04, "#2a2a2e", [0.42, 1.05, 0.08]);
  dr.box(1.3, 0.12, 0.2, "#3a2a20", [0, 2.16, 0.02]);
  doorTile(child(k, [0.35, 1.25, -1.43]), 1.1);
  const lp = child(k, [0.32, 2.15, -1.38]);
  lp.box(0.08, 0.08, 0.2, "#2a2a2e", [0, 0, 0.08]); lp.cyl(0.11, 0.08, 0.32, "#2a2a2e", [0, -0.12, 0.2], undefined, 6);
  lp.cyl(0.085, 0.065, 0.24, on ? k.glow("#ffd890") : dead || overlay ? k.flat("#5a5450", 0.5) : k.flat("#e8dcc0", 0.5), [0, -0.12, 0.2], undefined, 6);
  // a pot of geraniums, a bougainvillea on the wall (painted), the gate and the photographer
  k.cyl(0.18, 0.13, 0.3, "#b5643c", [-1.7, 0.15, -1.2], undefined, 16); k.ball(0.22, "#4a6a3a", [-1.7, 0.45, -1.2]);
  k.card(2.2, 2.4, (g, W, H) => { g.fillStyle = "#4a6a3a"; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(W * Math.random(), H * (0.2 + 0.8 * Math.random()), 18, 10, Math.random() * 3, 0, 7); g.fill(); } g.fillStyle = "#c94a8a"; for (let i = 0; i < 50; i++) { g.beginPath(); g.arc(W * Math.random(), H * (0.15 + 0.7 * Math.random()), 7, 0, 7); g.fill(); } }, [-2.9, 1.6, -1.42], { px: 120, alpha: true, lit: true });
  const gate = child(k, [1.6, 0, 0.0], -0.9);
  for (let i = 0; i < 9; i++) gate.bar([i * 0.14, 0, 0], [i * 0.14, 1.2, 0], 0.012, "#2a2a2e");
  gate.bar([0, 1.2, 0], [1.12, 1.2, 0], 0.015, "#2a2a2e"); gate.bar([0, 0.6, 0], [1.12, 0.6, 0], 0.015, "#2a2a2e");
  
  // the far view: the hedge, a palm, the late sky
  k.card(30, 10, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, dusk ? "#5a5a7a" : "#9ab4cc"); gr.addColorStop(1, dusk ? "#c98a6a" : "#f0dcc0"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = "#3a5032"; g.fillRect(0, H * 0.7, W, H * 0.3); }, [0, 5, -8], { px: 30 });
  // the strobe in his right hand, raised beside his head and aimed at her; the battery pack on his hip
  const PH: [number, number, number] = [0.95, 0, -0.2], toHer = Math.atan2(-0.15 - PH[0], -0.4 - PH[2]);
  const SH: [number, number, number] = [0.62, 1.12, -0.1];
  if (withStrobe) { strobe(child(k, SH, toHer), { pack: false }); k.box(0.17, 0.12, 0.07, "#4a463e", [PH[0] + 0.02, 0.6, PH[2] + 0.2], [0, toHer, 0], { r: 0.015 }); }
  return {
    group: k.group,
    her: { who: "her62", at: [-0.15, 0, -0.4], facing: 0.45, expr: dusk ? "poise" : "plain", gaze: 0.6 },
    others: [withStrobe ? { who: "pressStrobe", at: PH, facing: -2.0, hands: [[SH[0], SH[1] - 0.04, SH[2]], null] } : { who: "pressShoot", at: PH, facing: -2.0 }],
    cam: { pos: [0.9, 0.62, 3.2], look: [0.05, 1.15, -0.9], fov: 48 },
    sun: { dir: [0.75, 0.35, 0.55], col: "#ffd8a8", k: dusk || dead ? 1.0 : 1.8, hemi: ["#cfd8e6", "#b5643c", 1.0], half: 7 },
    lamps: on ? [{ at: [0.32, 1.95, -1.1], col: "#ffc66b", k: 5, dist: 4 }] : [],
    glam: overlay ? undefined : [0.32, 2.0, -1.0],
    bg: "#9ab4cc",
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S9b room
export const s9bLiving = (k: K): SetDef => {
  const furnished = k.opt === "B";
  k.floor(-5, 5, -5, 5, k.tex(tiles("#b5643c", "#a85a36", 2, "#7a4028"), 0.9, [0.8, 0.8]));
  const wall = k.tex(mottled("#f2ece0", 92, 0.04), 0.95, [0.4, 0.4]);
  k.wall(-3.2, 5, -3.2, -2.8, 0, 3.1, wall); k.wall(-3.2, -2.8, 3.2, -2.8, 0, 3.1, wall); k.wall(3.2, -2.8, 3.2, 5, 0, 3.1, wall);
  // dark beams across the ceiling, a band of Mexican tiles at the foot of the back wall
  for (let z = -2.4; z < 3; z += 0.9) k.box(6.4, 0.18, 0.16, "#4a3426", [0, 3.0, z]);
  k.card(6.3, 0.3, (g, W, H) => { for (let i = 0; i < 26; i++) { g.fillStyle = "#f2e8d0"; g.fillRect(i * W / 26, 0, W / 26 - 2, H); g.fillStyle = ["#2e5a8a", "#c9733a", "#3a7a5a"][i % 3]; g.beginPath(); g.arc((i + 0.5) * W / 26, H / 2, H * 0.32, 0, 7); g.fill(); g.fillStyle = "#f2e8d0"; g.beginPath(); g.arc((i + 0.5) * W / 26, H / 2, H * 0.13, 0, 7); g.fill(); } }, [0, 0.15, -2.73], { lit: true, ink: true, px: 160 });
  // the window on the right wall: low warm sun pours in
  k.box(0.06, 1.5, 1.1, k.glow("#fff0d0"), [3.13, 1.5, -0.9]); k.box(0.1, 1.6, 0.06, "#4a3426", [3.1, 1.5, -0.9]); k.box(0.1, 0.06, 1.2, "#4a3426", [3.1, 1.5, -0.9]);
  // the low sofa, the coffee table with the reel-to-reel, the bookshelf with the fat volume, two tin star lamps
  const sofa = child(k, [-1.3, 0, -1.8], 0.25);
  sofa.box(1.9, 0.32, 0.75, "#c9b8a0", [0, 0.2, 0], undefined, { r: 0.08 }); sofa.box(1.9, 0.45, 0.22, "#c9b8a0", [0, 0.5, -0.3], undefined, { r: 0.08 });
  for (const s of [-1, 1]) sofa.box(0.2, 0.42, 0.75, "#bca88e", [s * 0.88, 0.3, 0], undefined, { r: 0.08 });
  const ct = child(k, [-0.75, 0, -0.75], 0.2); ct.box(1.0, 0.06, 0.55, "#4a3426", [0, 0.36, 0], undefined, { r: 0.015 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) ct.box(0.06, 0.34, 0.06, "#3a2a20", [sx * 0.44, 0.17, sz * 0.22]);
  reelToReel(child(k, [-0.8, 0.39, -0.75], 0.2, 0.9));
  const sh = child(k, [1.8, 0, -2.55]); sh.box(1.2, 1.9, 0.35, "#5a4030", [0, 0.95, 0]);
  for (let r = 0; r < 4; r++) { sh.box(1.12, 0.03, 0.32, "#4a3426", [0, 0.3 + r * 0.45, 0.01]); if (furnished || r < 2) for (let i = 0; i < 7; i++) sh.box(0.07, 0.3, 0.22, ["#7a3a2e", "#2e4a5a", "#c9b48a", "#3a5a3a"][(i + r) % 4], [-0.45 + i * 0.13, 0.48 + r * 0.45, 0.03]); }
  book(child(k, [1.62, 1.33, -2.42], -1.2, 0.7));
  for (const [x, z] of [[-2.6, -2.2], [0.4, -2.4]] as [number, number][]) { const l = child(k, [x, 2.3, z]); l.bar([0, 0.7, 0], [0, 0.25, 0], 0.008, "#2a2a2e"); l.add(new THREE.OctahedronGeometry(0.2, 0), k.flat("#c9c2b0", 0.4)); l.ball(0.06, k.glow("#ffe6b8"), [0, 0, 0]); }
  if (!furnished) {
    // half-unpacked: boxes, one open with paper, a rolled rug, bare walls
    for (const [x, z, s, r] of [[1.0, -1.2, 0.5, 0.2], [1.35, -1.6, 0.45, -0.3], [-0.95, 0.05, 0.42, 0.5], [-1.4, -0.35, 0.55, 0.1], [-1.05, -0.5, 0.36, -0.3]] as [number, number, number, number][]) {
      const b = child(k, [x, 0, z], r); b.box(s, s * 0.8, s * 0.9, "#c9a878", [0, s * 0.4, 0], undefined, { r: 0.01 }); b.box(s * 1.01, 0.04, 0.08, "#b59868", [0, s * 0.8, 0]);
    }
    k.box(0.44, 0.36, 0.4, "#c9a878", [-1.4, 0.62, -0.35], [0, 0.4, 0], { r: 0.01 });
    k.cyl(0.12, 0.12, 1.6, "#8a5a3a", [-2.6, 0.12, 0.6], [0, 0, Math.PI / 2], 16);
  } else {
    // furnished: a rug, cushions, framed pictures, plants, a lamp on
    k.floor(-2.2, 0.6, -2.0, 0.3, k.tex(paint(256, 256, (g, W, H) => { g.fillStyle = "#8a3a2e"; g.fillRect(0, 0, W, H); g.fillStyle = "#e3b743"; g.fillRect(14, 14, W - 28, H - 28); g.fillStyle = "#3a5a7a"; g.fillRect(30, 30, W - 60, H - 60); g.fillStyle = "#e3b743"; g.beginPath(); g.moveTo(W / 2, 50); g.lineTo(W - 60, H / 2); g.lineTo(W / 2, H - 50); g.lineTo(60, H / 2); g.fill(); })), 0.006);
    for (const [x, c] of [[-1.8, "#c9733a"], [-1.0, "#2e5a8a"]] as [number, string][]) k.box(0.36, 0.32, 0.14, c, [x, 0.55, -1.95], [-0.25, 0.25, 0], { r: 0.06 });
    for (const [x, c] of [[-1.5, "#3a7a5a"], [-0.4, "#c9733a"]] as [number, string][]) k.card(0.55, 0.45, (g, W, H) => { g.fillStyle = "#4a3426"; g.fillRect(0, 0, W, H); g.fillStyle = c; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = "#f2e8d0"; g.beginPath(); g.arc(W / 2, H / 2, H * 0.2, 0, 7); g.fill(); }, [x, 1.75, -2.73], { lit: true, ink: true, px: 200 });
    for (const [x, z] of [[2.5, 0.2], [-2.7, -0.4]] as [number, number][]) { k.cyl(0.18, 0.14, 0.32, "#b5643c", [x, 0.16, z], undefined, 16); for (let i = 0; i < 6; i++) k.ball(0.16, "#3a6a3a", [x + Math.cos(i) * 0.12, 0.45 + i * 0.08, z + Math.sin(i) * 0.12]); }
  }
  return {
    group: k.group,
    her: { who: "her62", at: [0.35, 0, 0.1], facing: -0.4, expr: "plain", gaze: 0.5 },
    cam: { pos: [1.4, 0.7, 3.2], look: [-0.15, 1.0, -0.8], fov: 46 },
    sun: { dir: [0.85, 0.32, 0.1], col: "#ffd09a", k: 2.2, hemi: ["#f2e2c8", "#b5643c", 1.0], half: 6 },
    bg: "#f2ece0",
    cast: { shade: [1.08, 0.96, 1.16] as never },
  };
};
void rgba; void shade; void speedGraphic; void flashbulb; void boards;
