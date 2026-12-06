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
import { life, part, easeOut, easeIn, easeOutBack, hash01, clamp01, slap } from "../../../kit/overlay/time";
import { tornBox, roughFilter, seal } from "../../../kit/overlay/marks";
import { FONT_STACK, textW, fitPx, charEm } from "../../../kit/overlay/text";
import type { Fx } from "../story";
import { CAP } from "../hud";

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
/** THE WEAR OF AN OLD PRINT (round 1 note 2: "old film white and black static until she transforms, don't overdo it"):
 *  one or two scratches that run for a moment and wander, a few specks of dust a frame (most dark, some white), a
 *  hair now and then, and the exposure breathing a little. All from the frame number: the same every render. */
const OldFilm: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const tracks = [0, 1, 2].map((i) => {
    const span = 16 + 11 * i, run = Math.floor((f + 5 * i) / span), on = hash01(run, 31 + i) < 0.55 && hash01(f, 47 + i) < 0.9;
    return on ? { x: 120 + 840 * hash01(run, 37 + i) + 2.5 * Math.sin(f * 1.7 + i), w: 1.6 + 1.9 * hash01(run, 41 + i), light: hash01(run, 43 + i) < 0.62, o: 0.38 + 0.4 * hash01(f, 53 + i) } : null;
  });
  const n = 4 + Math.floor(5 * hash01(f, 51));
  const specks = Array.from({ length: n }, (_, j) => ({ x: 1080 * hash01(f, 60 + j), y: 1920 * hash01(f, 80 + j), r: 2.2 + 7.5 * hash01(f, 100 + j) ** 2, dark: hash01(f, 120 + j) < 0.68, sq: 0.5 + hash01(f, 130 + j) }));
  const hairRun = Math.floor(f / 3), hair = hash01(hairRun, 140) < 0.1 ? { x: 150 + 780 * hash01(hairRun, 141), y: 300 + 1300 * hash01(hairRun, 142), a: 360 * hash01(hairRun, 143), s: 26 + 30 * hash01(hairRun, 144) } : null;
  const blob = hash01(f, 160) < 0.045 ? { x: 1080 * hash01(f, 161), y: 1920 * hash01(f, 162), r: 9 + 12 * hash01(f, 163) } : null;
  const fl = 0.045 * (hash01(f, 150) - 0.5) * 2 + 0.02 * Math.sin(f * 0.9);
  return (
    <AbsoluteFill style={{ opacity: clamp01(k) }}>
      <AbsoluteFill style={{ background: fl > 0 ? "#fffaf0" : "#0b0a0d", opacity: Math.abs(fl) }} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
        {tracks.map((tr, i) => (tr ? <line key={i} x1={tr.x} y1={-4} x2={tr.x + 1.5 * Math.sin(f + i)} y2={1924} stroke={tr.light ? "#f4f0e6" : "#141216"} strokeWidth={tr.w} opacity={tr.o} /> : null))}
        {specks.map((sp, j) => <ellipse key={j} cx={sp.x} cy={sp.y} rx={sp.r} ry={sp.r * sp.sq} fill={sp.dark ? "#131115" : "#f6f2e8"} opacity={sp.dark ? 0.62 : 0.7} />)}
        {hair ? <path d={`M0,0 c${hair.s * 0.4},${-hair.s * 0.5} ${hair.s * 0.9},${hair.s * 0.3} ${hair.s},${-hair.s * 0.2}`} transform={`translate(${hair.x},${hair.y}) rotate(${hair.a})`} fill="none" stroke="#131115" strokeWidth={2.2} strokeLinecap="round" opacity={0.6} /> : null}
        {blob ? <circle cx={blob.x} cy={blob.y} r={blob.r} fill="#f6f2e8" opacity={0.5} /> : null}
      </svg>
    </AbsoluteFill>
  );
};
/** THE FINISH over the picture, under her camera's display: grain, a bulb's white, the glints */
export const Finish: React.FC<{ f: number; fx?: Fx }> = ({ f, fx }) => {
  if (!fx) return null;
  const grain = fx.grain ?? 0, white = fx.white ?? 0, glints = fx.glints ?? [], dark = fx.dark ?? 0, edge = fx.edge ?? 0, hush = fx.hush ?? 0, old = fx.old ?? 0;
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
      {old > 0.01 ? <OldFilm f={f} k={old} /> : null}
      {edge > 0.004 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 62% 56% at 50% 46%, rgba(255,200,96,0) 52%, rgba(255,196,92,0.5) 82%, rgba(255,186,72,0.9) 100%)", mixBlendMode: "screen", opacity: clamp01(edge) }} /> : null}
      {hush > 0.004 ? <AbsoluteFill style={{ background: "radial-gradient(ellipse 74% 60% at 50% 45%, rgba(23,20,26,0) 0%, rgba(23,20,26,0) 44%, rgba(23,20,26,0.4) 72%, rgba(23,20,26,0.78) 100%)", opacity: clamp01(hush) }} /> : null}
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
const Ring = (p: { cx: number; cy: number; rx: number; ry: number; k: number; w?: number }) => {
  const n = 40, pts: string[] = [];
  for (let i = 0; i <= n * 1.12; i++) { const a = -2.2 + (i / n) * Math.PI * 2, w = 1 + 0.05 * Math.sin(a * 2.3) + 0.045 * (i / n); pts.push(`${(p.cx + Math.cos(a) * p.rx * w).toFixed(1)},${(p.cy + Math.sin(a) * p.ry * w).toFixed(1)}`); }
  const L = 2 * Math.PI * Math.max(p.rx, p.ry) * 1.25;
  return <polyline points={pts.join(" ")} fill="none" stroke={C.accent} strokeWidth={p.w ?? 5} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - clamp01(p.k))} opacity={0.92} />;
};
export type CardText = { name: string; lines: string[] };
/** split "name｜line｜line｜line" */
export const cardText = (zh: string): CardText => { const [name, ...lines] = zh.split("｜"); return { name, lines }; };
/** the card's box on the frame: beside and below her face, on the side with more room (the face from the shot) */
export const CARD_W = 548, CARD_H = 374;
export const cardBox = (head?: { x: number; y: number; r: number }) => {
  const h = head ?? { x: 700, y: 780, r: 210 };
  const left = h.x >= 540, x0 = left ? 110 : Math.min(890 - CARD_W, 1080 - 190 - CARD_W), y0 = Math.max(360, Math.min(1440 - CARD_H, h.y + h.r * 1.02));
  return { x0, y0, x1: x0 + CARD_W, y1: y0 + CARD_H, left };
};
/** HER INTRO CARD: a clipping torn out of a tabloid, landing with a bulb's pop: the name as the headline, two lines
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
  const linePx = 40, y0 = 218, gap = 66;
  // the marks: her own name (the 本名 line, after the colon), and "她" in the line that has it
  // (where a row's characters are in THIS face: the curly quotes and the middle dot take a whole em each, the quote
  // marks drawn in the half next to the word; every character is followed by the row's letter spacing)
  const ls = 0.5, rowW = (s: string) => [...s].reduce((w, c) => w + (/[“”·]/.test(c) ? 1 : charEm(c)) * linePx + ls, 0);
  const mark = (s: string, sub: string) => { const i = s.indexOf(sub); return i < 0 ? null : { a: rowW(s.slice(0, i)), b: rowW(s.slice(0, i) + sub) }; };
  const iOwn = lines.findIndex((s) => s.startsWith("本名")), iShe = lines.findIndex((s) => s.includes("“她”"));
  const own = iOwn >= 0 ? mark(lines[iOwn], lines[iOwn].split("：")[1] ?? "") : null, sheM = iShe >= 0 ? mark(lines[iShe], "“她”") : null;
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
        {own ? <Pencil x0={pad + own.a - 2} x1={pad + own.b + 4} y={y0 + 22 + iOwn * gap + linePx * 0.62} k={part(t, 16, 9)} seed={3} /> : null}
        {sheM ? <Ring cx={pad + (sheM.a + sheM.b) / 2} cy={y0 + 22 + iShe * gap} rx={(sheM.b - sheM.a) / 2 - linePx * 0.5 + 3} ry={linePx * 0.74} k={easeOut(part(t, 26, 10))} /> : null}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------- the whisper
/** 悄悄说: the reporter's aside to us. The picture's edges go dark (Finish, fx.hush); her line stays a subtitle, with the
 *  paper's red flag over it: 悄悄说. `k` = fx.hush 0..1 */
export const HushTag: React.FC<{ f: number; k: number }> = ({ f, k }) => {
  const c = k > 0.01 ? CAP.capOn(f) : null;
  if (!c || c.who !== "ji") return null;
  const B = CAP.capLayout(c.zh, CAP.enShown(c)).box, px = 34, w = textW("悄悄说", px, 5) + 40, h = 56, cx = 540, y1 = Math.min(B.y0 - 12, 1372);
  const sc = 0.6 + 0.4 * easeOutBack(clamp01(k * 1.4), 2.2);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${cx},${y1}) rotate(${SKIN.display.tilt}) scale(${sc.toFixed(4)})`} opacity={clamp01(k * 2)}>
        <rect x={-w / 2 + 3} y={-h + 5} width={w} height={h} fill={C.ink} opacity={0.5} />
        <rect x={-w / 2} y={-h} width={w} height={h} fill={C.accent} />
        <path d={`M-9,-1 L0,11 L9,-1 Z`} fill={C.accent} />
        <T x={2} y={-h / 2 + 1} px={px} fill="#fff6ea" anchor="middle" ls={5}>悄悄说</T>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------- 真事
/** THE TRUE-STORY SLIP ("真事｜date｜who says｜what they said"): a typed slip of newsprint in the lower band, the date as
 *  its dateline, the quote large, the editor's red pencil under its heart, and a rubber stamp 真事 slapped on the corner */
export const TrueCard: React.FC<{ f: number; from: number; to: number; zh: string; under?: string }> = ({ f, from, to, zh, under = "第一次" }) => {
  const L = life(f, from, to, SKIN.motion.arrive, SKIN.motion.leave);
  if (!L) return null;
  const [stamp, date, by, quote] = zh.split("｜"), t = L.t;
  const W = 780, H = 304, x0 = 110, y0 = 1112, pad = 40;
  const land = easeOutBack(part(t, 0, 6), SKIN.motion.over), out = easeIn(L.leave);
  const tilt = -2 - 6 * (1 - land) - 8 * out, sc = 1.18 - 0.18 * land, cx = x0 + W / 2, cy = y0 + H / 2;
  const qPx = fitPx(quote, 50, W - 2 * pad + 18, 1), row = (i: number) => { const k = easeOut(part(t, 5 + 5 * i, 6)); return { o: k, x: -14 * (1 - k) }; };
  const ui = quote.indexOf(under), ua = ui < 0 ? null : { a: textW(quote.slice(0, ui), qPx, 1) + (ui > 0 ? 1 : 0), b: textW(quote.slice(0, ui) + under, qPx, 1) };
  const st = slap(t, 11, 1.9), box: { x0: number; y0: number; x1: number; y1: number } = { x0: 0, y0: 0, x1: W, y1: H };
  const r = [row(0), row(1), row(2)];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <filter id="mm-true-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#07060a" floodOpacity="0.5" /></filter>
        <pattern id="mm-true-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="3.5" cy="3.5" r="1.25" fill={C.ink} opacity="0.075" /></pattern>
        <linearGradient id="mm-true-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f0df" /><stop offset="1" stopColor="#e9dfc8" /></linearGradient>
        {roughFilter("mm-true-rough", { fx: 0.11, fy: 0.11, scale: 3.2, seed: 9 })}
      </defs>
      <g transform={`translate(${(cx - 640 * out).toFixed(1)},${(cy - 90 * out).toFixed(1)}) rotate(${tilt.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-W / 2},${-H / 2})`} opacity={1 - out * 0.6}>
        <g filter="url(#mm-true-shadow)"><path d={tornBox(box, { jag: 5, step: 17, seed: 11, sides: ["top", "right", "left"] })} fill="url(#mm-true-paper)" /></g>
        <path d={tornBox(box, { jag: 5, step: 17, seed: 11, sides: ["top", "right", "left"] })} fill="url(#mm-true-dots)" />
        <rect x={0} y={H - 10} width={W} height={10} fill={C.ink} />
        {/* the dateline */}
        <g opacity={r[0].o} transform={`translate(${r[0].x.toFixed(1)},0)`}><T x={pad} y={52} px={30} ls={4} opacity={0.66}>{date}</T></g>
        <rect x={pad} y={80} width={W - 2 * pad} height={3} fill={C.ink} /><rect x={pad} y={87} width={W - 2 * pad} height={1.2} fill={C.ink} />
        {/* who says; what they said */}
        <g opacity={r[1].o} transform={`translate(${r[1].x.toFixed(1)},0)`}><T x={pad} y={132} px={36} ls={1}>{by}</T></g>
        <g opacity={r[2].o} transform={`translate(${r[2].x.toFixed(1)},0)`}><T x={pad - 14} y={212} px={qPx} ls={1}>{quote}</T></g>
        {ua ? <Pencil x0={pad - 14 + ua.a - 2} x1={pad - 14 + ua.b + 4} y={212 + qPx * 0.64} k={part(t, 34, 9)} seed={5} /> : null}
        {/* the rubber stamp, slapped on: a frame and two characters in the red ink, worn */}
        {st > 0 ? (
          <g transform={`translate(${W - 116},${56}) rotate(-11) scale(${st.toFixed(3)})`} opacity={0.9} filter="url(#mm-true-rough)">
            {seal("mm-true", [stamp], 58, { fill: C.accent, text: C.accent, frame: 7, radius: 9, inner: C.accent })}
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------- 本人
/** THE EDITOR'S PENCIL ON THE PICTURE: a red ring round a head and a word scrawled by it (the train: the man laughs at
 *  "her" on the front page; the pencil rings the woman beside him: 本人). `head` = that head on the frame (fx.head) */
export const SelfNote: React.FC<{ f: number; from: number; to: number; word: string; head?: { x: number; y: number; r: number } }> = ({ f, from, to, word, head }) => {
  const L = life(f, from, to, 4, 6);
  if (!L || !head) return null;
  const t = L.t, out = easeIn(L.leave), px = 70, w = textW(word, px, 6);
  const rx = head.r * 1.22, ry = head.r * 1.2, cx = Math.max(68 + rx, Math.min(1012 - rx, head.x));      // the ring stays inside what a phone shows (x 58 to 1024)
  // the word: under the ring, to its right, inside the phone-safe frame (x to 970; to 890 for anything below y 1000)
  const wy = head.y + ry + px * 0.62, wx = Math.min(cx + rx * 0.5, (wy + px * 0.55 > 1000 ? 890 : 970) - w / 2 - 8);
  const s = slap(t, 9, 1.7);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }} opacity={1 - out}>
      <defs>{roughFilter("mm-note-rough", { fx: 0.08, fy: 0.08, scale: 3.4, seed: 4 })}</defs>
      <g filter="url(#mm-note-rough)">
        <Ring cx={cx} cy={head.y - head.r * 0.04} rx={rx} ry={ry} k={easeOut(part(t, 0, 10))} w={10} />
        {s > 0 ? (
          <g transform={`translate(${wx.toFixed(1)},${wy.toFixed(1)}) rotate(-7) scale(${s.toFixed(3)})`}>
            <text x={0} y={0} fontFamily={FONT_STACK} fontWeight={700} fontSize={px} letterSpacing={6} textAnchor="middle" dominantBaseline="central" fill={C.accent} stroke={C.paper} strokeWidth={10} strokeLinejoin="round" style={{ paintOrder: "stroke fill" } as React.CSSProperties}>{word}</text>
          </g>
        ) : null}
      </g>
    </svg>
  );
};
