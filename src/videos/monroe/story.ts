// THE STORY of 采访玛丽莲·梦露的一天 (film "monroe", the short cut v10 of 5 Dec 2026: scripts/monroe/voice/make_lines.py):
// the timeline over the generated voice.ts / captions.ts (python3 scripts/kit/day/gen_timing.py --film monroe
// [--placeholder | <voice_timing.json>]) through the kit's day engine (src/kit/day/README.md). Shots never copy a number.
// One day in New York, Friday 17 February 1956: the street, the subway, the stairs, the room, the steps at night.
import * as VOICE from "./voice";
import { cap, capWord, lineNum, type CaptionGroup } from "./captions";
import { L } from "../../kit/film/lang";
import { makeTimeline, makeLens } from "../../kit/day/timeline";
import type { DayPose, DaySegment } from "../../kit/day/types";
import type { World } from "./world";
import { PLACES, type Place } from "./places";

export type Speaker = VOICE.Speaker;
export type SceneId = "A" | "B" | "C" | "D" | "E";
export type { Place };
export { PLACES };
export const FPS = 30;
export const W = 1080, H = 1920;
export const { lensTan, lensFov } = makeLens(H);
/** a shot's pose. gold 0..1 = how much of the "Marilyn" light is on this frame (the film's layers read it: the grain
 *  and the grey of the intro go, the glints come) */
export type Pose = DayPose<{ gold?: number; grey?: number }>;
export type Segment = DaySegment<World, Pose>;

/** minutes from 00:00 of each scene's first frame (the battery runs on it; no digits on screen: no source gives the hours) */
export const CLOCK_MIN: Record<SceneId, number> = { A: 10 * 60 + 20, B: 10 * 60 + 35, C: 10 * 60 + 50, D: 11 * 60 + 10, E: 18 * 60 + 10 };
export const T = makeTimeline<Speaker, SceneId, Place, CaptionGroup, Pose>({
  voice: VOICE, captions: { cap, capWord, lineNum }, L, fps: FPS,
  what: {
    A: "the cold open: three blocks behind her, the newsstand, the turn at the subway stairs, GOLD, the title on the marquee, her card, the smoke screen",
    B: "the train: a man, Eugene O'Neill; the tabloid; it isn't me he's laughing at",
    C: "the door and the stairs: one line gone, the fed line, ten years of pictures, I go up",
    D: "the room that never applauds: the stutter, the scene, the applause, the seal",
    E: "the steps at night: the flash that never fired, the pack, look it up, the last card",
  },
  clock: { min: CLOCK_MIN, digits: { A: false, B: false, C: false, D: false, E: false } },
});
export const {
  SCENES, SCENE, SCENE_STAMP, SCENE_TIME, LINES, line, lineId, lineAt, lineNo, QUOTES, quote, TOTAL, SEGMENTS, segmentAt, seg,
  CARDS, cardAt, card, TITLE_BLOCK, registerHud, huds,
} = T;
