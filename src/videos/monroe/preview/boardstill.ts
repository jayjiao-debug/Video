// STORYBOARD FRAME STILLS of 采访玛丽莲·梦露的一天 (sets/STORYBOARD_FRAMES_v1.md): setstill.ts with the shot table of
// preview/board.ts: --opts '{"id":"F01"}' picks the set, the state, the camera (with roll) and the people.
// (setstill.ts header follows)
// SET STILLS of 采访玛丽莲·梦露的一天 (the set option sheets 11-13): one place with her standing in it, in one light state.
//   bash work/monroe/tools/rstill.sh src/videos/monroe/preview/setstill.ts <out dir> --pick 0,1 --size 540x960 \
//        --opts '{"set":"S2","state":"nj"}'
// Options: set (S1..S9b, see sets/index.ts), state "nj" | "mm" | "dead", opt (a variant: "B", "plum", "halter"),
// who (her figure override), cam ({pos, look, fov} override), noHer.
// Frame 0 is the picture; frame 1 is HER MASK (only her figures, on pure green) for tools/grade.py.
import * as THREE from "three";
import { preview, type Cam } from "../../wanbi/preview/common";
import { RigCast, type Rig, type RigPose, type RigState } from "../../group/kit/rig3d";
import type { CastLight } from "../../group/kit/cast";
import type { Expr } from "../../group/kit/toon";
import { LAB_CAST_LIGHT } from "../../group/sets/lab";
import { lightRig } from "../../../kit/sets/okit";
import { addPerson, PEOPLE, FACES, type Person } from "../people";
import { SETS } from "../sets";
import { makeK, FILL_DAY, type Fig, type State } from "../sets/kit";
import { SHOTS } from "./board";

const GOLD = "#ffc66b";

preview({ w: 540, h: 960 }, (c) => {
  const shot = SHOTS[c.opts.id as string];
  if (!shot) throw new Error(`boardstill: no shot ${c.opts.id}`);
  const o: Record<string, any> = { ...c.opts, set: shot.set, state: shot.state, opt: shot.opt }, state: State = o.state ?? "nj", id: string = o.set ?? "S2";
  const build = SETS[id];
  if (!build) throw new Error(`setstill: no set ${id} (${Object.keys(SETS).join(", ")})`);
  const group = new THREE.Group(); group.name = "set"; c.scene.add(group);
  // the materials need the set's fill: build once with a day fill to read it, then the real build
  const K0 = makeK(c.mats(FILL_DAY), state, o.opt ?? "", group);
  const S = build(K0);
  shot.extra?.(K0, S);
  const mm = state === "mm" && !!S.glam;
  // ----- lights
  const L = lightRig(c.scene, { dir: S.sun.dir, k: S.sun.k * (mm ? 0.45 : 1), col: S.sun.col, at: S.sun.at ?? [0, 0, 0], half: S.sun.half ?? 9, hemi: [S.sun.hemi[0], S.sun.hemi[1], S.sun.hemi[2] * (mm ? 0.5 : 1)] });
  void L;
  for (const l of S.lamps ?? []) { const p = new THREE.PointLight(l.col, l.k, l.dist, 2); p.position.set(...l.at); c.scene.add(p); }
  const herAt = new THREE.Vector3(...S.her.at);
  if (mm) {
    const g = new THREE.Vector3(...S.glam!);
    const sp = new THREE.SpotLight(GOLD, 60, 0, 0.32, 0.7, 1.2); sp.position.copy(g); sp.target.position.copy(herAt).add(new THREE.Vector3(0, 0.9, 0));
    sp.castShadow = true; sp.shadow.mapSize.set(1024, 1024);
    c.scene.add(sp, sp.target);
    const pool = new THREE.PointLight(GOLD, 3, 4, 2); pool.position.copy(herAt).add(new THREE.Vector3(0, 1.6, 0.6)); c.scene.add(pool);
  }
  // ----- people
  const keyTo = mm ? new THREE.Vector3(...S.glam!).sub(herAt).normalize() : new THREE.Vector3(...S.sun.dir).normalize();
  const sunTint = new THREE.Color(S.sun.col);
  const castL = {
    ...LAB_CAST_LIGHT, key: [keyTo.x, Math.max(0.2, keyTo.y), keyTo.z],
    tint: mm ? [1.0, 0.8, 0.5] : [sunTint.r, sunTint.g, sunTint.b], tintK: mm ? 1 : 0.6, gain: mm ? 1.08 : 1.0,
    bleach: mm ? 0.25 : 0.6, bodyShadeK: 0.4, contact: "#6a6478", ...(S.cast ?? {}),
  } as unknown as CastLight;
  const rc = new RigCast(c.scene, { light: castL as never });
  const personOf = (w: string): Person => { const p = (PEOPLE as Record<string, Person>)[w]; if (!p) throw new Error(`setstill: nobody called ${w}`); return p; };
  const herFig: Fig = { ...S.her, ...(shot.her ?? {}) } as Fig;
  const figs: { f: Fig; rig: Rig; her: boolean }[] = [];
  if (!o.noHer) figs.push({ f: herFig, rig: addPerson(rc, personOf(herFig.who)), her: true });
  for (const f of shot.others ?? S.others ?? []) figs.push({ f, rig: addPerson(rc, personOf(f.who)), her: false });
  const cam: Cam = o.cam ?? shot.cam; const roll = ((shot.cam.roll ?? 0) * Math.PI) / 180;
  console.log(`QA: LOG set ${id} state ${state} mm ${mm} grade ${JSON.stringify(S.grade ?? {})}`);
  return {
    cam: () => cam,
    bg: (i) => (i === 1 ? "#00ff00" : S.bg),
    ao: { aoRadius: 0.5, distanceFalloff: 1.0, intensity: 1.4, color: "#2a2028" },
    frame: (fi, t) => {
      for (const { f, rig } of figs) {
        const at = new THREE.Vector3(...f.at);
        const ex = f.expr === undefined ? undefined : f.expr in FACES ? FACES[f.expr] : (f.expr as Expr);
        const st: Partial<RigState> = { at, facing: f.facing ?? 0, turn: f.turn, pose: { kind: (f.pose ?? "idle") as RigPose["kind"], t: 0.4 + 0 * t, amount: f.amount, arm: f.arm } as RigPose, expr: ex as RigState["expr"], gaze: f.gaze ?? 0, lookDown: f.lookDown, visible: true };
        if (f.hide) st.hide = f.hide;
        if (f.hands) st.hands = f.hands.map((h) => (h ? new THREE.Vector3(...h) : null)) as RigState["hands"];
        if (f.seat !== undefined) (st as Record<string, unknown>).seat = { top: new THREE.Vector3(at.x, f.seat, at.z) };
        rig.set(st);
        rig.group.userData.hmGround = at.y;
      }
      if (roll) { c.camera.rotateZ(roll); c.camera.updateMatrixWorld(true); }
      rc.update(c.camera, c.h);
      shot.after?.(figs.find((x) => x.her)?.rig, c.scene);
      if (fi === 1) for (const { rig, her } of figs) { const b = (rig as unknown as { blob?: THREE.Object3D }).blob; if (b) b.visible = false; void her; }
      if (fi === 0) for (const { f, rig } of figs) { const a = new THREE.Vector3(...f.at).project(c.camera), hd = rig.headWorld().project(c.camera); console.log(`QA: LOG fig ${f.who} foot ${Math.round((a.x * 0.5 + 0.5) * c.w)},${Math.round((0.5 - a.y * 0.5) * c.h)} head ${Math.round((hd.x * 0.5 + 0.5) * c.w)},${Math.round((0.5 - hd.y * 0.5) * c.h)} headW ${rig.headWorld().toArray().map((v) => v.toFixed(2))}`); }
      if (fi === 1) {
        // her mask: everything that is not her turns pure green (so what stands in front of her still hides her)
        const green = new THREE.MeshBasicMaterial({ color: "#00ff00", toneMapped: false });
        const mine = new Set<THREE.Object3D>(); for (const { rig, her } of figs) if (her) rig.group.traverse((o3) => mine.add(o3));
        c.scene.traverse((ob) => { const m = ob as THREE.Mesh; if (m.isMesh && !mine.has(m)) { if (o.maskHide || m.userData.noMask) m.visible = false; else m.material = green; } });
      }
    },
  };
});
