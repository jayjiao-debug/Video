# Cloud render tools for review cut v2 (6 Dec 2026)

Used when the Mac mini is offline. Half size (540 x 960), the cloud container's 4 cores and 14 GB: at most five render
processes plus one other job, about 0.13 to 0.165 frames a second per process. Each scene renders from its own bundle
(`<work>/v2/<scene>/bundle`, made with `npx remotion bundle src/index.ts --out-dir=...`), so code can change for a later
scene while an earlier one renders.

- `up.sh "D:2 E:3"`: idempotent. For each scene: if none of its processes is alive, gather what they made into
  `<scene>/f/<5-digit frame>.jpg`, find the first missing frame and start N interleaved processes from there. Run it
  again after any restart of the container (a restart kills the processes; the frames on disk survive).
- `lk.sh <out> "<a-b:n> ..." [bundle]`: stills or a short stretch, one process at a time, into `<out>/f/`.
- `rr.sh start|collect|status`: N interleaved processes on an existing bundle (the older form of up.sh).
- `watchdog.sh`: kills stills, bundles and checks (never the renders) when memory runs short.
- `assemble_v2.sh link` / `assemble_v2.sh <out.mp4> [video kbps] [audio kbps]`: links A to E (and `patch/f` over them)
  into `cut/f`, checks that no frame is missing, two-pass x264 and the mix muxed by `scripts/kit/sound/mux.sh`.
- After every render: `bash scripts/monroe/tools/cloud_render.sh scan <from> <to> <dir> 3` (frame_scan.py).
