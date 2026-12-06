#!/bin/bash
# Review cut v2 from the cloud frames: v2/<scene>/f for A..E, with v2/patch/f laid over them (frames made again: the
# church by day at the start of C, after the church street was dressed), then the mix, a two-pass x264 encode sized for
# the chat's 30 MB limit, and the kit's mux.
#   assemble_v2.sh link | assemble_v2.sh <out.mp4> [video kbps = 820] [audio kbps = 96]
set -euo pipefail
ARG1=${1:-link}; VK=${2:-820}; AK=${3:-96}       # (kept now: the scene loop below re-sets $1..$3)
V=/home/user/monroe_work/v2; LAST=7315
SEQ=$V/cut/f; mkdir -p "$SEQ"; rm -f "$SEQ"/*.jpg
for S in "A 0 1425" "B 1426 2885" "C 2886 4457" "D 4458 5387" "E 5388 7315"; do set -- $S; for f in $(seq $2 $3); do ln -sf "$V/$1/f/$(printf %05d $f).jpg" "$SEQ/$(printf %05d $f).jpg"; done; done
if [ -d "$V/patch/f" ]; then for p in "$V"/patch/f/*.jpg; do [ -e "$p" ] && ln -sf "$p" "$SEQ/$(basename "$p")"; done; fi
miss=0; for f in $(seq 0 $LAST); do [ -s "$SEQ/$(printf %05d $f).jpg" ] || { miss=$((miss + 1)); [ $miss -le 5 ] && echo "missing: $f"; }; done
[ "$miss" = 0 ] || { echo "assemble_v2: $miss frames are missing"; exit 1; }
echo "assemble_v2: $((LAST + 1)) frames linked in $SEQ ($(ls "$V/patch/f" 2>/dev/null | wc -l) from patch/f)"
[ "$ARG1" = link ] && exit 0
OUT=$ARG1
cd "$V"
X="-c:v libx264 -preset slow -profile:v high -pix_fmt yuv420p -r 30 -g 60 -bf 2 -tune animation -b:v ${VK}k -maxrate $((VK * 2))k -bufsize $((VK * 4))k -colorspace bt709 -color_primaries bt709 -color_trc bt709"
nice -n 5 ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$SEQ/%05d.jpg" $X -pass 1 -passlogfile "$V/cut_2pass" -an -f mp4 /dev/null
nice -n 5 ffmpeg -hide_banner -loglevel error -y -framerate 30 -i "$SEQ/%05d.jpg" $X -pass 2 -passlogfile "$V/cut_2pass" -an -movflags +faststart "$V/cut_silent.mp4"
bash /home/user/yl/scripts/kit/sound/mux.sh "$V/cut_silent.mp4" "/home/user/monroe_work/sound/full/mix.wav" "$OUT" "$AK"
ls -la "$OUT"
