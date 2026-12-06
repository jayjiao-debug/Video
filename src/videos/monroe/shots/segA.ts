// SCENE A · the street (P1). THE COLD OPEN, one take through the reporter's camera (script v10 short, "1. The street").
// GREY: we are a few steps behind a woman in a camel coat, a headscarf and dark glasses, walking fast. 「前面那个，是玛丽莲·
// 梦露。」「跟了三条街。没有一个人认出她。」 She stops at a newsstand: a wall of magazines, her own face on every cover. She
// lifts the glasses, looks for a second; the vendor looks straight through her; the glasses come down. A man clips her
// shoulder: "Watch it, lady!" At the top of the subway stairs she stops, turns round, takes the glasses off and looks
// into the lens: "Three blocks. You with the papers?" She looks at the people passing; not one turns. "Don't look much
// like her, do I." A slow smile. "Do you want to see her?" Her hand goes to the knot of the scarf. One breath in.
// GOLD (one frame): a flashbulb white, and she is "Marilyn". Heads snap round, the pack runs in, "It's Marilyn!!", the
// theatre's marquee lights up character by character: 采访玛丽莲·梦露的一天 (the film's title is that marquee). "Well… hello
// there." A wink; a flashbulb; her card. Then the crowd hits like a wave and carries toward the kerb; the lens is shoved
// aside. "Marilyn! Who you seeing in New York? Who's the fella?!" We look for her: at the back edge of the pack a woman
// in a headscarf and dark glasses squeezes OUT. A fan shoves past her to get in: "Outta the way, lady!" She looks back at
// us, the smallest shrug, and goes down the subway stairs. The gold drains off the street. 「……她拿自己当烟雾弹。」
//
// CAMERA PLAN (her eyes, one take, no cut):
//   0     LOOK AT a woman's back in a crowd            full figure, from behind her right shoulder   we walk with her (the bob)
//   rack  her against the wall of her own face         medium wide, the rack square on               she stops: we stop
//   up    her eyes and the covers beside them          close (the lens a third tighter)              the glasses go up; held; eased out as they come down
//   bump  the man who clips her                        medium wide                                   we pan with her as she walks on; one shake on the hit
//   top   her face, to the lens                        medium close                                  we stop when she stops; a slow push on "see her?"
//   GOLD  her face: the same frame, another woman      medium close, held                            the flash; nothing moves but her
//   shout the whole street turned gold, the marquee    wide, low                                     "It's Marilyn!!": we are thrown back a step
//   title the marquee lighting up                      the same wide                                 held
//   A08   "Marilyn", to the lens                       medium close                                  a push in on her look; she slides right for her card
//   wave  the pack round a gold head, flashes            from above the hats (she holds the camera up)  the lens is pushed aside and back, two shakes
//   out   the woman at the edge, the stairs            medium                                        we find her; held; then we go to the stair top after her
import * as THREE from "three";
import { seg, FPS, type Segment, type Fx } from "../story";
import { BA, PATH_A, PATH_B, VA, dA, dB, HERO_XZ, EDGE_XZ, LIP_XZ, SHOVED_XZ, STEP0_XZ, FOOT_XZ, PASSAGE_XZ, V_OUT, V_DOWN, V_PASS, DOWN_FROM, PACK, V_PACK, flashOf, arrivedAt } from "./beatsA";
import { punchIn, nudge } from "../cam";
import { MARQUEE } from "../places";
import { GREY, GOLDEN, PLAIN, BLOOM, mixGrade } from "../look";
import type { RigPose, RigState } from "../../group/kit/rig3d";
import type { World } from "../world";
import {
  V, at, ky, walkAlong, yawTo, lerpA, wrapA, accent, heads, headPop, shake, rel, hang, lid, standing, stage, put, face, talk,
  smooth, clamp01, mix, hit, shotCam, headPx, type ShotKey,
} from "./common";

const S = seg("A");
const ST = (x: number, z: number, y = 0) => at("street", x, y, z);

// ------------------------------------------------------------------------------------------------------ the beats
// (worked out in beatsA.ts, which the sound's cue maker reads too)
const {
  e02, a03, a04, papers, e04, a05, doI, e05, a06, e06, a07, e07, a08, hello, e08, a09, e09, a10, e10, a10b, e10b, a11, T0, T1, CARD,
  RACK, UP, VENDOR, COVER, DOWN, GO, BUMP, PUSH, THROUGH, JOSTLE, AT_FOOT, GONE, TOP, TURN, TURNED, OFF, SMILE, UNTIE, BREATH, GOLD, PULL, WINK, SNAP, WAVE, INTO, LOST, OUT, FAN, BACK, SHRUG, DESC,
  DRAIN0, DRAIN1,
} = BA;

// ------------------------------------------------------------------------------------------------------ her way
/** in: down the pavement to the rack; on: from the rack to the top of the subway stairs (beatsA.ts has the paths, the
 *  speeds and the distances: the sound hears her feet from the same numbers) */
const PA = PATH_A.map(([x, z]) => ST(x, z)), PB = PATH_B.map(([x, z]) => ST(x, z)), HERO = ST(HERO_XZ[0], HERO_XZ[1]);
/** how she stands at the rack: her body toward the walk (and the lens), the covers behind her */
const RACKF = 1.75;
const STAIRF = yawTo(PB[2], PB[3]), LENSF = -0.08;
/** the wave: "Marilyn" walks into the pack toward the kerb; the woman in the scarf comes out of its back edge to the
 *  top of the stairs, is shoved a step, and goes down (ten steps: rise 0.16, run 0.2) */
const KERB = ST(2.25, 2.3), EDGE = ST(EDGE_XZ[0], EDGE_XZ[1]), LIP = ST(LIP_XZ[0], LIP_XZ[1]), SHOVED = ST(SHOVED_XZ[0], SHOVED_XZ[1]), STEP0 = ST(STEP0_XZ[0], STEP0_XZ[1]), FOOT = ST(FOOT_XZ[0], FOOT_XZ[1]);
/** her feet on the stairs (ten treads, 0.2 m on and 0.16 m down each, from the top step's edge): she comes down onto
 *  the next tread over the second half of each; the passage below is at -1.6 */
const stairY = (z: number) => { const u = Math.max(0, Math.min(10, (STEP0_XZ[1] - z) / 0.2)), n = Math.floor(u); return -0.16 * Math.min(10, n + smooth((u - n - 0.5) / 0.5)); };
const PASS = PASSAGE_XZ.map(([x, z]) => ST(x, z, -1.6));
/** where the reporter ends up, shoved aside: her lens for the last beats; and the top of the stairs, where she gets
 *  to when she has pushed through (round 1 note 5). ON THE WAY between the two: `a` metres along it, `r` to its right */
const ASIDE: [number, number, number] = [-0.4, 1.32, 3.0], STAIRTOP: [number, number, number] = [1.6, 1.3, 1.25];
const WAY = Math.hypot(STAIRTOP[0] - ASIDE[0], STAIRTOP[2] - ASIDE[2]), DIRX = (STAIRTOP[0] - ASIDE[0]) / WAY, DIRZ = (STAIRTOP[2] - ASIDE[2]) / WAY;
const onWay = (a: number, r: number, y = 0) => ST(ASIDE[0] + a * DIRX - r * DIRZ, ASIDE[2] + a * DIRZ + r * DIRX, y);
/** the lens on its way through the crowd: [frame, metres along the way]; it stops against a back, and is let through */
const LENS_WAY: [number, number][] = [[PUSH, 0], [JOSTLE[0] - 1, 0.6], [JOSTLE[0] + 5, 0.66], [JOSTLE[1] - 1, 1.4], [JOSTLE[1] + 5, 1.45], [JOSTLE[2] - 1, 2.02], [JOSTLE[2] + 5, 2.08], [JOSTLE[3] - 1, 2.5], [THROUGH, WAY]];
const lensWay = (f: number) => { let i = 0; while (i + 1 < LENS_WAY.length && LENS_WAY[i + 1][0] <= f) i++; const a = LENS_WAY[i], b = LENS_WAY[Math.min(i + 1, LENS_WAY.length - 1)]; return b === a || f <= a[0] ? a[1] : mix(a[1], b[1], smooth((f - a[0]) / (b[0] - a[0]))); };
const lensPos = (f: number): [number, number, number] => { const a = lensWay(f), k = a / WAY; return [ASIDE[0] + a * DIRX, mix(1.22, STAIRTOP[1], smooth((k - 0.8) / 0.2)) - 0.04 * Math.sin(Math.PI * clamp01(k)), ASIDE[2] + a * DIRZ]; };

type Her = { at: THREE.Vector3; facing: number; pose: RigPose; fig: string; moving: boolean; shown: boolean };
const idle = (f: number): RigPose => ({ kind: "idle", t: f / FPS });
const her = (f: number): Her => {
  if (f < GO) {
    const leg = walkAlong(PA, VA, dA(f) / VA, { endFacing: RACKF });
    return { at: leg.at, facing: leg.facing, pose: leg.pose, moving: leg.moving, fig: f >= UP && f < DOWN ? "herIncognitoUp" : "herCoatShades", shown: true };
  }
  if (f < GOLD) {
    const leg = walkAlong(PB, VA, dB(f) / VA, { endFacing: STAIRF });
    const facing = leg.arrived ? lerpA(STAIRF, LENSF, smooth((f - TURN) / (TURNED - TURN))) : leg.facing;
    return { at: leg.at.add(V(0, 0, 0.07 * hit(f, BUMP, 12))), facing, pose: leg.pose, moving: leg.moving, fig: f < OFF ? "herCoatShades" : "herShadesInHand", shown: true };
  }
  if (f < INTO) return { at: HERO.clone(), facing: LENSF, pose: idle(f), moving: false, fig: f >= WINK && f < WINK + 9 ? "herCoatMMWink" : "herCoatMM", shown: true };
  if (f < LOST) {
    const leg = walkAlong([HERO, KERB], 1.05, (f - INTO) / FPS, { endFacing: 0.25 });
    return { at: leg.at, facing: leg.facing, pose: leg.pose, moving: leg.moving, fig: "herCoatMM", shown: true };
  }
  if (f < OUT) return { at: EDGE.clone(), facing: Math.PI, pose: idle(f), moving: false, fig: "herCoatShades", shown: false };
  if (f < DESC) {
    const leg = walkAlong([EDGE, LIP], V_OUT, (f - OUT) / FPS, { endFacing: Math.PI - 0.5 });   // wary, small steps: she is mid-step when the fan hits her
    const k = smooth((f - FAN) / 9), p = leg.at.clone().lerp(SHOVED, k);
    const toLens = yawTo(SHOVED, V(ASIDE[0], 0, ASIDE[2]));
    const facing = f < FAN ? leg.facing : f < BACK ? lerpA(leg.facing, Math.PI - 1.0, k) : lerpA(Math.PI - 1.0, toLens, smooth((f - BACK) / 8));
    return { at: p, facing, pose: leg.pose, moving: leg.moving, fig: "herCoatShades", shown: true };
  }
  if (f < AT_FOOT) {
    // down the stairs, a tread at a time
    const leg = walkAlong([SHOVED, STEP0, FOOT], V_DOWN, (f - DOWN_FROM) / FPS, { startFacing: Math.PI - 0.2 });
    const toLens = yawTo(SHOVED, V(ASIDE[0], 0, ASIDE[2]));
    const facing = f < DOWN_FROM ? lerpA(toLens, Math.PI - 0.2, smooth((f - DESC) / 6)) : leg.facing;
    return { at: leg.at.setY(stairY(leg.at.z)), facing, pose: leg.pose, moving: leg.moving, fig: "herCoatShades", shown: true };
  }
  // along the passage at the foot, round its corner, and gone
  const leg = walkAlong(PASS, V_PASS, (f - AT_FOOT) / FPS, { startFacing: Math.PI });
  return { at: leg.at, facing: leg.facing, pose: leg.pose, moving: leg.moving, fig: "herCoatShades", shown: !leg.arrived };
};
const herHead = (f: number) => her(f).at.add(V(0, 1.04, 0));

// ------------------------------------------------------------------------------------------------------ the camera
const MARQ = ST(MARQUEE.at[0], MARQUEE.at[2], MARQUEE.at[1]);
const NEWS: [number, number, number] = [0.79, 1.1, 3.25], MED: [number, number, number] = [1.6, 1.1, 3.3], WIDE: [number, number, number] = [1.1, 0.95, 6.6], CLOSE: [number, number, number] = [1.5, 1.0, 3.5];
const ASIDE_LOW: [number, number, number] = [ASIDE[0], 1.22, ASIDE[2]];
const KEYS: ShotKey[] = [
  // the follow: behind her right shoulder, the last steps to the newsstand (round 1 note 1: the film opens here)
  { f: 0, pos: [0.04, 1.12, 4.2], at: herHead, sx: 466, sy: 828, fov: 50 },
  { f: RACK - 26, pos: [0.25, 1.12, 3.8], at: herHead, sx: 450, sy: 820, fov: 50 },
  // the rack, square on (the approved "news" framing); the lens goes in for her eyes and comes back
  { f: RACK - 2, pos: NEWS, at: herHead, sx: 400, sy: 800, fov: 50 },
  { f: UP + 2, pos: NEWS, at: herHead, sx: 400, sy: 800, fov: 50 },
  { f: UP + 9, pos: NEWS, at: herHead, sx: 470, sy: 770, fov: 35 },
  { f: DOWN - 4, pos: NEWS, at: herHead, sx: 470, sy: 770, fov: 35 },
  { f: GO + 4, pos: NEWS, at: herHead, sx: 420, sy: 800, fov: 50 },
  // we pan with her to the stairs and stop when she stops
  { f: BUMP + 22, pos: [1.0, 1.12, 3.3], at: herHead, sx: 500, sy: 800, fov: 50 },
  { f: TOP, pos: MED, at: herHead, sx: 540, sy: 780, fov: 50 },
  { f: a06 - 6, pos: MED, at: herHead, sx: 540, sy: 780, fov: 50 },
  // a slow push on "Do you want to see her?", held through the breath
  { f: BREATH + 10, pos: [1.6, 1.1, 2.95], at: herHead, sx: 540, sy: 800, fov: 48 },
  { f: GOLD - 1, pos: [1.6, 1.1, 2.9], at: herHead, sx: 540, sy: 800, fov: 48 },
  // GOLD: the same frame, and it is "her": held on her face under the flash
  { f: PULL, pos: [1.6, 1.1, 2.84], at: herHead, sx: 540, sy: 800, fov: 48 },
  // the shout: thrown back a step; the whole street, the marquee over it (the kerb's lamp post stays out of the frame)
  { f: PULL + 8, pos: WIDE, at: MARQ, sx: 540, sy: 480, fov: 53.5, ease: (t) => 1 - Math.pow(1 - t, 3) },
  { f: T1 - 6, pos: [1.1, 0.95, 6.35], at: MARQ, sx: 540, sy: 480, fov: 53.5 },
  // in on her for "Well… hello there."; she slides to the right for her card
  { f: a08 - 4, pos: CLOSE, at: herHead, sx: 540, sy: 790, fov: 46 },
  { f: e08 + 2, pos: CLOSE, at: herHead, sx: 540, sy: 790, fov: 46 },
  { f: CARD.from + 6, pos: CLOSE, at: herHead, sx: 735, sy: 800, fov: 46 },
  { f: WAVE, pos: CLOSE, at: herHead, sx: 735, sy: 800, fov: 46 },
  // the wave: pushed back and aside, the pack between us and her (her gold head through a gap in it)
  { f: WAVE + 16, pos: [1.1, 1.3, 4.3], at: herHead, sx: 580, sy: 800, fov: 50 },
  { f: a09 + 30, pos: [0.5, 1.9, 4.3], at: [2.25, 1.0, 2.3], sx: 560, sy: 900, fov: 50 },      // (held up at arm's length, over the hats)
  { f: LOST + 8, pos: [0.0, 1.9, 3.8], at: [2.25, 1.0, 2.3], sx: 600, sy: 900, fov: 50 },
  // we look for her: along the pack, the wrong way up the street, and back to the pack's far edge
  { f: e09 + 6, pos: ASIDE, at: [2.5, 1.1, 2.8], sx: 540, sy: 840, fov: 50 },
  { f: e09 + 20, pos: ASIDE, at: [-2.4, 1.0, 0.4], sx: 540, sy: 860, fov: 50 },
  { f: OUT + 2, pos: ASIDE, at: [-2.4, 1.0, 0.4], sx: 540, sy: 860, fov: 50 },
  // she is there, behind the backs of the pack's last rows: her face in the gap between two heads (round 1 note 5: "we
  // just barely see her face"); when she looks back at us the lens goes in on that gap
  { f: OUT + 16, pos: ASIDE_LOW, at: herHead, sx: 520, sy: 800, fov: 48 },
  { f: BACK - 2, pos: ASIDE_LOW, at: herHead, sx: 520, sy: 800, fov: 48 },
  { f: BACK + 8, pos: ASIDE_LOW, at: herHead, sx: 530, sy: 800, fov: 42 },
  { f: DESC, pos: ASIDE_LOW, at: herHead, sx: 530, sy: 800, fov: 42 },
  // she goes down: 「借过！借过一下！」 we go after her, through the backs and the shoulders (the lens stops against one
  // and is let through: LENS_WAY), looking for the stair top over them
  { f: PUSH, pos: ASIDE_LOW, at: [1.6, 0.95, 0.75], sx: 530, sy: 830, fov: 46 },
  ...LENS_WAY.slice(1, -1).map(([g]) => ({ f: g, pos: lensPos(g), at: [1.6, 0.8, 0.7] as [number, number, number], sx: 540, sy: 860, fov: 50, ease: (t: number) => t })),
  // out at the top of the stairs: she is two steps from the foot; we watch her on to the passage and round its corner,
  // and then start down after her
  { f: THROUGH, pos: STAIRTOP, at: herHead, sx: 540, sy: 800, fov: 50 },
  { f: AT_FOOT + 8, pos: STAIRTOP, at: herHead, sx: 540, sy: 820, fov: 50 },
  { f: GONE - 6, pos: STAIRTOP, at: [1.5, -0.75, -1.75], sx: 540, sy: 840, fov: 50 },
  { f: GONE + 14, pos: STAIRTOP, at: [1.5, -0.75, -1.75], sx: 540, sy: 840, fov: 50 },
  { f: S.to, pos: [1.6, 1.0, 0.52], at: [1.5, -0.8, -1.8], sx: 540, sy: 860, fov: 50 },
];

// ------------------------------------------------------------------------------------------------------ the street's people
/** a passer-by on a path, setting off on frame `on`: shown while walking (and after, with `stay`) */
const walker = (w: World, f: number, name: string, key: string, pts: THREE.Vector3[], speed: number, on: number, id: number, o: { stay?: boolean; expr?: string; endFacing?: number; more?: Partial<RigState> } = {}) => {
  const leg = walkAlong(pts, speed, (f - on) / FPS, { endFacing: o.endFacing });
  if (f < on || (leg.arrived && !o.stay)) return null;
  return put(w, name, { at: leg.at, facing: leg.facing, pose: leg.pose, expr: face(o.expr ?? "plain"), blink: lid(f / FPS, id), gaze: 0, ...(o.more ?? {}) }, key);
};
const FLASH_K = [1, 0.85, 0.5, 0.22, 0.08];
/** the point k (0..1) of the way along a line of points */
const along = (pts: THREE.Vector3[], k: number) => { const L = pts.slice(1).map((q, i) => q.distanceTo(pts[i])), T = L.reduce((a, b) => a + b, 0); let d = clamp01(k) * T; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) return pts[i].clone().lerp(pts[i + 1], L[i] > 0 ? Math.min(1, d / L[i]) : 0); d -= L[i]; } return pts[pts.length - 1].clone(); };
const CUT = 145;

export const SEG: Segment = {
  id: "A", from: S.from, to: S.to,
  enter() {}, exit() {},
  pose(w, f) {
    const t = f / FPS, gold = f >= GOLD, H = her(f);
    // ------------------------------------------------------------------------------------------ the place and its light
    const drain = smooth((f - DRAIN0) / (DRAIN1 - DRAIN0));              // the gold going as she comes out as herself
    const lit = f < T0 ? 0 : Math.min(11, 1 + Math.floor((f - T0) / 4));  // the marquee's characters, one every 4 frames
    const pool = f < LOST ? H.at : KERB;                                  // her pool of gold stays where the pack thinks she is
    const bg = stage(w, "street", gold ? { v: "gold", gold: 1 - drain, her: [pool.x, 0, pool.z] } : { v: "plain" });
    if (gold) w.set.param("marquee", lit);
    // ------------------------------------------------------------------------------------------ the camera
    let camera = shotCam("street", f, KEYS, {
      mood: [[0, "calm"], [GOLD, "excited"], [T0, "calm"], [WAVE, "excited"], [OUT + 12, "calm"], [PUSH, "excited"], [THROUGH + 10, "calm"]],
      walk: [[0, 0.85], [RACK - 30, 0.85], [RACK - 6, 0], [GO + 2, 0], [GO + 14, 0.45], [TOP - 14, 0.45], [TOP + 2, 0], [WAVE, 0], [WAVE + 10, 0.9], [e09 + 30, 0.6], [OUT + 10, 0], [PUSH, 0], [PUSH + 8, 0.9], [THROUGH - 4, 0.9], [THROUGH + 6, 0], [GONE + 12, 0], [GONE + 22, 0.8], [S.to, 0.8]],
      amp: 0.7,
    });
    camera = shake(camera, f, BUMP, 7, 2.6, 8);
    camera = shake(camera, f, GOLD, 12, 4.5, 10);
    camera = shake(camera, f, WAVE + 6, 22, 2.5, 14);
    camera = shake(camera, f, a09 + 26, 18, 2.5, 12);
    camera = shake(camera, f, LOST, 16, 2.5, 12);
    // through the crowd: knocked on every back and shoulder, the horizon rolling with the shoving
    for (const j of JOSTLE) camera = shake(camera, f, j, 14, 3.0, 11);
    if (f >= PUSH && f < THROUGH + 8) camera = nudge(camera, { roll: 2.6 * Math.sin(f * 0.27) * clamp01((f - PUSH) / 10) * clamp01((THROUGH + 8 - f) / 12) });
    if (f >= WAVE && f < OUT) camera = nudge(camera, { roll: 2.2 * Math.sin(f * 0.21) * clamp01((f - WAVE) / 10) * clamp01((OUT - f) / 16) });
    camera = punchIn(camera, f, hello - 2, { k: 0.9, len: 6, off: CARD.from + 6 });
    w.setCamera(camera);

    // ------------------------------------------------------------------------------------------ her
    const p = H.at, fc = H.facing;
    let st: Partial<RigState> = { at: p, facing: fc, pose: H.pose, blink: lid(t, 0), gaze: 0, expr: face("plain") };
    if (f < GO) {
      // the rack: a hand to the glasses as they go up and as they come down; her eyes go to the covers
      const hand = Math.max(ky(f, [[UP - 7, 0], [UP - 1, 1], [UP + 2, 1], [UP + 9, 0]]), ky(f, [[DOWN - 7, 0], [DOWN - 1, 1], [DOWN + 2, 1], [DOWN + 9, 0]]));
      if (hand > 0.01 && !H.moving) { st.pose = { kind: "hold", t }; st.hands = [hang(p, fc, 0).lerp(rel(p, fc, -0.215, 0.99, 0.13), smooth(hand)), null]; }
      // a sidelong look at the cover beside her face (her own, in full glamour); then her eyes drop and the glasses come down
      // (her eyes: the cover; away, at nothing, while the vendor looks through her; the cover once more; down)
      if (f >= UP && f < DOWN) Object.assign(st, { gaze: f < UP + 6 ? 0 : f < VENDOR ? 1 : f < COVER ? -0.35 : f < DOWN - 12 ? 1 : 0, lookDown: f >= DOWN - 12 ? 8 : f >= VENDOR && f < COVER ? 4 : 0, head: { tilt: 3 * ky(f, [[UP + 4, 0], [UP + 12, 1], [VENDOR, 1], [VENDOR + 8, 0.2], [COVER, 0.2], [COVER + 8, 1], [DOWN - 12, 1], [DOWN - 4, 0]]) } });
      if ((f >= VENDOR - 2 && f < VENDOR + 2) || (f >= COVER - 2 && f < COVER + 2)) st.blink = 1;
    } else if (f < GOLD) {
      const stood = f >= TOP;
      // the man clips her: a jolt
      st.head = accent("jolt", f, BUMP, { amp: 1.2 });
      if (f >= BUMP + 3 && f < BUMP + 24) st.gaze = -1;                                                 // her eyes go after him; then on she walks
      if (stood) {
        // the glasses come off in her left hand, and stay in it in front of her
        const up = ky(f, [[OFF - 8, 0], [OFF - 1, 1], [OFF + 2, 1], [OFF + 12, 0]]), rest = rel(p, fc, 0.17, 0.7, 0.15);
        const left = f < OFF ? hang(p, fc, 1).lerp(rel(p, fc, 0.215, 0.99, 0.13), smooth(up)) : rest.clone().lerp(rel(p, fc, 0.215, 0.99, 0.13), smooth(up));
        // her right hand goes up to the scarf on her head (round 1 note 3: her clothes do not change, it is the scarf
        // that comes off), by way of a point in front of her so the arm does not fold up beside her; it takes hold
        // through the breath, and starts to draw the scarf back off her hair just before the switch
        const up2 = smooth((f - UNTIE) / 13), pull = smooth((f - (GOLD - 7)) / 7);
        const via = rel(p, fc, -0.21, 0.8, 0.22), onScarf = rel(p, fc, -0.15, 1.2, 0.1).lerp(rel(p, fc, -0.2, 1.29, 0.02), pull);
        const right = f >= UNTIE ? (up2 < 0.5 ? hang(p, fc, 0).lerp(via, smooth(up2 * 2)) : via.clone().lerp(onScarf, smooth(up2 * 2 - 1))) : hang(p, fc, 0);
        if (f >= OFF - 8) { st.pose = { kind: "hold", t }; st.hands = [right, left]; if (up2 > 0.6) st.armFront = [true, undefined]; }
        const look = f >= e04 + 6 && f < a05 - 1 ? (f < e04 + 17 ? -1 : 1) : 0;                         // she looks at the people passing; not one turns
        const breath = f >= BREATH;
        st.expr = face(breath ? "breath" : f >= SMILE ? "poise" : "plain");
        st.gaze = look;
        st.head = heads(
          accent("nod", f, papers), accent("lean", f, doI, { dur: 0.7, dir: -1 }), accent("pop", f, a06 + 2),
          breath ? { dy: 0.1 * ky(f, [[BREATH, 0], [BREATH + 16, 1], [GOLD - 1, 0.7]]), tilt: -2 * smooth((f - BREATH - 12) / 14) } : undefined,
        );
        if (!breath) Object.assign(st, talk("mm", f, 0));
      }
    } else if (f < LOST) {
      // "MARILYN": the poised smile, the head a little to one side; the wave of the hand on "hello"; the wink; then into the pack
      const wave = f >= hello - 4 && f < e08 + 2, kiss = f >= CARD.from + 34 && f < CARD.to - 6;
      st.expr = face(f >= SNAP ? "beam" : "poise");
      if (f < GOLD + 7) st.blink = f < GOLD + 4 ? 1 : 0.5;                                              // her eyes open on us as the flash clears
      st.head = heads(headPop(f, GOLD + 1), accent("shake", f, GOLD + 2, { amp: 0.8 }), { tilt: 3.5 * smooth((f - GOLD) / 6), dy: 0.05 * smooth((f - GOLD) / 8) }, accent("pop", f, hello), accent("nod", f, WINK), accent("lean", f, CARD.from + 34, { dur: 1.1, dir: 1 }));
      // the scarf went with the flash: the arm that pulled it off her head is flung up and wide, and comes down; the
      // scarf itself sails off behind the flash, out of the frame on her right
      const fling = 1 - smooth((f - GOLD - 5) / 15);
      if (H.moving) st.pose = H.pose; else if (wave || kiss) st.pose = { kind: "wave", t: t * (kiss ? 0.8 : 1), arm: 0, amount: kiss ? 0.6 : 0.8 };
      else if (fling > 0.01) { st.pose = { kind: "hold", t }; st.hands = [hang(p, fc, 0).lerp(rel(p, fc, -0.43, 1.2, 0.06), fling), hang(p, fc, 1)]; if (fling > 0.5) st.armFront = [true, undefined]; }
      if (f < GOLD + 22) { const u = (f - GOLD) / FPS; w.prop("scarf").put(rel(p, fc, -0.3 - 0.6 * u, 1.34 + 1.5 * u - 2.5 * u * u, 0.02 - 0.3 * u), { yaw: 7 * u, pitch: 0.4 + 4 * u, roll: 5 * u }); }
      Object.assign(st, talk("mm", f, 0));
    } else if (f >= OUT) {
      // herself again, out of the back of the pack: shoved; a look back at us; the smallest shrug; down the stairs
      const sh = ky(f, [[SHRUG, 0], [SHRUG + 4, 1], [SHRUG + 9, 1], [SHRUG + 14, 0]]);
      // the fan's shove: two quick steps to stay up, a hand to the scarf to keep it on, still on as she looks back
      const keep = ky(f, [[FAN + 3, 0], [FAN + 10, 1], [BACK + 6, 1], [SHRUG - 2, 0]]);
      st.head = heads(accent("jolt", f, FAN + 1, { amp: 1.3 }), { dy: -0.05 * hit(f, FAN + 2, 10) }, sh > 0 ? { dy: -0.07 * sh, tilt: 4 * sh } : undefined);
      if (f >= FAN && f < FAN + 10) st.pose = { kind: "walk", phase: ((f - FAN) / 10) % 1, stride: 0.16 } as RigPose;
      else if (sh > 0.01 && !H.moving) { st.pose = { kind: "hold", t }; st.hands = [hang(p, fc, 0).add(V(0, 0.07 * sh, 0)).lerp(rel(p, fc, -0.26, 0.66, 0.1), sh), hang(p, fc, 1).add(V(0, 0.07 * sh, 0)).lerp(rel(p, fc, 0.26, 0.66, 0.1), sh)]; }
      else if (keep > 0.01 && !H.moving) { st.pose = { kind: "hold", t }; st.hands = [hang(p, fc, 0).lerp(rel(p, fc, -0.2, 1.06, 0.06), smooth(keep)), hang(p, fc, 1)]; }
    }
    const herRig = H.shown ? put(w, H.fig, st) : null;

    // ------------------------------------------------------------------------------------------ the street, plain
    if (!gold) {
      // the vendor at the side of his stand: he looks straight through her
      put(w, "vendor", standing(ST(-1.77, -0.38), 0.55, f, 31, { expr: face("plain"), gaze: 0.5 }));
      // passers-by: none of them looks at her
      // (CUT: the first cut's opening began 145 frames earlier; these are where they were on that frame)
      walker(w, f, "pedD", "", [ST(0.45, 6.2), ST(0.2, -2.9)], 1.2, -10 - CUT, 13);                // ahead of us on the right, the same way as her
      walker(w, f, "pedC", "", [ST(-4.6, 3.4), ST(2.3, 2.6)], 1.3, 20 - CUT, 14);                  // across the pavement ahead of her
      walker(w, f, "pedW2", "", [ST(-3.4, 6.6), ST(-3.7, -2.6)], 1.0, -30 - CUT, 15);              // along the shop fronts, away
      // the man who clips her shoulder, coming the other way: "Watch it, lady!" over his shoulder as he goes
      const man = walker(w, f, "pedB", "", [ST(1.3, 1.25), ST(-0.78, 0.5), ST(-1.6, 0.85), ST(-3.6, 2.0)], 1.45, BUMP - 46, 16, { expr: f >= BUMP ? "fume" : "plain", more: { ...talk("pa", f, 16), turn: f >= BUMP + 2 ? 0 : undefined, gaze: f >= BUMP ? 1 : 0, head: accent("jolt", f, BUMP) } });
      void man;
      // at the stairs: people go by on her left, both ways, while she looks at them; a few cross far behind her
      walker(w, f, "pedA", "b", [ST(0.72, 4.6), ST(0.72, -2.3), ST(-2.4, -2.5)], 1.25, e04 - 34, 17);
      walker(w, f, "pedC", "b", [ST(-1.9, -2.5), ST(0.55, -2.35), ST(0.55, 4.8)], 1.25, a05 - 26 - 59, 18);
      walker(w, f, "pedW3", "b", [ST(-3.2, -2.3), ST(3.0, -2.2)], 1.2, TOP - 20, 19);
      walker(w, f, "pedD", "b", [ST(3.2, -1.9), ST(-3.0, -2.0)], 1.15, a05 + 10, 20);
      walker(w, f, "pedW2", "b", [ST(-3.0, -2.5), ST(0.2, -2.3), ST(0.62, 1.9), ST(0.95, 2.9)], 1.2, a06 - 78, 21, { stay: true });   // (she is the one who will shout: mid-step beside us at the switch)
    }
    // ------------------------------------------------------------------------------------------ the street, gold
    const fx: Fx = { grain: gold ? 0 : 1, old: gold ? 0 : 1 };     // (round 1 note 2: the wear of an old film on the grey street, until she switches)
    let white = 0;
    if (gold) {
      const cam = w.camera.position;
      const mid = f < INTO ? HERO : f < LOST ? p : KERB;                                             // what everyone points at
      const surge = smooth((f - WAVE) / 34);
      /** ONE OF THE CROWD: kept off the lens (a head that near is a white wall) and shown from behind unless it faces us
       *  (the rig draws no profile: someone side-on would stare into the lens instead of at her) */
      // (WE PUSH THROUGH THEM, round 1 note 5: from PUSH on the lens goes between them. Whoever is in its way is
      // shouldered off its line as it comes level with them; nobody is nearer the glass than 0.5 m; and all of them
      // are seen from behind: they are looking at the pack, not at us)
      const pushing = f >= PUSH, la = lensWay(f), NEAR = mix(1.25, 0.5, smooth((f - PUSH) / 12));
      const crowd = (name: string, key: string, q0: THREE.Vector3, facing: number, id: number, more: Partial<RigState> = {}) => {
        const q = q0.clone();
        if (pushing) {
          const rx = q.x - ASIDE[0], rz = q.z - ASIDE[2], a = rx * DIRX + rz * DIRZ, r = -rx * DIRZ + rz * DIRX, ahead = a - la;
          const k = smooth((1.05 - ahead) / 0.5) * (1 - smooth((-ahead - 0.9) / 0.6)), want = Math.max(Math.abs(r), 0.42 * k) * (r < 0 ? -1 : 1);
          q.x += -(want - r) * DIRZ; q.z += (want - r) * DIRX;
        }
        const dx = q.x - cam.x, dz = q.z - cam.z, d = Math.hypot(dx, dz);
        if (d < NEAR) { q.x = cam.x + (dx / (d || 1)) * NEAR; q.z = cam.z + (dz / (d || 1)) * NEAR; }
        const off = Math.abs(wrapA(facing - Math.atan2(cam.x - q.x, cam.z - q.z)));
        put(w, name, { at: q, facing, blink: lid(t, id), gaze: 0, turn: off > 1.1 || (pushing && d < 2.2) ? 1 : 0, ...more }, key);
        return q;
      };
      const shuffle = (id: number): RigPose => (f >= WAVE && surge < 1 ? ({ kind: "walk", phase: (t * 2.1 + id * 0.37) % 1, stride: 0.14 } as RigPose) : idle(f + id * 7));
      // the pack: running in under the flash, shooting; from the wave on, round her at the kerb, jostling
      PACK.forEach((m, i) => {
        const mark = ST(m.mark[0], m.mark[1]), ring = ST(m.ring[0], m.ring[1]);
        const leg = walkAlong([ST(m.from[0], m.from[1]), mark], V_PACK, (f - GOLD - m.lag) / FPS);
        const running = f < arrivedAt(i) && f < WAVE;
        let q0 = leg.at, pose = leg.pose;
        if (f >= WAVE) { const push = 0.05 * Math.sin(f * 0.33 + i * 1.7); q0 = (m.via ? along([mark, ...m.via.map(([x, z]) => ST(x, z)), ring], smooth((f - WAVE - (m.wait ?? 0)) / 40)) : mark.clone().lerp(ring, surge)).add(V(Math.sin(i * 2.1) * push, 0, Math.cos(i * 2.1) * push)); pose = shuffle(40 + i); }
        const shout = i === 2 && f >= a09 - 8 && f <= e09 + 8;
        const q = crowd(m.who, `k${i}`, q0, running ? leg.facing : yawTo(q0, mid), 40 + i, { pose, expr: face(shout || m.who === "press2" ? "shout" : "plain"), ...(i === 2 ? talk("p2", f, 42) : {}) });
        // his flashbulb: a burst over his hat, toward her
        const fr = running ? -1 : flashOf(i, f, GOLD + 4);
        if (fr >= 0) {
          const dir = V(mid.x - q.x, 0, mid.z - q.z).normalize(), near = clamp01(Math.hypot(q.x - cam.x, q.z - cam.z) / 3.6);
          w.prop("flash", `k${i}`).put(q.clone().add(V(dir.x * 0.2, 1.3, dir.z * 0.2)), { scale: (1.15 - 0.12 * fr) * Math.max(0.45, near), k: FLASH_K[fr] });
          white = Math.max(white, 0.07 * FLASH_K[fr]);
        }
      });
      // the woman beside us who was walking past: she stops dead, spins to us: "It's Marilyn!!"; the wave takes her in
      {
        const q0 = ST(0.95, 2.9), q1 = ST(0.55, 2.05), go = smooth((f - (e07 + 14)) / 26), q = q0.clone().lerp(q1, go);
        const spin = smooth((f - (a07 - 8)) / 7), back = smooth((f - (e07 + 8)) / 6);
        const toHer = yawTo(q, HERO), toUs = yawTo(q, V(WIDE[0], 0, WIDE[2]));
        const pt = f >= a07 - 4 && f <= e07 + 6 ? rel(q, toHer, -0.12, 1.0, 0.3) : null;
        const pose: RigPose = pt ? { kind: "hold", t } : go > 0.02 && go < 0.98 ? ({ kind: "walk", phase: (t * 2.6) % 1, stride: 0.3 } as RigPose) : idle(f);
        if (f < WAVE) put(w, "pedW2", { at: q, facing: lerpA(lerpA(toHer, toUs, spin), toHer, back), pose, hands: pt ? [pt, hang(q, toUs, 1)] : undefined, expr: face(f >= a07 - 6 && f <= e07 + 6 ? "shout" : "oh"), blink: lid(t, 21), gaze: 0, head: heads(accent("jolt", f, GOLD + 2), accent("pop", f, a07)), ...talk("pb", f, 21) }, "b");
        else { const q2 = q1.clone().lerp(ST(1.5, 3.85), surge); crowd("pedW2", "b", q2, yawTo(q2, mid), 21, { pose: shuffle(21), expr: face("oh") }); }
      }
      // the others stop where they are and stare; the wave carries some of them in behind the pack
      const stare = (name: string, key: string, x: number, z: number, rx: number, rz: number, id: number, expr = "gape", from = GOLD) => {
        if (f < from) return;
        const q = ST(x, z).lerp(ST(rx, rz), surge);
        crowd(name, key, q, yawTo(q, mid), id, { pose: shuffle(id), expr: face(expr), head: accent("jolt", f, GOLD + 2 + (id % 4)) });
      };
      stare("pedA", "b", 0.2, 0.95, 0.98, 2.56, 17);
      stare("pedD", "b", 3.0, -0.9, 3.6, 1.3, 20);
      stare("pedW3", "b", 0.25, -1.5, 0.25, -1.5, 19, "oh");
      stare("pedC", "b", 4.6, 3.6, 2.85, 3.9, 18, "oh", WAVE);
      // the fan: in from up the street (round 1 note 4: from the open pavement, clear of the newsstand), past the
      // woman in the scarf, to the back of the pack: "Outta the way, lady!" She ends up right in our way
      {
        const end = onWay(2.15, 0.12), on = FAN + 2 - 60;
        const leg = walkAlong([ST(-3.6, 2.9), ST(-1.2, 2.0), ST(0.1, 1.25), ST(1.2, 1.25), end], 2.6, (f - on) / FPS);
        const q0 = leg.arrived ? end.clone().add(V(-0.4 * DIRZ, 0, 0.4 * DIRX).multiplyScalar(smooth((f - JOSTLE[1]) / 7))) : leg.at;
        if (f >= on) crowd("pedW", "", q0, leg.arrived ? yawTo(end, KERB) : leg.facing, 23, { pose: leg.arrived ? shuffle(23) : leg.pose, expr: face("shout"), head: accent("jolt", f, JOSTLE[1], { amp: 1.3 }), ...talk("fa", f, 23) });
      }
      // MORE OF THEM (round 1 note 5): people run in from all over the street and stand at the back of the pack, between
      // us and the stairs. Two backs right in front of us (her face is in the gap between their heads), one beyond on
      // the left; and when she has gone down, a man runs in to the very spot she stood on. They get shouldered aside
      // when we go through (`shove`: when, and how far to our right)
      const joiner = (name: string, key: string, from: [number, number][], to: THREE.Vector3, on: number, id: number, shove?: [number, THREE.Vector3]) => {
        if (f < on) return;
        const leg = walkAlong([...from.map(([x, z]) => ST(x, z)), to], 2.4, (f - on) / FPS);
        const sway = 0.03 * Math.sin(f * 0.11 + id * 1.3);
        const q0 = leg.arrived ? to.clone().add(V(-sway * DIRZ, 0, sway * DIRX)).lerp(shove ? shove[1] : to, shove ? smooth((f - shove[0]) / 7) : 0) : leg.at;
        crowd(name, key, q0, leg.arrived ? yawTo(to, mid) : leg.facing, id, { pose: leg.arrived ? shuffle(id) : leg.pose, expr: face("oh"), head: shove ? accent("jolt", f, shove[0], { amp: 1.3 }) : undefined });
      };
      // the two backs in front of us
      joiner("pedW3", "c", [[-3.2, 4.4]], onWay(1.55, -0.36), WAVE + 30, 61, [JOSTLE[0] + 2, onWay(1.55, -0.52)]);
      joiner("tabloidMan", "c", [[-1.9, 5.6]], onWay(1.4, 0.16), WAVE + 44, 62, [JOSTLE[0], onWay(1.4, 0.52)]);
      // the two who run in when she has gone, and close the top of the stairs like a gate: we see her again only when
      // we have got between them (the left one is shouldered off to the corner post, the right one along the railing)
      joiner("pedD", "c", [[-1.6, 1.9], [0.0, 1.05]], ST(1.534, 0.989), DESC + 2, 64, [JOSTLE[2], ST(2.0, 0.95)]);
      joiner("pedC", "c", [[-1.6, 1.9], [0.0, 1.2]], ST(1.1, 1.15), DESC + 14, 63, [JOSTLE[2] + 1, ST(0.84, 0.88)]);
      // the flashes into our lens: the switch itself, the bulb before her card, three in the wave (she is gone in the last)
      const burst = (on: number, ks: number[]) => { const i = f - on; if (i >= 0 && i < ks.length) white = Math.max(white, ks[i]); };
      burst(GOLD, [1, 0.8, 0.35, 0.12]); burst(GOLD + 12, [0.34, 0.16, 0.06]); burst(SNAP, [0.75, 0.32, 0.1]); burst(WAVE + 7, [0.85, 0.5, 0.2]); burst(a09 + 27, [0.9, 0.5, 0.2]); burst(LOST - 2, [0.8, 1, 0.85, 0.5, 0.22, 0.08]);
      // the marquee's characters as they come on: a bulb's pop on each
      if (lit > 0 && f - T0 < 44) { const i = lit - 1, fr = (f - T0) % 4; w.prop("flash", "mq").put(ST(MARQUEE.at[0] - MARQUEE.w / 2 + (i + 0.5) * (MARQUEE.w / 11), MARQUEE.at[2] + 0.12, MARQUEE.at[1]), { scale: 0.9 - 0.12 * fr, k: [0.8, 0.5, 0.25, 0.1][fr] }); }
      // two star glints (the gold look): one on a globe of the subway lamps, one on the marquee once its end is lit
      const glint = (q: THREE.Vector3, sz: number, ph: number, k = 1) => { const c = w.project(q); return c.on ? [{ x: c.x, y: c.y, s: sz, k: k * (1 - drain) * (0.62 + 0.38 * Math.sin(f * 0.3 + ph)), rot: 8 * Math.sin(f * 0.07 + ph) }] : []; };
      fx.glints = [...glint(ST(2.24, 0.8, 1.98), 74, 0), ...(lit >= 10 ? glint(ST(3.12, -2.7, 4.04), 96, 2.1, smooth((f - T0 - 38) / 8)) : [])];
    }
    fx.white = white;
    w.update();
    if (herRig && f >= a08 - 8 && f <= CARD.to) { const c = headPx(w, herRig); fx.head = { x: c.x, y: c.y, r: c.r }; }

    // ------------------------------------------------------------------------------------------ the finish
    const grade = !gold ? GREY : mixGrade(GOLDEN, PLAIN, drain);
    const bloom = !gold ? BLOOM.grey : mix(BLOOM.golden, BLOOM.plain, drain);
    return { camera, post: { bg, grade, bloom }, fx, slate: `A ${gold ? "gold" : "grey"}` };
  },
};
