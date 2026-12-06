// THE HUD of 采访玛丽莲·梦露的一天: the kit's subtitles and her camera's recording UI, made for this film's timeline.
// She speaks English: her lines show the Chinese large with her own words small beneath; the reporter's Chinese alone.
import { makeCaption } from "../../kit/day/hud/caption";
import { makeVlog } from "../../kit/day/hud/vlog";
import { HC } from "../../kit/day/hud/style";
import { CAPTIONS, captionAt, captionRuns, TRAILING_PUNCT } from "./captions";
import { FPS, SCENES, SCENE_STAMP, SEGMENTS, segmentAt, CLOCK_MIN, type Speaker } from "./story";
import { EN } from "../../kit/film/lang";
import { BE } from "./shots/beatsE";

/** each speaker's subtitle colour: the reporter's warm white; her own a pale gold; the street's voices cool whites */
export const SPEAKER_COL: Record<Speaker, string> = { ji: HC.warm, je: HC.warm, mm: "#ffe6a8", pa: "#e4ecf6", pb: "#e4ecf6", p1: "#e4ecf6", p2: "#e4ecf6", p3: "#e4ecf6", fa: "#e4ecf6", tm: "#e4ecf6", up: "#e4ecf6" };
export const CAP = makeCaption({ captions: CAPTIONS, captionAt, captionRuns, trailingPunct: TRAILING_PUNCT, speakerCol: SPEAKER_COL });
export const VLOG = makeVlog({
  fps: FPS, scenes: SCENES, stamp: SCENE_STAMP!, segments: SEGMENTS, segmentAt, en: EN, offAt: BE.OFF,
  battery: { min0: CLOCK_MIN.A, pct0: 84, min1: CLOCK_MIN.E, pct1: 23, drain: 2, lastDrain: 4 },
});
export const { Caption } = CAP;
export const { VlogHud } = VLOG;
