// S2 · 1944 · the Radioplane factory, Van Nuys (lines 5-8). Option A: the long assembly hall, rows of OQ target
// drones (olive drab and yellow) on trestles in deep perspective, sun beams through a saw-tooth roof with paint mist
// in them; she stands at a fuselage with the spray gun; the army photographer at the right with his Speed Graphic
// (the glam source: his bowl reflector). Option B ("B"): a tight paint booth, orange-yellow dope, a big fan.
// Where things are: she at (0, 0, 0) facing +z (the lens side); the hall runs to z -26; the photographer at (1.5, 0, 1.1).
import * as THREE from "three";
import { child, mottled, paint, rgba, shade, type K, type SetDef } from "./kit";
import { drone, sprayGun, speedGraphic, paintCan, poster, timeClock } from "./props";

export const C2 = { olive: "#6f7350", yellow: "#e3b743", cream: "#e9dfc8", floor: "#c9bfa8", steel: "#8a8778", dope: "#e39a3a" };

/** a sawhorse trestle: a top rail and two splayed leg pairs */
export const sawhorse = (k: K, x: number, z: number, ry = 0, h = 0.6) => {
  const c = Math.cos(ry), s = Math.sin(ry), P = (dx: number, y: number, dz: number): [number, number, number] => [x + dx * c + dz * s, y, z - dx * s + dz * c];
  k.box(0.08, 0.06, 0.7, "#8a6a48", P(0, h, 0), [0, ry, 0]);
  for (const e of [-0.28, 0.28]) for (const sd of [-1, 1]) k.bar(P(0, h, e), P(sd * 0.18, 0, e * 1.15), 0.022, "#7a5a3c");
};

export const s2Factory = (k: K): SetDef => {
  if (k.opt === "B") return booth(k);
  const fl = k.tex(mottled(C2.floor, 21, 0.06), 0.95, [0.25, 0.25]);
  k.floor(-8, 8, -30, 6, fl);
  // the walls: cream, a dado of olive, high windows
  const wall = k.tex(mottled(C2.cream, 22, 0.05), 0.95, [0.3, 0.3]);
  k.wall(-6, 6, -6, -30, 0, 7, wall); k.wall(6, -30, 6, 6, 0, 7, wall); k.wall(-6, -30, 6, -30, 0, 7, wall);
  k.box(0.04, 1.1, 36, C2.olive, [-5.92, 0.55, -12]); k.box(0.04, 1.1, 36, C2.olive, [5.92, 0.55, -12]);
  // the saw-tooth roof: trusses every 3 m, glazed north faces glowing
  const steel = k.flat(C2.steel, 0.8);
  for (let z = 3; z > -30; z -= 3) {
    k.bar([-6, 6.2, z], [6, 6.2, z], 0.06, steel);
    k.bar([-6, 6.2, z], [-6, 7.6, z - 0.1], 0.05, steel);
    for (let x = -5; x <= 5; x += 2.5) k.bar([x, 6.2, z], [x, 7.4, z - 1.4], 0.035, steel);
    k.box(12, 0.06, 1.6, k.glow("#fbf4e2"), [0, 7.0, z - 0.75], [0.85, 0, 0], { cast: false, noink: true });
    k.box(12, 0.06, 1.8, "#ddd2b8", [0, 6.95, z - 2.2], [-0.5, 0, 0], { cast: false });
  }
  for (let z = 1; z > -30; z -= 6) for (const x of [-3.2, 3.2]) k.cyl(0.11, 0.11, 6.2, steel, [x, 3.1, z]);
  // the drones on trestles, two rows into the distance
  const rows: [number, number, number][] = [[-1.9, -2.0, 0.1], [2.4, -3.2, -0.15]];
  for (let i = 0; i < 7; i++) for (const [x, z0, ry] of rows) {
    const z = z0 - i * 3.6;
    const kk = child(k, [x, 0, z], ry);
    sawhorse(k, x - 0.45, z, ry); sawhorse(k, x + 0.45, z, ry);
    drone(kk, [0, 0.66, 0], { wings: i % 3 !== 1 });
  }
  // her fuselage, in front: she sprays its side
  const her = child(k, [-1.05, 0, -0.55], 0.15);
  sawhorse(k, -1.5, -0.5, 0.15); sawhorse(k, -0.6, -0.62, 0.15);
  drone(her, [0, 0.64, 0], { wings: false, wet: true });
  sprayGun(child(k, [-0.3, 0.55, 0.12], 2.6), true);
  paintCan(child(k, [0.55, 0, -0.9]), C2.yellow); paintCan(child(k, [0.8, 0, -1.05]), C2.olive);
  // wall things: the poster, the time clock
  poster(k, [-5.85, 2.3, -4], Math.PI / 2, 1.4);
  timeClock(child(k, [-5.85, 1.2, -1.5], Math.PI / 2));
  // the sun beams through the roof glass, with paint mist in them (glow cards)
  const beam = paint(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgba("#fffaf0", 0.42)); gr.addColorStop(1, rgba("#fffaf0", 0.0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
  const bm = new THREE.MeshBasicMaterial({ map: beam, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (let z = 0; z > -28; z -= 3) for (const x of [-2.6, 1.6]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 9), bm); m.position.set(x + 1.6, 3.4, z - 1.2); m.rotation.set(0, 0.5, -0.42); m.layers.set(31); k.group.add(m); m.layers.enable(0); }
  // far end: the big doors open to the yard (a painted card)
  k.card(12, 7, (g, W, H) => { g.fillStyle = shade(C2.cream, 0.96); g.fillRect(0, 0, W, H); g.fillStyle = "#f6efd9"; g.fillRect(W * 0.3, H * 0.25, W * 0.4, H * 0.75); g.fillStyle = "#cfe0e8"; g.fillRect(W * 0.32, H * 0.28, W * 0.36, H * 0.4); g.fillStyle = "#b9a986"; g.fillRect(W * 0.32, H * 0.68, W * 0.36, H * 0.32); }, [0, 3.5, -29.9]);
  return {
    group: k.group,
    her: { who: "her44", at: [0, 0, 0], facing: -0.35, expr: "talk", gaze: 0.3 },
    others: [{ who: "armyPhoto", at: [0.72, 0, -1.35], facing: -1.6, expr: "smile" }],
    cam: { pos: [1.35, 0.72, 3.35], look: [-0.05, 1.0, -0.5], fov: 44 },
    sun: { dir: [-0.35, 0.85, -0.3], col: "#fff6e6", k: 2.4, hemi: ["#eef0f4", "#bfae8e", 1.1], half: 10, at: [0, 0, -4] },
    glam: [0.5, 1.25, -1.3],
    bg: "#e9dfc8",
    grade: { blur: 5 },
  };
};

/** option B: the paint booth, tight and orange-yellow, a big fan in the back wall */
const booth = (k: K): SetDef => {
  const fl = k.tex(mottled("#b9a47e", 23, 0.08), 0.95, [0.4, 0.4]);
  k.floor(-3, 3, -3, 4, fl);
  const wall = k.tex(mottled("#e7c46a", 24, 0.08), 0.95, [0.5, 0.5]);
  k.wall(-2.4, 4, -2.4, -2.6, 0, 3.4, wall); k.wall(2.4, -2.6, 2.4, 4, 0, 3.4, wall); k.wall(-2.4, -2.6, 2.4, -2.6, 0, 3.4, wall);
  // drips and over-spray streaks on the back wall (a card)
  k.card(4.6, 3.2, (g, W, H) => { g.fillStyle = "#e2bd62"; g.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { g.fillStyle = rgba(i % 3 ? C2.dope : C2.olive, 0.25); const x = Math.random() * W; g.fillRect(x, H * 0.3 + Math.random() * H * 0.3, 3, H * 0.4 * Math.random()); } }, [0, 1.7, -2.53], { alpha: false });
  // the big fan in the back wall: a round housing, four blades
  k.cyl(0.9, 0.9, 0.2, "#5d5b4a", [0.9, 2.0, -2.45], [Math.PI / 2, 0, 0], 32);
  for (let i = 0; i < 4; i++) k.box(0.22, 0.75, 0.03, "#8a876f", [0.9 + Math.sin(i * 1.57) * 0.38, 2.0 + Math.cos(i * 1.57) * 0.38, -2.3], [0, 0, -i * 1.57 + 0.3]);
  k.ball(0.12, "#3a3830", [0.9, 2.0, -2.25]);
  // the fuselage on a trestle, being doped orange-yellow
  const kk = child(k, [-1.05, 0, -0.55], 0.15);
  sawhorse(k, -1.5, -0.5, 0.15); sawhorse(k, -0.6, -0.62, 0.15);
  drone(kk, [0, 0.64, 0], { wings: false, wet: true, dope: true });
  sprayGun(child(k, [-0.3, 0.55, 0.12], 2.6), true);
  for (const [x, z, c] of [[1.3, -1.8, C2.dope], [1.55, -1.6, C2.yellow], [1.1, -1.5, C2.olive]] as [number, number, string][]) paintCan(child(k, [x, 0, z]), c);
  k.box(0.9, 0.06, 0.5, "#7a5a3c", [1.5, 0.9, -2.2]); k.box(0.9, 0.06, 0.5, "#7a5a3c", [1.5, 1.5, -2.2]);
  // a hanging work lamp
  k.bar([-0.4, 3.4, 0.2], [-0.4, 2.6, 0.2], 0.01, "#2b2a28"); k.cyl(0.22, 0.06, 0.2, "#52604a", [-0.4, 2.5, 0.2]);
  k.ball(0.07, k.glow("#fff4d6"), [-0.4, 2.42, 0.2]);
  return {
    group: k.group,
    her: { who: "her44", at: [0, 0, 0.1], facing: -0.35, expr: "talk", gaze: 0.3 },
    others: [{ who: "armyPhoto", at: [0.72, 0, -1.35], facing: -1.6, expr: "smile" }],
    cam: { pos: [1.2, 0.72, 3.4], look: [-0.05, 1.0, -0.5], fov: 44 },
    sun: { dir: [-0.3, 0.9, 0.3], col: "#fff1d6", k: 1.6, hemi: ["#fff2d8", "#b9a47e", 1.2], half: 5 },
    lamps: [{ at: [-0.4, 2.3, 0.2], col: "#ffe2a8", k: 4, dist: 6 }],
    glam: [0.5, 1.25, -1.3],
    bg: "#e7c46a",
    grade: { blur: 4 },
  };
};
