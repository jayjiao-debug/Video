// The places of 采访玛丽莲·梦露的一天 for the set option sheets (preview/setstill.ts). Variants come in through K.opt.
import type { K, SetDef } from "./kit";
import { s1Street } from "./s1_street";
import { s2Factory } from "./s2_factory";
import { s3Makeup, s4aTent, s4bStage, s4cTokyo } from "./s3_s4";
import { s5Studio, s6aApartment, s6bMocambo, s7Boardroom } from "./s5_s7";
import { s8Press, s9aDoor, s9bLiving } from "./s8_s9";
import { p1Street, p2Subway, p3Church, p4Stairs, p5Hall } from "./v8_places";
export const SETS: Record<string, (k: K) => SetDef> = {
  S1: s1Street, S2: s2Factory, S3: s3Makeup, S4a: s4aTent, S4b: s4bStage, S4c: s4cTokyo,
  S5: s5Studio, S6a: s6aApartment, S6b: s6bMocambo, S7: s7Boardroom, S8: s8Press, S9a: s9aDoor, S9b: s9bLiving,
  // v8 (5 Dec): the five places of the one-day script
  P1: p1Street, P2: p2Subway, P3: p3Church, P4: p4Stairs, P5: p5Hall,
};
