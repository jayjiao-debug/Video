// THE PROPS of 采访玛丽莲·梦露的一天: loose things a shot puts somewhere for a frame (every prop is hidden at the start of
// every frame; a shot puts the ones it shows).
//   flash    a flashbulb going off: an additive glow that always faces the lens (scale = its size in metres, k = its strength 0..1)
import * as THREE from "three";
import type { Mats } from "../bt/pbr";
import { NOINK } from "../../kit/fx/ink";

export type PropName = "flash";
export type PutO = { yaw?: number; pitch?: number; roll?: number; scale?: number; k?: number };
export type Prop = { group: THREE.Group; put(at: THREE.Vector3 | [number, number, number], o?: PutO): Prop };

const glowTex = () => {
  const c = document.createElement("canvas"); c.width = c.height = 128;
  const g = c.getContext("2d", { willReadFrequently: true })!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,252,1)"); gr.addColorStop(0.22, "rgba(255,248,225,0.85)"); gr.addColorStop(0.55, "rgba(255,236,190,0.25)"); gr.addColorStop(1, "rgba(255,230,170,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
};

export const buildProps = (M: Mats) => {
  void M;
  const group = new THREE.Group(); group.name = "props";
  const made = new Map<string, Prop>();
  let flashMap: THREE.Texture | null = null;
  const BUILD: Record<PropName, () => { g: THREE.Group; set?: (o: PutO) => void }> = {
    flash: () => {
      const g = new THREE.Group(); g.name = "flash.glow";
      const mat = new THREE.SpriteMaterial({ map: (flashMap ??= glowTex()), transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = new THREE.Sprite(mat); s.name = "flash.glow"; s.layers.set(NOINK); g.add(s);
      return { g, set: (o) => { mat.opacity = Math.max(0, Math.min(1, o.k ?? 1)); } };
    },
  };
  const prop = (name: PropName, key = ""): Prop => {
    const id = `${name}|${key}`;
    let p = made.get(id);
    if (!p) {
      const b = BUILD[name](); b.g.visible = false; group.add(b.g);
      const self: Prop = {
        group: b.g,
        put(at, o = {}) {
          b.g.visible = true;
          if (Array.isArray(at)) b.g.position.set(at[0], at[1], at[2]); else b.g.position.copy(at);
          b.g.rotation.set(o.pitch ?? 0, o.yaw ?? 0, o.roll ?? 0, "YXZ"); b.g.scale.setScalar(o.scale ?? 1);
          b.set?.(o);
          return self;
        },
      };
      made.set(id, (p = self));
    }
    return p;
  };
  return { group, prop, begin() { for (const p of made.values()) p.group.visible = false; } };
};
export type Props = ReturnType<typeof buildProps>;
