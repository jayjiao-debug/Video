// THE STORYBOARD FRAMES of 采访玛丽莲·梦露的一天 (sets/STORYBOARD_FRAMES_v1.md, 4 Dec 2026): each scene seen from 2-3
// camera places the reporter moves to. Only the camera and the people change; extras add a few stand-in props.
// Rendered by preview/boardstill.ts (--opts '{"id":"F01"}'). She stands ~1.4 m (head centre ~1.25 m).
import * as THREE from "three";
import type { Cam } from "../../wanbi/preview/common";
import type { Rig } from "../../group/kit/rig3d";
import { sprayGun, strobe } from "../sets/props";
import { child, paintFolk, type Fig, type K, type SetDef, type State, type V3 } from "../sets/kit";

export type BoardCam = Cam & { roll?: number };
export type Shot = {
  set: string; state: State; opt?: string; cam: BoardCam;
  /** merged over the set's own her */
  her?: Partial<Fig>;
  /** replaces the set's others (undefined = keep them) */
  others?: Fig[];
  /** extra props, built after the set */
  extra?: (k: K, S: SetDef) => void;
  /** after the rigs are posed (each frame): attach things to hands */
  after?: (her: Rig | undefined, scene: THREE.Scene) => void;
};

/** the facing (radians, 0 = +z) from a to b */
export const toward = (a: V3 | number[], b: V3 | number[]) => Math.atan2(b[0] - a[0], b[2] - a[2]);
const remove = (k: K, test: (m: THREE.Object3D) => boolean) => { const kill: THREE.Object3D[] = []; k.group.traverse((o) => { if (o !== k.group && test(o)) kill.push(o); }); for (const o of kill) o.parent?.remove(o); };

// ---- shared places
const S1_CAM_F01: V3 = [2.25, 1.0, 1.55];
const S2_PH: V3 = [0.85, 0, 1.75];                       // the photographer moved round to her front for F08 / F09
const S3_HER: V3 = [0.86, 0, -0.95];                     // at the bulb mirror, behind the salon chair
const S3_MIRROR: V3 = [1.15, 1.3, -2.25];
const S4B_HER: V3 = [-0.25, 0.905, 0.25];
const S5_SEAT: V3 = [-0.3, 0, -0.15];
const F23_PH: V3 = [0.82, 0, 4.4], F23_SH: V3 = [0.6, 1.1, 4.17];
const S9B_SOFA: V3 = [-1.28, 0, -1.68];

/** a white telephone handset in her hand at the ear */
const receiver = (() => {
  let g: THREE.Group | null = null;
  return (her: Rig | undefined, scene: THREE.Scene) => {
    if (!her) return;
    if (!g) {
      g = new THREE.Group(); const m = new THREE.MeshStandardMaterial({ color: "#f3efe6", roughness: 0.5 });
      const bar = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.16, 6, 12), m); bar.rotation.z = Math.PI / 2; g.add(bar);
      for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.SphereGeometry(0.04, 14, 10), m); cup.position.set(s * 0.1, -0.02, 0); cup.scale.set(1, 0.8, 1.2); g.add(cup); }
      scene.add(g);
    }
    const h = her.handWorld(1), hd = her.headWorld();
    g.position.copy(h).lerp(hd, 0.25);
    g.lookAt(hd); g.rotateY(Math.PI / 2); g.rotateX(-1.1);
  };
})();

/** the spray gun moved from the trestle into her right hand, its nozzle aimed at a world point */
const gunInHand = (aim: V3) => {
  let gun: THREE.Object3D | null = null;
  return {
    extra: (k: K) => {
      remove(k, (o) => Math.abs(o.position.x + 0.3) < 0.01 && Math.abs(o.position.y - 0.55) < 0.01 && Math.abs(o.position.z - 0.12) < 0.01);
      const c = child(k, [0, 0, 0]); sprayGun(c, false); gun = c.group;
    },
    after: (her: Rig | undefined) => {
      if (!her || !gun) return;
      const h = her.handWorld(0); gun.position.copy(h).add(new THREE.Vector3(0, 0.03, 0));
      gun.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), new THREE.Vector3(...aim).sub(h).normalize());
    },
  };
};
const GUN6 = gunInHand([-1.0, 0.75, -0.4]), GUN7 = gunInHand([0.1, 1.3, -0.95]);

/** soldier crowd seen from the stage (fronts, raised cameras): S4b reverse */
const soldiersFacing = (k: K) => {
  remove(k, (o) => (o as THREE.Mesh).isMesh && Math.abs(o.position.z - 2.6) < 0.01 || Math.abs(o.position.z - 3.4) < 0.01 && (o as THREE.Mesh).isMesh && o.position.y < 1);
  for (const [z, w, n, seed] of [[2.6, 9, 18, 3], [3.6, 11, 22, 5], [4.8, 13, 26, 7], [6.2, 16, 30, 9]] as [number, number, number, number][]) {
    k.card(w, 1.0, (g, W, H) => {
      let s = seed; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
      for (let row = 0; row < 2; row++) for (let i = 0; i < n; i++) paintFolk(g, (i + 0.5 * row + r() * 0.3) / n * W, H * (0.55 + 0.45 * row) + r() * 6, H * 0.55, { coat: ["#5f6440", "#55593a", "#6a6e4a"][i % 3], helmet: "#4e5236", cam: r() < 0.4, arm: r() < 0.35 ? 1 : undefined });
    }, [0, 0.5, z], { px: 160, alpha: true, lit: true, ry: Math.PI });
  }
};

/** helmets right in front of a high crowd camera (S4b F15) */
const nearHelmets = (k: K) => {
  for (let i = 0; i < 7; i++) {
    const x = -1.6 + i * 0.55 + (i % 2) * 0.12, z = 6.0 + (i % 3) * 0.35, y = 1.45 + (i % 2) * 0.05;
    k.ball(0.17, "#4e5236", [x, y, z], [1, 0.62, 1.1]); k.box(0.36, 0.02, 0.4, "#454a30", [x, y - 0.06, z]);
    k.box(0.42, 0.55, 0.26, ["#5f6440", "#55593a", "#6a6e4a"][i % 3], [x, y - 0.42, z], undefined, { r: 0.08 });
  }
};

/** a door frame (S4c F16): jambs either side of the lens, a lintel, the door ajar */
const doorFrame = (k: K) => {
  const wood = "#6a4a32", wall = "#d8c9a8";
  k.box(1.6, 3.0, 0.12, wall, [-1.0, 1.5, 2.3]); k.box(1.6, 3.0, 0.12, wall, [1.3, 1.5, 2.3]);
  k.box(0.12, 2.2, 0.2, wood, [-0.2, 1.1, 2.3]); k.box(0.12, 2.2, 0.2, wood, [0.5, 1.1, 2.3]);
  k.box(0.82, 0.12, 0.2, wood, [0.15, 2.22, 2.3]); k.box(0.82, 0.8, 0.12, wall, [0.15, 2.7, 2.3]);
  k.box(0.05, 2.1, 0.68, "#7a5236", [-0.32, 1.05, 2.6], [0, 0.5, 0], { r: 0.01 });
};

/** a cocktail glass on her table (S6b F20) */
const glass = (k: K) => {
  const g = k.flat("#d9e6ec", 0.15), c = child(k, [-0.36, 0.0, 0.06]);
  c.cyl(0.035, 0.035, 0.008, g, [0, 0.615, 0]); c.cyl(0.005, 0.005, 0.08, g, [0, 0.655, 0]);
  c.cyl(0.055, 0.006, 0.065, g, [0, 0.725, 0], undefined, 20);
  c.ball(0.01, "#b3122b", [0.01, 0.745, 0]);
};

export const SHOTS: Record<string, Shot> = {
  // ------------------------------------------------------------------ S1 street (Times Square theatre)
  F01: { set: "S1", state: "nj", cam: { pos: S1_CAM_F01, look: [-1.5, 3.0, -0.95], fov: 70 },
    her: { at: [0.0, 0, 0.3], facing: -0.95, pose: "walk", amount: 1, expr: "plain", gaze: 0.6 } },
  F02: { set: "S1", state: "nj", cam: { pos: [0.3, 1.4, 1.2], look: [0, 1.22, 0], fov: 40 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], [0.3, 0, 1.2]), pose: "point", expr: "fume", gaze: 0 } },
  F03: { set: "S1", state: "mm", cam: { pos: [0.35, 0.5, 1.6], look: [-0.4, 4.4, -2.6], fov: 62 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], [0.35, 0, 1.6]), expr: "beam", gaze: -0.3 } },
  F04: { set: "S1", state: "mm", cam: { pos: [0.4, 1.3, 3.0], look: [0, 0.95, 0], fov: 46, roll: 14 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], [0.4, 0, 3]), expr: "beam", gaze: 0 },
    others: [
      { who: "press2", at: [-0.36, 0, 1.25], facing: Math.PI - 0.15, turn: 1, expr: "plain" },
      { who: "foxExec", at: [0.68, 0, 1.2], facing: Math.PI + 0.25, turn: 1, expr: "plain" },
      { who: "press1", at: [-0.75, 0, 0.45], facing: Math.PI - 0.6, turn: 1, expr: "plain" },
    ] },
  F05: { set: "S1", state: "mm", cam: { pos: [-1.41, 1.7, 1.69], look: [0, 1.05, 0], fov: 40 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], [-1.41, 0, 1.69]), pose: "cheer", expr: "flash", gaze: 0 } },
  // ------------------------------------------------------------------ S2 Radioplane factory
  F06: { set: "S2", state: "nj", cam: { pos: [1.4, 5.0, 7.0], look: [0.1, 0.0, -2.2], fov: 50 },
    her: { facing: -0.9, pose: "hold", gaze: 0.2 }, extra: GUN6.extra, after: GUN6.after },
  F07: { set: "S2", state: "nj", cam: { pos: [0.08, 1.2, -1.0], look: [-0.5, 0.95, -0.1], fov: 62 },
    her: { at: [-0.42, 0, -0.08], facing: toward([-0.42, 0, -0.08], [0.08, 0, -1.0]), pose: "hold", expr: "talk", gaze: 0 },
    extra: GUN7.extra, after: GUN7.after, others: [] },
  F08: { set: "S2", state: "nj", cam: { pos: [1.87, 1.4, 2.48], look: [0.05, 0.9, 0.0], fov: 44 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], S2_PH), pose: "phone", amount: 1, expr: "plain", gaze: 0.3, lookDown: 0.35 },
    others: [{ who: "armyPhoto", at: S2_PH, facing: toward(S2_PH, [0, 0, 0]), turn: 1, expr: "smile" }] },
  F09: { set: "S2", state: "mm", cam: { pos: [1.15, 1.05, 1.65], look: [0.0, 1.15, 0.0], fov: 40 },
    her: { at: [0, 0, 0], facing: toward([0, 0, 0], [1.15, 0, 1.65]), pose: "idle", expr: "talk", gaze: 0 }, others: [] },
  // ------------------------------------------------------------------ S3 make-up room
  F10: { set: "S3", state: "nj", cam: { pos: [-2.55, 1.0, -1.85], look: [-0.7, 1.35, -2.35], fov: 60 },
    her: { at: [-0.25, 0, -1.75], facing: toward([-0.25, 0, -1.75], [-2.55, 0, -1.85]), expr: "plain", gaze: 0.2 } },
  F11: { set: "S3", state: "nj", cam: { pos: [1.32, 1.5, 0.02], look: [1.05, 1.25, -2.25], fov: 46 },
    her: { at: S3_HER, facing: toward(S3_HER, S3_MIRROR), turn: 1, expr: "plain" } },
  F12: { set: "S3", state: "mm", cam: { pos: [1.32, 1.5, 0.02], look: [1.05, 1.25, -2.25], fov: 46 },
    her: { who: "her46NJ", at: S3_HER, facing: toward(S3_HER, S3_MIRROR), turn: 1, expr: "plain" } },
  // ------------------------------------------------------------------ S4 Korea
  F13: { set: "S4a", state: "nj", cam: { pos: [1.15, 0.8, 0.95], look: [0.15, 0.72, -0.2], fov: 58 },
    her: { at: [0, 0, -0.3], facing: toward([0, 0, -0.3], [1.15, 0, 0.95]), expr: "oh", gaze: 0 },
    extra: (k) => { remove(k, (o) => o.position.x === 1.0 && o.position.z === -1.6); const st = child(k, [0.41, 0, 0.43]); st.cyl(0.2, 0.2, 0.1, "#2f2e2c", [0, 0.05, 0]); st.ball(0.24, "#3a3936", [0, 0.36, 0], [1, 1.25, 1]); st.cyl(0.05, 0.05, 1.6, "#3a3936", [0, 1.2, 0]); st.box(0.2, 0.12, 0.02, k.glow("#ff9a3a"), [0.21, 0.32, 0.1], [0, 1.13, 0]); st.ball(0.1, k.glow("#ffb04a"), [0.18, 0.34, 0.08], [1, 0.7, 1]); },
    },
  F14: { set: "S4b", state: "mm", cam: { pos: [-0.62, 1.6 + 0.905, -0.55], look: [0.5, 1.1, 5.0], fov: 52 },
    her: { at: S4B_HER, facing: toward(S4B_HER, [0.6, 0, 5]), turn: 1, pose: "wave", expr: "beam" }, extra: (k) => soldiersFacing(k) },
  F15: { set: "S4b", state: "mm", cam: { pos: [0.6, 3.5, 7.0], look: [-0.25, 1.9, 0.0], fov: 62 },
    her: { at: S4B_HER, facing: toward(S4B_HER, [0.6, 0, 7]), pose: "wave", expr: "beam", gaze: 0 }, extra: (k) => nearHelmets(k) },
  F16: { set: "S4c", state: "nj", cam: { pos: [0.15, 1.5, 3.95], look: [-0.2, 1.1, -1.0], fov: 50 },
    her: { at: [0.25, 0, 1.15], facing: toward([0.25, 0, 1.15], [0.15, 0, 3.4]), expr: "plain", gaze: 0, lookDown: 0 },
    others: [{ who: "dimaggio", at: [-1.1, 0, -1.85], facing: Math.PI, turn: 1 }], extra: (k) => doorFrame(k) },
  // ------------------------------------------------------------------ S5 Actors Studio
  F17: { set: "S5", state: "nj", cam: { pos: [-0.95, 1.0, -0.55], look: [1.0, 0.85, 1.4], fov: 64 },
    her: { at: S5_SEAT, seat: 0.46, facing: 0.15, pose: "sit", expr: "plain", gaze: -0.6, lookDown: 0.3 } },
  F18: { set: "S5", state: "nj", cam: { pos: [0.15, 1.0, 1.4], look: [0.05, 1.32, 0.2], fov: 50 },
    her: { at: [0.05, 0, 0.2], facing: toward([0.05, 0, 0.2], [0.15, 0, 1.4]), expr: "oh", gaze: 0, lookDown: 0, hands: [[0.18, 0.62, 0.05], [-0.08, 0.62, 0.05]] }, others: [] },
  // ------------------------------------------------------------------ S6 apartment, Mocambo
  F19: { set: "S6a", state: "mm", cam: { pos: [0.6, 1.3, 0.75], look: [0.05, 1.1, 0.1], fov: 60 },
    her: { at: [0.05, 0, 0.1], facing: toward([0.05, 0, 0.1], [0.6, 0, 0.75]), pose: "phone", amount: 1, expr: "poise", gaze: 0 }, after: receiver },
  F20: { set: "S6b", state: "mm", cam: { pos: [-0.75, 0.9, 0.45], look: [0.3, 0.9, -0.6], fov: 56 },
    her: { at: [0.25, 0, -0.35], facing: toward([0.25, 0, -0.35], [-0.75, 0, 0.45]), pose: "point", arm: 1, expr: "beam", gaze: 0 }, extra: (k) => glass(k) },
  // ------------------------------------------------------------------ S7 boardroom
  F21: { set: "S7", state: "nj", cam: { pos: [0.3, 0.9, 0.35], look: [0.85, 0.8, -5.2], fov: 60 },
    her: { at: [0.6, 0, -5.75], facing: 0, expr: "poise", gaze: 0 } },
  // ------------------------------------------------------------------ S8 press conference
  F22: { set: "S8", state: "mm", cam: { pos: [-0.05, 1.1, 3.1], look: [-0.1, 1.0, 0.1], fov: 46 },
    her: { facing: toward([-0.1, 0, 0.1], [0, 0, 3.1]), expr: "beam", gaze: 0 },
    others: [{ who: "pressShoot", at: [0.42, 0, 2.3], facing: Math.PI - 0.1, turn: 1 }, { who: "press1", at: [-0.6, 0, 2.25], facing: Math.PI + 0.1, turn: 1, expr: "shout" }] },
  // ------------------------------------------------------------------ S9 Fifth Helena Drive
  F23: { set: "S9a", state: "nj", opt: "strobe", cam: { pos: [0.55, 1.5, 6.0], look: [0.0, 1.2, -0.6], fov: 50 },
    her: { facing: toward([-0.15, 0, -0.4], [0.6, 0, 6]), expr: "plain", gaze: 0 },
    others: [{ who: "pressStrobe", at: F23_PH, facing: toward(F23_PH, [-0.15, 0, -0.4]), turn: 1, hands: [F23_SH, null] }],
    extra: (k) => {
      remove(k, (o) => o.position.distanceTo(new THREE.Vector3(0.62, 1.12, -0.1)) < 0.01 || o.position.distanceTo(new THREE.Vector3(0.97, 0.6, 0.0)) < 0.01);
      strobe(child(k, [F23_SH[0], F23_SH[1] + 0.04, F23_SH[2]], toward(F23_PH, [-0.15, 0, -0.4])), { pack: false });
    } },
  F24: { set: "S9b", state: "nj", cam: { pos: [-0.45, 0.7, 0.25], look: [-1.25, 0.75, -1.65], fov: 48 },
    her: { at: S9B_SOFA, seat: 0.36, facing: toward(S9B_SOFA, [-0.45, 0, 0.25]), pose: "sit", expr: "plain", gaze: 0 } },
  F25: { set: "S9b", state: "nj", cam: { pos: [0.3, 1.2, 0.45], look: [0.35, 1.17, 0.0], fov: 60 },
    her: { at: [0.35, 0, -0.05], facing: toward([0.35, 0, -0.05], [0.3, 0, 0.45]), expr: "talk", gaze: 0 } },
};
