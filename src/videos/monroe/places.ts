// THE PLACES of 采访玛丽莲·梦露的一天 on the day engine. The five places were designed and approved as stills by the sets
// thread (sets/v8_places.ts: P1 the street, P2 the subway car, P3 the church outside, P4 the staircase, P5 the hall;
// each a (K) => SetDef for preview/setstill.ts, with its light state baked in at build). This file turns them into the
// engine's places (src/kit/day/sets.ts) WITHOUT touching that code:
//   - a place = one island; each of its VARIANTS (the plain street, the gold street; the church by day, at night, at
//     night with the pack) is one SetDef built into its own sub-group, with its own lights inside (the still's light
//     rig, copied from preview/setstill.ts), built on first use;
//   - set params, per frame:  v = the variant;  gold 0..1 = how much of the "Marilyn" light is on (a variant with a
//     glam source: the day key and sky come down to the still's levels and the gold spot comes up);  tx / ty / tz =
//     where she stands (LOCAL, her feet): the gold spot and the figures' key follow her;  flashes = the set's own
//     painted flash cards (off: the film pops its own);  marquee = how many characters of the theatre's title are lit
//     (the gold street: dark covers, cut from the set's own unlit board, hide the rest);
//   - the figures' light follows the params (cast());
//   - positions in a SetDef are LOCAL to the place; the world adds ISLAND[place] on x (at() below).
// The shots place every figure themselves; a SetDef's own `her` / `others` / `cam` are the approved still's staging and
// serve as marks (setDef(place).her.at ...).
import * as THREE from "three";
import type { Kit } from "../../kit/props/kit";
import { lightRig } from "../../kit/sets/okit";
import { makeSets, type BakedLight, type PlaceDef } from "../../kit/day/sets";
import type { ParamValue, PlaceBuild, PlaceLook } from "../../kit/day/types";
import type { CastLight } from "../group/kit/cast";
import { LAB_CAST_LIGHT } from "../group/sets/lab";
import { SETS } from "./sets";
import { makeK, FILL_DAY, type SetDef, type State, type V3 } from "./sets/kit";
import { marquee as marqueeBoard } from "./sets/props";
import { NOINK } from "../../kit/fx/ink";

export type Place = "street" | "train" | "church" | "stairs" | "room";
export const PLACES: Place[] = ["street", "train", "church", "stairs", "room"];
/** where each place's island sits on x */
export const ISLAND: Record<Place, number> = { street: 0, train: 200, church: 400, stairs: 600, room: 800 };
/** a LOCAL point of a place in the world */
export const at = (p: Place, x: number, y: number, z: number) => new THREE.Vector3(x + ISLAND[p], y, z);
export const atV = (p: Place, v: readonly number[]) => at(p, v[0], v[1], v[2]);
/** the same as a tuple (camera keys) */
export const at3 = (p: Place, v: readonly number[]): V3 => [v[0] + ISLAND[p], v[1], v[2]];

/** the three values a figure bakes when it is first built: one set for the whole film (the stills' plain values) */
export const BAKED: BakedLight = { bleach: 0.6, bodyShadeK: 0.4, contact: "#6a6478" };
const GOLD = "#ffc66b";
const AO = { aoRadius: 0.5, distanceFalloff: 1.0, intensity: 1.4, color: "#2a2028" };

export type Variant = { key: string; set: string; state: State; opt: string; /** scene.background (the SetDef's own; kept here so a look needs no build) */ bg: string };
export const VARIANTS: Record<Place, Variant[]> = {
  street: [{ key: "plain", set: "P1", state: "nj", opt: "hero", bg: "#a7adb5" }, { key: "gold", set: "P1", state: "mm", opt: "hero", bg: "#3e4258" }],
  train: [{ key: "plain", set: "P2", state: "nj", opt: "strap-film", bg: "#14151a" }],
  church: [{ key: "day", set: "P3", state: "nj", opt: "day", bg: "#b9bfc6" }, { key: "night", set: "P3", state: "nj", opt: "night", bg: "#141826" }, { key: "pack", set: "P3", state: "mm", opt: "nightwide", bg: "#1c1a2a" }],
  stairs: [{ key: "plain", set: "P4", state: "nj", opt: "low", bg: "#2a2420" }],
  room: [{ key: "plain", set: "P5", state: "nj", opt: "back-film", bg: "#b3a890" }, { key: "play", set: "P5", state: "nj", opt: "play-film", bg: "#b3a890" }],
};

type Built = {
  V: Variant; S: SetDef; group: THREE.Group; mm: boolean;
  key: THREE.DirectionalLight; hemi: THREE.HemisphereLight; spot?: THREE.SpotLight; pool?: THREE.PointLight;
  /** the set's own painted flash cards (additive) */
  flashes: THREE.Object3D[];
  /** the gold street: one dark cover per character of the marquee's title (left to right) */
  covers: THREE.Object3D[];
};
type Live = { place: Place; cur: Built | null; built: Map<string, Built>; gold: number; t: [number, number, number]; flashes: boolean; marquee: number; /** the set's own numbers (SetDef.param) */ own: Record<string, number> };
const LIVE = {} as Record<Place, Live>;

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const sunTint = (col: string): [number, number, number] => { const c = new THREE.Color(col); return [c.r, c.g, c.b]; };
/** the figures' light of a built variant for a gold amount and her place (preview/setstill.ts castL, with the gold part
 *  blended in by `gold`) */
const castOf = (B: Built, gold: number, t: [number, number, number]): Partial<CastLight> => {
  const S = B.S, sun = new THREE.Vector3(...S.sun.dir).normalize();
  const own = { ...(S.cast ?? {}) } as Record<string, unknown>;
  for (const k of Object.keys(BAKED)) delete own[k];
  const plain = { key: [sun.x, Math.max(0.2, sun.y), sun.z], tint: sunTint(B.mm ? "#e6ebf2" : S.sun.col), tintK: 0.6, gain: 1.0 };
  if (!B.mm || gold <= 0) return { ...plain, ...(B.mm ? {} : own) } as unknown as Partial<CastLight>;
  const g = new THREE.Vector3(...S.glam!).sub(new THREE.Vector3(...t)).normalize();
  const k = new THREE.Vector3(...(plain.key as V3)).lerp(new THREE.Vector3(g.x, Math.max(0.2, g.y), g.z), gold).normalize();
  const gain = typeof own.gain === "number" ? own.gain : 1.08;
  return {
    ...(gold >= 1 ? own : {}),
    key: [k.x, k.y, k.z], tint: [lerp(plain.tint[0], 1.0, gold), lerp(plain.tint[1], 0.8, gold), lerp(plain.tint[2], 0.5, gold)],
    tintK: lerp(0.6, 1, gold), gain: lerp(1.0, gain, gold),
  } as unknown as Partial<CastLight>;
};

/** the still's lights for one SetDef, inside its group */
const lightsOf = (g: THREE.Group, S: SetDef, mm: boolean) => {
  const L = lightRig(g, { dir: S.sun.dir, k: S.sun.k, col: S.sun.col, at: S.sun.at ?? [0, 0, 0], half: S.sun.half ?? 9, hemi: [S.sun.hemi[0], S.sun.hemi[1], S.sun.hemi[2]] });
  for (const l of S.lamps ?? []) { const p = new THREE.PointLight(l.col, l.k, l.dist, 2); p.position.set(...l.at); g.add(p); }
  let spot: THREE.SpotLight | undefined, pool: THREE.PointLight | undefined;
  if (mm) {
    spot = new THREE.SpotLight(GOLD, 60, 0, 0.32, 0.7, 1.2); spot.position.set(...S.glam!);
    spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024);
    pool = new THREE.PointLight(GOLD, 3, 4, 2);
    g.add(spot, spot.target, pool);
  }
  return { key: L.key, hemi: L.hemi, spot, pool };
};

/** THE MARQUEE'S TITLE (sets/v8_places.ts p1Street: the board is 4.0 x 0.68 m, its card 0.042 in front) */
export const MARQUEE = { text: "采访玛丽莲·梦露的一天", w: 4.0, h: 0.68, /** the board's middle, LOCAL to the street */ at: [1.4, 3.75, -2.75] as V3 };
/** the gold street's lit title board, covered character by character: the covers are slices of the set's own UNLIT
 *  board (built once into a throwaway group with the set's own marquee()), laid 4 mm in front of the lit card */
const marqueeCovers = (K: Kit, group: THREE.Group): THREE.Object3D[] => {
  let lit: THREE.Mesh | null = null;
  group.traverse((o) => {
    const me = o as THREE.Mesh, g = me.geometry as THREE.PlaneGeometry | undefined;
    if (g && g.type === "PlaneGeometry" && Math.abs(g.parameters.width - MARQUEE.w) < 1e-3 && Math.abs(g.parameters.height - MARQUEE.h) < 1e-3) lit = me;
  });
  if (!lit) throw new Error("places: the street's marquee card was not found (sets/v8_places.ts changed?)");
  const tmp = new THREE.Group();
  marqueeBoard(makeK(K.M, "nj", "hero", tmp), MARQUEE.text, false, MARQUEE.w, MARQUEE.h);
  let dark: THREE.Texture | null = null;
  tmp.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m && m.isMeshBasicMaterial && m.map) dark = m.map; });
  if (!dark) throw new Error("places: the unlit marquee board has no painted card");
  const n = [...MARQUEE.text].length, cw = MARQUEE.w / n, card = lit as THREE.Mesh, covers: THREE.Object3D[] = [];
  for (let i = 0; i < n; i++) {
    const t = (dark as THREE.Texture).clone(); t.repeat.set(1 / n, 1); t.offset.set(i / n, 0); t.needsUpdate = true;
    const c = new THREE.Mesh(new THREE.PlaneGeometry(cw, MARQUEE.h), new THREE.MeshBasicMaterial({ map: t }));
    c.position.set(card.position.x - MARQUEE.w / 2 + (i + 0.5) * cw, card.position.y, card.position.z + 0.004);
    c.layers.set(NOINK); c.name = `marquee.cover${i}`;
    card.parent!.add(c); covers.push(c);
  }
  return covers;
};

const buildPlace = (place: Place) => (K: Kit): PlaceBuild => {
  const root = new THREE.Group(); root.name = place; root.position.x = ISLAND[place];
  const first = VARIANTS[place][0];
  const live: Live = (LIVE[place] = { place, cur: null, built: new Map(), gold: 1, t: [0, 0, 0], flashes: false, marquee: 99, own: {} });
  let want = first.key;
  const ensure = (key: string): Built => {
    let B = live.built.get(key);
    if (B) return B;
    const V = VARIANTS[place].find((v) => v.key === key);
    if (!V) throw new Error(`places: the ${place} has no variant "${key}" (it has: ${VARIANTS[place].map((v) => v.key).join(", ")})`);
    const t0 = typeof performance !== "undefined" ? performance.now() : 0;
    const group = new THREE.Group(); group.name = `${place}.${key}`; group.visible = false; root.add(group);
    const S = SETS[V.set](makeK(K.M, V.state, V.opt, group));
    const mm = V.state === "mm" && !!S.glam;
    const flashes: THREE.Object3D[] = [];
    group.traverse((o) => { const m = (o as THREE.Mesh).material as THREE.MeshBasicMaterial | undefined; if (m && m.isMeshBasicMaterial && m.blending === THREE.AdditiveBlending) flashes.push(o); });
    const covers = place === "street" && mm ? marqueeCovers(K, group) : [];
    B = { V, S, group, mm, ...lightsOf(group, S, mm), flashes, covers };
    live.built.set(key, B);
    console.log(`[monroe] place ${place}.${key} built in ${Math.round((typeof performance !== "undefined" ? performance.now() : 0) - t0)} ms`);
    return B;
  };
  /** push the live values into the variant that shows */
  const apply = () => {
    const B = live.cur; if (!B) return;
    const S = B.S, g = B.mm ? live.gold : 0;
    B.key.intensity = S.sun.k * (B.mm ? lerp(1, 0.45, g) : 1);
    B.key.color.set(B.mm ? "#e6ebf2" : S.sun.col); if (B.mm) B.key.color.lerp(new THREE.Color(S.sun.col), g);
    B.hemi.intensity = S.sun.hemi[2] * (B.mm ? lerp(1, 0.5, g) : 1);
    if (B.spot && B.pool) {
      B.spot.intensity = 60 * g; B.pool.intensity = 3 * g;
      B.spot.target.position.set(live.t[0], live.t[1] + 0.9, live.t[2]);
      B.pool.position.set(live.t[0], live.t[1] + 1.6, live.t[2] + 0.6);
    }
    for (const o of B.flashes) o.visible = live.flashes;
    B.covers.forEach((c, i) => { c.visible = i >= Math.floor(live.marquee); });
  };
  /** the variant that is wanted shows (built now if it never was) */
  const show = () => {
    if (live.cur?.V.key === want) return;
    const B = ensure(want);
    for (const b of live.built.values()) b.group.visible = b === B;
    live.cur = B;
    for (const [n, x] of Object.entries(live.own)) B.S.param?.(n, x);
    apply();
  };
  return {
    group: root,
    setParam(name, v) {
      if (name === "v") { want = String(v); if (root.visible) show(); return; }
      if (name === "gold") live.gold = Math.max(0, Math.min(1, Number(v)));
      else if (name === "tx") live.t[0] = Number(v);
      else if (name === "ty") live.t[1] = Number(v);
      else if (name === "tz") live.t[2] = Number(v);
      else if (name === "flashes") live.flashes = !!v;
      else if (name === "marquee") live.marquee = Number(v);
      else { live.own[name] = Number(v); live.cur?.S.param?.(name, Number(v)); return; }
      apply();
    },
    // (the World asks for the figures' light of the place that shows: the moment a place is first really needed)
    cast() { show(); const B = live.cur!; return castOf(B, live.gold, live.t); },
    animate() { show(); },
  };
};

const lookOf = (place: Place): PlaceLook => ({
  bg: VARIANTS[place][0].bg, ao: AO, fill: FILL_DAY,
  cast: { ...LAB_CAST_LIGHT, key: [0.3, 0.8, 0.5], tint: [0.9, 0.92, 0.95], tintK: 0.6, gain: 1.0, ...BAKED } as unknown as CastLight,
  bloom: 0.3,
});
/** every place has the same params (a place without a gold state ignores gold and the target) */
const PARAMS = (place: Place): Record<string, ParamValue> => ({ v: VARIANTS[place][0].key, gold: 1, tx: 0, ty: 0, tz: 0, flashes: false, marquee: 99, ride: 0, stop: 1e6, door: 0 });
const DEF = Object.fromEntries(PLACES.map((p) => [p, { look: lookOf(p), params: PARAMS(p), build: buildPlace(p) } as PlaceDef])) as Record<Place, PlaceDef>;

export const buildSets = (gl: THREE.WebGLRenderer) => makeSets(gl, PLACES, DEF, { name: "monroe", baked: BAKED });
export type MonroeSet = ReturnType<typeof buildSets>;
/** the SetDef of the variant of `place` that shows now (its approved still's marks: her, others, cam, glam) */
export const setDef = (place: Place): SetDef => { const B = LIVE[place]?.cur; if (!B) throw new Error(`places: the ${place} has not been shown yet`); return B.S; };
/** scene.background of the place for its variant and gold amount (a gold variant fades to its plain variant's sky) */
export const placeBg = (place: Place): string => {
  const L = LIVE[place], B = L?.cur; if (!B) return VARIANTS[place][0].bg;
  if (!B.mm || L.gold >= 1) return B.V.bg;
  return "#" + new THREE.Color(VARIANTS[place][0].bg).lerp(new THREE.Color(B.V.bg), L.gold).getHexString();
};
