// THE THANK-YOU FILM's 3D picture: the kit's film shell (AO -> ink -> lens blur -> bloom -> tone -> grade) with this
// film's room. Muted and without HUD: the compositor lays the keychains, the HUD, the cards and the subtitles on top.
import { makeDayFilm } from "../../kit/day/film";
import type { DayPose } from "../../kit/day/types";
import { W, H, TOTAL } from "./story";
import { World } from "./world";
import { camAt } from "./camtrack";

export const THANKS_FRAMES = TOTAL;
const SEG = {
  id: "A", from: 0, to: TOTAL - 1,
  enter() {}, exit() {},
  pose(_w: World, f: number): DayPose {
    const c = camAt(f);
    return { camera: { pos: [c[0], c[1], c[2]], look: [c[3], c[4], c[5]], fov: c[6], roll: c[7] }, post: c[8] > 0 ? { dof: { focus: c[8], amount: c[9] } } : { dof: null } };
  },
};
export const ThanksFilm = makeDayFilm<World, DayPose>({
  name: "thanks", W, H, timeline: [{ id: "A", from: 0, to: TOTAL - 1 }], segments: [SEG],
  makeWorld: (gl, cam) => new World(gl, cam),
});
