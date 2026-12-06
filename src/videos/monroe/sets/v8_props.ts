// THE v8 PROPS of 采访玛丽莲·梦露的一天 (one day in New York, 17 Feb 1956; v8/PLACES_V8.md): the newsstand with twenty
// covers of "her" (invented mastheads only), the subway entrance, a 1950s cab, the tabloid (MARILYN: "I'LL PLAY DOSTOEVSKY"),
// the sign-in sheet with its pencil on a string, paper cups, the work light, the whiskey bottle and glasses, the cheap
// suitcase, a door flat, a folding chair. Same scale and hand as props.ts: metres at the rig's scale (she stands ~1.4 m),
// flat paint and the ink pass, bulbs glow only where the state says so.
import * as THREE from "three";
import { child, paint, rgba, shade, rng, FONT, type G2, type K, type V3 } from "./kit";

const INK = "#2a2430";

// ----------------------------------------------------------------------------------------------------- her on paper
/** "her" in glam as a magazine photo, painted: platinum curls, heavy lids, red lips, the mark. v = a variant (tilt,
 *  wink, a bare shoulder, the ground), so twenty covers are twenty different pictures of the same face */
export const paintHer = (g: G2, x: number, y: number, r: number, v: number, o: { mono?: boolean } = {}) => {
  const R = rng(v * 131 + 7), tilt = (R() - 0.5) * 0.5, wink = v % 5 === 3, shoulder = v % 3 !== 1;
  const plat = o.mono ? "#e8e4dc" : "#fbf0d2", platD = o.mono ? "#b9b4ac" : "#e6cf98", skin = o.mono ? "#efe9e2" : "#fbe3d2";
  const red = o.mono ? "#4a4448" : "#cf1f2e", ink = o.mono ? "#2a262a" : INK;
  g.save(); g.translate(x, y); g.rotate(tilt); g.lineJoin = "round"; g.lineWidth = Math.max(1, r * 0.05); g.strokeStyle = ink;
  // shoulders (a halter or a bare shoulder line)
  if (shoulder) { g.fillStyle = skin; g.beginPath(); g.ellipse(0, r * 1.9, r * 1.55, r * 0.8, 0, Math.PI, 0); g.fill(); g.stroke(); g.fillStyle = o.mono ? "#d0ccc4" : ["#fbfaf7", "#ea5e95", "#c8152f", "#211e28"][v % 4]; g.beginPath(); g.ellipse(0, r * 2.15, r * 1.3, r * 0.55, 0, Math.PI, 0); g.fill(); g.stroke(); }
  // the curls round the head
  g.fillStyle = plat;
  for (let i = 0; i < 9; i++) { const a = Math.PI * (0.92 + i * 0.145); g.beginPath(); g.arc(Math.cos(a) * r * 1.02, Math.sin(a) * r * 0.92 - r * 0.05, r * 0.42, 0, 7); g.fill(); g.stroke(); }
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * r * 1.02, r * 0.35, r * 0.36, 0, 7); g.fill(); g.stroke(); }
  // face
  g.fillStyle = skin; g.beginPath(); g.ellipse(0, r * 0.12, r * 0.86, r * 0.92, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = plat; g.beginPath(); g.ellipse(r * 0.25, -r * 0.62, r * 0.62, r * 0.26, -0.35, 0, 7); g.fill(); g.strokeStyle = platD; g.stroke(); g.strokeStyle = ink;
  // the heavy lids (a closed curve with a wing; one shut when she winks), arched brows
  for (const s of [-1, 1]) {
    const ex = s * r * 0.34, ey = r * 0.02;
    g.lineWidth = Math.max(1, r * 0.07);
    if (wink && s === 1) { g.beginPath(); g.arc(ex, ey - r * 0.04, r * 0.15, 0.2, Math.PI - 0.2); g.stroke(); }
    else { g.beginPath(); g.moveTo(ex - r * 0.17, ey); g.quadraticCurveTo(ex, ey - r * 0.13, ex + r * 0.17, ey); g.lineTo(ex + s * r * 0.24, ey - r * 0.07); g.stroke(); }
    g.lineWidth = Math.max(1, r * 0.04); g.beginPath(); g.moveTo(ex - r * 0.17, ey - r * 0.27); g.quadraticCurveTo(ex + s * r * 0.02, ey - r * 0.4, ex + r * 0.17, ey - r * 0.3); g.stroke();
  }
  // the red lips (parted), the mark
  g.fillStyle = red; g.beginPath(); g.ellipse(0, r * 0.5, r * 0.22, r * 0.11, 0, 0, 7); g.fill();
  g.fillStyle = o.mono ? "#f4f0ea" : "#fff8f0"; g.fillRect(-r * 0.12, r * 0.47, r * 0.24, r * 0.035);
  g.fillStyle = ink; g.beginPath(); g.arc(r * 0.36, r * 0.38, Math.max(0.8, r * 0.035), 0, 7); g.fill();
  g.fillStyle = o.mono ? "rgba(0,0,0,0)" : "rgba(239,127,142,0.35)"; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * r * 0.5, r * 0.3, r * 0.16, r * 0.09, 0, 0, 7); g.fill(); }
  g.restore();
};

/** invented mastheads only (no real magazine's name): PIC and MOVIE LIFE from the brief were real titles, swapped */
export const MASTHEADS = ["SCREEN WEEK", "STARS", "FLICKER", "KLIEG", "TINSEL", "GLOSS", "SPOTLITE", "REEL TALK", "MARQUEE", "CLOSE-UP",
  "STARLET", "LENS", "PREVUE", "SCREEN WEEK", "GLITTER", "FAN FARE", "STARS", "TOWN TALK", "SHOWTIME", "FLICKER"];
const COVER_GROUNDS = ["#d9483b", "#2e6a9a", "#e3b743", "#1f6b5a", "#c43a6a", "#6a3a8a", "#f2e6c9", "#2a2a33", "#e07a2e", "#3a8ab4"];
/** one magazine cover: masthead, her face, two cover lines */
export const paintCover = (g: G2, W: number, H: number, i: number) => {
  const bg = COVER_GROUNDS[i % COVER_GROUNDS.length], dark = ["#f2e6c9", "#e3b743"].includes(bg);
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const gr = g.createRadialGradient(W / 2, H * 0.55, 0, W / 2, H * 0.55, W * 0.7); gr.addColorStop(0, rgba("#ffffff", 0.22)); gr.addColorStop(1, rgba("#ffffff", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  paintHer(g, W * (0.5 + ((i * 37) % 9 - 4) * 0.012), H * 0.55, W * 0.25, i);
  const name = MASTHEADS[i % MASTHEADS.length];
  g.fillStyle = dark ? "#c8152f" : "#fbf6ec"; g.textAlign = "center"; g.textBaseline = "top";
  let fs = H * 0.15; g.font = `900 ${fs}px ${FONT}`; while (g.measureText(name).width > W * 0.9 && fs > 4) { fs *= 0.92; g.font = `900 ${fs}px ${FONT}`; }
  g.fillText(name, W / 2, H * 0.03);
  g.fillStyle = dark ? "#2a2430" : "#fbf6ec"; g.font = `bold ${H * 0.045}px ${FONT}`; g.textAlign = "left";
  g.fillText(["HER SECRET", "THE NEW", "WHO IS SHE?", "AT HOME", "THE GIRL", "WHY SHE LEFT"][i % 6], W * 0.06, H * 0.84);
  g.fillText(["25¢", "15¢", "20¢"][i % 3], W * 0.06, H * 0.91);
  g.strokeStyle = INK; g.lineWidth = Math.max(2, W * 0.015); g.strokeRect(0, 0, W, H);
};

// ----------------------------------------------------------------------------------------------------- the street
/** THE NEWSSTAND: a green wooden kiosk with an awning, the front a rack of twenty covers (five across, four up), a
 *  counter of folded papers, the vendor's window. Local origin at the front's foot, the front facing +z, 1.6 m wide */
export const newsstand = (k: K) => {
  const G = "#2f5a44", GD = shade(G, 0.75), W = 1.7;
  k.box(W, 2.3, 1.0, G, [0, 1.15, -0.55], undefined, { r: 0.03 });
  k.box(W + 0.1, 0.12, 1.1, GD, [0, 2.35, -0.55]);
  // the awning: a striped slope over the front
  k.card(W + 0.25, 0.55, (g, w, h) => { for (let j = 0; j < 10; j++) { g.fillStyle = j % 2 ? "#e9e2d0" : "#2f5a44"; g.fillRect(j * w / 10, 0, w / 10, h * 0.8); } for (let j = 0; j < 10; j++) { g.fillStyle = j % 2 ? "#e9e2d0" : "#2f5a44"; g.beginPath(); g.arc((j + 0.5) * w / 10, h * 0.8, w / 20, 0, Math.PI); g.fill(); } }, [0, 2.3, 0.17], { rx: -0.9, lit: true, alpha: true, ink: true, px: 160 });
  // the board of covers: 5 x 4
  k.box(W - 0.08, 1.32, 0.04, GD, [0, 1.52, -0.04]);
  let i = 0;
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++, i++) {
    const n = i;
    const cv = k.card(0.25, 0.305, (g, w, h) => paintCover(g, w, h, n), [-0.62 + c * 0.31, 2.0 - r * 0.32, -0.01 + 0.004 * ((c + r) % 2)], { lit: true, px: 300, ink: true });
    cv.rotation.z = ((n * 53) % 7 - 3) * 0.008;
  }
  // the counter: stacks of folded papers, a coin tray
  k.box(W + 0.05, 0.08, 0.38, shade(G, 0.9), [0, 0.72, 0.15]);
  for (let s = 0; s < 4; s++) { k.box(0.3, 0.06 + 0.02 * (s % 2), 0.22, "#e9e4d6", [-0.55 + s * 0.37, 0.8, 0.15], [0, 0.08 * (s - 1.5), 0]); k.card(0.28, 0.2, (g, w, h) => { g.fillStyle = "#e9e4d6"; g.fillRect(0, 0, w, h); g.fillStyle = "#2a2430"; g.font = `900 ${h * 0.2}px ${FONT}`; g.fillText(["EXTRA", "DAILY", "HERALD", "POST"][s] === "POST" ? "EVENING" : ["EXTRA", "DAILY", "HERALD"][s], w * 0.06, h * 0.25); g.fillStyle = "#8a8478"; for (let l = 0; l < 4; l++) g.fillRect(w * 0.06, h * (0.4 + l * 0.13), w * 0.85, h * 0.05); }, [-0.55 + s * 0.37, 0.84 + 0.01 * (s % 2), 0.15], { rx: -Math.PI / 2, lit: true, px: 300 }); }
  k.box(W, 0.7, 0.36, G, [0, 0.35, 0.13], undefined, { r: 0.02 });
  // the side window where the vendor stands (at x +0.85, facing +x)
  k.box(0.04, 0.7, 0.6, "#1e2622", [W / 2 + 0.005, 1.4, -0.55]);
};

/** THE SUBWAY ENTRANCE: an opening in the pavement (w across x, d along z, the stairs going down toward -z), iron
 *  railings painted dark green round three sides (open at +z, where she stands), a lamp post with a globe on each
 *  front corner, the enamel SUBWAY sign on the railing's far end and on the posts; the steps go down into the dark.
 *  Local origin at the top of the first step (the open end), y = 0 is the pavement */
export const subwayEntrance = (k: K, o: { w?: number; d?: number; lit?: boolean; stair?: (k: K, w: number, d: number, nSteps: number, rise: number, run: number, lit: boolean) => void } = {}) => {
  const w = o.w ?? 1.2, d = o.d ?? 2.0, G = "#2c4a3a", rail = k.flat(G, 0.55);
  const nSteps = 10, rise = 0.16, run = d / nSteps;
  // (round 1 note 6: the film gives the entrance real stairs: sets/dressed.ts subwayStair; the stills' black pit stays
  // for the option sheets)
  if (o.stair) o.stair(k, w, d, nSteps, rise, run, !!o.lit);
  else {
  // the pit walls (dark) and the steps fading to black
  k.box(w, 2.2, d + 0.2, "#16151a", [0, -1.12, -d / 2], undefined, { cast: false });
  for (let i = 0; i < nSteps; i++) {
    const t = i / (nSteps - 1), col = shade("#7a7670", Math.max(0.04, 1 - t * 1.25));
    k.box(w - 0.04, rise, run + 0.02, col, [0, -rise * (i + 0.5), -run * (i + 0.5)], undefined, { cast: false });
    k.box(w - 0.04, 0.012, 0.025, shade("#b8b0a0", Math.max(0.05, 1 - t * 1.25)), [0, -rise * i + 0.002, -run * i - 0.012], undefined, { cast: false });
  }
  const bot = paint(64, 256, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, "rgba(10,10,14,0)"); gr.addColorStop(1, "rgba(10,10,14,1)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); });
  const fade = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.02, d * 0.9), new THREE.MeshBasicMaterial({ map: bot, transparent: true, depthWrite: false }));
  fade.rotation.x = -Math.PI / 2 + Math.atan2(rise, run); fade.position.set(0, -rise * nSteps * 0.55 + 0.03, -d * 0.55); fade.renderOrder = 2; k.group.add(fade);
  }
  // the stone kerb round the opening
  for (const s of [-1, 1]) k.box(0.08, 0.06, d, "#8e8a84", [s * (w / 2 + 0.04), 0.03, -d / 2]);
  k.box(w + 0.16, 0.06, 0.08, "#8e8a84", [0, 0.03, -d - 0.04]);
  // railings: top rail, a lower rail, upright bars, with posts at the corners
  const H = 0.95;
  const run3 = (a: V3, b: V3) => {
    k.bar([a[0], H, a[2]], [b[0], H, b[2]], 0.025, rail); k.bar([a[0], 0.12, a[2]], [b[0], 0.12, b[2]], 0.018, rail);
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.round(L / 0.14));
    for (let i = 1; i < n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[2] + (b[2] - a[2]) * t; k.bar([x, 0.06, z], [x, H, z], 0.011, rail); k.ball(0.018, rail, [x, H + 0.04, z]); }
  };
  const xL = -w / 2 - 0.04, xR = w / 2 + 0.04, z0 = 0, z1 = -d - 0.04;
  run3([xL, 0, z0], [xL, 0, z1]); run3([xR, 0, z0], [xR, 0, z1]); run3([xL, 0, z1], [xR, 0, z1]);
  for (const [x, z] of [[xL, z0], [xR, z0], [xL, z1], [xR, z1]]) { k.box(0.07, H + 0.06, 0.07, rail, [x, (H + 0.06) / 2, z]); k.ball(0.05, rail, [x, H + 0.1, z]); }
  // the lamp posts with their globes on the two front corners
  for (const x of [xL, xR]) {
    k.cyl(0.035, 0.05, 0.8, rail, [x, H + 0.45, z0]); k.cyl(0.07, 0.05, 0.1, rail, [x, H + 0.88, z0]);
    k.ball(0.13, o.lit ? k.glow("#e9ffd8") : k.flat("#9fc0a4", 0.25), [x, H + 1.03, z0]);
    k.cyl(0.03, 0.05, 0.05, rail, [x, H + 1.17, z0]);
  }
  // the enamel signs: SUBWAY on the posts (both faces) and on the far railing
  const enamel = (g: G2, W: number, Hh: number, s = "SUBWAY") => {
    g.fillStyle = "#2a3b33"; g.fillRect(0, 0, W, Hh); g.strokeStyle = "#e9e4d6"; g.lineWidth = Hh * 0.07; g.strokeRect(Hh * 0.08, Hh * 0.08, W - Hh * 0.16, Hh - Hh * 0.16);
    g.fillStyle = "#f2efe4"; g.font = `bold ${Hh * 0.56}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(s, W / 2, Hh * 0.54);
    const gl = g.createLinearGradient(0, 0, W, Hh); gl.addColorStop(0.2, "rgba(255,255,255,0)"); gl.addColorStop(0.35, "rgba(255,255,255,0.18)"); gl.addColorStop(0.5, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, Hh);
  };
  for (const x of [xL, xR]) for (const f of [1, -1]) k.card(0.5, 0.15, (g, W, Hh) => enamel(g, W, Hh), [x, H + 0.62, z0 + f * 0.045], { ry: f > 0 ? 0 : Math.PI, lit: true, ink: true, px: 500 });
  k.card(0.7, 0.18, (g, W, Hh) => enamel(g, W, Hh, "SUBWAY"), [0, H - 0.18, z1 + 0.03], { lit: true, ink: true, px: 500 });
  k.card(0.5, 0.12, (g, W, Hh) => enamel(g, W, Hh, "UPTOWN"), [0, H - 0.42, z1 + 0.03], { lit: true, ink: true, px: 500 });
};

/** a 1950s New York cab: a rounded yellow sedan, a darker roof light reading TAXI, a band of checks on the side, the
 *  chrome bumper and grille. Local origin under its middle, the nose toward +z, ~2.8 m long (the rig's scale) */
export const taxi = (k: K, o: { lit?: boolean; braking?: boolean } = {}) => {
  const Y = "#e7b938", YD = shade(Y, 0.8), chrome = k.flat("#c9ccd2", 0.35);
  k.box(1.25, 0.46, 2.8, Y, [0, 0.46, 0], undefined, { r: 0.18 });
  k.box(1.1, 0.42, 1.45, Y, [0, 0.86, -0.15], undefined, { r: 0.2 });
  for (const s of [-1, 1]) {
    k.box(0.02, 0.28, 1.2, k.flat("#3a4250", 0.2), [s * 0.555, 0.88, -0.15], undefined, { cast: false });
    k.box(0.02, 0.07, 2.3, "#2a2430", [s * 0.628, 0.5, 0.05], undefined, { cast: false });
    for (let c = 0; c < 22; c++) k.box(0.022, 0.035, 0.05, c % 2 ? "#f6f1e4" : "#2a2430", [s * 0.632, 0.5 + (c % 2 ? 0.0 : 0.0), -1.05 + c * 0.1], undefined, { cast: false });
    for (const z of [-0.9, 0.95]) { k.cyl(0.24, 0.24, 0.18, "#1e1c22", [s * 0.58, 0.24, z], [0, 0, Math.PI / 2], 20); k.cyl(0.12, 0.12, 0.19, chrome, [s * 0.58, 0.24, z], [0, 0, Math.PI / 2], 16); }
  }
  k.box(1.3, 0.1, 0.1, chrome, [0, 0.3, 1.42], undefined, { r: 0.04 }); k.box(1.3, 0.1, 0.1, chrome, [0, 0.3, -1.42], undefined, { r: 0.04 });
  k.box(0.7, 0.18, 0.04, chrome, [0, 0.5, 1.41]);
  for (const s of [-1, 1]) { k.ball(0.09, o.lit ? k.glow("#fff4d0") : k.flat("#e9e4d0", 0.3), [s * 0.45, 0.58, 1.38]); k.ball(0.06, o.braking ? k.glow("#ff3a2e") : k.flat("#8a2a2a", 0.4), [s * 0.5, 0.56, -1.4]); }
  k.box(0.42, 0.13, 0.2, YD, [0, 1.13, -0.2], undefined, { r: 0.04 });
  for (const f of [1, -1]) k.card(0.38, 0.1, (g, W, H) => { g.fillStyle = o.lit ? "#fff2c8" : "#f2e6c0"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a2430"; g.font = `bold ${H * 0.8}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("TAXI", W / 2, H * 0.55); }, [0, 1.13, -0.2 + f * 0.105], { ry: f > 0 ? 0 : Math.PI, lit: !o.lit, ink: true, px: 500 });
};

// ----------------------------------------------------------------------------------------------------- the train
/** THE TABLOID front page (a painted card w x h): an invented masthead, the English headline the joke needs, "her" in
 *  full glam, English column lines */
export const paintTabloid = (g: G2, W: number, H: number) => {
  g.fillStyle = "#ebe6d8"; g.fillRect(0, 0, W, H);
  g.fillStyle = "#2a2430"; g.textAlign = "center"; g.textBaseline = "top";
  { let f = H * 0.085; g.font = `900 ${f}px ${FONT}`; while (g.measureText("THE EVENING FLASH").width > W * 0.92) { f *= 0.95; g.font = `900 ${f}px ${FONT}`; } g.fillText("THE EVENING FLASH", W / 2, H * 0.03); }
  g.fillRect(W * 0.04, H * 0.12, W * 0.92, H * 0.006); g.font = `${H * 0.025}px ${FONT}`; g.fillText("NEW YORK  ·  FRIDAY, FEBRUARY 17, 1956  ·  5¢", W / 2, H * 0.13); g.fillRect(W * 0.04, H * 0.165, W * 0.92, H * 0.004);
  // the headline: MARILYN: "I'LL PLAY DOSTOEVSKY" (two lines, black, as big as it goes; pass 3: English, was Chinese)
  let fs = H * 0.12; g.font = `900 ${fs}px ${FONT}`;
  const l1 = "MARILYN:", l2 = "“I'LL PLAY DOSTOEVSKY”";
  while (g.measureText(l2).width > W * 0.92 && fs > 4) { fs *= 0.95; g.font = `900 ${fs}px ${FONT}`; }
  g.textAlign = "left"; g.fillText(l1, W * 0.05, H * 0.185); g.fillText(l2, W * 0.05, H * 0.185 + fs * 1.08);
  // her photo
  const py = H * 0.185 + fs * 2.25, ph = H * 0.5;
  g.fillStyle = "#c9c2b2"; g.fillRect(W * 0.05, py, W * 0.5, ph);
  paintHer(g, W * 0.3, py + ph * 0.42, W * 0.14, 4, { mono: true });
  g.font = `bold ${H * 0.028}px ${FONT}`; g.fillStyle = "#2a2430"; g.fillText("“SHE CAN'T EVEN SPELL IT!”", W * 0.05, py + ph + H * 0.01);
  // halftone on the photo, its credit
  g.save(); g.beginPath(); g.rect(W * 0.05, py, W * 0.5, ph); g.clip(); g.fillStyle = "rgba(42,36,48,0.16)";
  for (let y = py, j = 0; y < py + ph; y += W * 0.011, j++) for (let x = W * 0.05 + (j % 2) * W * 0.0055; x < W * 0.55; x += W * 0.011) { g.beginPath(); g.arc(x, y, W * 0.0022, 0, 7); g.fill(); }
  g.restore();
  g.strokeStyle = "#2a2430"; g.lineWidth = Math.max(2, W * 0.004); g.strokeRect(W * 0.05, py, W * 0.5, ph);
  // the columns: small print, a drop of bold at each paragraph, a cross-head
  const r = rng(56);
  for (let c = 0; c < 2; c++) {
    const x0 = W * (0.6 + c * 0.19), x1 = x0 + W * 0.165;
    for (let l = 0; l < 30; l++) {
      const y = py + l * ph / 30;
      if (c === 1 && l === 11) { g.fillStyle = "#2a2430"; g.font = `900 ${H * 0.017}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "top"; g.fillText("'A JOKE,' SAYS PAL", x0, y - H * 0.004); continue; }
      newsprint(g, r, x0 + (l % 7 === 0 ? W * 0.015 : 0), x1, y, H * 0.0062, l % 7 === 0 ? "#3a3440" : "#6e6860", l % 7 === 6 ? 0.4 : 0);
    }
  }
  g.fillStyle = "#2a2430"; g.fillRect(W * 0.578, py, W * 0.003, ph); g.fillRect(W * 0.768, py, W * 0.0025, ph);
  // under the fold: a second story and the day's small change
  const y2 = py + ph + H * 0.052;
  g.fillRect(W * 0.04, y2 - H * 0.008, W * 0.92, H * 0.003);
  g.font = `900 ${H * 0.03}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "top"; g.fillText("FARE STAYS 15¢, CITY SAYS", W * 0.05, y2);
  for (let c = 0; c < 4; c++) for (let l = 0; l < 5; l++) newsprint(g, r, W * (0.05 + c * 0.23), W * (0.05 + c * 0.23) + W * 0.2, y2 + H * 0.042 + l * H * 0.0145, H * 0.0062, "#6e6860", l === 4 ? 0.5 : 0);
  // the ears by the masthead, the fold across the middle, a thumbed corner
  for (const [x, a2, b2] of [[0.045, "FINAL", "★★★★"], [0.845, "COLD", "flurries"]] as [number, string, string][]) { g.strokeStyle = "#2a2430"; g.lineWidth = Math.max(1.5, W * 0.003); g.strokeRect(W * x, H * 0.034, W * 0.11, H * 0.058); g.fillStyle = "#2a2430"; g.textAlign = "center"; g.font = `900 ${H * 0.02}px ${FONT}`; g.fillText(a2, W * (x + 0.055), H * 0.04); g.font = `${H * 0.014}px ${FONT}`; g.fillText(b2, W * (x + 0.055), H * 0.067); }
  { const f = g.createLinearGradient(0, H * 0.49, 0, H * 0.53); f.addColorStop(0, "rgba(60,50,40,0)"); f.addColorStop(0.5, "rgba(60,50,40,0.2)"); f.addColorStop(1, "rgba(60,50,40,0)"); g.fillStyle = f; g.fillRect(0, H * 0.49, W, H * 0.04); }
  { const f = g.createRadialGradient(W, H, 0, W, H, W * 0.3); f.addColorStop(0, "rgba(90,70,50,0.22)"); f.addColorStop(1, "rgba(90,70,50,0)"); g.fillStyle = f; g.fillRect(W * 0.7, H - W * 0.3, W * 0.3, W * 0.3); }
};
/** word-like dashes of small print from x0 to x1 on the line y (h high); `short` leaves the line's end empty */
const newsprint = (g: G2, r: () => number, x0: number, x1: number, y: number, h: number, col: string, short = 0) => {
  g.fillStyle = col; let x = x0; const end = x1 - (x1 - x0) * short;
  while (x < end - h) { const w = h * (1.2 + 3.4 * r()); g.fillRect(x, y, Math.min(w, end - x), h); x += w + h * 0.95; }
};
/** THE TABLOID'S BACK PAGE (what the car sees while he reads): the sports final of the same invented paper, our own
 *  words: a fight, the racing results, a hat shop's advertisement */
export const paintTabloidBack = (g: G2, W: number, H: number) => {
  const INKC = "#2a2430", r = rng(88);
  g.fillStyle = "#e6e0d1"; g.fillRect(0, 0, W, H);
  g.fillStyle = INKC; g.textBaseline = "top"; g.textAlign = "center";
  g.font = `${H * 0.02}px ${FONT}`; g.fillText("32  ·  THE EVENING FLASH  ·  FRIDAY, FEBRUARY 17, 1956", W / 2, H * 0.022);
  g.fillRect(W * 0.04, H * 0.052, W * 0.92, H * 0.07); g.fillStyle = "#e6e0d1"; g.font = `900 ${H * 0.058}px ${FONT}`; g.fillText("SPORTS  FINAL", W / 2, H * 0.057);
  g.fillStyle = INKC; g.textAlign = "left";
  let fs = H * 0.085; g.font = `900 ${fs}px ${FONT}`; const h1 = "CHAMP FLOORED", h2 = "IN THE THIRD!";
  while (g.measureText(h1).width > W * 0.9 && fs > 4) { fs *= 0.95; g.font = `900 ${fs}px ${FONT}`; }
  g.fillText(h1, W * 0.05, H * 0.135); g.fillText(h2, W * 0.05, H * 0.135 + fs * 1.05);
  // the picture: the ring, one man standing with his gloves up, one on the canvas
  const py = H * 0.135 + fs * 2.25, ph = H * 0.33, px0 = W * 0.36, pw = W * 0.59;
  g.fillStyle = "#bdb6a6"; g.fillRect(px0, py, pw, ph);
  g.save(); g.beginPath(); g.rect(px0, py, pw, ph); g.clip();
  g.fillStyle = "#8f887a"; g.fillRect(px0, py + ph * 0.72, pw, ph * 0.28);
  g.strokeStyle = "#f2ecde"; g.lineWidth = W * 0.008; for (const k of [0.3, 0.46, 0.62]) { g.beginPath(); g.moveTo(px0, py + ph * k); g.lineTo(px0 + pw, py + ph * (k - 0.04)); g.stroke(); }
  g.strokeStyle = INKC; g.lineWidth = W * 0.007; g.lineJoin = "round";
  const man = (x: number, y: number, k: number, down: boolean) => {
    g.fillStyle = "#5a554e"; g.beginPath();
    if (down) g.roundRect(x - k * 1.9, y - k * 0.5, k * 2.6, k * 0.9, k * 0.4); else g.roundRect(x - k * 0.55, y - k * 2.3, k * 1.1, k * 1.5, k * 0.4);
    g.fill(); g.stroke();
    g.fillStyle = "#f6f1e6"; g.beginPath(); g.arc(down ? x + k * 1.1 : x, down ? y - k * 0.25 : y - k * 2.9, k * 0.72, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#3a3632"; for (const sd of [-1, 1]) { g.beginPath(); g.arc(down ? x - k * (1.2 + sd * 0.5) : x + sd * k * 0.95, down ? y - k * 0.75 : y - k * 3.5, k * 0.36, 0, 7); g.fill(); g.stroke(); }
    if (!down) { g.fillStyle = "#3a3632"; g.fillRect(x - k * 0.5, y - k * 0.85, k * 0.42, k * 0.85); g.fillRect(x + k * 0.08, y - k * 0.85, k * 0.42, k * 0.85); }
  };
  man(px0 + pw * 0.34, py + ph * 0.84, pw * 0.085, false); man(px0 + pw * 0.68, py + ph * 0.9, pw * 0.075, true);
  g.fillStyle = "rgba(42,36,48,0.16)"; for (let y = py, j = 0; y < py + ph; y += W * 0.011, j++) for (let x = px0 + (j % 2) * W * 0.0055; x < px0 + pw; x += W * 0.011) { g.beginPath(); g.arc(x, y, W * 0.0022, 0, 7); g.fill(); }
  g.restore(); g.strokeStyle = INKC; g.lineWidth = Math.max(2, W * 0.004); g.strokeRect(px0, py, pw, ph);
  g.fillStyle = INKC; g.font = `bold ${H * 0.019}px ${FONT}`; g.fillText("DOWN HE GOES: the count reached ten.", px0, py + ph + H * 0.008);
  // the story beside the picture, three columns under it
  for (let l = 0; l < 24; l++) newsprint(g, r, W * 0.05 + (l % 8 === 0 ? W * 0.02 : 0), W * 0.33, py + l * ph / 24, H * 0.0062, l % 8 === 0 ? "#3a3440" : "#6e6860", l % 8 === 7 ? 0.45 : 0);
  const y3 = py + ph + H * 0.045;
  g.fillStyle = INKC; g.fillRect(W * 0.04, y3 - H * 0.006, W * 0.92, H * 0.003);
  g.font = `900 ${H * 0.026}px ${FONT}`; g.fillText("RACING RESULTS", W * 0.05, y3);
  for (let l = 0; l < 9; l++) { const y = y3 + H * 0.04 + l * H * 0.0165; newsprint(g, r, W * 0.05, W * 0.2, y, H * 0.0062, "#55504a"); for (const x of [0.23, 0.27, 0.31]) { g.fillStyle = "#55504a"; g.fillRect(W * x, y, W * 0.022, H * 0.0062); } }
  for (let c = 0; c < 2; c++) for (let l = 0; l < 11; l++) newsprint(g, r, W * (0.37 + c * 0.2) + (l % 6 === 0 ? W * 0.015 : 0), W * (0.37 + c * 0.2) + W * 0.175, y3 + l * H * 0.0165 + H * 0.004, H * 0.0062, "#6e6860", l % 6 === 5 ? 0.4 : 0);
  // the advertisement: a hat shop
  const ax = W * 0.77, ay = y3, aw = W * 0.185, ah = H * 0.19;
  g.strokeStyle = INKC; g.lineWidth = Math.max(2, W * 0.005); g.strokeRect(ax, ay, aw, ah);
  g.fillStyle = INKC; g.textAlign = "center"; g.font = `900 ${H * 0.036}px ${FONT}`; g.fillText("HATS", ax + aw / 2, ay + ah * 0.06);
  g.beginPath(); g.ellipse(ax + aw / 2, ay + ah * 0.56, aw * 0.36, ah * 0.07, 0, 0, 7); g.fill(); g.beginPath(); g.roundRect(ax + aw * 0.3, ay + ah * 0.34, aw * 0.4, ah * 0.22, aw * 0.06); g.fill();
  g.font = `900 ${H * 0.03}px ${FONT}`; g.fillText("$3.95", ax + aw / 2, ay + ah * 0.66); g.font = `${H * 0.014}px ${FONT}`; g.fillText("for every head", ax + aw / 2, ay + ah * 0.86);
  { const f = g.createLinearGradient(0, H * 0.49, 0, H * 0.53); f.addColorStop(0, "rgba(60,50,40,0)"); f.addColorStop(0.5, "rgba(60,50,40,0.2)"); f.addColorStop(1, "rgba(60,50,40,0)"); g.fillStyle = f; g.fillRect(0, H * 0.49, W, H * 0.04); }
};
/** the open tabloid held at the edges: the front page facing +z (w x h), the back page behind it, folded edges */
export const tabloid = (k: K, w = 0.46, h = 0.6) => {
  k.card(w, h, paintTabloid, [0, 0, 0.004], { lit: true, ink: true, px: 1500 });
  k.card(w, h, paintTabloidBack, [0, 0, -0.004], { ry: Math.PI, lit: true, ink: true, px: 1200 });
};
/** a leather strap hanging from the rail: a strap down to a loop (the loop's bottom at the origin) */
export const strap = (k: K, len = 0.3) => {
  const lea = "#5a3a2a";
  k.box(0.03, len, 0.008, lea, [0, len / 2 + 0.11, 0]);
  const loop = k.add(new THREE.TorusGeometry(0.06, 0.012, 8, 20), k.flat(lea, 0.6), [0, 0.06, 0]); void loop;
};
/** a ceiling fan in a cage: hub, three blades, the guard */
export const ceilingFan = (k: K) => {
  k.cyl(0.06, 0.08, 0.1, "#4a4a50", [0, -0.05, 0]);
  for (let i = 0; i < 3; i++) k.box(0.32, 0.01, 0.08, "#6a6a70", [Math.cos(i * 2.1) * 0.17, -0.11, Math.sin(i * 2.1) * 0.17], [0, -i * 2.1, 0.15]);
  k.add(new THREE.TorusGeometry(0.34, 0.008, 6, 36), k.flat("#3a3a40", 0.5), [0, -0.11, 0], [Math.PI / 2, 0, 0]);
};
/** an advertising card above the windows (invented period ads, our own words) */
const ADS: [string, string, string, string][] = [["DRINK", "FIZZY POP", "#c8152f", "#fbf6ec"], ["SMOOTH", "SHAVE CREAM", "#2e5a9a", "#fbf6ec"], ["Miss Subways", "vote this month", "#f2e6c9", "#c8152f"], ["RYE BREAD", "fresh daily", "#e3b743", "#2a2430"], ["HATS", "for every head", "#2a2a33", "#e3b743"], ["CORN FLAKES", "good morning!", "#e07a2e", "#fbf6ec"], ["ROLLER RINK", "Saturdays", "#3a8ab4", "#fbf6ec"], ["COUGH DROPS", "cool & quick", "#1f6b5a", "#fbf6ec"]];
export const paintAd = (g: G2, W: number, H: number, i: number) => {
  const [a, b, bg, fg] = ADS[i % ADS.length];
  g.fillStyle = bg; g.fillRect(0, 0, W, H); g.fillStyle = fg; g.textBaseline = "middle"; g.textAlign = "left";
  g.font = `900 ${H * 0.36}px ${FONT}`; g.fillText(a, W * 0.06, H * 0.36); g.font = `italic ${H * 0.22}px ${FONT}`; g.fillText(b, W * 0.06, H * 0.72);
  g.fillStyle = rgba(fg, 0.85); g.beginPath(); g.arc(W * 0.85, H * 0.5, H * 0.3, 0, 7); g.fill();
  g.strokeStyle = INK; g.lineWidth = 3; g.strokeRect(0, 0, W, H);
};
/** her reflection in the black window (painted): the plain face in the scarf, ghost-faint, cool, a streak of the car's
 *  light across the glass */
export const paintReflection = (g: G2, W: number, H: number) => {
  g.fillStyle = "#121318"; g.fillRect(0, 0, W, H);
  const cx = W * 0.5, cy = H * 0.46, r = W * 0.17;
  g.save(); g.globalAlpha = 0.55;
  g.fillStyle = "#6a7488"; g.beginPath(); g.ellipse(cx, cy + r * 1.95, r * 1.6, r * 0.95, 0, Math.PI, 0); g.fill();
  g.fillStyle = "#7e8ca4"; g.beginPath(); g.ellipse(cx, cy - r * 0.08, r * 1.22, r * 1.25, 0, 0, 7); g.fill();          // the scarf
  g.fillStyle = "#c9c7c6"; g.beginPath(); g.ellipse(cx, cy + r * 0.1, r * 0.86, r * 0.92, 0, 0, 7); g.fill();          // the face
  g.fillStyle = "#d9d2c4"; g.beginPath(); g.ellipse(cx, cy - r * 0.68, r * 0.7, r * 0.2, 0, 0, 7); g.fill();           // the wave under the scarf
  g.strokeStyle = "#3a3c48"; g.lineWidth = r * 0.07; g.lineCap = "round";
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * r * 0.34, cy + r * 0.02, r * 0.12, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); g.beginPath(); g.ellipse(cx + s * r * 0.34, cy + r * 0.06, r * 0.07, r * 0.09, 0, 0, 7); g.fillStyle = "#3a3c48"; g.fill(); }
  g.fillStyle = "#a8848a"; g.beginPath(); g.ellipse(cx, cy + r * 0.5, r * 0.14, r * 0.06, 0, 0, 7); g.fill();
  g.restore();
  // the glass: a soft streak and a few far lights in the tunnel
  const st = g.createLinearGradient(0, 0, W, H); st.addColorStop(0.15, "rgba(255,255,255,0)"); st.addColorStop(0.25, "rgba(220,230,255,0.10)"); st.addColorStop(0.32, "rgba(255,255,255,0)"); g.fillStyle = st; g.fillRect(0, 0, W, H);
  g.fillStyle = "rgba(255,226,160,0.5)"; for (const [x, y] of [[0.12, 0.2], [0.82, 0.74], [0.9, 0.18]]) { g.beginPath(); g.arc(W * x, H * y, W * 0.012, 0, 7); g.fill(); }
};

// ----------------------------------------------------------------------------------------------------- the church
/** pencil handwriting on a sheet: the line written letter by letter, each letter a touch off the line and turned, so
 *  it reads as a hand (the sans font alone looks typed). shake = how unsteady the hand is (0.3 normal, 1 shaky) */
const pencilLine = (g: G2, text: string, x: number, y: number, size: number, col: string, alpha: number, seed: number, shake = 0.3) => {
  const r = rng(seed);
  g.save(); g.font = `italic ${size}px ${FONT}`; g.textAlign = "left"; g.textBaseline = "alphabetic"; g.globalAlpha = alpha; g.fillStyle = col;
  let cx = x;
  for (const ch of text) {
    const w = g.measureText(ch).width;
    g.save(); g.translate(cx, y + (r() - 0.5) * size * 0.12 * shake * 2); g.rotate((r() - 0.5) * 0.18 * shake * 2); g.transform(1, 0, -0.18, 1, 0, 0);
    g.fillText(ch, 0, 0); g.restore();
    cx += w * (0.92 + r() * 0.1);
  }
  g.restore();
};
/** THE SIGN-IN SHEET (pass 3): the Actors Studio sheets were signed in pencil on plain paper, so a plain sheet taped to
 *  the wall (no clipboard, no clip), facing +z with its back on the wall at z 0, origin at its middle: a date line,
 *  invented names in pencil, and her signature as the next entry, a light grey shaky scrawl of "Marilyn Monroe" you
 *  can only just read (signed: false leaves it off). The pencil hangs on a string from a pushpin at the sheet's
 *  top right. */
export const signInSheet = (k: K, o: { signed?: boolean } = {}) => {
  // one painted card a margin larger than the paper (alpha): the sheet, its soft shadow on the wall and two strips of
  // old tape across the top corners, so the tape can run past the paper's edge onto the wall
  const SW = 0.216, SH = 0.28, M = 0.03, CW = SW + 2 * M, CH = SH + 2 * M;
  k.card(CW, CH, (g, W, H) => {
    const px = W / CW, x0 = M * px, y0 = M * px, w = SW * px, h = SH * px;
    g.clearRect(0, 0, W, H);
    g.save(); g.shadowColor = "rgba(40,30,20,0.35)"; g.shadowBlur = px * 0.006; g.shadowOffsetX = px * 0.002; g.shadowOffsetY = px * 0.003;
    g.fillStyle = "#e6e0cf"; g.fillRect(x0, y0, w, h); g.restore();
    g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip();
    // a little handling: a soft shade at the edges and a fold line a third down
    const gr = g.createRadialGradient(x0 + w / 2, y0 + h / 2, h * 0.25, x0 + w / 2, y0 + h / 2, h * 0.75); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(90,70,40,0.16)"); g.fillStyle = gr; g.fillRect(x0, y0, w, h);
    g.fillStyle = "rgba(120,100,70,0.12)"; g.fillRect(x0, y0 + h * 0.335, w, h * 0.004);
    const PEN = "#55555e";
    pencilLine(g, "Friday  Feb. 17", x0 + w * 0.1, y0 + h * 0.085, h * 0.05, PEN, 0.9, 401);
    g.strokeStyle = PEN; g.globalAlpha = 0.6; g.lineWidth = h * 0.003; g.beginPath(); g.moveTo(x0 + w * 0.09, y0 + h * 0.1); g.quadraticCurveTo(x0 + w * 0.35, y0 + h * 0.106, x0 + w * 0.6, y0 + h * 0.098); g.stroke(); g.globalAlpha = 1;
    // (round 1 note 14: the sheet is numbered, twelve names before hers; she signs the name she was born with, and
    // that is the name the voice upstairs calls: "Number thirteen! Norma Jeane!")
    const names = ["J. Hale", "R. Okun", "M. Byrne", "T. Fiore", "E. Carr", "D. Weiss", "L. Marsh", "A. Pirro", "S. Kaye", "B. Dunn", "G. Lund", "P. Novak"];
    const row = (i: number) => y0 + h * (0.165 + i * 0.0585);
    names.forEach((nm, i) => pencilLine(g, `${i + 1}. ${nm}`, x0 + w * (0.08 + 0.02 * ((i * 5) % 3)), row(i), h * (0.039 + 0.004 * ((i * 3) % 3)), PEN, 0.78 + 0.12 * ((i * 7) % 3) / 2, 410 + i));
    // her entry: very faint, slightly shaky, light grey
    if (o.signed !== false) pencilLine(g, "13. Norma Jeane", x0 + w * 0.085, row(12), h * 0.041, "#8e8e96", 0.55, 431, 0.85);
    g.restore();
    // the paper's edge, thin
    g.strokeStyle = "rgba(60,50,40,0.55)"; g.lineWidth = Math.max(1, px * 0.0012); g.strokeRect(x0, y0, w, h);
    // the tape: pale, half see-through, across the two top corners
    for (const s of [-1, 1]) {
      g.save(); g.translate(s < 0 ? x0 + px * 0.006 : x0 + w - px * 0.006, y0 + px * 0.006); g.rotate(-s * 0.75);
      g.fillStyle = "rgba(226,214,160,0.62)"; g.fillRect(-px * 0.026, -px * 0.008, px * 0.052, px * 0.016);
      g.strokeStyle = "rgba(150,135,90,0.5)"; g.lineWidth = Math.max(1, px * 0.0008); g.strokeRect(-px * 0.026, -px * 0.008, px * 0.052, px * 0.016);
      g.restore();
    }
  }, [0, 0, 0.002], { lit: true, alpha: true, px: 1000 });
  // the pushpin at the top right, the string from it and the pencil hanging beside the sheet
  k.cyl(0.006, 0.006, 0.006, "#b8312e", [SW / 2 + 0.012, SH / 2 - 0.03, 0.005], [Math.PI / 2, 0, 0], 10);
  k.bar([SW / 2 + 0.012, SH / 2 - 0.03, 0.007], [SW / 2 + 0.03, -0.06, 0.008], 0.0022, "#d9d2c0");
  k.bar([SW / 2 + 0.03, -0.06, 0.008], [SW / 2 + 0.034, -0.2, 0.01], 0.0065, "#e3b743");
  k.cyl(0.0065, 0.0018, 0.018, "#c9a77a", [SW / 2 + 0.0345, -0.209, 0.01], undefined, 8);
};
/** a paper cup (waxed, a fluted rim) */
export const paperCup = (k: K) => {
  k.cyl(0.035, 0.048, 0.1, "#f2efe6", [0, 0.05, 0], undefined, 16);
  k.cyl(0.05, 0.05, 0.008, "#d9d2c4", [0, 0.1, 0], undefined, 16);
  k.cyl(0.044, 0.044, 0.004, "#7a5236", [0, 0.088, 0], undefined, 16);
};

// ----------------------------------------------------------------------------------------------------- the hall
/** THE WORK LIGHT: a tripod stand, a pole, a round reflector with a bare bulb (lit) */
export const workLight = (k: K, o: { h?: number; lit?: boolean } = {}) => {
  const h = o.h ?? 2.2, m = "#2a2a30";
  for (let i = 0; i < 3; i++) { const a = i * 2.094; k.bar([0, 0.5, 0], [Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45], 0.015, m); }
  k.cyl(0.02, 0.02, h, m, [0, h / 2, 0], undefined, 10);
  const pts: THREE.Vector2[] = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(0.03 + 0.2 * Math.sin(t * 1.3), -0.18 * Math.cos(t * 1.3) + 0.18)); }
  const rf = k.add(new THREE.LatheGeometry(pts, 28), k.flat("#9a9ea6", 0.4), [0, h + 0.05, 0.06], [-Math.PI / 2 - 0.5, 0, 0]);
  (rf.material as THREE.Material).side = THREE.DoubleSide;
  k.ball(0.07, o.lit === false ? k.flat("#e9e4d6", 0.2) : k.glow("#fffaf0"), [0, h + 0.05 + 0.08, 0.06 + 0.12]);
};
/** a bottle of whiskey (amber glass, a label) and a squat glass */
export const whiskey = (k: K) => {
  k.cyl(0.05, 0.05, 0.2, k.flat("#8a4e1e", 0.2), [0, 0.1, 0], undefined, 16);
  k.cyl(0.05, 0.02, 0.05, k.flat("#8a4e1e", 0.2), [0, 0.225, 0], undefined, 16);
  k.cyl(0.018, 0.018, 0.07, k.flat("#8a4e1e", 0.2), [0, 0.28, 0], undefined, 12); k.cyl(0.02, 0.02, 0.025, "#2a2430", [0, 0.32, 0], undefined, 12);
  k.card(0.07, 0.07, (g, W, H) => { g.fillStyle = "#efe2c0"; g.fillRect(0, 0, W, H); g.fillStyle = "#7a1f2b"; g.fillRect(0, H * 0.35, W, H * 0.22); g.fillStyle = "#2a2430"; g.fillRect(W * 0.2, H * 0.12, W * 0.6, H * 0.08); }, [0, 0.1, 0.051], { lit: true, px: 600 });
};
export const glass = (k: K, full = 0.3) => {
  k.cyl(0.032, 0.03, 0.07, k.flat("#dde6ec", 0.12), [0, 0.035, 0], undefined, 16);
  if (full > 0) k.cyl(0.028, 0.028, 0.07 * full, k.flat("#b06a2a", 0.2), [0, 0.005 + 0.035 * full, 0], undefined, 16);
};
/** Anna's cheap suitcase: cardboard brown with two straps and a handle (stands on its end, origin at its foot) */
export const suitcase = (k: K) => {
  k.box(0.46, 0.34, 0.14, "#9a7a52", [0, 0.17, 0], undefined, { r: 0.025 });
  for (const x of [-0.12, 0.12]) k.box(0.04, 0.345, 0.145, "#5a3e2a", [x, 0.17, 0], undefined, { r: 0.01 });
  k.box(0.12, 0.03, 0.03, "#3a2a20", [0, 0.36, 0], undefined, { r: 0.012 });
  for (const x of [-0.2, 0.2]) k.box(0.03, 0.03, 0.15, "#c9a24e", [x, 0.3, 0]);
};
/** a door flat: a framed canvas wall with a working door (closed, or open by `open` radians), for the playing area */
export const doorFlat = (k: K, o: { w?: number; h?: number; open?: number } = {}) => {
  const w = o.w ?? 2.0, h = o.h ?? 2.2, dw = 0.7, dh = 1.75;
  const side = (w - dw) / 2;
  for (const s of [-1, 1]) k.box(side, h, 0.05, "#b9ae98", [s * (dw / 2 + side / 2), h / 2, 0]);
  k.box(dw, h - dh, 0.05, "#b9ae98", [0, dh + (h - dh) / 2, 0]);
  for (const s of [-1, 1]) k.box(0.06, dh, 0.07, "#6a5440", [s * (dw / 2 + 0.03), dh / 2, 0.01]);
  k.box(dw + 0.12, 0.06, 0.07, "#6a5440", [0, dh + 0.03, 0.01]);
  const door = child(k, [-dw / 2, 0, 0], -(o.open ?? 0));
  door.box(dw - 0.02, dh - 0.02, 0.035, "#7a6450", [dw / 2, dh / 2, 0]);
  door.box(dw * 0.7, dh * 0.3, 0.01, "#6a5644", [dw / 2, dh * 0.7, 0.02]); door.box(dw * 0.7, dh * 0.3, 0.01, "#6a5644", [dw / 2, dh * 0.3, 0.02]);
  door.ball(0.025, "#c9a24e", [dw - 0.08, dh * 0.5, 0.04]);
  // the braces behind (it is a flat)
  for (const s of [-1, 1]) k.bar([s * (w / 2 - 0.1), h * 0.8, -0.03], [s * (w / 2 - 0.1), 0, -0.8], 0.02, "#8a7458");
};
/** a wooden folding chair (seat 0.44 high; facing +z) */
export const foldingChair = (k: K, coat?: string) => {
  const wd = "#8a6a4a";
  k.box(0.4, 0.03, 0.38, wd, [0, 0.44, 0]); k.box(0.38, 0.14, 0.025, wd, [0, 0.78, -0.19]);
  for (const s of [-1, 1]) { k.bar([s * 0.18, 0, 0.18], [s * 0.18, 0.86, -0.2], 0.014, "#4a3a2c"); k.bar([s * 0.18, 0, -0.18], [s * 0.18, 0.44, 0.17], 0.014, "#4a3a2c"); }
  if (coat) k.box(0.42, 0.45, 0.08, coat, [0, 0.58, -0.24], [0.15, 0, 0], { r: 0.04 });
};
/** a smoke haze card (transparent, NOINK): soft blotches */
export const haze = (k: K, w: number, h: number, at: V3, a = 0.18, ry = 0) => {
  const t = paint(256, 256, (g, W, H) => { const r = rng(91); for (let i = 0; i < 14; i++) { const x = W * r(), y = H * (0.2 + 0.6 * r()), rr = W * (0.15 + 0.2 * r()); const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, `rgba(235,230,222,${a})`); gr.addColorStop(1, "rgba(235,230,222,0)"); g.fillStyle = gr; g.fillRect(0, 0, W, H); } });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false }));
  m.position.set(...at); m.rotation.y = ry; m.layers.set(31); m.layers.enable(0); m.userData.noMask = true; k.group.add(m); return m;
};
