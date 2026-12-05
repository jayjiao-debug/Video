// THE WORLD of 采访玛丽莲·梦露的一天: the kit's DayWorld with this film's places, props and cast (src/kit/day/world.ts has
// the contract a shot may call: setPlace first, set.param, setCamera, actor, update, prop, project).
import type * as THREE from "three";
import { DayWorld } from "../../kit/day/world";
import { FPS, W, H, lensFov, type Place } from "./story";
import { buildSets, BAKED, type MonroeSet } from "./places";
import { buildProps, type Props, type Prop, type PropName } from "./props";
import { addPerson, type Person } from "./people";

export class World extends DayWorld<Place, Person, MonroeSet, Props, PropName, Prop> {
  constructor(gl: THREE.WebGLRenderer, camera: THREE.PerspectiveCamera) {
    super(gl, camera, { name: "monroe", fps: FPS, W, H, lensFov, buildSets, buildProps, addPerson, bakedLight: BAKED, firstPlace: "street" });
  }
  /** the figures' names (the checker, previews) */
  get figureNames() { return this.names; }
}
