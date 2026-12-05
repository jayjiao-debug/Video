// THE SKIN of 采访玛丽莲·梦露的一天: FLASHBULB AND NEWSPRINT. Where it comes from: she lives in two kinds of print, the
// tabloid front page that sells "Marilyn" and the flashbulb that makes her; so everything laid over the picture is a
// press thing: a torn clipping, a halftone photo credit, a red editor's pencil, a rubber stamp, and things ARRIVE the way
// a press photo does: one white pop of a bulb, and the print is there. The film's title is not drawn here at all: it is
// the theatre's marquee in the street, lighting up character by character (shots/segA.ts, places.ts MARQUEE).
// FOUR COLOURS: bulb gold (hers), lipstick red, newsprint cream, press ink.
// THE FINISH of the picture is here too (the shots only say how much): the film grain of the grey cold open, the
// white of a bulb into the lens, the gold look's star glints.
// Rules kept: pure functions of the frame; DOM / SVG in film px (1080 wide); ids start mm-; words inside x 110..970
// (110..890 below y 1000), above y 1490; nothing over a face.
import React from "react";
import { AbsoluteFill } from "remotion";
import { defineSkin } from "../../../kit/overlay/skin";
import { life, part, easeOut, easeIn, easeOutBack, hash01, clamp01 } from "../../../kit/overlay/time";
import { tornBox } from "../../../kit/overlay/marks";
import { FONT_STACK, textW } from "../../../kit/overlay/text";
import type { Fx } from "../story";

export const SKIN = defineSkin({
  film: "monroe",
  from: "Marilyn Monroe's two kinds of print: the tabloid front page that sells her and the flashbulb that makes her",
  colour: { lead: "#ffd77a", accent: "#c8102e", ink: "#17141a", paper: "#f2ead8" },
  display: { ink: 0, track: 0.02, tilt: -4, hand: { rot: 1.2, lift: 2, scale: 0.02 }, rough: { fx: 0.09, fy: 0.09, scale: 2.2, seed: 5 } },
  body: { ink: 0, track: 0.04, tilt: -4, hand: { rot: 0, lift: 0, scale: 0 }, rough: null },
  material: "torn newsprint with a halftone screen, a red editor's pencil, a rubber stamp",
  motion: { arrive: 5, over: 1.9, leave: 6, hit: "one white pop of a flashbulb and the print is there; it is whisked off like a page" },
});
const C = SKIN.colour;

// ---------------------------------------------------------------------------------------------------- the finish
let GRAIN: string | null = null;
/** a tile of film grain (made once per page; the same on every page: a fixed generator) */
const grainUrl = () => {
  if (GRAIN) return GRAIN;
  const n = 256, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d")!, im = g.createImageData(n, n);
  let s = 20261205;
  const rnd = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < n * n; i++) { const v = Math.max(0, Math.min(255, Math.round(128 + (rnd() + rnd() + rnd() - 1.5) * 92))); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = v; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  return (GRAIN = c.toDataURL("image/png"));
};
/** a four-point star with a soft halo (the gold look's glint) */
const Star: React.FC<{ x: number; y: number; s: number; k: number; rot: number; id: string }> = ({ x, y, s, k, rot, id }) => {
  const w = s * 0.075, d = `M0,${-s} L${w},${-w} L${s * 0.72},0 L${w},${w} L0,${s} L${-w},${w} L${-s * 0.72},0 L${-w},${-w} Z`;
  return (
    <g transform={`translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${rot.toFixed(2)})`} opacity={k}>
      <circle r={s * 0.62} fill={`url(#${id})`} />
      <path d={d} fill="#fffdf2" />
      <path d={d} fill="#fff6d0" transform="rotate(45) scale(0.42)" opacity={0.85} />
    </g>
  );
};
/** THE FINISH over the picture, under her camera's display: grain, a bulb's white, the glints */
export const Finish: React.FC<{ f: number; fx?: Fx }> = ({ f, fx }) => {
  if (!fx) return null;
  const grain = fx.grain ?? 0, white = fx.white ?? 0, glints = fx.glints ?? [], dark = fx.dark ?? 0, edge = fx.edge ?? 0;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {glints.length ? (
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, mixBlendMode: "screen" }}>
          <defs>
            <radialGradient id="mm-glint-halo"><stop offset="0" stopColor="#fff3c4" stopOpacity="0.85" /><stop offset="0.35" stopColor="#ffd77a" stopOpacity="0.32" /><stop offset="1" stopColor="#ffd77a" stopOpacity="0" /></radialGradient>
          </defs>
          {glints.map((g, i) => <Star key={i} id="mm-glint-halo" x={g.x} y={g.y} s={g.s} k={clamp01(g.k)} rot={g.rot ?? 0} />)}
        </svg>
      ) : null}
      {grain > 0.01 ? (
        <AbsoluteFill style={{ backgroundImage: `url(${grainUrl()})`, backgroundSize: "512px 512px", backgroundPosition: `${Math.floor(hash01(f, 1) * 512)}px ${Math.floor(hash01(f, 2) * 512)}px`, mixBlendMode: "overlay", opacity: 0.5 * grain }} />
      ) : null}
      {edge > 0.004 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 56% at 50% 46%, rgba(255,200,96,0) 52%, rgba(255,196,92,0.5) 82%, rgba(255,186,72,0.9) 100%)", mixBlendMode: "screen", opacity: clamp01(edge) }} /> : null}
      {white > 0.004 ? <AbsoluteFill style={{ background: "#fffcf0", opacity: clamp01(white) }} /> : null}
      {dark > 0.004 ? <AbsoluteFill style={{ background: "#07060a", opacity: clamp01(dark) }} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------- her card
const T = (p: { x: number; y: number; px: number; fill?: string; anchor?: "start" | "middle" | "end"; ls?: number; children: React.ReactNode; opacity?: number; weight?: number }) => (
  <text x={p.x} y={p.y} fontFamily={FONT_STACK} fontWeight={p.weight ?? 700} fontSize={p.px} fill={p.fill ?? C.ink} textAnchor={p.anchor ?? "start"} letterSpacing={p.ls ?? 0} opacity={p.opacity ?? 1} dominantBaseline="central">{p.children}</text>
);
/** a red pencil line under a run of text: drawn on over k 0..1 (two passes, not quite on top of each other) */
const Pencil = (p: { x0: number; x1: number; y: number; k: number; seed: number }) => {
  const L = p.x1 - p.x0, d = (dy: number, s: number) => `M${p.x0},${p.y + dy} C${p.x0 + L * 0.3},${p.y + dy - 3 + 4 * hash01(s, 1)} ${p.x0 + L * 0.7},${p.y + dy + 2 - 4 * hash01(s, 2)} ${p.x1},${p.y + dy - 1}`;
  return (
    <g fill="none" stroke={C.accent} strokeLinecap="round" opacity={0.92}>
      <path d={d(0, p.seed)} strokeWidth={5} strokeDasharray={L * 1.1} strokeDashoffset={L * 1.1 * (1 - clamp01(p.k * 1.6))} />
      <path d={d(5, p.seed + 3)} strokeWidth={3.2} strokeDasharray={L * 1.1} strokeDashoffset={L * 1.1 * (1 - clamp01(p.k * 1.6 - 0.6))} opacity={0.8} />
    </g>
  );
};
/** a red pencil ring round a word: drawn on over k 0..1 */
const Ring = (p: { cx: number; cy: number; rx: number; ry: number; k: number }) => {
  const n = 40, pts: string[] = [];
  for (let i = 0; i <= n * 1.12; i++) { const a = -2.2 + (i / n) * Math.PI * 2, w = 1 + 0.05 * Math.sin(a * 2.3) + 0.045 * (i / n); pts.push(`${(p.cx + Math.cos(a) * p.rx * w).toFixed(1)},${(p.cy + Math.sin(a) * p.ry * w).toFixed(1)}`); }
  const L = 2 * Math.PI * Math.max(p.rx, p.ry) * 1.25;
  return <polyline points={pts.join(" ")} fill="none" stroke={C.accent} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - clamp01(p.k))} opacity={0.92} />;
};
export type CardText = { name: string; lines: string[] };
/** split "name｜line｜line｜line" */
export const cardText = (zh: string): CardText => { const [name, ...lines] = zh.split("｜"); return { name, lines }; };
/** the card's box on the frame: beside and below her face, on the side with more room (the face from the shot) */
export const CARD_W = 548, CARD_H = 408;
export const cardBox = (head?: { x: number; y: number; r: number }) => {
  const h = head ?? { x: 700, y: 780, r: 210 };
  const left = h.x >= 540, x0 = left ? 110 : Math.min(890 - CARD_W, 1080 - 190 - CARD_W), y0 = Math.max(360, Math.min(1440 - CARD_H, h.y + h.r * 1.02));
  return { x0, y0, x1: x0 + CARD_W, y1: y0 + CARD_H, left };
};
/** HER INTRO CARD: a clipping torn out of a tabloid, landing with a bulb's pop: the name as the headline, three lines
 *  of copy, the editor's red pencil under her own name and round "她" */
export const IntroCard: React.FC<{ f: number; from: number; to: number; zh: string; head?: { x: number; y: number; r: number } }> = ({ f, from, to, zh, head }) => {
  const L = life(f, from, to, SKIN.motion.arrive, SKIN.motion.leave);
  if (!L) return null;
  const t = L.t, B = cardBox(head), { name, lines } = cardText(zh);
  const land = easeOutBack(part(t, 0, 6), SKIN.motion.over), out = easeIn(L.leave);
  const tilt = SKIN.display.tilt - 7 * (1 - land) - 10 * out, sc = 1.22 - 0.22 * land, cx = (B.x0 + B.x1) / 2, cy = (B.y0 + B.y1) / 2;
  const dx = -640 * out, dy = -120 * out;
  const W = CARD_W, H = CARD_H, pad = 38, namePx = Math.min(92, Math.floor((W - 2 * pad - 8) / [...name].length));   // (the middle dot takes a whole em in this face)
  const row = (i: number) => { const k = easeOut(part(t, 5 + 4 * i, 6)); return { o: k, x: -14 * (1 - k) }; };
  const linePx = 35, y0 = 210, gap = 58;
  // the marks: her own name (line 2, after the colon), and "她" in the last line
  const mark = (s: string, sub: string) => { const i = s.indexOf(sub); return i < 0 ? null : { a: textW(s.slice(0, i), linePx), b: textW(s.slice(0, i) + sub, linePx) }; };
  const own = lines[1] ? mark(lines[1], lines[1].split("：")[1] ?? "") : null, sheM = lines[2] ? mark(lines[2], "“她”") : null;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <filter id="mm-card-shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#07060a" floodOpacity="0.5" /></filter>
        <pattern id="mm-card-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="3.5" cy="3.5" r="1.25" fill={C.ink} opacity="0.075" /></pattern>
        <linearGradient id="mm-card-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f0df" /><stop offset="1" stopColor="#e9dfc8" /></linearGradient>
      </defs>
      <g transform={`translate(${(cx + dx).toFixed(1)},${(cy + dy).toFixed(1)}) rotate(${tilt.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-W / 2},${-H / 2})`} opacity={1 - out * 0.6}>
        <g filter="url(#mm-card-shadow)">
          <path d={tornBox({ x0: 0, y0: 0, x1: W, y1: H }, { jag: 5, step: 17, seed: 7, sides: ["right", "bottom", "left"] })} fill="url(#mm-card-paper)" />
        </g>
        <path d={tornBox({ x0: 0, y0: 0, x1: W, y1: H }, { jag: 5, step: 17, seed: 7, sides: ["right", "bottom", "left"] })} fill="url(#mm-card-dots)" />
        {/* the masthead strip: the paper's red flag, the date line */}
        <rect x={0} y={0} width={W} height={10} fill={C.ink} />
        <g transform={`translate(${pad},42)`}>
          <rect x={-8} y={-19} width={86} height={38} fill={C.accent} />
          <T x={35} y={1} px={26} fill="#fff6ea" anchor="middle" ls={3}>号外</T>
        </g>
        <T x={W - pad} y={43} px={20} anchor="end" ls={2.5} opacity={0.62}>NEW YORK · FEB. 17, 1956</T>
        <rect x={pad} y={70} width={W - 2 * pad} height={3} fill={C.ink} /><rect x={pad} y={77} width={W - 2 * pad} height={1.2} fill={C.ink} />
        {/* the headline: her name */}
        <T x={pad - 3} y={132} px={namePx} ls={1}>{name}</T>
        <rect x={pad} y={184} width={W - 2 * pad} height={1.2} fill={C.ink} opacity={0.7} />
        {/* the copy */}
        {lines.map((s, i) => { const r = row(i); return <g key={i} opacity={r.o} transform={`translate(${r.x.toFixed(1)},0)`}><T x={pad} y={y0 + 22 + i * gap} px={linePx} ls={0.5}>{s}</T></g>; })}
        {own ? <Pencil x0={pad + own.a - 2} x1={pad + own.b + 6} y={y0 + 22 + gap + linePx * 0.62} k={part(t, 20, 9)} seed={3} /> : null}
        {sheM ? <Ring cx={pad + (sheM.a + sheM.b) / 2 + 1} cy={y0 + 22 + 2 * gap} rx={(sheM.b - sheM.a) / 2 + 2} ry={linePx * 0.74} k={easeOut(part(t, 30, 10))} /> : null}
      </g>
    </svg>
  );
};
