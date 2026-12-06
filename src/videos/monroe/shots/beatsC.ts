// SCENE C's beats, in frames, worked out from the voice timing alone (no world, no rig: the sound's cue maker reads the
// same numbers, scripts/monroe/sound/beats.ts).
import { seg, line } from "../story";
import { cap, capWord } from "../captions";

const wordAt = (id: string, word: string) => capWord(id, word).from;
const startOf = (id: string) => cap(id, 0).from;
const endOf = (id: string) => line(id).to;

const S = seg("C");
const c01 = startOf("C01"), e01 = endOf("C01");
// (round 1 note 13: the stutter is a take of its own: three tries, "G… g-gi… gi—")
const c02 = startOf("C02"), stuck = wordAt("C02", "g-gi"), stuck2 = wordAt("C02", "gi—"), e02 = endOf("C02");
const c03 = startOf("C03"), whiskey = wordAt("C03", "whiskey"), e03 = endOf("C03");
const c04 = startOf("C04"), e04 = endOf("C04");
const c05 = startOf("C05"), e05 = endOf("C05");
const c06 = startOf("C06"), e06 = endOf("C06");
const c07 = startOf("C07"), listened = wordAt("C07", "listened"), e07 = endOf("C07");
// (round 1 note 14: a voice upstairs calls the next name down the stairwell: her own, the one she was born with)
const c07b = startOf("C07b"), normaCall = wordAt("C07b", "Norma"), e07b = endOf("C07b");
const c08 = startOf("C08"), love = wordAt("C08", "全"), e08 = endOf("C08");
const c09 = startOf("C09"), e09 = endOf("C09");
const c10 = startOf("C10"), norma = wordAt("C10", "Norma"), e10 = endOf("C10");
const c11 = startOf("C11"), e11 = endOf("C11");
const c12 = startOf("C12"), norma2 = wordAt("C12", "Norma"), e12 = endOf("C12");
const c13 = startOf("C13"), here = wordAt("C13", "here"), iGo = wordAt("C13", "I"), e13 = endOf("C13");

/** the whip lands on the church front: just a door, and she is going up its steps; we rush in after her through the
 *  dark of the doorway */
const RUSH = S.from + 18, DARK = S.from + 26, INSIDE = S.from + 28;
/** inside: she signs the sheet; lets go; walks to the stairs and up two steps (her feet on the wood: STEPS); turns and
 *  sits down on the third */
const SIGNED = S.from + 60, CLIMB = SIGNED + 2, SITS = CLIMB + 28, SAT = SITS + 16;
const STEPS = [CLIMB + 4, CLIMB + 12, CLIMB + 19, CLIMB + 26];
/** the glasses come off, for the last time, and go into her pocket */
const OFF = SAT + 4, POCKET = OFF + 14;
/** it won't come: her knuckles go to her mouth; the fed line; her head comes up, slowly */
const KNUCK = e02 + 4, LIFT = whiskey + 6, UNKNUCK = LIFT + 18;
/** it won't come: we go to her, quietly, and sit two steps below her; the line is fed from there */
const COME = KNUCK + 6, THERE = c03 - 6;
/** she has sat down and the glasses are off: we lean in a little (round 1 note 12), before the big move to her */
const LEAN = OFF + 2, LEANT = LEAN + 44;
/** the door at the top of the stairs opens on the room's noise (DOOR: chairs, voices, a bar of light down the flight);
 *  she looks up at it (we glance up the stairs with her); the voice calls her number and her name; the door shuts
 *  (SHUT) and she comes back to us */
const DOOR = e07 + 8, SCRAPE = DOOR, UPLOOK = DOOR + 6, SHUT = e07b + 6, DOWNLOOK = e07b + 12;
/** she looks at her hands */
const HANDS = e09 + 6;
/** she stands; wipes her palms on her coat */
const STAND = e12 + 10, STOOD = STAND + 16, WIPE = STOOD + 2;
/** "I go up.", to us; then she turns and climbs toward the light (her feet: UPSTEPS); the white of the door takes the frame */
const GOUP = e13 - 6, UPSTEPS = [0, 1, 2, 3].map((i) => GOUP + 12 + i * 7), WHITE = S.to - 9;

export const BC = {
  S, c01, e01, c02, stuck, stuck2, e02, c03, whiskey, e03, c04, e04, c05, e05, c06, e06, c07, listened, e07, c07b, normaCall, e07b, c08, love, e08, c09, e09, c10, norma, e10, c11, e11, c12, norma2, e12, c13, here, iGo, e13,
  RUSH, DARK, INSIDE, SIGNED, CLIMB, SITS, SAT, STEPS, OFF, POCKET, LEAN, LEANT, KNUCK, LIFT, UNKNUCK, COME, THERE, DOOR, SCRAPE, UPLOOK, SHUT, DOWNLOOK, HANDS, STAND, STOOD, WIPE, GOUP, UPSTEPS, WHITE,
};
