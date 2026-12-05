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
import type { World } from "../world";
import type { Fig } from "../sets/kit";

export const VERBS = makeVerbs({ fps: FPS, EYE, FOV, quotes: QUOTES });
export const { V, v3, yawTo, wrapA, lerpA, speak, accent, heads, ky, kv, path, rel, hang, staged, headPx, kick, frag, walkAlong, walkTime, standing, saying, seated, eye, alive, lid, stagger, headPop, swapTo, shake, yawCam } = VERBS;
export { at };

/** a person of the cast by name */
export const who = (name: string): Person => { const p = (PEOPLE as Record<string, Person>)[name]; if (!p) throw new Error(`nobody called ${name}`); return p; };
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
