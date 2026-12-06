#!/bin/bash
# up.sh "A:1 B:2 C:2"   idempotent: for each scene, if none of its render processes is alive, gather what they made into
# <scene>/f, find the first missing frame, and start N fresh processes from there to the scene's end (its own bundle).
# Safe to call at any time and after a machine restart. Also restarts the memory watchdog.
V2=/home/user/monroe_work/v2; cd /home/user/yl || exit 2
HS=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
opts=(--sequence --image-format=jpeg --jpeg-quality=93 --gl=swangle --browser-executable="$HS" --timeout=900000 --log=error)
declare -A FROM=([A]=0 [B]=1426 [C]=2886 [D]=4458 [E]=5388) TO=([A]=1425 [B]=2885 [C]=4457 [D]=5387 [E]=7315)
pgrep -f "v2/watchdog.sh" > /dev/null || (nohup "$V2/watchdog.sh" > /dev/null 2>&1 &)
for spec in $1; do
  s="${spec%%:*}"; n="${spec##*:}"; out="$V2/$s"; mkdir -p "$out/f"
  if pgrep -f "remotion render $out/bundle " > /dev/null; then echo "$s: running, $(ls "$out/f" | wc -l) collected + $(ls "$out"/run_*/ 2>/dev/null | grep -c jpeg) in progress of $(( ${TO[$s]} - ${FROM[$s]} + 1 ))"; continue; fi
  # gather finished runs (drop each run's last file: it may be half written)
  for meta in "$out"/run_*.meta; do [ -f "$meta" ] || continue; tag="$(basename "$meta" .meta)"; read from n0 < "$meta"
    for k in $(seq 0 $((n0 - 1))); do d="$out/${tag}_$k"; [ -d "$d" ] || continue
      want=$(( (${TO[$s]} - (from + k)) / n0 + 1 )); have=$(ls "$d"/*.jpeg 2>/dev/null | wc -l)
      if [ "$have" -lt "$want" ]; then last="$(ls "$d"/*.jpeg 2>/dev/null | sort | tail -1)"; [ -n "$last" ] && rm -f "$last"; fi   # (an unfinished run: its last file may be half written)
      i=0; for f in $(ls "$d"/*.jpeg 2>/dev/null | sort); do mv "$f" "$out/f/$(printf %05d $((from + k + n0 * i))).jpg"; i=$((i + 1)); done; rm -rf "$d" "$d.log"
    done; rm -f "$meta"
  done
  m=""; for f in $(seq ${FROM[$s]} ${TO[$s]}); do [ -f "$out/f/$(printf %05d $f).jpg" ] || { m=$f; break; }; done
  if [ -z "$m" ]; then echo "$s: ALL $(ls "$out/f" | wc -l) frames present"; continue; fi
  [ -d "$out/bundle" ] || { echo "$s: no bundle yet"; continue; }
  [ "$n" -gt 0 ] || { echo "$s: first missing $m, not started (0 processes asked)"; continue; }
  tag="run_$(date +%s)"; echo "$m $n" > "$out/$tag.meta"
  for k in $(seq 0 $((n - 1))); do mkdir -p "$out/${tag}_$k"
    nohup npx remotion render "$out/bundle" MonroeFilm "$out/${tag}_$k" --frames="$((m + k))-${TO[$s]}" --every-nth-frame="$n" --scale=0.5 --concurrency=1 "${opts[@]}" > "$out/${tag}_$k.log" 2>&1 &
  done
  echo "$s: started $n processes from frame $m ($(ls "$out/f" | wc -l) frames already there)"
done
