#!/bin/bash
# BACKUP render on the cloud machine, for when the Mac mini is offline (the Mac is the normal place: studio film monroe).
# Frames a..b at half size as a JPEG sequence, by N interleaved processes that share ONE bundle (every frame of the
# film is a pure function of its number, so the processes need nothing from each other):
#   bash scripts/monroe/tools/cloud_render.sh start <from> <to> <out dir> [procs=4] [scale=0.5] [every=1]   (returns at once;
#                                                                 every = only each n-th frame: a quick look at a scene)
#   bash scripts/monroe/tools/cloud_render.sh status <out dir>
#   bash scripts/monroe/tools/cloud_render.sh collect <from> <to> <out dir> [procs=4] [every=1]   -> <out dir>/f/<frame, 5 digits>.jpg
#   bash scripts/monroe/tools/cloud_render.sh patch <from> <to> <out dir> [scale=0.5]    render a..b again (current code) into f/
#   bash scripts/monroe/tools/cloud_render.sh look <out dir> "<a-b:n> <a-b:n> ..." [scale=0.5]   a quick look at a few stretches (every
#                                                                 n-th frame of a..b), four at a time, waits, -> <out dir>/f/
#   bash scripts/monroe/tools/cloud_render.sh scan <from> <to> <out dir> [procs=4]       ALWAYS after collect: every frame against its
#                                                                 neighbours (frame_scan.py). A process can lose its lights part
#                                                                 of the way (6 Dec 2026: process 3, the last 22 s: every fourth
#                                                                 frame white, then dark), and a still a second does not show it
#   bash scripts/monroe/tools/cloud_render.sh redo <from> <to> <out dir> <k> [procs=4] [first=<from of start>]   process k's frames of
#                                                                 a..b again, by a fresh process, from the SAME bundle -> f/
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
cd "$REPO" || exit 2
HS="${KIT_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
cmd="$1"; shift
opts=(--sequence --image-format=jpeg --jpeg-quality=93 --gl=swangle --browser-executable="$HS" --timeout=900000 --log=error)
case "$cmd" in
  start)
    from="$1"; to="$2"; out="$3"; n="${4:-4}"; scale="${5:-0.5}"; ev="${6:-1}"
    mkdir -p "$out"; rm -rf "$out/bundle" "$out"/p[0-9]*
    npx remotion bundle src/index.ts --out-dir="$out/bundle" --log=error || exit 1
    for k in $(seq 0 $((n - 1))); do
      mkdir -p "$out/p$k"
      nohup npx remotion render "$out/bundle" MonroeFilm "$out/p$k" --frames="$((from + k * ev))-$to" --every-nth-frame="$((n * ev))" --scale="$scale" --concurrency=1 "${opts[@]}" \
        > "$out/p$k.log" 2>&1 &
      echo $! > "$out/p$k.pid"
    done
    date +%s > "$out/t0"; echo "started $n processes for frames $from-$to";;
  status)
    out="$1"; t0=$(cat "$out/t0"); now=$(date +%s)
    c=$(ls "$out"/p[0-9]*/ 2>/dev/null | grep -c jpeg); echo "$c frames after $((now - t0)) s"
    for p in "$out"/p[0-9]*.pid; do kill -0 "$(cat "$p")" 2>/dev/null && echo "  $(basename "$p" .pid) running" || echo "  $(basename "$p" .pid) ended: $(tail -c 300 "${p%.pid}.log")"; done;;
  collect)
    from="$1"; to="$2"; out="$3"; n="${4:-4}"; ev="${5:-1}"; mkdir -p "$out/f"
    for k in $(seq 0 $((n - 1))); do
      i=0
      for f in $(ls "$out/p$k"/*.jpeg 2>/dev/null | sort); do
        cp "$f" "$out/f/$(printf %05d $((from + (k + n * i) * ev))).jpg"; i=$((i + 1))
      done
    done
    echo "$(ls "$out/f" | wc -l) frames in $out/f";;
  patch)
    from="$1"; to="$2"; out="$3"; scale="${4:-0.5}"; tmp="$out/patch_$from"; rm -rf "$tmp"; mkdir -p "$tmp" "$out/f"
    npx remotion render src/index.ts MonroeFilm "$tmp" --frames="$from-$to" --scale="$scale" --concurrency=3 "${opts[@]}" || { echo "patch: the render failed"; exit 1; }
    i=0; for f in $(ls "$tmp"/*.jpeg | sort); do cp "$f" "$out/f/$(printf %05d $((from + i))).jpg"; i=$((i + 1)); done
    echo "patched $i frames from $from";;
  look)
    out="$1"; ranges="$2"; scale="${3:-0.5}"; mkdir -p "$out/f"; rm -rf "$out/bundle" "$out"/r_*
    npx remotion bundle src/index.ts --out-dir="$out/bundle" --log=error || exit 1
    for r in $ranges; do
      ab="${r%%:*}"; n="${r##*:}"; a="${ab%%-*}"; tmp="$out/r_$a"; mkdir -p "$tmp"
      ( npx remotion render "$out/bundle" MonroeFilm "$tmp" --frames="$ab" --every-nth-frame="$n" --scale="$scale" --concurrency=1 "${opts[@]}" > "$tmp.log" 2>&1
        i=0; for f in $(ls "$tmp"/*.jpeg 2>/dev/null | sort); do cp "$f" "$out/f/$(printf %05d $((a + i * n))).jpg"; i=$((i + 1)); done ) &
      while [ "$(jobs -rp | wc -l)" -ge 4 ]; do sleep 1; done
    done
    wait; echo "$(ls "$out/f" | wc -l) frames in $out/f";;
  scan)
    from="$1"; to="$2"; out="$3"; n="${4:-4}"
    python3 "$HERE/frame_scan.py" "$out/f" "$from" "$to" "$n" "$from";;
  redo)
    from="$1"; to="$2"; out="$3"; k="$4"; n="${5:-4}"; first="${6:-$from}"; tmp="$out/redo_${k}_$from"; rm -rf "$tmp"; mkdir -p "$tmp"
    a=$((from + ((k - (from - first)) % n + n) % n))                 # the first frame of a..b that process k made
    npx remotion render "$out/bundle" MonroeFilm "$tmp" --frames="$a-$to" --every-nth-frame="$n" --scale="${SCALE:-0.5}" --concurrency=1 "${opts[@]}" || { echo "redo: the render failed"; exit 1; }
    i=0; for f in $(ls "$tmp"/*.jpeg | sort); do cp "$f" "$out/f/$(printf %05d $((a + i * n))).jpg"; i=$((i + 1)); done
    echo "redo: $i frames of process $k from $a";;
  *) echo "start | status | collect | patch | look | scan | redo"; exit 2;;
esac
