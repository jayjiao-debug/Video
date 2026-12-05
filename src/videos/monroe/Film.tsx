// 采访玛丽莲·梦露的一天: the composition. The kit's film shell (src/kit/day/film.tsx) with this film's World, its five
// scenes and its layers: the picture; the HUD = her camera's REC display; each shot's own overlays; the subtitles.
import React from "react";
import { makeDayFilm } from "../../kit/day/film";
import { PhoneMask } from "../../kit/day/hud/phone";
import { W, H, TOTAL, SEGMENTS, lineNo, huds } from "./story";
import { World } from "./world";
import { Caption, VlogHud } from "./hud";
import { SEG as SEG_A } from "./shots/segA";
import { SEG as SEG_B } from "./shots/segB";
import { SEG as SEG_C } from "./shots/segC";
import { SEG as SEG_D } from "./shots/segD";
import { SEG as SEG_E } from "./shots/segE";

export const MONROE_FRAMES = TOTAL;
export const SEGS = [SEG_A, SEG_B, SEG_C, SEG_D, SEG_E];
export const MonroeFilm = makeDayFilm({
  name: "monroe", W, H, timeline: SEGMENTS, segments: SEGS,
  makeWorld: (gl, cam) => new World(gl, cam), lineNo,
  layers: {
    hud: (c) => <>
      <VlogHud f={c.f} rec={c.P!.rec} cards={c.P!.cards} />
      {huds().map((x) => <React.Fragment key={x.name}>{x.draw(c.h, c.P!)}</React.Fragment>)}
    </>,
    subtitles: (c) => (c.P && c.P.captions !== false && !c.nocap ? <Caption f={c.f} /> : null),
    mask: () => <PhoneMask />,
  },
});
