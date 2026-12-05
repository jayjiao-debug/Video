// HER EYES: the kit's camera moves for this film's frame and lens (src/kit/day/cam.ts). She is the camera. The cast is
// about 1.27 m tall (head centre 1.05 m) and the five places were framed and approved at their eye level, so her lens
// rides at 1.12 m: level with the people she films (a friend's height, never looking down on them).
import { makeCam } from "../../kit/day/cam";
import { FPS, W, H, lensTan } from "./story";

export const EYE = 1.12, FOV = 50;
export const CAM = makeCam({ fps: FPS, W, H, FOV, EYE, lensTan });
export const { keyCam, povCam, handheld, lensCam, punchIn, whip, follow, creep, lean, nudge, toScreen, whipSmear, duck, lower, dip, zoomBy, aimCam, aside } = CAM;
export type { CamKey } from "../../kit/day/cam";
