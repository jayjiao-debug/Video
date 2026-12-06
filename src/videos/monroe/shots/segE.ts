// SCENE E · the steps (P3 at night). The flash that never fired (script v10 short, "5. The steps").
// Out of black: night, the church steps, her breath in the cold. She is sitting on the third step, wiping her eyes with
// the back of her hand. "I was awful." 「第一个字，你卡住了。」 "…I knew it." 「后面那几分钟，满屋子没人敢喘气。」 She takes
// that in; a long breath out; and she looks at our camera as if for the first time. "Some newshound you are. Your
// flashbulb never went off once." She stands, wipes her face. "Come on. I'll give you her. That's a front page." Her
// hand starts for the knot of the scarf. 「不用。」 It stops in mid-air. "No?" 「今天的，我拍到了。」 "She wasn't here
// today." 「所以才拍。」 She laughs: a real one, plain, a little crooked. "Well. That'll never sell."
// White light flickers at the end of the street; her eyes go past us; we turn: the pack is coming round the corner.
// "There she is! Marilyn!" We turn back: she is looking at them; then at us. "Now watch. This time, I'm going because
// I want to." We step back. The breath. The shoulders. The sticks: one, two. The scarf comes off: GOLD, and the whole
// theme. She comes down the steps into the storm. "Marilyn! Who's the man?!" "Eugene O'Neill." "Who? What studio's
// he with?!" She walks on, past us: "Look it up." Behind her one of them is left standing with his notebook: "O…
// apostrophe…", and he turns to us: "how d'you spell that?" Deep in the white light she looks back at us over her
// shoulder, and for one beat she isn't "her": it is the crooked smile from the steps. Our flash fires. Once. FREEZE
// (Film.tsx holds the picture on BE.FREEZE: the photograph, the closing card and the switch-off are the film's layers).
//
// WHERE WE ARE: at the foot of the steps on their west side (the approved night angle: the street lamp is behind her),
// so the pack comes from behind us, she comes down toward us and it, goes by us, and walks away from us into its light.
//
// CAMERA PLAN (her eyes; one take):
//   come    LOOK AT a woman on the church steps at night   wide, walking up to her                 out of the black: where we are; we stop at the foot of the steps
//   talk    her face                                       close, level, still                     the whole talk: nothing moves (an emotional scene is left alone)
//   stands  her, head and hands                            the lens tilts up with her, a touch wider  she stands; her hand will go to the scarf
//   corner  the end of the street: the pack                a whip round, long lens; and a whip back   light flickers on her and her eyes go past us: we look where she looks
//           (they come out of the cross street one after another, the first one sees her and points; they break into a run)
//   back    all of her on the steps, the door behind       we step back to the kerb                 "Now watch.": she is about to do it; and the pack needs the room
//   storm   her among them                                 the lens goes with her: down, and past us   she comes down into the pack and walks on
//   spell   him on the right, her going on the left         the lens stops going with her: it holds   she has gone by him; he turns to us; she gets smaller in their light
//   look    her face over her shoulder                     the lens goes in to her, and holds        she looks back: the photograph
import * as THREE from "three";
import { seg, FPS, type Segment, type Fx } from "../story";
import { BE } from "./beatsE";
import { PLAIN, GOLDEN, BLOOM } from "../look";
import type { RigPose, RigState } from "../../group/kit/rig3d";
import { setSeat } from "../../../kit/acc/garb";
import { V, v3, at, ky, walkAlong, lerpA, wrapA, yawTo, accent, heads, headPop, rel, hang, lid, stage, put, face, talk, smooth, clamp01, mix, hit, win, who, shotCam, shake, getUp, reachHands, type Reach, type ShotKey } from "./common";
import { whip, whipSmear } from "../cam";

const S = seg("E");
const CH = (x: number, z: number, y = 0) => at("church", x, y, z);
const {
  e01, e03, e04, e06, e08, e09, e13, e15, e16, e17, e19, x02, x09, x13, x15, x16, x17, x19,
  flashbulb, come, giveHer, front, well, sell, real, now, watch, im, want, eugene, look,
  IN, ARRIVE, WIPE, WIPE2, TAKES, SIGH, SEES, STAND, STOOD, FACEWIPE, FACEWIPED, REACH, HALT, LOWER, LOWERED, TOUCHED, LAUGH, LAUGHED,
  HEARS, TURN, TURNED, TURNBACK, BACK, TOUS, COMES, HERE, GOLD, ONE, TWO, BREATH, UNTIE, STEPBACK, STEPPED, DOWN, FOOT, GOES, PASS,
  GLANCE, SMILE, FLASH, FREEZE, N_PACK, FLICKS, flashOf,
} = BE;
const HOW = e19 + 65;                                           // "…how d'you spell that?" (captions: the word's frame)
const DEG = Math.PI / 180;

// ------------------------------------------------------------------------------------------------------ the steps, her
/** the church's stoop (sets/v8_places.ts p3Church): four steps of 0.18 from z -0.4, 0.28 deep, to the landing at 0.9 */
const stoopY = (z: number) => {
  if (z > -0.4) return 0;
  const q = (-0.4 - z) / 0.28, i = Math.min(4, Math.floor(q)), lvl = (n: number) => (n < 0 ? 0 : n >= 4 ? 0.9 : (n + 1) * 0.18);
  return mix(lvl(i - 1), lvl(i), smooth((q - i) / 0.45));
};
/** she sits on the third step (the approved still), her feet on the second; she stands up on the second */
const SEAT = { x: 0.15, z: -1.1, y: 0.56 }, STEP2 = 0.36, F_SIT = -0.55, F_STAND = -0.7;
/** the step she sits on, for her coat (garb.ts setSeat): its top, and its front edge (the riser at z -0.96) */
const STEP3 = { top: CH(SEAT.x, SEAT.z, 0.5525), front: 0.14 };
const STANDP = CH(0.15, -0.86, STEP2), FOOTP = CH(0.05, -0.12), F_FOOT = -0.75;
/** her way into the storm: down to the foot of the steps; then along the pavement, past us, toward the corner */
const WEST = [FOOTP, CH(-1.0, 0.25), CH(-2.4, 0.3), CH(-3.6, 1.0), CH(-5.1, 1.25)], V_DOWN = 0.75, V_WALK = 0.94;
const CAM0: [number, number, number] = [-1.2, 1.12, 0.25], CAM1: [number, number, number] = [-1.9, 1.3, 1.6];
const C0 = CH(CAM0[0], CAM0[2]), C1 = CH(CAM1[0], CAM1[2]);
/** the look back: three quarters round to us (she turns toward the kerb) */
const F_WEST = Math.atan2(WEST[4].x - WEST[3].x, WEST[4].z - WEST[3].z);
const F_GLANCE = F_WEST + 0.72 * wrapA(Math.atan2(C1.x - WEST[4].x, C1.z - WEST[4].z) - F_WEST);
const lenOf = (pts: THREE.Vector3[]) => pts.slice(1).reduce((s, p, i) => s + Math.hypot(p.x - pts[i].x, p.z - pts[i].z), 0);
const L_WEST = lenOf(WEST);
/** how far along her way west she is (m) */
const dHer = (f: number) => Math.max(0, Math.min(L_WEST, (V_WALK * (f - GOES)) / FPS));

/** GETTING UP (common.ts getUp): she leans forward on the step, and then the standing figure comes up from LOW: low
 *  over her feet, just behind the riser of the step she sat on (it hides her legs), her coat's hem just above the step
 *  her feet are on. */
const LOW = CH(0.15, -1.0, STEP2 - 0.22);
type Her = {
  at: THREE.Vector3; facing: number; pose: RigPose; moving: boolean;
  /** 0 on the step .. 1 on her feet (what the lens goes up by); the rig sits; her lean forward (deg) */
  up: number; sit: boolean; lean: number;
};
const her = (f: number): Her => {
  const t = f / FPS, hold = { kind: "hold", t } as RigPose;
  if (f < DOWN) {
    const r = clamp01((f - STAND) / (STOOD - STAND)), up = smooth(r), G = getUp(r, LOW, STANDP);
    return { at: G.at, facing: lerpA(F_SIT, F_STAND, up), pose: hold, moving: false, up, sit: G.sit, lean: G.lean };
  }
  if (f < GOES) {
    // (her feet went a few cm into the treads on the way down: the walk's footfalls do not follow the steps exactly; so
    // on the steps she is carried 5 cm higher, nothing on the pavement)
    const leg = walkAlong([STANDP, FOOTP], V_DOWN, (f - DOWN) / FPS, { endFacing: F_FOOT }), p = leg.at; p.y = stoopY(p.z) + 0.05 * smooth((f - DOWN) / 6) * clamp01(stoopY(p.z) / 0.18);
    return { at: p, facing: leg.arrived ? leg.facing : lerpA(F_STAND, leg.facing, smooth((f - DOWN) / 6)), pose: leg.moving ? leg.pose : hold, moving: leg.moving, up: 1, sit: false, lean: 0 };
  }
  const leg = walkAlong(WEST, V_WALK, (f - GOES) / FPS);
  const facing = leg.arrived ? lerpA(F_WEST, F_GLANCE, smooth((f - GLANCE) / 9)) : lerpA(F_FOOT, leg.facing, smooth((f - GOES) / 8));
  return { at: leg.at, facing, pose: leg.moving ? leg.pose : ({ kind: "idle", t } as RigPose), moving: leg.moving, up: 1, sit: false, lean: 0 };       // at the end her arms hang: plain
};
/** the step she sits on, for the rig (its top under her hips) */
const TOP = CH(SEAT.x, SEAT.z, SEAT.y);
/** her head, for the lens: from the step to her feet it goes up evenly (the figure itself leans, then rises) */
const herHead = (f: number) => { const H = her(f); return H.up > 0.999 ? H.at.clone().add(V(0, 1.04, 0)) : CH(SEAT.x, SEAT.z + 0.24 * H.up, mix(SEAT.y + 0.57, STEP2 + 1.04, H.up)); };

// ------------------------------------------------------------------------------------------------------ the pack
// THE CORNER, as our long lens sees it from the foot of the steps: the cross street (x -14.8..-11.2) opens beyond the
// next house, whose end hides everything north of the house line: they come down that street out of sight, appear
// one after another round the house's end, bunch up in the street's mouth under the corner lamp; the first of them
// sees her and points ("There she is! Marilyn!"); and they break into a run, at us.
/** the lens' line to the corner (from CAM0, bearing -81 deg), 11.5 m out; along it; to its right (north) */
const A0 = { x: -12.56, z: -1.55 }, FW = { x: -0.988, z: -0.156 }, RT = { x: 0.156, z: -0.988 };
/** a place in the street's mouth: l m to the right of the lens' line, s m further along it */
const mouth = (l: number, s: number): [number, number] => [A0.x + s * FW.x + l * RT.x, A0.z + s * FW.z + l * RT.z];
/** a point at bearing b (from north, -z, toward east, +x) and r m from c; the bearing of p from c */
const polar = (c: THREE.Vector3, b: number, r: number) => V(c.x + r * Math.sin(b), 0, c.z - r * Math.cos(b));
const bearing = (c: THREE.Vector3, p: THREE.Vector3) => Math.atan2(p.x - c.x, -(p.z - c.z));
/** THE TWO WHO FRAME HER, once we have stepped back (the tall frame holds her between two backs): each keeps 14 deg off
 *  the line from our lens to her, 2 m from us: as she comes down the steps at them they give way a step, and she is
 *  never behind a hat. side -1 = on our left */
const frameSpot = (f: number, side: -1 | 1) => polar(C1, bearing(C1, her(Math.min(f, GOES) - 5).at) + side * 14 * DEG, side < 0 ? 1.95 : 2.0);
/** her way west, and on past where she stops (straight away from our lens: those ahead of her end up beyond her) */
const WESTX = [...WEST, CH(-9.08, 0.81)];
/** the point s m along her way, and l m to its north side (to our right as she goes away from us) */
const ahead = (s: number, l: number) => { const leg = walkAlong(WESTX, 1, Math.max(0.001, s)); return leg.at.clone().add(V(-Math.cos(leg.facing) * l, 0, Math.sin(leg.facing) * l)); };
/** who; where he bunches up in the street's mouth [right of the lens' line, along it]; his way from there (the roadway,
 *  mostly: the pavement is ours); where he ends up round the foot of the steps ("L" / "R": the two who frame her), and
 *  the frame he is there; and, for those who go on with her: [ahead of her, north of her way at first, at the end] m
 *  (at the end they are wide of her: in the two-shot they stand round her, and when the long lens goes in to her for
 *  the photograph they are outside it: she is alone in it, with their light behind her) */
type Man = { who: string; sp?: "p1" | "p2" | "p3"; mouth: [number, number]; way: [number, number][]; mark: [number, number] | "L" | "R"; arr: number; go?: [number, number, number] };
const PACK: Man[] = [
  { who: "press1", sp: "p1", mouth: [-0.15, -0.3], way: [[-10.5, 1.0], [-4.5, 1.9], [-2.9, 0.75]], mark: "L", arr: HERE - 4, go: [2.3, 0.25, 1.45] },
  { who: "press2", sp: "p2", mouth: [-0.8, 0.25], way: [[-10.5, 2.4], [-3.2, 2.4], [-1.2, 2.45]], mark: "R", arr: HERE - 9 },
  { who: "pressShoot", mouth: [0.45, 0.15], way: [[-10.5, 0.4], [-4.5, 0.3]], mark: [-2.05, -0.6], arr: HERE - 33, go: [2.9, 1.0, -1.55] },
  { who: "pressStrobe", sp: "p3", mouth: [-1.2, 0.95], way: [[-10.5, 2.9], [-2.5, 2.9]], mark: [-0.7, 2.7], arr: HERE - 25 },
  { who: "pressShoot", mouth: [0.75, 0.9], way: [[-10.5, 1.3], [-4.6, 1.2]], mark: [-2.9, 0.1], arr: HERE - 29, go: [3.5, 1.8, 2.3] },
  { who: "press1", mouth: [0.2, 1.4], way: [[-10.5, 3.3], [-1.0, 3.3]], mark: [1.5, 0.75], arr: HERE - 21 },
];
const V_OUT = 2.0, V_RUN = 3.0, RUN_IN = 22;
const LSPOT = frameSpot(STEPPED, -1), RSPOT = frameSpot(STEPPED, 1);
const MEN = PACK.map((m, i) => {
  const g = mouth(m.mouth[0], m.mouth[1]), G = CH(g[0], g[1]);
  // out of the cross street (from behind the house), to his place in its mouth: there on `there`
  const out = [CH(g[0] + 0.35, -7.2 - 0.5 * i), CH(g[0] + 0.2, -3.2), G], there = TURNED + 24 + 5 * i, from = there - Math.round((lenOf(out) / V_OUT) * FPS);
  // the run: off on `run` (the first of them first), at the foot of the steps on m.arr
  const mark = m.mark === "L" ? LSPOT : m.mark === "R" ? RSPOT : CH(m.mark[0], m.mark[1]);
  const pts = [G, ...m.way.map(([x, z]) => CH(x, z)), mark], run = Math.max(TURNBACK - 16 + 2 * i, there + 2);
  return { G, out, from, there, pts, run, len: lenOf(pts), mark, arr: m.arr };
});
/** the one who is left behind: where he stops (north of her way: she has gone by him when he turns to us), his way there */
const P3 = 3, P3_SPOT = CH(-4.08, 0.49), P3_WAY = [MEN[P3].mark, CH(-3.3, 2.3), P3_SPOT];
/** the corner's bulbs (the far crowd's: sets/v8_places.ts flash cards' places): [x, y, z, size] */
const CORNER: [number, number, number, number][] = [[-11.9, 1.5, 0.9, 2.4], [-12.3, 1.45, -0.1, 3.0], [-12.6, 1.7, 1.4, 2.0], [-13.2, 1.4, -0.9, 2.6], [-11.4, 1.3, 0.2, 1.8]];
const FLASH_K = [1, 0.85, 0.5, 0.22, 0.08];
/** the photograph's own light: two of the far crowd's bulbs alight, either side of her head as our long lens has her
 *  at the end: [deg to the right of her, m from us, height, size, frame of the flash] */
const PHOTO: [number, number, number, number, number][] = [[-7.6, 9.4, 1.5, 3.0, 1], [7.0, 9.8, 1.32, 2.2, 2]];

// ------------------------------------------------------------------------------------------------------ the camera
/** the two-shot holds from here (she goes on, getting smaller; he turns to us) */
const HOLD_F = HOW - 12, held = (f: number) => herHead(Math.min(f, HOLD_F));
const KEYS: ShotKey[] = [
  // out of the black: we walk up to the steps
  { f: S.from, pos: [-2.5, 1.45, 1.7], at: herHead, sx: 560, sy: 800, fov: 54 },
  { f: ARRIVE, pos: CAM0, at: herHead, sx: 540, sy: 770, fov: 50, ease: (t) => 1 - Math.pow(1 - t, 2) },
  // the talk: nothing moves
  { f: STAND - 2, pos: CAM0, at: herHead, sx: 540, sy: 770, fov: 50 },
  // she stands: the lens goes up with her
  { f: STOOD + 4, pos: CAM0, at: herHead, sx: 540, sy: 690, fov: 54 },
  { f: STEPBACK, pos: CAM0, at: herHead, sx: 540, sy: 690, fov: 54 },
  // "Now watch.": we step back to the kerb: all of her, the steps, the door
  { f: STEPPED, pos: CAM1, at: herHead, sx: 540, sy: 680, fov: 56 },
  { f: DOWN, pos: CAM1, at: herHead, sx: 540, sy: 680, fov: 56 },
  // she comes down into them; and walks on, past us
  { f: FOOT + 6, pos: CAM1, at: herHead, sx: 540, sy: 720, fov: 54 },
  { f: GOES, pos: CAM1, at: herHead, sx: 540, sy: 720, fov: 54 },
  { f: PASS, pos: CAM1, at: herHead, sx: 540, sy: 760, fov: 58 },
  // she has gone by the one who is left behind: the lens stops going with her
  { f: HOLD_F, pos: CAM1, at: held, sx: 500, sy: 790, fov: 60 },
  { f: x19 - 2, pos: CAM1, at: held, sx: 500, sy: 790, fov: 60 },
  // she looks back: the lens goes in to her, and holds: the photograph
  { f: SMILE + 4, pos: CAM1, at: herHead, sx: 540, sy: 700, fov: 37 },
  { f: S.to, pos: CAM1, at: herHead, sx: 540, sy: 700, fov: 37 },
];
/** the end of the street, on a long lens: the house's end on the right, the street's mouth, the pack coming out of it */
const KEYS_ST: ShotKey[] = [
  { f: TURN, pos: CAM0, at: [A0.x, 1.0, A0.z], sx: 540, sy: 930, fov: 26 },
  { f: TURNBACK, pos: CAM0, at: [A0.x + 0.5, 1.0, A0.z + 0.35], sx: 540, sy: 930, fov: 24, ease: (t) => t },
];

// ------------------------------------------------------------------------------------------------------ her face
const F3 = (eyes: string, mouth: string, brows: string) => ({ eyes, mouth, brows, marks: "neutral" }) as RigState["expr"];
const SOFT = F3("neutral", "neutral", "sad"), BITTER = F3("neutral", "smile", "sad"), OPEN = F3("neutral", "neutral", "shock"), LIFTED = F3("neutral", "smile", "neutral");
/** her own laugh, and the crooked smile it leaves (the head a little to one side goes with it: below) */
const LAUGHING = F3("happy", "grin", "neutral"), CROOKED = F3("neutral", "smile", "smug");
const herFace = (f: number): RigState["expr"] =>
  f < e03 - 6 ? SOFT                                          // wiping her eyes; "I was awful."; she listens
    : f < e04 + 40 ? BITTER                                   // "…I knew it."
      : f < SEES ? OPEN                                       // "…nobody dared to breathe": what?
        : f < STAND ? LIFTED                                  // she sees us. "Some newshound you are."
          : f < giveHer - 4 ? face("plain")                   // up; "Come on."
            : f < front - 8 ? face("sultry")                  // "I'll give you her.": the lids, for a second
              : f < HALT + 2 ? LIFTED                         // "That's a front page."
                : f < real + 4 ? OPEN                         // 「不用。」 "No?" 「今天，我拍到的是……」
                  : f < LAUGH ? SOFT                          // 「……真正的你。」: it lands
                    : f < LAUGHED ? LAUGHING                  // a real one
                      : f < HEARS ? CROOKED                   // "Well. That'll never sell."
                        : f < TOUS ? OPEN                     // the light; them
                          : f < BREATH ? (f >= now - 2 && f < im - 8 ? LIFTED : face("plain"))      // "Now watch."
                            : f < GOLD ? face("breath")       // the breath
                              : f < GOLD + 12 ? face("poise") : f < GLANCE ? face("beam")        // "her"
                                : CROOKED;                    // the look back: not "her"

export const SEG: Segment = {
  id: "E", from: S.from, to: S.to,
  enter(w) { setSeat(w.actor(who("herCoatNJ")), null); }, exit(w) { setSeat(w.actor(who("herCoatNJ")), null); },
  pose(w, f) {
    const t = f / FPS, gold = f >= GOLD;
    const H = her(f), fc = H.facing, sat = H.sit;
    // ------------------------------------------------------------------------------------------ the place and its light
    const bg = gold ? stage(w, "church", { v: "pack", gold: 1, her: [H.at.x - 400, H.at.y, H.at.z], flashes: false }) : stage(w, "church", { v: "night" });
    const fx: Fx = { grain: 0, white: 0, dark: 1 - smooth((f - S.from) / (IN - S.from)) };
    let white = 0;
    for (const k of FLICKS) white = Math.max(white, (f >= TURN ? 0.05 : 0.16) * hit(f, k, 5));         // white light from the end of the street: on her, on the wall
    // ------------------------------------------------------------------------------------------ the camera
    const hand = { mood: [[S.from, "calm"], [GOLD, "excited"], [GLANCE, "calm"]] as [number, string][], walk: [[S.from, 0.8], [ARRIVE - 10, 0.8], [ARRIVE, 0], [STEPBACK, 0], [STEPBACK + 4, 0.8], [STEPPED - 4, 0.8], [STEPPED, 0], [S.to, 0]] as [number, number][], amp: 0.55 };
    const camA = shotCam("church", f, KEYS, hand as never);
    let camera = camA, smear = 0, dir: 1 | -1 = 1, blur: { dof: { focus: number; amount: number } } | undefined;
    const corner = f >= TURN && f < BACK + 1;
    if (corner) {
      const camB = shotCam("church", f, KEYS_ST, { mood: [[TURN, "calm"]], amp: 0.5 });
      const W = f < TURNBACK ? whip(camA, f, TURN, { dir: -1, to: camB, deg: 42, out: 5, in: 5 }) : whip(camB, f, TURNBACK, { dir: 1, to: camA, deg: 42, out: 5, in: 5 });
      camera = W.cam; smear = W.smear; dir = f < TURNBACK ? -1 : 1; blur = W.post as typeof blur;
    }
    camera = shake(camera, f, GOLD, 12, 4.5, 10);
    w.setCamera(camera);
    const cam = v3(camera.pos);

    // ------------------------------------------------------------------------------------------ her
    const figName = !gold ? "herCoatNJ" : f >= x16 + 3 && f < x16 + 12 ? "herCoatMMWink" : "herCoatMM";
    const p = H.at;
    /** the feet point of a standing figure whose head is where hers is (hands are placed from it, sitting or not) */
    const pe = sat ? V(TOP.x, TOP.y + 0.57 - 1.04, TOP.z) : p;
    const st: Partial<RigState> = { at: p, facing: fc, blink: lid(t, 0), gaze: 0, expr: herFace(f), pose: H.pose };
    // (round 1 note 23: "add some sweat to her head so her wiping action makes a bit more sense, to show she was
    // nervous") a drop of sweat on her temple from the first frame; the back of her hand goes across her brow, twice,
    // and the second time takes the drop with it
    if (f < WIPE2 + 8) st.expr = { ...(st.expr as object), marks: "nervous" } as RigState["expr"];
    if (sat) st.seat = { top: TOP, floor: STEP2, front: 0.165 };
    if (H.lean > 0.01) st.lean = { pitch: H.lean };
    // WHAT HER HANDS DO: [where, how far there 0..1] per hand, from where the pose has them (clasped in front of her)
    let right: Reach | null = null, left: Reach | null = null, inFront: [boolean, boolean] = [false, false];
    if (!gold) {
      // the back of a hand across her brow (round 1 note 23: the sweat): her right from its own temple to the middle of
      // her brow; then her left across its side, where the drop is (each hand on its own side: an arm across her face
      // read as a hand on her nose)
      // (her arms are short: the hand reaches the height of her eyes; she bows her head into it, so it is her brow it
      // goes across: st.lookDown below)
      { const k = win(f, WIPE, WIPE + 14, 5, 5); if (k > 0.01) { right = [rel(pe, fc, mix(-0.16, 0.02, smooth((f - WIPE - 5) / 5)), 1.08, 0.2), k]; inFront = [k > 0.3, false]; } }
      { const k = win(f, WIPE2, WIPE2 + 14, 5, 5); if (k > 0.01) { left = [rel(pe, fc, mix(0.17, -0.01, smooth((f - WIPE2 - 5) / 5)), 1.08, 0.19), k]; inFront = [false, k > 0.3]; } }
      // on her feet: both palms down her cheeks (her hands come up together in front of her, by way of her chin, and
      // go down the same way)
      const fw = win(f, FACEWIPE, FACEWIPED, 7, 8);
      if (fw > 0.01) {
        const dn = smooth((f - FACEWIPE - 6) / 9);
        right = [rel(p, fc, mix(-0.15, -0.13, dn), mix(1.09, 0.96, dn), mix(0.13, 0.15, dn)), fw, rel(p, fc, -0.05, 0.79, 0.23)];
        left = [rel(p, fc, mix(0.15, 0.13, dn), mix(1.09, 0.96, dn), mix(0.13, 0.15, dn)), fw, rel(p, fc, 0.05, 0.79, 0.23)];
        inFront = [fw > 0.55, fw > 0.55];
      }
      // "That's a front page.": her hand starts for the knot of the scarf; 「不用。」: it stops in mid-air; and comes down
      const reach = smooth((f - REACH) / (HALT - REACH)) * (1 - smooth((f - LOWER) / (LOWERED - LOWER)));
      // (round 1 note 25: "her hand goes to her head instead of her clothes, as she wants to transform") up past her chin
      // toward the scarf on her head, as in the street; it stops in the air beside her temple, just short of it
      if (reach > 0.01) { right = [rel(p, fc, -0.2, 1.06, 0.15), reach, rel(p, fc, -0.2, 0.8, 0.22)]; inFront = [reach > 0.6, false]; }
      // this time she means it: the knot; and the scarf comes off with the flash
      // (note 25) her hand goes up to the scarf on her head, as in the street, and starts to draw it back off her hair
      // just before the switch
      if (f >= UNTIE) {
        const up2 = smooth((f - UNTIE) / 13), pull = smooth((f - (GOLD - 7)) / 7);
        right = [rel(p, fc, -0.15, 1.2, 0.1).lerp(rel(p, fc, -0.2, 1.29, 0.02), pull), up2, rel(p, fc, -0.21, 0.8, 0.22)]; inFront = [up2 > 0.6, false];
      }
    } else {
      // the scarf went with the flash: the arm that pulled it is flung wide, and comes down
      // (the street's gesture: the arm that pulled the scarf off her head is flung up and wide; the scarf sails off)
      const fling = 1 - smooth((f - GOLD - 5) / 15);
      if (fling > 0.01 && !H.moving) { right = [rel(p, fc, -0.43, 1.2, 0.06), fling]; inFront = [fling > 0.5, false]; }
      if (f < GOLD + 22) { const H0 = her(GOLD), u = (f - GOLD) / FPS; w.prop("scarf").put(rel(H0.at, H0.facing, -0.3 - 0.6 * u, 1.34 + 1.5 * u - 2.5 * u * u, 0.02 - 0.3 * u), { yaw: 7 * u, pitch: 0.4 + 4 * u, roll: 5 * u }); }
      // a wave for them, at the foot of the steps
      if (f >= x15 - 14 && f < e16 - 6 && !H.moving) st.pose = { kind: "wave", t: t * 0.9, arm: 0, amount: 0.7 } as RigPose;
    }

    // her eyes and her head
    const tilt = 4.5 * (win(f, LAUGH, HEARS, 6, 8) + smooth((f - SMILE + 6) / 8));                        // the crooked smile: her head a little to one side
    if (!gold) {
      st.lookDown =
        f < e03 - 6 ? 13 * (1 - 0.6 * win(f, x02 - 28, x02 + 6, 8, 8)) + 15 * (win(f, WIPE, WIPE + 14, 4, 5) + win(f, WIPE2, WIPE2 + 14, 4, 5))   // her eyes on the step (her head bowed into each wipe); up at us for a second: you saw it
          : f < e04 + 40 ? 9 * (1 - smooth((f - e04 - 28) / 12))                                           // "…I knew it.": away
            : f < SEES ? 9 * win(f, TAKES, SEES + 4, 8, 8)                                                 // she takes it in
              : f < STAND ? 0
                : f < e06 - 2 ? 8 * win(f, STAND, e06, 6, 8)                                               // getting up; her face in her hands
                  : f < LAUGH ? 10 * win(f, TOUCHED, LAUGH - 1, 8, 7)                                      // 「真正的你」: she looks down at herself, the plain coat
                    : 0;
      st.gaze =
        f >= e03 - 6 && f < e04 + 34 ? 0.85                                                                // "…I knew it.": she looks away, up the street
          : f >= HEARS && f < TOUS ? -0.7                                                                  // past us: them
            : f >= im - 6 && f < im + 22 ? -0.6 : 0;                                                       // "I'm going": a look at them
      const lift = ky(f, [[BREATH, 0], [BREATH + 16, 1], [GOLD - 1, 0.7]]);
      st.head = heads(
        accent("shake", f, e01 + 8, { amp: 0.4 }), accent("nod", f, x02 - 12, { amp: 0.5 }), accent("nod", f, e03 + 10, { amp: 0.6 }),
        { dy: -0.035 * win(f, SIGH, SIGH + 26, 8, 14) },                                                    // the long breath out
        accent("lean", f, SEES, { dur: 1.2, dir: 1 }), accent("nod", f, flashbulb, { amp: 0.6 }), accent("shake", f, flashbulb + 22, { amp: 0.4 }),
        accent("pop", f, come, { amp: 0.6 }), accent("nod", f, giveHer, { amp: 0.5 }), accent("jolt", f, HALT, { amp: 0.5 }), accent("lean", f, e08, { dur: 0.8, dir: -1 }),
        accent("laugh", f, LAUGH, { dur: 0.95, amp: 0.8 }), accent("nod", f, well, { amp: 0.4 }), accent("pop", f, sell, { amp: 0.4 }),
        accent("jolt", f, HEARS, { amp: 0.4 }), accent("nod", f, watch, { amp: 0.5 }), accent("nod", f, want, { amp: 0.7 }),
        accent("pop", f, ONE, { amp: 0.5 }), accent("pop", f, TWO, { amp: 0.6 }),
        { dy: 0.1 * lift, tilt: tilt - 2 * smooth((f - BREATH - 12) / 14) },
      );
      if ((f >= WIPE + 3 && f < WIPE + 12) || (f >= WIPE2 + 3 && f < WIPE2 + 12) || (f >= FACEWIPE + 4 && f < FACEWIPED - 6) || (f >= e03 - 2 && f < e03 + 5) || (f >= SIGH + 2 && f < SIGH + 12)) st.blink = 1;
      if (f >= SIGH && f < SIGH + 20) st.mouth = "round";                                                  // the long breath out
    } else {
      st.gaze = f >= e15 && f < x15 ? 0.6 : f >= e17 && f < x17 - 6 ? -0.6 : 0;                           // the shouts: there; and there
      if (f < GOLD + 7) st.blink = f < GOLD + 4 ? 1 : 0.5;                                                 // her eyes open as the flash clears
      st.head = heads(
        headPop(f, GOLD + 1), accent("shake", f, GOLD + 2, { amp: 0.8 }), { tilt: 3.5 * smooth((f - GOLD) / 6) * (1 - smooth((f - GLANCE) / 6)) + tilt, dy: 0.05 * smooth((f - GOLD) / 8) },
        accent("pop", f, eugene, { amp: 0.5 }), accent("lean", f, x17 - 20, { dur: 0.9, dir: 1 }), accent("nod", f, look, { amp: 0.6 }),
      );
      // she has gone by us: she looks where she is going (the back of her head: the look back is kept for the end)
      if (f >= PASS + 19 && f < PASS + 23) st.blink = 1;
      if (f >= PASS + 22 && f < GLANCE) st.turn = 1;
      if (f >= GLANCE + 1 && f < GLANCE + 5) st.blink = 1;                                                 // (a blink as she turns)
      if (f >= GLANCE) st.turn = 0;                                                                        // her face, over her shoulder
    }
    Object.assign(st, talk("mm", f, 0));
    const rig = put(w, figName, st);
    // her coat lies on the step she sits on (and hangs from her knees), instead of standing in it like a column
    if (!gold) setSeat(rig, sat ? STEP3 : null, 0);
    if (right || left) {
      // from where the pose itself has her hands (solved once without, then with: common.ts reachHands)
      w.update();
      st.hands = reachHands(rig, fc, right, left);
      if (inFront[0] || inFront[1]) st.armFront = [inFront[0] || undefined, inFront[1] || undefined];
      put(w, figName, st);
    }

    // ------------------------------------------------------------------------------------------ the pack
    const hp = H.at, bulb = (key: string, q: THREE.Vector3, fr: number, size: number) => w.prop("flash", key).put(q, { scale: size * (1 - 0.1 * fr), k: FLASH_K[fr] });
    const E13 = BE.e13;
    if (f >= COMES - 60) PACK.forEach((m, i) => {
      const M = MEN[i];
      let q: THREE.Vector3, facing: number, pose: RigPose = { kind: "idle", t: t + i } as RigPose, moving = false, hidden = false;
      const extra: Partial<RigState> = {};
      if (f < M.run) {
        // out of the cross street, into its mouth; there he looks our way (the first of them: he has seen her)
        const leg = walkAlong(M.out, V_OUT, (f - M.from) / FPS, { endFacing: yawTo(M.G, C0) });
        q = leg.at; facing = leg.facing; moving = leg.moving; if (leg.moving) pose = leg.pose;
        hidden = f < M.from || q.z < -2.75;                                                                 // behind the house's end (as our lens sees it)
        if (!leg.moving && i === 0) { extra.pose = { kind: "hold", t } as RigPose; extra.hands = [rel(q, facing, -0.16, 1.1 + 0.02 * Math.sin(f * 0.8), 0.34), hang(q, facing, 1)]; }      // "There she is!": his arm, at her
      } else if (f < M.arr) {
        // the run: fast off the mark (we are looking), then whatever gets him to the steps on his frame (we are not)
        const d = f < M.run + RUN_IN ? (V_RUN * (f - M.run)) / FPS : (V_RUN * RUN_IN) / FPS + ((M.len - (V_RUN * RUN_IN) / FPS) * (f - M.run - RUN_IN)) / (M.arr - M.run - RUN_IN);
        const leg = walkAlong(M.pts, V_RUN, Math.max(0.001, d) / V_RUN, { bounce: 1.25 });
        q = leg.at; facing = leg.facing; moving = true; pose = leg.pose;
      } else {
        // round the foot of the steps: on his toes, shooting
        const push = 0.04 * Math.sin(f * 0.31 + i * 1.7), spot = m.mark === "L" ? frameSpot(f, -1) : m.mark === "R" ? frameSpot(f, 1) : M.mark;
        q = spot.clone().add(V(Math.sin(i * 2.1) * push, 0, Math.cos(i * 2.1) * push)); facing = yawTo(q, hp);
        if (i === P3 && f >= GOES + 4) {
          // the one who is left behind: after them, a few steps; his notebook; and he turns to us
          const way = walkAlong(P3_WAY, 1.6, (f - GOES - 4) / FPS), toUs = yawTo(P3_SPOT, V(cam.x, 0, cam.z));
          q = way.at;
          if (way.moving) { facing = way.facing; pose = way.pose; moving = true; }
          else {
            const turn = smooth((f - HOW + 5) / 6); facing = lerpA(yawTo(P3_SPOT, WEST[4]), toUs, turn);
            const scrib = 0.012 * Math.sin(f * 1.3) * (1 - turn);
            pose = { kind: "hold", t } as RigPose;
            extra.hands = [rel(q, facing, -0.05 + scrib, mix(0.8, 0.95, turn), mix(0.2, 0.16, turn)), rel(q, facing, 0.07, 0.78, 0.2)];
            extra.lookDown = 14 * (1 - turn); extra.expr = face(turn > 0.5 ? "nervous" : "focus"); extra.turn = turn > 0.5 ? 0 : 1;
          }
        } else if (m.go && f >= GOES) {
          // with her as she walks on: ahead of her, backwards, shooting
          const lag = 4 * [0, 2, 4].indexOf(i), k = smooth((f - GOES - lag) / 30), d = dHer(f), side = mix(m.go[1], m.go[2], smooth((d - 3.4) / 1.5));
          q = q.clone().lerp(ahead(d + m.go[0], side), k); facing = yawTo(q, hp);
          if (H.moving || (k > 0 && k < 1)) { pose = { kind: "walk", phase: (t * 1.9 + i * 0.37) % 1, stride: 0.16 } as RigPose; moving = true; }
        }
      }
      if (hidden && f < M.from - 2) return;                                                                 // (not on the street yet)
      // off the lens (a head that near is a white wall)
      const dx = q.x - cam.x, dz = q.z - cam.z, dist = Math.hypot(dx, dz), NEAR = 1.3;
      if (dist < NEAR) { q = q.clone(); q.x = cam.x + (dx / (dist || 1)) * NEAR; q.z = cam.z + (dz / (dist || 1)) * NEAR; }
      const off = Math.abs(wrapA(facing - Math.atan2(cam.x - q.x, cam.z - q.z)));
      const shout = (m.sp === "p1" && ((f >= E13 - 4 && f <= x13 + 4) || (f >= e17 - 4 && f <= x17 + 4))) || (m.sp === "p2" && f >= e15 - 4 && f <= x15 + 4);
      const st2: Partial<RigState> = { at: q, facing, pose, blink: lid(t, 40 + i), gaze: 0, turn: off > 1.1 ? 1 : 0, expr: face(shout ? "shout" : moving ? "focus" : "plain"), ...extra };
      if (shout && !moving && f >= M.arr) { st2.pose = { kind: "hold", t } as RigPose; st2.hands = [rel(q, facing, -0.2, 1.12 + 0.03 * Math.sin(f * 0.9), 0.22), hang(q, facing, 1)]; st2.head = accent("pop", f, m.sp === "p2" ? e15 : e17); }
      if (m.sp) Object.assign(st2, talk(m.sp, f, 40 + i));
      put(w, m.who, st2, `k${i}`);
      // his bulb: a burst over his hat, toward her (they stop for our one); while he is still behind the house, its
      // light comes round the house's end
      const fr = f < FLASH - 8 && !(i === P3 && f >= GOES) ? flashOf(i, f, COMES + 8) : -1;
      if (fr >= 0) {
        if (hidden) bulb(`k${i}`, CH(-11.75, -2.9 + 0.4 * (i % 3), 1.5), fr, 2.6);
        else {
          const aim = V(hp.x - q.x, 0, hp.z - q.z).normalize(), near = clamp01(Math.hypot(q.x - cam.x, q.z - cam.z) / 3.6);
          bulb(`k${i}`, q.clone().add(V(aim.x * 0.2, 1.42, aim.z * 0.2)), fr, 1.15 * Math.max(0.45, near));
        }
        // its white on the whole picture: on her and the wall once he is at the steps; a breath of it from down the street
        white = Math.max(white, (f >= M.arr ? 0.1 : corner ? 0.03 : 0.045) * FLASH_K[fr]);
      }
    });
    // the far crowd at the corner: its bulbs
    if (gold) CORNER.forEach(([x, y, z, s], j) => { const fr = f < FLASH - 8 ? flashOf(N_PACK + j, f, GOLD + 6) : -1; if (fr >= 0) { bulb(`c${j}`, CH(x, z, y), fr, s); white = Math.max(white, 0.025 * FLASH_K[fr]); } });
    // before they are seen: their light, from round the house's end
    for (const k of FLICKS) { const fr = f - k; if (fr >= 0 && fr < 5) bulb("pre", CH(-11.75, -2.9 + 0.4 * ((k * 7) % 3), 1.5), fr, 2.6); }
    // the photograph: two of the corner's bulbs are alight in it (ours is the film's own layer)
    if (f >= FLASH && f <= FREEZE) PHOTO.forEach(([b, r, y, size, fr], j) => { const q = polar(C1, bearing(C1, WEST[4]) + b * DEG, r); q.y = y; bulb(`ph${j}`, q, fr, size); });
    // GOLD: a flashbulb white, and she is "her"
    if (gold && f < GOLD + 5) white = Math.max(white, FLASH_K[f - GOLD]);
    fx.white = white;
    fx.edge = gold ? 0 : 0.8 * smooth((f - BREATH) / (GOLD - BREATH));                                    // the gold comes: this time she lets it

    w.update();
    const post = { bg, grade: gold ? GOLDEN : PLAIN, bloom: gold ? BLOOM.golden : BLOOM.plain, ...(blur ?? {}) };
    return { camera, post, fx, overlays: smear > 0 ? whipSmear(smear, dir) : undefined, slate: gold ? "E gold" : f >= TURNED && f < TURNBACK ? "E corner" : "E steps" };
  },
};
void e08; void e09; void x09; void FOOT; void PASS; void STEPPED; void TURNED; void FREEZE;
