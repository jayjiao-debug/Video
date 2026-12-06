// SCENE C · the door and the stairs (P3 by day, then P4). One take through the reporter's camera (script v10 short,
// "3. The stairs").
// The whip off the train lands on West 44th Street: an old church with peeling paint. No sign, no crowd, not one
// photographer: just a door, and the woman in the scarf going up its steps. We go in after her, through the dark of
// the doorway. Inside, a narrow staircase; chairs scraping and a lot of voices upstairs. She signs the sheet on the
// wall, still behind the glasses. Three steps up she sits down on the stairs and takes the glasses off, for the last
// time: "I can't remember a single line." "G… g-gi—": it won't come; her knuckles go to her mouth. Silence. Then, from
// behind the camera, slowly, in careful English: "Gimme a whiskey." Her head comes up. "…How did you know that?"
// 「你在地铁上念了一路。」 "Ten years they've been taking my picture. Not one of them ever listened to a word I said."
// Chairs scrape upstairs; she looks up at the noise. 「那就变成她。三秒钟，他们全爱你。」 "I know." She looks at her hands.
// "I made her because nobody wanted Norma Jeane. Now the whole world wants her. And still, nobody wants Norma Jeane."
// She stands, wipes her palms on her coat: "So today she stays down here. I go up." And she climbs, into the light.
//
// CAMERA PLAN (her eyes, one take; this is the film's quiet scene: after the first seconds, four moves in forty):
//   church  LOOK AT a church front, a door, her small    wide, from low in the street           the whip lands; she is going in: we go after her (the dark of the door)
//   sheet   her back, her hand on the sheet              full figure, from the doorway           we have just come in: we stop
//   low     her, small, three steps up a tall flight     wide, from the floor at the foot         she sits: we get down too (the approved frame)
//   near    her face                                     close, from two steps below her          she has looked at us: we go and sit with her, while we answer
//   up      the door at the top, the noise               the same place, tilted up                along her look, and back
//   push    her face, a little closer                    one slow push over three lines           the thought landing; nothing else moves
//   stand   her, tall, the flight over her               wide, from the floor again               she stands: we stay down
//   up      her back, climbing into the light            the same wide, tipping up after her      she goes up; we do not
import * as THREE from "three";
import { seg, FPS, type Segment, type Fx } from "../story";
import { BC } from "./beatsC";
import { nudge } from "../cam";
import { PLAIN, BLOOM } from "../look";
import type { RigPose, RigState } from "../../group/kit/rig3d";
import { setSeat } from "../../../kit/acc/garb";
import { V, at, ky, walkAlong, lerpA, accent, heads, rel, hang, lid, stage, put, face, talk, smooth, clamp01, mix, shotCam, who, getUp, fromBelow, type ShotKey } from "./common";

const S = seg("C");
const CH = (x: number, z: number, y = 0) => at("church", x, y, z);
const STR = (x: number, z: number, y = 0) => at("stairs", x, y, z);
const {
  c01, c02, stuck, stuck2, e02, c05, c06, c07, listened, c07b, normaCall, e07b, c08, love, c09, c10, norma, c11, c12, norma2, e12, c13, here, iGo,
  RUSH, DARK, INSIDE, SIGNED, CLIMB, SITS, SAT, OFF, POCKET, LEAN, LEANT, KNUCK, LIFT, UNKNUCK, COME, THERE, DOOR, SCRAPE, UPLOOK, SHUT, DOWNLOOK, HANDS, STAND, STOOD, WIPE, GOUP, WHITE,
} = BC;
void c09; void SCRAPE; void UNKNUCK; void c07; void c08;

// ------------------------------------------------------------------------------------------------------ the two flights
/** the church's stoop (sets/v8_places.ts p3Church): four steps of 0.18 from z -0.4, 0.28 deep, to the landing at 0.9 */
const stoopY = (z: number) => {
  if (z > -0.4) return 0;
  const q = (-0.4 - z) / 0.28, i = Math.min(4, Math.floor(q)), lvl = (n: number) => (n < 0 ? 0 : n >= 4 ? 0.9 : (n + 1) * 0.18);
  return mix(lvl(i - 1), lvl(i), smooth((q - i) / 0.45));
};
/** the staircase inside (p4Stairs): twelve steps of 0.2 from z 0, 0.25 deep, to the landing at 2.4 */
const lvl = (i: number) => (i < 0 ? 0 : i >= 12 ? 2.4 : (i + 1) * 0.2 + 0.017);
const stairY = (z: number) => { if (z >= 0) return 0; const q = -z / 0.25, i = Math.min(12, Math.floor(q)); return mix(lvl(i - 1), lvl(i), smooth((q - i) / 0.45)); };

// ------------------------------------------------------------------------------------------------------ who is where
/** the church by day: across the pavement and up the stoop to the door */
const WALK_CH = [CH(0.45, 0.9), CH(0.1, -0.3), CH(0.0, -1.75)];
/** the stairs: at the sheet on the left wall; the foot of the flight; the second step, where her feet stay while she
 *  sits on the third */
const SHEET = STR(-0.18, 0.42), F_SHEET = -0.8, FOOT = STR(-0.08, 0.1), STEP1 = STR(-0.08, -0.42, lvl(1)), F_SIT = 0.1;
const SEAT_Y = 0.62, SEAT_Z = -0.6, TOPSTEP = STR(-0.02, -3.12), DOORWAY = STR(0.12, -3.85);
/** the step she sits on, for the rig (its top under her hips), and for her coat (garb.ts setSeat: its top, and its front
 *  edge, the riser at z -0.5): the coat lies over her lap and hangs from her knees, instead of standing in the step
 *  like a column (she did not read as sitting) */
const SEAT_TOP = STR(-0.08, SEAT_Z, SEAT_Y), BENCH = { top: STR(-0.08, SEAT_Z, 0.619), front: 0.1 };
/** getting up and down (common.ts getUp): the standing figure, low over her feet, just behind that riser */
const LOW_UP = STR(-0.08, -0.54, lvl(1) - 0.22);
const COATS = ["herCoatShades", "herShadesRight", "herCoatNJ"];
/** her head when she sits (for the lens) */
const HEAD_SAT = STR(-0.08, SEAT_Z - 0.02, SEAT_Y + 0.57);
/** the pencil on the sheet: along her line, an unsteady hand */
const pen = (f: number) => STR(-0.45, 0.6 - 0.09 * clamp01((f - INSIDE) / (SIGNED - INSIDE)), 1.09 + 0.007 * Math.sin(f * 2.1) + 0.004 * Math.sin(f * 3.7));

// ------------------------------------------------------------------------------------------------------ the camera
const KEYS_CH: ShotKey[] = [
  // the approved frame: from low in the street, the whole front over her
  { f: S.from, pos: [0.9, 0.3, 4.7], at: [0.05, 2.27, -2.4], sx: 540, sy: 960, fov: 64 },
  { f: RUSH, pos: [0.85, 0.34, 4.45], at: [0.05, 2.2, -2.4], sx: 540, sy: 960, fov: 64 },
  // in after her
  { f: INSIDE, pos: [0.2, 1.0, -0.6], at: [0.0, 1.9, -2.4], sx: 540, sy: 960, fov: 50, ease: (t) => t * t },
];
const LOW: [number, number, number] = [0.12, 0.3, 1.75], LOWAT: [number, number, number] = [-0.02, 1.55, -2.2], NEAR: [number, number, number] = [0.12, 0.8, 1.1];
/** (round 1 note 12: "a slight closer zoom in to feel more intimate, then the closer zoom in as interviewer say") once she
 *  has sat down and the glasses are off we shuffle a little nearer along the floor, before the move that takes us to her */
const MID: [number, number, number] = [0.12, 0.44, 1.5];
/** her head when she stands on the second step (for the lens) */
const HEAD_UP = STR(-0.08, -0.42, lvl(1) + 1.04);
const KEYS_ST: ShotKey[] = [
  // through the door: the foot of the stairs; the sheet on the wall, and her at it
  { f: INSIDE, pos: [0.2, 1.15, 3.1], at: [-0.36, 1.1, 0.5], sx: 440, sy: 840, fov: 50 },
  { f: INSIDE + 12, pos: [0.2, 1.15, 2.8], at: [-0.36, 1.1, 0.5], sx: 440, sy: 840, fov: 50, ease: (t) => 1 - Math.pow(1 - t, 2) },
  { f: SIGNED + 2, pos: [0.2, 1.15, 2.75], at: [-0.36, 1.1, 0.5], sx: 440, sy: 840, fov: 50 },
  // she sits: we get down on the floor at the foot of the flight
  { f: SAT - 2, pos: LOW, at: LOWAT, sx: 540, sy: 960, fov: 62 },
  { f: LEAN, pos: LOW, at: LOWAT, sx: 540, sy: 960, fov: 62 },
  // the glasses are off: a little nearer, her face a third larger
  { f: LEANT, pos: MID, at: HEAD_SAT, sx: 540, sy: 730, fov: 52 },
  { f: COME, pos: MID, at: HEAD_SAT, sx: 540, sy: 730, fov: 52 },
  // it won't come: we go to her, and sit two steps below
  { f: THERE, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 760, fov: 46 },
  { f: UPLOOK, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 760, fov: 46 },
  // the noise upstairs: up the flight along her look, and back
  { f: UPLOOK + 12, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 1180, fov: 46 },
  { f: DOWNLOOK, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 1180, fov: 46 },
  { f: DOWNLOOK + 14, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 760, fov: 46 },
  { f: c10 - 6, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 760, fov: 46 },
  // one slow push through the three lines, and nothing else
  { f: e12, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 780, fov: 38, ease: (t) => t },
  { f: STAND - 2, pos: NEAR, at: HEAD_SAT, sx: 540, sy: 780, fov: 38 },
  // she stands: we stay where we sit, and look up at her (the whole of her, the flight behind her)
  { f: STOOD + 2, pos: NEAR, at: HEAD_UP, sx: 540, sy: 700, fov: 50 },
  { f: GOUP + 4, pos: NEAR, at: HEAD_UP, sx: 540, sy: 700, fov: 50 },
  // she goes up: we do not
  { f: S.to, pos: NEAR, at: [-0.02, 2.3, -1.9], sx: 540, sy: 760, fov: 50 },
];

// ------------------------------------------------------------------------------------------------------ her face
const F3 = (eyes: string, mouth: string, brows: string) => ({ eyes, mouth, brows, marks: "neutral" }) as RigState["expr"];
const TRY = F3("nervous", "neutral", "sad"), OPEN = F3("neutral", "neutral", "shock");
const SOFT = F3("neutral", "neutral", "sad"), BITTER = F3("neutral", "smile", "sad"), LIFTED = F3("neutral", "smile", "neutral");
const herFace = (f: number): RigState["expr"] =>
  f < SAT ? face("plain") : f < c02 - 4 ? SOFT : f < KNUCK ? TRY : f < LIFT ? SOFT : f < c05 ? OPEN : f < UPLOOK ? SOFT : f < DOWNLOOK ? face("plain")
    : f < c11 - 4 ? SOFT : f < c12 - 6 ? BITTER : f < STAND ? SOFT : f < iGo - 4 ? face("plain") : LIFTED;

export const SEG: Segment = {
  id: "C", from: S.from, to: S.to,
  enter(w) { for (const n of COATS) setSeat(w.actor(who(n)), null); }, exit(w) { for (const n of COATS) setSeat(w.actor(who(n)), null); },
  pose(w, f) {
    const t = f / FPS;
    const fx: Fx = { grain: 0, white: 0, dark: Math.min(smooth((f - RUSH - 2) / (DARK - RUSH - 2)), 1 - smooth((f - INSIDE - 1) / 7)) };

    // ========================================================================================== the church, by day
    if (f < INSIDE) {
      const bg = stage(w, "church", { v: "day" });
      let camera = shotCam("church", f, KEYS_CH, { mood: [[S.from, "calm"]], walk: [[S.from, 0.3], [RUSH, 0.3], [RUSH + 4, 1]], amp: 0.6 });
      if (f < S.from + 6) camera = nudge(camera, { yaw: -30 * Math.pow(1 - (f - S.from) / 6, 3) });       // the whip off the train lands here
      w.setCamera(camera);
      const leg = walkAlong(WALK_CH, 1.3, (f - (S.from - 14)) / FPS), p = leg.at; p.y = stoopY(p.z);
      put(w, "herCoatShades", { at: p, facing: leg.facing, pose: leg.pose, blink: lid(t, 0), gaze: 0, expr: face("plain") });
      w.update();
      return { camera, post: { bg, grade: PLAIN, bloom: BLOOM.plain }, fx, slate: "C church" };
    }

    // ========================================================================================== the stairs
    const bg = stage(w, "stairs", { v: "plain", her: [-0.08, 0.6, -0.6] });
    // the door at the top (round 1 note 14): shut on the room's noise; it opens for the call; it is left ajar; and it
    // swings wide as she starts up, the room's light down the whole flight
    const door = Math.max(0.85 * smooth((f - DOOR) / 10) * (1 - 0.74 * smooth((f - SHUT) / 10)), smooth((f - (GOUP + 8)) / 14));
    w.set.param("door", door);
    const camera = shotCam("stairs", f, KEYS_ST, {
      mood: [[INSIDE, "calm"]],
      walk: [[INSIDE, 0.8], [INSIDE + 12, 0.2], [SIGNED, 0], [SIGNED + 8, 0.5], [SAT - 10, 0.5], [SAT, 0], [COME, 0], [COME + 8, 0.4], [THERE - 8, 0.4], [THERE, 0]],
      amp: 0.5,
    });
    w.setCamera(camera);
    fx.white = smooth((f - WHITE) / (S.to - WHITE));                                                     // the door at the top: its light takes the frame

    // ------------------------------------------------------------------------------------------ her
    const figName = f < OFF ? "herCoatShades" : f < POCKET ? "herShadesRight" : "herCoatNJ";
    const st: Partial<RigState> = { blink: lid(t, 0), gaze: 0, expr: herFace(f) };
    /** how far she is up from the step (0 = sitting, 1 = standing on the second step), in time */
    const up = f < SITS + 4 ? 1 : f < STAND ? 1 - clamp01((f - SITS - 4) / 12) : clamp01((f - STAND) / (STOOD - STAND));
    let p: THREE.Vector3, fc: number, sat = false;
    if (f < CLIMB) { p = SHEET.clone(); fc = F_SHEET; st.pose = { kind: "hold", t } as RigPose; st.gaze = -1; st.lookDown = 4; }
    else if (f < SITS) {
      const leg = walkAlong([SHEET, FOOT, STEP1], 1.0, (f - CLIMB) / FPS, { startFacing: F_SHEET });
      p = leg.at; p.y = stairY(p.z); fc = leg.facing; st.pose = leg.pose;
    } else if (f < GOUP) {
      fc = f < STAND ? lerpA(Math.PI, F_SIT, smooth((f - SITS) / 8)) : F_SIT;
      // down onto the step, and up from it: she leans; the standing figure goes down behind the riser / comes up from it
      const G = getUp(up, LOW_UP, STEP1);
      p = G.at; st.pose = { kind: "hold", t } as RigPose;
      if (G.lean > 0.01) st.lean = { pitch: G.lean };
      if (G.sit) { sat = true; st.seat = { top: SEAT_TOP, floor: lvl(1), front: 0.125 }; }
    } else {
      const leg = walkAlong([STEP1, TOPSTEP, DOORWAY], 1.1, (f - GOUP - 6) / FPS, { startFacing: Math.PI });
      p = leg.at; p.y = stairY(p.z); fc = f < GOUP + 6 ? lerpA(F_SIT, Math.PI, smooth((f - GOUP) / 6)) : leg.facing; st.pose = leg.pose;
    }
    st.at = p; st.facing = fc;
    /** the feet point of a standing figure whose head is where hers is (hands are placed from it, sitting or not) */
    const pe = sat ? V(st.seat!.top.x, (st.seat!.top.y as number) + 0.57 - 1.04, st.seat!.top.z - 0.03) : p;
    const lapR = rel(pe, fc, -0.1, 0.67, 0.18), eyesR = rel(pe, fc, -0.215, 0.99, 0.13), pocket = rel(pe, fc, -0.17, 0.52, 0.06), mouthR = rel(pe, fc, -0.03, 0.9, 0.22);
    let right: THREE.Vector3 | null = null, left: THREE.Vector3 | null = null;
    // the pencil: an unsteady hand on the sheet; then it lets go
    if (f < CLIMB + 6) left = pen(Math.min(f, SIGNED)).lerp(hang(p, fc, 1), smooth((f - SIGNED) / 7));              // (the sheet is at her left: the hand that reaches it)
    // the glasses: off, for the last time; into her pocket
    if (f >= OFF - 8 && f < POCKET + 8) {
      const a = smooth((f - (OFF - 8)) / 7), b = smooth((f - OFF - 2) / 10), c = smooth((f - POCKET) / 8);
      right = lapR.clone().lerp(eyesR, a).lerp(pocket, b).lerp(lapR, c);
    }
    // it won't come: her knuckles against her mouth; they come down as her head comes up
    const kn = ky(f, [[KNUCK, 0], [KNUCK + 8, 1], [LIFT, 1], [LIFT + 18, 0]]);
    if (kn > 0.01) { right = lapR.clone().lerp(mouthR, smooth(kn)); st.armFront = [kn > 0.3, undefined]; }
    // standing: she wipes her palms on her coat, twice
    if (f >= WIPE && f < c13 + 4 && up > 0.999) {
      const k = Math.min(smooth((f - WIPE) / 5), 1 - smooth((f - c13 + 4) / 8)), rub = 0.05 * Math.sin((f - WIPE) * 0.5);
      right = hang(p, fc, 0).lerp(rel(p, fc, -0.14, 0.52 + rub, 0.1), k); left = hang(p, fc, 1).lerp(rel(p, fc, 0.14, 0.52 - rub, 0.1), k);
    }
    if (right || left) st.hands = [right, left];

    // her eyes and her head
    st.lookDown =
      f < SAT ? 0
        : f < c02 - 6 ? 12 * smooth((f - SAT) / 10)                                                     // sitting: her eyes low
        : f < KNUCK ? 12 * (1 - smooth((f - (c02 - 6)) / 8))                                             // she tries the line, to the air
        : f < LIFT ? 16 * smooth((f - KNUCK) / 8)                                                        // it won't come
        : f < c05 + 30 ? 16 * (1 - smooth((f - LIFT) / 22))                                              // "Gimme a whiskey.": her head comes up, slowly
        : f < UPLOOK ? 7 * ky(f, [[c05 + 30, 0], [c05 + 40, 1], [c06 - 8, 1], [c06 + 2, 0]])             // (she did not know she was saying it out loud)
        : f < DOWNLOOK + 10 ? 0                                                                          // (the noise upstairs: her eyes and her head go to it, below)
        : f < HANDS ? 10 * smooth((f - love) / 10)                                                       // "…they all love you.": her eyes drop
        : f < STAND ? ky(f, [[HANDS, 10], [HANDS + 10, 22], [norma - 12, 22], [norma, 0], [c12 - 4, 0], [norma2 + 6, 0], [e12 + 4, 14]])   // her hands; up to us on "Norma Jeane"; down again at the end
        : f < GOUP ? 14 * (1 - smooth((f - STAND) / 10)) + 12 * Math.min(smooth((f - (here - 8)) / 6), 1 - smooth((f - (here + 12)) / 8))   // "she stays down here": a look at the step
        : 0;
    st.head = heads(
      accent("jolt", f, c02, { amp: 0.5 }), accent("jolt", f, stuck, { amp: 0.7 }), accent("jolt", f, stuck + 6, { amp: 0.5 }), accent("jolt", f, stuck2, { amp: 0.85 }),
      accent("pop", f, normaCall + 2),                                                                   // her own name, called down the stairs
      accent("lean", f, c06 + 4, { dur: 1.4, dir: 1 }), accent("nod", f, listened, { amp: 0.7 }),
      accent("lean", f, c10 + 6, { dur: 1.6, dir: -1 }), accent("nod", f, norma, { amp: 0.5 }), accent("nod", f, norma2, { amp: 0.5 }),
      accent("nod", f, here, { amp: 0.6 }), accent("pop", f, iGo + 4), accent("jolt", f, UPLOOK - 3, { amp: 0.6 }),
      { tilt: 7 * Math.min(smooth((f - UPLOOK + 2) / 6), 1 - smooth((f - DOWNLOOK) / 10)), dy: 0.08 * Math.min(smooth((f - UPLOOK + 2) / 6), 1 - smooth((f - DOWNLOOK) / 10)) },
    );
    if (f >= UPLOOK - 2 && f < DOWNLOOK + 4) st.gaze = 1;
    if ((f >= e12 + 2 && f < e12 + 9) || (f >= KNUCK + 5 && f < LIFT - 2)) st.blink = 1;                 // a long blink, before she gets up; her eyes shut while it won't come                                                       // a long blink, before she gets up
    Object.assign(st, talk("mm", f, 0));
    // (round 1 note 16: seen from under her chin, the rig's head hides her collar: it rides a little higher the steeper we look up)
    st.head = heads(st.head, fromBelow(camera, V(p.x, (sat ? SEAT_Y - 0.47 : p.y) + 1.04, p.z)));
    if (f >= normaCall && f < normaCall + 26) st.expr = OPEN;                                             // (it is her name)
    // (...and it turns her round on the step: the name is hers, and the audience should see that it is)
    if (sat) st.twist = 0.7 * Math.min(smooth((f - normaCall - 1) / 6), 1 - smooth((f - (DOWNLOOK - 3)) / 9));
    setSeat(put(w, figName, st), sat ? BENCH : null, fc);

    // ------------------------------------------------------------------------------------------ the voice upstairs
    // (round 1 note 14) a man with the list leans out of the door, reads the next entry and calls it down the well: her
    // number, and the name she was born with. He does not wait: he goes back in and leaves the door ajar.
    if (f >= DOOR + 3 && f < SHUT + 8) {
      // (he waits clear of the leaf, which swings into the room, until it stands open, and is back there before it closes;
      // he calls from just inside the doorway: the landing's ceiling is too low for him to stand under)
      const k = Math.min(smooth((f - DOOR - 9) / 11), 1 - smooth((f - (e07b + 1)) / 9));
      const q = STR(0.02, -4.95, 2.4).lerp(STR(0.1, -4.3, 2.4), k), calling = f >= c07b - 3 && f < e07b + 2;
      const listAt = rel(q, 0, 0.13, 0.74, 0.17), mouth = rel(q, 0, -0.13, 0.93, 0.2), cup = smooth((f - (c07b - 5)) / 5) * (1 - smooth((f - e07b) / 6));
      const st4: Partial<RigState> = {
        at: q, facing: 0.0, blink: lid(t, 7), gaze: 0, lookDown: 15 * (1 - smooth((f - (c07b - 10)) / 6)) + 12 * smooth((f - e07b - 2) / 5), expr: face("plain"),
        pose: { kind: "hold", t } as RigPose, hands: [hang(q, 0, 0).lerp(mouth, cup), listAt],
      };
      if (cup > 0.3) st4.armFront = [true, undefined];
      st4.head = heads(accent("pop", f, c07b), accent("pop", f, normaCall), { tilt: 2 * Math.sin(f * 0.11) });
      Object.assign(st4, talk("up", f, 7));
      void calling;
      put(w, "pedC", st4);
      w.prop("list").put(listAt.clone().add(V(0.0, 0.05, 0.03)), { yaw: Math.PI, pitch: 0.45 });
    }

    w.update();
    return { camera, post: { bg, grade: PLAIN, bloom: BLOOM.plain }, fx, slate: "C stairs" };
  },
};
