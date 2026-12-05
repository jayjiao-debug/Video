// THE WORLD of the thank-you film: one place (the desk at the window), built once per page. The camera comes from the
// compositor's track (camtrack.ts), so the 3D picture and the keychains laid on top afterwards share one lens.
import * as THREE from "three";
import type { ShellWorld } from "../../kit/day/film";
import type { DayPose, PlaceLook } from "../../kit/day/types";
import { BAKED_LIGHT } from "../../kit/day/sets";
import type { CastLight } from "../group/kit/cast";
import { buildPlace } from "./set";
import { FPS } from "./story";

const LOOK: PlaceLook = {
  bg: "#0b1022",
  ao: { aoRadius: 0.18, distanceFalloff: 1.0, intensity: 1.4, color: "#140e14" },
  cast: { ...BAKED_LIGHT } as unknown as CastLight,
  fill: { frame: "world", stops: [[-90, [0.1, 0.09, 0.09]], [0, [0.2, 0.18, 0.18]], [90, [0.3, 0.3, 0.36]]], boxes: [] },
  bloom: 0.55,
};

export class World implements ShellWorld<DayPose> {
  root = new THREE.Group();
  place = "room";
  private P = buildPlace();
  constructor(readonly gl: THREE.WebGLRenderer, readonly camera: THREE.PerspectiveCamera) {
    gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap;
    this.root.add(this.P.group);
  }
  look() { return LOOK; }
  beginFrame(f: number) { this.P.animate(f / FPS); }
  endFrame(P: DayPose) {
    const c = this.camera, k = P.camera;
    const pos = k.pos as [number, number, number], look = k.look as [number, number, number];
    c.up.set(0, 1, 0); c.position.set(pos[0], pos[1], pos[2]); c.lookAt(look[0], look[1], look[2]);
    if (k.roll) c.rotateZ(k.roll);
    c.fov = k.fov; c.near = 0.01; c.far = 400; c.aspect = 1080 / 1920; c.updateProjectionMatrix();
  }
}
