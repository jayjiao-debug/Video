// SCENE D's beats, in frames, worked out from the voice timing alone (no world, no rig: the sound's cue maker reads the
// same numbers, scripts/monroe/sound/beats.ts).
import { seg, line, CARDS } from "../story";
import { cap, capWord } from "../captions";

const wordAt = (id: string, word: string) => capWord(id, word).from;
const startOf = (id: string) => cap(id, 0).from;
const endOf = (id: string) => line(id).to;

const S = seg("D");
const d01 = startOf("D01"), e01 = endOf("D01");
const d02 = startOf("D02"), e02 = endOf("D02");
const d03 = startOf("D03"), ginger = wordAt("D03", "Ginger"), e03 = endOf("D03");
const d04 = startOf("D04"), stingy = wordAt("D04", "stingy"), baby = wordAt("D04", "baby"), e04 = endOf("D04");
const C = CARDS.find((c) => c.id === "D04")!;
/** the 真事 stamp: from the card's first frame to the end of the scene */
const CARD = { from: C.from, to: Math.min(C.to, S.to) };

/** the hall comes out of the white of the door: we are up on a chair against the back wall, over the heads */
const OPEN = S.from + 8;
/** the whisper: we lean in */
const HUSH = d01 - 6, HUSHED = e01 + 4;
/** down off the chair and along the side aisle to the front (the dark of the crowd's backs) */
const DUCK = e01 + 9, FRONT = DUCK + 5;
/** she comes round behind the flat, through its door (DOORWAY: she is in it), to her mark; the suitcase drops (THUD) */
const ENTER = d02 - 86, DOORWAY = ENTER + 22, MARK = ENTER + 74, THUD = MARK + 5;
/** her feet on the boards as she comes in */
const INSTEPS = [0, 1, 2, 3, 4, 5].map((i) => DOORWAY + 2 + i * 9);
/** "Gi—": it sticks; a chair creaks; somebody breathes out through their nose */
const STUCK = e02 + 2, CREAK = e02 + 10, NOSE = e02 + 22;
/** it begins: the breath, her hand to the knot; gold at the edges of the frame; the sticks count her in: one, two — */
const BEGIN = e02 + 30, ONE = BEGIN + 12, TWO = ONE + 15;
/** she shuts her eyes; the smallest shake of the head; the gold drains; the sticks stop. Two full seconds of nothing. */
const STOP = TWO + 9, DRAINED = STOP + 12, OPENS = d03 - 14;
/** the one slow push: she goes to the table, sits, drinks, talks (no words of ours) */
const PUSH = e04 + 4, TOCHAIR = e04 + 8, SITS = TOCHAIR + 24, SAT = SITS + 12;
const GLASS = SAT + 6, SIP = GLASS + 10, SIPPED = SIP + 18, DOWN = SIPPED + 10, TALKS = DOWN + 4, TALKED = CARD.from - 62;
/** it is over. Nothing. Her eyes find ours. One clap; another; then the whole room */
const OURS = CARD.from - 46, CLAP1 = CARD.from - 31, CLAP2 = CARD.from - 17, ROOM = CARD.from - 5;
/** time passes: black */
const BLACK = S.to - 7;

export const BD = {
  S, d01, e01, d02, e02, d03, ginger, e03, d04, stingy, baby, e04, CARD,
  OPEN, HUSH, HUSHED, DUCK, FRONT, ENTER, DOORWAY, MARK, THUD, INSTEPS, STUCK, CREAK, NOSE, BEGIN, ONE, TWO, STOP, DRAINED, OPENS,
  PUSH, TOCHAIR, SITS, SAT, GLASS, SIP, SIPPED, DOWN, TALKS, TALKED, OURS, CLAP1, CLAP2, ROOM, BLACK,
};
