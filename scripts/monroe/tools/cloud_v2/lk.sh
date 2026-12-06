#!/bin/bash
# lk.sh <out dir> "<a-b:n> ..." [bundle dir]   stills, ONE process at a time (memory), bundling once unless a bundle is given
cd /home/user/yl || exit 2
HS=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
opts=(--sequence --image-format=jpeg --jpeg-quality=93 --gl=swangle --browser-executable="$HS" --timeout=900000 --log=error)
out="$1"; ranges="$2"; bundle="${3:-$out/bundle}"; mkdir -p "$out/f"; rm -rf "$out"/r_*
if [ -z "$3" ]; then rm -rf "$out/bundle"; npx remotion bundle src/index.ts --out-dir="$out/bundle" --log=error || exit 1; fi
for r in $ranges; do
  ab="${r%%:*}"; n="${r##*:}"; a="${ab%%-*}"; tmp="$out/r_$a"; mkdir -p "$tmp"
  npx remotion render "$bundle" MonroeFilm "$tmp" --frames="$ab" --every-nth-frame="$n" --scale=0.5 --concurrency=1 "${opts[@]}" > "$tmp.log" 2>&1
  i=0; for f in $(ls "$tmp"/*.jpeg 2>/dev/null | sort); do cp "$f" "$out/f/$(printf %05d $((a + i * n))).jpg"; i=$((i + 1)); done
  echo "$(date -u +%H:%M:%S) $r done"
done
echo "ALL DONE: $(ls "$out/f" | wc -l) frames in $out/f"
