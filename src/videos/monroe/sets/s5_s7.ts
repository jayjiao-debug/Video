// S5 · 1955 · the Actors Studio (no Marilyn state), S6 · 1955 · a her hotel apartment (the neon through the window)
// b the Mocambo (the flash on her table), S7 · late 1955 · Fox boardroom (no Marilyn state).
// Where: she at (0, 0, 0) facing +z unless noted.
import * as THREE from "three";
import { child, mottled, paint, paintFolk, rgba, shade, boards, tiles, type K, type SetDef } from "./kit";
import { phone, contract, standMic } from "./props";

const chair = (k: K, x: number, z: number, ry = 0, coat?: string) => {
  const c = child(k, [x, 0, z], ry);
  c.box(0.4, 0.03, 0.38, "#a07850", [0, 0.44, 0]); c.box(0.4, 0.22, 0.03, "#a07850", [0, 0.72, -0.19]);
  for (const s of [-1, 1]) { c.bar([s * 0.18, 0, 0.18], [s * 0.18, 0.86, -0.2], 0.014, "#5a4a3a"); c.bar([s * 0.18, 0, -0.18], [s * 0.18, 0.44, 0.17], 0.014, "#5a4a3a"); }
  if (coat) c.box(0.42, 0.45, 0.08, coat, [0, 0.58, -0.24], [0.15, 0, 0], { r: 0.04 });
};

// ======================================================================================================== S5
export const s5Studio = (k: K): SetDef => {
  k.floor(-6, 6, -6, 6, k.tex(boards("#a07850", 7, 51), 0.9, [0.4, 0.4]));
  const pl = k.tex(mottled("#e6dfd2", 52, 0.05), 0.95, [0.3, 0.3]);
  k.wall(-4, -3, 4, -3, 0, 4.2, pl); k.wall(-4, 6, -4, -3, 0, 4.2, pl);
  // three tall windows in the back wall (winter light, a pale sky with bare branches)
  for (const x of [-2.4, -0.2, 2.0]) {
    k.card(1.1, 2.6, (g, W, H) => { g.fillStyle = "#dfe6ec"; g.fillRect(0, 0, W, H); g.strokeStyle = "#9aa2a8"; g.lineWidth = 4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * Math.random(), H); g.lineTo(W * Math.random(), H * 0.4); g.stroke(); } }, [x, 2.2, -2.93], { px: 120 });
    k.box(1.25, 0.08, 0.12, "#efe8da", [x, 0.88, -2.88]); k.box(0.05, 2.6, 0.06, "#efe8da", [x, 2.2, -2.9]); k.box(1.15, 0.05, 0.06, "#efe8da", [x, 2.2, -2.9]);
  }
  k.box(1.0, 0.6, 0.18, "#c9c2b4", [-1.3, 0.35, -2.82], undefined, { r: 0.04 });
  for (let i = 0; i < 6; i++) k.box(0.03, 0.55, 0.16, "#b5ad9e", [-1.72 + i * 0.17, 0.35, -2.8]);
  // rows of folding chairs; she in the back row (stands by her chair with the notebook)
  const coats = [undefined, "#7a6a5a", undefined, undefined, "#4a4a42", undefined, undefined];
  for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -2.2 + i * 0.68, z = 0.9 + r * 0.9; if (r === 0 && i === 3) continue; chair(k, x, z, Math.PI, coats[(i * 3 + r) % 7]); }
  chair(k, 0.4, -0.15, Math.PI); chair(k, -0.3, -0.15, Math.PI, "#3a3640");
  // the low platform at the front (toward the lens, left) with Strasberg's chair and his glass of water
  k.box(3.0, 0.22, 1.4, "#8a6a48", [-1.4, 0.11, 3.2]);
  chair(k, -0.95, 3.25, Math.PI + 0.35); k.cyl(0.03, 0.025, 0.1, k.flat("#cfe0ec", 0.2), [-0.45, 0.27, 3.0], undefined, 12);
  return {
    group: k.group,
    her: { who: "her55s", at: [0.05, 0, 0.2], facing: 0.15, expr: "plain", gaze: -0.4, lookDown: 0.15 },
    others: [{ who: "strasberg", at: [-0.95, 0.22, 3.05], facing: Math.PI + 0.35, expr: "stern" }],
    cam: { pos: [0.9, 1.35, 4.7], look: [-0.15, 0.95, -0.4], fov: 42 },
    sun: { dir: [0.1, 0.5, 1], col: "#eef2f6", k: 1.6, hemi: ["#e6eaee", "#a07850", 1.3], half: 7 },
    bg: "#e6dfd2",
  };
};

// ======================================================================================================== S6a
export const s6aApartment = (k: K): SetDef => {
  const mm = k.state === "mm";
  k.floor(-4, 4, -4, 4, k.tex(mottled("#6f6a7a", 61, 0.05), 0.95, [0.4, 0.4]));
  const wall = k.tex(mottled("#6f7f96", 62, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-3, 4, -3, -2.6, 0, 3, wall); k.wall(-3, -2.6, 3, -2.6, 0, 3, wall); k.wall(3, -2.6, 3, 4, 0, 3, wall);
  k.box(6, 0.12, 0.05, "#e6e0d4", [0, 0.08, -2.53]); k.box(6, 0.1, 0.05, "#e6e0d4", [0, 2.9, -2.53]);
  // the window, right of her: dusk over Manhattan, the red-and-white neon sign right outside (lit as Marilyn)
  k.card(1.5, 2.0, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mm ? "#2a2a4a" : "#8a9ab4"); gr.addColorStop(1, mm ? "#5a3a5a" : "#c9b8b0"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = mm ? "#1e1e30" : "#6a7484"; for (let i = 0; i < 6; i++) g.fillRect(i * W / 6, H * (0.4 + 0.15 * ((i * 5) % 3)), W / 7, H);
    // the neon: a frame of tubes and a sign of our own (no real brand)
    g.lineWidth = 10; g.strokeStyle = mm ? "#ff4a5a" : "#b88a8e"; g.strokeRect(W * 0.12, H * 0.14, W * 0.76, H * 0.32);
    g.fillStyle = mm ? "#fff2f2" : "#d9cfcc"; g.font = `bold ${H * 0.12}px sans-serif`; g.textAlign = "center"; g.fillText("HOTEL", W / 2, H * 0.35);
    if (mm) { g.shadowColor = "#ff4a5a"; g.shadowBlur = 30; g.strokeRect(W * 0.12, H * 0.14, W * 0.76, H * 0.32); }
  }, [0.85, 1.6, -2.53], { px: 200 });
  for (const s of [-1, 1]) k.box(0.35, 2.4, 0.08, "#c9b8a8", [0.85 + s * 0.95, 1.4, -2.45], undefined, { r: 0.04 });
  // the armchair, the side table with the white telephone, a floor lamp, a framed print
  const ac = child(k, [-1.2, 0, -1.4], 0.45);
  ac.box(0.85, 0.45, 0.8, "#c9b8a0", [0, 0.25, 0], undefined, { r: 0.09 }); ac.box(0.85, 0.85, 0.22, "#c9b8a0", [0, 0.6, -0.32], undefined, { r: 0.09 });
  for (const s of [-1, 1]) ac.box(0.18, 0.62, 0.8, "#bca88e", [s * 0.38, 0.36, 0], undefined, { r: 0.08 });
  const tb = child(k, [-0.45, 0, -1.2]); tb.box(0.5, 0.04, 0.4, "#5a4232", [0, 0.6, 0]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.bar([sx * 0.2, 0, sz * 0.15], [sx * 0.2, 0.6, sz * 0.15], 0.015, "#5a4232");
  phone(child(k, [-0.45, 0.62, -1.15], 0.3, 1.2));
  k.cyl(0.02, 0.02, 1.5, "#c9a24e", [-2.3, 0.75, -2.0]); k.cyl(0.18, 0.28, 0.3, mm ? k.glow("#ffe6b8") : "#efe2c8", [-2.3, 1.55, -2.0], undefined, 20);
  k.card(0.7, 0.5, (g, W, H) => { g.fillStyle = "#e6dcc6"; g.fillRect(0, 0, W, H); g.fillStyle = "#8aa0b4"; g.fillRect(W * 0.08, H * 0.1, W * 0.84, H * 0.8); g.fillStyle = "#c9b48a"; g.beginPath(); g.arc(W * 0.5, H * 0.6, H * 0.25, Math.PI, 0); g.fill(); }, [-1.2, 1.9, -2.52], { lit: true, ink: true, px: 300 });
  return {
    group: k.group,
    her: { who: "her55s", at: [0.05, 0, 0.1], facing: -0.25, expr: mm ? "poise" : "plain", gaze: 0.4 },
    cam: { pos: [1.2, 0.72, 3.3], look: [0.3, 1.0, -0.5], fov: 44 },
    sun: { dir: [0.5, 0.6, 0.6], col: "#e6e8f0", k: 1.2, hemi: ["#b8c2d4", "#6f6a7a", 1.1], half: 5 },
    lamps: [{ at: [-2.3, 1.5, -1.8], col: "#ffe2b0", k: 3, dist: 4 }],
    glam: [0.85, 1.9, -2.3],
    bg: "#6f7f96",
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S6b
export const s6bMocambo = (k: K): SetDef => {
  const mm = k.state === "mm";
  k.floor(-6, 6, -6, 6, k.tex(tiles("#3a2a2e", "#4a3236", 4, "#2a1e22"), 0.6, [0.4, 0.4]));
  const wall = k.tex(mottled("#d9c49a", 63, 0.05), 0.95, [0.4, 0.4]);
  k.wall(-5, -4, 5, -4, 0, 4, wall); k.wall(-5, 6, -5, -4, 0, 4, wall);
  // the glass aviary on the back wall: a framed glass case full of parrots and cockatoos (a painted card)
  k.box(4.4, 2.6, 0.12, "#c9a24e", [-1.0, 2.2, -3.9]);
  k.card(4.2, 2.4, (g, W, H) => {
    g.fillStyle = "#7aa894"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#5a7a4a"; g.lineWidth = 8; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(W * Math.random(), H); g.quadraticCurveTo(W * Math.random(), H * 0.5, W * Math.random(), H * 0.1); g.stroke(); }
    g.fillStyle = "#4e7a46"; for (let i = 0; i < 30; i++) { g.beginPath(); g.ellipse(W * Math.random(), H * Math.random(), 22, 9, Math.random() * 3, 0, 7); g.fill(); }
    const bird = (x: number, y: number, body: string, head: string, s: number) => { g.strokeStyle = "#2a2430"; g.lineWidth = 3; g.fillStyle = body; g.beginPath(); g.ellipse(x, y, 16 * s, 28 * s, 0.2, 0, 7); g.fill(); g.stroke(); g.fillStyle = head; g.beginPath(); g.arc(x - 4 * s, y - 30 * s, 13 * s, 0, 7); g.fill(); g.stroke(); g.fillStyle = body; g.beginPath(); g.moveTo(x, y + 20 * s); g.lineTo(x + 10 * s, y + 60 * s); g.lineTo(x - 4 * s, y + 24 * s); g.fill(); g.stroke(); };
    bird(W * 0.15, H * 0.35, "#3a8a4a", "#e3b743", 1.2); bird(W * 0.35, H * 0.6, "#f2efe6", "#f2efe6", 1.1); bird(W * 0.55, H * 0.3, "#2e5a9a", "#e3b743", 1.0); bird(W * 0.75, H * 0.55, "#3a8a4a", "#3a8a4a", 1.2); bird(W * 0.88, H * 0.25, "#f2efe6", "#e3d9a0", 1.0);
    g.fillStyle = "rgba(255,255,255,0.18)"; g.beginPath(); g.moveTo(W * 0.1, 0); g.lineTo(W * 0.25, 0); g.lineTo(W * 0.05, H); g.lineTo(0, H); g.fill();
    g.strokeStyle = "#c9a24e"; g.lineWidth = 6; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, H); g.stroke(); }
  }, [-1.0, 2.2, -3.83], { px: 160 });
  // the small stage for Ella (right, behind), a mic, a curtain
  k.box(2.4, 0.3, 1.6, "#5a2a30", [1.9, 0.15, -2.8]);
  k.box(2.6, 3.2, 0.1, "#7a2a33", [1.9, 1.9, -3.75], undefined, { r: 0.04 });
  standMic(child(k, [1.5, 0.3, -2.4]), 1.25);
  // red banquettes along the left wall, white-clothed tables; her front table beside her
  for (let i = 0; i < 3; i++) { const z = -2.8 + i * 1.6; k.box(0.6, 0.45, 1.3, "#7a2a33", [-4.4, 0.22, z], undefined, { r: 0.08 }); k.box(0.25, 0.9, 1.3, "#7a2a33", [-4.75, 0.6, z], undefined, { r: 0.08 }); }
  const table = (x: number, z: number, s = 1) => { const t = child(k, [x, 0, z], 0, s); t.cyl(0.36, 0.38, 0.6, "#f4f0e6", [0, 0.3, 0], undefined, 24); t.cyl(0.4, 0.4, 0.02, "#f4f0e6", [0, 0.6, 0], undefined, 24); t.cyl(0.04, 0.05, 0.12, "#c9a24e", [0.1, 0.67, 0]); t.ball(0.025, k.glow("#ffd890"), [0.1, 0.75, 0]); t.cyl(0.03, 0.025, 0.12, "#e9e2ff", [-0.12, 0.66, 0.05]); };
  table(-0.45, -0.1); table(-2.6, -1.6); table(-0.2, -2.2); table(-1.4, -3.0);
  // the rest of the room (a few guests as cut-outs at the back)
  k.card(5, 1.4, (g, W, H) => { for (let i = 0; i < 7; i++) paintFolk(g, (0.08 + i * 0.13) * W, H * 0.98, H * 0.85, { coat: ["#2a2a30", "#4a3a5a", "#2a2a30", "#6a2a3a"][i % 4], cam: i === 2 || i === 5 }); }, [-1.0, 0.7, -2.6], { px: 120, alpha: true, lit: true });
  return {
    group: k.group,
    her: { who: "her56", at: [0.45, 0, 0.3], facing: -0.35, expr: mm ? "beam" : "talk", gaze: 0.5 },
    others: [{ who: "ella", at: [1.7, 0.3, -2.75], facing: -0.1, expr: "smile" }],
    cam: { pos: [0.9, 0.75, 3.6], look: [0.4, 1.05, -0.8], fov: 46 },
    sun: { dir: [0.2, 0.8, 0.4], col: "#ffe2c0", k: 1.0, hemi: ["#d9b890", "#4a3236", 1.0], half: 7 },
    lamps: [{ at: [2.4, 2.6, -2.0], col: "#ffd8a0", k: 6, dist: 5 }, { at: [-0.75, 0.9, -0.2], col: "#ffd890", k: 1.5, dist: 2 }],
    glam: [-0.6, 1.3, 2.0],
    bg: "#3a2a2e",
    cast: { shade: [1.08, 0.96, 1.16] as never },
    grade: { blur: 4 },
  };
};

// ======================================================================================================== S7
export const s7Boardroom = (k: K): SetDef => {
  k.floor(-6, 6, -8, 6, k.tex(mottled("#5a4a40", 71, 0.05), 0.9, [0.4, 0.4]));
  const wall = k.tex(boards("#6b4630", 10, 72), 0.9, [0.6, 0.6]);
  k.wall(-3.2, 6, -3.2, -7, 0, 3.4, wall);
  // the big window over the lot (right side and the far end): sound stages and the water tower
  k.card(9, 3.0, (g, W, H) => {
    g.fillStyle = "#cfe0ec"; g.fillRect(0, 0, W, H);
    g.fillStyle = "#c9bfa8"; for (let i = 0; i < 6; i++) { g.fillRect(i * W / 6 + 10, H * 0.55, W / 7, H * 0.45); g.fillStyle = i % 2 ? "#bfb49c" : "#c9bfa8"; }
    const tx = W * 0.62; g.fillStyle = "#8a8a8e"; g.fillRect(tx - 40, H * 0.32, 80, H * 0.22); for (const s of [-1, 1]) g.fillRect(tx + s * 34, H * 0.5, 6, H * 0.4);
    g.beginPath(); g.moveTo(tx - 46, H * 0.32); g.lineTo(tx, H * 0.2); g.lineTo(tx + 46, H * 0.32); g.fill();
    g.fillStyle = "#4a4a54"; g.font = `bold ${H * 0.07}px sans-serif`; g.textAlign = "center"; g.fillText("STUDIO", tx, H * 0.45);
  }, [3.15, 1.8, -1.5], { ry: -Math.PI / 2, px: 80 });
  for (let z = -6; z <= 3; z += 1.5) k.box(0.1, 3.0, 0.1, "#4a3426", [3.1, 1.6, z]);
  k.box(0.12, 0.1, 9.5, "#4a3426", [3.1, 0.25, -1.5]);
  k.wall(-3.2, -6.5, 3.2, -6.5, 0, 3.4, wall);
  // the long walnut table running away from us; five grey suits in a row on its right side; the contract at its head
  k.box(1.3, 0.06, 5.6, "#6b4630", [0.6, 0.62, -2.6], undefined, { r: 0.02 });
  for (const z of [-5.0, -0.2]) k.box(0.9, 0.6, 0.12, "#4a3426", [0.6, 0.3, z]);
  for (let i = 0; i < 5; i++) { const z = -0.9 - i * 0.95; k.box(0.5, 0.75, 0.5, "#3a2a22", [1.62, 0.37, z], undefined, { r: 0.05 }); k.cyl(0.06, 0.06, 0.01, "#9a948a", [1.05, 0.66, z], undefined, 16); }
  contract(child(k, [0.35, 0.65, -0.35], 0.3, 1.3));
  k.cyl(0.07, 0.05, 0.22, k.flat("#cfe0ec", 0.2), [0.6, 0.76, -2.0], undefined, 16);
  return {
    group: k.group,
    her: { who: "her55f", at: [-0.4, 0, 0.25], facing: 0.2, expr: "poise", gaze: 0.3 },
    others: [0, 1, 2, 3, 4].map((i) => ({ who: "foxExec", at: [1.62, 0, -0.9 - i * 0.95] as [number, number, number], facing: -Math.PI / 2, seat: 0.5, expr: i === 0 ? "gape" : "plain" })),
    cam: { pos: [-0.95, 0.55, 2.8], look: [0.35, 1.0, -1.2], fov: 48 },
    sun: { dir: [0.9, 0.4, 0.1], col: "#e8eef6", k: 1.7, hemi: ["#cfd8e2", "#5a4a40", 1.1], half: 8 },
    bg: "#cfe0ec",
  };
};
void THREE; void paint; void rgba; void shade;
