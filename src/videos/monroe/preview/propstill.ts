// PROP STILLS of 采访玛丽莲·梦露的一天 (prop sheet 14): one hero prop on a plain cream ground, a 3/4 camera fitted to it.
//   bash work/monroe/tools/rstill.sh src/videos/monroe/preview/propstill.ts <out dir> --pick 0 --size 540x540 --opts '{"prop":"sg1"}'
import * as THREE from "three";
import { preview } from "../../wanbi/preview/common";
import { lightRig } from "../../../kit/sets/okit";
import { makeK, child, FILL_DAY, type K } from "../sets/kit";
import * as P from "../sets/props";
import { drone } from "../sets/props";

const PROPS: Record<string, (k: K) => void> = {
  sg1: (k) => P.speedGraphic(child(k, [0, 0.3, 0], 0.5, 2.2), { bulbs: 1, bulb: "clear" }),
  sg1fire: (k) => P.speedGraphic(child(k, [0, 0.3, 0], 0.5, 2.2), { bulbs: 1, bulb: "clear", firing: true }),
  sgFan: (k) => P.speedGraphic(child(k, [0, 0.3, 0], 0.5, 2.2), { bulbs: "fan" }),
  bulbs: (k) => { P.flashbulb(k, "clear", [-0.22, 0, 0], 1.6); P.flashbulb(k, "blue", [0, 0, 0], 1.6); P.flashbulb(k, "spent", [0.22, 0, 0], 1.6); },
  strobe: (k) => P.strobe(child(k, [0, 0.35, 0], 0.4, 1.6)),
  spray: (k) => { P.sprayGun(child(k, [0, 0.4, 0], 0.4, 1.6), true); P.paintCan(child(k, [0.5, 0, -0.2], 0, 1.4), "#e3b743"); },
  drone: (k) => { drone(child(k, [0, 0, 0], 0.5), [0, 0.1, 0], { wings: true }); },
  chalk: (k) => P.chalkboard(child(k, [0, 0.6, 0], 0.25), 1.6, 1.0),
  mirrorOff: (k) => P.bulbMirror(child(k, [0, 0, 0], 0.35), false),
  mirrorOn: (k) => P.bulbMirror(child(k, [0, 0, 0], 0.35), true),
  parkaMic: (k) => { P.parka(child(k, [-0.35, 0.95, 0], 0.4, 1.0)); P.standMic(child(k, [0.4, 0, 0], 0.3), 1.0); },
  phone: (k) => P.phone(child(k, [0, 0, 0], 0.5, 1.8)),
  contract: (k) => P.contract(child(k, [0, 0, 0], 0.4, 1.6)),
  mics: (k) => P.PRESS_PLATES.forEach(([l, c], i) => P.pressMic(child(k, [-0.5 + i * 0.25, 0, (i % 2) * 0.1], 0, 1.2), l, c)),
  book: (k) => { P.book(child(k, [0.05, 0, 0], -0.5, 1.6)); P.book(child(k, [-0.35, 0, 0.2], 0.3, 1.6), false); },
  reel: (k) => P.reelToReel(child(k, [0, 0, 0], 0.4, 1.4)),
  tile: (k) => P.doorTile(child(k, [0, 0.3, 0], 0.3, 1.6)),
  scarf: (k) => P.scarfAndGlasses(child(k, [0, 0, 0], 0.3, 1.4)),
  marqOff: (k) => P.marquee(child(k, [0, 0.4, 0], 0.15), "采访玛丽莲·梦露的一天", false, 2.6, 0.5),
  marqOn: (k) => P.marquee(child(k, [0, 0.4, 0], 0.15), "采访玛丽莲·梦露的一天", true, 2.6, 0.5),
  spentPile: (k) => P.spentPile(k, -0.4, 0.4, -0.3, 0.3, 26, 3),
};

preview({ w: 540, h: 540 }, (c) => {
  const o = c.opts, id: string = o.prop ?? "sg1";
  const g = new THREE.Group(); c.scene.add(g);
  const k = makeK(c.mats(FILL_DAY), "nj", "", g);
  const fn = PROPS[id]; if (!fn) throw new Error(`propstill: no prop ${id} (${Object.keys(PROPS).join(", ")})`);
  fn(k);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), c.mats(FILL_DAY).paint({ color: "#e9dcc0", roughness: 0.95 }));
  ground.receiveShadow = true; c.scene.add(ground);
  lightRig(c.scene, { dir: [-0.5, 0.8, 0.55], k: 1.9, col: "#fff4e4", at: [0, 0, 0], half: 3, hemi: ["#f2eee6", "#c9b89a", 1.2] });
  const box = new THREE.Box3().setFromObject(g), ctr = box.getCenter(new THREE.Vector3()), r = box.getSize(new THREE.Vector3()).length() / 2;
  const fov = 30, d = (r * 1.08) / Math.sin((fov * Math.PI) / 360), dir = new THREE.Vector3(o.dx ?? 0.35, o.dy ?? 0.42, 1).normalize();
  console.log(`QA: LOG prop ${id} r ${r.toFixed(2)}`);
  return { cam: { pos: ctr.clone().addScaledVector(dir, d).toArray() as [number, number, number], look: ctr.toArray() as [number, number, number], fov }, bg: "#e9dcc0", ao: { aoRadius: 0.3, distanceFalloff: 1, intensity: 1.2, color: "#3a2a1c" } };
});
