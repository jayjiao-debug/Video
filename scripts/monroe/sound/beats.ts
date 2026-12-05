// 采访玛丽莲·梦露的一天: the picture's own beats for the sound's cue maker (make_cues.py), as JSON on stdout.
//   npx tsx scripts/monroe/sound/beats.ts > <work>/beats.json
// Every number is a frame of the film at 30 fps, worked out by the same code the shots use (src/videos/monroe/shots/beats*.ts).
import { seg, FPS } from "../../../src/videos/monroe/story";
import * as VOICE from "../../../src/videos/monroe/voice";
import { BA } from "../../../src/videos/monroe/shots/beatsA";
import { BB } from "../../../src/videos/monroe/shots/beatsB";
import { BC } from "../../../src/videos/monroe/shots/beatsC";
import { BD } from "../../../src/videos/monroe/shots/beatsD";
import { BE } from "../../../src/videos/monroe/shots/beatsE";

const scenes = Object.fromEntries((["A", "B", "C", "D", "E"] as const).map((id) => [id, [seg(id).from, seg(id).to]]));
const flat = (o: Record<string, unknown>) => Object.fromEntries(Object.entries(o).filter(([, v]) => typeof v === "number" || Array.isArray(v)));
const card = (c: { from: number; to: number }) => [c.from, c.to];
process.stdout.write(JSON.stringify({
  fps: FPS, frames: (VOICE as unknown as { FRAMES?: number }).FRAMES ?? seg("E").to + 1, scenes,
  A: { ...flat(BA as unknown as Record<string, unknown>), CARD: card(BA.CARD) },
  B: flat(BB as unknown as Record<string, unknown>),
  C: flat(BC as unknown as Record<string, unknown>),
  D: { ...flat(BD as unknown as Record<string, unknown>), CARD: card(BD.CARD) },
  E: { ...flat(BE as unknown as Record<string, unknown>), CARD: card(BE.CARD) },
}, null, 1) + "\n");
