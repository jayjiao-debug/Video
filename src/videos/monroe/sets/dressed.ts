// THE FIVE PLACES, DRESSED (round 1 notes, 6 Dec 2026): what each place is given on top of its bones, built with the
// one hand of sets/dress.ts. Called from sets/v8_places.ts. Positions are LOCAL to the place.
import * as THREE from "three";
import { child, paint, rgba, shade, rng, type G2, type K, type V3 } from "./kit";
import {
  Batch, mBox, decal, pavingMat, asphaltMat, kerb, manhole, grate, marking, puddle, paintBrick, paintWindow, windowRow, paintCornice, paintSign, paintShopWindow,
  paintDoor, paintPoster, front, folkRow, paintSkyline, mailbox, litterBasket, streetSign, trafficLight, paperBundles, crate, awning, bracketLamp, fireEscape,
  ashCan, sedan, streetTree, fitText, INK,
} from "./dress";

const TAU = Math.PI * 2;
const pen = (g: G2, w: number, a = 0.88, col = INK) => { g.strokeStyle = rgba(col, a); g.lineWidth = w; g.lineJoin = "round"; g.lineCap = "round"; };
const seg = (g: G2, x0: number, y0: number, x1: number, y1: number) => { g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); };

// ======================================================================================================== P1 the street
/** dressed stone (ashlar): big blocks with ink joints */
const ashlar = (g: G2, x: number, y: number, w: number, h: number, s: number, col: string, seed: number, bh = 0.45, bw = 0.9) => {
  const r = rng(seed); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = col; g.fillRect(x, y, w, h);
  const rows = Math.ceil(h / (bh * s));
  for (let row = 0; row < rows; row++) for (let c = -1; c < w / (bw * s) + 1; c++) { const bx = x + (c + (row % 2) * 0.5) * bw * s, by = y + h - (row + 1) * bh * s; g.fillStyle = shade(col, 0.95 + 0.1 * r()); g.fillRect(bx, by, bw * s, bh * s); pen(g, Math.max(1.2, 0.01 * s), 0.55); g.strokeRect(bx, by, bw * s, bh * s); }
  g.restore();
};
/** THE STREET's ground, fronts and furniture. mm = the gold state (dusk: windows and shops lit). */
export const dressStreet = (k: K, mm: boolean) => {
  // ---------------------------------------------------------------------------------------------- the ground
  const pave = pavingMat(k, { base: "#7b8087", m: 3.6, seed: 17 });
  const HX0 = 1.0, HX1 = 2.2, HZ0 = -1.28, HZ1 = 0.8;                               // the subway opening
  k.floor(-8, HX0, -3.2, 10, pave); k.floor(HX1, 2.4, -3.2, 10, pave); k.floor(HX0, HX1, -3.2, HZ0, pave); k.floor(HX0, HX1, HZ1, 10, pave);
  kerb(k, [2.5, 0, -3.2], [2.5, 0, 10]);
  k.floor(2.6, 12.1, -20, 12, asphaltMat(k, { seed: 9 }), -0.02);
  // the gutter: a darker wet strip along the kerb; the far pavement and its kerb
  k.floor(2.62, 3.0, -20, 12, k.flat("#484c53", 0.3), -0.018);
  k.floor(12.3, 14.2, -20, 12, pave); kerb(k, [12.2, 0, -20], [12.2, 0, 12]);
  // lane dashes, a crossing's two lines, a stop line
  for (let z = -18; z < 11; z += 1.9) marking(k, 0.1, 0.9, [7.4, -0.02, z]);
  for (const z of [3.9, 6.1]) marking(k, 9.2, 0.13, [7.4, -0.02, z]);
  marking(k, 4.4, 0.26, [5.0, -0.02, 3.2]);
  manhole(k, [6.0, -0.02, 0.4], 0.38, 2); manhole(k, [9.4, -0.02, -5.5], 0.38, 3); manhole(k, [-1.1, 0, 2.9], 0.24, 4); manhole(k, [-3.3, 0, 5.6], 0.2, 5);
  grate(k, [2.86, -0.02, 1.7], Math.PI / 2); grate(k, [2.86, -0.02, -7.2], Math.PI / 2);
  puddle(k, [3.25, -0.02, -1.0], 1.3, 0.6, mm ? "#5a5870" : "#aab2bc", 3); puddle(k, [3.1, -0.02, 6.4], 0.9, 0.5, mm ? "#5a5870" : "#aab2bc", 5);
  // a few stains and scraps on the pavement (a flattened carton, a newspaper sheet)
  decal(k, 0.34, 0.26, [0.2, 0.004, 4.9], (g, W, H) => { g.clearRect(0, 0, W, H); pen(g, 3, 0.7); g.fillStyle = "#e2dccb"; g.beginPath(); g.moveTo(W * 0.05, H * 0.2); g.lineTo(W * 0.9, H * 0.06); g.lineTo(W * 0.95, H * 0.8); g.lineTo(W * 0.15, H * 0.94); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#8a8478"; for (let l = 0; l < 5; l++) g.fillRect(W * 0.2, H * (0.25 + l * 0.12), W * 0.6, H * 0.04); }, { ry: 0.5, px: 300 });
  decal(k, 0.2, 0.16, [-3.6, 0.004, 2.2], (g, W, H) => { g.clearRect(0, 0, W, H); pen(g, 3, 0.7); g.fillStyle = "#c9a26a"; g.fillRect(W * 0.1, H * 0.1, W * 0.8, H * 0.8); g.strokeRect(W * 0.1, H * 0.1, W * 0.8, H * 0.8); }, { ry: -0.4, px: 300 });

  // ---------------------------------------------------------------------------------------------- the theatre
  const TH = 10.4, brickCol = "#8d7f76", stone = "#cfc6b4", brass = "#b8964a";
  k.box(8.4, TH, 0.4, k.flat(brickCol), [-1.6, TH / 2, -3.4], undefined, { cast: false });
  k.box(0.4, TH, 16, k.flat(brickCol), [2.45, TH / 2, -11.4], undefined, { cast: false });
  const DOORS = [-2.3, -0.5, 1.3];
  front(k, 8.4, TH, [-1.6, TH / 2, -3.195], 0, (g, s, W, H, glow) => {
    const X = (wx: number) => (wx + 5.8) * s, Y = (wy: number) => (TH - wy) * s;
    if (!glow) {
      paintBrick(g, 0, 0, W, Y(3.25), s, brickCol, 11);
      ashlar(g, 0, Y(3.25), W, H - Y(3.25), s, stone, 12);
      // the string courses and the cornice
      pen(g, 0.012 * s); for (const y of [3.25, 6.95]) { g.fillStyle = stone; g.fillRect(0, Y(y + 0.16), W, 0.16 * s); g.strokeRect(-4, Y(y + 0.16), W + 8, 0.16 * s); g.fillStyle = rgba(INK, 0.2); g.fillRect(0, Y(y), W, 0.06 * s); }
      paintCornice(g, 0, 0, W, 0.5 * s, s, stone);
      // the plinth: dark polished stone
      g.fillStyle = "#3d373c"; g.fillRect(0, Y(0.5), W, 0.5 * s); pen(g, 0.012 * s); seg(g, 0, Y(0.5), W, Y(0.5)); g.fillStyle = rgba("#ffffff", 0.08); g.fillRect(0, Y(0.5), W, 0.07 * s);
      // a carved name over the doors, left of the marquee
      fitText(g, "PLAYHOUSE", X(-3.6), Y(2.86), 2.4 * s, 0.3 * s, { col: shade(stone, 0.62) });
    }
    // upper windows: tall arched ones on the first floor, plain sashes above
    windowRow(g, s, X(-5.5), X(2.3), Y(6.55), 5, 0.95, 1.75, (i) => ({ arch: true, lit: mm && i % 2 === 0, glow, stone, curtain: "#7a2f3a" }));
    windowRow(g, s, X(-5.5), X(2.3), Y(9.0), 6, 0.8, 1.3, (i) => ({ lit: mm && (i * 5) % 3 !== 0, glow, stone, blind: 0.3 + 0.2 * (i % 3), bars: 2 }));
    // the three pairs of glass doors, brass framed, a lit fanlight over each
    for (const dx of DOORS) {
      if (!glow) { g.fillStyle = "#2a2428"; g.fillRect(X(dx - 0.66), Y(2.62), 1.32 * s, 2.62 * s); pen(g, 0.012 * s); g.strokeRect(X(dx - 0.66), Y(2.62), 1.32 * s, 2.62 * s); }
      for (const sd of [-1, 1]) paintDoor(g, X(dx + (sd < 0 ? -0.58 : 0.02)), Y(2.5), 0.56 * s, 2.5 * s, s, { col: brass, glazed: true, lit: mm, glow, transom: 0.42, knobLeft: sd > 0 });
    }
    // poster cases between the doors, and the box office with its grille
    if (!glow) {
      [-1.4, 0.4].forEach((px, i) => paintPoster(g, X(px - 0.3), Y(2.0), 0.6 * s, 0.95 * s, i, { frame: brass }));
      paintPoster(g, X(-5.35), Y(2.1), 0.7 * s, 1.1 * s, 4, { frame: brass });
      paintSign(g, X(-4.35), Y(2.5), 1.1 * s, 0.24 * s, s, "BOX OFFICE", "#2a2428", "#e9d9a8");
    }
    paintWindow(g, X(-4.25), Y(2.15), 0.9 * s, 1.2 * s, s, { lit: mm, glow, stone: brass, frame: "#2a2428", sill: false, bars: 2 });
    if (!glow) { pen(g, 0.01 * s, 0.8, "#e9d9a8"); for (let i = 1; i < 6; i++) seg(g, X(-4.25) + i * 0.15 * s, Y(1.55), X(-4.25) + i * 0.15 * s, Y(0.98)); g.fillStyle = brass; g.fillRect(X(-4.4), Y(0.98), 1.2 * s, 0.07 * s); pen(g, 0.012 * s); g.strokeRect(X(-4.4), Y(0.98), 1.2 * s, 0.07 * s); }
  }, { px: 150, glow: mm });
  // built: the door surrounds, the cornice, the string course ends, a brass rail in front of the doors
  { const b = new Batch(); for (const dx of DOORS) { b.box(1.5, 0.14, 0.16, [dx, 2.7, -3.12]); for (const sd of [-1, 1]) b.box(0.1, 2.64, 0.14, [dx + sd * 0.72, 1.32, -3.13]); } b.box(1.3, 0.1, 0.2, [-3.8, 0.95, -3.1]); b.into(k, shade(stone, 0.92)); }
  k.box(8.7, 0.34, 0.5, stone, [-1.6, TH - 0.2, -3.1]); k.box(0.5, 0.34, 16.2, stone, [2.5, TH - 0.2, -11.3]);
  // the theatre's side on the avenue: brick, the stage door under a lamp, bills pasted up, a painted wall sign, a ladder
  front(k, 16, TH, [2.655, TH / 2, -11.4], Math.PI / 2, (g, s, W, H, glow) => {
    const X = (wz: number) => (-3.4 - wz) * s, Y = (wy: number) => (TH - wy) * s;          // (the card's left is the corner at z -3.4)
    if (!glow) {
      paintBrick(g, 0, 0, W, H, s, brickCol, 13); paintCornice(g, 0, 0, W, 0.5 * s, s, stone);
      ashlar(g, 0, Y(0.9), W, 0.9 * s, s, shade(stone, 0.9), 14, 0.45, 1.1);
      // the painted wall sign, old and thin
      g.save(); g.globalAlpha = 0.55; g.fillStyle = "#e9e0c8"; g.fillRect(X(-5.2), Y(8.6), 5.4 * s, 2.6 * s); g.globalAlpha = 0.7; fitText(g, "SEATS NOW", X(-7.9), Y(7.75), 4.8 * s, 0.9 * s, { col: "#7a2f3a" }); fitText(g, "at the box office", X(-7.9), Y(6.75), 4.4 * s, 0.5 * s, { col: "#3a3438", weight: "bold", italic: true }); g.restore();
      [0, 1, 2, 3].forEach((i) => paintPoster(g, X(-4.3 - i * 0.72), Y(2.25 - 0.05 * (i % 2)), 0.62 * s, 0.9 * s, i + 2, { torn: i === 2 }));
      paintSign(g, X(-9.25), Y(2.75), 1.1 * s, 0.26 * s, s, "STAGE DOOR", "#2a2428", "#e9d9a8");
    }
    paintDoor(g, X(-9.1), Y(2.35), 0.8 * s, 2.35 * s, s, { col: "#4a5a4e", lit: mm, glow, transom: 0.35 });
    windowRow(g, s, X(-11), X(-16), Y(5.6), 3, 0.8, 1.3, (i) => ({ lit: mm && i !== 1, glow, stone, blind: 0.5, bars: 2 }));
    windowRow(g, s, X(-11), X(-16), Y(8.4), 3, 0.8, 1.3, (i) => ({ lit: mm && i === 1, glow, stone, blind: 0.3, bars: 2 }));
  }, { px: 110, glow: mm });
  bracketLamp(child(k, [2.67, 2.95, -12.9], Math.PI / 2), mm, { arm: 0.3 });
  // ---------------------------------------------------------------------------------------------- the marquee's own
  // (its board, bulbs and base are built in v8_places.ts) the soffit's lamps, and a blade sign's bracket
  const soffit = k.card(4.3, 1.24, (g, W, H) => { g.fillStyle = mm ? "#5a4636" : "#4a3d36"; g.fillRect(0, 0, W, H); for (let a = 0; a < 15; a++) for (let b = 0; b < 4; b++) { const x = W * (a + 0.5) / 15, y = H * (b + 0.5) / 4; if (mm) { const gr = g.createRadialGradient(x, y, 0, x, y, W * 0.03); gr.addColorStop(0, "rgba(255,240,190,0.95)"); gr.addColorStop(1, "rgba(255,210,120,0)"); g.fillStyle = gr; g.fillRect(x - W * 0.03, y - W * 0.03, W * 0.06, W * 0.06); } g.fillStyle = mm ? "#fff6d8" : "#8a8276"; g.beginPath(); g.arc(x, y, W * 0.008, 0, TAU); g.fill(); } }, [1.4, 3.155, -2.75], { lit: !mm, px: 120 });
  soffit.rotation.set(Math.PI / 2, 0, 0);
  for (const sx of [-1, 1]) k.card(1.24, 0.62, (g, W, H) => { g.fillStyle = "#3a2f2a"; g.fillRect(0, 0, W, H); fitText(g, "PLAYHOUSE", W / 2, H * 0.52, W * 0.84, H * 0.5, { col: mm ? "#ffe9a8" : "#a89e90" }); for (let x = 8; x < W; x += 16) for (const y of [7, H - 7]) { g.fillStyle = mm ? "#ffe9a8" : "#6a625a"; g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); } }, [1.4 + sx * 2.205, 3.76, -2.72], { ry: sx * Math.PI / 2, lit: !mm, ink: true, px: 200 });
  for (const sx of [-1, 1]) k.bar([1.4 + sx * 2.0, 4.2, -2.2], [1.4 + sx * 2.0, 5.6, -3.15], 0.018, "#2e3034");      // the marquee's stay rods

  // ---------------------------------------------------------------------------------------------- the shops (west)
  const SHOPS: { name: string; sub?: string; kind: number; wall: string; sign: [string, string]; aw: [string, string] }[] = [
    { name: "DELICATESSEN", kind: 1, wall: "#84766c", sign: ["#7a2f2a", "#f2e6c9"], aw: ["#e9e2d0", "#7a2f2a"] },
    { name: "HATS", sub: "cleaned & blocked", kind: 0, wall: "#7b7e84", sign: ["#23324a", "#e9d9a8"], aw: ["#e9e2d0", "#2f4a6a"] },
    { name: "SHOE REPAIR", kind: 2, wall: "#8c7c68", sign: ["#2a2a2e", "#e3b743"], aw: ["#e3d9b8", "#5a6a4a"] },
    { name: "DRUGS", sub: "soda · cigars", kind: 3, wall: "#767b80", sign: ["#1f5a4e", "#f2e6c9"], aw: ["#f2e6c9", "#1f5a4e"] },
    { name: "BARBER", kind: 4, wall: "#86786e", sign: ["#f2efe6", "#c8152f"], aw: ["#f2efe6", "#c8152f"] },
  ];
  const SH = 9.2;
  SHOPS.forEach((S, i) => {
    const zc = -1.4 + i * 2.6, h = SH - (i % 2) * 0.9;
    k.box(0.4, h, 2.56, k.flat(S.wall), [-5.2, h / 2, zc], undefined, { cast: false });
    front(k, 2.56, h, [-4.994, h / 2, zc], Math.PI / 2, (g, s, W, H, glow) => {
      const Y = (wy: number) => (h - wy) * s;
      if (!glow) {
        paintBrick(g, 0, 0, W, Y(3.1), s, S.wall, 30 + i); paintCornice(g, 0, 0, W, 0.42 * s, s, shade(S.wall, 1.25));
        g.fillStyle = shade(S.wall, 0.62); g.fillRect(0, Y(3.1), W, 3.1 * s); pen(g, 0.012 * s); g.strokeRect(0, Y(3.1), W, 3.1 * s);          // the shop's painted woodwork
        paintSign(g, 0.08 * s, Y(3.02), W - 0.16 * s, 0.5 * s, s, S.name, S.sign[0], S.sign[1], { sub: S.sub });
        g.fillStyle = shade(S.wall, 0.5); g.fillRect(0.14 * s, Y(0.55), 1.5 * s, 0.55 * s); g.strokeRect(0.14 * s, Y(0.55), 1.5 * s, 0.55 * s);       // the stall riser
        pen(g, 0.012 * s); seg(g, 0, Y(0.0) - 2, W, Y(0.0) - 2);
      }
      paintShopWindow(g, 0.14 * s, Y(2.4), 1.5 * s, 1.85 * s, s, S.kind, { lit: mm, glow });
      paintDoor(g, 1.74 * s, Y(2.4), 0.7 * s, 2.4 * s, s, { col: shade(S.sign[0], 0.9), glazed: true, lit: mm, glow, transom: 0.36, num: String(214 + 2 * i) });
      for (let f = 0; f < 3; f++) if (3.75 + f * 1.8 + 1.3 < h - 0.4) windowRow(g, s, 0.1 * s, W - 0.1 * s, Y(3.75 + f * 1.8 + 1.25), 2, 0.78, 1.25, (j) => ({ lit: mm && (i + f + j) % 3 !== 0, glow, blind: (i + f * 2 + j) % 4 === 0 ? 0 : 0.25 + 0.2 * ((i + j + f) % 3), curtain: (i + f + j) % 4 === 1 ? ["#9a4a4a", "#4a6a8a", "#c9b27a"][(i + j) % 3] : undefined, bars: 2, flower: (i * 3 + f + j) % 5 === 2 }));
    }, { px: 190, glow: mm });
    k.box(0.5, 0.3, 2.62, shade(S.wall, 1.2), [-5.12, h - 0.16, zc]);                                         // the built cornice
    k.box(0.12, 0.56, 2.44, shade(S.sign[0], 0.8), [-4.96, 2.78, zc], undefined, { cast: false });               // the sign board, standing out
    awning(child(k, [-4.9, 2.44, zc + 0.24], Math.PI / 2), 1.62, 0.85, 0.42, S.aw[0], S.aw[1]);
    if (i % 2 === 0) fireEscape(child(k, [-4.99, 0, zc], Math.PI / 2), -0.95, 0.95, [3.45, 5.25, 7.05].filter((y) => y < h - 1.4));
  });
  // a barber's pole and a hanging blade sign, a shop lamp
  { const p = child(k, [-4.86, 1.5, 9.75]); p.cyl(0.07, 0.07, 0.7, "#f2efe6", [0, 0, 0], undefined, 14); for (const y of [-0.38, 0.38]) p.ball(0.085, "#c9ccd2", [0, y, 0]); }
  k.card(0.5, 0.62, (g, W, H) => { g.fillStyle = "#23324a"; g.fillRect(0, 0, W, H); pen(g, 5, 1, "#e9d9a8"); g.strokeRect(8, 8, W - 16, H - 16); g.fillStyle = "#e9d9a8"; g.beginPath(); g.ellipse(W / 2, H * 0.56, W * 0.34, H * 0.07, 0, 0, TAU); g.fill(); g.beginPath(); g.roundRect(W * 0.32, H * 0.3, W * 0.36, H * 0.26, 8); g.fill(); fitText(g, "HATS", W / 2, H * 0.8, W * 0.7, H * 0.16, { col: "#e9d9a8" }); }, [-4.55, 3.5, 2.3], { lit: true, ink: true, px: 260, ry: 0 });
  k.bar([-4.98, 3.86, 2.3], [-4.28, 3.86, 2.3], 0.014, "#2e3034");
  bracketLamp(child(k, [-4.98, 3.2, -0.1], Math.PI / 2), mm, { arm: 0.34 });

  // ---------------------------------------------------------------------------------------------- across the avenue
  // one long painted row of houses with shops (the far pavement's people stand in front of it)
  const ROW: { w: number; h: number; wall: string; name: string; kind: number; sign: [string, string] }[] = [
    { w: 5.2, h: 10.5, wall: "#8a7468", name: "HOTEL", kind: 3, sign: ["#7a2f2a", "#f2e6c9"] }, { w: 4.4, h: 8.6, wall: "#7b7e84", name: "LUNCH", kind: 1, sign: ["#e9e2d0", "#7a2f2a"] },
    { w: 5.6, h: 11.6, wall: "#8f8170", name: "RADIO · RECORDS", kind: 0, sign: ["#23324a", "#e9d9a8"] }, { w: 4.2, h: 9.4, wall: "#75706c", name: "BAR & GRILL", kind: 4, sign: ["#2a2a2e", "#e3b743"] },
    { w: 5.4, h: 10.8, wall: "#84786a", name: "CLEANERS", kind: 2, sign: ["#1f5a4e", "#f2e6c9"] }, { w: 5.2, h: 8.9, wall: "#7e8288", name: "CIGARS", kind: 3, sign: ["#f2efe6", "#c8152f"] },
  ];
  const RW = ROW.reduce((a, b) => a + b.w, 0), RH = 12;
  front(k, RW, RH, [14.25, RH / 2, -4], -Math.PI / 2, (g, s, W, H, glow) => {
    let x0 = 0;
    ROW.forEach((B, i) => {
      const x = x0 * s, w = B.w * s, top = (RH - B.h) * s, Y = (wy: number) => (RH - wy) * s;
      if (!glow) {
        paintBrick(g, x, top, w, H - top, s, B.wall, 50 + i, { dense: 0.7 }); paintCornice(g, x, top, w, 0.45 * s, s, shade(B.wall, 1.22));
        pen(g, 0.02 * s); g.strokeRect(x, top, w, H - top);
        g.fillStyle = shade(B.wall, 0.6); g.fillRect(x, Y(3.2), w, 3.2 * s); g.strokeRect(x, Y(3.2), w, 3.2 * s);
        paintSign(g, x + 0.15 * s, Y(3.1), w - 0.3 * s, 0.6 * s, s, B.name, B.sign[0], B.sign[1]);
        // a water tank on some roofs
        if (i % 2 === 0) { const tx = x + w * 0.3, tw = 1.5 * s, th = 1.5 * s; g.fillStyle = "#6a5a4c"; g.fillRect(tx, top - th * 1.15, tw, th); g.strokeRect(tx, top - th * 1.15, tw, th); g.beginPath(); g.moveTo(tx - tw * 0.08, top - th * 1.15); g.lineTo(tx + tw / 2, top - th * 1.6); g.lineTo(tx + tw * 1.08, top - th * 1.15); g.closePath(); g.fill(); g.stroke(); for (const lx of [0.15, 0.85]) seg(g, tx + tw * lx, top - th * 0.15, tx + tw * lx, top); for (let b = 1; b < 4; b++) seg(g, tx, top - th * 1.15 + th * b / 4, tx + tw, top - th * 1.15 + th * b / 4); }
      }
      paintShopWindow(g, x + 0.2 * s, Y(2.4), w * 0.55, 1.9 * s, s, B.kind, { lit: mm, glow });
      paintDoor(g, x + w * 0.68, Y(2.4), 0.9 * s, 2.4 * s, s, { col: shade(B.sign[0], 0.9), glazed: true, lit: mm, glow, transom: 0.4 });
      const n = Math.round(B.w / 1.35);
      for (let f = 0; 3.9 + f * 1.85 + 1.4 < B.h - 0.5; f++) windowRow(g, s, x + 0.2 * s, x + w - 0.2 * s, Y(3.9 + f * 1.85 + 1.3), n, 0.8, 1.3, (j) => ({ lit: mm && (i * 3 + f * 5 + j * 7) % 5 < 3, glow, blind: (i + f + j) % 3 === 0 ? 0 : 0.2 + 0.25 * ((i + j * 2 + f) % 3), bars: 2, curtain: (i + f * 3 + j) % 5 === 1 ? "#9a6a5a" : undefined }));
      x0 += B.w;
    });
  }, { px: 64, alpha: true, glow: mm });
  { let z = -4 + RW / 2; ROW.forEach((B, i) => { const zc = z - B.w / 2; if (i % 2 === 1) awning(child(k, [14.2, 2.5, zc + 0.5], -Math.PI / 2), B.w * 0.56, 1.0, 0.5, "#e9e2d0", B.sign[0] === "#e9e2d0" ? "#7a2f2a" : B.sign[0]); z -= B.w; }); }
  folkRow(k, 13, 1.42, [13.2, 0.71, -1.5], 11, 7, { ry: -Math.PI / 2, back: 0.5 });
  // ---------------------------------------------------------------------------------------------- the far end of the avenue
  k.card(40, 26, (g, W, H) => paintSkyline(g, W, H, mm ? { sky: ["#2e3350", "#6a5f7c"], near: "#3a3d52", far: "#5a5a78", lit: true, night: true, seed: 4 } : { sky: ["#b9c0c9", "#d3d7dc"], near: "#7e848e", far: "#a9aeb6", seed: 4 }), [7.4, 12, -20.5], { px: 36 });

  // ---------------------------------------------------------------------------------------------- the street's furniture
  // the corner by the theatre: a street-name post, the traffic signal, a mail box, a litter basket
  streetSign(child(k, [2.42, 0, -3.25]), "W 44 ST", "BROADWAY");
  trafficLight(child(k, [2.22, 0, 4.9], 0), { on: "green", lit: mm });
  mailbox(child(k, [-0.2, 0, -2.85], 0));
  litterBasket(child(k, [2.3, 0, 6.2]));
  // a second lamp post down the pavement, cars at the kerbs
  { const lp = child(k, [2.25, 0, 8.6]); lp.cyl(0.06, 0.08, 4.2, "#2e3034", [0, 2.1, 0]); lp.bar([0, 4.1, 0], [-0.5, 4.25, 0], 0.04, "#2e3034"); lp.ball(0.16, mm ? k.glow("#fff0c8") : k.flat("#c9ccd0", 0.4), [-0.55, 4.1, 0], [1, 1.3, 1]); }
  sedan(child(k, [11.35, 0, 2.0], 0), "#6a3a3a", { lit: false }); sedan(child(k, [11.35, 0, -6.4], 0), "#3a4a6a", { lit: mm });
  streetSign(child(k, [12.5, 0, 4.6]), "BROADWAY", "W 44 ST");
  ashCan(child(k, [-4.72, 0, 0.05])); ashCan(child(k, [-4.7, 0, 5.2], 0.6), { lidOff: true });
  crate(child(k, [-4.62, 0, 2.6], 0.2), 0.5, 0.3, 0.36); crate(child(k, [-4.6, 0.3, 2.62], -0.15), 0.44, 0.26, 0.32, "#b8946a");
};

/** THE NEWSSTAND's goods (in the stand's own frame: its front toward +z, 1.7 m wide): a sign on the roof, comics on a
 *  line under the awning, sweets and cigarettes on the counter, a bill board leaning at its corner, tied bundles */
export const dressNewsstand = (k: K) => {
  const G = "#2f5a44";
  k.card(1.5, 0.34, (g, W, H) => { g.fillStyle = "#e9e2d0"; g.fillRect(0, 0, W, H); pen(g, H * 0.05, 1, G); g.strokeRect(H * 0.08, H * 0.08, W - H * 0.16, H - H * 0.16); fitText(g, "NEWS · MAGAZINES · CANDY", W / 2, H * 0.54, W * 0.9, H * 0.5, { col: G }); }, [0, 2.62, -0.12], { lit: true, ink: true, px: 260 });
  for (const sx of [-0.6, 0.6]) k.bar([sx, 2.4, -0.14], [sx, 2.5, -0.14], 0.015, "#26402f");
  // the line of comics (painted, cut out)
  k.card(1.6, 0.3, (g, W, H) => {
    g.clearRect(0, 0, W, H); pen(g, 2.5, 0.8); seg(g, 0, H * 0.08, W, H * 0.12);
    const cols = ["#e3b743", "#c43a3a", "#2e6a9a", "#f2e6c9", "#1f6b5a", "#e07a2e", "#6a3a8a", "#d9483b"];
    for (let i = 0; i < 8; i++) { const x = W * (0.03 + i * 0.121), y = H * 0.12, w = W * 0.1, h = H * 0.8; g.save(); g.translate(x + w / 2, y); g.rotate((i % 3 - 1) * 0.05); g.fillStyle = cols[i]; g.fillRect(-w / 2, 0, w, h); pen(g, 2.5, 0.85); g.strokeRect(-w / 2, 0, w, h); g.fillStyle = i % 4 === 3 ? "#2a2430" : "#fbf6ec"; g.fillRect(-w * 0.36, h * 0.1, w * 0.72, h * 0.16); g.beginPath(); g.arc(0, h * 0.58, w * 0.26, 0, TAU); g.fill(); g.fillStyle = "#8a8478"; g.fillRect(-w * 0.1, -4, w * 0.2, 9); g.restore(); }
  }, [0, 2.12, 0.02], { lit: true, alpha: true, px: 300 });
  // on the counter: boxes of sweets, cigarette packs, a coin dish, the price card
  { const b = new Batch(), b2 = new Batch(), b3 = new Batch();
    for (let i = 0; i < 6; i++) (i % 3 === 0 ? b : i % 3 === 1 ? b2 : b3).box(0.1, 0.05, 0.14, [0.3 + (i % 3) * 0.12, 0.785 + Math.floor(i / 3) * 0.05, 0.27], [0.25, 0, 0]);
    b.into(k, "#c43a3a"); b2.into(k, "#e3b743"); b3.into(k, "#f2efe6");
    k.cyl(0.07, 0.085, 0.025, "#c9ccd2", [-0.74, 0.775, 0.28], undefined, 14); }
  k.card(0.2, 0.1, (g, W, H) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, W, H); pen(g, 3); g.strokeRect(1, 1, W - 2, H - 2); fitText(g, "PAPERS 5¢", W / 2, H * 0.55, W * 0.86, H * 0.6, { col: "#2a2430" }); }, [0.62, 0.69, 0.336], { lit: true, px: 500 });
  // the stand's boards: lines of tongue and groove on its front and side (painted, cut out)
  for (const [w, at, ry] of [[1.7, [0, 0.36, 0.312], 0], [1.0, [0.852, 1.15, -0.55], Math.PI / 2]] as [number, V3, number][]) { const hh = ry ? 2.3 : 0.7; k.card(w, hh, (g, W, H) => { g.clearRect(0, 0, W, H); pen(g, 2.2, 0.38); for (let x = W * 0.06; x < W; x += W * (0.115 / w)) seg(g, x, 0, x, H); }, at, { ry, lit: true, alpha: true, px: 200 }); }
  // the leaning bill board: today's headline
  { const bd = child(k, [1.02, 0, 0.42], -0.35); const c = bd.card(0.5, 0.78, (g, W, H) => { g.fillStyle = "#f2efe6"; g.fillRect(0, 0, W, H); pen(g, 6); g.strokeRect(3, 3, W - 6, H - 6); fitText(g, "EXTRA", W / 2, H * 0.15, W * 0.84, H * 0.2, { col: "#c8152f" }); fitText(g, "MARILYN", W / 2, H * 0.4, W * 0.86, H * 0.18, { col: "#2a2430" }); fitText(g, "WHERE IS SHE?", W / 2, H * 0.6, W * 0.86, H * 0.12, { col: "#2a2430" }); g.fillStyle = "#8a8478"; for (let l = 0; l < 3; l++) g.fillRect(W * 0.14, H * (0.72 + l * 0.07), W * 0.72, H * 0.025); }, [0, 0.4, 0.012], { lit: true, ink: true, px: 300 }); c.rotation.x = -0.2; bd.box(0.54, 0.82, 0.02, "#6a5440", [0, 0.4, -0.004], [-0.2, 0, 0]); bd.bar([0.2, 0.75, -0.08], [0.22, 0, -0.42], 0.014, "#6a5440"); bd.bar([-0.2, 0.75, -0.08], [-0.22, 0, -0.42], 0.014, "#6a5440"); }
  paperBundles(child(k, [-1.5, 0, 0.5], 0.3), 3, 2);
  crate(child(k, [1.3, 0, -0.75], 0.5), 0.46, 0.3, 0.34);
};

/** THE SUBWAY STAIRS (round 1 note 6: "don't make the stairs down just black, add realistic detail"), in the entrance's
 *  own frame (the top step at z 0, going down toward -z; w across x): glazed tile walls with a green band, iron-edged
 *  steps, brass handrails on brackets, a caged lamp, and at the foot a landing under the pavement with a tiled way
 *  sign: the passage turns off to the left (-x). */
export const subwayStair = (k: K, w: number, d: number, nSteps: number, rise: number, run: number, lit: boolean) => {
  const depth = nSteps * rise, LAND = 1.5, FLOOR = -depth, CEIL = -0.1, LH = CEIL - FLOOR, zEnd = -d - LAND, XL = -w / 2 - 2.6;
  // the tiles: white glazed bricks in running bond, a green band with a line of mosaic
  const tileT = paint(512, 512, (g, W, H) => {
    g.fillStyle = "#e6e3d6"; g.fillRect(0, 0, W, H); const r = rng(71), th = H / 16, tw = W / 4;
    for (let row = 0; row < 16; row++) for (let c = -1; c < 5; c++) { const x = (c + (row % 2) * 0.5) * tw, y = row * th; g.fillStyle = shade("#e6e3d6", 0.94 + 0.1 * r()); g.fillRect(x, y, tw, th); pen(g, 2.2, 0.42); g.strokeRect(x, y, tw, th); g.fillStyle = rgba("#ffffff", 0.35); g.fillRect(x + tw * 0.08, y + th * 0.15, tw * 0.5, th * 0.14); }
    for (let i = 0; i < 5; i++) { const x = W * r(), y = H * r(), rad = W * 0.12; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, rgba("#8a8474", 0.28)); gr.addColorStop(1, rgba("#8a8474", 0)); g.fillStyle = gr; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  }, true);
  const tile = k.tex(tileT, 0.35, [1 / 1.2, 1 / 1.2]);
  const bandT = paint(256, 64, (g, W, H) => { g.fillStyle = "#2f5a44"; g.fillRect(0, 0, W, H); pen(g, 3, 0.7); seg(g, 0, 2, W, 2); seg(g, 0, H - 2, W, H - 2); for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#e9d9a8" : "#b8643a"; g.fillRect(i * W / 16 + 2, H * 0.36, W / 16 - 4, H * 0.28); } }, true);
  const band = k.tex(bandT, 0.35, [1 / 0.6, 1]);
  const bandBox = (lx: number, lz: number, at: V3, rot: V3 = [0, 0, 0]) => { const g = new THREE.BoxGeometry(lx, 0.16, lz), uv = g.attributes.uv as THREE.BufferAttribute, len = Math.max(lx, lz); for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * len); return k.add(g, band, at, rot, { cast: false }); };
  // the two side walls of the flight (from the pavement down to under the landing), with the band following the flight
  const slope = Math.atan2(depth, d), flight = Math.hypot(d, depth);
  for (const s of [-1, 1]) {
    mBox(k, 0.1, depth + 0.3, d + 0.1, tile, [s * (w / 2 + 0.05), -(depth + 0.3) / 2, -d / 2], undefined, { cast: false });
    bandBox(0.012, flight, [s * (w / 2 - 0.004), -depth / 2 + 1.02, -d / 2], [-slope, 0, 0]);
  }
  // the landing under the pavement: its right wall, the end wall running on down the passage to the left, the
  // passage's far end, the slab over it all
  mBox(k, 0.1, LH, LAND, tile, [w / 2 + 0.05, FLOOR + LH / 2, -d - LAND / 2], undefined, { cast: false });
  mBox(k, w / 2 - XL + 0.1, LH, 0.1, tile, [(w / 2 + XL) / 2, FLOOR + LH / 2, zEnd - 0.05], undefined, { cast: false });
  mBox(k, 0.1, LH, LAND, k.flat("#3a3c40"), [XL - 0.05, FLOOR + LH / 2, -d - LAND / 2], undefined, { cast: false });
  bandBox(w / 2 - XL, 0.012, [(w / 2 + XL) / 2, FLOOR + 1.22, zEnd + 0.004]);
  k.box(w / 2 - XL + 0.2, 0.08, LAND + 0.2, "#77746c", [(w / 2 + XL) / 2, CEIL + 0.04, -d - LAND / 2 - 0.05]);
  // the landing's floor: small round mosaic, running off to the left with the passage
  const floorT = paint(256, 256, (g, W, H) => { g.fillStyle = "#a9a494"; g.fillRect(0, 0, W, H); const r = rng(72); for (let row = 0; row < 12; row++) for (let c = 0; c < 13; c++) { const x = (c + (row % 2) * 0.5) * W / 12, y = (row + 0.5) * H / 12; g.fillStyle = shade("#c2bdac", 0.9 + 0.16 * r()); g.beginPath(); g.arc(x, y, W / 27, 0, TAU); g.fill(); } }, true);
  const floorM = k.tex(floorT, 0.5, [1 / 0.6, 1 / 0.6]);
  { const fw = w / 2 - XL, g = new THREE.PlaneGeometry(fw, LAND + 0.1).rotateX(-Math.PI / 2), uv = g.attributes.uv as THREE.BufferAttribute; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * fw, uv.getY(i) * (LAND + 0.1)); k.add(g, floorM, [(w / 2 + XL) / 2, FLOOR + 0.002, -d - LAND / 2 + 0.05], undefined, { cast: false }); }
  // the steps: stone treads (worn pale down the middle) on solid blocks, an iron nosing on each edge
  const stepT = paint(256, 64, (g, W, H) => { g.fillStyle = "#8f8b82"; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0.2, rgba("#b3aea2", 0)); gr.addColorStop(0.5, rgba("#b3aea2", 0.7)); gr.addColorStop(0.8, rgba("#b3aea2", 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); const r = rng(73); for (let i = 0; i < 20; i++) { g.fillStyle = rgba("#5e5a54", 0.4); g.beginPath(); g.arc(W * r(), H * r(), 2 + 3 * r(), 0, TAU); g.fill(); } });
  const stepM = k.tex(stepT, 0.6), noses = new Batch(), blocks = new Batch();
  for (let i = 0; i < nSteps; i++) {
    k.add(new THREE.BoxGeometry(w - 0.02, 0.04, run + 0.02), stepM, [0, -rise * i - 0.02, -run * (i + 0.5)], undefined, { cast: false });
    blocks.box(w - 0.02, rise, run, [0, -rise * (i + 0.5) - 0.04, -run * (i + 0.5)]);
    noses.box(w - 0.02, 0.024, 0.045, [0, -rise * i - 0.01, -run * (i + 1) + 0.015]);
  }
  blocks.into(k, "#6f6b64", { cast: false }); noses.into(k, k.flat("#74767a", 0.4), { cast: false });
  // handrails: a brass tube each side on brackets, down the flight and on along the landing's right wall
  const rails = new Batch();
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.07);
    rails.bar([x, 0.8, 0.05], [x, 0.8 - depth, -d], 0.022); if (s > 0) rails.bar([x, 0.8 - depth, -d], [x, 0.8 - depth, -d - 1.1], 0.022);
    for (let i = 0; i <= 4; i++) { const t = i / 4, y = 0.8 - depth * t, z = -d * t; if (y < -0.05) rails.bar([x, y, z], [s * (w / 2), y - 0.07, z], 0.01, 6); }
  }
  rails.into(k, k.flat("#b08f4a", 0.35));
  // the caged lamp on the right wall, half way down; the way sign on the end wall; a bill on the wall
  { const lx = w / 2 - 0.01, ly = -depth * 0.55 + 0.95, lz = -d * 0.55; k.box(0.05, 0.16, 0.2, "#3a3c42", [lx - 0.02, ly, lz]); k.ball(0.075, k.glow(lit ? "#fff0c8" : "#f6ecd0"), [lx - 0.09, ly, lz], [0.8, 1, 1.25]); const cg = new Batch(); for (let i = -2; i <= 2; i++) cg.bar([lx - 0.03, ly - 0.09, lz + i * 0.045], [lx - 0.17, ly, lz + i * 0.045], 0.004, 5).bar([lx - 0.17, ly, lz + i * 0.045], [lx - 0.03, ly + 0.09, lz + i * 0.045], 0.004, 5); cg.into(k, "#2a2c30"); }
  k.card(0.95, 0.3, (g, W, H) => {
    g.fillStyle = "#f2efe4"; g.fillRect(0, 0, W, H); pen(g, H * 0.06, 1, "#2f5a44"); g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H - H * 0.14);
    fitText(g, "DOWNTOWN", W * 0.6, H * 0.36, W * 0.62, H * 0.36, { col: "#23324a" }); fitText(g, "& BROOKLYN", W * 0.6, H * 0.72, W * 0.62, H * 0.26, { col: "#23324a", weight: "bold" });
    g.fillStyle = "#c8152f"; g.beginPath(); g.moveTo(W * 0.06, H * 0.5); g.lineTo(W * 0.17, H * 0.22); g.lineTo(W * 0.17, H * 0.4); g.lineTo(W * 0.27, H * 0.4); g.lineTo(W * 0.27, H * 0.6); g.lineTo(W * 0.17, H * 0.6); g.lineTo(W * 0.17, H * 0.78); g.closePath(); g.fill();
  }, [0, FLOOR + 0.78, zEnd + 0.012], { lit: true, ink: true, px: 420 });
  k.card(0.46, 0.6, (g, W, H) => paintPoster(g, 6, 6, W - 12, H - 12, 2), [w / 2 - 0.004, -depth * 0.62 + 0.42, -d * 0.62], { ry: -Math.PI / 2, lit: true, ink: true, px: 300 });
  // a little litter on the landing
  decal(k, 0.24, 0.18, [0.2, FLOOR + 0.006, -d - 0.5], (g, W, H) => { g.clearRect(0, 0, W, H); pen(g, 3, 0.7); g.fillStyle = "#e2dccb"; g.beginPath(); g.moveTo(W * 0.1, H * 0.3); g.lineTo(W * 0.8, H * 0.1); g.lineTo(W * 0.92, H * 0.75); g.lineTo(W * 0.2, H * 0.9); g.closePath(); g.fill(); g.stroke(); }, { ry: 0.8, px: 300 });
};
export { Batch, mBox, decal, pavingMat, asphaltMat, kerb, manhole, grate, marking, puddle, paintBrick, paintWindow, windowRow, paintCornice, paintSign, paintShopWindow, paintDoor, paintPoster, front, folkRow, paintSkyline, mailbox, litterBasket, streetSign, trafficLight, paperBundles, crate, awning, bracketLamp, fireEscape, ashCan, sedan, streetTree, fitText };
void THREE;
