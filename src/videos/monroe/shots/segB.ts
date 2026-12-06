// SCENE B · the train (P2). One take through the reporter's camera (script v10 short, "2. The train").
// We jam in through the closing doors: a rattling car, a bench of commuters, and in the corner the woman in the scarf
// and the dark glasses, hanging from a strap, her lips moving: she is saying something to herself, over and over. She
// sees us and turns away, to the window. "A smoke screen like that, and I still can't lose you." 「你包成这样，是去见谁？」
// (her lips are at it again while we ask) "A man." The lens pushes in, greedy. 「谁？」 "Eugene O'Neill." 「……写《安娜·
// 克里斯蒂》那个？」 She turns round. The glasses come off: "A newshound who goes to the theatre?" 「狗仔不看。我看。」 She
// almost smiles: the first time she looks at us; the glasses stay in her fist. Right then the man beside her, who has been
// behind his paper the whole ride, snaps it over to its front page: "her", MARILYN: "I'LL PLAY DOSTOEVSKY". He drops the paper to show the plain woman
// next to him, nudges her: "Get a load of this. The dumb blonde wants to do Dostoevsky. Betcha she can't even spell
// it." She looks at her own face on the page. "…Yeah. That is pretty funny." He goes back to his paper; her face is
// bare, a foot from his, and he never once looks at it. 「你怎么不变成她？吓死他。」 "It isn't me he's laughing at. It's
// her." 「有区别吗？」 She looks at her reflection in the black window. "I'll know today." The brakes scream; the glasses
// go back on and she is already going.
//
// CAMERA PLAN (her eyes, one take, no cut):
//   in     LOOK AT the bench of commuters, then her     medium, down the car                    we have just squeezed in: the lens runs along the bench and finds her
//   B01    her back, a sliver of her face               medium, held                            she has turned away: we wait
//   push   the back of her scarf                        close (the lens a third tighter)        "A man.": greed
//   round  her face, bare                               the same close, held                    she turns to us: nothing moves but her
//   snap   the front page: "her"                        close on the paper                      the paper cracks open beside her: the eye goes to the noise
//   two    his face over the paper, hers beside it      medium two-shot, held                   he shows her the page; he never looks at her
//   lean   her face                                     close                                   we lean in to whisper
//   mirror the black window, her face in it             close                                   along her look
//   brake  her, going                                   medium                                  the brakes: we go after her
import * as THREE from "three";
import { seg, FPS, type Segment, type Fx } from "../story";
import { BB } from "./beatsB";
import { nudge, lensCam, toScreen } from "../cam";
import { setDef } from "../places";
import { PLAIN, BLOOM } from "../look";
import type { RigPose, RigState, RigMouth } from "../../group/kit/rig3d";
import { V, at, ky, walkAlong, lerpA, accent, heads, shake, rel, hang, lid, stage, put, fig, face, talk, smooth, clamp01, hit, shotCam, lensKeys, type ShotKey } from "./common";

const S = seg("B");
const TR = (x: number, z: number, y = 0) => at("train", x, y, z);
const {
  b01, b02, e02, b05, e05, b07, b09, e09, b10, funny, e10, b11, b12, itsHer, e12, b14, dumb, betcha,
  DOORS, FOUND, SEES, AWAY, TURNED, PUSH, ROUND, FACING, OFF, ALMOST, SNAP, SHOWS, NUDGE, TWO, BACK, LEAN, MIRROR, BRAKE, ON, GOES,
} = BB;
void FOUND;

// ------------------------------------------------------------------------------------------------------ who is where
// (LOCAL to the car: x -1.2..1.2 across, z -6..3.5 along, the doors at z -1.8; the lens looks down the car toward -z)
const HER = TR(0.3, -4.42), STRAP = TR(0.5, -4.45, 1.14);
const MAN = TR(-0.28, -4.15), MANF = 0.15;
/** her facings: to us; turned away to the window (three quarters from behind); side on to the glass for her reflection (her
 *  face still ours: the rig draws no profile, her eyes go to the glass) */
const F_US = -0.22, F_WIN = 2.2, F_MIR = 1.45;
/** the tabloid: as he reads it (the sets' own staging), and dropped and tipped toward her to show her the page */
const READ = { at: [-0.28, 0.8, -3.78], yaw: 0.15, pitch: 0 }, SHOW = { at: [-0.2, 0.67, -3.8], yaw: 0.34, pitch: -0.22 };
/** HER REFLECTION in the black glass of the corner window (the owner, round 1: "make this like a reflection"): a second
 *  figure of her, her mirror image in the plane of the glass (x 1.2), moved as a whole to where our whispering lens finds
 *  it in the middle of that window. Everything she does it does, mirrored, on the same frame. The set does the rest
 *  (sets/train.ts): the dark pane dims it and keeps the ink line off it, the tunnel's lamps pass over it, and the station
 *  wipes it away as the brakes come on. */
const GLASS_X = TR(1.2, 0).x, GHOST_SHIFT = V(-0.54, 0, -1.09);
const mirrored = (v: THREE.Vector3) => new THREE.Vector3(2 * GLASS_X - v.x, v.y, v.z).add(GHOST_SHIFT);
/** the right-hand doors: where she is going */
const DOOR = TR(1.05, -1.95);

/** the car's sway: everything that stands rocks a little, each at their own phase */
const sway = (f: number, id: number) => 0.012 * Math.sin(f * 0.173 + id * 1.3) + 0.006 * Math.sin(f * 0.377 + id * 0.7);
/** THE RIDE: metres run since the scene began (the set scrolls the tunnel by it; a slow train, so a lamp is seen to cross
 *  a window), then the brakes take it down to a crawl. The station's near end reaches the corner window at ARRIVE: it
 *  slides over her reflection as her last word ends, and the brakes scream. */
const V_RUN = 4.2, V_CRAWL = 0.9, DECEL = 3.4, ARRIVE = BRAKE - 7;
const ride = (f: number) => {
  const t = (Math.min(f, BRAKE) - S.from) / FPS, b = Math.max(0, f - BRAKE) / FPS, tb = (V_RUN - V_CRAWL) / DECEL;
  return V_RUN * t + (b < tb ? V_RUN * b - 0.5 * DECEL * b * b : V_RUN * tb - 0.5 * DECEL * tb * tb + V_CRAWL * (b - tb));
};
/** the brakes: everyone is thrown down the car and comes back */
const lurch = (f: number) => -0.1 * hit(f, BRAKE, 16) + 0.04 * hit(f, BRAKE + 9, 12);

const herFacing = (f: number) =>
  f < AWAY ? F_US
    : f < ROUND ? lerpA(F_US, F_WIN, smooth((f - AWAY) / (TURNED - AWAY)))
    : f < MIRROR ? lerpA(F_WIN, F_US, smooth((f - ROUND) / (FACING - ROUND)))
    : f < BRAKE ? lerpA(F_US, F_MIR, smooth((f - MIRROR) / 10))
    : lerpA(F_MIR, F_US, smooth((f - BRAKE) / 6));
const leaving = (f: number) => walkAlong([HER, TR(0.62, -3.3), DOOR], 1.7, (f - GOES) / FPS, { startFacing: F_US });
const herAt = (f: number) => (f < GOES ? HER.clone().add(V(sway(f, 0), 0, lurch(f))) : leaving(f).at);
const herHead = (f: number) => herAt(f).add(V(0, 1.04, 0));

// ------------------------------------------------------------------------------------------------------ the camera
const HOME: [number, number, number] = [-0.35, 1.05, -1.45], NEAR: [number, number, number] = [-0.3, 1.06, -1.8], WHISPER: [number, number, number] = [-0.2, 1.08, -2.05];
const TWOSHOT: [number, number, number] = [0.01, 1.04, -4.28];
const KEYS: ShotKey[] = [
  // in through the doors: the bench of commuters down the left side; then across to the corner where she hangs
  { f: S.from, pos: [0.05, 1.15, -1.15], at: [-0.86, 0.98, -3.7], sx: 430, sy: 860, fov: 50 },
  { f: S.from + 9, pos: [0.0, 1.14, -1.22], at: [-0.86, 0.98, -3.95], sx: 420, sy: 860, fov: 50 },
  // (she hangs left of the middle: the window she turns to has the room; the man beside her is only an edge of newsprint)
  { f: FOUND, pos: HOME, at: herHead, sx: 440, sy: 800, fov: 46 },
  { f: PUSH, pos: HOME, at: herHead, sx: 440, sy: 800, fov: 46 },
  // "A man.": greedy
  { f: PUSH + 9, pos: NEAR, at: herHead, sx: 500, sy: 790, fov: 31, ease: (t) => 1 - Math.pow(1 - t, 3) },
  { f: SNAP + 1, pos: NEAR, at: herHead, sx: 500, sy: 790, fov: 31 },
  // the paper cracks open beside her: its front page
  { f: SNAP + 8, pos: NEAR, at: READ.at, sx: 540, sy: 850, fov: 34, ease: (t) => 1 - Math.pow(1 - t, 3) },
  { f: SHOWS - 2, pos: NEAR, at: READ.at, sx: 540, sy: 850, fov: 34 },
  // he drops it to show her: up to the two faces, hers bare beside his
  { f: TWO + 14, pos: NEAR, at: TWOSHOT, sx: 540, sy: 770, fov: 46 },
  { f: LEAN, pos: NEAR, at: TWOSHOT, sx: 540, sy: 770, fov: 46 },
  // we lean in, low
  { f: LEAN + 12, pos: WHISPER, at: herHead, sx: 560, sy: 790, fov: 33 },
  { f: MIRROR + 3, pos: WHISPER, at: herHead, sx: 560, sy: 790, fov: 33 },
  // along her look: the black window beside her, her face in it; the two of them in one frame
  { f: MIRROR + 16, pos: WHISPER, at: [0.64, 1.08, -4.43], sx: 575, sy: 790, fov: 48 },
  { f: BRAKE, pos: WHISPER, at: [0.64, 1.08, -4.43], sx: 575, sy: 790, fov: 48 },
  // the brakes: she is going; we go after her
  { f: BRAKE + 9, pos: WHISPER, at: herHead, sx: 600, sy: 800, fov: 46, ease: (t) => 1 - Math.pow(1 - t, 3) },
  { f: S.to, pos: [-0.3, 1.1, -2.0], at: herHead, sx: 640, sy: 800, fov: 46 },
];

/** 本人: the editor's pencil rings her on a HELD picture (the owner, round 1: "this 本人 label moves around"). The ring has
 *  one place on the frame for its whole life: where her head rests in the two-shot (the lens's own key, without the car's
 *  rattle; her standing place, without her sway). */
const SELF_PX = (() => {
  const c = lensCam(dumb + 12, lensKeys("train", KEYS)), h = HER.clone().add(V(0, 1.04, 0));
  const a = toScreen(c, h), b = toScreen(c, h.clone().add(V(0, 0.19, 0)));
  return { x: a.x, y: a.y, r: Math.abs(a.y - b.y) };
})();

/** her lips at her line, under her breath (no sound of ours: the murmur is laid by the sound) */
const MUTTER: RigMouth[] = ["line", "small", "pill", "small", "line", "half", "small", "pill", "line", "line"];
const mutter = (f: number): RigMouth => MUTTER[Math.floor(f / 2.5) % MUTTER.length];

export const SEG: Segment = {
  id: "B", from: S.from, to: S.to,
  enter() {}, exit() {},
  pose(w, f) {
    const t = f / FPS;
    const bg = stage(w, "train", { v: "plain", her: [0.3, 0, -4.42] });
    w.set.param("ride", ride(f)); w.set.param("stop", ride(ARRIVE));
    // ------------------------------------------------------------------------------------------ the camera
    let camera = shotCam("train", f, KEYS, { mood: [[S.from, "excited"], [FOUND, "calm"], [BRAKE, "excited"]], walk: [[S.from, 0.8], [FOUND - 6, 0.5], [FOUND + 6, 0], [BRAKE + 8, 0], [GOES + 6, 0.8]], amp: 0.6 });
    camera = nudge(camera, { up: 0.0035 * Math.sin(f * 1.9) + 0.002 * Math.sin(f * 3.1), roll: 0.3 * Math.sin(f * 0.19) });   // the car rattles and rocks
    camera = shake(camera, f, DOORS, 10, 3, 9);
    camera = shake(camera, f, SNAP, 5, 1.6, 6);
    camera = shake(camera, f, BRAKE, 18, 4, 12);
    if (f > S.to - 6) camera = nudge(camera, { yaw: 30 * Math.pow(clamp01((f - (S.to - 6)) / 6), 2) });                        // out after her: the whip that joins the next scene
    w.setCamera(camera);

    // ------------------------------------------------------------------------------------------ her
    const going = f >= GOES, leg = leaving(f), p = herAt(f), fc = going ? leg.facing : herFacing(f);
    const away = f >= TURNED && f < ROUND, bare = f >= OFF && f < ON;
    const st: Partial<RigState> = { at: p, facing: fc, blink: lid(t, 0), gaze: 0, expr: face("plain") };
    if (going) st.pose = leg.pose;
    else {
      // the strap: her left hand while she faces us, her right while she is turned away (the strap is on the window's side)
      const wL = f < AWAY ? 1 : f < ROUND ? 1 - smooth((f - AWAY) / 8) : smooth((f - ROUND - 2) / 8);
      const wR = f < AWAY + 2 ? 0 : f < ROUND ? smooth((f - AWAY - 2) / 8) : 1 - smooth((f - ROUND) / 8);
      // the glasses: off in her right hand (and they stay in her fist); on again at the brakes
      const up = Math.max(ky(f, [[OFF - 8, 0], [OFF - 1, 1], [OFF + 2, 1], [OFF + 12, 0]]), ky(f, [[ON - 6, 0], [ON - 1, 1], [ON + 2, 1], [ON + 8, 0]]));
      const eyes = rel(p, fc, -0.215, 0.99, 0.13), fist = rel(p, fc, -0.17, 0.7, 0.15);
      const right = (bare ? fist : hang(p, fc, 0)).lerp(eyes, smooth(up)).lerp(STRAP, wR * smooth((GOES - f) / 6));
      const left = hang(p, fc, 1).lerp(STRAP, wL * smooth((GOES - f) / 6));
      st.pose = { kind: "hold", t } as RigPose; st.hands = [right, left];
    }
    // her eyes and her face
    const onPage = f >= SNAP + 3 && f < funny - 2, atHim = f >= funny - 2 && f < BACK - 4, atGlass = f >= MIRROR && f < BRAKE;
    st.gaze = onPage ? -1 : atHim ? -0.5 : atGlass ? 1 : away ? 1 : 0;
    st.lookDown = onPage ? 11 : f >= itsHer - 2 && f < e12 ? 7 * ky(f, [[itsHer - 2, 0], [itsHer + 6, 1], [e12 - 8, 1], [e12, 0]]) : 0;
    if (f >= ALMOST && f < SNAP + 2) st.expr = { eyes: "neutral", mouth: "smile", brows: "neutral", marks: "neutral" } as RigState["expr"];   // she almost smiles: only her mouth
    else if (f >= b10 - 6 && f < BACK) st.expr = face("deadpan");
    st.head = heads(
      accent("pop", f, SEES), accent("nod", f, b05 + 2, { amp: 0.6 }), accent("pop", f, FACING - 2), accent("lean", f, b07 + 4, { dur: 1.2, dir: -1 }),
      accent("jolt", f, NUDGE, { amp: 0.9 }), accent("jolt", f, NUDGE + 9, { amp: 0.6 }), accent("nod", f, funny), accent("jolt", f, BRAKE + 1, { amp: 1.3 }),
      { tilt: 1.4 * Math.sin(f * 0.173 + 0.6) },
    );
    Object.assign(st, talk("mm", f, 0));
    // her lips at her line: until she sees us, and again while we ask our question (her face to the window)
    if (f < SEES || (f >= b02 - 4 && f < e02 + 6)) st.mouth = mutter(f);
    put(w, f < OFF || f >= ON ? "herCoatShades" : "herShadesRight", st);
    // her reflection (from before the lens can see that window until the station has covered it)
    if (f >= LEAN && f < BRAKE) {
      const hs = st.hands as (THREE.Vector3 | null)[] | undefined, hd = st.head;
      put(w, "herShadesInHand", {
        ...st, at: mirrored(p), facing: -fc, gaze: -(st.gaze ?? 0),
        hands: hs ? [hs[1] ? mirrored(hs[1]) : null, hs[0] ? mirrored(hs[0]) : null] : undefined,
        head: hd ? { ...hd, dx: -(hd.dx ?? 0), tilt: -(hd.tilt ?? 0) } : undefined,
      } as Partial<RigState>, "glass");
    }

    // ------------------------------------------------------------------------------------------ the man with the tabloid
    {
      // he has been behind his paper the whole ride (its inside pages to us); he snaps it over to the front page
      const flip = smooth((f - SNAP) / 5), show = Math.min(smooth((f - SHOWS) / 8), 1 - smooth((f - BACK) / 10));
      const high = 0.1 * (1 - smooth((f - SNAP + 2) / 6));                                   // up over his mouth until then: two eyes over the top of a newspaper
      const nud = 0.07 * (hit(f, NUDGE, 8) + 0.7 * hit(f, NUDGE + 9, 8));
      const q = MAN.clone().add(V(sway(f, 3) + nud, 0, lurch(f)));
      const c = TR(READ.at[0] + (SHOW.at[0] - READ.at[0]) * show, READ.at[2] + (SHOW.at[2] - READ.at[2]) * show, READ.at[1] + high + (SHOW.at[1] - READ.at[1]) * show).add(V(sway(f, 3) + nud * 0.6, 0, lurch(f)));
      const yaw = READ.yaw + (SHOW.yaw - READ.yaw) * show, pitch = SHOW.pitch * show;
      // his hands are on its edges; his eyes never leave the page (heavy lids over the top of it)
      const ex = V(Math.cos(yaw), 0, -Math.sin(yaw)), edge = (s: number) => c.clone().addScaledVector(ex, s * 0.2).add(V(0, 0, -0.02));
      const st2: Partial<RigState> = { at: q, facing: MANF, blink: lid(t, 3), gaze: 0, lookDown: f < SNAP ? 20 : 12, pose: { kind: "hold", t } as RigPose, hands: [edge(-1), edge(1)] };
      st2.expr = face(f >= b09 - 12 && f < e09 + 10 ? "grin" : f >= BACK ? "smug" : "sultry");
      w.prop("tabloid").put(c.clone().add(V(0, 0.03 * hit(f, SNAP, 6), 0)), { yaw: yaw + Math.PI * (1 - flip), pitch });
      st2.head = heads(accent("laugh", f, b09 - 14, { dur: 0.6 }), accent("laugh", f, e09 + 2, { dur: 0.7, amp: 0.8 }), accent("jolt", f, BRAKE + 2), { tilt: 1.4 * Math.sin(f * 0.173 + 3.9) + 5 * (nud / 0.07) });
      Object.assign(st2, talk("tm", f, 3));
      put(w, "tabloidMan", st2);
    }

    // ------------------------------------------------------------------------------------------ the car's people
    // (the set's own staging: the bench of commuters, the man at the other strap; nobody looks at her)
    (setDef("train").others ?? []).forEach((F, i) => {
      if (F.who === "tabloidMan" || F.who === "pedW2" || F.who === "pedD") return;      // (the woman seated behind her: her head sat right against the lead's in every frame; the man standing at the far strap: he stood inside the bench, his head in his neighbour's)
      const id = 10 + i, seatd = F.seat !== undefined;
      const q = TR(F.at[0], F.at[2]).add(V(seatd ? 0 : sway(f, id), 0, seatd ? 0.4 * lurch(f) : lurch(f)));
      fig(w, "train", f, F, id, { at: q, head: heads(accent("jolt", f, DOORS + (i % 3)), accent("jolt", f, BRAKE + 1 + (i % 3)), { tilt: 1.6 * Math.sin(f * 0.173 + id * 1.3) }) }, `o${i}`);
    });

    w.update();
    const fx: Fx = { grain: 0, white: 0 };
    // the editor's pencil rings her (本人: Film.tsx SELF, hud/skin.tsx SelfNote): one place on the frame
    if (f >= dumb && f <= betcha) fx.head = SELF_PX;
    return { camera, post: { bg, grade: PLAIN, bloom: BLOOM.plain }, fx, slate: "B train" };
  },
};
void THREE;
