// 采访月老的一天, the MOTION PROBE: every figure's hands, posed exactly as the film poses them (the clearance checker's
// headless World), one JSON line per frame: {f, cam, figs: {name: {h: [[x, y, z, sx, sy, in front, visible, lx, ly, lz]
// per hand], e: [[sx, sy, in front, x, y, z] per elbow], at, fy (facing), pose (kind), hands ([1|0, 1|0] = a world target or not)}}}.
// bake_hands.py reads it. Without --fix the probe poses the film WITHOUT the hand continuity layer (shots/handfix.ts),
// which is what the bake must see; with --fix, as the film is drawn (to check the result).
//   bash scripts/yuelao/motion/probe.sh [--from F --to G] [--fix] [--elbows] --out <file.jsonl>
// --elbows also applies the elbow continuity layer (shots/elbowfix.ts); bake_elbows.py reads a probe made with --fix only.
// Per figure it also writes sh (the shoulders), jl and hl (the elbow joints and hands), all three in the rig's own solving space
// (a scaled figure solves unscaled about its feet: world = at + scale * (local - at)), j (the elbows in the world), sc (the
// scale) and sw (the swivel the rig used to clear the body).
import * as THREE from "three";
import * as fs from "fs";
export function main(H: any) {
  const argv = process.argv.slice(2);
  const opt = (k: string, d: string) => { const i = argv.indexOf("--" + k); return i >= 0 ? argv[i + 1] : d; };
  const from = Number(opt("from", "0")), to = Number(opt("to", String(H.segments[H.segments.length - 1].to))), outF = opt("out", "/tmp/motion.jsonl");
  (globalThis as any).__noHandfix = !argv.includes("--fix");
  (globalThis as any).__noElbowfix = !argv.includes("--elbows");
  const camera = new THREE.PerspectiveCamera(40, H.W / H.H, 0.03, 600);
  const w = H.makeWorld((globalThis as any).__mk(), camera);
  const W_: any = w;
  const names: Map<any, string> = H.rigNames ? H.rigNames(w) : new Map((W_.rc.figures as any[]).map((r: any, i: number) => [r, `figure${i}`]));
  const visibleUp = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const v = new THREE.Vector3();
  const scr = (p: THREE.Vector3) => { v.copy(p).project(camera); return [Math.round((v.x + 1) / 2 * H.W * 10) / 10, Math.round((1 - v.y) / 2 * H.H * 10) / 10, v.z < 1 ? 1 : 0]; };
  let cur: any = null; const lines: string[] = [];
  for (let f = from; f <= to; f++) {
    const s = H.segments.find((g: any) => f >= g.from && f <= g.to);
    if (s !== cur) { cur?.exit?.(w); s.enter?.(w); cur = s; }
    w.beginFrame(f); const P = s.pose(w, f); w.endFrame(P); w.root.updateMatrixWorld(true); camera.updateMatrixWorld();
    const rec: any = { f, cam: [camera.position.x, camera.position.y, camera.position.z, camera.fov].map((x) => Math.round(x * 1000) / 1000), figs: {} };
    const names2: Map<any, string> = H.rigNames ? H.rigNames(w) : names;
    for (const [r, name] of names2) {
      const hs: any[] = [];
      for (let i = 0; i < 2; i++) {
        const h = r.hands[i] as THREE.Mesh; if (!h) continue;
        const c = new THREE.Vector3().setFromMatrixPosition(h.matrixWorld);
        const lc = (r.group as THREE.Group).worldToLocal(c.clone());
        hs.push([...c.toArray().map((x) => Math.round(x * 10000) / 10000), ...scr(c), visibleUp(h) ? 1 : 0, ...lc.toArray().map((x) => Math.round(x * 10000) / 10000)]);
      }
      // elbows: the middle ring of each arm tube (in the figure group's frame -> world)
      const es: any[] = [];
      for (let i = 0; i < 2; i++) {
        const tb = r.limbs?.[i]; if (!tb) continue;
        const Pa = tb.geo.attributes.position.array as Float32Array, Mr: number = tb.M, Sr: number = tb.S, k = Math.round(Sr / 2);
        let x = 0, y = 0, z = 0; for (let j = 0; j < Mr; j++) { const o = (k * Mr + j) * 3; x += Pa[o]; y += Pa[o + 1]; z += Pa[o + 2]; }
        const M = (r.group as THREE.Group).matrixWorld;
        const p = new THREE.Vector3(x / Mr, y / Mr, z / Mr); if (M) p.applyMatrix4(M);
        es.push([...scr(p), ...p.toArray().map((x) => Math.round(x * 10000) / 10000)]);
      }
      const sa = r.state?.at; rec.figs[name] = { h: hs, e: es, at: sa ? [sa.x, sa.y, sa.z].map((x: number) => Math.round(x * 10000) / 10000) : null, fy: Math.round((r.state?.facing ?? 0) * 10000) / 10000, pose: r.state?.pose?.kind ?? null, reach: Math.round((r.qa?.reach ?? 0) * 1000) / 10, hands: r.state?.hands ? (r.state.hands as any[]).map((h: any) => (h ? 1 : 0)) : null, vis: visibleUp(r.group as THREE.Object3D) ? 1 : 0, sh: r.caps ? [0, 1].map((i) => (r.caps[i]?.position ?? { toArray: () => [0, 0, 0] }).toArray().map((x: number) => Math.round(x * 10000) / 10000)) : null, j: r.elbowWorld ? [0, 1].map((i) => r.elbowWorld(i).toArray().map((x: number) => Math.round(x * 10000) / 10000)) : null, jl: r.out ? [0, 1].map((i) => r.out.elbow[i].toArray().map((x: number) => Math.round(x * 10000) / 10000)) : null, hl: r.out ? [0, 1].map((i) => r.out.hand[i].toArray().map((x: number) => Math.round(x * 10000) / 10000)) : null, sc: r.group?.scale?.x ?? 1, sw: r.qa?.swivel ? [0, 1].map((i) => Math.round((r.qa.swivel[i] ?? 0) * 1000) / 1000) : null };
    }
    lines.push(JSON.stringify(rec));
  }
  fs.writeFileSync(outF, lines.join("\n") + "\n");
  console.log(`motion probe: ${to - from + 1} frames -> ${outF}`);
}
