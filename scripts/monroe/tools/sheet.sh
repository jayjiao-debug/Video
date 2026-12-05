#!/bin/bash
# A CONTACT SHEET of film frames with ONE world build (a still costs about 45 s, most of it the build):
#   bash scripts/monroe/tools/sheet.sh <from> <to> <every> <out.jpg> [cols] [scale]
# Frames from..to every n, 540 wide (scale 0.5), laid out in `cols` columns (default 6) with the frame numbers.
# Through the machine-wide render queue. The frames stay in <out>_frames/ for a closer look.
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO="$(cd "$HERE/../../.." && pwd)"
cd "$REPO" || exit 2
HS="${KIT_CHROME:-/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell}"
from="$1"; to="$2"; every="$3"; out="$4"; cols="${5:-6}"; scale="${6:-0.5}"
dir="${out%.jpg}_frames"; rm -rf "$dir"; mkdir -p "$dir"
"$REPO/scripts/kit/queue/q.sh" 3000 npx remotion render src/index.ts MonroeFilm "$dir" --sequence --frames="$from-$to" --every-nth-frame="$every" \
  --scale="$scale" --image-format=jpeg --jpeg-quality=82 --concurrency=1 --gl=swangle --browser-executable=$HS --timeout=900000 --log=error ${SHEET_PROPS:+--props="$SHEET_PROPS"} || exit 1
python3 - "$dir" "$from" "$every" "$out" "$cols" <<'PY'
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
d, a, n, out, cols = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5])
fs = sorted(glob.glob(os.path.join(d, "*.jpeg")))
if not fs: sys.exit("no frames rendered")
ims = [Image.open(f).convert("RGB") for f in fs]
w, h = ims[0].size
k = min(1.0, 360 / w); tw, th = int(w * k), int(h * k)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * th), "#101010")
try: font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
except Exception: font = ImageFont.load_default()
for i, im in enumerate(ims):
    t = im.resize((tw, th), Image.LANCZOS); x, y = (i % cols) * tw, (i // cols) * th
    sheet.paste(t, (x, y)); g = ImageDraw.Draw(sheet)
    g.rectangle([x, y, x + 78, y + 28], fill="#000000"); g.text((x + 4, y + 2), str(a + i * n), fill="#ffe680", font=font)
sheet.save(out, quality=86)
print(out, sheet.size, len(ims), "frames")
PY
