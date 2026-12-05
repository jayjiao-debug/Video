// THE PROPS of 采访玛丽莲·梦露的一天: loose things a shot puts somewhere for a frame (every prop is hidden at the start of
// every frame; a shot puts the ones it shows).
//   flash       a flashbulb going off: an additive glow that always faces the lens (scale = its size in metres, k = its strength 0..1)
//   tabloid     the open tabloid (0.42 x 0.54 m, the sets' own painted front page facing its +z), origin at its middle
//   reflection  her reflection in a black train window: the sets' painted face (its middle 0.42 x 0.62 m) as light added
//               over the glass, always facing the lens (k = its strength 0..1); it has no edge and adds nothing where it is black
//   suitcase    Anna's cheap suitcase (the sets' own: 0.46 x 0.34 x 0.14 m, origin at its foot, its handle on top)
//   glass       a whiskey glass, a third full (the sets' own, origin at its foot)
import * as THREE from "three";
import type { Mats } from "../bt/pbr";
import { NOINK } from "../../kit/fx/ink";
import { makeK } from "./sets/kit";
import { tabloid as tabloidPaper, paintReflection, suitcase as suitcaseBox, glass as glassCup } from "./sets/v8_props";

export type PropName = "flash" | "tabloid" | "reflection" | "suitcase" | "glass";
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
    tabloid: () => { const g = new THREE.Group(); g.name = "tabloid"; tabloidPaper(makeK(M, "nj", "", g), 0.42, 0.54); return { g }; },
    suitcase: () => { const g = new THREE.Group(); g.name = "suitcase"; suitcaseBox(makeK(M, "nj", "", g)); return { g }; },
    glass: () => { const g = new THREE.Group(); g.name = "glass"; glassCup(makeK(M, "nj", "", g), 0.3); return { g }; },
    reflection: () => {
      const g = new THREE.Group(); g.name = "reflection.glow";
      const H = 496, W = Math.round((H * 0.42) / 0.62), full = Math.round((H * 0.9) / 0.62);
      const c = document.createElement("canvas"); c.width = W; c.height = H;
      const x = c.getContext("2d", { willReadFrequently: true })!;
      x.translate(-(full - W) / 2, 0); paintReflection(x as never, full, H); x.setTransform(1, 0, 0, 1, 0, 0);
      // the painting's own black goes to true black (it is added over the glass), and the card fades out to its edges and its foot
      const im = x.getImageData(0, 0, W, H), d = im.data, ramp = (v: number, a: number) => Math.max(0, Math.min(1, v / a));
      for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
        const i = 4 * (py * W + px), k = ramp(px, W * 0.14) * ramp(W - 1 - px, W * 0.14) * ramp(py, H * 0.1) * ramp(H - 1 - py, H * 0.3);
        d[i] = Math.max(0, d[i] - 18) * k; d[i + 1] = Math.max(0, d[i + 1] - 19) * k; d[i + 2] = Math.max(0, d[i + 2] - 24) * k;
      }
      x.putImageData(im, 0, 0);
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, depthTest: true, blending: THREE.AdditiveBlending, toneMapped: false });
      const s = new THREE.Sprite(mat); s.name = "reflection.glow"; s.layers.set(NOINK); s.scale.set(0.42, 0.62, 1); g.add(s);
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
