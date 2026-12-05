// THE HERO PROPS of 采访玛丽莲·梦露的一天 (spec "The props, as one sheet"). Each builds into a K (child() places it),
// in metres at the rig's scale (she stands ~1.4 m, her hands hang at 0.57 m, so props are drawn a little larger than
// life to read at phone size). Flat paint + the ink pass; bulbs and lamps glow only where the light state says so.
import * as THREE from "three";
import { paint, rgba, shade, FONT, rng, type G2, type K, type V3 } from "./kit";

const BLACK = "#24222a", CHROME = "#c9ccd2", CHROME_LO = "#8f939b", BRASS = "#c9a24e";
const chrome = (k: K) => k.flat(CHROME, 0.35);

// ----------------------------------------------------------------------------------------------------- 1944 factory
/** an OQ-type target drone: a short olive fuselage, a yellow nose and tail, straight yellow wings (span ~2.4 here) */
export const drone = (k: K, at: V3, o: { wings?: boolean; wet?: boolean; dope?: boolean } = {}) => {
  const [x, y, z] = at, body = o.dope ? "#e39a3a" : "#6f7350", yel = "#e3b743";
  k.cyl(0.17, 0.2, 1.5, body, [x, y + 0.2, z], [0, 0, Math.PI / 2], 24);
  k.ball(0.2, yel, [x + 0.78, y + 0.2, z], [0.7, 1, 1]);
  k.cyl(0.04, 0.17, 0.5, body, [x - 1.0, y + 0.2, z], [0, 0, Math.PI / 2], 20);
  k.box(0.32, 0.36, 0.03, yel, [x - 1.15, y + 0.4, z], [0, 0, -0.2], { r: 0.012 });
  k.box(0.3, 0.03, 0.6, yel, [x - 1.15, y + 0.22, z], [0, 0, 0], { r: 0.012 });
  if (o.wings !== false) k.box(0.42, 0.04, 2.4, yel, [x + 0.05, y + 0.36, z], [0, 0, 0], { r: 0.018 });
  // the propeller hub and two blades
  k.box(0.03, 0.5, 0.06, "#3a3a32", [x + 0.93, y + 0.2, z], [0.4, 0, 0]);
  if (o.wet) k.box(0.4, 0.2, 0.01, "#93976a", [x + 0.1, y + 0.2, z + 0.2], [0, 0, 0], { cast: false });
};
/** the spray gun with its hose (the handle points -x, the nozzle +x; local origin at the grip) */
export const sprayGun = (k: K, hose = true) => {
  k.box(0.035, 0.12, 0.03, "#5b5a55", [0, -0.04, 0], [0, 0, 0.2], { r: 0.01 });
  k.box(0.16, 0.05, 0.04, "#8a8a84", [0.05, 0.05, 0], [0, 0, 0], { r: 0.015 });
  k.cyl(0.012, 0.018, 0.06, BRASS, [0.15, 0.05, 0], [0, 0, Math.PI / 2], 12);
  k.cyl(0.05, 0.05, 0.12, "#b9b7ae", [0.04, -0.06, 0], [0, 0, 0], 16);
  if (hose) { const pts = [new THREE.Vector3(-0.02, -0.1, 0), new THREE.Vector3(-0.1, -0.35, 0.05), new THREE.Vector3(-0.15, -0.5, 0.2), new THREE.Vector3(-0.4, -0.52, 0.5)]; k.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.012, 8), k.flat("#2e2b28")); }
};
export const paintCan = (k: K, col: string) => {
  k.cyl(0.11, 0.11, 0.26, "#a9aba8", [0, 0.13, 0], undefined, 20);
  k.cyl(0.112, 0.112, 0.12, col, [0, 0.14, 0], undefined, 20);
  k.cyl(0.08, 0.08, 0.02, "#7c7e7a", [0, 0.27, 0], undefined, 16);
};
/** a wartime work poster (our own words, no real slogan): a drone flying over a big star */
export const poster = (k: K, at: V3, ry: number, s = 1) => k.card(0.8 * s, 1.1 * s, (g, W, H) => {
  g.fillStyle = "#e8dcc0"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#294066"; g.fillRect(W * 0.06, H * 0.05, W * 0.88, H * 0.62);
  g.fillStyle = "#f2e9d4"; star5(g, W * 0.5, H * 0.33, W * 0.28);
  g.fillStyle = "#e3b743"; g.fillRect(W * 0.2, H * 0.31, W * 0.6, H * 0.04); g.beginPath(); g.ellipse(W * 0.5, H * 0.33, W * 0.2, H * 0.03, 0, 0, 7); g.fill();
  g.fillStyle = "#b03a2e"; g.font = `bold ${Math.round(H * 0.1)}px ${FONT}`; g.textAlign = "center"; g.fillText("BUILD THEM", W / 2, H * 0.8); g.fillStyle = "#294066"; g.font = `bold ${Math.round(H * 0.07)}px ${FONT}`; g.fillText("KEEP THEM UP", W / 2, H * 0.92);
}, at, { ry, lit: true, ink: true, px: 260 });
const star5 = (g: G2, x: number, y: number, r: number) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); };
/** the time clock with its rack of punch cards */
export const timeClock = (k: K) => {
  k.box(0.36, 0.5, 0.2, "#6b5a44", [0, 0.25, 0.1], undefined, { r: 0.03 });
  k.cyl(0.13, 0.13, 0.03, "#efe7d4", [0, 0.36, 0.21], [Math.PI / 2, 0, 0], 24);
  k.box(0.5, 0.5, 0.05, "#7a6a50", [0.5, 0.2, 0.03]);
  for (let i = 0; i < 6; i++) k.box(0.07, 0.16, 0.01, "#efe2c2", [0.32 + (i % 3) * 0.17, 0.1 + Math.floor(i / 3) * 0.22, 0.07]);
};

// ----------------------------------------------------------------------------------------------------- the flash
export type Bulb = "clear" | "blue" | "spent";
/** one flashbulb (the size of a lemon here, to read): a glass globe, a neck, a brass screw base */
export const flashbulb = (k: K, kind: Bulb, at: V3 = [0, 0, 0], s = 1, rot: V3 = [0, 0, 0]) => {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.set(...rot); g.scale.setScalar(s); k.group.add(g);
  const glass = kind === "spent"
    ? k.tex(paint(128, 128, (c, W, H) => { c.fillStyle = "#d9d6cf"; c.fillRect(0, 0, W, H); c.strokeStyle = "#8d8a84"; c.lineWidth = 2; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(W * Math.random(), H * 0.3 + H * 0.4 * Math.random()); for (let j = 0; j < 3; j++) c.lineTo(W * Math.random(), H * Math.random()); c.stroke(); } c.fillStyle = "rgba(120,110,95,0.35)"; c.fillRect(0, H * 0.4, W, H * 0.25); }), 0.6)
    : k.M.paint({ color: kind === "blue" ? "#dbe9f7" : "#eef4f6", roughness: 0.2, specular: 1, transparent: true, opacity: 0.75 } as never);
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3) => { const me = new THREE.Mesh(geo, m); me.position.set(...p); me.castShadow = true; g.add(me); return me; };
  add(new THREE.SphereGeometry(0.06, 20, 16), glass, [0, 0.1, 0]);
  add(new THREE.CylinderGeometry(0.03, 0.04, 0.04, 16), glass, [0, 0.045, 0]);
  add(new THREE.CylinderGeometry(0.026, 0.026, 0.05, 16), k.flat(BRASS, 0.5), [0, 0, 0]);
  if (kind === "blue") add(new THREE.SphereGeometry(0.022, 12, 10), k.flat("#3b6fc2", 0.5), [0, 0.158, 0]);
  if (kind !== "spent") { // the filament wool inside
    const w = add(new THREE.SphereGeometry(0.03, 10, 8), k.flat(kind === "blue" ? "#9ab8dc" : "#d8d2c0", 0.8), [0, 0.1, 0]); w.scale.set(1, 0.8, 1); w.layers.set(31); w.layers.enable(0);
  }
  return g;
};
/** THE SPEED GRAPHIC: a black box with a bellows and a lens, a side handle, the flash gun on the left with a silver
 *  bowl reflector. bulbs: 1 = one bulb (1944, clear), "fan" = a fan of reflectors (the 1950s press), firing = the bowl glows */
export const speedGraphic = (k: K, o: { bulbs?: 1 | "fan"; bulb?: Bulb; firing?: boolean } = {}) => {
  const lea = k.flat(BLACK, 0.8);
  k.box(0.24, 0.24, 0.12, lea, [0, 0, 0], undefined, { r: 0.02 });
  k.box(0.2, 0.2, 0.1, "#3a363e", [0, 0, 0.1], undefined, { r: 0.01 });                 // the bellows
  for (let i = 0; i < 3; i++) k.box(0.21, 0.21, 0.008, "#55505a", [0, 0, 0.065 + i * 0.03]);
  k.box(0.18, 0.18, 0.03, lea, [0, 0, 0.16], undefined, { r: 0.01 });                     // lens board
  k.cyl(0.05, 0.055, 0.06, "#1a181d", [0, 0, 0.2], [Math.PI / 2, 0, 0], 20);
  k.cyl(0.035, 0.035, 0.005, "#4c6a8a", [0, 0, 0.231], [Math.PI / 2, 0, 0], 20);         // glass
  k.box(0.14, 0.04, 0.06, CHROME_LO, [0.02, 0.15, 0.0], undefined, { r: 0.01 });          // rangefinder
  k.box(0.04, 0.14, 0.05, "#5a4a3a", [0.15, -0.02, 0], undefined, { r: 0.015 });          // handle
  const bowl = (x: number, y: number, z: number, r: number, ry = 0) => {
    const pts: THREE.Vector2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.012 + r * Math.sin(t * 1.25), -r * 0.55 * Math.cos(t * 1.25) + r * 0.55)); }
    const m = k.add(new THREE.LatheGeometry(pts, 28), o.firing ? k.glow("#fff8e4") : chrome(k), [x, y, z], [Math.PI / 2, 0, 0]);
    m.rotation.set(Math.PI / 2, ry, 0); (m.material as THREE.Material).side = THREE.DoubleSide;
    flashbulb(k, o.bulb ?? (o.bulbs === "fan" ? "blue" : "clear"), [x, y, z + 0.03], 0.7, [Math.PI / 2, 0, 0]);
    if (o.firing) {
      const halo = paint(128, 128, (c, W, H) => { const gr = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, W / 2); gr.addColorStop(0, "rgba(255,255,250,1)"); gr.addColorStop(0.35, "rgba(255,244,210,0.8)"); gr.addColorStop(1, "rgba(255,230,170,0)"); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
      const hm = new THREE.Mesh(new THREE.PlaneGeometry(r * 4, r * 4), new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
      hm.position.set(x, y, z + 0.1); hm.layers.set(31); hm.layers.enable(0); k.group.add(hm);
    }
  };
  k.cyl(0.025, 0.025, 0.24, CHROME, [-0.17, -0.02, 0.02], undefined, 14);                 // the battery tube
  if (o.bulbs === "fan") {
    for (const [dx, dy, ry] of [[-0.3, 0.12, 0.3], [-0.22, 0.22, 0], [-0.12, 0.26, -0.2], [-0.38, 0.0, 0.5]] as V3[]) bowl(dx, dy, 0.05, 0.075, ry);
  } else bowl(-0.17, 0.16, 0.05, 0.1);
};
/** the 1962 electronic strobe: a grip with a square head, a cord to a battery pack, a red ready lamp that stays dark */
export const strobe = (k: K, o: { ready?: boolean; pack?: boolean } = {}) => {
  k.cyl(0.03, 0.03, 0.2, "#2c2a30", [0, 0, 0], undefined, 14);
  k.box(0.18, 0.1, 0.09, "#38363c", [0, 0.15, 0.02], undefined, { r: 0.015 });
  k.box(0.15, 0.075, 0.01, k.glow("#e9ecef"), [0, 0.15, 0.068], undefined, { cast: false });
  k.ball(0.014, o.ready ? k.glow("#ff3a2a") : "#5a1a1a", [0.06, 0.205, 0.0]);
  if (o.pack === false) return;
  k.box(0.18, 0.13, 0.07, "#4a463e", [0.32, -0.25, 0], undefined, { r: 0.015 });
  k.box(0.2, 0.02, 0.02, "#2e2b28", [0.32, -0.17, 0]);
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.1, 0), new THREE.Vector3(0.05, -0.25, 0.04), new THREE.Vector3(0.2, -0.32, 0.03), new THREE.Vector3(0.25, -0.2, 0)]);
  k.add(new THREE.TubeGeometry(c, 24, 0.007, 6), k.flat("#1e1c20"));
};

// ----------------------------------------------------------------------------------------------------- 1946 studio
/** the chalkboard: a schedule, the name crossed out and written again */
export const chalkboard = (k: K, w = 1.6, h = 1.0) => {
  k.box(w + 0.08, h + 0.08, 0.04, "#7a5a3c", [0, 0, 0], undefined, { r: 0.01 });
  k.card(w, h, (g, W, H) => {
    g.fillStyle = "#3d4a42"; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(230,232,224,0.08)"; for (let i = 0; i < 12; i++) g.fillRect(W * Math.random(), H * Math.random(), W * 0.3, H * 0.05);
    g.fillStyle = "#e8eadf"; g.strokeStyle = "#e8eadf"; g.lineWidth = 3; g.textAlign = "left";
    g.font = `bold ${Math.round(H * 0.075)}px ${FONT}`;
    g.fillText("TALENT DEPT.  AUG 1946", W * 0.06, H * 0.13);
    g.font = `${Math.round(H * 0.065)}px ${FONT}`;
    ["9:00  screen test", "10:30 wardrobe", "2:00  stills"].forEach((t, i) => g.fillText(t, W * 0.06, H * (0.26 + i * 0.1)));
    g.font = `bold ${Math.round(H * 0.1)}px ${FONT}`;
    g.fillText("Norma Jeane Dougherty", W * 0.06, H * 0.66);
    g.lineWidth = 6; g.beginPath(); g.moveTo(W * 0.04, H * 0.63); g.lineTo(W * 0.9, H * 0.6); g.stroke();
    g.beginPath(); g.moveTo(W * 0.05, H * 0.6); g.lineTo(W * 0.88, H * 0.66); g.stroke();
    g.font = `bold ${Math.round(H * 0.13)}px ${FONT}`; g.fillStyle = "#f6f3e8";
    g.fillText("Marilyn Monroe", W * 0.12, H * 0.86);
  }, [0, 0, 0.022], { lit: true, px: 420 });
  k.box(w * 0.9, 0.03, 0.06, "#7a5a3c", [0, -h / 2 - 0.04, 0.03]);
  k.box(0.07, 0.02, 0.02, "#f2f0e6", [w * 0.2, -h / 2 - 0.02, 0.04]);
};
/** the three-panel bulb mirror on a dressing table: lit = the bulbs glow (the glam source) */
export const bulbMirror = (k: K, lit: boolean, reflect?: (g: G2, W: number, H: number) => void) => {
  const frame = k.flat("#e9e2d0", 0.7), bulb = lit ? k.glow("#fff1b0") : k.flat("#9f9a90", 0.4);
  const panel = (x: number, ry: number, w: number) => {
    const p = new THREE.Group(); p.position.set(x, 1.3, 0); p.rotation.y = ry; k.group.add(p);
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.12, 0.9, 0.04), frame); m1.castShadow = true; p.add(m1);
    const tex = paint(256, 320, (g, W, H) => { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "#c8d6dc"); gr.addColorStop(1, "#9fb2ba"); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = "rgba(255,255,255,0.25)"; g.beginPath(); g.moveTo(W * 0.2, 0); g.lineTo(W * 0.45, 0); g.lineTo(W * 0.15, H); g.lineTo(0, H); g.fill(); reflect?.(g, W, H); });
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.78), new THREE.MeshBasicMaterial({ map: tex })); gl.position.z = 0.022; gl.layers.set(31); gl.layers.enable(0); p.add(gl);
    const n = Math.round(w / 0.13);
    for (let i = 0; i <= n; i++) for (const yy of [0.45, -0.45]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), bulb); b.position.set(-w / 2 + (i * w) / n, yy, 0.04); p.add(b); }
    for (let i = 1; i < 6; i++) for (const xx of [-w / 2 - 0.06, w / 2 + 0.06]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 10), bulb); b.position.set(xx, -0.45 + i * 0.15, 0.04); p.add(b); }
    return p;
  };
  panel(0, 0, 0.7); panel(-0.62, 0.5, 0.4); panel(0.62, -0.5, 0.4);
  k.box(1.8, 0.06, 0.55, "#d9cfb8", [0, 0.78, 0.15], undefined, { r: 0.02 });
  k.box(1.7, 0.72, 0.5, "#b9d3c0", [0, 0.39, 0.12], undefined, { r: 0.02 });
};
/** a salon chair (a barber-style chair, chrome base) */
export const salonChair = (k: K) => {
  k.cyl(0.25, 0.25, 0.04, CHROME, [0, 0.02, 0], undefined, 24); k.cyl(0.05, 0.05, 0.35, CHROME, [0, 0.2, 0]);
  k.box(0.5, 0.12, 0.5, "#a8c9b4", [0, 0.42, 0], undefined, { r: 0.05 });
  k.box(0.5, 0.6, 0.1, "#a8c9b4", [0, 0.75, -0.22], [-0.12, 0, 0], { r: 0.05 });
  for (const s of [-1, 1]) k.box(0.08, 0.06, 0.45, CHROME, [s * 0.28, 0.6, 0]);
};
/** the hood dryer on its stand */
export const hoodDryer = (k: K) => {
  k.cyl(0.25, 0.25, 0.04, CHROME, [0, 0.02, 0], undefined, 24); k.cyl(0.03, 0.03, 1.3, CHROME, [0, 0.67, 0]);
  const h = k.ball(0.3, "#e3dccb", [0, 1.35, 0.15], [1, 0.9, 1.1]); h.rotation.x = 0.5;
  k.cyl(0.26, 0.28, 0.05, "#b9d3c0", [0, 1.18, 0.3], [0.9, 0, 0], 24);
};
/** peroxide bottles, a bowl, rollers, comb, puff, lipstick on a little tray (the dressing-table things) */
export const vanityThings = (k: K) => {
  for (const [x, c] of [[-0.3, "#5b3b22"], [-0.2, "#5b3b22"]] as [number, string][]) { k.cyl(0.04, 0.04, 0.16, c, [x, 0.08, 0]); k.cyl(0.015, 0.015, 0.04, "#efe9de", [x, 0.18, 0]); }
  k.cyl(0.08, 0.1, 0.06, "#f4f1ea", [0, 0.03, 0.02], undefined, 20);
  for (let i = 0; i < 4; i++) k.cyl(0.025, 0.025, 0.08, ["#e8a1a8", "#9ec0dc", "#f0d77a", "#e8a1a8"][i], [0.18 + i * 0.06, 0.025, 0.05], [0, 0, Math.PI / 2]);
  k.ball(0.04, "#f4d7d2", [0.42, 0.02, -0.04], [1, 0.4, 1]);
  k.cyl(0.012, 0.012, 0.06, "#c9a24e", [0.5, 0.03, 0.04]); k.cyl(0.01, 0.01, 0.02, "#cf1f2e", [0.5, 0.07, 0.04]);
};

// ----------------------------------------------------------------------------------------------------- Korea
/** the army parka hanging (on a hook or over a chair back): olive, a fur-lined hood */
export const parka = (k: K) => {
  k.box(0.5, 0.62, 0.16, "#5f6440", [0, -0.35, 0], undefined, { r: 0.07 });
  for (const s of [-1, 1]) k.box(0.13, 0.5, 0.13, "#5f6440", [s * 0.3, -0.36, 0], [0, 0, s * 0.08], { r: 0.05 });
  const h = k.ball(0.17, "#5f6440", [0, 0.02, -0.02], [1, 0.9, 0.7]); h.castShadow = true;
  k.add(new THREE.TorusGeometry(0.13, 0.04, 10, 24), k.flat("#cdbb9a"), [0, 0.0, 0.07]);
  for (let i = 0; i < 4; i++) k.box(0.025, 0.025, 0.02, "#2e2c22", [0, -0.15 - i * 0.12, 0.085]);
  k.box(0.14, 0.1, 0.02, "#555a38", [0.13, -0.5, 0.085]); k.box(0.14, 0.1, 0.02, "#555a38", [-0.13, -0.5, 0.085]);
};
/** the standing microphone: a round base, a chrome pole, a 1950s capsule */
export const standMic = (k: K, h = 1.25) => {
  k.cyl(0.14, 0.16, 0.03, "#2b2a2e", [0, 0.015, 0], undefined, 24);
  k.cyl(0.012, 0.012, h, CHROME, [0, h / 2, 0], undefined, 10);
  k.box(0.07, 0.1, 0.05, CHROME, [0, h + 0.04, 0], undefined, { r: 0.022 });
  k.box(0.055, 0.075, 0.052, "#4a4d55", [0, h + 0.04, 0.002], undefined, { r: 0.018 });
};
export const stove = (k: K, lit: boolean) => {
  k.cyl(0.2, 0.2, 0.1, "#2f2e2c", [0, 0.05, 0]); const b = k.ball(0.24, "#3a3936", [0, 0.36, 0], [1, 1.25, 1]); b.castShadow = true;
  k.cyl(0.05, 0.05, 1.6, "#3a3936", [0, 1.2, 0]);
  k.box(0.14, 0.08, 0.02, lit ? k.glow("#ff9a3a") : "#7a3a1a", [0, 0.3, 0.235]);
};

// ----------------------------------------------------------------------------------------------------- 1955-1956
/** the white telephone: a rounded body, a dial, the handset on its cradle */
export const phone = (k: K) => {
  const W = "#f3efe6";
  k.box(0.22, 0.1, 0.24, W, [0, 0.05, 0], [-0.15, 0, 0], { r: 0.04 });
  k.cyl(0.065, 0.065, 0.012, "#e4ded0", [0, 0.105, 0.05], [-0.95, 0, 0], 24);
  k.cyl(0.02, 0.02, 0.014, "#c9c2b0", [0, 0.11, 0.052], [-0.95, 0, 0], 12);
  k.box(0.27, 0.05, 0.06, W, [0, 0.14, -0.06], undefined, { r: 0.025 });
  for (const s of [-1, 1]) k.ball(0.045, W, [s * 0.12, 0.13, -0.06], [1, 0.8, 1.2]);
  const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.11, 0.05, -0.1), new THREE.Vector3(-0.2, 0.02, -0.05), new THREE.Vector3(-0.22, 0.01, 0.1), new THREE.Vector3(-0.15, 0.13, -0.05)]);
  k.add(new THREE.TubeGeometry(c, 20, 0.008, 6), k.flat("#e8e2d4"));
};
/** the contract (a thick stapled stack, a blue back) and the fountain pen */
export const contract = (k: K) => {
  k.box(0.3, 0.05, 0.4, "#f1ebdc", [0, 0.025, 0], undefined, { r: 0.004 });
  k.box(0.305, 0.008, 0.405, "#3a5a8c", [0, 0.002, 0]);
  k.card(0.26, 0.34, (g, W, H) => { g.fillStyle = "#f6f1e4"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a2730"; g.font = `bold ${Math.round(H * 0.06)}px ${FONT}`; g.textAlign = "center"; g.fillText("AGREEMENT", W / 2, H * 0.12); g.fillStyle = "#9a948a"; for (let i = 0; i < 14; i++) g.fillRect(W * 0.1, H * (0.2 + i * 0.045), W * (0.6 + 0.2 * ((i * 7) % 3) / 2), 2); g.strokeStyle = "#2a2730"; g.lineWidth = 2; g.beginPath(); g.moveTo(W * 0.5, H * 0.9); g.lineTo(W * 0.9, H * 0.9); g.stroke(); }, [0, 0.052, 0], { rx: -Math.PI / 2, lit: true, px: 600 });
  k.box(0.012, 0.01, 0.04, "#b5b8bd", [-0.12, 0.054, -0.17]);
  k.cyl(0.012, 0.012, 0.22, "#1d1b20", [0.2, 0.012, 0.05], [Math.PI / 2, 0, 0.5], 12);
  k.cyl(0.004, 0.012, 0.05, BRASS, [0.25, 0.012, 0.15], [Math.PI / 2, 0, 0.5], 10);
  k.cyl(0.013, 0.013, 0.02, BRASS, [0.165, 0.012, -0.03], [Math.PI / 2, 0, 0.5], 12);
};
/** a press microphone on a desk stand with its station plate (made-up call letters) */
export const pressMic = (k: K, letters: string, col: string) => {
  k.cyl(0.06, 0.07, 0.02, "#2b2a2e", [0, 0.01, 0], undefined, 18); k.cyl(0.01, 0.01, 0.26, CHROME, [0, 0.14, 0]);
  k.box(0.06, 0.09, 0.05, "#4a4d55", [0, 0.3, 0], undefined, { r: 0.02 });
  k.card(0.14, 0.07, (g, W, H) => { g.fillStyle = col; g.beginPath(); g.roundRect(0, 0, W, H, H * 0.2); g.fill(); g.fillStyle = "#fbf6ea"; g.font = `bold ${Math.round(H * 0.62)}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letters, W / 2, H * 0.55); }, [0, 0.22, 0.03], { lit: true, ink: true, px: 900 });
};
export const PRESS_PLATES: [string, string][] = [["WKX", "#2e4f7a"], ["KTR", "#7a2e34"], ["WNE", "#2f5e46"], ["KLA", "#5a4a7a"], ["WGB", "#7a5a2e"]];
/** THE DOSTOEVSKY VOLUME: a fat book, a dark green cloth cover, gilt bands on the spine */
export const book = (k: K, upright = true) => {
  const g = new THREE.Group(); if (!upright) { g.rotation.x = -Math.PI / 2; g.position.y = 0.05; } else g.position.y = 0.18; k.group.add(g);
  const k2 = { ...k, group: g } as K;
  const add = (geo: THREE.BufferGeometry, m: THREE.Material, p: V3, r: V3 = [0, 0, 0]) => { const me = new THREE.Mesh(geo, m); me.position.set(...p); me.rotation.set(...r); me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  add(new THREE.BoxGeometry(0.26, 0.36, 0.1), k.flat("#2f4a3c", 0.8), [0, 0, 0]);
  add(new THREE.BoxGeometry(0.25, 0.35, 0.102), k.flat("#efe6cf", 0.9), [0.008, 0, 0]);
  const cover = paint(260, 360, (c, W, H) => { c.fillStyle = "#2f4a3c"; c.fillRect(0, 0, W, H); c.strokeStyle = "#d1ad5a"; c.lineWidth = 7; c.strokeRect(W * 0.08, H * 0.06, W * 0.84, H * 0.88); c.fillStyle = "#d1ad5a"; c.font = `bold ${Math.round(W * 0.1)}px Georgia, serif`; c.textAlign = "center"; c.fillText("THE BROTHERS", W / 2, H * 0.42); c.font = `bold ${Math.round(W * 0.12)}px Georgia, serif`; c.fillText("KARAMAZOV", W / 2, H * 0.55); c.font = `${Math.round(W * 0.07)}px Georgia, serif`; c.fillText("DOSTOEVSKY", W / 2, H * 0.85); });
  add(new THREE.PlaneGeometry(0.26, 0.36), k.M.paint({ map: cover, roughness: 0.85 }), [0, 0, 0.0515]);
  const spine = paint(100, 360, (c, W, H) => { c.fillStyle = "#2f4a3c"; c.fillRect(0, 0, W, H); c.fillStyle = "#d1ad5a"; for (const y of [0.06, 0.1, 0.88, 0.92]) c.fillRect(0, H * y, W, H * 0.014); c.save(); c.translate(W * 0.62, H * 0.5); c.rotate(-Math.PI / 2); c.font = `bold ${Math.round(W * 0.34)}px Georgia, serif`; c.textAlign = "center"; c.fillText("KARAMAZOV", 0, 0); c.restore(); });
  add(new THREE.PlaneGeometry(0.1, 0.36), k.M.paint({ map: spine, roughness: 0.85 }), [-0.1305, 0, 0], [0, -Math.PI / 2, 0]);
  void k2;
};
/** the reel-to-reel tape recorder (the Life interview, 1962): a case, two reels, buttons */
export const reelToReel = (k: K) => {
  k.box(0.5, 0.14, 0.38, "#7a5a3e", [0, 0.07, 0], undefined, { r: 0.02 });
  k.box(0.46, 0.012, 0.34, "#c9c5ba", [0, 0.145, 0]);
  for (const x of [-0.12, 0.12]) { k.cyl(0.1, 0.1, 0.015, "#3a3a3e", [x, 0.16, -0.03], undefined, 28); k.cyl(0.06, 0.06, 0.018, "#5a4a3a", [x, 0.162, -0.03], undefined, 24); k.cyl(0.015, 0.015, 0.03, CHROME, [x, 0.17, -0.03]); }
  k.box(0.24, 0.004, 0.012, "#5a4a3a", [0, 0.17, 0.05]);
  for (let i = 0; i < 4; i++) k.box(0.04, 0.02, 0.03, i === 1 ? "#a8332e" : "#2e2c30", [-0.1 + i * 0.065, 0.155, 0.13]);
};
/** the door tile: CURSUM PERFICIO on a glazed tile, a little crest */
export const doorTile = (k: K, s = 1) => {
  k.box(0.36 * s, 0.24 * s, 0.03, "#e9dcc0", [0, 0, 0], undefined, { r: 0.01 });
  k.card(0.33 * s, 0.21 * s, (g, W, H) => {
    g.fillStyle = "#f1e6cc"; g.fillRect(0, 0, W, H); g.strokeStyle = "#2e5a8a"; g.lineWidth = W * 0.02; g.strokeRect(W * 0.04, H * 0.06, W * 0.92, H * 0.88);
    g.fillStyle = "#c9733a"; g.beginPath(); g.moveTo(W * 0.5, H * 0.14); g.lineTo(W * 0.58, H * 0.3); g.lineTo(W * 0.5, H * 0.42); g.lineTo(W * 0.42, H * 0.3); g.fill();
    g.fillStyle = "#1f3f68"; g.font = `bold ${Math.round(H * 0.17)}px Georgia, serif`; g.textAlign = "center"; g.fillText("CURSUM", W / 2, H * 0.62); g.fillText("PERFICIO", W / 2, H * 0.84);
  }, [0, 0, 0.017], { lit: true, px: 1400 });
};
/** the headscarf (folded) and her sunglasses */
export const scarfAndGlasses = (k: K) => {
  const sc = k.card(0.5, 0.5, (g, W, H) => { g.fillStyle = "#c9b48a"; g.beginPath(); g.moveTo(0, H * 0.1); g.lineTo(W, H * 0.1); g.lineTo(W * 0.5, H * 0.95); g.closePath(); g.fill(); g.strokeStyle = "#8a7652"; g.lineWidth = 6; g.stroke(); g.fillStyle = "#a8946a"; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(W * (0.2 + 0.08 * i), H * (0.2 + 0.04 * (i % 3)), 6, 0, 7); g.fill(); } }, [0, 0.005, 0], { rx: -Math.PI / 2, lit: true, alpha: true, px: 300 });
  sc.layers.set(0);
  for (const s of [-1, 1]) { const l = k.add(new THREE.TorusGeometry(0.05, 0.012, 8, 20), k.flat("#1e1c22", 0.4), [s * 0.065, 0.02, 0.32], [-Math.PI / 2 + 0.3, 0, 0]); l.scale.set(1.25, 0.9, 1); k.cyl(0.044, 0.044, 0.005, "#3a3440", [s * 0.065, 0.02, 0.32], [-Math.PI / 2 + 0.3 + Math.PI / 2, 0, 0], 20).scale.set(1.2, 1, 0.85); }
  k.box(0.04, 0.012, 0.012, "#1e1c22", [0, 0.03, 0.32]);
};
/** a marquee bulb letter board: the title in bulbs; lit = the bulbs on */
export const marquee = (k: K, text: string, lit: boolean, w = 2.6, h = 0.6) => {
  k.box(w + 0.12, h + 0.12, 0.08, "#3a2f2a", [0, 0, 0], undefined, { r: 0.02 });
  k.card(w, h, (g, W, H) => {
    g.fillStyle = "#231d1c"; g.fillRect(0, 0, W, H);
    const n = text.length, cw = W / n;
    // each character drawn as dots: render to a small canvas, sample it
    const c2 = document.createElement("canvas"); c2.width = n * 40; c2.height = 46; const g2 = c2.getContext("2d", { willReadFrequently: true })!;
    g2.fillStyle = "#fff"; g2.font = `bold 38px ${FONT}`; g2.textBaseline = "middle"; g2.textAlign = "center";
    for (let i = 0; i < n; i++) g2.fillText(text[i], i * 40 + 20, 24);
    const d = g2.getImageData(0, 0, c2.width, c2.height).data, sx = W / c2.width, sy = H / c2.height;
    for (let y = 1; y < c2.height; y += 2) for (let x = 1; x < c2.width; x += 2) if (d[(y * c2.width + x) * 4] > 120) {
      if (lit) { const gr = g.createRadialGradient(x * sx, y * sy, 0, x * sx, y * sy, sx * 2.2); gr.addColorStop(0, "rgba(255,236,170,0.9)"); gr.addColorStop(1, "rgba(255,200,90,0)"); g.fillStyle = gr; g.fillRect(x * sx - sx * 2.2, y * sy - sx * 2.2, sx * 4.4, sx * 4.4); }
      g.fillStyle = lit ? "#fff6d8" : "#6a625a"; g.beginPath(); g.arc(x * sx, y * sy, sx * 0.75, 0, 7); g.fill();
    }
    void cw;
    for (let x = 6; x < W; x += 14) for (const y of [5, H - 5]) { g.fillStyle = lit ? "#ffe9a8" : "#5a524a"; g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  }, [0, 0, 0.042], { px: 360 });
};
/** a pile of spent flashbulbs on the floor (seeded) */
export const spentPile = (k: K, x0: number, x1: number, z0: number, z1: number, n: number, seed = 8) => {
  const r = rng(seed);
  for (let i = 0; i < n; i++) flashbulb(k, "spent", [x0 + (x1 - x0) * r(), 0.03, z0 + (z1 - z0) * r()], 0.55, [Math.PI / 2, r() * 6, 0]);
};
export { rgba, shade };
