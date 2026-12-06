// THE VERBS of this film's shots: the kit's action library (src/kit/day/verbs.ts) with this film's quotes, plus this
// film's staging: a place's variant and light for the frame (stage), a figure from a set still's own staging (fig).
import * as THREE from "three";
import { makeVerbs } from "../../../kit/day/verbs";
import type { RigPose, RigState } from "../../group/kit/rig3d";
import type { Expr } from "../../group/kit/toon";
import { FPS, QUOTES, type Place } from "../story";
import { EYE, FOV } from "../cam";
import { at, placeBg, ISLAND } from "../places";
import { PEOPLE, FACES, type Person } from "../people";
import { OWN } from "../cast";
import type { World } from "../world";
import type { Fig } from "../sets/kit";

export const VERBS = makeVerbs({ fps: FPS, EYE, FOV, quotes: QUOTES });
export const { V, v3, yawTo, wrapA, lerpA, speak, accent, heads, ky, kv, path, rel, hang, staged, headPx, kick, frag, walkAlong, walkTime, standing, saying, seated, eye, alive, lid, stagger, headPop, swapTo, shake, yawCam } = VERBS;
export { at };

/** a person of the cast by name */
export const who = (name: string): Person => { const p = (PEOPLE as Record<string, Person>)[name] ?? OWN[name]; if (!p) throw new Error(`nobody called ${name}`); return p; };
/** a face by name (people.ts FACES) or a rig expression */
export const face = (name: string): RigState["expr"] => (name in FACES ? FACES[name] : (name as Expr)) as RigState["expr"];

/** FIRST in every shot: the place, its variant, how much gold light is on, where she stands (LOCAL: the gold spot and
 *  the figures' key follow her). Returns the frame's background (give it to Pose.post.bg). */
export const stage = (w: World, place: Place, o: { v?: string; gold?: number; her?: readonly number[]; flashes?: boolean } = {}) => {
  w.setPlace(place);
  if (o.v !== undefined) w.set.param("v", o.v);
  if (o.gold !== undefined) w.set.param("gold", o.gold);
  if (o.her) { w.set.param("tx", o.her[0]); w.set.param("ty", o.her[1]); w.set.param("tz", o.her[2]); }
  if (o.flashes !== undefined) w.set.param("flashes", o.flashes);
  w.set.cast(w.t, w.f);              // (shows the variant now, so placeBg and setDef speak of this frame)
  return placeBg(place);
};

/** a figure as a set still stages it (sets/kit.ts Fig, LOCAL to `place`), alive: the still's pose with a breath and a
 *  blink. `extra` goes over it. */
export const fig = (w: World, place: Place, f: number, F: Fig, id: number, extra: Partial<RigState> = {}, key = "") => {
  const p = at(place, F.at[0], F.at[1], F.at[2]), t = f / FPS + 0.37 * id;
  const st: Partial<RigState> = {
    at: p, facing: F.facing ?? 0, turn: F.turn,
    pose: { kind: (F.pose ?? "idle") as RigPose["kind"], t: F.pose === "walk" ? 0.4 : t, amount: F.amount, arm: F.arm } as RigPose,
    expr: F.expr === undefined ? undefined : face(F.expr), gaze: F.gaze ?? 0, lookDown: F.lookDown, blink: lid(t, id), visible: true,
  };
  if (F.hide) st.hide = F.hide;
  if (F.hands) st.hands = F.hands.map((h) => (h ? new THREE.Vector3(h[0] + ISLAND[place], h[1], h[2]) : null)) as RigState["hands"];
  if (F.seat !== undefined) (st as Record<string, unknown>).seat = { top: new THREE.Vector3(p.x, F.seat, p.z) };
  const r = w.actor(who(F.who), key);
  r.set({ ...st, ...extra });
  return r;
};

// ---------------------------------------------------------------------------------------------------- beats and tools
import { line, type Speaker } from "../story";
import { cap, capWord } from "../captions";
import { lensCam, handheld } from "../cam";
import type { LensKey, HandO } from "../../../kit/day/cam";
import type { Rig } from "../../group/kit/rig3d";

/** the frame a word of a line starts on (a Han character of a Chinese line, an English word of hers) */
export const wordAt = (id: string, word: string) => capWord(id, word).from;
/** the first frame of a line's first word, of its screen i, and the last frame of its speech */
export const startOf = (id: string) => cap(id, 0).from;
export const screenOf = (id: string, i: number) => cap(id, i).from;
export const endOf = (id: string) => line(id).to;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** GETTING UP FROM A STEP, AND DOWN ONTO IT. The rig cannot rise from a seat with its feet on the ground: a seat that
 *  rises under it leaves the legs hanging in the air, and a coat becomes a ragged bell over them (scene E's second
 *  stills). So for the first `r0` of the move she leans forward where she sits, and then it is the STANDING figure that
 *  comes up: from `low` (low over her feet: sunk, the films' way of kneeling; a point where the step she sat on hides
 *  her legs, and her coat's hem is just above the step her feet are on) to `stand`. r = 0 sitting .. 1 on her feet,
 *  linear in time (run it backwards to sit down). Gives: sit (the rig sits on its seat this frame), at (the standing
 *  figure's feet), lean (degrees forward, for RigState.lean.pitch). */
export const getUp = (r: number, low: THREE.Vector3, stand: THREE.Vector3, o: { r0?: number; lean?: number } = {}) => {
  const r0 = o.r0 ?? 0.28, L = o.lean ?? 14, k = clamp01(r);
  if (k < r0) return { sit: true, at: stand.clone(), lean: L * smooth(k / r0) };
  const e = smooth((k - r0) / (1 - r0));
  return { sit: false, at: low.clone().lerp(stand, e), lean: L * (1 - e) };
};
/** HANDS THAT GO SOMEWHERE AND COME BACK: [where, how far there 0..1, by way of] per hand, from where the pose itself
 *  has the hand. Straight there on a small arc out in front of her; or, with a `via`, to that point first (a hand that
 *  goes straight from her belt to her face passes her own shoulder, and the arm folds up double beside it: a wing). Call
 *  it after the figure was put once WITHOUT hands and the world was updated (the rig's own hands are read), then put
 *  the figure again with the hands it gives. */
export type Reach = [THREE.Vector3, number, THREE.Vector3?];
export const reachHands = (rig: { handWorld(i: 0 | 1): THREE.Vector3 }, facing: number, right: Reach | null, left: Reach | null): [THREE.Vector3 | null, THREE.Vector3 | null] => {
  const fwd = new THREE.Vector3(Math.sin(facing), 0, Math.cos(facing));
  const way = (b: THREE.Vector3, [to, k, via]: Reach) =>
    via ? (k < 0.5 ? b.lerp(via, k * 2) : via.clone().lerp(to, k * 2 - 1)) : b.lerp(to, k).addScaledVector(fwd, 0.11 * Math.sin(Math.PI * clamp01(k)));
  return [right ? way(rig.handWorld(0).clone(), right) : null, left ? way(rig.handWorld(1).clone(), left) : null];
};
/** 0..1 up over n frames from `on`, down over m frames to `off` */
export const win = (f: number, on: number, off: number, n = 8, m = n) => Math.min(smooth((f - on) / n), 1 - smooth((f - (off - m)) / m));
/** A HEAD SEEN FROM BELOW (the owner, round 1 note 16: "when we are looking at character from downward angle, her head is
 *  covering the clothes"): the rig draws a figure's head over its own body, which is right from eye level and wrong from
 *  under the chin, where the collar should come up over the head's lower edge. So the head rides up, by as much as a
 *  quarter of its radius, the steeper the lens looks up at it: nothing under 9 degrees, all of it at 22. Give the result
 *  to heads() with the figure's other head moves. `head` = the head's middle (world). */
export const fromBelow = (camera: { pos: readonly number[] | THREE.Vector3 }, head: THREE.Vector3): { dy: number } => {
  const c = camera.pos instanceof THREE.Vector3 ? camera.pos : new THREE.Vector3(camera.pos[0], camera.pos[1], camera.pos[2]);
  const up = Math.atan2(head.y - c.y, Math.hypot(head.x - c.x, head.z - c.z)) * 180 / Math.PI;
  return { dy: 0.25 * smooth((up - 9) / 13) };
};
/** an impulse at `on` that dies over n frames (1 on the first frame) */
export const hit = (f: number, on: number, n = 10) => (f < on || f >= on + n ? 0 : Math.pow(1 - (f - on) / n, 2));
/** a speaker's lip sync on this frame (nothing outside their lines) */
export const talk = (sp: Speaker, f: number, id: number, stress?: number[]) => { const q = saying(sp, f); return q ? speak(q, f, id, stress) : {}; };
/** a deterministic 0..1 from two integers */
export const hash01 = (i: number, k = 0) => { const s = Math.sin(i * 12.9898 + k * 78.233 + 0.37) * 43758.5453; return s - Math.floor(s); };

/** ONE FIGURE this frame: a person of the cast (people.ts key) with a state; `key` tells two of the same person apart */
export const put = (w: World, name: string, st: Partial<RigState>, key = ""): Rig => { const r = w.actor(who(name), key); r.set({ visible: true, ...st }); return r; };
/** step keys of faces by name */
export const faceAt = (f: number, keys: [number, string][]): RigState["expr"] => { let e = keys[0][1]; for (const [k, x] of keys) if (f >= k) e = x; return face(e); };

// ---- A SHOT'S CAMERA BY WHAT IS WHERE ON THE FRAME (cam.ts lensCam): each key says where the lens is (LOCAL to the
// place) and which world point sits on which px of the 1080 x 1920 frame; her hand's breathing goes on top.
export type ShotKey = { f: number; pos: readonly number[] | ((f: number) => readonly number[]); at: readonly number[] | THREE.Vector3 | ((f: number) => THREE.Vector3 | readonly number[]); sx: number; sy: number; fov: number; roll?: number; ease?: (t: number) => number };
export const lensKeys = (place: Place, keys: ShotKey[]): LensKey[] => {
  const off = ISLAND[place];
  const pt = (p: readonly number[] | THREE.Vector3, local: boolean): [number, number, number] => (p instanceof THREE.Vector3 ? [p.x, p.y, p.z] : [p[0] + (local ? off : 0), p[1], p[2]]);
  return keys.map((k) => ({
    f: k.f, sx: k.sx, sy: k.sy, fov: k.fov, roll: k.roll, ease: k.ease,
    pos: typeof k.pos === "function" ? (g: number) => pt((k.pos as (f: number) => readonly number[])(g), true) : pt(k.pos, true),
    at: typeof k.at === "function" ? (g: number) => pt((k.at as (f: number) => THREE.Vector3 | readonly number[])(g), true) : pt(k.at, true),
  }));
};
export const shotCam = (place: Place, f: number, keys: ShotKey[], o: HandO = {}) => handheld(lensCam(f, lensKeys(place, keys)), f, o);
