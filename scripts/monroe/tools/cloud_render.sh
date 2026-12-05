#!/bin/bash
# BACKUP render on the cloud machine, for when the Mac mini is offline (the Mac is the normal place: studio film monroe).
# Frames a..b at half size as a JPEG sequence, by N interleaved processes that share ONE bundle (every frame of the
# film is a pure function of its number, so the processes need nothing from each other):
#   bash scripts/monroe/tools/cloud_render.sh start <from> <to> <out dir> [procs=4] [scale=0.5]     (returns at once)
#   bash scripts/monroe/tools/cloud_render.sh status <out dir>
#   bash scripts/monroe/tools/cloud_render.sh collect <from> <to> <out dir> [procs=4]    -> <out dir>/f/<frame, 5 digits>.jpg
#   bash scripts/monroe/tools/cloud_render.sh patch <from> <to> <out dir> [scale=0.5]    render a..b again (current code) into f/
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
cd "$REPO" || exit 2
HS="${KIT_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
cmd="$1"; shift
opts=(--sequence --image-format=jpeg --jpeg-quality=93 --concurrency=1 --gl=swangle --browser-executable="$HS" --timeout=900000 --log=error)
case "$cmd" in
  start)
    from="$1"; to="$2"; out="$3"; n="${4:-4}"; scale="${5:-0.5}"
    mkdir -p "$out"; rm -rf "$out/bundle" "$out"/p[0-9]*
    npx remotion bundle src/index.ts --out-dir="$out/bundle" --log=error || exit 1
    for k in $(seq 0 $((n - 1))); do
      mkdir -p "$out/p$k"
      nohup npx remotion render "$out/bundle" MonroeFilm "$out/p$k" --frames="$((from + k))-$to" --every-nth-frame="$n" --scale="$scale" "${opts[@]}" \
        > "$out/p$k.log" 2>&1 &
      echo $! > "$out/p$k.pid"
    done
    date +%s > "$out/t0"; echo "started $n processes for frames $from-$to";;
  status)
    out="$1"; t0=$(cat "$out/t0"); now=$(date +%s)
    c=$(ls "$out"/p[0-9]*/ 2>/dev/null | grep -c jpeg); echo "$c frames after $((now - t0)) s"
    for p in "$out"/p[0-9]*.pid; do kill -0 "$(cat "$p")" 2>/dev/null && echo "  $(basename "$p" .pid) running" || echo "  $(basename "$p" .pid) ended: $(tail -c 300 "${p%.pid}.log")"; done;;
  collect)
    from="$1"; to="$2"; out="$3"; n="${4:-4}"; mkdir -p "$out/f"
    for k in $(seq 0 $((n - 1))); do
      i=0
      for f in $(ls "$out/p$k"/*.jpeg 2>/dev/null | sort); do
        cp "$f" "$out/f/$(printf %05d $((from + k + n * i))).jpg"; i=$((i + 1))
      done
    done
    echo "$(ls "$out/f" | wc -l) frames in $out/f";;
  patch)
    from="$1"; to="$2"; out="$3"; scale="${4:-0.5}"; tmp="$out/patch_$from"; rm -rf "$tmp"; mkdir -p "$tmp" "$out/f"
    npx remotion render src/index.ts MonroeFilm "$tmp" --frames="$from-$to" --scale="$scale" "${opts[@]}" --concurrency=3 || exit 1
    i=0; for f in $(ls "$tmp"/*.jpeg | sort); do cp "$f" "$out/f/$(printf %05d $((from + i))).jpg"; i=$((i + 1)); done
    echo "patched $i frames from $from";;
  *) echo "start | status | collect | patch"; exit 2;;
esac
