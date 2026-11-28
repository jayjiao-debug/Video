// SCENE D · 11:00. THE RUSH ORDER. He is still drooping at the cabinet when the burner by the door begins to smoke: a
// prayer from the 月老 temple, marked urgent. He runs to it. The smoke gathers into a soft cloud over the burner and the
// mother appears in it, kneeling, seen from the waist up, palms together, praying at him (her daughter is thirty, works
// every night, will not look for anyone); then she bows right down onto the cloud: "I am not getting up until it is
// done". She is drawn up into the smoke and the order slip drops out of it into his hands: 林小满, tonight. He tucks the
// slip away, pulls a spool from his robe, and tosses it at her lens (hold the thread): follow me.
// v6b (Jay's note at f2800, "her legs are showing"): she kneels INSIDE a cloud bank that covers her from the waist down
// (props.ts cloudBank), bigger (0.5 of her size, was 0.42) and lower, so the vision reads at phone size; his face
// changes once per thought (seven faces, was eighteen); his hands rest outside his bell robe; the order card's writing
// is 38 px and clear of his head; the run bends away from the book lying at his feet.
// v8 (the owner at 1:31: "I think this scene is too linear in terms of camera movements, we can try a zoom in here to
// get more detail and emphasis on the conversation?"): v7 held ONE two-shot for 9.5 s, from his arrival at the burner to
// the slip, with the mother a tenth of the frame wide. Now her lens does what a person holding a camera would: it goes
// IN to the vision the moment it puffs up, stays on the mother while she pleads, swings to him for what he makes of it,
// and comes back out when she throws herself down and his arms fly up. Nothing is cut and she never leaves her spot.
// CAMERA PLAN (her eyes, one take from scene C; 17 s, seven moves, each with its reason):
//   open     LOOK AT him small before his drawers           wide (scene C's last frame; the clock races)   still
//   来单了    him running across the room                    he grows as he passes her                     a pan right with him to the burner
//   加急      him pointing at the burner, the smoke rising   medium two-shot                                still
//   (puff)   THE VISION: a mother kneeling in a cloud       medium close on HER (zoom, twice the size)     a zoom in and a pan right: someone arrives
//   月老保佑…  her praying hands, her face (beg, grumble,     the same, held 4.3 s                           still: the acting is hers
//   天天加班   wail)
//   …对象     HIM: he has heard this one before              medium close on him, hands wringing below      a pan left to the listener (the reaction), a quarter wider
//   我就不起   her bow right down onto the cloud; his arms    medium two-shot again                          back out: what happens next needs the room
//   来了      flying up; she is drawn up; the slip falls
//   就她了    him with the slip; the order's card beside    medium, he is on the right                     a step to the right as he turns to her with it
//   跟我来    the spool thrown at the lens                   it fills the frame                             still; THE JOIN (the spool comes away from her lens in scene E)
import * as THREE from "three";
import { seg, type Segment } from "../story";
import { toScreen } from "../cam";
import { P, startOf, endOf, wordAt, ky, rel, V, smooth, walkAlong, faceTo, v3, through, turnTo, hit, shotCam, inHand, VERBS, wv, type ShotKey } from "./kit";
import { act, YL, MAMA_MINI, type MoodKey } from "./act";
import { MA_MINI } from "../people";
import { orderSlip, spoolLens, draw, type Fx } from "./fx";
import { droop, FLAT } from "./thread";
import { CAM_C1, cabinetMess, BASE } from "./segC";

const S = seg("D");
const BURN = P("office", 1.66, 0, 0.78), SMOKE = P("office", 2.3, 0, 1.0), HEAD = 1.195;
/** (v6b: the first leg bends away from the 白蛇传 book lying at his feet) */
const RUN = [BASE, P("office", -1.3, 0, -0.62), P("office", 0.2, 0, -0.6), P("office", 1.3, 0, 0.25), BURN];
const CAMB: [number, number, number] = [0.85, 1.5, 3.2], CAMS: [number, number, number] = [1.2, 1.5, 2.75];
/** THE VISION: her size (people.ts MA_MINI), where her feet are (inside the cloud bank, 10 cm over the incense sticks),
 *  and the cloud bank's scale (it is made for a vision of 0.42) */
const MS = MA_MINI.scale ?? 0.5, FEET = 0.86, BANK = MS / 0.42;
export const SEG: Segment = {
  id: "D", from: S.from, to: S.to, enter() {}, exit() {},
  pose(w, f) {
    w.setPlace("office"); w.set.param("tangle", 0.46); w.set.param("kpi", 0);
    const d01 = startOf("D01"), d02 = startOf("D02"), d03 = startOf("D03"), e03 = endOf("D03"), d04 = startOf("D04"), d05 = startOf("D05"), e05 = endOf("D05");
    const urgent = wordAt("D01", "加急"), overtime = wordAt("D02", "天天"), nobody = wordAt("D02", "就是"), notUp = wordAt("D03", "我就"), her = wordAt("D04", "林小满"), tonight = wordAt("D04", "今晚"), must = wordAt("D04", "必须"), follow = wordAt("D05", "跟我");
    const puff = S.from + 8, go = d01 - 9, speed = 3.4, arrive = go + Math.ceil((VERBS.walkTime(RUN, speed)) * 30), fall = e03 + 3, got = fall + 10, thrown = e05 + 2, land = thrown + 12;
    // the smoke thickens as it takes her shape and gives the slip
    w.set.param("smoke", ky(f, [[puff, 0], [puff + 12, 0.8], [d02 - 8, 1.2], [e03 - 6, 1.2], [fall - 2, 1.5], [fall + 4, 1.5], [got, 0.3], [S.to, 0.2]]));
    // ---------------------------------------------------------------------------------------------- where he is
    const leg = walkAlong(RUN, speed, (f - go) / 30), moving = leg.moving && f >= go;
    const at = f < go ? BASE.clone() : leg.at.clone();
    const headAt = (g: number) => (g < go ? BASE : walkAlong(RUN, speed, (g - go) / 30).at).clone().add(V(0, HEAD, 0));
    // ---------------------------------------------------------------------------------------------- the camera
    const c1 = { pos: wv("office", CAM_C1.pos), look: wv("office", CAM_C1.look), fov: CAM_C1.fov }, s1 = toScreen(c1, [BASE.x, HEAD, BASE.z]);
    // v8: the conversation's three moves. zin = the cloud begins to puff; pan = 对象, the end of her complaint; out = 我就
    // (不起来了). HIS / HERS = the two heads (hers: the vision's, half size, kneeling in its cloud)
    const zin = d02 - 13, pan = endOf("D02") - 24, out = notUp - 5;
    const HIS: [number, number, number] = [BURN.x, HEAD, BURN.z], HERS: [number, number, number] = [SMOKE.x + 0.076, FEET + 0.6, SMOKE.z + 0.026];   // (the office's island is at x 0: local = world)
    const keys: ShotKey[] = [
      { f: S.from, pos: CAM_C1.pos, at: [BASE.x, HEAD, BASE.z], sx: s1.x, sy: s1.y, fov: CAM_C1.fov },
      { f: go, pos: CAM_C1.pos, at: [BASE.x, HEAD, BASE.z], sx: s1.x, sy: s1.y, fov: CAM_C1.fov },
      { f: go + 20, pos: [0.0, 1.5, 2.0], at: headAt, sx: 520, sy: 880, fov: 58 },
      { f: arrive + 4, pos: CAMB, at: headAt, sx: 300, sy: 930, fov: 58 },
      // v8: in to the vision as it puffs up (landed a frame before her first word), on her through her plea ...
      { f: zin, pos: CAMB, at: HIS, sx: 300, sy: 930, fov: 58 },
      { f: zin + 12, pos: CAMB, at: HERS, sx: 560, sy: 730, fov: 30 },
      // ... across to him on 对象 (what he makes of it), held while she starts her threat ...
      { f: pan, pos: CAMB, at: HERS, sx: 560, sy: 730, fov: 30 },
      { f: pan + 9, pos: CAMB, at: HIS, sx: 590, sy: 870, fov: 33 },
      // ... and back out to the two of them as she throws herself down
      { f: out, pos: CAMB, at: HIS, sx: 590, sy: 870, fov: 33 },
      { f: out + 9, pos: CAMB, at: HIS, sx: 300, sy: 930, fov: 58 },
      { f: got - 6, pos: CAMB, at: HIS, sx: 300, sy: 930, fov: 58 },
      { f: got + 10, pos: CAMS, at: HIS, sx: 770, sy: 850, fov: 54 },
      { f: thrown, pos: CAMS, at: HIS, sx: 770, sy: 850, fov: 54 },
      { f: land, pos: [1.21, 1.5, 2.81], at: HIS, sx: 770, sy: 840, fov: 54 },
    ];
    const camera = shotCam("office", f, keys, { mood: "calm", amp: 0.6, walk: [[S.from, 0], [go, 0], [go + 6, 0.5], [arrive, 0.5], [arrive + 6, 0], [got - 6, 0], [got, 0.3], [got + 10, 0]] });
    w.setCamera(camera);
    const camP = v3(camera.pos);
    // ---------------------------------------------------------------------------------------------- 月老
    const front = faceTo(at, camP), atBurner = f >= arrive;
    // turned a little to the vision; v8: in his close shot he gives her lens one look (you see what I get?) between her
    // complaint and her threat, and turns back to the mother as she starts again
    const glance = ky(f, [[pan + 20, 0], [pan + 26, 1], [d03 + 4, 1], [d03 + 10, 0]]);
    const listen = ky(f, [[arrive + 2, 0], [arrive + 10, 1], [got - 4, 1], [got + 6, 0]]) * (1 - 0.75 * glance);
    const facing = moving ? leg.facing : turnTo(front, faceTo(BURN, SMOKE), 0.38 * listen);
    const H = (dx: number, y: number, z: number) => rel(at, facing, dx, y, z);
    // his hands at rest hang outside his bell robe where the rig's own idle puts them (measured: 0.226 out, 0.585 up, 3.5 cm
    // forward), so taking them over from the rig never jumps; the kit's hang() is too narrow for this robe (they went into it)
    const hangR = H(-0.228, 0.59, 0.05), hangL = H(0.228, 0.59, 0.05);
    const sag = ky(f, [[S.from, 1], [puff + 2, 1], [puff + 8, 0]]), pointK = ky(f, [[urgent - 5, 0], [urgent + 2, 1], [d02 - 4, 1], [d02 + 6, 0]]);
    const worryK = ky(f, [[d02 + 8, 0], [d02 + 18, 1], [notUp + 6, 1], [notUp + 12, 0]]), alarm = ky(f, [[notUp + 8, 0], [notUp + 14, 1], [fall - 2, 1], [fall + 4, 0]]);
    const lensPt = camP.clone().add(v3(camera.look).sub(camP).normalize().multiplyScalar(0.16)).add(V(0, -0.02, 0));
    /** hands together in front of the belly, turning over one another; in front of his beard, never in it */
    const wringH = (k: number): [THREE.Vector3, THREE.Vector3] => {
      const a = f * 0.42, e = smooth(k);
      return [hangR.clone().lerp(H(-0.05 + 0.012 * Math.cos(a), 0.7 + 0.014 * Math.sin(a), 0.33), e), hangL.clone().lerp(H(0.05 - 0.012 * Math.cos(a), 0.7 - 0.014 * Math.sin(a), 0.33), e)];
    };
    /** both hands thrown up beside his head (alarm), staged for her lens so they never cross his face */
    // (v9: they go up from where the wringing left them, not from his sides, and up in FRONT of him on an arc: the
    // straight way from the wring to beside his head passed through his shoulder, and his elbow flipped over on the way)
    const flailH = (k: number): [THREE.Vector3, THREE.Vector3] => {
      const e = smooth(k), sh = 0.012 * Math.sin(f * 0.3), from = worryK > 0.001 ? wringH(worryK) : [hangR, hangL];
      const fwd = H(0, 0, 0.16 * Math.sin(Math.PI * e)).sub(H(0, 0, 0));
      return [from[0].clone().lerp(VERBS.staged(w, at, -0.27, 1.0 + sh, 0.06), e).add(fwd), from[1].clone().lerp(VERBS.staged(w, at, 0.27, 1.0 - sh, 0.06), e).add(fwd)];   // (0.27: at 0.3 his left sleeve brushed her cloud)
    };
    // v8 (the owner at 1:41: "Clipping, please fix"): he held the slip by its top edge with his hand up beside his face,
    // and the paper hung down THROUGH the wide sleeve's cuff. Now it STANDS in his fist, held by its foot (the fist covers
    // only the margin under 缘), out to his side at shoulder height: the paper rises clear of the sleeve, which hangs
    // below the arm, and clear of his head. (0.94 up, not 1.06: the paper's top stays 45 px UNDER the order card that
    // pops in over it, so the card reads as the slip in his fist, enlarged, and never covers it)
    const SHOW = H(-0.36, 0.94, 0.27);
    const K0: [number, THREE.Vector3][] = [
      [got - 8, hangR], [got, H(-0.08, 0.88, 0.36)], [d04 - 3, H(-0.08, 0.88, 0.36)], [d04 + 4, SHOW], [her - 1, SHOW], [her + 3, SHOW.clone().add(V(0, 0.03, 0.01))],
      [her + 9, SHOW], [d05 - 10, SHOW], [d05 - 3, H(-0.03, 0.8, 0.32)], [d05 + 2, H(-0.03, 0.8, 0.32)],
      [d05 + 11, H(-0.12, 0.96, 0.33)], [follow, H(-0.12, 0.96, 0.33)], [follow + 9, H(-0.24, 0.7, 0.08)], [thrown - 4, H(-0.24, 0.7, 0.08)], [thrown, H(-0.13, 1.0, 0.36)], [thrown + 10, H(-0.1, 0.92, 0.34)],
    ];
    const K1: [number, THREE.Vector3][] = [
      [got - 8, hangL], [got, H(0.08, 0.88, 0.36)], [d04 - 3, H(0.08, 0.88, 0.36)], [d04 + 4, H(0.23, 0.6, 0.07)], [her - 8, H(0.23, 0.6, 0.07)], [her - 1, H(0.21, 0.96, 0.3)],
      [tonight - 2, H(0.21, 0.96, 0.3)], [tonight + 3, H(0.22, 0.9, 0.28)], [must - 2, H(0.22, 0.9, 0.28)], [must + 2, H(0.23, 1.0, 0.3)], [must + 7, H(0.22, 0.9, 0.28)], [d05 - 6, H(0.22, 0.9, 0.28)], [d05 + 2, H(0.23, 0.6, 0.07)], [follow, H(0.23, 0.6, 0.07)], [follow + 8, H(0.26, 0.96, 0.26)], [thrown + 10, H(0.26, 0.96, 0.26)],
    ];
    const hands: [THREE.Vector3 | null, THREE.Vector3 | null] | undefined = moving ? undefined
      : f >= got - 8 ? [through(f, K0), through(f, K1)]
      : alarm > 0.02 ? flailH(alarm)
      : pointK > 0.02 ? [hangR, hangL.clone().lerp(H(0.27, 0.98, 0.2), smooth(pointK))]
      : worryK > 0.02 ? wringH(worryK) : f >= go ? [hangR, hangL] : undefined;
    // ONE FACE PER THOUGHT (v6b: seven, each tied to what happens; v5 changed it eighteen times)
    const faces: MoodKey[] = [
      [S.from, "lost"],                          // still drooping from 三百年仙丹
      [puff + 4, "eager", "take", 0.7],          // the burner pings: an order! (all of 来单了！月老庙，加急！)
      [d02 - 2, "peer"],                         // a mother in the smoke: he leans in to listen
      [pan + 5, "wry", "take"],                  // 就是不找对象: he has heard this one before (v8: as her lens reaches him)
      [notUp + 10, "panic", "take"],             // 我就不起来了: she means it
      [got - 2, "resolve"],                      // the slip in his hands: 就她了 … 今晚必须绑上
      [d05 - 4, "eager"],                        // 您拿着线，跟我来！
    ];
    const r = act(w, f, YL, {
      at, facing, faces, pose: moving ? leg.pose : undefined, hands,
      lookDown: 10 * sag + (f >= her - 6 && f < her + 12 ? 10 : 0) - 8 * ky(f, [[fall, 0], [fall + 4, 1], [got - 2, 1], [got + 2, 0]]),
      gaze: f < puff + 4 ? undefined : f < go ? 1 : glance > 0.5 ? 0 : atBurner && f < got - 6 && !(f >= d01 - 4 && f < d02 - 6) ? gazeSide(w, at, SMOKE) : f >= her - 6 && f < her + 10 ? 0 : undefined,
      lean: { pitch: 6 * sag + 3 * listen * (f < got - 6 ? 1 : 0) - 6 * ky(f, [[follow + 2, 0], [follow + 9, 1], [thrown - 3, 1], [thrown + 2, -1.2], [thrown + 10, 0]]) },
      head: { dy: -0.06 * sag + 0.05 * hit(f, d04, 8) + 0.06 * hit(f, must, 7), tilt: 6 * listen * (f < got - 6 ? 1 : 0) },
    });
    // ---------------------------------------------------------------------------------------------- the vision in the smoke
    // She kneels in her cloud bank, seen from the waist up, palms together before her chest, begging with them (拜拜) and
    // rocking in small bows; on 不起来了 she bows right down over the cloud's front, her joined hands resting on it. Then
    // she is drawn up the smoke with her cloud and gone: the slip falls out of the same wisp.
    // (Her hand offsets are written at her full size and scaled to her: v5 gave full-size offsets unscaled, so her hands
    // went up to the top of her head, out of sight behind it.)
    // (the cloud puffs up out of the smoke first, and she appears in it six frames later)
    const seen = f >= d02 - 7 && f < fall + 2, cloudSeen = f >= d02 - 13 && f < fall + 2, gone = smooth((f - (fall - 7)) / 8), comeIn = smooth((f - (d02 - 13)) / 7);
    let ma: ReturnType<typeof act> | null = null;
    const bob = 0.012 * Math.sin(f * 0.11), mAt = SMOKE.clone().add(V(0.076, FEET + bob, 0.026));   // (8 cm further from him than the burner's axis: his sleeves clear her cloud)
    const mFace = faceTo(SMOKE, BURN) * 0.6 + faceTo(SMOKE, camP) * 0.4;
    if (seen) {
      const down = ky(f, [[notUp + 4, 0], [notUp + 12, 1]]), pray = 0.5 + 0.5 * Math.sin(f * 0.21), beg = Math.sin(f * 0.36), bow = Math.max(down, 0.3 * pray * (f < d03 - 4 ? 1 : 0.3));
      const mh = (dx: number, y: number, z: number) => rel(mAt, mFace, dx * MS, y * MS, z * MS);
      // (the palms meet below her chin, in front of her chest; bowed, they rest on the cloud's front rim)
      const palm = (side: number) => mh(0.028 * side, 0.84 + 0.05 * beg * (1 - down) - 0.08 * bow * (1 - down) - 0.18 * down, 0.22 + 0.03 * bow * (1 - down) + 0.14 * down);
      ma = act(w, f, MAMA_MINI, {
        at: mAt, facing: mFace,
        faces: [[S.from, "beg"], [overtime - 2, "grumble"], [nobody - 2, "wail"], [d03 - 2, "resolve"]],
        hands: [palm(-1), palm(1)], armFront: [true, true],
        lean: { pitch: 6 + 26 * bow + 10 * down }, lookDown: 22 * bow + 8 * down, talkGaze: 0,
        head: f < d02 - 1 ? VERBS.accent("pop", f, d02 - 7) : undefined,
      });
    }
    if (cloudSeen) {
      // the cloud bank puffs up out of the smoke before she appears, and goes up the smoke with her
      const k = BANK * (0.35 + 0.65 * comeIn + 0.08 * Math.sin(Math.PI * comeIn)) * (1 - 0.94 * gone);
      w.prop("cloudBank").put(mAt.clone().add(V(0, 0.55 * gone, 0)), { yaw: mFace, scale: Math.max(0.01, k) });
    }
    w.update();
    if (ma && gone > 0.001) {
      // drawn up into the smoke: she shrinks toward a point over her head (the wisp the slip falls from) and rises with it
      const k = MS * (1 - 0.94 * gone), c = mAt.clone().add(V(0, 0.8 * MS + 0.42 * gone, 0)), cl = mAt.clone().add(V(0, 0.8, 0));
      ma.group.scale.setScalar(k); ma.group.position.copy(c.sub(cl.multiplyScalar(k)));
    }
    // ---------------------------------------------------------------------------------------------- the slip, the spool
    if (f >= fall && f < got) {
      const u = (f - fall) / (got - fall), from = SMOKE.clone().add(V(0, 1.5, 0)), to = r.handWorld(0).clone().lerp(r.handWorld(1), 0.5).add(V(0, -0.12, 0)), p = from.lerp(to, smooth(u));
      w.prop("slip").put(p.add(V(0.06 * Math.sin(u * 9), 0, 0)), { yaw: facing, roll: 0.5 * Math.sin(u * 8) * (1 - u), pitch: -0.3 * Math.sin(u * 5) * (1 - u), scale: 0.25 + 0.75 * smooth((f - fall + 1) / 4) });
    } else if (f >= got && f < d05 - 3) {
      // it lands in both hands, then his right hand holds it up at his side and keeps it up through the line, standing in
      // his fist by its FOOT (the slip's origin is its foot). The paper passes 4 cm BEHIND the fist's middle, so the whole
      // mitten is in front of it with its outline, and the fist sits on the paper's bottom edge, over the margin under
      // 缘 (v8 first try had the paper through the middle of the mitten: a bare disc on the paper). The hand-over
      // blends, never jumps. See SHOW above.
      const oneK = smooth(ky(f, [[d04 - 3, 0], [d04 + 3, 1]]));
      const tuck = 1 - 0.85 * smooth((f - (d05 - 8)) / 5);   // into the front of his robe: it shrinks up into his fingers
      const two = r.handWorld(0).clone().lerp(r.handWorld(1), 0.5).add(V(0, -0.12, 0)), one = r.handWorld(0).clone().add(V(0, -0.006 * tuck, 0));
      w.prop("slip").put(two.lerp(one, oneK).add(V(Math.sin(facing), 0, Math.cos(facing)).multiplyScalar(0.035 - 0.075 * oneK)), { yaw: facing, pitch: -0.15 * (1 - oneK) - 0.04 * oneK, scale: tuck });
    }
    // the spool: out of his robe, shown, thrown underhand at her lens, its thread paying out behind it from his fingers
    // (v9: his sleeves now reach his hands, the owner's note at 0:10; the spool sits 4.5 cm on past the fist along the
    // forearm, out of the cuff: at the fist its upper rim went up inside the sleeve)
    if (f >= d05 + 2 && f < thrown) {
      const fist = r.handWorld(0), fore = fist.clone().sub(r.elbowWorld(0)).normalize();
      w.prop("spool").put(fist.addScaledVector(fore, 0.045).add(V(0, -0.03, 0)), { yaw: facing });
    }
    else if (f >= thrown) {
      const u = Math.min(1, (f - thrown) / (land - thrown)), from = r.handWorld(0), p = from.clone().lerp(lensPt, u); p.y += 0.16 * 4 * u * (1 - u);
      w.prop("spool").put(p, { yaw: facing + 7 * u, pitch: 1.3 + 9 * u });
      w.props.thread("pay", droop(from, p, 0.05 + 0.1 * u, FLAT, { n: 8 }), { r: 0.006 });
    }
    cabinetMess(w, f);
    // ---------------------------------------------------------------------------------------------- over the picture
    // (v6b: the card's writing is 38 px and its right edge stays clear of his head: it hangs left of him, under her REC row)
    const FX: Fx[] = [orderSlip(f, { from: d04 + 6, to: d05 - 4, x: 330, y: 575, s: 0.92 })];
    const cover = ky(f, [[land - 4, 0], [land, 0.85], [land + 2, 1]]);
    return { camera, overlays: [draw(f, FX), spoolLens(cover)], shown: FX, post: { bloom: 0.5 } };
  },
};
/** which way the eyes go to look at a world point (screen side) */
const gazeSide = (w: { project(p: THREE.Vector3): { x: number; y: number } }, at: THREE.Vector3, to: THREE.Vector3) => (w.project(to.clone().setY(1.2)).x > w.project(at.clone().setY(1.2)).x ? 1 : -1);
