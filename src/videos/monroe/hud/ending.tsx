// hud/ending.tsx: THE ENDING of 采访玛丽莲·梦露的一天, in the film's skin (flashbulb and newsprint):
//   OUR FLASH     BE.FLASH: the one bulb her camera fires in the whole film: a white-out that clears in six frames.
//   THE PRINT     under that white the picture has become a photograph (Film.tsx holds the world on BE.FREEZE): a press
//                 print lying on the picture desk, a white border, a touch askew, the editor's red crop ticks at two
//                 corners. Her camera's display stays on over the desk: it is showing the picture it has just taken.
//   THE SLIP      BE.CARD: the caption slip pasted across the foot of the print (a press print's typed caption), the
//                 film's two closing lines, typed on one after another; the red pencil under the last words.
//   THE SWITCH-OFF  BE.OFF: the series' own ending (the owner, 15 Nov: "add the screen closing in the middle effect at
//                 the end"): the whole frame squeezes to a bright line, the line to a dot, the dot fades; black.
// Pure functions of the frame; words inside x 110..890 below y 1000 and above y 1490.
import React from "react";
import { AbsoluteFill } from "remotion";
import { ipFlag } from "../../../kit/film/env";
import { part, easeOut, easeOutBack, clamp01, hash01 } from "../../../kit/overlay/time";
import { tornBox } from "../../../kit/overlay/marks";
import { FONT_STACK, textW, fitPx } from "../../../kit/overlay/text";
import { W, H, TOTAL, CARDS } from "../story";
import { BE } from "../shots/beatsE";
import { SKIN } from "./skin";

const C = SKIN.colour;
const DESK = "#0b0a0e";
const smooth = (x: number) => { const t = clamp01(x); return t * t * (3 - 2 * t); };

// ---------------------------------------------------------------------------------------------------- the photograph
/** the bulb's white over the picture, by frames after BE.FLASH */
const FLASH_K = [1, 0.92, 0.62, 0.34, 0.15, 0.05];
/** the print on the frame: its paper, the picture's window in it (a border all round), how far askew (degrees) */
export const PRINT = { x0: 100, y0: 356, x1: 980, y1: 1486, border: 18, tilt: -1.6 };
/** the frames after the flash on which the print is there (under the white), and has settled */
const PRINT_ON = 2, PRINT_SET = 9;
/** a red crop tick at a corner of the window: an L drawn on over k 0..1 */
const Tick = (p: { x: number; y: number; dx: number; dy: number; k: number; seed: number }) => {
  const n = 46, j = (i: number) => 2.2 * (hash01(p.seed, i) - 0.5), L = 2 * n + 8;
  const d = `M${p.x + p.dx * n + j(1)},${p.y + j(2)} L${p.x + j(3)},${p.y + j(4)} L${p.x + j(5)},${p.y + p.dy * n + j(6)}`;
  return <path d={d} fill="none" stroke={C.accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={L} strokeDashoffset={L * (1 - clamp01(p.k))} opacity={0.9} />;
};
/** OUR FLASH AND THE PRINT: mounted under her camera's display, over the picture */
export const Photograph: React.FC<{ f: number }> = ({ f }) => {
  const d = f - BE.FLASH;
  if (d < 0) return null;
  const white = FLASH_K[d] ?? 0, on = d >= PRINT_ON;
  const k = easeOut(clamp01((d - PRINT_ON + 1) / (PRINT_SET - PRINT_ON))), sc = 1.04 - 0.04 * k, rot = PRINT.tilt - 1.2 * (1 - k);
  const cx = (PRINT.x0 + PRINT.x1) / 2, cy = (PRINT.y0 + PRINT.y1) / 2, b = PRINT.border;
  const T = `translate(${cx},${cy}) rotate(${rot.toFixed(3)}) scale(${sc.toFixed(4)}) translate(${-cx},${-cy})`;
  const ow = PRINT.x1 - PRINT.x0, oh = PRINT.y1 - PRINT.y0, wx0 = PRINT.x0 + b, wy0 = PRINT.y0 + b, wx1 = PRINT.x1 - b, wy1 = PRINT.y1 - b;
  const paper = `M${PRINT.x0},${PRINT.y0} H${PRINT.x1} V${PRINT.y1} H${PRINT.x0} Z M${wx0},${wy0} V${wy1} H${wx1} V${wy0} Z`;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {on ? (
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0 }}>
          <defs>
            <mask id="mm-print-cut" maskUnits="userSpaceOnUse" x={-100} y={-100} width={1280} height={2120}>
              <rect x={-100} y={-100} width={1280} height={2120} fill="#fff" />
              <g transform={T}><rect x={PRINT.x0} y={PRINT.y0} width={ow} height={oh} fill="#000" /></g>
            </mask>
            <radialGradient id="mm-print-desk" cx="50%" cy="46%" r="70%"><stop offset="0" stopColor="#1d1a22" /><stop offset="0.6" stopColor={DESK} /><stop offset="1" stopColor="#060508" /></radialGradient>
            <radialGradient id="mm-print-vig" cx="50%" cy="44%" r="72%"><stop offset="0.55" stopColor="#140e08" stopOpacity="0" /><stop offset="1" stopColor="#140e08" stopOpacity="0.34" /></radialGradient>
            <filter id="mm-print-shadow" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="18" /></filter>
          </defs>
          {/* the picture, printed: a little darker into its corners */}
          <g transform={T}><rect x={wx0} y={wy0} width={wx1 - wx0} height={wy1 - wy0} fill="url(#mm-print-vig)" /></g>
          {/* the desk round the print, and the print's shadow on it */}
          <g mask="url(#mm-print-cut)">
            <rect x={-100} y={-100} width={1280} height={2120} fill="url(#mm-print-desk)" />
            <g transform={T}><rect x={PRINT.x0 - 4} y={PRINT.y0 + 12} width={ow + 8} height={oh + 6} fill="#000" opacity={0.75} filter="url(#mm-print-shadow)" /></g>
          </g>
          {/* the paper: a white border round the picture; a hairline where the picture starts; the editor's crop ticks */}
          <g transform={T}>
            <path d={paper} fillRule="evenodd" fill="#f4efe2" />
            <rect x={wx0} y={wy0} width={wx1 - wx0} height={wy1 - wy0} fill="none" stroke={C.ink} strokeWidth={2} opacity={0.35} />
            <Tick x={wx0 + 26} y={wy0 + 26} dx={1} dy={1} k={part(d, 12, 6)} seed={1} />
            <Tick x={wx1 - 26} y={wy1 - 26} dx={-1} dy={-1} k={part(d, 17, 6)} seed={2} />
          </g>
        </svg>
      ) : null}
      {white > 0.004 ? <AbsoluteFill style={{ background: "#fffcf0", opacity: white }} /> : null}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------------------------------------------- the closing slip
const E19 = CARDS.find((c) => c.id === "E19")!;
const Txt = (p: { x: number; y: number; px: number; ls?: number; opacity?: number; children: React.ReactNode }) => (
  <text x={p.x} y={p.y} fontFamily={FONT_STACK} fontWeight={700} fontSize={p.px} fill={C.ink} letterSpacing={p.ls ?? 0} opacity={p.opacity ?? 1} dominantBaseline="central">{p.children}</text>
);
/** split the quote for two rows at its comma */
const two = (s: string): [string, string] => { const i = s.indexOf("，"); return i < 0 ? [s, ""] : [s.slice(0, i + 1), s.slice(i + 1)]; };
/** THE CLOSING SLIP: "what happened next｜who wrote it｜what they wrote": pasted across the foot of the print */
export const ClosingCard: React.FC<{ f: number }> = ({ f }) => {
  if (f < E19.from) return null;
  const t = f - E19.from, [then, who, quote] = E19.zh.split("｜"), [q1, q2] = two(quote);
  const SW = 780, SH = 372, x0 = 110, y0 = 1078, pad = 40, room = SW - 2 * pad;
  const land = easeOutBack(part(t, 0, 6), SKIN.motion.over), tilt = 1.2 + 5 * (1 - land), sc = 1.16 - 0.16 * land, cx = x0 + SW / 2, cy = y0 + SH / 2;
  const px = Math.min(fitPx(then, 37, room, 0.5), fitPx(who, 37, room, 0.5)), qPx = Math.min(fitPx(q1, 56, room + 20, 1), 56);
  // typed on, one after another: each line gets its own time to be read
  const AT = [4, 52, 104, 118], row = (i: number) => { const k = easeOut(part(t, AT[i], 7)); return { o: k, x: -14 * (1 - k) }; };
  const r = [row(0), row(1), row(2), row(3)];
  // the pencil under the last words (她是个演员), without the closing mark
  const tail = q2.replace(/[。」]+$/, ""), L = textW(tail, qPx, 1), pk = clamp01((t - 136) / 10), py = 300 + qPx * 0.66;
  const pen = (dy: number, s: number) => `M${pad - 12},${py + dy} C${pad - 12 + L * 0.3},${py + dy - 3 + 4 * hash01(s, 1)} ${pad - 12 + L * 0.7},${py + dy + 2 - 4 * hash01(s, 2)} ${pad - 12 + L},${py + dy - 1}`;
  const box = { x0: 0, y0: 0, x1: SW, y1: SH };
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <defs>
        <filter id="mm-slip-shadow" x="-20%" y="-20%" width="140%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="9" floodColor="#07060a" floodOpacity="0.55" /></filter>
        <pattern id="mm-slip-dots" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="3.5" cy="3.5" r="1.25" fill={C.ink} opacity="0.075" /></pattern>
        <linearGradient id="mm-slip-paper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f7f0df" /><stop offset="1" stopColor="#e9dfc8" /></linearGradient>
      </defs>
      <g transform={`translate(${cx},${cy}) rotate(${tilt.toFixed(2)}) scale(${sc.toFixed(4)}) translate(${-SW / 2},${-SH / 2})`} opacity={clamp01((t + 1) / 3)}>
        <g filter="url(#mm-slip-shadow)"><path d={tornBox(box, { jag: 5, step: 17, seed: 23, sides: ["right", "bottom", "left"] })} fill="url(#mm-slip-paper)" /></g>
        <path d={tornBox(box, { jag: 5, step: 17, seed: 23, sides: ["right", "bottom", "left"] })} fill="url(#mm-slip-dots)" />
        <rect x={0} y={0} width={SW} height={10} fill={C.ink} />
        <g opacity={r[0].o} transform={`translate(${r[0].x.toFixed(1)},0)`}><Txt x={pad} y={64} px={px} ls={0.5}>{then}</Txt></g>
        <g opacity={r[1].o} transform={`translate(${r[1].x.toFixed(1)},0)`}><Txt x={pad} y={126} px={px} ls={0.5}>{who}</Txt></g>
        <rect x={pad} y={164} width={room} height={3} fill={C.ink} opacity={r[1].o} /><rect x={pad} y={171} width={room} height={1.2} fill={C.ink} opacity={r[1].o} />
        <g opacity={r[2].o} transform={`translate(${r[2].x.toFixed(1)},0)`}><Txt x={pad - 14} y={226} px={qPx} ls={1}>{q1}</Txt></g>
        <g opacity={r[3].o} transform={`translate(${r[3].x.toFixed(1)},0)`}><Txt x={pad - 12} y={300} px={qPx} ls={1}>{q2}</Txt></g>
        {pk > 0 ? (
          <g fill="none" stroke={C.accent} strokeLinecap="round" opacity={0.92}>
            <path d={pen(0, 31)} strokeWidth={6} strokeDasharray={L * 1.1} strokeDashoffset={L * 1.1 * (1 - clamp01(pk * 1.6))} />
            <path d={pen(6, 34)} strokeWidth={3.6} strokeDasharray={L * 1.1} strokeDashoffset={L * 1.1 * (1 - clamp01(pk * 1.6 - 0.6))} opacity={0.8} />
          </g>
        ) : null}
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------------------------------------------- the switch-off
/** the frames of each part; the line's height at the squeeze's end, the dot's diameter (px on the frame) */
const N_SQUEEZE = 5, N_LINE = 5, N_FADE = 6, LINE_PX = 10, DOT_PX = 26;
const CORE = "#fff6e4", HALO = "190, 214, 255", WARM = "255, 240, 214", BLACK = "#07060a";
const o = BE.OFF;
/** THE SWITCH-OFF's frames (inclusive spans): `at` = the click's frame = the squeeze's first frame */
export const POWER_OFF = { at: o, squeeze: [o, o + N_SQUEEZE - 1], line: [o + N_SQUEEZE, o + N_SQUEEZE + N_LINE - 1], fade: [o + N_SQUEEZE + N_LINE, o + N_SQUEEZE + N_LINE + N_FADE - 1], black: [o + N_SQUEEZE + N_LINE + N_FADE, TOTAL - 1] };
if (POWER_OFF.black[0] > TOTAL - 1) throw new Error(`hud/ending.tsx: the switch-off needs ${POWER_OFF.black[0] - (TOTAL - 1)} more frame(s) after the click (the film ends on ${TOTAL - 1})`);
type OffState = { sy: number; bright: number; glow: { w: number; h: number; a: number } | null };
export const powerOffAt = (f: number): OffState | null => {
  if (f < POWER_OFF.at) return null;
  if (f <= POWER_OFF.squeeze[1]) { const k = (f - POWER_OFF.at + 1) / N_SQUEEZE, e = k * k; return { sy: 1 - (1 - LINE_PX / H) * e, bright: 1 + 1.6 * e, glow: { w: W, h: LINE_PX, a: e * e } }; }
  if (f <= POWER_OFF.line[1]) { const e = smooth((f - POWER_OFF.line[0] + 1) / N_LINE); return { sy: 0, bright: 1, glow: { w: W + (DOT_PX - W) * e, h: LINE_PX + (DOT_PX - LINE_PX) * e, a: 1 } }; }
  if (f <= POWER_OFF.fade[1]) { const k = (f - POWER_OFF.fade[0] + 1) / (N_FADE + 1), dd = DOT_PX * (1 - 0.45 * k); return { sy: 0, bright: 1, glow: { w: dd, h: dd, a: 1 - k } }; }
  return { sy: 0, bright: 1, glow: null };
};
const OVONLY = ipFlag("ovonly");
const px2 = (n: number) => `${n.toFixed(2)}px`;
/** round the whole composition (Film.tsx layers.wrap): the same two elements on every frame, so nothing is remounted */
export const PowerOff: React.FC<{ f: number; children?: React.ReactNode }> = ({ f, children }) => {
  const s = OVONLY ? null : powerOffAt(f), g = s?.glow ?? null;
  const k = g ? clamp01((g.w - DOT_PX) / (W - DOT_PX)) : 0, r1 = 18 + 14 * k, r2 = 60 + 80 * k;
  return (
    <AbsoluteFill style={s ? { background: BLACK } : undefined}>
      <AbsoluteFill style={!s ? undefined : s.sy > 0 ? { transform: `scaleY(${s.sy.toFixed(5)})`, transformOrigin: "50% 50%", filter: `brightness(${s.bright.toFixed(3)})` } : { opacity: 0 }}>
        {children}
      </AbsoluteFill>
      {g ? (
        <AbsoluteFill style={{ pointerEvents: "none" }}>
          <div style={{ position: "absolute", left: px2((W - g.w) / 2), top: px2((H - g.h) / 2), width: px2(g.w), height: px2(g.h), borderRadius: px2(g.h / 2), background: CORE, opacity: g.a,
            boxShadow: `0 0 ${px2(r1)} ${px2(g.h * 0.5)} rgba(${WARM}, 0.85), 0 0 ${px2(r2)} ${px2(g.h * 1.2)} rgba(${HALO}, 0.5)` }} />
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
