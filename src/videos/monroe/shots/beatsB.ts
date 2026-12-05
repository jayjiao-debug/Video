// SCENE B's beats, in frames, worked out from the voice timing alone (no world, no rig: the sound's cue maker reads the
// same numbers, scripts/monroe/sound/beats.ts, so a sound that belongs to a thing seen lands on the thing).
import { seg, line } from "../story";
import { cap, capWord } from "../captions";

const wordAt = (id: string, word: string) => capWord(id, word).from;
const startOf = (id: string) => cap(id, 0).from;
const endOf = (id: string) => line(id).to;

const S = seg("B");
const b01 = startOf("B01"), e01 = endOf("B01");
const b02 = startOf("B02"), e02 = endOf("B02");
const b03 = startOf("B03"), e03 = endOf("B03");
const b04 = startOf("B04"), e04 = endOf("B04");
const b05 = startOf("B05"), e05 = endOf("B05");
const b06 = startOf("B06"), e06 = endOf("B06");
const b07 = startOf("B07"), e07 = endOf("B07");
const b08 = startOf("B08"), e08 = endOf("B08");
const b09 = startOf("B09"), dumb = wordAt("B09", "dumb"), betcha = wordAt("B09", "betcha"), e09 = endOf("B09");
const b10 = startOf("B10"), funny = wordAt("B10", "funny"), e10 = endOf("B10");
const b11 = startOf("B11"), e11 = endOf("B11");
const b12 = startOf("B12"), itsHer = wordAt("B12", "it's"), e12 = endOf("B12");
const b13 = startOf("B13"), e13 = endOf("B13");
const b14 = startOf("B14"), e14 = endOf("B14");

/** we jam in as the doors slam; the lens runs down the bench of commuters and finds her in the corner */
const DOORS = S.from + 2, FOUND = S.from + 30;
/** she sees us; she turns away, to the window */
const SEES = b01 - 24, AWAY = b01 - 14, TURNED = AWAY + 10;
/** "A man.": the lens pushes in, greedy */
const PUSH = e03 + 3;
/** 「……写《安娜·克里斯蒂》那个？」: she turns round to us; the glasses come off */
const ROUND = e06 + 5, FACING = ROUND + 10, OFF = e06 + 20;
/** she almost smiles; right then the man beside her snaps a tabloid open */
const ALMOST = e08 + 4, SNAP = b09 - 22;
/** he drops the paper to show her, nudges her; the lens goes up from the page to the two faces */
const SHOWS = dumb - 14, NUDGE = dumb - 4, TWO = SHOWS + 2;
/** she looks at her own face on the page; he goes back to his paper */
const BACK = e10 + 8;
/** the reporter leans in, low */
const LEAN = b11 - 8;
/** she looks at her reflection in the black window; the lens goes along her look */
const MIRROR = e13 + 5;
/** the brakes scream; the glasses go back on; she is already going */
const BRAKE = e14 + 6, ON = BRAKE + 6, GOES = BRAKE + 11;

export const BB = {
  S, b01, e01, b02, e02, b03, e03, b04, e04, b05, e05, b06, e06, b07, e07, b08, e08, b09, dumb, betcha, e09, b10, funny, e10, b11, e11, b12, itsHer, e12, b13, e13, b14, e14,
  DOORS, FOUND, SEES, AWAY, TURNED, PUSH, ROUND, FACING, OFF, ALMOST, SNAP, SHOWS, NUDGE, TWO, BACK, LEAN, MIRROR, BRAKE, ON, GOES,
};
