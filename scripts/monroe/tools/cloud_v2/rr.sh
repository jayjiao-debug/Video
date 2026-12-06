#!/bin/bash
# rr.sh start <bundle> <from> <to> <outdir> <tag> <N>   N interleaved processes on an existing bundle (no bundling: saves memory)
# rr.sh collect <outdir> <tag>                          copy the frames into <outdir>/f/
# rr.sh status <outdir> <tag>
cd /home/user/yl || exit 2
HS=/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell
opts=(--sequence --image-format=jpeg --jpeg-quality=93 --gl=swangle --browser-executable="$HS" --timeout=900000 --log=error)
cmd="$1"; shift
case "$cmd" in
  start) bundle="$1"; from="$2"; to="$3"; out="$4"; tag="$5"; n="$6"; mkdir -p "$out/f"
    echo "$from $to $n" > "$out/$tag.meta"; date +%s > "$out/$tag.t0"
    for k in $(seq 0 $((n - 1))); do
      rm -rf "$out/${tag}_$k"; mkdir -p "$out/${tag}_$k"
      nohup npx remotion render "$bundle" MonroeFilm "$out/${tag}_$k" --frames="$((from + k))-$to" --every-nth-frame="$n" --scale=0.5 --concurrency=1 "${opts[@]}" > "$out/${tag}_$k.log" 2>&1 &
      echo $! > "$out/${tag}_$k.pid"
    done; echo "started $n processes for $from-$to ($tag)";;
  collect) out="$1"; tag="$2"; read from to n < "$out/$tag.meta"; c=0
    for k in $(seq 0 $((n - 1))); do i=0
      for f in $(ls "$out/${tag}_$k"/*.jpeg 2>/dev/null | sort); do cp "$f" "$out/f/$(printf %05d $((from + k + n * i))).jpg"; i=$((i + 1)); c=$((c + 1)); done
    done; echo "collected $c frames of $tag ($from-$to), $(ls "$out/f" | wc -l) in $out/f";;
  status) out="$1"; tag="$2"; read from to n < "$out/$tag.meta"; t0=$(cat "$out/$tag.t0"); now=$(date +%s)
    c=$(ls "$out"/${tag}_[0-9]*/ 2>/dev/null | grep -c jpeg); tot=$((to - from + 1)); el=$((now - t0))
    alive=0; for p in "$out"/${tag}_[0-9]*.pid; do kill -0 "$(cat "$p")" 2>/dev/null && alive=$((alive + 1)); done
    echo "$tag: $c of $tot frames after $el s, $alive of $n processes alive$( [ "$c" -gt 0 ] && echo ", about $(( (tot - c) * el / c / 60 )) min left")";;
esac
