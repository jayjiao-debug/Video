// THE CAST of 采访月老的一天. Figures on the kit's rig3d cast (group/kit, never edited).
//   月老     the lead (v7, 28 Nov 2026: look C, the owner's pick of the three v6 options: "月老look C without staff，
//            give him the 玉佩also"; his parts are acc/yl.ts, which says why each is drawn as it is and in what order):
//            a small, kindly old god with long white hair DRAWN BACK (acc/yl.ts combedBack: a high forehead, no
//            parting, no hair anywhere near his brows) into a tall topknot tied in red with a gold pin, the long fall
//            of it down his back; long drooping white 寿眉; a white moustache with a cloud curl at each end and a long
//            white beard that hangs over his chest in three cloud tiers; the series' ink eyes; a vermilion robe with
//            WIDE SLEEVES, gold cloud borders, a cream cloud collar (云肩) over the shoulders, a deep red sash and the
//            crescent moon of pale jade (玉佩) with a red tassel at his hip. Round skin hands. No staff. 朱红 is the
//            strongest colour in every frame. Resting face: a kind smile, half-shut eyes.
//            YUELAO_A (v6's look, 月下仙翁): bald, a small white topknot tied in red, the shorter beard.
//            YUELAO_B (option B, 天庭书吏): the same face under a red official's cap, a short beard, a badge on the chest.
//   林小满   30, programmer: grey-blue hoodie, bob, square glasses, a lanyard; resting face deadpan.
//   小满妈   plum cardigan, a bun, kneeling in the temple (seen only through the burner's smoke).
//   相亲男   navy jacket, side parting, round glasses, a checklist.
//   骑手     the delivery rider: yellow top, a yellow helmet, a paper bag.
import * as THREE from "three";
import type { Expr, Look } from "../group/kit/toon";
import { hairLine, type Acc, type Rig, type RigCast, type RigFace } from "../group/kit/rig3d";
import { classmate } from "../group/kit/cast";
import { addPerson as addSuPerson, type Person as SuPerson } from "../su/people";
import { futou } from "../su/acc/hats";
import { legColours, baldHead, freeDepth } from "../romeo/acc/figure";
import { softBrows, ageLines, cheeks, nose, lashes } from "../romeo/acc/face";
import { beard } from "../../kit/acc/facehair";
import { robe, pendant } from "../../kit/acc/garb";
import { topknot } from "../../kit/acc/headwear";
import { glasses, phone, pen } from "../group/kit/rigacc";
import { hardHat } from "../group/kit/rigacc/hardhat";
import { YL, hemmed, ylEyes, longBrows, cloudMoustache, cloudBeard, forehead, wideSleeves, robeTrim, moonToken, officialBadge, cloudCollar, combedBack, roundBeard, ringCovers, type Combed } from "./acc/yl";

/** a Person (su's) + the legs' colours + bald (acc/yl.ts: no hair painted on the head ball at all; his hair is 3D) +
 *  combed (acc/yl.ts combedBack: the painted hair drawn back, clear of the face drawing; deg from the crown) +
 *  round (acc/yl.ts roundBeard: the beard goes on round the head behind the face drawing, the hair is combed) */
export type Person = SuPerson & { legs?: { leg?: string; foot?: string }; bald?: boolean; combed?: Combed; round?: boolean; fall?: Fall };
export function addPerson(rc: RigCast, p: Person): Rig {
  const r = addSuPerson(rc, p);
  if (p.legs) legColours(r, p.legs);
  if (p.bald) baldHead(r);
  if (p.combed) combedBack(r, p.combed);
  if (p.round) roundBeard(r);
  // (parts marked for their true depth: none of 月老's since v8, acc/yl.ts cloudBeard says why; the call stays for parts
  // of other films' accessories that mark themselves)
  freeDepth(r);
  // (the beard's ring cover, acc/yl.ts cloudBeard: drawn only on the head's own ink ring)
  ringCovers(r);
  smallInk(r, p.scale ?? 1);
  if (p.fall) longFall(r, p.look, p.fall);
  return r;
}
/** v9 (the owner at 2:42, 林小满 walking back to the lift with her bag: "Same issue as I mentioned before with the
 *  ladies' hair"): seen from behind her head was a cap of hair with a pale crescent of bare ball under it, so her long
 *  hair read as a helmet. The rig's "long" line comes down beside the face to about 129 deg from the crown at the ears,
 *  su's napeHair (people.ts of su) takes it to 165 only straight behind, and her walk leans her forward (act.ts XM lean),
 *  which turns the underside of the ball toward a lens behind her: the skin under the hair at the sides showed. Long
 *  hair covers the ears and the whole back and sides of the head: from `from` deg round from the face the line goes
 *  down to `deg` from the crown (the bottom of the ball) by `full` deg round. In front of `from` the line is the rig's
 *  own to the degree, so her face and fringe are drawn as before; in profile the hair now frames the face down to the
 *  jaw instead of stopping at a skin nape. Swaps this figure's own hairline lookup (the head
 *  shader's uHair, rig3d.ts hairTex format: 256 samples round the head from -180 deg, 16 bits of deg / 180 in R and
 *  G), as su's napeHair does; the rig file is untouched. */
export type Fall = { from?: number; full?: number; deg?: number };
const fallTex = new Map<string, THREE.DataTexture>();
const longFall = (r: Rig, L: Look, o: Fall) => {
  const u = (r as unknown as { faceU?: { uHair?: { value: THREE.Texture } } }).faceU?.uHair;
  if (!u || !(u.value instanceof THREE.DataTexture)) { console.log("QA: longFall: the rig's head has no uHair lookup (rig3d.ts changed?): her hair stays as su's napeHair left it"); return; }
  const from = o.from ?? 60, full = Math.max(from + 5, o.full ?? 86), deg = o.deg ?? 179, key = [L.hair, L.part ?? 1, from, full, deg].join("|");
  let t = fallTex.get(key);
  if (!t) {
    const N = 256, data = new Uint8Array(N * 4), sm = (x: number) => { const k = Math.min(1, Math.max(0, x)); return k * k * (3 - 2 * k); };
    for (let k = 0; k < N; k++) {
      const az = -Math.PI + ((k + 0.5) / N) * 2 * Math.PI, base = hairLine(L, az), a = (Math.abs(az) * 180) / Math.PI;
      const line = Math.max(base, base + (deg - base) * sm((a - from) / (full - from))), v = Math.round((Math.min(179, Math.max(8, line)) / 180) * 65535);
      data[k * 4] = v >> 8; data[k * 4 + 1] = v & 255; data[k * 4 + 3] = 255;
    }
    t = new THREE.DataTexture(data, N, 1, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.wrapS = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
    fallTex.set(key, t);
  }
  u.value = t;
};
/** v9 (the owner at 1:32: "Her head shadow is way too thick no?"): the rig's ink outline is pushed out by a width in
 *  WORLD metres, thicker on the side away from the light (rig3d HULL_VERT: uW * (1 + uThick * side)), and a scaled
 *  figure is drawn scaled after it is solved, so the half-size mother wore a full-size outline: twice as thick for her
 *  size, a black crescent under her head. A figure much smaller than life gets its outlines' width scaled with it
 *  (the pixel minimum stays). Only the film's own figures; the rig is untouched. */
const smallInk = (r: Rig, s: number) => {
  if (s >= 0.9) return;
  r.group.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (!o.userData.hull || !m || Array.isArray(m) || !m.onBeforeCompile) return;
    const prev = m.onBeforeCompile.bind(m);
    m.onBeforeCompile = (sh, rr) => {
      prev(sh, rr);
      const u = sh.uniforms.uW as { value: number } | undefined;
      if (u) sh.uniforms.uW = { get value() { return u.value * s; }, set value(v: number) { u.value = v / s; } } as unknown as THREE.IUniform;
    };
  });
};
const face = (eyes: Expr, mouth: Expr, brows: Expr, marks?: Expr): RigFace => ({ eyes, mouth, brows, marks: marks ?? brows });

/** the film's colours: 朱红 is his alone */
export const COL = {
  red: YL.red, redBand: YL.gold, redDeep: YL.redDeep, gold: YL.gold, white: YL.white, whiteLo: YL.whiteLo,
  hoodie: "#7d8fa6", jeans: "#3d4a66", plum: "#8a5a7a", navy: "#34425e", rider: "#f2c21a", riderLo: "#3a3d46",
} as const;
const SKIN = { old: YL.skin, fair: "#f6d9bd", warm: "#f0cfae", tan: "#e3b58d" } as const;

// ------------------------------------------------------------------------------------------------------- 月老
const YL_LOOK: Look = {
  seed: classmate(64).seed, skin: SKIN.old, top: "tee", topCol: COL.red, bottom: "chinos", botCol: COL.redDeep, shoes: "#3a2a26", shoeSole: "#221815",
  hair: "buzz", hairCol: COL.white, part: 1, width: 1.26, head: { nTop: 2.1, nBot: 2.0, egg: 0.12 },
};
/** his face, in its drawing order (acc/yl.ts): under the mouth the nose and the beard; over it the eyes, the moustache,
 *  the brows, the forehead; the blush goes under all of them (destination-over) */
const ylFace = (o: { beard?: Acc; moustache?: Acc | false; forehead?: Acc | false } = {}): Acc[] => [
  nose({ tint: "#eea08c", y: 6.0 }), o.beard ?? cloudBeard(),
  ylEyes(), ...(o.moustache === false ? [] : [o.moustache ?? cloudMoustache()]), longBrows({ col: COL.white }), ...(o.forehead === false ? [] : [o.forehead ?? forehead()]), cheeks({ k: 0.55, col: "#ef8a7a", y: 11 }),
];
/** his robe: the kit robe in vermilion with a gold band, the deep red sash, the cream under-robe; the trim, the sleeves,
 *  the crescent token */
const ylRobe = (o: { sleeves?: boolean; token?: boolean; tokenAz?: number } = {}): Acc[] => [
  hemmed(robe({ col: COL.red, band: COL.gold, sash: COL.redDeep, inner: YL.cream })), robeTrim(),
  // (v9, the owner at 0:10: "His arm joints are showing can we extend the robe further to cover them?": the sleeve ran to
  // ring 30 of the arm's 32 and the bare wrist showed between the cuff and the hand; now it runs to the hand itself)
  ...(o.sleeves === false ? [] : [wideSleeves({ end: 32 })]),
  ...(o.token === false ? [] : [pendant({ col: YL.jade, cord: COL.red, side: 1, az: o.tokenAz ?? 30 }), moonToken()]),
];
const ylAcc = (extra: Acc[] = []): Acc[] => [
  ...ylRobe(), ...ylFace(),
  // (no ring of hair at the back: from behind it read as a row of teeth, from the side as blocks; a clean dome)
  topknot({ band: COL.red, pin: false, size: 0.95, back: 22 }),
  pen({ hand: 0, col: "#b8935a" }),
  ...extra,
];
/** 月老, look C (the lead from v7): see the head of this file. combed = his painted hairline (acc/yl.ts combedBack) */
export const YL_HAIR: Combed = { front: 42, temple: 50, nape: 176, from: 72, full: 126 };
export const YUELAO: Person = {
  // (v8: hair kind "bob", not "long": the rig hangs a loose lobe of hair behind a "long" head, which floated under his
  // head from behind (the owner on the v7 cut: "His hair is detached and floating"); all his hair goes up into the
  // topknot. The kind only sets how far up the face may slide, 52 deg from the crown in front for both.)
  name: "yuelao", scale: 0.98, expr: face("smile", "smile", "neutral") as unknown as Expr, look: { ...YL_LOOK, hair: "bob", width: 1.1 }, combed: YL_HAIR, round: true,
  acc: () => [
    ...ylRobe(), cloudCollar(), ...ylFace({ beard: cloudBeard({ len: 2.9, wide: 0.95 }), forehead: false }),
    // (v7: the pin stands 0.24 head radii out of each side of the knot, not 0.4: in his close-ups the longer pin reached the
    // REC label on one side and the battery on the other)
    topknot({ band: COL.red, pin: COL.gold, size: 1.45, pinLen: 0.25, back: 8 }),
    pen({ hand: 0, col: "#b8935a" }),
  ],
  limbs: { hand: SKIN.old, arm: COL.red }, nape: false,
};
/** v6's look (option A, 月下仙翁): bald, a small white topknot tied in red, the shorter beard, forehead lines */
export const YUELAO_A: Person = { ...YUELAO, name: "yuelaoA", look: YL_LOOK, combed: undefined, round: false, bald: true, acc: () => ylAcc() };
/** option B (天庭书吏): white hair under a red official's cap (幞头) with short wings, a short beard and moustache, a
 *  navy badge on his chest with the crescent and a red thread */
export const YUELAO_B: Person = {
  ...YUELAO_A, name: "yuelaoB", bald: false, look: { ...YL_LOOK, hair: "short" },
  acc: () => [...ylRobe({ token: false }), officialBadge(), ...ylFace({ beard: cloudBeard({ len: 1.25, wide: 0.9 }), forehead: forehead({ shine: false, lines: 1 }) }), futou({ col: COL.redDeep, wingLen: 1.2 }), pen({ hand: 0, col: "#b8935a" })],
};

// ------------------------------------------------------------------------------------------------------- the mortals
const modern = (seed: number, o: Partial<Look> & Pick<Look, "top" | "topCol" | "hair">): Look => ({
  seed, skin: SKIN.fair, bottom: "jeans", botCol: COL.jeans, shoes: "#e8e4dc", shoeSole: "#b9b4aa", hairCol: "#2a2428", part: 1, width: 0.92, ...o,
});
// v6 (Jay's note on v5 f4092, "her hair glow-up"): the helmet bob becomes long hair with curtain bangs parted in the
// middle, a warm dark brown instead of flat black, and a touch of blush. Same glasses, same hoodie: still herself.
export const XIAOMAN: Person = {
  name: "xiaoman", scale: 0.97, expr: face("deadpan", "neutral", "neutral") as unknown as Expr,
  look: modern(3107, { top: "hoodie", topCol: COL.hoodie, trim: "#e9edf2", hair: "long", hairCol: "#3a2a27", width: 0.86, lanyard: "#2f6fd0" }), fall: {},
  acc: () => [glasses({ kind: "square", col: "#2a2c34" }), softBrows({ weight: 3.0, col: "#3a2a27" }), lashes({}), cheeks({ k: 0.26 }), phone({ col: "#e0567a", hand: 1 })],
  limbs: { hand: SKIN.fair, arm: COL.hoodie }, legs: { leg: COL.jeans, foot: "#e8e4dc" },
};
export const MA: Person = {
  name: "ma", scale: 0.95, expr: face("neutral", "sad", "sad") as unknown as Expr,
  look: modern(3203, { top: "cardigan", topCol: COL.plum, inner: "#efe2d2", hair: "bun", hairCol: "#4a4448", bottom: "skirt", botCol: "#4a3d4a", width: 1.04, skin: SKIN.warm, shoes: "#3a3034" }),
  acc: () => [softBrows({ weight: 3.2, col: "#4a4448" }), ageLines({ k: 0.4 }), cheeks({ k: 0.3 })],
  limbs: { hand: SKIN.warm, arm: COL.plum }, legs: { leg: "#5a4d5a", foot: "#3a3034" },
};
/** the mother as the vision in the incense smoke (scene D): the same woman, half her size (v6b: 0.42 read too small) */
export const MA_MINI: Person = { ...MA, name: "ma_mini", scale: 0.5 };
export const XIANGQIN: Person = {
  name: "xiangqin", scale: 1.0, expr: face("neutral", "smile", "neutral") as unknown as Expr,
  look: modern(3301, { top: "jacket", topCol: COL.navy, inner: "#f2f2f0", hair: "side", bottom: "chinos", botCol: "#7a7466", width: 0.98, shoes: "#3a2c24" }),
  acc: () => [glasses({ kind: "round", col: "#2a2c34" }), softBrows({ weight: 3.4, col: "#2a2428" }), phone({ col: "#2f4a7a", hand: 0 })],
  limbs: { hand: SKIN.fair, arm: COL.navy }, legs: { leg: "#7a7466", foot: "#3a2c24" },
};
export const RIDER: Person = {
  name: "rider", scale: 1.0, expr: face("smile", "smile", "neutral") as unknown as Expr,
  look: modern(3407, { top: "run", topCol: COL.rider, trim: COL.riderLo, hair: "short", bottom: "chinos", botCol: COL.riderLo, width: 0.96, skin: SKIN.fair, shoes: "#2e3038" }),
  acc: () => [hardHat({ col: COL.rider }), softBrows({ weight: 3.2, col: "#2a2428" }), cheeks({ k: 0.35 })],
  limbs: { hand: SKIN.tan, arm: COL.rider }, legs: { leg: COL.riderLo, foot: "#2e3038" },
};

export const PEOPLE = { yuelao: YUELAO, yuelaoA: YUELAO_A, yuelaoB: YUELAO_B, xiaoman: XIAOMAN, ma: MA, xiangqin: XIANGQIN, rider: RIDER } as Record<string, Person>;
/** FACES by name */
export const FACES: Record<string, Expr | RigFace> = {
  // 月老
  worry: face("smile", "nervous", "sad"), fawn: face("happy", "grin", "sad", "neutral"), proud: face("happy", "grin", "neutral"), panic: face("shock", "shock", "sad", "neutral"),
  grumble: face("deadpan", "huff", "stern", "neutral"), small: face("nervous", "nervous", "sad", "neutral"), strain: face("wince", "wince", "stern", "neutral"),
  suspicious: face("focus", "neutral", "focus", "neutral"), sly: face("smug", "smug", "neutral"), sag: face("sad", "sigh", "sad", "neutral"), quiet: face("sad", "neutral", "sad", "neutral"),
  wry: face("sad", "smile", "sad", "neutral"), wonder: face("smile", "whistle", "sad", "neutral"), joy: face("happy", "laugh", "neutral"), warm: face("smile", "smile", "neutral"),
  cough: face("smile_closed", "hush", "neutral"), shout: face("stern", "shock", "stern", "neutral"), hush: face("smile", "hush", "neutral"),
  // v6: caught in the middle of the knot, don't you move (wide eyes, stern brows, a held breath)
  warn: face("shock", "huff", "stern", "neutral"),
  // a thread in his teeth: busy / caught / hissing / grave
  bite: face("focus", "wince", "stern", "neutral"), caught: face("shock", "wince", "sad", "neutral"), hiss: face("stern", "wince", "stern", "neutral"), grave: face("deadpan", "wince", "stern", "neutral"),
  eager: face("happy", "smile", "sad", "neutral"), hope: face("smile", "smile", "sad", "neutral"), dread: face("shock", "nervous", "sad", "nervous"), sheepish: face("smile_closed", "nervous", "sad", "nervous"),
  // at her lens: wild with it / an awkward cough / coaxing her, eyes on the lens
  thrill: face("smile", "laugh", "neutral"), oh: face("smile", "whistle", "neutral", "neutral"), ahem: face("wince", "nervous", "sad", "nervous"), coax: face("smile", "smile", "sad", "nervous"),
  intent: face("smile", "whistle", "focus", "neutral"), resolve: face("stern", "grin", "stern", "neutral"), peer: face("focus", "whistle", "focus", "neutral"), tender: face("smile_closed", "smile", "sad", "neutral"), lost: face("sad", "nervous", "sad", "neutral"),
  // the mortals
  flat: face("deadpan", "neutral", "neutral"), tired: face("deadpan", "sigh", "sad", "neutral"), look: face("smile", "neutral", "neutral"), smile: face("smile", "smile", "neutral"),
  beam: face("happy", "grin", "neutral"), plead: face("sad", "shock", "sad", "neutral"), beg: face("shock", "nervous", "sad", "neutral"), wail: face("wince", "shock", "sad", "neutral"), polite: face("smile", "smile", "neutral"), shy: face("smile", "nervous", "sad", "relief"),
  calm: face("neutral", "neutral", "neutral"),
};
