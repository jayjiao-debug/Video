// S1 · 1955 · New York, Broadway at 45th (the cold open, lines 1-4). She walks under the 52-foot cut-out of "her"
// over the theatre: plain Norma Jeane below, the giant Marilyn above. Pavement (wet slate), shop fronts, a newsstand,
// a lamp post, the theatre's marquee with the title in bulbs (dead in her Norma state, chasing on as Marilyn), flat
// cut-out pedestrians. The Norma state is grey (tools/grade.py "grey"); the glam source is the marquee and the lit
// billboard above her. Where: she at (0, 0, 0) facing +z; the theatre front at z -3.2; the kerb at x 2.4.
import * as THREE from "three";
import { child, mottled, paint, paintFolk, rgba, shade, type K, type SetDef } from "./kit";
import { marquee, scarfAndGlasses } from "./props";

const GREY = "#8d9097", SLATE = "#5d636b";

export const s1Street = (k: K): SetDef => {
  if (k.opt === "B") return s1Grate(k);
  const mm = k.state === "mm";
  // the pavement (wet: a low roughness, painted puddle streaks) and the road
  const pave = k.tex(paint(512, 512, (g, W, H) => {
    g.fillStyle = "#6c7279"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#555b62"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 4); g.lineTo(W, i * H / 4); g.stroke(); }
    for (let i = 0; i < 9; i++) { g.fillStyle = rgba("#9aa3ad", 0.3); g.beginPath(); g.ellipse(W * Math.random(), H * Math.random(), W * 0.12, H * 0.03, 0, 0, 7); g.fill(); }
  }, true), 0.35, [0.5, 0.5]);
  k.floor(-8, 2.4, -3.2, 8, pave);
  k.box(0.25, 0.14, 11, "#9a9da2", [2.5, 0.07, 2.4]);
  k.floor(2.6, 14, -12, 8, k.flat(SLATE, 0.4), -0.02);
  // the theatre front: a tall facade, the marquee over the doors, the billboard frame on top
  const fac = k.tex(mottled("#8a7f78", 11, 0.06), 0.95, [0.4, 0.4]);
  k.box(9, 3.4, 0.4, fac, [-0.6, 1.7, -3.4], undefined, { cast: false });
  for (const x of [-2.4, -0.6, 1.2]) { k.box(1.2, 2.2, 0.1, "#3c3438", [x, 1.1, -3.18]); k.box(1.05, 1.0, 0.05, mm ? k.glow("#f6d590") : k.flat("#6e7480"), [x, 1.55, -3.12]); }
  const mq = child(k, [-0.6, 2.85, -2.7]);
  mq.box(5.0, 0.18, 1.3, "#4a3d36", [0, -0.5, 0.0]);
  marquee(mq, "采访玛丽莲·梦露的一天", mm, 4.6, 0.75);
  for (let i = 0; i < 22; i++) mq.ball(0.045, mm ? k.glow("#ffe7a2") : "#7c766c", [-2.4 + i * 0.228, -0.62, 0.62]);
  // the billboard: a scaffold and the giant cut-out of "her" (a painted card, lit as Marilyn)
  for (const x of [-2.8, -0.6, 1.6]) k.bar([x, 3.5, -3.5], [x, 8, -3.5], 0.06, "#3a3a40");
  k.card(3.3, 5.1, (g, W, H) => giantHer(g, W, H), [-0.6, 6.15, -3.25], { px: 120, alpha: true });
  k.box(5.4, 0.2, 0.6, "#3a3a40", [-0.6, 3.6, -3.3]);
  if (mm) for (const x of [-2.4, -1.2, 0.0, 1.2]) { k.cyl(0.1, 0.16, 0.3, "#2e2c30", [x, 3.85, -2.95], [-0.8, 0, 0]); k.ball(0.08, k.glow("#fff2c8"), [x, 3.95, -2.82]); }
  // shop fronts receding on the left
  for (let i = 0; i < 4; i++) {
    const z = -2.6 + i * 2.6, c = ["#7d7470", "#76797e", "#857a6e", "#6f747a"][i];
    k.box(0.4, 6, 2.5, c, [-5.2, 3, z + 1.2], undefined, { cast: false });
    k.box(0.1, 1.6, 1.8, k.flat("#9fb0bf", 0.3), [-4.98, 1.3, z + 1.2]);
    k.box(0.9, 0.08, 2.2, ["#5a6a5a", "#6a5a5a", "#5a5a6a", "#6a6a5a"][i], [-4.6, 2.4, z + 1.2], [0, 0, 0.35]);
  }
  // the newsstand, the lamp post
  const ns = child(k, [-3.6, 0, 1.2], 0.6);
  ns.box(1.2, 1.4, 0.8, "#5a5a4e", [0, 0.7, 0], undefined, { r: 0.03 }); ns.box(1.4, 0.1, 1.0, "#3e4a3e", [0, 1.45, 0.1]);
  for (let i = 0; i < 6; i++) ns.box(0.18, 0.24, 0.02, ["#e9e2d0", "#d8cfa8", "#cfd8e0"][i % 3], [-0.45 + i * 0.18, 0.95, 0.42]);
  k.cyl(0.06, 0.08, 4.2, "#2e3034", [2.1, 2.1, 0.8]); k.bar([2.1, 4.1, 0.8], [1.6, 4.25, 0.8], 0.04, "#2e3034");
  k.ball(0.16, mm ? k.glow("#fff0c8") : k.flat("#c9ccd0", 0.4), [1.55, 4.1, 0.8], [1, 1.3, 1]);
  // the far street: Times Square towers (a painted card), cut-out pedestrians
  k.card(26, 14, (g, W, H) => {
    g.fillStyle = mm ? "#5b6176" : "#9aa0a8"; g.fillRect(0, 0, W, H);
    const cols = ["#7c828c", "#848a92", "#6e747e", "#8a8e96"];
    for (let i = 0; i < 12; i++) { const x = (i / 12) * W, w = W / 13, h = H * (0.35 + ((i * 37) % 50) / 100); g.fillStyle = cols[i % 4]; g.fillRect(x, H - h, w, h); g.fillStyle = mm ? "#f2cf7a" : "#a9afb7"; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if ((r + c + i) % 3) g.fillRect(x + w * (0.15 + c * 0.28), H - h + 20 + r * 30, w * 0.14, 12); }
  }, [6, 7, -14], { px: 40 });
  k.card(8, 1.45, (g, W, H) => {
    const coats = ["#5d5a58", "#4a5058", "#6a625a", "#545a4e", "#3e3c42", "#6a6460"];
    for (let i = 0; i < 9; i++) paintFolk(g, (0.05 + i * 0.11) * W, H * 0.98, H * 0.9 * (0.85 + 0.15 * ((i * 7) % 3) / 2), { coat: coats[i % 6], hat: i % 2 ? "#3a3634" : undefined, back: i % 3 === 0 });
  }, [-1.6, 0.73, -2.5], { px: 120, alpha: true, lit: true });
  k.card(2, 1.35, (g, W, H) => { paintFolk(g, W * 0.3, H * 0.98, H * 0.95, { coat: "#4e4a48", hat: "#2e2c2c" }); paintFolk(g, W * 0.72, H * 0.98, H * 0.9, { coat: "#5a5e66" }); }, [3.2, 0.68, -1.6], { px: 120, alpha: true, lit: true, ry: -0.4 });
  void scarfAndGlasses; void shade; void THREE;
  return {
    group: k.group,
    her: { who: mm ? "herCoatMM" : "herCoatNJ", at: [0, 0, 0], facing: 0.35, expr: mm ? "poise" : "plain", gaze: mm ? -0.2 : 0.4 },
    cam: { pos: [1.1, 0.4, 4.4], look: [-0.3, 2.3, -1.5], fov: 58 },
    sun: { dir: [0.3, 0.8, 0.5], col: mm ? "#ffe2b0" : "#e6ebf2", k: 1.5, hemi: ["#c9d0da", "#6c7279", 1.2], half: 10 },
    glam: [-0.6, 2.4, -1.9],
    bg: mm ? "#3e4258" : "#a7adb5",
    grade: { blur: 4 },
  };
};

// S1 option B · Sept 1954 · Lexington Avenue at 52nd Street: a subway grate in the pavement with steam rising round
// her, shop fronts behind, the corner street sign, the same flat pedestrians. Glam source: the lit shop windows and the
// lamp. She stands on the grate at (0, 0, 0).
const s1Grate = (k: K): SetDef => {
  const mm = k.state === "mm";
  const pave = k.tex(paint(512, 512, (g, W, H) => {
    g.fillStyle = "#6c7279"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#555b62"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 4); g.lineTo(W, i * H / 4); g.stroke(); }
  }, true), 0.5, [0.5, 0.5]);
  k.floor(-8, 2.4, -3.2, 8, pave);
  k.box(0.25, 0.14, 11, "#9a9da2", [2.5, 0.07, 2.4]);
  k.floor(2.6, 14, -12, 8, k.flat(SLATE, 0.4), -0.02);
  // THE GRATE: a dark pit under a frame of iron bars, flush with the pavement
  k.box(1.5, 0.02, 1.0, "#1c1d22", [0, -0.004, 0.05], undefined, { cast: false });
  k.box(1.56, 0.03, 0.05, "#3a3c42", [0, 0.012, -0.47]); k.box(1.56, 0.03, 0.05, "#3a3c42", [0, 0.012, 0.57]);
  k.box(0.05, 0.03, 1.08, "#3a3c42", [-0.76, 0.012, 0.05]); k.box(0.05, 0.03, 1.08, "#3a3c42", [0.76, 0.012, 0.05]);
  for (let i = 1; i < 15; i++) k.box(0.025, 0.025, 1.0, "#43464d", [-0.75 + i * 0.1, 0.012, 0.05], undefined, { cast: false });
  for (const z of [-0.2, 0.3]) k.box(1.5, 0.025, 0.03, "#43464d", [0, 0.014, z], undefined, { cast: false });
  // the steam: soft white puffs rising out of the grate, thinning as they go (transparent painted planes)
  const puff = paint(256, 256, (g, W, H) => { for (let i = 0; i < 7; i++) { const x = W * (0.3 + 0.4 * Math.random()), y = H * (0.3 + 0.45 * Math.random()), r = W * (0.18 + 0.12 * Math.random()); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(240,242,246,0.4)"); gr.addColorStop(1, "rgba(240,242,246,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
  const steamM = new THREE.MeshBasicMaterial({ map: puff, transparent: true, depthWrite: false, opacity: mm ? 0.75 : 0.9, color: mm ? "#ffe8c0" : "#ffffff", toneMapped: false, side: THREE.DoubleSide });
  for (const [x, y, z, s] of [[-0.5, 0.3, -0.1, 0.75], [0.5, 0.35, 0.0, 0.8], [-0.55, 0.9, -0.35, 1.0], [0.6, 1.2, -0.45, 1.1], [-0.4, 1.9, -0.7, 1.4], [0.3, 2.4, -0.9, 1.7], [0.55, 0.2, 0.4, 0.55]] as [number, number, number, number][]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), steamM); m.position.set(x, y, z); m.rotation.z = x * 2; m.userData.noMask = true; m.layers.set(31); m.layers.enable(0); k.group.add(m);
  }
  // the shop fronts behind her: a five-storey brick block, a drugstore with a striped awning, a dress shop, a deli
  const brick = k.tex(paint(256, 256, (g, W, H) => { g.fillStyle = "#8a5a48"; g.fillRect(0, 0, W, H); g.fillStyle = "#7a4e3e"; for (let r = 0; r < 16; r++) for (let c = 0; c < 8; c++) g.fillRect(c * 32 + (r % 2) * 16, r * 16, 30, 14); }, true), 0.95, [1.2, 1.2]);
  k.box(10, 8, 0.4, brick, [-0.4, 4, -3.4], undefined, { cast: false });
  const shops: [number, string, string][] = [[-2.6, "#2e4a3e", "#e9e2d0"], [-0.4, "#6a2e34", "#e9d6a0"], [1.8, "#2e3e5a", "#e9e2d0"]];
  shops.forEach(([x, awn, stripe], i) => {
    k.box(1.9, 0.5, 0.1, "#2e2a2c", [x, 2.55, -3.15]);
    k.box(1.5, 1.6, 0.06, mm ? k.glow(["#f6d590", "#ffd88a", "#f2cf7a"][i]) : k.flat("#8a96a2", 0.3), [x - 0.15, 1.2, -3.17]);
    k.box(0.12, 1.9, 0.08, "#2e2a2c", [x - 0.95, 1.05, -3.14]); k.box(0.12, 1.9, 0.08, "#2e2a2c", [x + 0.9, 1.05, -3.14]);
    k.box(0.5, 2.0, 0.05, "#3a302c", [x + 0.65, 1.0, -3.16]);
    k.card(2.0, 0.55, (g, W, H) => { for (let j = 0; j < 10; j++) { g.fillStyle = j % 2 ? stripe : awn; g.fillRect(j * W / 10, 0, W / 10, H * 0.82); } g.fillStyle = awn; for (let j = 0; j < 10; j++) { g.beginPath(); g.arc((j + 0.5) * W / 10, H * 0.82, W / 20, 0, Math.PI); g.fill(); } }, [x, 2.15, -2.85], { rx: -0.6, lit: true, alpha: true, ink: true, px: 160 });
    for (let f = 0; f < 3; f++) for (let w = 0; w < 3; w++) k.box(0.5, 0.75, 0.05, mm ? k.glow(f + w + i & 1 ? "#f2cf7a" : "#5b6176") : k.flat("#7d8792", 0.35), [x - 0.6 + w * 0.6, 3.7 + f * 1.3, -3.18]);
  });
  // the corner: a lamp post with the street sign, a fire hydrant, a mailbox
  const PX = 1.05, PZ = -1.1;
  k.cyl(0.06, 0.08, 4.2, "#2e3034", [PX, 2.1, PZ]); k.bar([PX, 4.1, PZ], [PX - 0.5, 4.25, PZ], 0.04, "#2e3034");
  k.ball(0.16, mm ? k.glow("#fff0c8") : k.flat("#c9ccd0", 0.4), [PX - 0.55, 4.1, PZ], [1, 1.3, 1]);
  const sign = (txt: string, ry: number, y: number) => k.card(0.9, 0.18, (g, W, H) => { g.fillStyle = "#2f5a3e"; g.fillRect(0, 0, W, H); g.fillStyle = "#f2f0e6"; g.font = `bold ${Math.round(H * 0.6)}px FrSans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(txt, W / 2, H * 0.55); }, [PX + Math.sin(ry) * 0.07, y, PZ + Math.cos(ry) * 0.07], { ry, lit: true, ink: true, px: 400 });
  sign("LEXINGTON AV", -0.3, 2.45); sign("E 52 ST", Math.PI / 2 - 0.3, 2.25);
  const hy = child(k, [1.75, 0, -0.4]); hy.cyl(0.11, 0.13, 0.55, "#b8342e", [0, 0.28, 0]); hy.ball(0.12, "#b8342e", [0, 0.56, 0]); hy.cyl(0.04, 0.04, 0.3, "#b8342e", [0, 0.38, 0], [0, 0, Math.PI / 2]);
  const mb = child(k, [-3.6, 0, 0.6], 0.5); mb.box(0.5, 0.9, 0.45, "#2e4a7a", [0, 0.75, 0], undefined, { r: 0.12 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) mb.box(0.05, 0.32, 0.05, "#2e4a7a", [sx * 0.2, 0.16, sz * 0.17]);
  // the far avenue (a painted card), the flat pedestrians
  k.card(26, 14, (g, W, H) => {
    g.fillStyle = mm ? "#5b6176" : "#9aa0a8"; g.fillRect(0, 0, W, H);
    const cols = ["#7c828c", "#848a92", "#6e747e", "#8a8e96"];
    for (let i = 0; i < 12; i++) { const x = (i / 12) * W, w = W / 13, h = H * (0.35 + ((i * 37) % 50) / 100); g.fillStyle = cols[i % 4]; g.fillRect(x, H - h, w, h); g.fillStyle = mm ? "#f2cf7a" : "#a9afb7"; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if ((r + c + i) % 3) g.fillRect(x + w * (0.15 + c * 0.28), H - h + 20 + r * 30, w * 0.14, 12); }
  }, [6, 7, -14], { px: 40 });
  k.card(8, 1.45, (g, W, H) => {
    const coats = ["#5d5a58", "#4a5058", "#6a625a", "#545a4e", "#3e3c42", "#6a6460"];
    for (let i = 0; i < 9; i++) paintFolk(g, (0.05 + i * 0.11) * W, H * 0.98, H * 0.9 * (0.85 + 0.15 * ((i * 7) % 3) / 2), { coat: coats[i % 6], hat: i % 2 ? "#3a3634" : undefined, back: i % 3 === 0 });
  }, [-1.6, 0.73, -2.5], { px: 120, alpha: true, lit: true });
  k.card(2, 1.35, (g, W, H) => { paintFolk(g, W * 0.3, H * 0.98, H * 0.95, { coat: "#4e4a48", hat: "#2e2c2c" }); paintFolk(g, W * 0.72, H * 0.98, H * 0.9, { coat: "#5a5e66" }); }, [3.2, 0.68, -1.6], { px: 120, alpha: true, lit: true, ry: -0.4 });
  return {
    group: k.group,
    her: { who: mm ? "herCoatMM" : "herCoatNJ", at: [0, 0, 0], facing: 0.35, expr: mm ? "poise" : "plain", gaze: mm ? -0.2 : 0.4 },
    cam: { pos: [0.9, 0.75, 4.4], look: [-0.2, 1.4, -1.5], fov: 56 },
    sun: { dir: [0.3, 0.8, 0.5], col: mm ? "#ffe2b0" : "#e6ebf2", k: 1.5, hemi: ["#c9d0da", "#6c7279", 1.2], half: 10 },
    glam: [-0.4, 1.6, -2.6],
    bg: mm ? "#3e4258" : "#a7adb5",
    grade: { blur: 4 },
  };
};

/** the giant cut-out: a 50-foot "her" in an ivory halter dress, arms out, platinum curls (painted, house style) */
const giantHer = (g: CanvasRenderingContext2D, W: number, H: number) => {
  const ink = "#2a2430", cx = W * 0.5; g.lineWidth = W * 0.012; g.strokeStyle = ink; g.lineJoin = "round";
  // legs
  g.fillStyle = "#2a2a31"; for (const s of [-1, 1]) { g.beginPath(); g.roundRect(cx + s * W * 0.06 - W * 0.025, H * 0.62, W * 0.05, H * 0.34, W * 0.02); g.fill(); g.stroke(); }
  // skirt flaring (the halter dress, sunray pleats)
  g.fillStyle = "#f6f3ea"; g.beginPath(); g.moveTo(cx - W * 0.12, H * 0.42); g.quadraticCurveTo(cx - W * 0.42, H * 0.6, cx - W * 0.4, H * 0.7); g.quadraticCurveTo(cx, H * 0.76, cx + W * 0.4, H * 0.7); g.quadraticCurveTo(cx + W * 0.42, H * 0.6, cx + W * 0.12, H * 0.42); g.closePath(); g.fill(); g.stroke();
  g.strokeStyle = "#cfd3da"; g.lineWidth = W * 0.004; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(cx + i * W * 0.01, H * 0.44); g.lineTo(cx + i * W * 0.06, H * 0.72); g.stroke(); }
  g.strokeStyle = ink; g.lineWidth = W * 0.012;
  // bodice and arms out
  g.fillStyle = "#f2efe6"; g.beginPath(); g.roundRect(cx - W * 0.12, H * 0.27, W * 0.24, H * 0.17, W * 0.06); g.fill(); g.stroke();
  g.fillStyle = "#fbf6ec"; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * W * 0.1, H * 0.3); g.quadraticCurveTo(cx + s * W * 0.3, H * 0.25, cx + s * W * 0.44, H * 0.16); g.lineTo(cx + s * W * 0.46, H * 0.19); g.quadraticCurveTo(cx + s * W * 0.3, H * 0.3, cx + s * W * 0.11, H * 0.35); g.closePath(); g.fill(); g.stroke(); }
  // head, curls
  g.fillStyle = "#fdf8ee"; for (let i = 0; i < 9; i++) { const a = Math.PI * (0.95 + i * 0.14); g.beginPath(); g.arc(cx + Math.cos(a) * W * 0.12, H * 0.15 + Math.sin(a) * W * 0.1, W * 0.06, 0, 7); g.fill(); g.stroke(); }
  g.fillStyle = "#fbf6ec"; g.beginPath(); g.arc(cx, H * 0.17, W * 0.115, 0, 7); g.fill(); g.stroke();
  g.fillStyle = "#cf1f2e"; g.beginPath(); g.ellipse(cx, H * 0.2, W * 0.03, W * 0.014, 0, 0, 7); g.fill();
  g.fillStyle = ink; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * W * 0.045, H * 0.16, W * 0.014, W * 0.008, 0, 0, 7); g.fill(); }
  g.beginPath(); g.arc(cx + W * 0.06, H * 0.19, W * 0.005, 0, 7); g.fill();
};
