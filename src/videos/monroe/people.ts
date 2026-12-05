// THE CAST of 采访玛丽莲·梦露的一天 (design stage, gate 1, 4 Dec 2026). Built on the kit's rig3d cast the way the Romeo
// film's people are (a kit Look made once + accessories + scale + resting face).
//   MARILYN / NORMA JEANE: one woman, two figures per costume with the same Look (the switch is a swap under the flash):
//     nj  plain: open eyes, soft brows, a small natural mouth, her hair soft (brown curls before 1946)
//     mm  "her": heavy lids, wing and lashes, arched brows, LIPSTICK RED, the platinum curls set
import * as THREE from "three";
import { shade } from "./sets/kit";
import type { Expr, Look } from "../group/kit/toon";
import type { Acc, Rig, RigCast, RigFace } from "../group/kit/rig3d";
import { addPerson as addKitPerson, type Person as KitPerson } from "../wanbi/people";
import { limbColours, napeHair, type Nape } from "../su/acc/figure";
import { legColours, fineHead, freeDepth } from "../romeo/acc/figure";
import { cheeks } from "../romeo/acc/face";
import { mmEyes, archBrows, lipstick, beautyMark, type MMState } from "./acc/face";
import { glamEyes, glamLips, blush, type GlamEyesO } from "./acc/glam";
import { iconEyes, iconLips, faceScale, type IconEyesO } from "./acc/icon";
import { gownSkirt, pleats, satin, sequins, halterBodice, strapless, sequinBodice, strapSequinBodice, backBow } from "./acc/gowns";
import { herHair, scarf, bandana, type Style } from "./acc/hair";
import { outerInkOnly } from "./acc/curls";
import { shoes, fitShoes, clearShoes } from "./acc/shoes";
import { sunglasses, heldShades } from "./acc/iconic";
import { coatBase, trench, skirt3d, overalls, fieldJacket, knit, suitJacket, sheath, cardigan } from "./acc/wardrobe";
import { peplum, cowl } from "../romeo/acc/garb";
import { fedora, pressCam, cigar, slick, crop, earrings, garrisonCap, paperCup } from "./acc/cast";
import { tie } from "../group/kit/rigacc/tie";
import { moustache } from "../group/kit/rigacc/moustache";

export type Person = KitPerson & { limbs?: { hand?: string; arm?: string }; legs?: { leg?: string; foot?: string }; nape?: boolean | Nape; headLine?: { w: number; thick: number };
  /** her head layer in every frame, on top of what the acting gives it: scale (< 1 = a smaller head) and squash
   *  (< 0 = taller and narrower, the 鸭蛋 test) */
  headLayer?: { scale?: number; squash?: number } };
export function addPerson(rc: RigCast, p: Person): Rig {
  clearShoes();
  const r = addKitPerson(rc, p);
  fitShoes(r);
  if (p.limbs) limbColours(r, p.limbs);
  if (p.legs) legColours(r, p.legs);
  if (p.nape) napeHair(r, p.look, typeof p.nape === "object" ? { nape: p.nape } : {});
  if (p.headLine) fineHead(r, p.headLine);
  if (p.headLayer) headLayer(r, p.headLayer);
  outerInkOnly(r);
  freeDepth(r);
  return r;
}

/** a head smaller (scale) or taller and narrower (squash) than the rig makes it, in every frame and on top of what the
 *  acting gives it: the rig's own head layer (RigHead.scale / squash) carries it, so the face drawing, the hair and a
 *  hat go with the head, and the head shrinks onto the neck (its chin stays where it was) */
const headLayer = (r: Rig, k: { scale?: number; squash?: number }) => {
  type Inner = { _update: (cam: unknown) => void };
  const rr = r as unknown as Inner, base = rr._update.bind(r);
  rr._update = (cam: unknown) => {
    const h0 = r.state.head;
    r.state.head = { ...(h0 ?? {}), scale: (h0?.scale ?? 1) * (k.scale ?? 1), squash: (h0?.squash ?? 0) + (k.squash ?? 0) };
    base(cam); r.state.head = h0;
  };
};

/** the film's colours for her (never pure black: the ink stays the darkest thing) */
export const COL = {
  red: "#cf1f2e", redDeep: "#5c0b17",
  plat: "#f7efdc", platLight: "#fffdf6", platDeep: "#dfcb9c", platRing: "#ffffff", platMark: "#bfa06a",
  brown: "#7b4b2d", brownLight: "#a8703f", brownDeep: "#43261a",
  skin: "#fbe7d8", blue: "#5d8fd8",
} as const;

const face = (eyesE: Expr, mouth: Expr, browsE: Expr, marks?: Expr): RigFace => ({ eyes: eyesE, mouth, brows: browsE, marks: marks ?? browsE });

/** HER FACE as accessories, one state each (see acc/face.ts) */
export const herFace = (state: MMState, o: { iris?: string | null } = {}): Acc[] => state === "mm"
  ? [archBrows({ state }), mmEyes({ state, iris: o.iris }), lipstick(), beautyMark(), cheeks({ k: 0.42, col: "#ef7f8e" })]
  : [archBrows({ state, col: "#8a6a4a" }), mmEyes({ state, iris: o.iris }), lipstick({ col: "#e79a94", deep: "#7a3a36", up: 1.2, low: 1.9, gloss: 0, tint: true }), beautyMark({ r: 0.95, col: "#8a6250" }), cheeks({ k: 0.3, col: "#ee8f8f" })];

/** HER FACE v2, "alluring" (Jay, 4 Dec): big cat-eyes, full red lips, rose blush (see acc/glam.ts) */
export const glamFace = (o: GlamEyesO = {}): Acc[] => [archBrows({ state: "mm", lift: -1.4, arch: 3.3, weight: 2.4, len: 1.1 }), glamEyes(o), glamLips(), beautyMark({ x: 15.2, y: 14.2, r: 1.5 }), blush()];

/** NORMA JEANE v2: the same big eyes, rounder and bare (no wing, no shadow, two small lashes), soft pink lips, soft
 *  brows, a faint mark: pretty and plain, so that the switch to Marilyn is make-up, light and a breath */
export const njGlamFace = (): Acc[] => [archBrows({ state: "nj", col: "#9a7656", lift: -0.8 }), glamEyes({ shadow: null, lashes: 2, lash: 0.55, size: 1.14, lift: 1.0, wing: false, iris: "#5c86bd" }),
  glamLips({ col: "#e4928f", deep: "#8a4442", up: 2.3, low: 3.3, minW: 6.6, gloss: 0.35 }), beautyMark({ x: 15.2, y: 14.2, r: 1.05, col: "#8a6250" }), blush({ k: 0.3, col: "#ef8f97" })];

/** HER FACE v3, "recognisable at a glance" (Jay, 4 Dec): her bedroom eyes (smaller, heavy-lidded, the wing and half
 *  lashes), natural red lips with her parted smile on the upper teeth, high soft-peaked brows, the mark up on her
 *  left cheek (see acc/icon.ts) */
// (Jay, 4 Dec, with her portrait: the brows closer to the eyes, the mark closer to the mouth. The eyes are drawn before
// the brows now, so their wipe never takes a bite out of a brow that comes down this low)
export const iconFace = (o: IconEyesO = {}): Acc[] => [iconEyes(o), archBrows({ state: "mm", col: "#4b3123", lift: -8, arch: 4.2, weight: 3.0, len: 1.1 }), iconLips({ minW: 11.2, up: 2.7, low: 4.0 }), beautyMark({ x: 14.6, y: 12.8, r: 1.35 }), blush({ x: 5.2, y: 10.8, k: 0.34 })];

const LOOK: Look = {
  seed: 1926, skin: COL.skin, top: "sweater", topCol: "#d9cbb4", bottom: "skirt", botCol: "#6b6f86", legCol: "#e9cdb8", shoes: "#5a3a34", shoeSole: "#2e1f1c",
  hair: "bob", hairCol: COL.plat, part: 1, width: 0.86,
};
const PLAT = { col: COL.plat, light: COL.platLight, deep: COL.platDeep, mark: COL.platMark };
const BROWN = { col: COL.brown, light: COL.brownLight, deep: COL.brownDeep, mark: "#3a2116" };
const base = (name: string, acc: () => Acc[], look: Partial<Look> = {}): Person => ({
  name, scale: 0.97, look: { ...LOOK, ...look }, limbs: { hand: COL.skin, arm: look.topCol ?? LOOK.topCol }, nape: true, headLine: { w: 0.0135, thick: 0.26 }, expr: "smile" as Expr, acc,
});
const mm = (name: string, layout: Style, o: { iris?: string | null } = {}) => base(name, () => [...herHair(layout, PLAT), ...herFace("mm", o)]);
export const MM_TEST = base("mmTest", () => [...herFace("mm")]);
export const NJ_TEST = base("njTest", () => [...herFace("nj")]);
export const MM_IRIS = base("mmIris", () => [...herHair("classic", PLAT), ...herFace("mm", { iris: COL.blue })]);
export const NJ_IRIS = base("njIris", () => [...herHair("classic", PLAT), ...herFace("nj", { iris: COL.blue })]);
export const NJ_SET = base("njSet", () => [...herHair("classic", PLAT), ...herFace("nj")]);
export const MM_CLASSIC = mm("mmClassic", "classic");
export const MM_WAVES = mm("mmWaves", "waves");
export const MM_BOLD = mm("mmBold", "bold");
export const NJ_SOFT = base("njSoft", () => [...herHair("soft", PLAT), ...herFace("nj")]);
export const NJ_44 = base("nj44", () => [...herHair("long", BROWN), ...herFace("nj")], { hairCol: COL.brown });
export const NJ_SCARF = base("njScarf", () => [...herHair("soft", PLAT), ...scarf({ col: SCARF }), ...herFace("nj")]);
// NEW YORK 1955 (the cold open): incognito in the trench coat and the headscarf; the scarf comes off (hide "scarf",
// "scarfKnot") and she switches. Black gloves, the coat's sleeves
const TRENCH = "#cdb38b", SCARF = "#9fb0c8", GLOVE = "#4a3a33";
const coat = (name: string, acc: () => Acc[]): Person => ({ ...base(name, () => [coatBase(TRENCH), trench({ col: TRENCH }), ...acc()], { topCol: TRENCH, legCol: "#e6cdbb", shoes: "#3a2c28" }), limbs: { hand: GLOVE, arm: TRENCH } });
export const NJ_COAT = coat("njCoat", () => [...herHair("soft", PLAT), ...scarf({ col: SCARF }), ...herFace("nj")]);
export const NJ_COAT_SET = coat("njCoatSet", () => [...herHair("classic", PLAT), ...herFace("nj")]);
export const MM_COAT = coat("mmCoat", () => [...herHair("classic", PLAT), ...herFace("mm")]);

// THE YEARS (the wardrobe line-up): one figure per scene's costume, in the state she is mostly in there
const SKIN = { hand: COL.skin };
export const W44 = { ...base("w44", () => [overalls(), ...herHair("long", BROWN), ...bandana({ col: "#3f5f8f" }), ...herFace("nj")], { hairCol: COL.brown, top: "tee", bottom: "jeans", botCol: "#4f6f9a", shoes: "#4a3426" }), limbs: { ...SKIN, arm: "#e9e2d0" } } as Person;
export const W46 = { ...base("w46", () => [cardigan({ col: "#9db3cf" }), skirt3d("#7c7f91"), ...herHair("classic", PLAT), ...herFace("mm")], { topCol: "#9db3cf" }), limbs: { ...SKIN, arm: "#9db3cf" } } as Person;
export const W54 = { ...base("w54", () => [fieldJacket(), cowl({ col: "#efe4cf", roll: 0.05, point: false }), ...herHair("classic", PLAT), ...herFace("mm")], { topCol: "#6f6d48", bottom: "chinos", botCol: "#5d5b3c", shoes: "#3b2a20" }), limbs: { ...SKIN, arm: "#6f6d48" } } as Person;
export const W55S = { ...base("w55s", () => [knit({ col: "#34313b" }), ...herHair("soft", PLAT), ...herFace("nj")], { topCol: "#26242c", bottom: "chinos", botCol: "#2f2d36", shoes: "#1f1c22" }), limbs: { ...SKIN, arm: "#26242c" } } as Person;
export const W55F = { ...base("w55f", () => [suitJacket(), peplum({ col: "#c41e2e", trim: "#b01a29", flare: 1.2, drop: 0.035 }), skirt3d("#c41e2e"), ...herHair("classic", PLAT), ...herFace("mm")], { topCol: "#c41e2e" }), limbs: { hand: "#fbf6ec", arm: "#c41e2e" } } as Person;
export const W56 = { ...base("w56", () => [sheath(), skirt3d("#211e28"), ...herHair("classic", PLAT), ...herFace("mm")], { topCol: "#211e28" }), limbs: { hand: "#fbf6ec", arm: "#fbf6ec" } } as Person;
export const W62 = { ...base("w62", () => [cardigan({ col: "#e6d8bf", open: true, inner: "#b9b3aa" }), ...herHair("soft", PLAT), ...herFace("nj")], { topCol: "#e6d8bf", bottom: "chinos", botCol: "#2a2a31", shoes: "#2a2a31", width: 0.9 }), limbs: { ...SKIN, arm: "#e6d8bf" } } as Person;

// THE SIDE CAST (three faces each, fewer means than hers)
const MAN: Look = { seed: 1914, skin: COL.skin, top: "jacket", topCol: "#30364f", inner: "#f4f1ea", bottom: "chinos", botCol: "#30364f", shoes: "#1b1a1f", shoeSole: "#111015", hair: "short", hairCol: "#1d1a1a", part: -1, width: 1 };
const man = (name: string, look: Partial<Look>, acc: () => Acc[], o: { scale?: number; expr?: Expr } = {}): Person => ({
  name, scale: o.scale ?? 1, look: { ...MAN, ...look }, limbs: { hand: COL.skin, arm: look.topCol ?? MAN.topCol }, nape: { deg: 116 }, headLine: { w: 0.0135, thick: 0.26 }, expr: o.expr ?? "neutral", acc,
});
export const DIMAGGIO = man("dimaggio", { seed: 1914, topCol: "#2f3550", botCol: "#2f3550", width: 1.12 }, () => [tie({ suit: "#2f3550", col: "#8c2f39" }), slick({ col: "#2e2723" })], { scale: 1.13 });
export const STRASBERG = man("strasberg", { seed: 1901, topCol: "#6e5d4b", botCol: "#4b4339", hairCol: "#aaa49c", glasses: "round", glassCol: "#2b2620", width: 0.95 }, () => [tie({ suit: "#6e5d4b", col: "#3b4a5c" })], { scale: 0.9, expr: "stern" });
export const FOX_EXEC = man("foxExec", { seed: 1902, topCol: "#4b4e58", botCol: "#4b4e58", width: 1.24 }, () => [tie({ suit: "#4b4e58", col: "#b48a2c", stripe: "#7a1f2b" }), slick({ col: "#272123", front: 44 }), moustache({ kind: "pencil", col: "#1f1a1b" }), cigar()], { expr: "smug" });
export const PRESS_1 = man("press1", { seed: 1921, topCol: "#6a6358", botCol: "#57514a" }, () => [tie({ suit: "#6a6358", col: "#3d5a73" }), fedora({ col: "#5b544b" }), pressCam({ side: 1 })], { expr: "neutral" });
const P2: Partial<Look> = { seed: 1925, topCol: "#46505e", botCol: "#3d4552", width: 1.08 };
const p2acc = (at: "ready" | "shoot") => () => [tie({ suit: "#46505e", col: "#8a3b2a" }), fedora({ col: "#8c857a", band: "#3a3430" }), pressCam({ side: -1, at })];
export const PRESS_2 = man("press2", P2, p2acc("ready"), { expr: "grin" });
/** the same man shooting: the camera up over his face, the dish beside his head */
export const PRESS_SHOOT = man("pressShoot", P2, p2acc("shoot"));
/** 1962: the same build with the electronic strobe (the strobe prop is placed by the set, in his hand) */
export const PRESS_STROBE = man("pressStrobe", P2, () => [tie({ suit: "#46505e", col: "#8a3b2a" }), fedora({ col: "#8c857a", band: "#3a3430" })]);

/** MAUREEN STAPLETON (the New York story, 5 Dec): her scene partner at the Actors Studio, 30, sturdy, plain and warm.
 *  She reads from her build (the widest woman in the film, a touch shorter than her), short dark curls (the rig's own
 *  painted "curly" hair: the poodle cut of the early fifties, and nothing like her big platinum curls), one quiet
 *  colour (a moss cardigan over a cream blouse, a brown skirt) and one prop: two paper cups of coffee. The side cast's
 *  woman's face (as Ella's was): soft full brows in her hair's colour, the series' ink pupils, a plain rosy-brown mouth,
 *  warm cheeks; no beauty mark, no lashes to speak of. Three faces: warm (smile, "可找着你了！"), unbothered (cool,
 *  "听我的，剧本搁桌上"), the long look before the nod (focus). */
const MOSS = "#6c7a55", MAUREEN_HAIR = "#3a2a22";
const maureenAcc = (): Acc[] => [cardigan({ col: MOSS, inner: "#ece3cf", collar: "#ece3cf", button: "#d6ccb3" }), skirt3d("#4b3f37"), flats("#3a2a24"),
  archBrows({ state: "nj", col: MAUREEN_HAIR, weight: 3.4, arch: 1.3 }), mmEyes({ state: "nj" }), lipstick({ col: "#c58479", deep: "#6a3a34", up: 1.3, low: 2.0, gloss: 0, tint: true }), cheeks({ k: 0.3, col: "#e8957f" })];
export const MAUREEN = { ...base("maureen", maureenAcc, { seed: 1925, topCol: MOSS, bottom: "skirt", botCol: "#4b3f37", legCol: "#e4c8b4", shoes: "#3a2a24", shoeSole: "#1f1714", hair: "curly", hairCol: MAUREEN_HAIR, part: -1, width: 1.16 }),
  scale: 0.92, limbs: { hand: COL.skin, arm: MOSS }, expr: "smile" as Expr } as Person;
/** the same with the two paper cups (scene 3, coming down the stairs) */
export const MAUREEN_CUPS = { ...MAUREEN, name: "maureenCups", acc: () => [...maureenAcc(), paperCup({ hand: 0 }), paperCup({ hand: 1 })] } as Person;
/** her three faces (the side cast's rule): resting warm, unbothered, the long look */
export const MAUREEN_FACES: Record<"warm" | "unbothered" | "look", Expr> = { warm: "smile", unbothered: "cool", look: "focus" };
/** 1944: the Army photographer who took her first picture at the plant (the first flash of the film): olive drab,
 *  khaki shirt and tie, the side cap, the same Speed Graphic as the press */
const OD = "#5f5a3d";
export const ARMY_PHOTO = man("armyPhoto", { seed: 1919, topCol: OD, botCol: "#55513a", inner: "#c9b98f", width: 0.98 }, () => [tie({ suit: OD, col: "#a8976b" }), garrisonCap({ col: OD }), pressCam({ side: 1, body: "#2a2620" })], { expr: "smile" });
const ELLA_SKIN = "#8a5a3e", ELLA_GOWN = "#587399";
export const ELLA = { ...base("ella", () => [sheath({ col: ELLA_GOWN }), skirt3d(ELLA_GOWN, "gown", "long"), crop({ col: "#3a2a24", light: "#86655a", deep: "#1c1412", mark: "#120c0b" }), earrings(),
  archBrows({ state: "nj", col: "#231a17", weight: 3.3 }), mmEyes({ state: "nj" }), lipstick({ col: "#a4434a", deep: "#4a1a1d", up: 1.9, low: 2.7, gloss: 0.45 }), cheeks({ k: 0.22, col: "#c46a6a" })],
  { seed: 1917, skin: ELLA_SKIN, topCol: ELLA_GOWN, hair: "bob", hairCol: "#2a201d" }), limbs: { hand: ELLA_SKIN, arm: ELLA_GOWN }, expr: "smile" as Expr } as Person;

// v2 tests: the same figure (the 1955 red suit) with the new face; a wink
export const G_FACE = { ...W55F, name: "gFace", acc: () => [suitJacket(), peplum({ col: "#c41e2e", trim: "#b01a29", flare: 1.2, drop: 0.035 }), skirt3d("#c41e2e"), ...herHair("classic", PLAT), ...glamFace()] } as Person;
export const G_WINK = { ...G_FACE, name: "gWink", acc: () => [suitJacket(), peplum({ col: "#c41e2e", trim: "#b01a29", flare: 1.2, drop: 0.035 }), skirt3d("#c41e2e"), ...herHair("classic", PLAT), ...glamFace({ wink: 1 })] } as Person;

// v2 gowns: bare shoulders and arms, a narrow waist over a full skirt; the bold curls (set B) and the v2 face
const IVORY = "#fbfaf7", PINK = "#ea5e95", SEQ = "#c8152f", ARMS = { hand: COL.skin, arm: COL.skin };
const glam = (name: string, acc: () => Acc[], look: Partial<Look>, limbs: Person["limbs"], hair: Style = "bold", eyes: GlamEyesO = {}): Person =>
  ({ ...base(name, () => [...acc(), ...herHair(hair, PLAT), ...glamFace(eyes)], look), limbs } as Person);
const halterAcc = () => [halterBodice({ col: IVORY }), gownSkirt({ col: IVORY, len: "short", full: 1.3, paint: pleats(IVORY, "#d5d9e1"), name: "halterSkirt" })];
const pinkAcc = () => [strapless({ col: PINK }), gownSkirt({ col: PINK, len: "long", full: 1.1, paint: satin(PINK), name: "pinkSkirt" }), backBow({ col: PINK }), earrings({ col: "#ffffff" })];
const redAcc = () => [sequinBodice({ col: SEQ }), gownSkirt({ col: SEQ, len: "long", full: 1.02, paint: sequins(SEQ), name: "seqSkirt" })];
export const G_HALTER = glam("gHalter", halterAcc, { topCol: IVORY, shoes: "#efe6d4", shoeSole: "#cbbfa8" }, ARMS);
export const G_PINK = glam("gPink", pinkAcc, { topCol: PINK, shoes: "#d94f86", shoeSole: "#a63a66" }, { hand: PINK, arm: PINK });
export const G_RED = glam("gRed", redAcc, { topCol: SEQ, shoes: "#b0122a", shoeSole: "#6e0b1a" }, ARMS);
export const G_HALTER_WINK = glam("gHalterWink", halterAcc, { topCol: IVORY, shoes: "#efe6d4", shoeSole: "#cbbfa8" }, ARMS, "bold", { wink: 1 });
export const G_RED_WINK = glam("gRedWink", redAcc, { topCol: SEQ, shoes: "#b0122a", shoeSole: "#6e0b1a" }, ARMS, "bold", { wink: 1 });
export const G_PINK_WINK = glam("gPinkWink", pinkAcc, { topCol: PINK, shoes: "#d94f86", shoeSole: "#a63a66" }, { hand: PINK, arm: PINK }, "bold", { wink: 1 });

export const G_NJ = { ...base("gNJ", () => [cardigan({ col: "#9db3cf" }), skirt3d("#7c7f91"), ...herHair("soft", PLAT), ...njGlamFace()], { topCol: "#9db3cf" }), limbs: { hand: COL.skin, arm: "#9db3cf" } } as Person;
export const G_MM = glam("gMM", halterAcc, { topCol: IVORY, shoes: "#efe6d4", shoeSole: "#cbbfa8" }, ARMS);

// v3 tests: the v2 gowns and curls with the v3 face
const icon = (name: string, acc: () => Acc[], look: Partial<Look>, limbs: Person["limbs"], hair: Style = "bold", eyes: IconEyesO = {}): Person =>
  ({ ...base(name, () => [...acc(), ...herHair(hair, PLAT), ...iconFace(eyes)], look), limbs } as Person);
const HALTER_LOOK = { topCol: IVORY, shoes: "#efe6d4", shoeSole: "#cbbfa8" };
export const I_HALTER = icon("iHalter", halterAcc, HALTER_LOOK, ARMS);
export const I_HALTER_WINK = icon("iHalterWink", halterAcc, HALTER_LOOK, ARMS, "bold", { wink: 1 });
export const I_HALTER_CLASSIC = icon("iHalterClassic", halterAcc, HALTER_LOOK, ARMS, "classic");
/** a paler platinum (the v2 colour reads golden on screen) */
const PLAT2 = { col: "#fcf6e8", light: "#ffffff", deep: "#e9d8b0", mark: "#cbb07c" };
const PLAT_BUTTER = { col: "#fbefc6", light: "#fffcef", deep: "#e9d39a", mark: "#c8a866" }, PLAT_ICE = { col: "#fdf8ee", light: "#ffffff", deep: "#eee2c6", mark: "#cfba90" };
const PLAT_GOLD = { col: "#fdf6e6", light: "#ffffff", deep: "#efcf7c", mark: "#d9aa45", seam: "#dcaa3c" };
const iconP = (name: string, hair: Style, eyes: IconEyesO = {}, pc = PLAT2, look: Partial<Look> = {}): Person => ({ ...base(name, () => [...halterAcc(), ...herHair(hair, pc), ...iconFace(eyes)], { ...HALTER_LOOK, ...look }), limbs: ARMS } as Person);
export const I_HALTER_BUTTER = iconP("iHalterButter", "bold", {}, PLAT_BUTTER), I_HALTER_ICE = iconP("iHalterIce", "bold", {}, PLAT_ICE);
/** v3 hero: the white halter, the bold set in true platinum, the v3 face; and her wink */
export const I_HERO = iconP("iHero", "bold", {}, PLAT_ICE), I_HERO_WINK = iconP("iHeroWink", "bold", { wink: 1 }, PLAT_ICE);
/** her head as a duck egg (鸭蛋脸, Jay, 4 Dec): a round crown tapering to a softer, narrower chin. B soft, C stronger */
export const EGG_B = { nTop: 2.0, nBot: 1.75, egg: -0.32 }, EGG_C = { nTop: 2.0, nBot: 1.6, egg: -0.5 }, EGG_D = { nTop: 2.0, nBot: 2.0, egg: -0.6 }, EGG_E = { nTop: 2.1, nBot: 1.85, egg: -0.45 };
export const I_HERO_D = iconP("iHeroD", "bold", {}, PLAT_ICE, { head: EGG_D }), I_HERO_E = iconP("iHeroE", "bold", {}, PLAT_ICE, { head: EGG_E });
/** the duck egg: E's shape, a tenth taller and narrower */
export const DUCK = { head: EGG_E }, DUCK_SQUASH = -0.1;
export const I_DUCK = { ...iconP("iDuck", "bold", {}, PLAT_ICE, DUCK), headLayer: { squash: DUCK_SQUASH } } as Person, I_DUCK_WINK = { ...iconP("iDuckWink", "bold", { wink: 1 }, PLAT_ICE, DUCK), headLayer: { squash: DUCK_SQUASH } } as Person;
export const I_NJ_DUCK = { ...base("iNJDuck", () => [cardigan({ col: "#9db3cf" }), skirt3d("#7c7f91"), ...herHair("soft", PLAT_ICE), ...njIconFace()], { topCol: "#9db3cf", head: EGG_E }), limbs: { hand: COL.skin, arm: "#9db3cf" }, headLayer: { squash: DUCK_SQUASH } } as Person;
export const I_HERO_B = iconP("iHeroB", "bold", {}, PLAT_ICE, { head: EGG_B }), I_HERO_C = iconP("iHeroC", "bold", {}, PLAT_ICE, { head: EGG_C });
export const I_HERO_B_WINK = iconP("iHeroBWink", "bold", { wink: 1 }, PLAT_ICE, { head: EGG_B }), I_HERO_C_WINK = iconP("iHeroCWink", "bold", { wink: 1 }, PLAT_ICE, { head: EGG_C });
/** NORMA JEANE v3: the same eyes bare (no wing, no fold shadow, two short lashes), soft pink lips, soft brows, a faint mark */
export const njIconFace = (): Acc[] => [iconEyes({ shadow: null, lashes: 2, lash: 0.6, wing: false, iris: "#5c86bd", lift: 0.5 }), archBrows({ state: "nj", col: "#9a7656", lift: -6 }),
  iconLips({ col: "#de8c89", corner: "#b9625e", light: "#eba39e", deep: "#8a4442", up: 2.3, low: 3.2, minW: 9.4, gloss: 0.35 }), beautyMark({ x: 14.6, y: 12.8, r: 1.0, col: "#8a6250" }), blush({ x: 5.2, y: 10.8, k: 0.26, col: "#ef8f97" })];
export const I_NJ = { ...base("iNJ", () => [cardigan({ col: "#9db3cf" }), skirt3d("#7c7f91"), ...herHair("soft", PLAT_ICE), ...njIconFace()], { topCol: "#9db3cf" }), limbs: { hand: COL.skin, arm: "#9db3cf" } } as Person;
export const I_HALTER_P = iconP("iHalterP", "bold"), I_HALTER_CLASSIC_P = iconP("iHalterClassicP", "classic"), I_HALTER_WINK_P = iconP("iHalterWinkP", "bold", { wink: 1 });
export const I_RED = icon("iRed", redAcc, { topCol: SEQ, shoes: "#b0122a", shoeSole: "#6e0b1a" }, ARMS);
export const I_PINK = icon("iPink", pinkAcc, { topCol: PINK, shoes: "#d94f86", shoeSole: "#a63a66" }, { hand: PINK, arm: PINK });

// her round head at smaller sizes (Jay, 4 Dec: "the round one was better, lets try make her circle head a bit smaller")
// (her face keeps its size: faceScale grows the drawing back by what the head lost)
const smallHead = (name: string, k: number, eyes: IconEyesO = {}): Person =>
  ({ ...base(name, () => [...halterAcc(), ...herHair("bold", PLAT_ICE), ...iconFace(eyes), faceScale(k)], HALTER_LOOK), limbs: ARMS, headLayer: { scale: k } } as Person);
export const I_R92 = smallHead("iR92", 0.92), I_R85 = smallHead("iR85", 0.85), I_R78 = smallHead("iR78", 0.78), I_R70 = smallHead("iR70", 0.7);

// her head as a true circle (Jay, 4 Dec: "is her chin too big, instead of being a round head?"). Her seed gives a squarer
// jaw (nBot 2.45) under a slightly pointed crown (1.86), which reads as a box with a wide chin. ROUND = a circle all the
// way round (no bulge, no tilt, fewer lumps); TALL = the same a twenty-fifth taller and a fiftieth narrower, so it is as
// tall as it is wide; SOFT = round with a slightly smaller chin (a third of the duck egg's taper)
export const ROUND = { nTop: 2, nBot: 2, egg: 0, asym: 0, rot: 0, noise: 0.008 }, SOFT = { nTop: 2, nBot: 1.85, egg: -0.16, asym: 0, rot: 0, noise: 0.008 };
const TALL = -0.04;
const roundHead = (name: string, k: number, head: Look["head"], squash = 0, eyes: IconEyesO = {}, dy = 0): Person =>
  ({ ...base(name, () => [...halterAcc(), ...herHair("bold", PLAT_ICE), ...iconFace(eyes), faceScale(k, squash, dy)], { ...HALTER_LOOK, head }), limbs: ARMS, headLayer: { scale: k, squash } } as Person);
export const I_ROUND_92 = roundHead("iRound92", 0.92, ROUND), I_ROUND_85 = roundHead("iRound85", 0.85, ROUND), I_ROUND_78 = roundHead("iRound78", 0.78, ROUND);
export const I_TALL_92 = roundHead("iTall92", 0.92, ROUND, TALL), I_TALL_85 = roundHead("iTall85", 0.85, ROUND, TALL), I_TALL_78 = roundHead("iTall78", 0.78, ROUND, TALL);
export const I_SOFT_92 = roundHead("iSoft92", 0.92, SOFT), I_SOFT_85 = roundHead("iSoft85", 0.85, SOFT), I_SOFT_78 = roundHead("iSoft78", 0.78, SOFT);
export const I_ROUND_100 = roundHead("iRound100", 1, ROUND);
/** LOW = the round head with her whole face (same size, same spacing) 4 face units lower: less chin under the mouth */
const LOW = 4;
export const I_LOW_92 = roundHead("iLow92", 0.92, ROUND, 0, {}, LOW), I_LOW_85 = roundHead("iLow85", 0.85, ROUND, 0, {}, LOW), I_LOW_78 = roundHead("iLow78", 0.78, ROUND, 0, {}, LOW);
/** both: the softer chin and the face lower */
export const I_SL_92 = roundHead("iSL92", 0.92, SOFT, 0, {}, LOW), I_SL_85 = roundHead("iSL85", 0.85, SOFT, 0, {}, LOW), I_SL_78 = roundHead("iSL78", 0.78, SOFT, 0, {}, LOW);
export const I_SL_85_WINK = roundHead("iSL85Wink", 0.85, SOFT, 0, { wink: 1 }, LOW), I_LOW_85_WINK = roundHead("iLow85Wink", 0.85, ROUND, 0, { wink: 1 }, LOW);

// ===================================================================================================== HER, LOCKED
// Jay's picks, 4 Dec 2026: the v3 face (Sheet 7), true platinum (Sheet 6, C) and her head D at 92% (Sheet 9, "D92"):
// round with a slightly softer chin, 92% of the rig's size, her face kept at its size and set 4 face units lower.
// One figure per costume of the film (plan v4), in the state she is mostly in there: "mm" = Marilyn's face, "nj" =
// Norma Jeane's (the same eyes bare). The bold set is Marilyn's hair, the soft set (let down) Norma Jeane's, long
// brown curls in 1944. faceScale goes last: it takes everything drawn on the face.
export const HER_HEAD = { shape: SOFT, scale: 0.92, faceDown: LOW } as const;
const HER_PLAT = { hairCol: PLAT_GOLD.col };
/** flat shoes (acc/shoes.ts, design thread 4-5 Dec): herCoatMM and Maureen */
const flats = (col: string) => shoes({ col });
const her = (name: string, accs: () => Acc[], state: "mm" | "nj", look: Partial<Look>, limbs: Person["limbs"], eyes: IconEyesO = {}): Person =>
  ({ ...base(name, () => [...accs(), ...(state === "mm" ? iconFace(eyes) : njIconFace()), faceScale(HER_HEAD.scale, 0, HER_HEAD.faceDown)], { ...HER_PLAT, ...look, head: HER_HEAD.shape }),
    limbs, headLayer: { scale: HER_HEAD.scale } } as Person);
const MM_HAIR = () => herHair("bold", PLAT_GOLD), NJ_HAIR = () => herHair("soft", PLAT_GOLD);
const PINK_LOOK = { topCol: PINK, shoes: "#d94f86", shoeSole: "#a63a66" }, RED_LOOK = { topCol: SEQ, shoes: "#b0122a", shoeSole: "#6e0b1a" };
/** the three star gowns (the gown card): A the ivory halter, B pink satin, C red sequins */
export const HER_HALTER = her("herHalter", () => [...halterAcc(), ...MM_HAIR()], "mm", HALTER_LOOK, ARMS);
export const HER_HALTER_WINK = her("herHalterWink", () => [...halterAcc(), ...MM_HAIR()], "mm", HALTER_LOOK, ARMS, { wink: 1 });
export const HER_PINK = her("herPink", () => [...pinkAcc(), ...MM_HAIR()], "mm", PINK_LOOK, { hand: PINK, arm: PINK });
const PLUM = "#6e2a63";
/** Korea, Feb 1954: the plum-purple sequin cocktail dress on thin straps (S4b option A) */
export const HER_PLUM = her("herPlum", () => [strapSequinBodice({ col: PLUM }), gownSkirt({ col: PLUM, len: "short", full: 1.12, paint: sequins(PLUM, 1954), name: "plumSkirt" }), ...MM_HAIR()], "mm", { topCol: PLUM, shoes: "#3a1e36", shoeSole: "#22121f" }, ARMS);
export const HER_RED = her("herRed", () => [...redAcc(), ...MM_HAIR()], "mm", RED_LOOK, ARMS);
/** the years, in the film's order of scenes */
const C46 = "#9db3cf";
export const HER_COAT_NJ = her("herCoatNJ", () => [coatBase(TRENCH), trench({ col: TRENCH }), ...NJ_HAIR(), ...scarf({ col: SCARF })], "nj", { topCol: TRENCH, legCol: "#e6cdbb", shoes: "#3a2c28" }, { hand: GLOVE, arm: TRENCH });
export const HER_COAT_MM = her("herCoatMM", () => [coatBase(TRENCH), trench({ col: TRENCH }), ...MM_HAIR(), flats("#3a2c28")], "mm", { topCol: TRENCH, legCol: "#e6cdbb", shoes: "#3a2c28" }, { hand: GLOVE, arm: TRENCH });
export const HER_44 = her("her44", () => [overalls(), ...herHair("long", BROWN), ...bandana({ col: "#3f5f8f" })], "nj", { hairCol: COL.brown, top: "tee", bottom: "jeans", botCol: "#4f6f9a", shoes: "#4a3426" }, { ...SKIN, arm: "#e9e2d0" });
export const HER_46_NJ = her("her46NJ", () => [cardigan({ col: C46 }), skirt3d("#7c7f91"), ...NJ_HAIR()], "nj", { topCol: C46 }, { ...SKIN, arm: C46 });
export const HER_46 = her("her46", () => [cardigan({ col: C46 }), skirt3d("#7c7f91"), ...MM_HAIR()], "mm", { topCol: C46 }, { ...SKIN, arm: C46 });
export const HER_54 = her("her54", () => [fieldJacket(), cowl({ col: "#efe4cf", roll: 0.05, point: false }), ...MM_HAIR()], "mm", { topCol: "#6f6d48", bottom: "chinos", botCol: "#5d5b3c", shoes: "#3b2a20" }, { ...SKIN, arm: "#6f6d48" });
export const HER_55S = her("her55s", () => [knit({ col: "#34313b" }), ...NJ_HAIR()], "nj", { topCol: "#26242c", bottom: "chinos", botCol: "#2f2d36", shoes: "#1f1c22" }, { ...SKIN, arm: "#26242c" });
export const HER_55F = her("her55f", () => [suitJacket(), peplum({ col: "#c41e2e", trim: "#b01a29", flare: 1.2, drop: 0.035 }), skirt3d("#c41e2e"), ...MM_HAIR()], "mm", { topCol: "#c41e2e" }, { hand: "#fbf6ec", arm: "#c41e2e" });
export const HER_56 = her("her56", () => [sheath(), skirt3d("#211e28"), ...MM_HAIR()], "mm", { topCol: "#211e28" }, { hand: "#fbf6ec", arm: "#fbf6ec" });
export const HER_62 = her("her62", () => [cardigan({ col: "#e6d8bf", open: true, inner: "#b9b3aa" }), ...NJ_HAIR()], "nj", { topCol: "#e6d8bf", bottom: "chinos", botCol: "#2a2a31", shoes: "#2a2a31", width: 0.9 }, { ...SKIN, arm: "#e6d8bf" });

// ===================================================================================================== v8 (5 Dec)
// the disguise options on the street (P1): dB = the scarf and dark glasses on her face, dC = no silk scarf, her hair let
// out under a plain cotton kerchief tied on top (stand-in for "a plain band": a ring round the hair would not sit on it). And the extras of the five v8 places: pedestrians in winter coats, the newsstand's vendor,
// the man with the tabloid, the women in the crowd (the audience in the hall re-uses them).
/** dark 1950s sunglasses drawn on the face: two soft cat-eye lenses, nearly black, a small glint, arms to the ears */
const shades = (): Acc => ({
  name: "shades", slots: ["eyes"], key: "mmShades1", lens: true,
  face(f) {
    for (const s of [-1, 1]) {
      const x = s * f.sp;
      const pts = f.arc(x, -0.5, 13.2, 10.2).map(([a, b]) => [a + s * (b < -2 ? 1.6 * (-b / 10) : 0), b] as [number, number]);
      f.fill(pts, "#211d27", 2.6);
      f.line([[x - 6.5, -5.2], [x - 2.5, -6.6]], 1.6, "#8f8aa0");
      f.line([[s * (f.sp + 13), -3], [s * 47, -5.5]], 2.2, "#211d27");
    }
    f.line([[-f.sp + 12.6, -2.2], [f.sp - 12.6, -2.2]], 2.4, "#211d27");
  },
});
const COAT_LOOK = { topCol: TRENCH, legCol: "#e6cdbb", shoes: "#3a2c28" };
const herV8 = (name: string, accs: () => Acc[], post: Acc[] = []): Person =>
  ({ ...base(name, () => [coatBase(TRENCH), trench({ col: TRENCH }), ...accs(), ...njIconFace(), ...post, faceScale(HER_HEAD.scale, 0, HER_HEAD.faceDown)], { ...HER_PLAT, ...COAT_LOOK, head: HER_HEAD.shape }),
    limbs: { hand: GLOVE, arm: TRENCH }, headLayer: { scale: HER_HEAD.scale } } as Person);
export const HER_COAT_SHADES = herV8("herCoatShades", () => [...NJ_HAIR(), ...scarf({ col: SCARF })], [shades()]);
/** the design thread's incognito look (4-5 Dec, acc/iconic.ts) is this same look: the trench, the headscarf, Norma
 *  Jeane's face and dark glasses on it. herIncognito points at herCoatShades so both names work and P1-P3 stay as they
 *  are (the shades() drawing above, not iconic.ts's sunglasses(): see the note on the glasses beats below) */
export const HER_INCOGNITO = HER_COAT_SHADES;
/** the New York story's glasses beats (script v9, design thread 5 Dec, acc/iconic.ts): pushed down her nose at the
 *  newsstand (her eyes over the frames) or lifted onto the scarf; off and folded in her fist (the train, her left
 *  hand, the right free for the strap). Pass 3: one pair everywhere, the round pair of shades() above (iconic.ts's
 *  style "round" draws the same lenses), not the cat-eye */
const incognitoBody = () => [...NJ_HAIR(), ...scarf({ col: SCARF }), flats("#3a2c28")];
export const HER_INCOGNITO_DOWN = herV8("herIncognitoDown", incognitoBody, [sunglasses({ at: "down", style: "round" })]);
export const HER_INCOGNITO_UP = herV8("herIncognitoUp", incognitoBody, [sunglasses({ at: "up", style: "round" })]);
export const HER_SHADES_IN_HAND = herV8("herShadesInHand", () => [...incognitoBody(), heldShades({ hand: 1, style: "round" })]);
export const HER_COAT_BAND = herV8("herCoatBand", () => [...NJ_HAIR(), ...bandana({ col: "#6b5a4e", dot: "#6b5a4e" })]);
const ped = (name: string, seed: number, coatCol: string, hat: string | null, o: { width?: number; scale?: number; hair?: string } = {}): Person =>
  man(name, { seed, topCol: coatCol, botCol: shade(coatCol, 0.7), width: o.width ?? 1, hairCol: o.hair ?? "#2a2220" }, () => [coatBase(coatCol), ...(hat ? [fedora({ col: hat, card: null })] : [])], { scale: o.scale ?? 1 });
export const PED_A = ped("pedA", 2101, "#5a5650", "#3e3a36"), PED_B = ped("pedB", 2102, "#33384a", "#5b544b", { width: 1.1 }), PED_C = ped("pedC", 2103, "#6a5442", null, { hair: "#5a4030" });
export const PED_D = ped("pedD", 2104, "#47423e", "#2c2a2a", { scale: 1.05 }), VENDOR = man("vendor", { seed: 2105, top: "sweater", topCol: "#6b5a48", botCol: "#3e3a36", width: 1.15 }, () => [fedora({ col: "#4a4038", card: null })], { scale: 0.98 });
export const TABLOID_MAN = ped("tabloidMan", 2106, "#6a6a66", "#4a4640", { width: 1.12 });
const pedW = (name: string, seed: number, coatCol: string, hair: string): Person =>
  ({ ...base(name, () => [coatBase(coatCol)], { seed, topCol: coatCol, hairCol: hair, hair: "bob", legCol: "#d9c0ad", shoes: "#2e2624" }), limbs: { hand: "#3a302c", arm: coatCol }, nape: false, expr: "neutral" as Expr } as Person);
export const PED_W = pedW("pedW", 2107, "#7a4a4a", "#4a3022"), PED_W2 = pedW("pedW2", 2108, "#4f5a4a", "#2a201c"), PED_W3 = pedW("pedW3", 2109, "#5d5a6e", "#8a6a44");

export const PEOPLE = { mmTest: MM_TEST, njTest: NJ_TEST, njSet: NJ_SET, mmIris: MM_IRIS, njIris: NJ_IRIS, mmClassic: MM_CLASSIC, mmWaves: MM_WAVES, mmBold: MM_BOLD, njSoft: NJ_SOFT, nj44: NJ_44, njScarf: NJ_SCARF, njCoat: NJ_COAT, njCoatSet: NJ_COAT_SET, mmCoat: MM_COAT, w44: W44, w46: W46, w54: W54, w55s: W55S, w55f: W55F, w56: W56, w62: W62, dimaggio: DIMAGGIO, strasberg: STRASBERG, foxExec: FOX_EXEC, press1: PRESS_1, press2: PRESS_2, pressShoot: PRESS_SHOOT, pressStrobe: PRESS_STROBE, armyPhoto: ARMY_PHOTO, ella: ELLA, gFace: G_FACE, gWink: G_WINK, gHalter: G_HALTER, gPink: G_PINK, gRed: G_RED, gHalterWink: G_HALTER_WINK, gRedWink: G_RED_WINK, gPinkWink: G_PINK_WINK, gNJ: G_NJ, gMM: G_MM, iHalter: I_HALTER, iHalterWink: I_HALTER_WINK, iHalterClassic: I_HALTER_CLASSIC, iRed: I_RED, iPink: I_PINK, iHalterP: I_HALTER_P, iHalterClassicP: I_HALTER_CLASSIC_P, iHalterWinkP: I_HALTER_WINK_P, iHalterButter: I_HALTER_BUTTER, iHalterIce: I_HALTER_ICE, iHero: I_HERO, iHeroWink: I_HERO_WINK, iNJ: I_NJ, iHeroB: I_HERO_B, iHeroC: I_HERO_C, iHeroBWink: I_HERO_B_WINK, iHeroCWink: I_HERO_C_WINK, iHeroD: I_HERO_D, iHeroE: I_HERO_E, iDuck: I_DUCK, iDuckWink: I_DUCK_WINK, iNJDuck: I_NJ_DUCK, iR92: I_R92, iR85: I_R85, iR78: I_R78, iR70: I_R70, iRound92: I_ROUND_92, iRound85: I_ROUND_85, iRound78: I_ROUND_78, iTall92: I_TALL_92, iTall85: I_TALL_85, iTall78: I_TALL_78, iSoft92: I_SOFT_92, iSoft85: I_SOFT_85, iSoft78: I_SOFT_78, iRound100: I_ROUND_100, iLow92: I_LOW_92, iLow85: I_LOW_85, iLow78: I_LOW_78, iSL92: I_SL_92, iSL85: I_SL_85, iSL78: I_SL_78, iSL85Wink: I_SL_85_WINK, iLow85Wink: I_LOW_85_WINK,
  herPlum: HER_PLUM, herHalter: HER_HALTER, herHalterWink: HER_HALTER_WINK, herPink: HER_PINK, herRed: HER_RED, herCoatNJ: HER_COAT_NJ, herCoatMM: HER_COAT_MM, her44: HER_44, her46NJ: HER_46_NJ, her46: HER_46, her54: HER_54, her55s: HER_55S, her55f: HER_55F, her56: HER_56, her62: HER_62,
  herCoatShades: HER_COAT_SHADES, herIncognito: HER_INCOGNITO, herIncognitoDown: HER_INCOGNITO_DOWN, herIncognitoUp: HER_INCOGNITO_UP, herShadesInHand: HER_SHADES_IN_HAND, herCoatBand: HER_COAT_BAND, pedA: PED_A, pedB: PED_B, pedC: PED_C, pedD: PED_D, vendor: VENDOR, tabloidMan: TABLOID_MAN, pedW: PED_W, pedW2: PED_W2, pedW3: PED_W3, maureen: MAUREEN, maureenCups: MAUREEN_CUPS } satisfies Record<string, Person>;
export type PersonKey = keyof typeof PEOPLE;
/** FACES by name (preview: expr "<name>") */
export const FACES: Record<string, Expr | RigFace> = {
  beam: face("smile", "grin", "smile"),
  talk: face("smile", "smile", "smile"),
  flash: face("happy", "laughcry", "happy", "happy"),
  /** the breath of the switch: eyes shut, a small open mouth drawing in */
  breath: face("relief", "whistle", "relief"),
  /** Marilyn's poised smile: her lids, a closed smile */
  poise: face("smug", "smile", "smile"),
  // the side cast (no symbols on them: the marks stay plain)
  /** a true neutral (her resting face is a smile) */
  plain: face("neutral", "neutral", "neutral"),
  /** the knowing look: heavy lids over a closed mouth */
  sultry: face("smug", "neutral", "smug"),
  /** "Oh!": wide eyes and a round mouth */
  oh: face("shock", "shock", "shock"),
  /** the press calling her name: brows up, mouth wide */
  shout: face("smile", "laugh", "shock", "neutral"),
  /** the executive's temper: the rage face without its vein */
  fume: face("rage", "rage", "rage", "neutral"),
  /** jaw dropped, no symbol */
  gape: face("aghast", "aghast", "aghast", "neutral"),
};
/** (the lineup's hair test hook: not used in this film) */
export const hairTest = (_k: Look["hair"], _s?: number): Person => MM_TEST;
