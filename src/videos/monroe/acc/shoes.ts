// HER SHOES (Jay, 4 Dec 2026: "can we give her heels or something iconic that she wears?"). Marilyn walks on
// stilettos (she wore Ferragamo heels all her career; the white halter dress came with white ankle-strap sandals);
// Norma Jeane wears flats. So the switch also puts her up on her heels.
//   shoes({ col, heel, strap }) goes in a Person's accessories; addPerson then calls fitShoes(rig), which puts the
//   shoes on the rig's feet. heel (m, default 0 = flats) lifts the whole figure by that much in every frame (state.at
//   is raised for the rig's own update, so hands, held things and the head all stay where they are drawn), tips each
//   shoe toe down onto the floor and stands it on a thin heel. Seated, the shoes lie flat and the heels are hidden.
// The rig's own foot (a short capsule) is hidden under the shoe. Nothing in rig3d.ts changes: the shoes are built by
// the accessory kit (PartKit.solid, inked and painted like every part) on groups that fitShoes hangs on the feet.
import * as THREE from "three";
import type { Acc, Rig } from "../../group/kit/rig3d";

export type ShoeO = { col: string; heel?: number; strap?: boolean };
type Pending = { o: ShoeO; tilt: THREE.Group[]; post: THREE.Group[]; strap: THREE.Group[] };
let pending: Pending | null = null;

/** rig3d dimOf: limbR 0.009, legR = 1.06 limbR; the ankle stands legR + HULL.limb (0.0037) + 0.005 over the floor */
const LEG_R = 0.009 * 1.06, ANKLE_Y = LEG_R + 0.0037 + 0.005;
/** the shoe in the foot's frame (the ankle at the origin, +z along the foot, y up): a capsule round the rig's foot,
 *  flatter, tapering to a pointed toe (a pump) or rounded (a flat) */
const TOE = 0.0738;
const shoeGeo = (pointed: boolean) => {
  const g = new THREE.CapsuleGeometry(0.0118, 0.062, 6, 16);
  g.rotateX(Math.PI / 2); g.translate(0, 0, 0.031);
  const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i);
    const z = P.getZ(i), t = Math.max(0, (z - 0.03) / (TOE - 0.03)), k = pointed ? 1 - 0.78 * Math.pow(t, 1.25) : 1 - 0.25 * t * t;
    x *= k; y *= k * (y > 0 ? 0.74 : 0.82);
    P.setXYZ(i, x, y, pointed ? z + 0.006 * t * t : z);
  }
  g.computeVertexNormals();
  return g;
};
/** how far the shoe tips toe down so that its toe rests on the floor with the ankle `heel` higher than usual */
const tiltFor = (heel: number) => {
  // the toe's lowest point (0, -yt, zt) turned about x by th lands on the floor: yt cos th + zt sin th = ANKLE_Y + heel
  const yt = 0.0024, zt = TOE + 0.006, D = ANKLE_Y + heel, R = Math.hypot(yt, zt);
  return Math.asin(Math.min(1, D / R)) - Math.atan2(yt, zt);
};
/** the heel: a slim tapered post from inside the shoe's back down to the floor */
const postGeo = (len: number) => { const g = new THREE.CylinderGeometry(0.0036, 0.0017, len, 14, 1); g.translate(0, -len / 2, 0); return g; };

export const shoes = (o: ShoeO): Acc => ({
  name: "shoes", slots: [], key: `mmShoes|${o.col}|${o.heel ?? 0}|${o.strap ? 1 : 0}`,
  build(b) {
    const heel = o.heel ?? 0, P: Pending = { o, tilt: [], post: [], strap: [] };
    const th = heel > 0 ? tiltFor(heel) : 0, c = Math.cos(th), s = Math.sin(th);
    // the back of the sole, turned with the shoe: where the heel post starts (a little inside the shoe)
    const by = -0.0072, bz = -0.004, topY = by * c - bz * s, topZ = by * s + bz * c, len = topY + ANKLE_Y + heel;
    for (let i = 0; i < 2; i++) {
      const tg = new THREE.Group(), pg = new THREE.Group(), sg = new THREE.Group();
      b.solid(tg, shoeGeo(heel > 0), { col: o.col, ink: 0.0032, thick: 0.35 });
      if (heel > 0) { b.solid(pg, postGeo(len + 0.004), { col: o.col, ink: 0.0024, thick: 0.3 }); pg.position.set(0, topY + 0.004, topZ); }
      if (o.strap) { const t = new THREE.TorusGeometry(LEG_R + 0.0016, 0.0017, 8, 20); t.rotateX(Math.PI / 2); b.solid(sg, t, { col: o.col, ink: 0.0018, thick: 0.3 }); sg.position.set(0, 0.0075, 0); }
      tg.rotation.x = th;
      P.tilt.push(tg); P.post.push(pg); P.strap.push(sg);
    }
    pending = P;
  },
});

/** call right before building a person (drops shoes a person without fitShoes left behind) */
export const clearShoes = () => { pending = null; };
/** puts the shoes the person's accessories just built on this rig's feet, and keeps her up on her heels */
export const fitShoes = (r: Rig): boolean => {
  const P = pending; pending = null;
  if (!P) return false;
  type Inner = { feet?: THREE.Group[]; blob?: THREE.Object3D; _update: (cam: unknown) => void };
  const rr = r as unknown as Inner, feet = rr.feet;
  if (!feet || feet.length !== 2) { console.log("QA: shoes: the rig's feet are not as expected (rig3d.ts changed?): no shoes"); return false; }
  const heel = P.o.heel ?? 0, th = heel > 0 ? tiltFor(heel) : 0;
  feet.forEach((fg, i) => {
    const own = fg.children[0];
    if (own) own.visible = false;
    fg.add(P.tilt[i], P.post[i], P.strap[i]);
  });
  if (heel <= 0) return true;
  const base = rr._update.bind(r);
  rr._update = (cam: unknown) => {
    const st = r.state, k = st.pose?.kind, seated = !!st.seat || k === "sit" || k === "desk" || k === "write";
    P.tilt.forEach((t) => { t.rotation.x = seated ? 0 : th; });
    P.post.forEach((p) => { p.visible = !seated; });
    if (seated) { base(cam); return; }
    const at0 = st.at;
    st.at = at0.clone(); st.at.y += heel;
    try { base(cam); } finally { st.at = at0; }
    // (the contact shadow stays on the floor)
    if (rr.blob) rr.blob.position.y -= heel;
  };
  return true;
};
