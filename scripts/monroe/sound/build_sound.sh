#!/bin/bash
# 采访玛丽莲·梦露的一天: the whole sound mix from the repo and the voice farm's branches, anywhere (the Mac studio included).
#   bash scripts/monroe/sound/build_sound.sh <work dir> <out mix.wav>        (run from a clone of jayjiao-debug/video)
# 1. the 61 voice lines: the takes takes.json names, fetched from the farm's public branches (MONROE_FETCH=--gh in the
#    cloud workspace), trimmed and laid by the kit's assemble.py; STOPS if the result is out of step with
#    scripts/monroe/voice/timing_ref.json (the timing voice.ts / captions.ts and the shots' beats were made from)
# 2. the picture's own beats (beats.ts -> beats.json): every sound is placed on a frame the shots define
# 3. the music, room tones and effects recorded with ElevenLabs (the owner's rule, 28 Nov: "sound generate using Eleven
#    labs"): make_el.py fetches the farm's SEALED run el.json names, opens it with the private key $MONROE_SOUND_KEY
#    (default ~/Claude/keys/yuelao_sound.pem, the Mac studio's key) and cuts the clips; make_stems.py lays the dense
#    sounds (her heels, the press's bulbs, the marquee, her four notes) as one clip each; make_cues.py writes the cue
#    sheet. Made in code: only the camera's REC beep (make_sound.py)
# 4. the voice ridden against the bed by clip gain (voice_ride.py; the music is never touched), then the kit's build.py:
#    mono 48 kHz, true peak under -1.8 dBTP
# Needs python3 with numpy, ffmpeg, openssl, git, node (npx tsx). Writes only under <work dir> and <out mix.wav>.
set -euo pipefail
W=$1; OUT=$2
mkdir -p "$W"
python3 scripts/monroe/voice/fetch_takes.py "$W/takes" ${MONROE_FETCH:-}
python3 scripts/monroe/voice/prep_lines.py "$W/takes" "$W/prep"
python3 scripts/kit/day/voice/assemble.py --film monroe "$W/prep/lines" "$W/voice" "$W/prep/line_cuts.json"
python3 - "$W/voice/voice_timing.json" scripts/monroe/voice/timing_ref.json <<'PY'
import json, sys
t = json.load(open(sys.argv[1])); r = json.load(open(sys.argv[2]))
got = [[l["id"], l["start"], l["end"]] for l in t["lines"]]
bad = [(a, b) for a, b in zip(got, r["lines"]) if a[0] != b[0] or abs(a[1] - b[1]) > 0.0005 or abs(a[2] - b[2]) > 0.0005]
if bad or len(got) != len(r["lines"]) or t["frames"] != r["frames"]:
    sys.exit("build_sound: the rebuilt voice is out of step with timing_ref.json: %s" % (bad[:3] or "line count / frames"))
print("build_sound: voice timing matches the picture (%d lines, %d frames)" % (len(got), t["frames"]))
PY
npx tsx scripts/monroe/sound/beats.ts > "$W/beats.json"
python3 scripts/monroe/sound/make_sound.py "$W/clips"
python3 scripts/monroe/sound/make_el.py fetch scripts/monroe/sound/el.json "$W/el/sealed"
python3 scripts/monroe/sound/make_el.py open scripts/monroe/sound/el.json "$W/el/sealed" "$W/el/opened"
python3 scripts/monroe/sound/make_el.py clips scripts/monroe/sound/el.json "$W/el/opened" "$W/clips"
# (round 1 notes 8 and 14) the takes that are not lines: her whispered lines on the train, the room upstairs
for x in "whisper vo_whisper" "murmur amb_murmur"; do set -- $x; ffmpeg -v error -y -i "$W/prep/extra/$1.wav" -ar 48000 -ac 1 -c:a libmp3lame -b:a 192k "$W/clips/$2.mp3"; done
python3 scripts/monroe/sound/make_stems.py "$W/beats.json" "$W/clips"
python3 scripts/monroe/sound/make_cues.py "$W/beats.json" "$W/clips/stems.json" "$W/cues.json"
B="python3 scripts/kit/day/sound/build.py --film monroe --work $W --timing $W/voice/voice_timing.json --clips $W/clips --cues $W/cues.json"
python3 scripts/monroe/sound/upstairs.py "$W/voice/voice_48k.wav" "$W/voice/voice_timing.json" "$W/voice/voice_48k_up.wav"
$B --voice "$W/voice/voice_48k_up.wav" --only music,amb,sfx --nolimit --out "$W/bed.wav"
python3 scripts/monroe/sound/voice_ride.py "$W/voice/voice_48k_up.wav" "$W/bed.wav" "$W/voice/voice_48k_ride.wav"
$B --voice "$W/voice/voice_48k_ride.wav" --out "$OUT"
