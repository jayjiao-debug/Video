// SCENE A's beats, in frames, worked out from the voice timing alone (no world, no rig: the sound's cue maker reads the
// same numbers, scripts/monroe/sound/beats.ts, so a sound that belongs to a thing seen lands on the thing).
import { seg, TITLE_BLOCK, card, line } from "../story";
import { cap, capWord } from "../captions";

const wordAt = (id: string, word: string) => capWord(id, word).from;
const startOf = (id: string) => cap(id, 0).from;
const screenOf = (id: string, i: number) => cap(id, i).from;
const endOf = (id: string) => line(id).to;

const S = seg("A");
const e01 = endOf("A01"), a02 = startOf("A02"), nobody = screenOf("A02", 1), e02 = endOf("A02");
const a03 = startOf("A03");
const a04 = startOf("A04"), papers = screenOf("A04", 1), e04 = endOf("A04");
const a05 = startOf("A05"), doI = wordAt("A05", "do"), e05 = endOf("A05");
const a06 = startOf("A06"), e06 = endOf("A06");
const a07 = startOf("A07"), e07 = endOf("A07");
const a08 = startOf("A08"), hello = wordAt("A08", "hello"), e08 = endOf("A08");
const a09 = startOf("A09"), e09 = endOf("A09");
const a10 = startOf("A10"), e10 = endOf("A10");
const a10b = startOf("A10b"), e10b = endOf("A10b");
const a11 = startOf("A11");
const T0 = TITLE_BLOCK.from, T1 = TITLE_BLOCK.to, CARD = card("A08");
/** THE OPENING (the owner's round 1 note 1: "the intro is too long, just showing her walking… make her start closer to
 *  the stand, from the beginning… the voices have to be moved forward"): the film opens where the first cut was on its
 *  frame 145, two steps from the newsstand. She stops at the rack under 「前面那个，是玛丽莲·梦露。」 and the glasses go up
 *  on her name; she looks at her own face on a cover, then at the vendor, who looks through her (「我跟了三条街。」); the
 *  glasses come down under 「没有一个人认出她。」 and she walks on; as the line ends the man clips her */
const RACK = S.from + 37, UP = Math.max(RACK + 8, e01 - 30), VENDOR = a02 + 6, COVER = nobody - 8, BUMP = a03 - 9, GO = BUMP - 27, DOWN = GO - 6;
/** the top of the stairs: she is there, turns round, the glasses come off */
const TOP = a04 - 48, TURN = TOP + 4, TURNED = TURN + 14, OFF = a04 - 22;
/** the slow smile; her hand goes to the knot; one breath in; GOLD */
const SMILE = e05 + 14, UNTIE = e06 + 12, BREATH = UNTIE + 18, GOLD = a07 - 20;
/** the switch is held on her face (the same frame, another woman); the lens is thrown back for the street on the shout */
const PULL = a07 + 6;
/** "Marilyn": the wink after "hello there", the flashbulb before her card */
const WINK = e08 + 4, SNAP = CARD.from - 1;
/** the wave: the pack surges, she walks into it; the white-out she vanishes in; she comes out of its back edge; the fan
 *  shoves past; she looks back, shrugs, and goes down the stairs */
const WAVE = CARD.to + 1, INTO = WAVE + 4, LOST = a09 + 62, OUT = a10 - 34, FAN = a10 + 6, BACK = e10 - 6, SHRUG = BACK + 14, DESC = SHRUG + 20;
/** WE GO AFTER HER (round 1 note 5): the crowd is between us and the stairs. 「借过！借过一下！」: we push through backs
 *  and shoulders (the lens sets off on PUSH and is out at the stair top on THROUGH; it is knocked on each JOSTLE: the
 *  two backs in front of us, the fan's, the squeeze past her, the stumble out); when we are through she is almost at
 *  the foot of the stairs; she goes round the corner of the passage below (GONE) under 「……她拿自己当烟雾弹。」 */
const PUSH = DESC + 4, THROUGH = e10b + 22, JOSTLE = [a10b + 4, a10b + 28, a10b + 48, THROUGH - 8];
/** the gold drains off the street as she comes out as herself */
const DRAIN0 = OUT - 6, DRAIN1 = OUT + 28;
/** the band's count (two beats a second: 15 frames): the sticks count her in over the breath, the downbeat is GOLD */
const BEAT = 15, COUNT = [GOLD - 4 * BEAT, GOLD - 3 * BEAT, GOLD - 2 * BEAT, GOLD - BEAT];
/** the marquee's characters come on one every 4 frames from T0 (11 of them) */
const LIT = Array.from({ length: 11 }, (_, i) => T0 + 4 * i);

// ------------------------------------------------------------------------------------------------------ her walks
// (plain [x, z] on the street; the shot turns them into places. The distances are here so that her footfalls can be
// heard on the frames her feet land.)
export const FPS = 30;
const lenOf = (pts: [number, number][]) => pts.slice(1).reduce((sum, q, i) => sum + Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1]), 0);
/** in: down the pavement to the rack (she slows over her last second) */
export const PATH_A: [number, number][] = [[-1.17, 8.46], [-2.2, 3.2], [-2.45, 1.75], [-1.92, 0.98]];
export const VA = 1.15, DEC = 30;
const LA = lenOf(PATH_A), A_CRUISE1 = RACK - DEC, A_CRUISE0 = A_CRUISE1 - ((LA - (VA * DEC) / 60) / VA) * FPS;
export const dA = (f: number) => (f <= A_CRUISE1 ? (VA * (f - A_CRUISE0)) / FPS : LA - (VA * (RACK - Math.min(f, RACK)) ** 2) / (2 * DEC * FPS));
/** on: from the rack to the top of the subway stairs; the man clips her on the way */
export const HERO_XZ: [number, number] = [1.6, 0.98];
export const PATH_B: [number, number][] = [PATH_A[3], [-1.0, 0.8], [0.7, 1.2], HERO_XZ];
const vB = (f: number) => (f < GO ? 0 : f < GO + 8 ? (VA * (f - GO)) / 8 : f < BUMP ? VA : f < BUMP + 3 ? 0.1 : f < BUMP + 10 ? 0.1 + (1.1 * (f - BUMP - 3)) / 7 : 1.2);
const DB: number[] = []; { let acc = 0; for (let f = GO; f <= GOLD; f++) { DB.push(acc); acc += vB(f) / FPS; } }
export const dB = (f: number) => DB[Math.max(0, Math.min(DB.length - 1, f - GO))];
const LB = lenOf(PATH_B);
/** out of the pack and down: the edge of the pack, the lip of the stairs, where the fan shoves her to, the top step, the foot */
export const EDGE_XZ: [number, number] = [1.75, 1.7], LIP_XZ: [number, number] = [1.56, 1.08], SHOVED_XZ: [number, number] = [1.62, 0.92], STEP0_XZ: [number, number] = [1.6, 0.8], FOOT_XZ: [number, number] = [1.6, -1.2];
export const V_OUT = 0.5, V_DOWN = 0.7, DOWN_FROM = DESC + 6;
/** the passage at the foot of the stairs: she goes on a step under the pavement, turns left, and is gone behind its wall */
export const PASSAGE_XZ: [number, number][] = [[1.6, -1.2], [1.6, -1.7], [0.7, -2.12], [-0.3, -2.15]];
export const V_PASS = 0.7;
/** the frames a foot of hers lands on: the rig's walk lands a foot every half cycle of the distance walked
 *  (rig3d rigWalk: half stride = 0.225 x speed within 0.1..0.27 m, cycle = 2 x half stride / 0.6) */
const halfCycle = (v: number) => Math.max(0.1, Math.min(0.27, 0.225 * v)) / 0.6;
const landings = (d: (f: number) => number, v: number, f0: number, f1: number) => { const out: number[] = [], h = halfCycle(v); for (let f = f0 + 1; f <= f1; f++) if (Math.floor(d(f) / h) > Math.floor(d(f - 1) / h)) out.push(f); return out; };
const STEPS_IN = landings((f) => Math.max(0, dA(f)), VA, 0, RACK);
const STEPS_ON = landings((f) => Math.min(dB(f), LB), VA, GO, GOLD);
const STEPS_OUT = landings((f) => Math.min((V_OUT * (f - OUT)) / FPS, lenOf([EDGE_XZ, LIP_XZ])), V_OUT, OUT, FAN);
const L_STAIR = lenOf([SHOVED_XZ, STEP0_XZ, FOOT_XZ]), L_PASS = lenOf(PASSAGE_XZ);
/** the frame she is at the foot of the stairs, and the frame she is gone round the corner of the passage */
export const AT_FOOT = DOWN_FROM + Math.ceil((L_STAIR / V_DOWN) * FPS);
const GONE = AT_FOOT + Math.ceil((lenOf(PASSAGE_XZ.slice(0, 3)) / V_PASS) * FPS);
const STEPS_DOWN = [
  ...landings((f) => Math.min((V_DOWN * (f - DOWN_FROM)) / FPS, L_STAIR), V_DOWN, DOWN_FROM, AT_FOOT),
  ...landings((f) => Math.min((V_PASS * (f - AT_FOOT)) / FPS, L_PASS), V_PASS, AT_FOOT, GONE + 8),
];

// ------------------------------------------------------------------------------------------------------ the pack's bulbs
/** the pack: who, where they stand round her at the stair top (the approved gold still's marks), where they run in from,
 *  how many frames after GOLD they set off, and where they stand round her at the kerb when the wave has carried there */
export const PACK: { who: string; mark: [number, number]; from: [number, number]; lag: number; ring: [number, number]; via?: [number, number][]; wait?: number }[] = [
  { who: "pressShoot", mark: [0.5, 1.75], from: [-0.1, 7.2], lag: 0, ring: [1.3, 3.0] },
  { who: "press1", mark: [2.55, 2.0], from: [3.0, 7.0], lag: 4, ring: [1.95, 3.55] },             // (clear of the kerb's lamp post)
  { who: "press2", mark: [0.3, 0.25], from: [-3.0, 1.2], lag: 12, ring: [1.25, 2.05] },
  { who: "pressShoot", mark: [2.8, 0.35], from: [5.2, 1.4], lag: 16, ring: [3.1, 2.8] },
  { who: "pressShoot", mark: [0.8, -0.85], from: [-1.6, -2.6], lag: 22, ring: [2.8, 1.55], via: [[0.72, 1.2]], wait: 12 },   // (round the front of the stairs, not across them, and behind her once she has gone by)
  { who: "press2", mark: [0.95, -2.1], from: [-2.2, -2.9], lag: 28, ring: [2.05, 1.45], via: [[0.62, -1.3], [0.62, 1.15]], wait: 22 },
  { who: "pressShoot", mark: [2.05, -2.2], from: [1.75, -2.75], lag: 34, ring: [3.25, 2.05] },
];
export const V_PACK = 3.1;
/** a deterministic 0..1 from two integers */
export const hash01 = (i: number, k = 0) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 0.37) * 43758.5453; return x - Math.floor(x); };
/** the frames press man i's bulb fires on: again every 0.8 to 2.1 s from `from` */
const firesOf = (i: number, from: number, to: number) => { const out: number[] = []; let t = from + Math.floor(hash01(i, 1) * 26), n = 0; while (t <= to) { out.push(t); t += 24 + Math.floor(hash01(i, ++n + 7) * 40); } return out; };
/** which frame (0..4) of a flash press man i is on at frame f, or -1 */
export const flashOf = (i: number, f: number, from: number) => { for (const t of firesOf(i, from, f)) if (f - t < 5) return f - t; return -1; };
/** the frame press man i has run in and stands (his bulb fires only from then on) */
export const arrivedAt = (i: number) => GOLD + PACK[i].lag + Math.ceil((Math.hypot(PACK[i].mark[0] - PACK[i].from[0], PACK[i].mark[1] - PACK[i].from[1]) / V_PACK) * FPS);
/** every bulb of the pack that is seen: [frame, press man], until the gold has drained */
const FLASHES: [number, number][] = PACK.flatMap((_, i) => firesOf(i, GOLD + 4, DRAIN1 + 30).filter((t) => t >= arrivedAt(i)).map((t) => [t, i] as [number, number])).sort((x, y) => x[0] - y[0]);
/** the bulbs that go off into our lens (the whole frame whites out): the switch itself, one more on her new face, the
 *  bulb before her card, three in the wave (she is gone in the last) */
const BURSTS = [GOLD, GOLD + 12, SNAP, WAVE + 7, a09 + 27, LOST - 2];
/** the lens is shoved (the picture shakes) */
const SHOVES = [WAVE + 6, a09 + 26, LOST, ...JOSTLE];

export const BA = {
  S, e01, a02, nobody, e02, a03, a04, papers, e04, a05, doI, e05, a06, e06, a07, e07, a08, hello, e08, a09, e09, a10, e10, a10b, e10b, a11, T0, T1, CARD,
  RACK, UP, VENDOR, COVER, DOWN, GO, BUMP, TOP, TURN, TURNED, OFF, SMILE, UNTIE, BREATH, GOLD, PULL, WINK, SNAP, WAVE, INTO, LOST, OUT, FAN, BACK, SHRUG, DESC,
  PUSH, THROUGH, JOSTLE, AT_FOOT, GONE,
  DRAIN0, DRAIN1, BEAT, COUNT, LIT, STEPS_IN, STEPS_ON, STEPS_OUT, STEPS_DOWN, FLASHES, BURSTS, SHOVES,
};
