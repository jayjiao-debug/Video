#!/bin/bash
# 采访月老的一天: the motion probe (probe.ts), built like scripts/kit/qa/clearance/run.sh (no GL, nothing drawn).
#   bash scripts/yuelao/motion/probe.sh [--from F --to G] [--fix] --out <file.jsonl>
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; R="$(cd "$HERE/../../.." && pwd)"; B=${TMPDIR:-/tmp}/yl_motion_$(id -u); mkdir -p "$B"
cat > "$B/entry.ts" <<TS
import hooks from "$R/src/videos/yuelao/kit.world";
import { main } from "$HERE/probe";
main(hooks);
TS
cd "$R"
NODE_PATH="$R/node_modules" node_modules/.bin/esbuild "$B/entry.ts" --bundle --platform=node --format=cjs --outfile="$B/m.js" --log-level=error \
  --define:process.env.NODE_ENV='"production"' --banner:js="$(cat "$R/scripts/kit/qa/clearance/stub.js")"
nice -n 10 node --max-old-space-size=3000 "$B/m.js" "$@" 2>&1 | grep -v "getInputProps\|To hide this\|typeof window"
