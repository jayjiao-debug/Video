// A BLOCK-OUT SCENE: a place exactly as its approved still stages it (the SetDef's own her / others / camera), held for
// the whole scene with a breathing camera. The bring-up of a scene before its real shots are written, and the check
// that a place looks through the film engine as it did in the still.
import type { Segment, SceneId, Place } from "../story";
import { seg } from "../story";
import { handheld } from "../cam";
import { at3, setDef } from "../places";
import { stage, fig } from "./common";

export const blockout = (id: SceneId, place: Place, v: string, o: { gold?: number; flashes?: boolean } = {}): Segment => {
  const S = seg(id);
  return {
    id, from: S.from, to: S.to,
    enter() {}, exit() {},
    pose(w, f) {
      stage(w, place, { v, gold: o.gold, flashes: o.flashes });
      const D = setDef(place);
      const bg = stage(w, place, { v, gold: o.gold, flashes: o.flashes, her: D.her.at });
      fig(w, place, f, D.her, 0);
      (D.others ?? []).forEach((F, i) => fig(w, place, f, F, i + 1, {}, `o${i}`));
      const camera = handheld({ pos: at3(place, D.cam.pos), look: at3(place, D.cam.look), fov: D.cam.fov }, f, { mood: "calm" });
      return { camera, post: { bg }, slate: `${place}.${v}` };
    },
  };
};
