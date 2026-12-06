// SCENE E's beats, in frames, worked out from the voice timing alone (no world, no rig: the sound's cue maker reads the
// same numbers, scripts/monroe/sound/beats.ts).
import { seg, line, CARDS, FPS } from "../story";
import { cap, capWord } from "../captions";

const wordAt = (id: string, word: string) => capWord(id, word).from;
const startOf = (id: string) => cap(id, 0).from;
const endOf = (id: string) => line(id).to;
/** the frame a line's voice starts on (a breath before its first word) */
const voiceOf = (id: string) => line(id).from;

const S = seg("E");
// (E10 and E11 were cut after the owner's round 1 notes: 「今天，我拍到的是真正的你。」 runs into her laugh)
const IDS = ["E01", "E02", "E03", "E04", "E05", "E06", "E07", "E08", "E09", "E12", "E13", "E14", "E15", "E16", "E17", "E18", "E19"];
const [e01, e02, e03, e04, e05, e06, e07, e08, e09, e12, e13, e14, e15, e16, e17, e18, e19] = IDS.map(startOf);
const [x01, x02, x03, x04, x05, x06, x07, x08, x09, x12, x13, x14, x15, x16, x17, x18, x19] = IDS.map(endOf);
const flashbulb = wordAt("E05", "flashbulb"), come = wordAt("E06", "Come"), giveHer = wordAt("E06", "her"), front = wordAt("E06", "front");
const well = wordAt("E12", "Well"), sell = wordAt("E12", "sell");
/** 「今天，我拍到的是真正的你。」: the words that land on her */
const today = wordAt("E09", "今"), real = wordAt("E09", "真");
const now = wordAt("E14", "Now"), watch = wordAt("E14", "watch"), im = wordAt("E14", "I'm"), want = wordAt("E14", "want");
const eugene = wordAt("E16", "Eugene"), oneill = wordAt("E16", "O'Neill"), look = wordAt("E18", "Look"), up = wordAt("E18", "up");
const C = CARDS.find((c) => c.id === "E19")!;
/** the two closing lines, over the photograph */
const CARD = { from: C.from, to: C.to };

// ---------------------------------------------------------------------------------------------- the steps, at night
/** out of the black: the church steps; we come up to the foot of them and stop */
const IN = S.from + 10, ARRIVE = e01 - 8;
/** the back of her hand across her eyes: once, and again */
const WIPE = S.from + 22, WIPE2 = WIPE + 16, WIPED = WIPE2 + 14;   // (round 1 note 23: the sweat on her temple is seen first, then she wipes)
/** "…nobody in the room dared to breathe": she takes it in; a long breath out, a cloud in the cold; then she looks at
 *  our camera as if for the first time */
const TAKES = x04 + 4, SIGH = x04 + 12, SEES = e05 - 12;
/** she gets up as the line ends (onto the step below the one she sat on); both palms down her face, done before the
 *  breath of "Come on." */
const STAND = x05 - 2, STOOD = STAND + 11, FACEWIPE = STOOD + 1, FACEWIPED = voiceOf("E06") - 1;
/** "That's a front page.": her hand goes up to the scarf on her head (round 1 note 25: to her head, not to her coat);
 *  「不用。」: it stops there; on 真正的你 it comes down */
const REACH = front + 4, HALT = e07 + 5, LOWER = real - 2, LOWERED = LOWER + 24;
/** she takes it in (TOUCHED: her eyes go down to her own coat, and come back); and laughs: a real one. The smile is
 *  there a breath before the laugh is heard (the take opens with it) */
const TOUCHED = x09 + 3, LAUGH = voiceOf("E12") - 5, LAUGHED = well - 2;

// ---------------------------------------------------------------------------------------------- the pack
/** white light at the end of the street: it flickers on her; her eyes go past us; we turn (a whip, settled TURNED);
 *  "There she is! Marilyn!"; we turn back (settled BACK); she looks at them, then at us */
const FLICKER = x12 + 8, HEARS = FLICKER + 9, TURN = e13 - 14, TURNED = TURN + 10, TURNBACK = x13 + 2, BACK = TURNBACK + 10, TOUS = e14 - 9;
/** the pack's own clock: it comes round the corner on COMES and is round the foot of the steps by HERE (the bulbs go
 *  on the whole way) */
const COMES = TURN - 6, HERE = x14 + 22;
/** white light at the end of the street, before any of them is seen (far bulbs: on her face, on the wall) */
const FLICKS = [FLICKER + 1, FLICKER + 10, FLICKER + 17, TURN + 12, TURN + 19];
/** "Now watch. This time, I'm going because I want to." Then: we step back (all of her, the steps); the breath, her
 *  hand at the knot; the sticks count her in: one, two; GOLD: the scarf is off, and the whole theme comes in */
const GOLD = x14 + 38, TWO = GOLD - 15, ONE = GOLD - 30, BREATH = GOLD - 33, UNTIE = GOLD - 27, STEPBACK = x14 + 3, STEPPED = STEPBACK + 18;
/** she comes down the steps into them (FOOT: she is on the pavement); they shout; she answers */
const DOWN = GOLD + 16, FOOT = DOWN + 30;
/** "Who? What studio's he with?!": she walks on, through them, along the pavement; "Look it up." as she comes by us
 *  (PASS: she is level with us) */
const GOES = e18 - 30, PASS = GOES + 70;
/** behind her, one of them is left standing beside us: "O… apostrophe… how d'you spell that?" */
const SPELL = e19 - 10;
/** deep in the white light she looks back at us over her shoulder: the crooked smile from the steps */
const GLANCE = x19 + 2, SMILE = GLANCE + 9;
/** our flash fires. Once. The frame the photograph is (FREEZE: the picture stops on it); the closing card; the camera
 *  switches off */
const FLASH = CARD.from - 9, FREEZE = FLASH + 4, PRINT = FREEZE + 3, OFF = Math.max(CARD.to + 2, S.to - 22);
/** the closing slip's own clock, in frames after the card's first frame: its lines come on one after another (what
 *  happened next; who wrote it; the quote's two rows), then the pencil goes under the last words */
const SLIP = [4, 52, 104, 118], PENCIL = 136;

/** the frames a bulb of the pack goes off on, from its own clock: bulb i fires again every 0.7 to 1.9 s */
const hash01 = (i: number, k = 0) => { const x = Math.sin(i * 12.9898 + k * 78.233 + 0.37) * 43758.5453; return x - Math.floor(x); };
const firesOf = (i: number, from: number, to: number) => { const out: number[] = []; let t = from + Math.floor(hash01(i, 1) * 24), n = 0; while (t <= to) { out.push(t); t += 21 + Math.floor(hash01(i, ++n + 7) * 36); } return out; };
/** which frame (0..4) of a flash bulb i is on at frame f, or -1 */
const flashOf = (i: number, f: number, from: number) => { for (const t of firesOf(i, from, f)) if (f - t < 5) return f - t; return -1; };
/** every bulb seen or felt, for the sound: [frame, bulb] (the pack's seven and the corner's five) */
const N_PACK = 6, N_CORNER = 5;
const BULBS: [number, number][] = [...Array(N_PACK + N_CORNER).keys()].flatMap((i) => firesOf(i, i < N_PACK ? COMES + 8 : GOLD + 6, FLASH - 10).map((t) => [t, i] as [number, number])).sort((a, b) => a[0] - b[0]);

export const BE = {
  S, FPS, CARD,
  e01, e02, e03, e04, e05, e06, e07, e08, e09, e12, e13, e14, e15, e16, e17, e18, e19,
  x01, x02, x03, x04, x05, x06, x07, x08, x09, x12, x13, x14, x15, x16, x17, x18, x19,
  flashbulb, come, giveHer, front, well, sell, today, real, now, watch, im, want, eugene, oneill, look, up,
  IN, ARRIVE, WIPE, WIPE2, WIPED, TAKES, SIGH, SEES, STAND, STOOD, FACEWIPE, FACEWIPED, REACH, HALT, LOWER, LOWERED, TOUCHED, LAUGH, LAUGHED,
  FLICKER, HEARS, TURN, TURNED, TURNBACK, BACK, TOUS, COMES, HERE, GOLD, ONE, TWO, BREATH, UNTIE, STEPBACK, STEPPED, DOWN, FOOT, GOES, PASS, SPELL,
  GLANCE, SMILE, FLASH, FREEZE, PRINT, OFF, SLIP, PENCIL, N_PACK, N_CORNER, BULBS, FLICKS, flashOf, hash01,
};
