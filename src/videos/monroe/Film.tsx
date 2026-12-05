// 采访玛丽莲·梦露的一天: the composition. The kit's film shell (src/kit/day/film.tsx) with this film's World, its five
// scenes and its layers: the picture; the HUD = her camera's REC display; each shot's own overlays; the subtitles.
import React from "react";
import { makeDayFilm } from "../../kit/day/film";
import { PhoneMask } from "../../kit/day/hud/phone";
import { W, H, TOTAL, SEGMENTS, lineNo, huds, CARDS, seg } from "./story";
import { World } from "./world";
import { Caption, VlogHud } from "./hud";
import { Finish, IntroCard, HushTag, TrueCard, SelfNote } from "./hud/skin";
import { Photograph, ClosingCard, PowerOff } from "./hud/ending";
import { BB } from "./shots/beatsB";
import { BE } from "./shots/beatsE";
import { SEG as SEG_A } from "./shots/segA";
import { SEG as SEG_B } from "./shots/segB";
import { SEG as SEG_C } from "./shots/segC";
import { SEG as SEG_D } from "./shots/segD";
import { SEG as SEG_E } from "./shots/segE";

export const MONROE_FRAMES = TOTAL;
/** her intro card (the lines file: the card of A08) */
const INTRO = CARDS.find((c) => c.id === "A08")!;
/** the true-story slip over the room's applause (the card of D04; it goes with the scene) */
const TRUE = CARDS.find((c) => c.id === "D04")!, TRUE_TO = Math.min(TRUE.to, seg("D").to);
/** the pencil's 本人 on the train: from "The dumb blonde…" to just before "Betcha…" */
export const SELF = { from: BB.dumb + 8, to: BB.betcha - 4 };
export const SEGS = [SEG_A, SEG_B, SEG_C, SEG_D, SEG_E];
export const MonroeFilm = makeDayFilm({
  name: "monroe", W, H, timeline: SEGMENTS, segments: SEGS,
  makeWorld: (gl, cam) => new World(gl, cam), lineNo,
  // the photograph: the world stops on the frame our flash took (hud/ending.tsx draws the flash, the print, the slip)
  hold: (f) => Math.min(f, BE.FREEZE),
  layers: {
    // the picture's finish (grain, a bulb's white, the gold glints, the whisper's dark edges) sits under her camera's
    // display; so do our one flash and the print the picture becomes
    under: (c) => (c.P ? <><Finish f={c.f} fx={c.P.fx} /><Photograph f={c.f} /></> : null),
    hud: (c) => <>
      <VlogHud f={c.f} rec={c.P!.rec} cards={c.P!.cards} />
      {c.P!.cards !== false ? <IntroCard f={c.f} from={INTRO.from} to={INTRO.to} zh={INTRO.zh} head={c.P!.fx?.head} /> : null}
      {c.P!.cards !== false ? <TrueCard f={c.f} from={TRUE.from} to={TRUE_TO} zh={TRUE.zh} /> : null}
      {c.P!.cards !== false ? <SelfNote f={c.f} from={SELF.from} to={SELF.to} word="本人" head={c.P!.fx?.head} /> : null}
      {c.P!.captions !== false && !c.nocap ? <HushTag f={c.f} k={c.P!.fx?.hush ?? 0} /> : null}
      {huds().map((x) => <React.Fragment key={x.name}>{x.draw(c.h, c.P!)}</React.Fragment>)}
    </>,
    over: (c) => (c.P && c.P.cards !== false && !c.noov ? <ClosingCard f={c.f} /> : null),
    subtitles: (c) => (c.P && c.P.captions !== false && !c.nocap ? <Caption f={c.f} /> : null),
    mask: () => <PhoneMask />,
    wrap: (f, children) => <PowerOff f={f}>{children}</PowerOff>,
  },
});
