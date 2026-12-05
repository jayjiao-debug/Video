// THE PLACE of the thank-you film (采访你的一天): the reporter's desk on a winter night. A small Christmas tree with
// fairy lights stands on the desk in front of the window; outside, a snowy city of lit windows. Everything is built in
// code (no pictures): toon colours through the kit's post chain (AO -> ink -> bloom -> grade). The 13 acrylic
// keychains are NOT here: they are laid on top afterwards from the factory art (the art is not in the public repo).
// World units are metres; x right, y up, z towards the room. The tree's numbers are shared with the compositor
// (scripts/thanks/layout.json is written from TREE below by hand: keep them in step).
import * as THREE from "three";
import { NOINK } from "../../kit/fx/ink";

export const TREE = { x: -0.22, z: -0.42, base: 0.9, tip: 1.62, r: 0.2 };
export const WINDOW = { x0: -0.68, x1: 0.68, y0: 0.92, y1: 2.32, z: -0.75 };

/** a small deterministic random */
const rnd = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

const std = (col: string, rough = 0.85, metal = 0) => new THREE.MeshStandardMaterial({ color: col, roughness: rough, metalness: metal });
const glow = (r: number, g: number, b: number) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }); m.toneMapped = false; return m; };

function box(g: THREE.Group, mat: THREE.Material, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, name = "") {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0).translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), mat);
  m.name = name; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}

/** a canvas texture of a building face: rows of windows, some lit warm, some cool (a TV), most dark */
function facadeTexture(seed: number, cols: number, rows: number) {
  const R = rnd(seed), cw = 16, ch = 22;
  const c = document.createElement("canvas"); c.width = cols * cw; c.height = rows * ch;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000"; x.fillRect(0, 0, c.width, c.height);
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
    const p = R();
    let col = "#0c1020";
    if (p < 0.34) col = ["#ffcf7a", "#ffb85c", "#ffd99a", "#ffc46e"][Math.floor(R() * 4)];
    else if (p < 0.40) col = "#9fc4ff";
    else if (p < 0.46) col = "#ff9a52";
    x.fillStyle = col; x.fillRect(i * cw + 4, j * ch + 5, cw - 8, ch - 9);
    if (p < 0.46 && R() < 0.5) { x.fillStyle = "rgba(0,0,0,0.35)"; x.fillRect(i * cw + 4, j * ch + 5, (cw - 8) / 2, ch - 9); } // a curtain
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.anisotropy = 4;
  return t;
}

/** the city behind the window: three rows of blocks, snowy roofs, lit windows, a night sky */
function buildCity(g: THREE.Group) {
  const R = rnd(7);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(120, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: {}, vertexShader: "varying vec3 vp; void main(){ vp = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: "varying vec3 vp; void main(){ float h = clamp(vp.y*1.6+0.15,0.0,1.0); vec3 lo = vec3(0.10,0.13,0.24); vec3 hi = vec3(0.025,0.035,0.085); gl_FragColor = vec4(mix(lo,hi,h),1.0); }",
  }));
  sky.layers.set(NOINK); g.add(sky);
  const rows = [{ z: -9, n: 7, h: [5, 11], w: [3.2, 5.2], d: 3 }, { z: -20, n: 9, h: [9, 20], w: [4, 7], d: 4 }, { z: -38, n: 11, h: [14, 30], w: [5, 9], d: 5 }];
  const wall = [std("#2b3352", 0.95), std("#323a5c", 0.95), std("#28304a", 0.95)];
  const snow = std("#e9eef8", 0.9);
  rows.forEach((row, ri) => {
    let x = -row.n * 3.2;
    for (let i = 0; i < row.n * 2; i++) {
      const w = row.w[0] + R() * (row.w[1] - row.w[0]), h = row.h[0] + R() * (row.h[1] - row.h[0]);
      const y0 = -2;
      const cols = Math.max(3, Math.round(w / 0.9)), rws = Math.max(4, Math.round(h / 1.1));
      const tex = facadeTexture(100 + ri * 50 + i, cols, rws);
      const face = new THREE.MeshStandardMaterial({ color: wall[i % 3].color, roughness: 0.95, emissive: new THREE.Color(1, 1, 1), emissiveMap: tex, emissiveIntensity: ri === 0 ? 1.25 : 1.0 });
      const mats = [wall[i % 3], wall[i % 3], snow, wall[i % 3], face, wall[i % 3]];
      const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, row.d), mats);
      b.position.set(x + w / 2, y0 + h / 2, row.z - R() * 2); g.add(b);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.2, 0.25, row.d + 0.2), snow); roof.position.set(b.position.x, y0 + h + 0.12, b.position.z); g.add(roof);
      x += w + 0.4 + R() * 1.2;
    }
  });
  // the street far below with a few lamps
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(200, 80).rotateX(-Math.PI / 2), std("#cfd6e6", 1)); ground.position.set(0, -2, -30); g.add(ground);
  for (let i = 0; i < 9; i++) {
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), glow(3.2, 2.2, 1.1)); l.position.set(-16 + i * 4, -0.6, -6.5 - (i % 2) * 6); l.layers.set(NOINK); g.add(l);
  }
}

/** snow falling outside: flakes between the glass and the far blocks */
function buildSnow(g: THREE.Group) {
  const N = 2200, R = rnd(11);
  const base = new Float32Array(N * 4), pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    base[i * 4] = -9 + R() * 18; base[i * 4 + 1] = R(); base[i * 4 + 2] = -1.1 - Math.pow(R(), 1.6) * 16; base[i * 4 + 3] = R();
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d")!;
  const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.45, "rgba(255,255,255,0.8)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = gr; x.fillRect(0, 0, 32, 32);
  const mat = new THREE.PointsMaterial({ size: 0.05, map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, color: new THREE.Color(0.92, 0.95, 1.0), sizeAttenuation: true });
  const pts = new THREE.Points(geo, mat); pts.frustumCulled = false; pts.layers.set(NOINK); g.add(pts);
  return (t: number) => {
    for (let i = 0; i < N; i++) {
      const sp = 0.35 + base[i * 4 + 3] * 0.5, top = 6, bot = -3;
      let y = top - ((base[i * 4 + 1] * (top - bot) + t * sp) % (top - bot));
      pos[i * 3] = base[i * 4] + Math.sin(t * 0.6 + i) * 0.25;
      pos[i * 3 + 1] = y; pos[i * 3 + 2] = base[i * 4 + 2];
    }
    geo.attributes.position.needsUpdate = true;
  };
}

/** a tier of the tree: a cone whose rim is cut into soft points (the toon silhouette of branches) */
function tier(r: number, h: number, y: number, seed: number, col: string) {
  const geo = new THREE.ConeGeometry(r, h, 36, 3, true);
  const p = geo.attributes.position as THREE.BufferAttribute, R = rnd(seed);
  const ph = R() * 6;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const a = Math.atan2(vz, vx), rr = Math.hypot(vx, vz);
    if (rr < 1e-4) continue;
    const k = (0.5 - vy / h);                                 // 0 at the tip, 1 at the rim
    const spike = 1 + 0.16 * k * Math.pow(Math.abs(Math.sin(a * 9 + ph)), 0.6) - 0.05 * k * (R() - 0.5);
    const droop = -0.035 * k * k * h * (0.6 + 0.4 * Math.abs(Math.sin(a * 9 + ph)));
    p.setXYZ(i, vx * spike, vy + droop, vz * spike);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.9, side: THREE.DoubleSide }));
  m.position.y = y; m.castShadow = true; m.receiveShadow = true;
  return m;
}

export type Lights = { mesh: THREE.Mesh; base: THREE.Color; phase: number; speed: number }[];

function buildTree(g: THREE.Group) {
  const T = new THREE.Group(); T.position.set(TREE.x, 0, TREE.z); g.add(T);
  // pot: terracotta wrapped in kraft paper and a red twine bow (it matches the gift)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.09, 0.14, 28), std("#a8794e", 0.95)); pot.position.y = 0.76 + 0.07; pot.castShadow = pot.receiveShadow = true; T.add(pot);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.012, 8, 32).rotateX(Math.PI / 2), std("#8f6340", 0.95)); rim.position.y = 0.9; T.add(rim);
  const twine = new THREE.Mesh(new THREE.TorusGeometry(0.106, 0.004, 6, 40).rotateX(Math.PI / 2), std("#b3262b", 0.7)); twine.position.y = 0.815; T.add(twine);
  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.108, 0.108, 0.01, 24), std("#3a2a1e", 1)); soil.position.y = 0.895; T.add(soil);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.18, 10), std("#5a3b25", 0.9)); trunk.position.y = 0.97; T.add(trunk);
  // tiers from the bottom up
  const tiers = 12, y0 = TREE.base + 0.02, H = TREE.tip - y0;
  const cols = ["#1b462a", "#1f4f2d", "#1d4b2b", "#225631", "#20522f", "#255a33", "#225732", "#285f36", "#265d35", "#2b6539", "#296338", "#2e6a3b"];
  for (let i = 0; i < tiers; i++) {
    const f = i / tiers, h = H * 0.24 * (1 - f * 0.4), yc = y0 + H * (0.1 + f * 0.9) - h * 0.1;
    const r = TREE.r * (1 - f * 0.9) + 0.025;
    const m = tier(r, h, yc, 30 + i, cols[i]); m.rotation.y = i * 0.7; T.add(m);
  }
  // star
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.018 : 0.042; if (i) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else s.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 }).translate(0, 0, -0.006),
    new THREE.MeshStandardMaterial({ color: "#f2c14e", roughness: 0.35, metalness: 0.6, emissive: new THREE.Color("#ffb43a"), emissiveIntensity: 0.6 }));
  star.position.y = TREE.tip + 0.035; T.add(star);
  // fairy lights on a spiral wire round the cone
  const lights: Lights = [], R = rnd(21);
  const pts: THREE.Vector3[] = [];
  const turns = 6.5, N = 96;
  for (let i = 0; i <= 400; i++) {
    const u = i / 400, y = TREE.base + 0.06 + u * (TREE.tip - TREE.base - 0.08), r = TREE.r * (1 - (y - TREE.base) / (TREE.tip - TREE.base)) * 1.02 + 0.012;
    const a = u * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 800, 0.0016, 5, false), std("#14301c", 0.8)); T.add(wire);
  const warm = [[3.4, 2.2, 0.9], [3.2, 1.9, 0.75], [3.0, 2.4, 1.3], [3.6, 2.5, 1.1]];
  const bulb = new THREE.SphereGeometry(0.0062, 10, 8);
  for (let i = 0; i < N; i++) {
    const p = curve.getPoint((i + 0.5) / N);
    const c = warm[Math.floor(R() * warm.length)];
    const base = new THREE.Color(c[0], c[1], c[2]);
    const m = new THREE.Mesh(bulb, glow(c[0], c[1], c[2])); m.position.copy(p); m.layers.set(NOINK); T.add(m);
    lights.push({ mesh: m, base, phase: R() * Math.PI * 2, speed: 0.6 + R() * 1.4 });
  }
  const inner = new THREE.PointLight("#ffb35a", 0.9, 1.2, 2); inner.position.set(0, 1.2, 0.05); T.add(inner);
  return { lights, inner };
}

function buildRoom(g: THREE.Group) {
  const wallM = std("#4a3833", 0.95), trim = std("#e6d9c4", 0.8), wood = std("#6e4a32", 0.7), woodD = std("#4c3122", 0.8);
  const W = WINDOW;
  // back wall with the window opening
  box(g, wallM, -2, W.x0, 0, 3, W.z - 0.15, W.z, "wall");
  box(g, wallM, W.x1, 2, 0, 3, W.z - 0.15, W.z, "wall");
  box(g, wallM, W.x0, W.x1, 0, W.y0, W.z - 0.15, W.z, "wall");
  box(g, wallM, W.x0, W.x1, W.y1, 3, W.z - 0.15, W.z, "wall");
  box(g, wallM, -2.0, -1.88, 0, 3, W.z, 1.5, "wallL");
  box(g, wallM, 1.88, 2.0, 0, 3, W.z, 1.5, "wallR");
  box(g, std("#3b2a22", 0.9), -2, 2, -0.02, 0, W.z, 1.5, "floor");
  // window casing, sill, mullions
  const t = 0.05;
  box(g, trim, W.x0 - t, W.x0, W.y0 - 0.02, W.y1 + t, W.z - 0.02, W.z + 0.03);
  box(g, trim, W.x1, W.x1 + t, W.y0 - 0.02, W.y1 + t, W.z - 0.02, W.z + 0.03);
  box(g, trim, W.x0 - t, W.x1 + t, W.y1, W.y1 + t, W.z - 0.02, W.z + 0.03);
  box(g, trim, W.x0 - 0.08, W.x1 + 0.08, W.y0 - 0.04, W.y0, W.z - 0.12, W.z + 0.07, "sill");
  box(g, trim, -0.018, 0.018, W.y0, W.y1, W.z - 0.1, W.z - 0.07);
  box(g, trim, W.x0, W.x1, 1.66, 1.69, W.z - 0.1, W.z - 0.07);
  // frost in the corners of the glass
  const c = document.createElement("canvas"); c.width = 256; c.height = 256; const x = c.getContext("2d")!;
  for (const [cx, cy] of [[0, 256], [256, 256], [0, 0], [256, 0]]) {
    const gr = x.createRadialGradient(cx, cy, 0, cx, cy, 120); gr.addColorStop(0, "rgba(235,242,255,0.55)"); gr.addColorStop(0.5, "rgba(235,242,255,0.16)"); gr.addColorStop(1, "rgba(235,242,255,0)");
    x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  }
  const frostT = new THREE.CanvasTexture(c); frostT.colorSpace = THREE.SRGBColorSpace;
  for (const [a, b, yy0, yy1] of [[W.x0, 0, W.y0, 1.66], [0, W.x1, W.y0, 1.66], [W.x0, 0, 1.69, W.y1], [0, W.x1, 1.69, W.y1]]) {
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(b - a, yy1 - yy0), new THREE.MeshBasicMaterial({ map: frostT, transparent: true, depthWrite: false }));
    gl.position.set((a + b) / 2, (yy0 + yy1) / 2, W.z - 0.085); gl.layers.set(NOINK); g.add(gl);
  }
  // desk with legs, against the wall
  box(g, wood, -0.95, 0.95, 0.72, 0.76, W.z + 0.03, 0.02, "desk");
  box(g, woodD, -0.95, 0.95, 0.66, 0.72, W.z + 0.05, -0.0, "apron");
  for (const lx of [-0.9, 0.86]) for (const lz of [W.z + 0.08, -0.04]) box(g, woodD, lx, lx + 0.04, 0, 0.66, lz, lz + 0.04);
  // curtains (deep red, gathered) at both sides of the window
  const curtain = (x0: number) => {
    const geo = new THREE.PlaneGeometry(0.36, 2.3, 24, 1);
    const p = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) { const vx = p.getX(i); p.setZ(i, Math.sin(vx * 52) * 0.025); }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: "#7a2b2b", roughness: 0.95, side: THREE.DoubleSide }));
    m.position.set(x0, 1.58, W.z + 0.12); m.castShadow = m.receiveShadow = true; g.add(m);
  };
  curtain(W.x0 - 0.16); curtain(W.x1 + 0.16);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.9, 10).rotateZ(Math.PI / 2), std("#b08a4a", 0.4, 0.7)); rod.position.set(0, 2.45, W.z + 0.12); g.add(rod);
  // desk lamp (left): base, arm, shade, bulb
  const L = new THREE.Group(); L.position.set(-0.68, 0.76, -0.38); g.add(L);
  const brass = std("#3b4a3f", 0.45, 0.3);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.025, 24), brass); lb.position.y = 0.012; L.add(lb);
  const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 8), brass); a1.position.set(0.04, 0.17, 0); a1.rotation.z = -0.25; L.add(a1);
  const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.26, 8), brass); a2.position.set(0.14, 0.38, 0); a2.rotation.z = 1.0; L.add(a2);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.12, 24, 1, true), new THREE.MeshStandardMaterial({ color: "#3d5a48", roughness: 0.5, side: THREE.DoubleSide }));
  shade.position.set(0.24, 0.40, 0.02); shade.rotation.z = -0.9; L.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 10), glow(3.2, 2.5, 1.5)); bulb.position.set(0.25, 0.36, 0.02); bulb.layers.set(NOINK); L.add(bulb);
  // books (right), a mug, the kraft gift box with red twine
  const bk = [["#7d2e2e", 0.05], ["#2e4a6b", 0.04], ["#c9a75e", 0.035], ["#3f5f3a", 0.045]] as const;
  let by = 0.76;
  bk.forEach(([col, h], i) => { const b = box(g, std(col, 0.8), 0.42 - i * 0.006, 0.66 + i * 0.008, by, by + h, -0.55, -0.33); b.rotation.y = (i - 1.5) * 0.04; by += h; });
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 0.095, 24), std("#e8dcc6", 0.5)); mug.position.set(0.3, 0.76 + 0.048, -0.12); mug.castShadow = true; g.add(mug);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.007, 8, 18, Math.PI * 1.2), std("#e8dcc6", 0.5)); handle.position.set(0.345, 0.81, -0.12); handle.rotation.z = -Math.PI * 0.6; g.add(handle);
  const giftM = std("#b88a5a", 0.95), red = std("#b3262b", 0.7);
  const gift = new THREE.Group(); gift.position.set(0.12, 0.76, -0.36); gift.rotation.y = -0.35; g.add(gift);
  box(gift, giftM, -0.08, 0.08, 0, 0.09, -0.06, 0.06);
  box(gift, red, -0.005, 0.005, 0, 0.092, -0.061, 0.061); box(gift, red, -0.081, 0.081, 0, 0.092, -0.005, 0.005);
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.004, 6, 16), red); bow.position.set(-0.012, 0.1, 0); bow.rotation.y = 0.6; gift.add(bow);
  const bow2 = bow.clone(); bow2.position.x = 0.012; bow2.rotation.y = -0.6; gift.add(bow2);
  return { bulb };
}

export function buildPlace() {
  const g = new THREE.Group(); g.name = "thanks_room";
  const city = new THREE.Group(); city.name = "city"; g.add(city); buildCity(city);
  const snow = buildSnow(g);
  const { lights, inner } = buildTree(g);
  buildRoom(g);
  // lights: the lamp's warm key (with shadows), the cool night from the window, a dim warm room fill
  const hemi = new THREE.HemisphereLight("#5a6a9a", "#2a1d18", 0.55); g.add(hemi);
  const key = new THREE.DirectionalLight("#ffc48a", 1.7); key.position.set(-1.2, 2.2, 1.0); key.target.position.set(TREE.x, 1.1, TREE.z); g.add(key, key.target);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const sc = key.shadow.camera as THREE.OrthographicCamera; sc.left = -1.4; sc.right = 1.4; sc.top = 1.6; sc.bottom = -1.0; sc.near = 0.1; sc.far = 6;
  const lamp = new THREE.PointLight("#ffb46a", 1.6, 3.0, 2); lamp.position.set(-0.43, 1.12, -0.36); g.add(lamp);
  const moon = new THREE.DirectionalLight("#8fa6e0", 0.55); moon.position.set(0.6, 2.4, -3); moon.target.position.set(TREE.x, 1.0, TREE.z); g.add(moon, moon.target);
  const front = new THREE.PointLight("#ffd8b0", 0.6, 4, 2); front.position.set(0.3, 1.5, 1.2); g.add(front);
  return {
    group: g,
    animate(t: number) {
      snow(t);
      for (const L of lights) {
        const k = 0.72 + 0.28 * Math.sin(t * L.speed + L.phase) + 0.12 * Math.sin(t * L.speed * 2.3 + L.phase * 1.7);
        (L.mesh.material as THREE.MeshBasicMaterial).color.copy(L.base).multiplyScalar(Math.max(0.35, k));
      }
      inner.intensity = 0.85 + 0.12 * Math.sin(t * 1.7);
    },
  };
}
