// SCENE D · the room (P5). The hall that never applauds (script v10 short, "4. The room").
// Out of the white of the door at the top of the stairs: a bare hall, folding chairs packed to the walls, backs and
// hats, cigarette smoke, one work light on a table, two chairs, a bottle. We are up on a chair against the back wall.
// 「这间屋子有个规矩：从来不鼓掌。」 (a whisper). We duck down the side aisle to the front. Her scene partner sits at
// the table. Through the door of the flat she walks in: the coat, a tired walk, a cheap suitcase. She stops; the case
// drops. She opens her mouth: "Gi—". Stuck. A chair creaks. Somebody breathes out through their nose. And we watch it
// begin: the breath, her hand going to the knot of the scarf; gold blooms at the edges of the frame; a drummer's sticks
// count her in: one, two — She shuts her eyes. The smallest shake of the head. The gold drains away. The sticks stop.
// Two full seconds of nothing. Her eyes open, and in a low, tired voice we have never heard from her: "Gimme a
// whiskey. Ginger ale on the side." "And don't be stingy, baby." The camera pushes in once, slowly, and does not move
// again: she sits, she drinks, she talks; we don't need the words. She stops. Nothing. Her eyes find the only face in
// the room she knows: ours. One clap. Another. Then the whole room. 真事. She doesn't smile. She looks like someone
// who has been caught.
//
// CAMERA PLAN (her eyes; two set-ups joined by the dark of the crowd as we go down the aisle; then nothing moves):
//   back    LOOK AT a hall of backs, the lit table far off   wide, from up on a chair at the back wall    the white of the door clears: where we are
//   hush    the same, a step in                              the lens leans in over the heads            we whisper
//   front   the door of the flat, the table, her partner     wide, from the front of the aisle           she is coming in: we have got ourselves to the front
//   mark    her, all of her, the case at her side            the lens goes with her to her mark, and holds   she stops: the stuck line, the gold that starts, the two seconds of nothing, the low voice:
//                                                                                                        a small figure on bare boards, seen from a seat
//   table   her and her partner                              the lens goes with her to the chair         she sits, she drinks: it is working, and her partner's face says so
//   push    her face                                         one slow push, from the two of them to her  they play; it lands as she stops; her eyes find ours in it; and it does not move again
//
// STAGING (sets/v8_places.ts p5Hall, LOCAL): the flat's doorway is x -1.05..-0.35 at z -4.55, its door open past square
// along x -1.05; the table is x -0.1..0.8, z -3.85..-3.25, its top at 0.64; the chair at its left end faces it; her
// partner sits behind it. Her case is in her RIGHT hand (the far side of the lens, so it hangs clear of her coat at
// screen left) and drops where the sets thread had stood it. To sit she steps in front of the chair on our side, turns
// and slides back onto it (the table leaves no room to stand between the two).
import * as THREE from "three";
import { seg, FPS, type Segment, type Fx } from "../story";
import { BD } from "./beatsD";
import { PLAIN, GOLDEN, BLOOM, mixGrade } from "../look";
import { setDef } from "../places";
import type { RigMouth, RigPose, RigState } from "../../group/kit/rig3d";
import type { Fig } from "../sets/kit";
import { setSeat } from "../../../kit/acc/garb";
import { V, at, ky, walkAlong, lerpA, accent, heads, rel, hang, lid, stage, put, fig, face, talk, smooth, mix, hit, win, who, shotCam, VERBS, type ShotKey } from "./common";

const S = seg("D");
const RM = (x: number, z: number, y = 0) => at("room", x, y, z);
const {
  d02, e02, d03, ginger, e03, d04, stingy, baby, e04,
  OPEN, HUSH, HUSHED, DUCK, FRONT, ENTER, MARK, THUD, STUCK, CREAK, NOSE, BEGIN, ONE, TWO, STOP, DRAINED, OPENS,
  TOCHAIR, SITS, SAT, GLASS, SIP, SIPPED, DOWN, TALKS, TALKED, OURS, CLAP1, CLAP2, ROOM, BLACK,
} = BD;

// ------------------------------------------------------------------------------------------------------ who is where
/** her way in: from behind the flat, through its door, to her mark */
const WAY = [RM(-1.45, -4.86), RM(-0.6, -4.88), RM(-0.68, -4.3), RM(-0.9, -3.8), RM(-0.88, -3.1)], V_IN = 1.1, F_MARK = 0.3;
const MARKP = WAY[4];
/** the chair at the table's left end: where she stands to sit (in front of it, on our side), how she is turned
 *  there, on the chair, and when her eyes find ours; and the middle of where she sits */
const P_STAND = RM(-0.24, -3.33), F_STAND = 0.9, F_CHAIR = 1.25, F_OURS = 0.95, SEAT_Y = 0.46, SEAT = RM(-0.4, -3.62, SEAT_Y);
const MAUREEN: Fig = { who: "maureen", at: [0.3, 0, -3.98], facing: -0.25, seat: 0.46, expr: "cool", gaze: -0.5 };
/** her drink: at the corner of the table by her chair */
const GLASS_AT = RM(-0.06, -3.45, 0.64);
/** her case in her right hand: out from her side, hanging; and how far it is turned out from her line */
const CARRY = [-0.26, 0.5, 0.03] as const, GRIP = 0.385, CASE_YAW = -0.35;

type Her = { at: THREE.Vector3; facing: number; pose: RigPose; moving: boolean; up: number };
const her = (f: number): Her => {
  if (f < TOCHAIR) { const leg = walkAlong(WAY, V_IN, (f - ENTER) / FPS, { endFacing: F_MARK, bounce: 0.55 }); return { at: leg.at, facing: leg.facing, pose: leg.pose, moving: leg.moving, up: 1 }; }
  // to the chair: two steps across (she does not turn her back on the room), and down, sliding back onto it
  const leg = walkAlong([MARKP, RM(-0.5, -3.2), P_STAND], 1.0, (f - TOCHAIR) / FPS), up = 1 - smooth((f - SITS) / (SAT - SITS));
  const facing = lerpA(lerpA(F_MARK, F_STAND, smooth((f - TOCHAIR) / 14)), lerpA(F_CHAIR, F_OURS, smooth((f - OURS) / 12)), 1 - up);
  return { at: leg.at, facing, pose: leg.pose, moving: leg.moving, up };
};
/** her hips' point when she is not on her feet: the seat's top, from in front of the chair (up = 1) back onto it */
const hips = (up: number, hipY: number) => V(mix(SEAT.x, P_STAND.x, up), mix(SEAT_Y, hipY - 0.028, up), mix(SEAT.z, P_STAND.z, up));
const herHead = (f: number) => { const H = her(f); return H.up > 0.999 ? H.at.clone().add(V(0, 1.04, 0)) : V(mix(SEAT.x, P_STAND.x, H.up), mix(SEAT_Y + 0.57, 1.04, H.up), mix(SEAT.z, P_STAND.z, H.up)); };
/** where the case leaves her hand: under her hand on her mark */
const LETGO = THUD - 5;
const DROP = (() => { const H = her(LETGO); return { at: rel(H.at, H.facing, CARRY[0], CARRY[1] - GRIP, CARRY[2]), yaw: H.facing + Math.PI / 2 + CASE_YAW }; })();

// ------------------------------------------------------------------------------------------------------ the camera
const PLAY: [number, number, number] = [0.75, 1.05, -1.25], WIDE: [number, number, number] = [-0.2, 0.85, -3.9], TWOSHOT: [number, number, number] = [-0.07, 1.03, -3.79];
const HEAD_SAT: [number, number, number] = [-0.4, SEAT_Y + 0.57, -3.62];
const KEYS_BACK: ShotKey[] = [
  // the approved frame: over the heads, the lit table at the far end
  { f: S.from, pos: [0.6, 2.45, 4.85], at: [-0.35, 0.85, -3.4], sx: 540, sy: 960, fov: 46 },
  { f: HUSH, pos: [0.6, 2.45, 4.85], at: [-0.35, 0.85, -3.4], sx: 540, sy: 960, fov: 46 },
  // the whisper: a step in over the heads
  { f: HUSH + 14, pos: [0.56, 2.4, 4.55], at: [-0.35, 0.85, -3.4], sx: 540, sy: 930, fov: 42 },
  { f: DUCK, pos: [0.56, 2.4, 4.55], at: [-0.35, 0.85, -3.4], sx: 540, sy: 930, fov: 42 },
  // down off the chair, into the aisle
  { f: FRONT, pos: [1.3, 1.2, 3.4], at: [-0.3, 0.95, -3.5], sx: 540, sy: 900, fov: 50, ease: (t) => t * t },
];
const KEYS_FRONT: ShotKey[] = [
  // out of the crowd at the front of the aisle: the approved frame of the playing area
  { f: FRONT, pos: [0.98, 1.18, -0.6], at: WIDE, sx: 520, sy: 880, fov: 60 },
  { f: FRONT + 10, pos: PLAY, at: WIDE, sx: 520, sy: 880, fov: 60, ease: (t) => 1 - Math.pow(1 - t, 2) },
  { f: MARK - 34, pos: PLAY, at: WIDE, sx: 520, sy: 880, fov: 60 },
  // she comes to her mark: the lens goes with her, and holds, all of her in it, small on the boards: the stuck line,
  // the gold, the two seconds, the two lines
  { f: MARK + 2, pos: PLAY, at: herHead, sx: 540, sy: 700, fov: 57 },
  { f: OPENS - 4, pos: PLAY, at: herHead, sx: 540, sy: 700, fov: 57 },
  // (round 1 note 20) she has found it: the lens leans in on her, slowly, through the first line, and stays there
  { f: ginger, pos: PLAY, at: herHead, sx: 540, sy: 690, fov: 37 },
  { f: TOCHAIR, pos: PLAY, at: herHead, sx: 540, sy: 690, fov: 37 },
  // to the table: the lens goes with her and opens again: she and her partner
  { f: SAT + 4, pos: PLAY, at: TWOSHOT, sx: 540, sy: 790, fov: 57 },
  // the one slow push, as they play: to her; it is there when she stops; and it does not move again
  // (her face a little right of the middle: her partner stays out of the frame's right edge)
  { f: OURS - 4, pos: PLAY, at: HEAD_SAT, sx: 575, sy: 800, fov: 38 },
  { f: S.to, pos: PLAY, at: HEAD_SAT, sx: 575, sy: 800, fov: 38 },
];

/** her lips at the scene (no words of ours): phrases and breaths */
const SAY: RigMouth[] = ["small", "half", "pill", "wide", "small", "line", "half", "round", "small", "pill", "line", "line", "half", "wide", "small", "line"];
const say = (f: number): RigMouth => SAY[Math.floor(f / 2.6) % SAY.length];
const F3 = (eyes: string, mouth: string, brows: string) => ({ eyes, mouth, brows, marks: "neutral" }) as RigState["expr"];
const SOFT = F3("neutral", "neutral", "sad"), TRY = F3("nervous", "neutral", "sad"), WRY = F3("neutral", "smile", "sad");
const STARTLED = F3("shock", "neutral", "shock"), CAUGHT = F3("nervous", "sad", "sad");
const herFace = (f: number): RigState["expr"] =>
  f < d02 - 3 ? face("plain")                                 // the walk in, the case, the mark
    : f < BEGIN ? TRY                                         // "Gi—"; it will not come
      : f < TWO - 3 ? face("breath")                          // the breath; her hand at the knot
        : f < STOP ? face("poise")                            // (the smile, starting)
          : f < OPENS + 2 ? face("plain")                     // no. Her eyes shut
            : f < baby - 5 ? face("deadpan")                  // the low, tired voice
              : f < e04 + 12 ? WRY                            // "…baby."
                : f < TALKS + 26 ? face("plain") : f < CLAP1 ? SOFT
                  : f < ROOM + 4 ? STARTLED                   // one clap. Another
                    : f < ROOM + 44 ? CAUGHT                  // the whole room. She does not know what to do with it: caught
                      : WRY;                                  // (round 1 note 22) ...and then, under a long blink, she lets a little of it in: bittersweet

export const SEG: Segment = {
  id: "D", from: S.from, to: S.to,
  enter(w) { setSeat(w.actor(who("herCoatNJ")), null); }, exit(w) { setSeat(w.actor(who("herCoatNJ")), null); },
  pose(w, f) {
    const t = f / FPS, front = f >= FRONT;
    const H = her(f), fc = H.facing, sat = H.up < 0.999;
    const flat = hips(H.up, 0), p = sat ? V(flat.x, 0, flat.z) : H.at;
    const bg = stage(w, "room", { v: front ? "play" : "plain", her: [p.x - 800, 0, p.z] });
    // the gold that begins, and is refused
    const gold = ky(f, [[BEGIN, 0], [BEGIN + 10, 0.35], [ONE, 0.6], [TWO, 1], [STOP, 1], [DRAINED, 0]]);
    const fx: Fx = {
      grain: 0, white: 1 - smooth((f - S.from) / (OPEN - S.from)), edge: gold,
      dark: Math.max(Math.min(smooth((f - DUCK + 1) / 4), 1 - smooth((f - FRONT - 1) / 5)), smooth((f - BLACK) / (S.to - BLACK))),
      hush: Math.min(smooth((f - HUSH) / 8), 1 - smooth((f - HUSHED) / 8)),
    };
    // ------------------------------------------------------------------------------------------ the camera
    const camera = front
      ? shotCam("room", f, KEYS_FRONT, { mood: [[FRONT, "calm"]], walk: [[FRONT, 0.9], [FRONT + 10, 0], [S.to, 0]], amp: 0.45 })
      : shotCam("room", f, KEYS_BACK, { mood: [[S.from, "calm"]], walk: [[S.from, 0], [DUCK - 2, 0], [DUCK + 2, 1]], amp: 0.5 });
    w.setCamera(camera);

    // ------------------------------------------------------------------------------------------ the room
    // (the back wall's set-up: the two nearest rows, their backs to us; from the front they are behind the lens)
    if (!front) (setDef("room").others ?? []).forEach((F, i) => fig(w, "room", f, F, 30 + i, { head: { tilt: 1.2 * Math.sin(f * 0.05 + i * 1.9) } }, `o${i}`));
    // her partner at the table: unbothered; she watches her come in; plays the scene with her; and claps with the room
    {
      const m = RM(MAUREEN.at[0], MAUREEN.at[2]), claps = f >= ROOM + 6, look = f >= ENTER + 34;
      const extra: Partial<RigState> = {
        expr: face(f >= SIP + 10 ? "smile" : look ? "focus" : "cool"),                                    // (it is working: she warms as she watches her drink)
        gaze: look ? -1 : -0.5,
        head: heads(accent("nod", f, SIPPED + 4, { amp: 0.6 }), accent("nod", f, TALKS + 24, { amp: 0.5 }), accent("pop", f, ROOM + 6)),
      };
      if (f >= TALKS + 12 && f < TALKS + 20) extra.mouth = say(f + 5);                                   // (a word of hers back)
      if (claps) { const ons: number[] = []; for (let c = ROOM + 8; c < S.to; c += 8) ons.push(c); extra.pose = { kind: "hold", t } as RigPose; extra.hands = VERBS.clap(f, ons, V(m.x, 0, m.z), MAUREEN.facing ?? 0, SEAT_Y + 0.42, 0.26, 0.15); }
      fig(w, "room", f, MAUREEN, 2, extra, "m");
    }

    // ------------------------------------------------------------------------------------------ her
    if (f < ENTER - 2) { w.update(); return { camera, post: { bg, grade: PLAIN, bloom: BLOOM.plain }, fx, slate: "D back" }; }     // (she is behind the flat)
    const R = w.actor(who("herCoatNJ")), top = hips(H.up, R.dim.hipY);
    /** the feet point of a standing figure whose head is where hers is (hands are placed from it, sitting or not) */
    const pe = sat ? V(top.x, top.y + 0.57 - 1.04, top.z) : p;
    // (on her mark her hands hold each other in front of her; after the refusal they hang)
    const st: Partial<RigState> = { at: p, facing: fc, blink: lid(t, 0), gaze: 0, expr: herFace(f), pose: H.moving ? H.pose : ({ kind: f >= STOP + 14 && f < TOCHAIR ? "idle" : "hold", t } as RigPose) };
    if (sat) { st.seat = { top, floor: 0 }; st.pose = { kind: "hold", t } as RigPose; }
    let right: THREE.Vector3 | null = null;
    // the case: in her right hand, out from her coat; she lets it go
    if (f < LETGO + 10) right = rel(p, fc, CARRY[0], CARRY[1], CARRY[2]).lerp(hang(p, fc, 0), smooth((f - LETGO - 1) / 8));
    // it begins: her right hand goes to the knot under her chin... and comes down again
    const knot = ky(f, [[BEGIN + 2, 0], [BEGIN + 12, 1], [STOP + 2, 1], [STOP + 14, 0]]);
    // (round 1 notes 3 and 25, here too: it is the scarf on her head that would come off, so that is where her hand goes: up
    // by way of a point in front of her, to the scarf; and down again the same way)
    if (knot > 0.01) {
      const from = f < STOP ? rel(p, fc, -0.05, 0.6, 0.14) : hang(p, fc, 0), via = rel(p, fc, -0.21, 0.8, 0.22), onScarf = rel(p, fc, -0.15, 1.2, 0.1), u = smooth(knot);
      right = u < 0.5 ? from.clone().lerp(via, smooth(u * 2)) : via.clone().lerp(onScarf, smooth(u * 2 - 1));
      if (u > 0.6) st.armFront = [true, undefined];
    }
    let left = f >= STOP && f < STOP + 14 ? rel(p, fc, 0.05, 0.6, 0.14).lerp(hang(p, fc, 1), smooth((f - STOP - 2) / 12)) : null;       // (and her other hand lets go too)
    // (round 1 note 21) the low voice has hands. Her left, the bar's side, lifts for the whiskey and flicks the ginger
    // ale aside; then a fist on her hip, and a finger for "stingy" that opens on "baby"
    {
      const wA = ky(f, [[d03 - 4, 0], [d03 + 6, 1], [ginger - 2, 1], [ginger + 6, 0]]), wB = ky(f, [[ginger - 2, 0], [ginger + 6, 1], [e03, 1], [e03 + 12, 0]]);
      const wC = ky(f, [[d04 - 3, 0], [d04 + 7, 1], [baby - 3, 1], [baby + 5, 0]]), wD = ky(f, [[baby - 3, 0], [baby + 5, 1], [e04 + 1, 1], [e04 + 8, 0]]);
      const wR = ky(f, [[d04 - 6, 0], [d04 + 4, 1], [e04 + 1, 1], [e04 + 8, 0]]);
      if (wA + wB + wC + wD > 0.001) {
        const h = hang(p, fc, 1), beat = 0.03 * (hit(f, stingy, 7) + hit(f, d03 + 8, 7));
        const A = rel(p, fc, 0.25, 0.74 + beat, 0.17), B = rel(p, fc, 0.36, 0.66, 0.08), C = rel(p, fc, 0.17, 0.8 + beat, 0.24), D = rel(p, fc, 0.28, 0.7, 0.2);
        left = h.clone().add(A.sub(h).multiplyScalar(wA)).add(B.sub(h).multiplyScalar(wB)).add(C.sub(h).multiplyScalar(wC)).add(D.sub(h).multiplyScalar(wD));
      }
      if (wR > 0.001) right = hang(p, fc, 0).lerp(rel(p, fc, -0.19, 0.56, 0.05), wR);
      if (wC + wD > 0.3) st.armFront = [undefined, true];
    }
    // the glass: off the corner of the table, to her lips, and back
    const sip = Math.min(smooth((f - SIP) / 8), 1 - smooth((f - (SIPPED - 4)) / (DOWN - SIPPED + 4)));
    if (f >= GLASS && f < DOWN + 8) {
      const lapR = rel(pe, fc, -0.1, 0.67, 0.18), lips = rel(pe, fc, -0.05, 0.9, 0.23), onTable = GLASS_AT.clone().add(V(0, 0.035, 0));
      right = lapR.clone().lerp(onTable, Math.min(smooth((f - GLASS) / (SIP - GLASS)), 1 - smooth((f - DOWN) / 8))).lerp(lips, sip);
      st.armFront = [sip > 0.3, undefined];
    }
    if (right || left) st.hands = [right, left];

    // her eyes and her head
    const talks = f >= TALKS && f < TALKED && !(f >= TALKS + 10 && f < TALKS + 22);
    st.lookDown =
      f < MARK ? 9 * (1 - smooth((f - MARK + 8) / 8))                                                    // the tired walk: her eyes on the boards
        : f < BEGIN ? 9 * ky(f, [[CREAK, 0], [CREAK + 6, 1], [BEGIN - 4, 1], [BEGIN + 4, 0]])           // the creak: her eyes drop
          : f < STOP ? 0
            : f < OPENS ? 7 * ky(f, [[STOP, 0], [STOP + 8, 1], [OPENS - 8, 1], [OPENS - 1, 0]])        // no: her head a little down
              : f < TOCHAIR ? 0
                : f < SIP ? 8 * Math.min(smooth((f - TOCHAIR) / 8), 1 - smooth((f - SIP) / 6))          // the chair; the glass
                  : f < TALKED ? 7 * Math.min(smooth((f - SIPPED + 2) / 6), 1 - smooth((f - TALKS + 2) / 6))
                    : 11 * Math.min(smooth((f - TALKED - 2) / 8), 1 - smooth((f - OURS + 3) / 7));       // she stops. Nothing. Then: us
    st.gaze =
      f < MARK + 2 ? 0 : f < CREAK + 2 ? 0.6                                                             // to the bar: the line is for it
        : f < OPENS ? 0                                                                                  // (the stuck line, the breath, the refusal: all to the front)
          : f < TALKED ? (f >= SIP + 4 && f < SIPPED ? 0.3 : 0.8)                                       // into the scene: her partner, the table
            : f < CLAP1 + 2 ? 0                                                                          // ...us
              : f < CLAP1 + 10 ? -0.6 : f < CLAP2 + 2 ? 0 : f < CLAP2 + 10 ? 0.6 : 0;                    // one clap, there; another, there; then us again
    const lift = ky(f, [[BEGIN, 0], [BEGIN + 16, 1], [STOP, 1], [STOP + 9, 0]]);
    st.head = heads(
      accent("jolt", f, THUD, { amp: 0.5 }), accent("jolt", f, STUCK, { amp: 0.7 }), accent("jolt", f, NOSE, { amp: 0.4 }),
      { dy: 0.09 * lift, tilt: 3 * ky(f, [[ONE, 0], [TWO, 1], [STOP, 1], [STOP + 8, 0]]) },                // the breath: taller; the head a little to one side
      accent("pop", f, ONE, { amp: 0.5 }), accent("pop", f, TWO, { amp: 0.6 }),
      accent("shake", f, STOP + 1, { amp: 0.5 }),
      accent("nod", f, d03, { amp: 0.5 }), accent("lean", f, ginger, { dur: 1.1, dir: 1 }), accent("nod", f, stingy, { amp: 0.4 }), accent("nod", f, baby, { amp: 0.6 }),
      { dy: 0.03 * sip },
      accent("nod", f, TALKS + 6, { amp: 0.5 }), accent("lean", f, TALKS + 28, { dur: 0.9, dir: -1 }), accent("nod", f, TALKS + 42, { amp: 0.4 }),
      accent("jolt", f, CLAP1 + 1, { amp: 0.6 }), accent("jolt", f, CLAP2 + 1, { amp: 0.4 }),
      { dy: -0.03 * smooth((f - ROOM) / 16) * (1 - smooth((f - (ROOM + 44)) / 14)), tilt: 3 * smooth((f - (ROOM + 46)) / 16) },   // the whole room: she sinks a little. Caught; and comes up out of it, her head a little to one side
    );
    if (f >= STOP && f < OPENS + 3) st.blink = f < OPENS ? 1 : 0.5;                                          // her eyes shut; two full seconds; they open
    if ((f >= SIP + 7 && f < SIPPED - 5) || (f >= ROOM + 40 && f < ROOM + 47)) st.blink = 1;                 // the drink; and a long blink under the applause (her face changes under it)
    Object.assign(st, talk("mm", f, 0));
    if (f > e02 && f < STUCK + 8) st.mouth = "half";                                                        // "Gi—": her mouth stays on it
    if (talks) st.mouth = say(f);                                                                           // the scene: we don't need the words
    const rig = put(w, "herCoatNJ", st);
    // her coat lies on the chair's seat and hangs from her knees (garb.ts setSeat), instead of standing in the chair
    setSeat(rig, sat ? { top: SEAT, front: 0.2 } : null, fc);
    w.update();

    // ------------------------------------------------------------------------------------------ her case, her glass
    {
      const hand = rig.handWorld(0), sway = 0.05 * Math.sin((f - ENTER) * 0.42);
      if (f < LETGO) w.prop("suitcase").put(V(hand.x, hand.y - GRIP, hand.z), { yaw: fc + Math.PI / 2 + CASE_YAW * smooth((f - ENTER - 34) / 20), roll: H.moving ? sway : sway * hit(f, MARK + 2, 8) });
      else { const s = (f - LETGO) / FPS, y = Math.max(0, DROP.at.y - 4.9 * s * s); w.prop("suitcase").put(V(DROP.at.x, y, DROP.at.z), { yaw: DROP.yaw, roll: y > 0 ? 0 : 0.07 * hit(f, THUD, 9) * Math.cos((f - THUD) * 1.3) }); }   // (it lands on THUD)
      if (front) {
        const held = Math.min(smooth((f - SIP + 1) / 3), 1 - smooth((f - DOWN + 2) / 3)), inHand = V(hand.x, hand.y - 0.035, hand.z);
        w.prop("glass").put(GLASS_AT.clone().lerp(inHand, held), { yaw: fc, pitch: -0.75 * sip });
      }
    }
    return { camera, post: { bg, grade: mixGrade(PLAIN, GOLDEN, 0.55 * gold), bloom: mix(BLOOM.plain, BLOOM.golden, 0.6 * gold) }, fx, slate: front ? "D play" : "D back" };
  },
};
void d04; void win;
