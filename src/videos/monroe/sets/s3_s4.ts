// S3 · 1946 · Fox talent-department make-up room, and S4 · Feb 1954 · Korea (a backstage tent, b open-air stage,
// c Tokyo hotel room). Where: she at (0, 0, 0) facing +z in every room (the stage: on the boards at y 0.9).
import * as THREE from "three";
import { child, mottled, paint, paintFolk, rgba, shade, tiles, boards, type K, type SetDef } from "./kit";
import { chalkboard, bulbMirror, salonChair, hoodDryer, vanityThings, parka, standMic, stove, phone } from "./props";

const CAM34 = { pos: [1.35, 0.72, 3.35] as [number, number, number], look: [-0.05, 1.0, -0.5] as [number, number, number], fov: 44 };

// ======================================================================================================== S3
export const s3Makeup = (k: K): SetDef => {
  if (k.opt === "B") return s3Office(k);
  const mm = k.state === "mm";
  k.floor(-4, 4, -4, 4, k.tex(tiles("#efe6d0", "#b9d3c0", 2, "#9fb3a6"), 0.7, [1.2, 1.2]));
  const wall = k.tex(mottled("#b9d3c0", 31, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-3, 4, -3, -2.6, 0, 3.2, wall); k.wall(-3, -2.6, 3, -2.6, 0, 3.2, wall); k.wall(3, -2.6, 3, 4, 0, 3.2, wall);
  k.box(6, 0.9, 0.03, "#efe6d0", [0, 0.45, -2.53]); k.box(0.03, 0.9, 6.6, "#efe6d0", [-2.93, 0.45, 0.7]); k.box(0.03, 0.9, 6.6, "#efe6d0", [2.93, 0.45, 0.7]);
  // a tall window high on the left wall (the soft daylight)
  k.box(0.06, 1.9, 1.3, k.glow("#f3f6f2"), [-2.93, 2.0, -0.8]); k.box(0.08, 0.06, 1.4, "#efe6d0", [-2.9, 2.0, -0.8]); k.box(0.08, 1.9, 0.06, "#efe6d0", [-2.9, 2.0, -0.8]);
  // the chalkboard on the back wall, left, with the 1944 photo pinned beside it
  const cb = child(k, [-1.65, 1.55, -2.5]); chalkboard(cb, 1.5, 0.95);
  k.card(0.26, 0.34, (g, W, H) => { g.fillStyle = "#f2ead6"; g.fillRect(0, 0, W, H); g.fillStyle = "#8a8070"; g.fillRect(W * 0.08, H * 0.07, W * 0.84, H * 0.7); g.fillStyle = "#c9c0ac"; g.beginPath(); g.arc(W * 0.5, H * 0.33, W * 0.17, 0, 7); g.fill(); g.fillStyle = "#4a3a30"; g.beginPath(); g.arc(W * 0.5, H * 0.28, W * 0.2, Math.PI, 0); g.fill(); g.fillStyle = "#6f7a8a"; g.fillRect(W * 0.3, H * 0.5, W * 0.4, H * 0.27); g.fillStyle = "#c33"; g.beginPath(); g.arc(W * 0.5, H * 0.04, 4, 0, 7); g.fill(); }, [-0.65, 1.75, -2.49], { lit: true, px: 500, ry: 0.06 });
  // the bulb mirror and its dressing table on the right wall, angled to us
  const bm = child(k, [1.15, 0, -2.25], -0.25);
  bulbMirror(bm, mm, (g, W, H) => {
    if (mm) { const gr = g.createRadialGradient(W * 0.5, H * 0.45, 0, W * 0.5, H * 0.45, W * 0.7); gr.addColorStop(0, "#ffe2a0"); gr.addColorStop(1, "#c9853a"); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    // her reflection: platinum curls, red lips (as Marilyn) or bare (as Norma)
    g.fillStyle = "#fdf8ee"; for (let i = 0; i < 8; i++) { const a = Math.PI * (0.9 + i * 0.17); g.beginPath(); g.arc(W * 0.5 + Math.cos(a) * W * 0.2, H * 0.4 + Math.sin(a) * W * 0.17, W * 0.09, 0, 7); g.fill(); }
    g.fillStyle = "#fbf3e6"; g.beginPath(); g.arc(W * 0.5, H * 0.45, W * 0.2, 0, 7); g.fill();
    g.fillStyle = mm ? "#cf1f2e" : "#d9968c"; g.beginPath(); g.ellipse(W * 0.5, H * 0.53, W * 0.05, W * 0.022, 0, 0, 7); g.fill();
    g.fillStyle = "#2a2430"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(W * (0.5 + s * 0.08), H * 0.44, W * 0.02, W * (mm ? 0.01 : 0.015), 0, 0, 7); g.fill(); }
    g.fillStyle = "#9db3cf"; g.fillRect(W * 0.3, H * 0.72, W * 0.4, H * 0.3);
  });
  vanityThings(child(k, [1.15, 0.81, -2.1], -0.25));
  salonChair(child(k, [1.0, 0, -1.25], -0.25));
  hoodDryer(child(k, [-1.9, 0, -1.4], 0.6));
  // a coat stand, towels on a hook
  k.cyl(0.02, 0.02, 1.8, "#7a5a3c", [-2.4, 0.9, 1.2]); k.ball(0.12, "#e8e2d4", [-2.4, 1.6, 1.25], [1, 1.4, 0.6]);
  return {
    group: k.group,
    her: { who: mm ? "her46" : "her46NJ", at: [0.5, 0, 0.1], facing: -0.2, expr: mm ? "poise" : "plain", gaze: 0.3 },
    cam: { pos: [0.55, 0.72, 3.3], look: [-0.05, 1.05, -0.6], fov: 50 },
    sun: { dir: [-0.8, 0.55, 0.2], col: "#f6f8f2", k: 1.8, hemi: ["#eef2ee", "#c9bfa6", 1.2], half: 5 },
    lamps: mm ? [{ at: [1.0, 1.4, -1.8], col: "#ffe0a0", k: 6, dist: 4 }] : [],
    glam: [1.0, 1.35, -1.9],
    bg: "#b9d3c0",
    grade: { blur: 4 },
  };
};

// S3 option B · 1946 · a Fox casting office: a desk with papers and the phone, venetian blinds with daylight, the
// chalkboard with the crossed-out name on the wall, a filing cabinet. Norma only (no glam source).
const s3Office = (k: K): SetDef => {
  k.floor(-4, 4, -4, 4, k.tex(boards("#8a6a4a", 7, 33), 0.9, [0.5, 0.5]));
  const wall = k.tex(mottled("#d9cdb0", 34, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-3, 4, -3, -2.6, 0, 3.2, wall); k.wall(-3, -2.6, 3, -2.6, 0, 3.2, wall); k.wall(3, -2.6, 3, 4, 0, 3.2, wall);
  k.box(6, 0.12, 0.04, "#7a5a3c", [0, 0.06, -2.52]); k.box(6, 0.05, 0.04, "#7a5a3c", [0, 0.95, -2.52]);
  // the window on the back wall, right: venetian blinds, daylight through the slats
  const wx = -1.25, wy = 1.8;
  k.box(1.5, 1.6, 0.03, k.glow("#f4f1e6"), [wx, wy, -2.55]);
  k.box(1.62, 0.07, 0.08, "#efe6d0", [wx, wy + 0.83, -2.5]); k.box(1.62, 0.09, 0.14, "#efe6d0", [wx, wy - 0.83, -2.47]);
  for (let i = 0; i < 20; i++) k.box(1.48, 0.035, 0.04, "#e6dcc4", [wx, wy - 0.76 + i * 0.08, -2.5], [0.5, 0, 0], { cast: true });
  k.bar([wx - 0.6, wy + 0.8, -2.47], [wx - 0.6, wy - 0.55, -2.47], 0.004, "#bdb39c");
  // the chalkboard on the back wall, left of the window
  const cb = child(k, [0.95, 1.75, -2.5]); chalkboard(cb, 1.2, 0.78);
  // the filing cabinet, left wall corner, a plant and a stack of folders on it
  const fc = child(k, [-1.45, 0, -2.2], 0.1);
  fc.box(0.5, 1.32, 0.62, "#7d8a86", [0, 0.66, 0], undefined, { r: 0.015 });
  for (let i = 0; i < 4; i++) { fc.box(0.44, 0.28, 0.02, "#8e9b97", [0, 0.2 + i * 0.31, 0.315], undefined, { r: 0.01 }); fc.box(0.12, 0.025, 0.03, "#c9ccd2", [0, 0.28 + i * 0.31, 0.33]); fc.box(0.08, 0.04, 0.01, "#efe6d0", [0, 0.24 + i * 0.31, 0.327]); }
  for (let i = 0; i < 4; i++) fc.box(0.32, 0.03, 0.24, ["#d8c48a", "#c9b07a", "#e0cfa0", "#bfa66e"][i], [0.02, 1.34 + i * 0.032, 0.05], [0, i * 0.12, 0]);
  // the desk across the room's right, angled; the phone, papers, an in-tray, a desk lamp (off), a chair behind it
  const dk = child(k, [0.95, 0, -1.45], -0.25);
  dk.box(1.5, 0.06, 0.75, "#6a4a32", [0, 0.76, 0], undefined, { r: 0.015 });
  for (const sx of [-1, 1]) dk.box(0.42, 0.72, 0.7, "#5e412c", [sx * 0.52, 0.37, 0], undefined, { r: 0.01 });
  dk.box(0.6, 0.6, 0.03, "#5a3e2a", [0, 0.42, -0.33]);
  phone(child(dk, [0.22, 0.79, 0.1], -0.4));
  for (let i = 0; i < 6; i++) dk.box(0.21, 0.004, 0.29, "#f3eee0", [-0.15 + (i % 3) * 0.06, 0.795 + i * 0.004, 0.05 + (i % 2) * 0.03], [0, -0.2 + i * 0.13, 0], { cast: false });
  dk.box(0.32, 0.06, 0.26, "#8a6a4a", [-0.52, 0.82, -0.12]); dk.box(0.24, 0.02, 0.32, "#f3eee0", [-0.52, 0.85, -0.12]);
  dk.cyl(0.08, 0.06, 0.02, "#3a5a4a", [-0.25, 0.8, -0.25], undefined, 16); dk.bar([-0.25, 0.8, -0.25], [-0.2, 1.1, -0.2], 0.012, "#3a5a4a"); dk.cyl(0.05, 0.12, 0.12, "#3a5a4a", [-0.14, 1.1, -0.14], [0.6, 0, -0.4], 16);
  const ch = child(dk, [0.05, 0, -0.65]); ch.box(0.46, 0.06, 0.46, "#4a3426", [0, 0.46, 0]); ch.box(0.46, 0.5, 0.06, "#4a3426", [0, 0.74, -0.2]); ch.cyl(0.03, 0.03, 0.44, "#2a2a2e", [0, 0.22, 0]);
  // a coat stand by the door (left), a framed poster
  k.cyl(0.02, 0.02, 1.8, "#7a5a3c", [-2.4, 0.9, 1.0]); k.ball(0.14, "#5a5048", [-2.4, 1.55, 1.05], [1, 1.5, 0.7]);
  k.card(0.5, 0.7, (g, W, H) => { g.fillStyle = "#4a3426"; g.fillRect(0, 0, W, H); g.fillStyle = "#2e3e5a"; g.fillRect(10, 10, W - 20, H - 20); g.fillStyle = "#e3b743"; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.22, 0, 7); g.fill(); g.fillStyle = "#efe6d0"; g.fillRect(W * 0.2, H * 0.72, W * 0.6, H * 0.06); g.fillRect(W * 0.28, H * 0.82, W * 0.44, H * 0.04); }, [-2.93, 1.75, -0.6], { lit: true, ink: true, px: 200, ry: Math.PI / 2 });
  return {
    group: k.group,
    her: { who: "her46NJ", at: [-0.12, 0, 0.1], facing: 0.15, expr: "plain", gaze: 0.3 },
    cam: { pos: [0.25, 1.05, 3.7], look: [0.15, 1.05, -0.8], fov: 54 },
    sun: { dir: [-0.5, 0.5, -0.7], col: "#f6f2e6", k: 1.8, hemi: ["#eef0ea", "#b9a07a", 1.2], half: 5 },
    lamps: [{ at: [-1.25, 1.7, -2.0], col: "#fff6e2", k: 3, dist: 4 }],
    bg: "#d9cdb0",
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S4a tent
export const s4aTent = (k: K): SetDef => {
  const mm = k.state === "mm";
  k.floor(-4, 4, -4, 4, k.tex(boards("#8a7a5a", 6, 41), 0.95, [0.5, 0.5]));
  // the tent: an A-frame of olive canvas over us, the back wall a canvas flat with a flap tied open to the snow
  const canvas = k.tex(mottled("#6e6b4a", 42, 0.08), 0.95, [0.6, 0.6]);
  for (const s of [-1, 1]) k.box(0.05, 4.2, 7, canvas, [s * 1.6, 1.55, 0.5], [0, 0, s * 0.42], { cast: false });
  k.box(4.6, 3.2, 0.05, canvas, [0, 1.6, -2.4], undefined, { cast: false });
  k.box(0.9, 1.7, 0.02, k.glow("#eef2f6"), [-1.1, 0.85, -2.36]);
  k.box(0.35, 1.9, 0.08, shade("#6e6b4a", 0.85), [-0.55, 0.95, -2.32], [0, 0, -0.2]);
  k.cyl(0.04, 0.04, 3.4, "#5a4a32", [0, 1.7, -2.3]); k.bar([0, 3.35, -2.3], [0, 3.35, 3], 0.04, "#5a4a32");
  stove(child(k, [1.0, 0, -1.6]), true);
  // the folding chair, the crate with the hand mirror, the parka on a nail
  const ch = child(k, [-0.75, 0, -0.6], 0.5);
  ch.box(0.42, 0.03, 0.4, "#6a5a3a", [0, 0.45, 0]); ch.box(0.42, 0.3, 0.03, "#6a5a3a", [0, 0.72, -0.2]);
  for (const s of [-1, 1]) { ch.bar([s * 0.2, 0, 0.2], [s * 0.2, 0.9, -0.22], 0.015, "#3a3a32"); ch.bar([s * 0.2, 0, -0.2], [s * 0.2, 0.45, 0.18], 0.015, "#3a3a32"); }
  const cr = child(k, [0.4, 0, -1.5], -0.3); cr.box(0.6, 0.5, 0.45, "#9a7e52", [0, 0.25, 0], undefined, { r: 0.01 });
  cr.card(0.4, 0.14, (g, W, H) => { g.fillStyle = "#2e2a22"; g.font = `bold ${H * 0.6}px sans-serif`; g.textAlign = "center"; g.fillText("U.S. ARMY", W / 2, H * 0.75); }, [0, 0.33, 0.228], { lit: true, px: 600 });
  cr.cyl(0.08, 0.08, 0.015, "#c9ccd2", [0.1, 0.51, 0.05], undefined, 20); cr.box(0.03, 0.01, 0.12, "#c9a24e", [0.1, 0.51, 0.18]);
  parka(child(k, [-1.25, 1.45, -1.85], 0.3));
  // breath fog in the cold (a soft card by her mouth only in the plain state)
  return {
    group: k.group,
    her: { who: "her54", at: [0, 0, 0.1], facing: -0.3, expr: mm ? "poise" : "talk", gaze: 0.3 },
    cam: CAM34,
    sun: { dir: [-0.6, 0.6, -0.5], col: "#dfe8f4", k: 1.0, hemi: ["#a9b3a0", "#5a5038", 1.0], half: 5 },
    lamps: [{ at: [1.0, 0.5, -1.3], col: "#ff9a4a", k: mm ? 4 : 6, dist: 4 }],
    glam: [0.95, 0.6, -1.2],
    bg: "#6e6b4a",
    cast: { shade: [1.08, 0.96, 1.16] as never },
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S4b stage
export const s4bStage = (k: K): SetDef => {
  const mm = k.state === "mm";
  // the snow ground and the plank stage (front edge z 1.4), bunting along it
  k.floor(-30, 30, -40, 20, k.tex(mottled("#eef2f6", 43, 0.03), 0.9, [0.1, 0.1]));
  const st = k.tex(boards("#8a6a48", 8, 44), 0.9, [0.5, 0.5]);
  k.box(6, 0.9, 3.6, k.flat("#6e5a42"), [0, 0.45, -0.4], undefined, { cast: false });
  k.floor(-3, 3, -2.2, 1.4, st, 0.905);
  k.card(6.0, 0.5, (g, W, H) => { const c = ["#c9c3b8", "#2e4f7a", "#c9c3b8"]; for (let i = 0; i < 15; i++) { g.fillStyle = c[i % 3]; g.beginPath(); g.moveTo((i / 15) * W, 0); g.quadraticCurveTo(((i + 0.5) / 15) * W, H * 1.6, ((i + 1) / 15) * W, 0); g.fill(); } }, [0, 0.66, 1.41], { lit: true, alpha: true, px: 150 });
  // a back wall of plank flats with a painted division sign (no real insignia), the lamp towers either side
  k.box(6, 1.2, 0.1, k.flat("#7a6448"), [0, 1.5, -2.2], undefined, { cast: false });
  k.card(1.4, 0.7, (g, W, H) => { g.fillStyle = "#2e4f7a"; g.beginPath(); g.roundRect(0, 0, W, H, 20); g.fill(); g.fillStyle = "#e3b743"; g.font = `bold ${H * 0.45}px sans-serif`; g.textAlign = "center"; g.fillText("WELCOME", W / 2, H * 0.62); }, [1.4, 1.6, -2.14], { lit: true, px: 300 });
  for (const s of [-1, 1]) {
    const x = s * 3.6;
    for (const dx of [-0.3, 0.3]) k.bar([x + dx, 0, -0.6], [x + dx * 0.4, 4.6, -0.6], 0.04, "#3a3a32");
    k.box(1.0, 0.45, 0.4, "#2e2d2a", [x, 4.7, -0.5], [0.3, -s * 0.5, 0], { r: 0.03 });
    for (const dx of [-0.25, 0.25]) k.cyl(0.14, 0.14, 0.05, mm ? k.glow("#fff4d8") : k.flat("#c9ccd0", 0.4), [x + dx * Math.cos(s * 0.5), 4.66, -0.28], [Math.PI / 2 - 0.3, -s * 0.5, 0], 20);
  }
  standMic(child(k, [0.12, 0.905, 0.55]), 1.12);
  // the snowy hills (far card) and the sea of soldiers below the stage (cards, the front rows nearer)
  k.card(70, 14, (g, W, H) => {
    g.fillStyle = mm ? "#7f8ea8" : "#c9d6e6"; g.fillRect(0, 0, W, H);
    for (const [y, c] of [[0.45, "#dfe6ee"], [0.6, "#eef2f6"], [0.75, "#f6f8fa"]] as [number, string][]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 20) g.lineTo(x, H * y + Math.sin(x * 0.004 + y * 9) * H * 0.08); g.lineTo(W, H); g.fill(); }
    g.fillStyle = "#6a7468"; for (let i = 0; i < 40; i++) { const x = W * ((i * 37) % 100) / 100, y = H * (0.5 + 0.1 * ((i * 13) % 7) / 7); g.beginPath(); g.moveTo(x, y - 30); g.lineTo(x - 10, y); g.lineTo(x + 10, y); g.fill(); }
  }, [0, 6, -30], { px: 25 });
  const crowd = (z: number, w: number, h: number, n: number, seed: number, rows = 2) => k.card(w, h, (g, W, H) => {
    let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    for (let row = 0; row < rows; row++) for (let i = 0; i < n; i++) paintFolk(g, (i + 0.5 * row + r() * 0.3) / n * W, H * (0.55 + 0.45 * row / Math.max(1, rows - 1)) + r() * 6, H * 0.55, { coat: ["#5f6440", "#55593a", "#6a6e4a"][i % 3], helmet: "#4e5236", cam: r() < 0.28, back: true });
  }, [0, h / 2, z], { px: 160, alpha: true, lit: true });
  crowd(2.6, 9, 0.95, 18, 3); crowd(3.4, 11, 0.9, 22, 5);
  return {
    group: k.group,
    her: { who: k.opt === "halter" ? "herHalter" : "herPlum", at: [-0.25, 0.905, 0.25], facing: 0.25, expr: mm ? "beam" : "talk", gaze: 0.0 },
    cam: { pos: [1.3, 1.25, 5.2], look: [-0.2, 1.6, 0], fov: 40 },
    sun: { dir: [0.4, 0.5, 0.75], col: "#eef3fa", k: 1.8, hemi: ["#cfdcec", "#eef2f6", 1.3], half: 12 },
    glam: [3.4, 4.6, 0.4],
    bg: mm ? "#7f8ea8" : "#c9d6e6",
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S4c Tokyo
export const s4cTokyo = (k: K): SetDef => {
  const mm = k.state === "mm";
  k.floor(-4, 4, -4, 4, k.tex(mottled("#8a6a4a", 45, 0.06), 0.9, [0.4, 0.4]));
  k.floor(-1.6, 1.8, -2.0, 1.2, k.flat("#7a4a3a"), 0.005);
  const wall = k.tex(mottled("#d8c9a8", 46, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-3, 4, -3, -2.6, 0, 3, wall); k.wall(-3, -2.6, 3, -2.6, 0, 3, wall); k.wall(3, -2.6, 3, 4, 0, 3, wall);
  k.box(6, 0.2, 0.05, "#6a4a32", [0, 2.8, -2.52]);
  // the window: night Tokyo (a card), curtains
  k.card(1.5, 1.7, (g, W, H) => { g.fillStyle = "#26304a"; g.fillRect(0, 0, W, H); for (let i = 0; i < 70; i++) { g.fillStyle = ["#f2cf7a", "#e98a6a", "#cfd8e6"][i % 3]; g.fillRect(W * Math.random(), H * (0.45 + 0.55 * Math.random()), 5, 4); } g.fillStyle = "#1c2236"; for (let i = 0; i < 8; i++) g.fillRect(i * W / 8, H * (0.55 + 0.2 * ((i * 7) % 3) / 3), W / 9, H); }, [-1.1, 1.65, -2.53], { px: 200 });
  for (const s of [-1, 1]) k.box(0.4, 2.3, 0.08, "#8a5a4a", [-1.1 + s * 0.95, 1.45, -2.45], undefined, { r: 0.04 });
  k.box(1.6, 0.08, 0.15, "#efe6d0", [-1.1, 0.8, -2.45]);
  // DiMaggio's armchair, its back to us (right, foreground-ish), his hat on the side table, the warm lamp
  const ac = child(k, [1.75, 0, -0.3], 0.9);
  ac.box(0.8, 0.45, 0.75, "#5a6a5a", [0, 0.25, 0], undefined, { r: 0.08 }); ac.box(0.8, 0.85, 0.2, "#5a6a5a", [0, 0.6, -0.3], undefined, { r: 0.08 });
  for (const s of [-1, 1]) ac.box(0.16, 0.6, 0.75, "#536253", [s * 0.36, 0.35, 0], undefined, { r: 0.07 });
  const tb = child(k, [0.35, 0, -1.6]); tb.cyl(0.25, 0.25, 0.04, "#6a4a32", [0, 0.62, 0], undefined, 24); tb.cyl(0.03, 0.03, 0.6, "#6a4a32", [0, 0.31, 0]);
  tb.cyl(0.1, 0.1, 0.07, "#3a3a3e", [0.08, 0.68, 0.02], undefined, 20); tb.cyl(0.16, 0.16, 0.01, "#3a3a3e", [0.08, 0.645, 0.02], undefined, 24);
  tb.cyl(0.06, 0.08, 0.3, "#c9a24e", [-0.1, 0.79, -0.05]); tb.cyl(0.14, 0.22, 0.25, mm ? k.glow("#ffe2a8") : "#f2e2c0", [-0.1, 1.05, -0.05], undefined, 20);
  return {
    group: k.group,
    her: { who: "her54", at: [0.05, 0, 0.1], facing: 0.25, expr: mm ? "poise" : "plain", gaze: 0.5, lookDown: 0.2 },
    others: [{ who: "dimaggio", at: [0.95, 0, -1.25], facing: Math.PI - 0.25 }],
    cam: { pos: [-0.1, 0.7, 3.3], look: [0.3, 1.0, -0.6], fov: 48 },
    sun: { dir: [-0.5, 0.6, 0.6], col: "#ffe6c8", k: 0.9, hemi: ["#c9b89a", "#6a4a32", 1.0], half: 5 },
    lamps: [{ at: [0.25, 1.1, -1.6], col: "#ffd9a0", k: 7, dist: 5 }],
    glam: [0.25, 1.15, -1.5],
    bg: "#d8c9a8",
    cast: { shade: [1.08, 0.96, 1.16] as never },
    grade: { blur: 4 },
  };
};
void THREE; void paint; void rgba;
