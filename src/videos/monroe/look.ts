// THE LOOKS of 采访玛丽莲·梦露的一天 (Jay: grey only in the intro; her own state plain; the "Marilyn" state gold, look A:
// light only, no blur). Three grades for the film shell's GradeEffect (vasa/grade.ts: a tone curve through 7 knots, the
// saturation of shadows / mids / highlights, [cb, cr] tints, the vignette) and what goes with each:
//   GREY    the cold open until the switch: nearly no colour, milky blacks, a heavy vignette; film grain on top
//   GOLDEN  "Marilyn": the sets thread's regrade A (warm: R x 1.06, G x 1.02, B x 0.92; saturation x 1.1), the bloom up,
//           two star glints; no grain
//   PLAIN   her own state for the rest of the film: the film grade the day films share (kit/day/film.tsx GRADE_FILM)
import type { GradeParams } from "../vasa/grade";

export const PLAIN: GradeParams = { ky: [0, 0.1, 0.27, 0.58, 0.82, 0.935, 1], sat: [0.97, 0.98, 0.96], tintS: [0.006, 0.006], tintM: [-0.01, 0.008], tintH: [-0.016, 0.01], vig: [0.16, 0.42] };
export const GREY: GradeParams = { ky: [0.035, 0.125, 0.285, 0.565, 0.795, 0.915, 0.98], sat: [0.2, 0.22, 0.2], tintS: [0.006, -0.002], tintM: [0.004, -0.002], tintH: [0, 0], vig: [0.3, 0.36] };
export const GOLDEN: GradeParams = { ky: [0, 0.095, 0.265, 0.585, 0.835, 0.945, 1], sat: [1.08, 1.1, 1.06], tintS: [-0.006, 0.008], tintM: [-0.022, 0.014], tintH: [-0.032, 0.016], vig: [0.2, 0.4] };
/** bloom with each look (the film shell's default is 0.35; the places' 0.3) */
export const BLOOM = { grey: 0.2, plain: 0.3, golden: 0.75 };

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const mixN = <T extends number[]>(a: T, b: T, k: number) => a.map((x, i) => lerp(x, b[i], k)) as T;
/** a grade k of the way from a to b */
export const mixGrade = (a: GradeParams, b: GradeParams, k: number): GradeParams => k <= 0 ? a : k >= 1 ? b : ({
  ky: mixN(a.ky, b.ky, k), sat: mixN(a.sat, b.sat, k), tintS: mixN(a.tintS, b.tintS, k), tintM: mixN(a.tintM, b.tintM, k), tintH: mixN(a.tintH, b.tintH, k), vig: mixN(a.vig, b.vig, k),
});
