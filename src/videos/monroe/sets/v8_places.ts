// THE FIVE PLACES of the v8 script (采访玛丽莲·梦露的一天, one day in New York, Fri 17 Feb 1956; v8/PLACES_V8.md).
//   P1 the street (from S1, the 52-foot cut-out dropped): the theatre and its marquee, the newsstand of twenty "her"
//      covers, the subway entrance where she turns to the lens, a cab, the crowd, the pack in the gold state
//   P2 the subway car: benches, poles, straps, fans, bulbs, ad cards, black windows, her reflection, the tabloid man
//   P3 the church outside (432 W 44th St, never named): brick Greek Revival, day and night
//   P4 the narrow wooden staircase: bare bulb, the sign-in sheet, two paper cups
//   P5 the hall (from S5): chairs packed to the walls, the work light, the Anna Christie table, the door flat
// The angle comes in through K.opt (the first word; "-" joins more): P1 hero | news | chase, P2 strap | reflect,
// P3 day | night | nightwide, P4 low | sheet, P5 back | play. State "nj" = plain (natural light), "mm" = the gold state.
// Frame 540 x 960: her and what matters inside x 55-485, above y 745; the reporter's hands never in frame.
import * as THREE from "three";
import { child, mottled, paint, paintFolk, rgba, shade, boards, rng, type K, type SetDef, type Fig, type V3, type G2 } from "./kit";
import { marquee, speedGraphic } from "./props";
import { newsstand, subwayEntrance, taxi, tabloid, strap, ceilingFan, paintAd, paintReflection, signInSheet, paperCup, workLight, whiskey, glass, suitcase, doorFlat, foldingChair, haze, paintHer } from "./v8_props";

const SLATE = "#5d636b";
const has = (k: K, w: string) => k.opt.split("-").includes(w);
const folkCard = (k: K, w: number, h: number, at: V3, n: number, seed: number, o: { ry?: number; cam?: number; coats?: string[]; dark?: boolean } = {}) =>
  k.card(w, h, (g, W, H) => {
    const coats = o.coats ?? ["#5d5a58", "#4a5058", "#6a625a", "#545a4e", "#3e3c42", "#6a6460", "#5a4a4a"], r = rng(seed);
    for (let i = 0; i < n; i++) { const hh = H * 0.9 * (0.82 + 0.18 * r()); paintFolk(g, (0.5 + i) / n * W + (r() - 0.5) * W / n * 0.5, H * 0.98, hh, { coat: coats[i % coats.length], hat: r() < 0.5 ? "#3a3634" : undefined, cam: o.cam !== undefined && i % o.cam === 0, skin: o.dark ? "#cfc6bc" : undefined }); }
  }, at, { px: 120, alpha: true, lit: true, ry: o.ry ?? 0 });
/** night on a set built in day paint (setstill builds every set with the day fill): the lit paint takes a fifth of
 *  the environment light, the unlit painted cards go blue-grey (glows and additive flashes stay as they are) */
const nightPass = (k: K, card = "#56607a", env = 0.18) => {
  const seen = new Set<THREE.Material>();
  k.group.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!m || seen.has(m)) return; seen.add(m);
    const b = m as THREE.MeshBasicMaterial, st = m as THREE.MeshStandardMaterial;
    if (b.isMeshBasicMaterial) { if (b.map && b.blending !== THREE.AdditiveBlending) b.color.set(card); return; }
    if (st.envMapIntensity !== undefined) st.envMapIntensity *= env;
  });
};
/** a painted flash going off (additive, NOINK): white core, warm halo */
const flashCard = (k: K, at: V3, s: number, ry = 0) => {
  const t = paint(128, 128, (c, W, H) => { const gr = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, "rgba(255,255,252,1)"); gr.addColorStop(0.25, "rgba(255,248,225,0.85)"); gr.addColorStop(1, "rgba(255,230,170,0)"); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  m.position.set(...at); m.rotation.y = ry; m.layers.set(31); m.layers.enable(0); m.userData.noMask = true; k.group.add(m); return m;
};

// ======================================================================================================== P1
// Where: the theatre front at z -3.4 (marquee centred x 0.6), the shops on the left (x -5.2), the newsstand on the left
// pavement (x -2.6), the subway entrance on the right pavement (open end at x 1.6, z 0.8, stairs down toward -z), the
// kerb at x 2.4, the road beyond. She turns at the top of the stairs (1.6, 0, 0.95) with the marquee behind and above.
export const p1Street = (k: K): SetDef => {
  const mm = k.state === "mm";
  const angle = has(k, "news") ? "news" : has(k, "chase") ? "chase" : "hero";
  const pave = k.tex(paint(512, 512, (g, W, H) => {
    g.fillStyle = "#6c7279"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#555b62"; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * W / 4, 0); g.lineTo(i * W / 4, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 4); g.lineTo(W, i * H / 4); g.stroke(); }
    const r = rng(17); for (let i = 0; i < 9; i++) { g.fillStyle = rgba("#9aa3ad", 0.3); g.beginPath(); g.ellipse(W * r(), H * r(), W * 0.12, H * 0.03, 0, 0, 7); g.fill(); }
  }, true), 0.35, [0.5, 0.5]);
  // the pavement round the opening (x 1.0..2.2, z -1.24..0.8)
  const HX0 = 1.0, HX1 = 2.2, HZ0 = -1.28, HZ1 = 0.8;
  k.floor(-8, HX0, -3.2, 8, pave); k.floor(HX1, 2.4, -3.2, 8, pave); k.floor(HX0, HX1, -3.2, HZ0, pave); k.floor(HX0, HX1, HZ1, 8, pave);
  k.box(0.25, 0.14, 11.2, "#9a9da2", [2.5, 0.07, 2.4]);
  k.floor(2.6, 14, -12, 9, k.flat(SLATE, 0.4), -0.02);
  for (let z = -3; z < 9; z += 1.6) k.box(0.08, 0.005, 0.8, "#c9c4a8", [5.2, -0.012, z], undefined, { cast: false });
  // the theatre front, its doors (lit in gold), the marquee in bulbs
  const fac = k.tex(mottled("#8a7f78", 11, 0.06), 0.95, [0.4, 0.4]);
  k.box(8.4, 6.5, 0.4, fac, [-1.6, 3.25, -3.4], undefined, { cast: false });
  k.box(0.4, 6.5, 6, fac, [2.45, 3.25, -6.4], undefined, { cast: false });
  for (const x of [-2.3, -0.5, 1.3]) { k.box(1.2, 2.2, 0.1, "#3c3438", [x, 1.1, -3.18]); k.box(1.05, 1.0, 0.05, mm ? k.glow("#f6d590") : k.flat("#6e7480"), [x, 1.55, -3.12]); }
  const mq = child(k, [1.4, 3.75, -2.75]);
  mq.box(4.4, 0.18, 1.3, "#4a3d36", [0, -0.5, 0.0]);
  marquee(mq, "采访玛丽莲·梦露的一天", mm, 4.0, 0.68);
  for (let i = 0; i < 20; i++) mq.ball(0.045, mm ? k.glow("#ffe7a2") : "#7c766c", [-2.1 + i * 0.221, -0.62, 0.62]);
  // upper floors: windows (lit in gold), a painted vertical blade sign
  for (let f = 0; f < 3; f++) for (let w = 0; w < 7; w++) k.box(0.55, 0.75, 0.05, mm && (f + w) % 3 ? k.glow("#f2cf7a") : k.flat("#7d8792", 0.35), [-5.0 + w * 1.15, 4.85 + f * 0.8, -3.18]);
  k.card(0.5, 2.4, (g, W, H) => { g.fillStyle = "#3a2f2a"; g.fillRect(0, 0, W, H); g.fillStyle = mm ? "#ffe9a8" : "#a89e90"; g.font = `bold ${W * 0.62}px FrSans, sans-serif`; g.textAlign = "center"; "THEATRE".split("").forEach((c, i) => g.fillText(c, W / 2, H * (0.14 + i * 0.125))); }, [2.0, 5.4, -2.95], { ry: -0.25, lit: !mm, ink: true, px: 200 });
  // shop fronts receding on the left
  for (let i = 0; i < 4; i++) {
    const z = -2.6 + i * 2.6, c = ["#7d7470", "#76797e", "#857a6e", "#6f747a"][i];
    k.box(0.4, 6, 2.5, c, [-5.2, 3, z + 1.2], undefined, { cast: false });
    k.box(0.1, 1.6, 1.8, mm ? k.glow(["#f6d590", "#ffd88a", "#f2cf7a", "#f6d590"][i]) : k.flat("#9fb0bf", 0.3), [-4.98, 1.3, z + 1.2]);
    k.box(0.9, 0.08, 2.2, ["#5a6a5a", "#6a5a5a", "#5a5a6a", "#6a6a5a"][i], [-4.6, 2.4, z + 1.2], [0, 0, 0.35]);
  }
  // THE NEWSSTAND on the left pavement, its front turned toward the walk (and the lens); the vendor at its side
  newsstand(child(k, [-2.5, 0, 0.3], 0.75));
  // THE SUBWAY ENTRANCE on the right pavement
  subwayEntrance(child(k, [1.6, 0, HZ1]), { w: 1.2, d: 2.0, lit: mm });
  // a street lamp, a hydrant, a mailbox
  k.cyl(0.06, 0.08, 4.2, "#2e3034", [2.25, 2.1, 3.4]); k.bar([2.25, 4.1, 3.4], [1.75, 4.25, 3.4], 0.04, "#2e3034");
  k.ball(0.16, mm ? k.glow("#fff0c8") : k.flat("#c9ccd0", 0.4), [1.7, 4.1, 3.4], [1, 1.3, 1]);
  const hy = child(k, [2.15, 0, -2.0]); hy.cyl(0.11, 0.13, 0.55, "#b8342e", [0, 0.28, 0]); hy.ball(0.12, "#b8342e", [0, 0.56, 0]); hy.cyl(0.04, 0.04, 0.3, "#b8342e", [0, 0.38, 0], [0, 0, Math.PI / 2]);
  // THE CAB at the kerb (braking in gold)
  taxi(child(k, [3.35, 0, mm ? -2.8 : -5.5], Math.PI + (mm ? -0.08 : 0)), { lit: mm, braking: mm });
  // the far street: towers (a painted card), the far pedestrians as cut-outs
  k.card(30, 15, (g, W, H) => {
    g.fillStyle = mm ? "#5b6176" : "#9aa0a8"; g.fillRect(0, 0, W, H);
    const cols = ["#7c828c", "#848a92", "#6e747e", "#8a8e96"];
    for (let i = 0; i < 14; i++) { const x = (i / 14) * W, w = W / 15, h = H * (0.35 + ((i * 37) % 50) / 100); g.fillStyle = cols[i % 4]; g.fillRect(x, H - h, w, h); g.fillStyle = mm ? "#f2cf7a" : "#a9afb7"; for (let r = 0; r < 8; r++) for (let c = 0; c < 3; c++) if ((r + c + i) % 3) g.fillRect(x + w * (0.15 + c * 0.28), H - h + 20 + r * 30, w * 0.14, 12); }
  }, [4, 7, -16], { px: 40 });
  folkCard(k, 6, 1.4, [-1.0, 0.7, -2.7], 9, 3);
  folkCard(k, 3, 1.35, [4.3, 0.68, -2.2], 3, 5, { ry: -0.3 });
  // THE CROWD: rig extras in winter coats near her; in gold they have turned in and the pack has arrived
  const others: Fig[] = [];
  const walk = (who: string, x: number, z: number, facing: number, gaze = 0): Fig => ({ who, at: [x, 0, z], facing, pose: "walk", expr: "plain", gaze });
  if (!mm) {
    if (angle === "hero") others.push(walk("pedA", -0.5, 1.7, -Math.PI / 2 + 0.2), walk("pedW", 0.25, -0.9, 0.4), walk("pedB", -1.3, -0.4, Math.PI - 0.3), walk("pedW2", -1.75, 2.1, Math.PI / 2 + 0.3), walk("pedD", -0.2, 0.2, 1.5));
    if (angle === "news") others.push({ who: "vendor", at: [-1.77, 0, -0.38], facing: 0.55, expr: "plain", gaze: 0.5 }, walk("pedB", -0.6, -0.6, Math.PI + 0.4), walk("pedW2", 0.5, 0.6, -Math.PI / 2), walk("pedA", -1.9, -1.4, 0.2));
    if (angle === "chase") others.push(walk("pedA", 0.0, -0.5, 0.1), walk("pedW", 1.5, -1.6, -0.1), walk("pedB", -0.9, 0.6, 0.2), walk("pedC", -0.4, -2.2, Math.PI), walk("pedW3", 1.75, -0.3, 0.15), walk("pedD", -1.6, -1.2, 0.3));
  } else {
    // turned in toward her, and the pack (Speed Graphics up) fanned round the front
    const at = (x: number, z: number) => Math.atan2(1.6 - x, 0.95 - z);
    others.push({ who: "pedW", at: [-0.45, 0, 0.9], facing: at(-0.45, 0.9), expr: "oh" }, { who: "pedA", at: [-1.0, 0, -0.3], facing: at(-1.0, -0.3), expr: "gape" }, { who: "pedB", at: [0.0, 0, -1.5], facing: at(0.0, -1.5), expr: "shout" });
    for (const [who, x, z] of [["pressShoot", 0.5, 1.75], ["press2", 0.3, 0.25], ["pressShoot", 0.8, -0.85], ["press1", 2.55, 2.0], ["pressShoot", 2.8, 0.35], ["press2", 0.95, -2.1], ["pressShoot", 2.05, -2.2]] as [string, number, number][])
      others.push({ who, at: [x, 0, z], facing: at(x, z), expr: who === "press2" ? "shout" : "plain" });
    for (const [x, y, z, s2] of [[0.62, 1.42, 1.95, 0.55], [2.3, 1.55, -2.1, 0.7], [-1.6, 1.3, -1.2, 0.6]] as [number, number, number, number][]) flashCard(k, [x, y, z], s2);
    folkCard(k, 3.2, 1.45, [-2.4, 0.72, -1.5], 5, 9, { cam: 2, ry: 0.5 });
  }
  // (pass 2, 5 Dec: Jay picked disguise B, the headscarf and dark glasses: it is the default now; "dA" = the scarf alone)
  const herWho = mm ? "herCoatMM" : has(k, "dA") ? "herCoatNJ" : has(k, "dC") ? "herCoatBand" : "herCoatShades";
  let her: Fig, cam: SetDef["cam"];
  if (angle === "news") {
    her = { who: herWho, at: [-1.92, 0, 0.99], facing: 1.55, pose: "walk", expr: "plain", gaze: -0.45 };
    cam = { pos: [0.79, 1.1, 3.25], look: [-2.32, 0.86, 0.13], fov: 50 };
  } else if (angle === "chase") {
    her = { who: herWho, at: [0.55, 0, 0.9], facing: Math.PI + 0.85, pose: "walk", expr: "plain" };
    cam = { pos: [0.75, 1.12, 3.75], look: [0.15, 0.72, -3.0], fov: 52 };
  } else {
    her = { who: herWho, at: [1.6, 0, 0.98], facing: -0.12, expr: mm ? "poise" : "plain", gaze: mm ? 0 : 0.1 };
    cam = { pos: [1.55, 0.95, 5.7], look: [1.3, 1.45, -2.0], fov: 50 };
  }
  void speedGraphic;
  return {
    group: k.group, her, others, cam,
    sun: { dir: [0.3, 0.8, 0.5], col: mm ? "#ffe2b0" : "#e6ebf2", k: 1.5, hemi: ["#c9d0da", "#6c7279", 1.2], half: 10 },
    glam: [1.1, 2.7, 3.0],
    bg: mm ? "#3e4258" : "#a7adb5",
  };
};

// ======================================================================================================== P2
// A packed 1950s car, rattling: the car runs along z (x -1.2..1.2, the end wall and its door at z -6). Long benches on
// both walls (seat 0.44), chrome poles, rails with leather straps, ceiling fans and bare bulbs down the middle, ad cards
// on the cove above the black windows, sliding doors. She hangs from a strap in the far right corner (0.62, 0, -4.7);
// the man with the tabloid stands beside her. "reflect": she faces the right window and her reflection is in it.
export const p2Subway = (k: K): SetDef => {
  const angle = has(k, "reflect") ? "reflect" : "strap";
  // the hands that hold a strap (world): those straps hang down to the hand
  const hold: V3[] = angle === "strap" ? [[0.5, 1.14, -4.45], [-0.5, 1.15, -5.07]] : [[0.5, 1.14, -3.72]];
  const Z0 = -6, Z1 = 3.5, X = 1.2, TOP = 2.0;
  const chromeM = k.flat("#c9ccd2", 0.3);
  k.floor(-X, X, Z0, Z1, k.tex(paint(256, 256, (g, W, H) => { g.fillStyle = "#5a5652"; g.fillRect(0, 0, W, H); g.fillStyle = "#4a4643"; for (let i = 0; i < 16; i++) g.fillRect(0, i * H / 16, W, H / 32); }, true), 0.8, [1, 1]));
  const lower = k.flat("#4f6e5c"), upper = k.flat("#d9dcc4"), ceil = k.flat("#e9e6d6");
  // the side walls: a dark green dado, cream above, black windows cut in as panels, and the ceiling with its coves
  for (const s of [-1, 1]) {
    k.box(0.08, 0.85, Z1 - Z0, lower, [s * X, 0.425, (Z0 + Z1) / 2], undefined, { cast: false });
    k.box(0.08, TOP - 0.85, Z1 - Z0, upper, [s * X, 0.85 + (TOP - 0.85) / 2, (Z0 + Z1) / 2], undefined, { cast: false });
    k.box(0.5, 0.06, Z1 - Z0, ceil, [s * (X - 0.2), TOP + 0.08, (Z0 + Z1) / 2], [0, 0, s * 0.5], { cast: false });
    for (let z = Z0 + 0.7; z < Z1 - 0.4; z += 1.2) {
      const isMine = angle === "reflect" && s > 0 && Math.abs(z - (-4.1)) < 0.1;
      if (isMine) k.card(0.9, 0.62, paintReflection, [s * (X - 0.045), 1.2, z + 0.45], { ry: -s * Math.PI / 2, px: 400 });
      else k.box(0.02, 0.62, 0.9, k.flat("#14151a", 0.15), [s * (X - 0.045), 1.2, z + 0.45], undefined, { cast: false });
      k.box(0.03, 0.05, 0.96, chromeM, [s * (X - 0.05), 0.87, z + 0.45]); k.box(0.03, 0.05, 0.96, chromeM, [s * (X - 0.05), 1.53, z + 0.45]);
    }
    // the ad cards on the cove (one card per bay)
    for (let i = 0, z = Z0 + 0.5; z < Z1 - 0.5; z += 0.85, i++) k.card(0.78, 0.24, (g, W, H) => paintAd(g, W, H, i + (s > 0 ? 3 : 0)), [s * (X - 0.1), 1.8, z + 0.4], { ry: -s * Math.PI / 2, rx: 0, lit: true, ink: true, px: 300 }).rotateX(-0.0);
    // the long bench (yellow cane) with its back on the wall
    const cane = k.tex(paint(128, 128, (g, W, H) => { g.fillStyle = "#c9a45e"; g.fillRect(0, 0, W, H); g.strokeStyle = "#a8844a"; g.lineWidth = 2; for (let i = 0; i < W; i += 8) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, H); g.stroke(); g.beginPath(); g.moveTo(i + 8, 0); g.lineTo(i, H); g.stroke(); } }, true), 0.9, [4, 1]);
    for (const [za, zb] of [[Z0 + 0.25, -2.3], [-1.3, Z1]] as [number, number][]) {
      k.box(0.42, 0.06, zb - za, cane, [s * (X - 0.27), 0.42, (za + zb) / 2], undefined, { r: 0.02 });
      k.box(0.08, 0.42, zb - za, cane, [s * (X - 0.08), 0.68, (za + zb) / 2], [0, 0, -s * 0.12], { r: 0.02 });
      k.box(0.36, 0.38, zb - za, "#3a4a40", [s * (X - 0.27), 0.19, (za + zb) / 2], undefined, { cast: false });
    }
    // the sliding doors (rubber edges) in the gap between the benches
    for (const dz of [-2.0, -1.6]) { k.box(0.04, 1.8, 0.4, k.flat("#8a9488", 0.5), [s * (X - 0.02), 0.9, dz]); k.box(0.02, 0.6, 0.28, k.flat("#14151a", 0.15), [s * (X - 0.05), 1.25, dz]); }
    k.box(0.05, 1.8, 0.03, "#1e1c22", [s * (X - 0.04), 0.9, -1.8]);
    // the rail with straps
    k.bar([s * 0.5, 1.66, Z0 + 0.2], [s * 0.5, 1.66, Z1], 0.018, chromeM);
    for (let z = Z0 + 0.45; z < Z1; z += 0.34) if (!hold.some(([hx, , hz]) => Math.abs(hx - s * 0.5) < 0.2 && Math.abs(hz - z) < 0.17)) strap(child(k, [s * 0.5, 1.4, z]), 0.15);
    for (const [hx, hy, hz] of hold) if (Math.abs(hx - s * 0.5) < 0.2) strap(child(k, [s * 0.5, hy - 0.07, hz]), 1.66 - hy - 0.05);
  }
  k.box(2 * X, 0.05, Z1 - Z0, ceil, [0, TOP + 0.2, (Z0 + Z1) / 2], undefined, { cast: false });
  // the end wall and its door with the black window
  k.box(2 * X, TOP + 0.2, 0.08, upper, [0, (TOP + 0.2) / 2, Z0], undefined, { cast: false });
  k.box(2 * X, 0.85, 0.09, lower, [0, 0.425, Z0 + 0.005], undefined, { cast: false });
  k.box(0.62, 1.82, 0.04, k.flat("#8a9488", 0.5), [0, 0.91, Z0 + 0.06]); k.box(0.36, 0.56, 0.02, k.flat("#14151a", 0.15), [0, 1.3, Z0 + 0.09]);
  k.box(0.06, 0.12, 0.04, chromeM, [0.24, 0.95, Z0 + 0.09]);
  k.card(0.55, 0.14, (g, W, H) => { g.fillStyle = "#f2efe4"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a2430"; g.font = `bold ${H * 0.55}px FrSans, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("NO SMOKING", W / 2, H * 0.55); }, [-0.72, 1.7, Z0 + 0.06], { lit: true, ink: true, px: 400 });
  // the poles, the fans, the bulbs
  for (let z = Z0 + 1.3; z < Z1; z += 2.3) for (const s of [-1, 1]) k.cyl(0.022, 0.022, TOP + 0.2, chromeM, [s * 0.62, (TOP + 0.2) / 2, z], undefined, 12);
  for (let z = Z0 + 1.6; z < Z1; z += 2.4) ceilingFan(child(k, [0, TOP + 0.18, z]));
  const lamps: SetDef["lamps"] = [];
  for (let z = Z0 + 0.5; z < Z1; z += 1.2) { k.cyl(0.03, 0.03, 0.05, "#3a3a40", [0, TOP + 0.15, z], undefined, 10); k.ball(0.045, k.glow("#fff2d0"), [0, TOP + 0.09, z]); if (z > -5.8 && z < 1) lamps.push({ at: [0, TOP - 0.05, z], col: "#ffe2b0", k: 1.4, dist: 2.6 }); }
  // passengers: seated both sides, a few standing at the straps (winter coats, hats), facing across or up the car
  const sitL = (who: string, z: number, f = 0): Fig => ({ who, at: [-0.88, 0, z], facing: Math.PI / 2 + f, seat: 0.45, expr: "plain", gaze: 0.2 });
  const sitR = (who: string, z: number, f = 0): Fig => ({ who, at: [0.88, 0, z], facing: -Math.PI / 2 + f, seat: 0.45, expr: "plain", gaze: -0.2 });
  const others: Fig[] = [];
  let her: Fig, cam: SetDef["cam"];
  if (angle === "strap") {
    her = { who: "herCoatShades", at: [0.3, 0, -4.42], facing: -0.25, pose: "hold", hands: [null, [0.5, 1.14, -4.45]], expr: "plain", gaze: -0.5, lookDown: 0.1 };
    others.push({ who: "tabloidMan", at: [-0.28, 0, -4.15], facing: 0.15, pose: "hold", hands: [[-0.48, 0.8, -3.8], [-0.08, 0.8, -3.8]], expr: "talk", gaze: 0.5 });
    others.push(sitL("pedW", -4.9, 0.4), sitL("pedA", -3.9, 0.3), sitL("pedW3", -2.9), sitR("pedW2", -5.3, 0.3));
    others.push({ who: "pedD", at: [-0.72, 0, -5.1], facing: 0.4, pose: "hold", hands: [[-0.5, 1.15, -5.07], null], expr: "plain" }, sitL("pedB", -5.5, 0.5));
    if (!has(k, "film")) tabloid(child(k, [-0.28, 0.8, -3.78], 0.15), 0.42, 0.54);   // (the film opens its own tabloid prop in his hands: opt "strap-film")
    cam = { pos: [-0.35, 1.05, -1.45], look: [0.3, 0.74, -5.5], fov: 46 };
  } else {
    her = { who: "herCoatNJ", at: [0.5, 0, -3.42], facing: 1.75, pose: "hold", hands: [null, [0.5, 1.14, -3.72]], expr: "plain", gaze: 0.7 };
    others.push(sitL("pedW", -3.6, 0.3), { who: "pedA", at: [-0.2, 0, -4.4], facing: 1.2, expr: "plain" });
    cam = { pos: [-0.62, 1.3, -1.65], look: [1.0, 1.08, -3.6], fov: 42 };
  }
  return {
    group: k.group, her, others, cam, lamps,
    sun: { dir: [0.1, 1, 0.25], col: "#ffe8c8", k: 1.1, hemi: ["#f2e2c4", "#4a4643", 1.1], half: 7 },
    bg: "#14151a",
  };
};

// ======================================================================================================== P3
// The church outside (modelled on 432 West 44th Street, never named): a plain brick Greek Revival front at z -2.4,
// x -2.7..2.7: four shallow brick pilasters with stone capitals, three bays, an entablature and a pediment; white
// double doors raised 0.9 m in the middle bay up a short flight of steps (landing z -2.4..-1.52, four steps down to
// z -0.4); paint peeling; no sign. Brownstone tenements with fire escapes either side; the pavement to z 1.6, the street
// along x beyond, running to a corner at x -12. "day": overcast. "night" / "nightwide": one street lamp at the kerb,
// the street dark to the corner, where the pack's flashes appear (gold = mm).
export const p3Church = (k: K): SetDef => {
  const mm = k.state === "mm", angle = has(k, "nightwide") ? "nightwide" : has(k, "night") ? "night" : "day", night = angle !== "day";
  const brickT = (base: string, mort: string, seed: number) => { const t = paint(256, 256, (g, W, H) => { const r = rng(seed); g.fillStyle = mort; g.fillRect(0, 0, W, H); for (let row = 0; row < 16; row++) for (let c = 0; c < 9; c++) { g.fillStyle = shade(base, 0.93 + 0.12 * r()); g.fillRect(c * 30 + (row % 2) * 15 - 15, row * 16 + 1, 28, 14); } }, true); return k.tex(t, 0.95, seed === 32 ? [5, 5] : seed === 33 ? [0.4, 4] : [3, 1.4]); };
  const brick = brickT("#8a4a3a", "#9a8a7a", 31), brickW = brickT("#8a4a3a", "#9a8a7a", 32), brickP = brickT("#8a4a3a", "#9a8a7a", 33), stone = k.flat(night ? "#9c9a94" : "#cfc8b8"), FZ = -2.4, FW = 2.7, CORN = 6.0;
  // the pavement, the kerb, the street (along x), the far corner's cross street
  const pave = k.tex(paint(256, 256, (g, W, H) => { g.fillStyle = "#73777c"; g.fillRect(0, 0, W, H); g.strokeStyle = "#5e6267"; g.lineWidth = 3; for (let i = 0; i <= 2; i++) { g.beginPath(); g.moveTo(i * W / 2, 0); g.lineTo(i * W / 2, H); g.stroke(); g.beginPath(); g.moveTo(0, i * H / 2); g.lineTo(W, i * H / 2); g.stroke(); } }, true), night ? 0.4 : 0.6, [0.6, 0.6]);
  k.floor(-11.2, 9, -2.3, 1.6, pave); k.box(20.2, 0.14, 0.25, "#9a9da2", [-1.1, 0.07, 1.72]);
  k.floor(-30, 12, 1.8, 9, k.flat("#4f545b", 0.45), -0.02); k.floor(-14.8, -11.2, -14, 1.8, k.flat("#4f545b", 0.45), -0.02);
  k.floor(-30, -14.8, -2.3, 1.6, pave);
  // THE FRONT: brick wall, stone base course, pilasters with capitals, entablature, pediment
  k.box(2 * FW, CORN, 0.4, brickW, [0, CORN / 2, FZ - 0.2], undefined, { cast: false });
  k.box(2 * FW + 0.1, 0.5, 0.48, stone, [0, 0.25, FZ - 0.16]);
  for (const x of [-2.4, -0.82, 0.82, 2.4]) { k.box(0.42, CORN - 0.8, 0.1, brickP, [x, 0.5 + (CORN - 0.8) / 2, FZ + 0.05], undefined, { cast: false }); k.box(0.56, 0.24, 0.18, stone, [x, CORN - 0.18, FZ + 0.06]); k.box(0.5, 0.1, 0.16, stone, [x, 0.55, FZ + 0.05]); }
  k.box(2 * FW + 0.3, 0.55, 0.3, stone, [0, CORN + 0.2, FZ - 0.08]);
  k.box(2 * FW + 0.5, 0.12, 0.42, stone, [0, CORN + 0.53, FZ - 0.05]);
  const tri = new THREE.Shape(); tri.moveTo(-FW - 0.25, 0); tri.lineTo(FW + 0.25, 0); tri.lineTo(0, 1.55); tri.closePath();
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 0.36, bevelEnabled: false }); k.add(ped, stone, [0, CORN + 0.59, FZ - 0.3]);
  const inner = new THREE.Shape(); inner.moveTo(-FW + 0.2, 0); inner.lineTo(FW - 0.2, 0); inner.lineTo(0, 1.2); inner.closePath();
  k.add(new THREE.ExtrudeGeometry(inner, { depth: 0.38, bevelEnabled: false }), brick, [0, CORN + 0.72, FZ - 0.31], undefined, { cast: false });
  // the side bays: a tall shuttered window each (shutters closed, paint peeling) and a small one above
  for (const x of [-1.62, 1.62]) {
    k.box(0.95, 2.6, 0.06, k.flat("#3a3a40", 0.4), [x, 3.0, FZ + 0.01]);
    k.card(0.86, 2.5, (g, W, H) => { g.fillStyle = "#d9d4c6"; g.fillRect(0, 0, W, H); g.strokeStyle = "#a8a294"; g.lineWidth = 2; for (let y = 10; y < H; y += 14) { g.beginPath(); g.moveTo(4, y); g.lineTo(W / 2 - 3, y + 4); g.moveTo(W / 2 + 3, y); g.lineTo(W - 4, y + 4); g.stroke(); } g.fillStyle = "#8a6a5a"; g.fillRect(W / 2 - 1.5, 0, 3, H); const r = rng(x > 0 ? 3 : 4); g.fillStyle = "#9a8c7a"; for (let i = 0; i < 3; i++) { const ex = r() < 0.5 ? W * 0.04 : W * 0.7, ey = H * (0.1 + 0.8 * r()); g.beginPath(); g.moveTo(ex, ey); g.quadraticCurveTo(ex + W * 0.25, ey + H * 0.02, ex + W * 0.22, ey + H * 0.08); g.quadraticCurveTo(ex + W * 0.05, ey + H * 0.1, ex, ey + H * 0.06); g.closePath(); g.fill(); } }, [x, 3.0, FZ + 0.05], { lit: true, ink: true, px: 160 });
    k.box(1.1, 0.12, 0.16, stone, [x, 1.66, FZ + 0.06]); k.box(1.1, 0.16, 0.12, stone, [x, 4.38, FZ + 0.05]);
    k.box(0.7, 0.55, 0.05, night ? k.flat("#1c1e26", 0.3) : k.flat("#4a5058", 0.3), [x, 5.1, FZ + 0.02]);
  }
  // the middle bay: the white double doors up the steps, a stone lintel, a small dark window over it
  const DB = 0.9;
  k.box(1.25, 2.25, 0.08, stone, [0, DB + 1.1, FZ + 0.02]);
  k.card(1.05, 2.0, (g, W, H) => {
    g.fillStyle = night ? "#c9c6bc" : "#ece8de"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#8a867c"; g.lineWidth = 4; g.strokeRect(W * 0.07, H * 0.05, W * 0.36, H * 0.4); g.strokeRect(W * 0.57, H * 0.05, W * 0.36, H * 0.4); g.strokeRect(W * 0.07, H * 0.52, W * 0.36, H * 0.42); g.strokeRect(W * 0.57, H * 0.52, W * 0.36, H * 0.42);
    g.fillStyle = "#4a4440"; g.fillRect(W / 2 - 2, 0, 4, H);
    const r = rng(77); g.fillStyle = "#b3a896"; for (let i = 0; i < 5; i++) { const x = W * (i % 2 ? 0.62 : 0.1) + W * 0.2 * r(), y = H * (0.08 + 0.85 * r()), w = W * (0.1 + 0.12 * r()), h = H * (0.03 + 0.04 * r()); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + w, y - h * 0.3, x + w * 0.9, y + h); g.quadraticCurveTo(x + w * 0.2, y + h * 1.2, x, y + h * 0.6); g.closePath(); g.fill(); }
    g.fillStyle = "#b89a4a"; for (const x of [W * 0.44, W * 0.56]) { g.beginPath(); g.arc(x, H * 0.5, 5, 0, 7); g.fill(); }
  }, [0, DB + 1.0, FZ + 0.07], { lit: true, ink: true, px: 220 });
  k.box(1.5, 0.22, 0.2, stone, [0, DB + 2.3, FZ + 0.08]);
  k.box(0.9, 0.5, 0.05, k.flat(night ? "#1c1e26" : "#4a5058", 0.3), [0, 4.0, FZ + 0.02]);
  // the stoop: a landing and four steps, an iron rail each side
  k.box(1.9, DB, 0.88, stone, [0, DB / 2, FZ + 0.44]);
  for (let i = 0; i < 4; i++) { const top = (i + 1) * 0.18, zf = -0.4 - i * 0.28; k.box(1.9, top, 0.3, stone, [0, top / 2, zf - 0.15]); k.box(1.92, 0.025, 0.04, shade("#cfc8b8", night ? 0.6 : 0.85), [0, top, zf - 0.01]); }
  for (const sx of [-0.98, 0.98]) { k.bar([sx, 0.92, -0.42], [sx, DB + 0.75, FZ + 0.7], 0.02, "#26262c"); k.bar([sx, DB + 0.75, FZ + 0.7], [sx, DB + 0.75, FZ + 0.1], 0.02, "#26262c"); for (let t = 0; t <= 1.01; t += 0.25) { const z = -0.42 + (FZ + 0.7 + 0.42) * t, y = 0.18 + (DB - 0.18) * t; k.bar([sx, y, z], [sx, y + 0.74, z], 0.012, "#26262c"); } k.ball(0.04, "#26262c", [sx, 0.94, -0.42]); }
  // THE TENEMENTS either side: brownstone, rows of windows, iron fire escapes zig-zagging down the front
  const stoneT = k.tex(mottled("#7a5a48", 41, 0.06), 0.95, [0.5, 0.5]);
  const lit = (i: number) => night && (i * 7) % 5 === 0;
  const tenement = (x0: number, x1: number, h: number, seed: number) => {
    const cx = (x0 + x1) / 2, w = x1 - x0, z = -2.2;
    k.box(w, h, 0.4, stoneT, [cx, h / 2, z - 0.2], undefined, { cast: false });
    k.box(w + 0.1, 0.25, 0.5, shade("#7a5a48", 0.8), [cx, h + 0.1, z - 0.15]);
    const n = Math.max(2, Math.round(w / 1.2)), floors = Math.floor((h - 0.8) / 1.5);
    for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) { const wx = x0 + (i + 0.5) * w / n, wy = 1.6 + f * 1.5, j = seed + f * n + i; k.box(0.55, 0.85, 0.04, lit(j) ? k.glow("#f2c87a") : k.flat(night ? "#1a1c24" : "#5a6068", 0.3), [wx, wy, z + 0.01]); k.box(0.65, 0.07, 0.1, shade("#cfc0a8", night ? 0.6 : 1), [wx, wy - 0.47, z + 0.03]); }
    // the fire escape over the middle windows
    const fx0 = cx - Math.min(1.3, w / 2 - 0.3), fx1 = cx + Math.min(1.3, w / 2 - 0.3), iron = "#2a2a30";
    for (let f = 1; f < floors; f++) {
      const y = 1.6 + f * 1.5 - 0.5;
      k.box(fx1 - fx0, 0.03, 0.55, iron, [cx, y, z + 0.28]);
      k.bar([fx0, y + 0.55, z + 0.55], [fx1, y + 0.55, z + 0.55], 0.012, iron);
      for (let t = 0; t <= 1.001; t += 0.125) { const x = fx0 + (fx1 - fx0) * t; k.bar([x, y, z + 0.55], [x, y + 0.55, z + 0.55], 0.007, iron); }
      for (const sx of [fx0, fx1]) k.bar([sx, y + 0.55, z + 0.02], [sx, y + 0.55, z + 0.55], 0.012, iron);
      if (f > 1) { const a = f % 2 ? fx0 + 0.2 : fx1 - 0.2, b = f % 2 ? fx1 - 0.5 : fx0 + 0.5; k.bar([a, y, z + 0.3], [b, y - 1.5, z + 0.3], 0.012, iron); k.bar([a, y + 0.1, z + 0.42], [b, y - 1.4, z + 0.42], 0.012, iron); }
    }
    k.bar([fx1 - 0.3, 2.3, z + 0.5], [fx1 - 0.3, 1.0, z + 0.5], 0.01, iron); k.bar([fx1 - 0.6, 2.3, z + 0.5], [fx1 - 0.6, 1.0, z + 0.5], 0.01, iron);
    for (let y = 1.1; y < 2.3; y += 0.18) k.bar([fx1 - 0.6, y, z + 0.5], [fx1 - 0.3, y, z + 0.5], 0.007, iron);
  };
  tenement(2.75, 6.4, 7.8, 1); tenement(6.4, 10, 7.2, 5); tenement(-6.2, -2.75, 7.6, 9); tenement(-11.2, -6.2, 8.0, 13);
  tenement(-26, -14.8, 8.4, 21);
  // across the cross street at the corner: a lit drugstore window and a far block (a painted card)
  k.card(16, 8, (g, W, H) => { g.fillStyle = night ? "#1a1d28" : "#8d939c"; g.fillRect(0, 0, W, H); const r = rng(5); for (let i = 0; i < 8; i++) { const x = i * W / 8, h = H * (0.5 + 0.4 * r()); g.fillStyle = night ? "#232634" : ["#7c828c", "#848a92", "#6e747e"][i % 3]; g.fillRect(x, H - h, W / 8 - 4, h); for (let y = H - h + 14; y < H - 20; y += 26) for (let c = 0; c < 3; c++) { g.fillStyle = night ? (r() < 0.25 ? "#e9c27a" : "#2c3040") : "#a9afb7"; g.fillRect(x + 10 + c * 22, y, 12, 14); } } }, [-13, 4, -14], { px: 50 });
  // THE STREET LAMP at the kerb, right of the steps
  const LX = 4.2, LZ = 1.55;
  k.cyl(0.05, 0.08, 3.4, "#26262c", [LX, 1.7, LZ]); k.bar([LX, 3.3, LZ], [LX - 0.45, 3.45, LZ], 0.035, "#26262c");
  k.cyl(0.14, 0.2, 0.12, "#26262c", [LX - 0.5, 3.42, LZ]); k.ball(0.11, night ? k.glow("#fff0c8") : k.flat("#d9dcd8", 0.3), [LX - 0.5, 3.3, LZ]);
  const lamps: SetDef["lamps"] = [];
  if (night) {
    lamps.push({ at: [LX - 0.5, 3.15, LZ], col: "#ffd9a0", k: 9, dist: 9 });
    // the corner lamp far down, small
    k.cyl(0.04, 0.06, 3.0, "#26262c", [-11.6, 1.5, 1.4]); k.ball(0.1, k.glow("#fff0c8"), [-11.6, 3.05, 1.4]);
    lamps.push({ at: [-11.6, 2.9, 1.2], col: "#ffd9a0", k: 5, dist: 6 });
  }
  // the pack at the corner (night wide): painted folk with flashes going off, gold
  const others: Fig[] = [];
  if (angle === "nightwide") {
    folkCard(k, 3.6, 1.45, [-12.2, 0.72, 0.4], 7, 41, { cam: 1, ry: Math.PI / 2 - 0.25, dark: true });
    folkCard(k, 2.6, 1.4, [-13.4, 0.7, -0.6], 5, 43, { cam: 2, ry: Math.PI / 2 - 0.4, dark: true });
    if (mm) for (const [x, y, z, s2] of [[-11.9, 1.5, 0.9, 2.4], [-12.3, 1.45, -0.1, 3.0], [-12.6, 1.7, 1.4, 2.0], [-13.2, 1.4, -0.9, 2.6], [-11.4, 1.3, 0.2, 1.8], [-8.6, 1.35, 0.1, 1.4]] as [number, number, number, number][]) flashCard(k, [x, y, z], s2, Math.PI / 2 - 0.15);
    for (const [who, x, z] of (mm ? [["pressShoot", -7.2, 0.6], ["press2", -8.4, 0.0], ["pressShoot", -9.3, 1.1]] : []) as [string, number, number][]) others.push({ who, at: [x, 0, z], facing: Math.PI / 2 + 0.2, expr: who === "press2" ? "shout" : "plain" });
  }
  if (night) nightPass(k, "#3e465c", 0.06);
  let her: Fig, cam: SetDef["cam"];
  if (angle === "day") {
    her = { who: "herCoatShades", at: [0.25, 0, 0.05], facing: -0.35, expr: "plain", gaze: 0.3 };
    cam = { pos: [0.9, 0.3, 4.7], look: [0.05, 2.27, -2.4], fov: 64 };
  } else if (angle === "night") {
    her = { who: "herCoatNJ", at: [0.15, 0.54, -1.1], facing: -0.55, seat: 0.56, expr: "plain", gaze: -0.3, lookDown: 0.2 };
    cam = { pos: [-1.2, 1.12, 0.25], look: [0.25, 1.0, -1.3], fov: 50 };
  } else {
    her = { who: mm ? "herCoatMM" : "herCoatNJ", at: [0.0, 0.36, -0.85], facing: 0.7, expr: mm ? "poise" : "plain", gaze: 0.4 };
    cam = { pos: [7.0, 1.2, 1.3], look: [-2.85, 1.95, -0.4], fov: 56 };
  }
  return {
    group: k.group, her, others, cam, lamps,
    sun: night ? { dir: [0.2, 0.9, 0.5], col: "#8fa0c8", k: 0.25, hemi: ["#2a3450", "#1a1c24", 0.3], half: 12 } : { dir: [0.2, 0.9, 0.6], col: "#e9edf2", k: 1.4, hemi: ["#cdd4dc", "#73777c", 1.25], half: 12 },
    glam: [-10, 1.8, 0.6],
    bg: night ? (mm ? "#1c1a2a" : "#141826") : "#b9bfc6",
    cast: night ? (mm ? { gain: 0.9 } : { gain: 0.56, tint: [1.0, 0.85, 0.7], tintK: 0.7, bleach: 0.1 }) as never : undefined,
  };
};

// ======================================================================================================== P4
// The narrow, steep wooden staircase inside: walls of peeling plaster at x +-0.52, twelve steps rising toward -z
// (rise 0.2, run 0.25) to a landing at y 2.4 where a door stands open on warm light and voices; a bare bulb on its
// cord over the middle; the sign-in sheet on a nail on the left wall at the foot, its pencil on a string; two paper
// cups on the fourth step. "low": she sits on the third step, we look up from the bottom. "sheet": she stands at it.
export const p4Stairs = (k: K): SetDef => {
  const angle = has(k, "sheet") ? "sheet" : "low", X = 0.52, RISE = 0.2, RUN = 0.25, N = 12, TOPZ = -N * RUN;
  const plaster = (seed: number) => k.tex(paint(512, 512, (g, W, H) => {
    g.fillStyle = "#cfc6a8"; g.fillRect(0, 0, W, H);
    const r = rng(seed);
    for (let i = 0; i < 10; i++) { const x = W * r(), y = H * r(), rr = W * (0.1 + 0.15 * r()); const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, rgba("#b8ae90", 0.5)); gr.addColorStop(1, rgba("#b8ae90", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    // a few big peeled patches: the older green paint and the grey plaster under it (soft edges, no pits)
    for (let i = 0; i < 4; i++) { const x = W * r(), y = H * r(), w = W * (0.12 + 0.12 * r()), h = H * (0.06 + 0.08 * r()); g.fillStyle = i % 2 ? "#8fa08a" : "#a8a49a"; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + w * 0.6, y - h * 0.4, x + w, y + h * 0.2, x + w * 0.8, y + h); g.bezierCurveTo(x + w * 0.4, y + h * 1.3, x - w * 0.1, y + h * 0.9, x, y); g.fill(); g.strokeStyle = rgba("#7a7462", 0.6); g.lineWidth = 2; g.stroke(); }
  }, true), 0.95, [0.28, 0.3]);
  const wallL = plaster(61), wallR = plaster(62);
  // the hall floor at the foot, the walls, the slanted ceiling over the flight
  k.floor(-X, X, 0, 2.2, k.tex(boards("#6a4a32", 4, 63), 0.85, [1, 2]));
  k.wall(-X, 2.2, -X, TOPZ - 1.0, 0, 3.6, wallL, 0.1); k.wall(X, TOPZ - 1.0, X, 2.2, 0, 3.6, wallR, 0.1);
  k.box(2 * X, 0.06, 6.2, "#b9b094", [0, 3.62, -1.2], undefined, { cast: false });
  // the steps: treads with a worn middle, risers, a stringer each side; the handrail on the right wall
  const tread = k.tex(boards("#7a5638", 3, 64), 0.8, [1, 1]);
  for (let i = 0; i < N; i++) {
    const top = (i + 1) * RISE, zf = -i * RUN;
    k.box(2 * X - 0.02, RISE, RUN + 0.03, "#5e4230", [0, top - RISE / 2, zf - RUN / 2], undefined, { cast: false });
    k.box(2 * X - 0.02, 0.03, RUN + 0.04, tread, [0, top, zf - RUN / 2 + 0.01]);
    k.box(0.36, 0.005, RUN * 0.8, "#93704e", [0, top + 0.017, zf - RUN / 2], undefined, { cast: false });
  }
  for (const s2 of [-1, 1]) k.bar([s2 * (X - 0.04), 0.1, 0.05], [s2 * (X - 0.04), N * RISE + 0.1, TOPZ], 0.035, "#4e3626");
  // the landing at the top and the door open on the warm room (light and the backs of chairs, painted)
  const LY = N * RISE;
  k.box(2 * X, 0.06, 1.0, tread, [0, LY - 0.03, TOPZ - 0.5]);
  k.box(2 * X, 3.6 - LY, 0.1, wallL, [0, LY + (3.6 - LY) / 2, TOPZ - 1.0], undefined, { cast: false });
  k.card(0.7, 1.15, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "#fff0cc"); gr.addColorStop(1, "#f2d29a"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(120,90,60,0.55)"; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(W * (0.15 + i * 0.25), H * 0.62, W * 0.09, 0, 7); g.fill(); g.fillRect(W * (0.08 + i * 0.25), H * 0.7, W * 0.14, H * 0.3); } }, [0.12, LY + 0.6, TOPZ - 0.94], { px: 200 });
  k.box(0.08, 1.25, 0.12, "#5a3e2a", [-0.27, LY + 0.62, TOPZ - 0.93]); k.box(0.08, 1.25, 0.12, "#5a3e2a", [0.51, LY + 0.62, TOPZ - 0.93]); k.box(0.86, 0.08, 0.12, "#5a3e2a", [0.12, LY + 1.27, TOPZ - 0.93]);
  // the bare bulb on its cord
  const BZ = -1.5, BY = 2.75;
  k.bar([0, 3.6, BZ], [0, BY + 0.08, BZ], 0.006, "#2a2430"); k.cyl(0.025, 0.025, 0.06, "#3a3a40", [0, BY + 0.06, BZ], undefined, 10); k.ball(0.05, k.glow("#fff4dc"), [0, BY, BZ], [1, 1.25, 1]);
  // THE SIGN-IN SHEET taped to the left wall at the foot of the stairs (facing +x; pass 3: plain paper, no clipboard)
  signInSheet(child(k, [-X + 0.052, 1.22, 0.55], Math.PI / 2, 1.1));
  // the two paper cups on the fourth step, right (both angles; pass 3: no Maureen on the stairs in "low" any more)
  for (const [x, z] of [[0.28, -0.82], [0.36, -0.9]] as [number, number][]) paperCup(child(k, [x, 4 * RISE + 0.015, z]));
  const lamps: SetDef["lamps"] = [{ at: [0, BY - 0.1, BZ], col: "#ffe2b0", k: 2.6, dist: 4.5 }, { at: [0.1, LY + 0.7, TOPZ - 0.6], col: "#ffd9a0", k: 3.5, dist: 4 }];
  let her: Fig, cam: SetDef["cam"];
  const others: Fig[] = [];
  if (angle === "low") {
    her = { who: "herCoatNJ", at: [-0.08, 0.6, -0.62], facing: 0.1, seat: 0.62, expr: "plain", gaze: 0.2, lookDown: 0.25 };
    cam = { pos: [0.12, 0.3, 1.75], look: [-0.02, 1.55, -2.2], fov: 62 };
    // (pass 3: Maureen is no longer on the stairs here: the short script has her only in P5)
  } else {
    // (she stands behind the lens, out of frame: a rig head over the shoulder fills the picture)
    her = { who: "herCoatNJ", at: [0.25, 0, 1.9], facing: -Math.PI / 2, expr: "plain" };
    cam = { pos: [0.38, 1.28, 0.72], look: [-0.46, 1.16, 0.53], fov: 50 };
  }
  return {
    group: k.group, her, others, cam, lamps,
    sun: { dir: [0.1, 0.8, -0.6], col: "#ffe6c0", k: 0.7, hemi: ["#e9dcc0", "#5e4230", 0.8], half: 5 },
    bg: "#2a2420",
  };
};

// ======================================================================================================== P5
// The hall (from S5): the old sanctuary, bare. Boards, plaster walls, three tall windows on the left wall (winter light),
// folding chairs packed to the walls in seven rows facing the playing area at the far end (z -3..-4.8): a table, two
// chairs, the whiskey bottle and two glasses, the door flat she enters through, Anna's cheap suitcase, one work light on
// a stand. Cigarette haze. The near rows are rig figures (backs to us), the far rows painted. We stand at the back
// wall (z 4.8). "back": wide over the heads; "play": the playing area, medium.
export const p5Hall = (k: K): SetDef => {
  const angle = has(k, "play") ? "play" : "back";
  k.floor(-4, 4, -5.2, 5.2, k.tex(boards("#9a7450", 7, 51), 0.9, [0.4, 0.4]));
  const pl = k.tex(mottled("#b3a890", 52, 0.06), 0.95, [0.3, 0.3]);
  k.wall(-4, 5.2, -4, -5.2, 0, 4.6, pl); k.wall(4, -5.2, 4, 5.2, 0, 4.6, pl); k.wall(-4, -5.2, 4, -5.2, 0, 4.6, pl); k.wall(4, 5.2, -4, 5.2, 0, 4.6, pl);
  k.box(8, 0.12, 10.4, "#9e9480", [0, 4.66, 0], undefined, { cast: false });
  for (const [x0, z0, x1, z1] of [[-3.94, 5.2, -3.94, -5.2], [3.94, -5.2, 3.94, 5.2], [-4, -5.14, 4, -5.14]] as [number, number, number, number][]) k.wall(x0, z0, x1, z1, 0, 0.18, k.flat("#8a7458"), 0.04);
  // the tall windows on the left wall: a pale winter sky, bare branches, a cross bar
  for (const z of [-3.0, 0.2, 3.2]) {
    k.card(1.1, 2.7, (g, W, H) => { g.fillStyle = "#e3e9ee"; g.fillRect(0, 0, W, H); g.strokeStyle = "#a3aab0"; g.lineWidth = 4; const r = rng(Math.round(z * 10) + 9); for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(W * r(), H); g.lineTo(W * r(), H * 0.45); g.stroke(); } }, [-3.93, 2.4, z], { ry: Math.PI / 2, px: 120 });
    k.box(0.12, 0.08, 1.25, "#efe8da", [-3.9, 1.02, z]); k.box(0.06, 2.7, 0.05, "#efe8da", [-3.91, 2.4, z]); k.box(0.06, 0.05, 1.15, "#efe8da", [-3.91, 2.4, z]);
  }
  // a radiator on the right wall
  k.box(0.18, 0.6, 1.0, "#c9c2b4", [3.82, 0.35, 1.0], undefined, { r: 0.04 });
  // THE PLAYING AREA: the door flat, the table, two chairs, the bottle and glasses, the suitcase, the work light
  doorFlat(child(k, [-0.7, 0, -4.55]), { w: 2.4, h: 2.3, open: has(k, "film") ? 2.6 : 0 });   // (the film: the door stands wide open, swung back toward the flat; she walks in through it with her case)
  const tb = child(k, [0.35, 0, -3.55]);
  tb.box(0.9, 0.04, 0.6, "#6a4a32", [0, 0.62, 0]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) tb.bar([sx * 0.4, 0, sz * 0.25], [sx * 0.4, 0.62, sz * 0.25], 0.018, "#4e3626");
  whiskey(child(k, [0.45, 0.64, -3.6])); if (!has(k, "film")) glass(child(k, [0.18, 0.64, -3.45]), 0.35); glass(child(k, [0.6, 0.64, -3.38]), 0);   // (the film: her glass is its own prop: she drinks from it)
  // (pass 2: the right-hand chair moved behind the table for Maureen; it stood at the right end, out of the play frame)
  foldingChair(child(k, [has(k, "film") ? 0.3 : -0.02, 0, -3.98], -0.25)); foldingChair(child(k, [-0.42, 0, -3.66], Math.PI / 2 + 0.25)); // (and the left one 17 cm out, clear of her knees; was -0.25, -3.55) (the film: her partner sits 32 cm further along the table: she sits down too, and two heads need the room)
  if (!has(k, "film")) suitcase(child(k, [-0.95, 0, -3.15], 0.3));   // (the film: she carries it in: its own prop)
  workLight(child(k, [1.3, 0, -4.2], -0.55), { h: 2.15 });
  // THE CHAIRS packed to the walls: seven rows of eleven, an aisle on the right
  const rowZ = (r: number) => -1.7 + r * 0.82, colX = (c: number) => -3.55 + c * 0.6 + (c > 8 ? 0.3 : 0);
  for (let r = 0; r < 7; r++) for (let c = 0; c < 11; c++) foldingChair(child(k, [colX(c), 0, rowZ(r)], Math.PI), (r * 11 + c) % 9 === 4 ? "#5a5a52" : undefined);
  // the audience: rig figures in the two rows nearest us, painted backs in the rows in front of them
  const others: Fig[] = [];
  const crowd = ["pedA", "pedW", "pedC", "pedW3", "pedB", "pedW2", "pedD"], R0 = angle === "back" ? 5 : 0;
  const rr = rng(55);
  if (angle === "back") for (const r of [5]) for (let c = 0; c < 11; c++) { if ((r * 11 + c) % 9 === 4 || rr() < 0.18) continue; others.push({ who: crowd[(r * 3 + c) % crowd.length], at: [colX(c), 0, rowZ(r)], facing: Math.PI + (rr() - 0.5) * 0.3, seat: 0.46, expr: "plain" }); }
  void R0;
  const backs = (g: G2, W: number, H: number, n: number, seed: number, faces = false) => {
    const r = rng(seed), coats = ["#4a4a52", "#5a4e44", "#3e4450", "#6a5a4a", "#4f5a4a", "#5d5a6e", "#3a3634"], hairs = ["#2a2220", "#5a4030", "#8a6a44", "#3a2a22", "#9a9690"];
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) / n * W + (r() - 0.5) * W / n * 0.3, s = H / 10, ink = "#2a2430";
      g.lineWidth = Math.max(1.5, s * 0.3); g.strokeStyle = ink;
      g.fillStyle = coats[Math.floor(r() * coats.length)]; g.beginPath(); g.roundRect(x - s * 2.2, H * 0.45, s * 4.4, H * 0.6, s * 1.6); g.fill(); g.stroke();
      g.fillStyle = "#e9dccb"; g.fillRect(x - s * 0.6, H * 0.4, s * 1.2, s * 0.8);
      g.fillStyle = faces ? "#f2e6d8" : hairs[Math.floor(r() * hairs.length)]; g.beginPath(); g.arc(x, H * 0.34, s * 1.55, 0, 7); g.fill(); g.stroke();
      if (r() < 0.25) { g.fillStyle = "#3a3634"; g.beginPath(); g.ellipse(x, H * 0.2, s * 2.0, s * 0.4, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.roundRect(x - s * 1.2, H * 0.08, s * 2.4, s * 1.2, s * 0.3); g.fill(); g.stroke(); }
    }
  };
  const lastPainted = angle === "back" ? 5 : 7;
  if (angle === "back") for (const c of [0, 1, 9, 10]) others.push({ who: crowd[(c + 2) % crowd.length], at: [colX(c), 0, rowZ(6)], facing: Math.PI, seat: 0.46, expr: "plain" });
  for (let r = angle === "back" ? 0 : 1; r < lastPainted; r++) k.card(7.2, 0.8, (g, W, H) => backs(g, W, H, 11, 70 + r), [-0.3, 0.88, rowZ(r) + 0.05], { px: 110, alpha: true, lit: true });
  // the cigarette haze
  haze(k, 8, 1.6, [0, 2.5, -1.0], 0.1); haze(k, 6, 1.4, [0.4, 2.2, -3.0], 0.09);
  const lamps: SetDef["lamps"] = [{ at: [1.15, 2.25, -3.95], col: "#fff4e0", k: 9, dist: 6 }];
  let her: Fig, cam: SetDef["cam"];
  her = { who: "herCoatNJ", at: [-0.62, 0, -3.25], facing: 0.25, expr: "plain", gaze: 0.2 };
  if (angle === "back") cam = { pos: [0.6, 2.45, 4.85], look: [-0.35, 0.85, -3.4], fov: 46 };
  else {
    cam = { pos: [0.75, 1.05, -1.25], look: [-0.3, 0.95, -3.5], fov: 63 }; // (pass 2: wider and a touch right for Maureen; was look -0.38, fov 52; keeps both heads inside x 55-485)
    // MAUREEN at the table, on the chair facing the door flat, unbothered (pass 2)
    others.push({ who: "maureen", at: [-0.02, 0, -3.98], facing: -0.25, seat: 0.46, expr: "cool", gaze: -0.4 });
  }
  return {
    group: k.group, her, others, cam, lamps,
    sun: { dir: [-0.85, 0.45, 0.15], col: "#eef2f6", k: 1.2, hemi: ["#d6dade", "#9a7450", 1.0], half: 8 },
    bg: "#b3a890",
  };
};
void boards; void paintHer; void shade;
export const V8_REFS = { tabloid, strap, ceilingFan, paintAd, paintReflection, signInSheet, paperCup, workLight, whiskey, glass, suitcase, doorFlat, foldingChair, haze, flashCard } as Record<string, unknown>;
export type { G2 };
