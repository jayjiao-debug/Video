#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the cue sheet for the kit's sound engine (scripts/kit/day/sound/build.py), written from the
picture's own beats so every sound lands on the frame it belongs to.
  make_cues.py <beats.json (beats.ts)> <stems.json (make_stems.py)> <out cues.json>

THE OPENING (scene A), what is heard and why:
  her own state has NO music: the street's air, her heels, the man who clips her. Her hand goes to the knot and the
  street falls silent; drumsticks count her in (four clicks at 120, the last a beat before the switch) over her breath in.
  On the switch the band's first hit lands (doubled: the same recording laid twice for its first half second) with the big
  flashbulb, and the street gasps. The crowd hushes for her "Well... hello there" and comes back after it. The cue's next three
  hits fall on the end of the woman's scream, on the title's last character and between "Well..." and "hello there";
  the full band comes in on her intro card and falls away BY ITSELF as the gold drains (nothing is ducked or ridden:
  every cue has one static gain). The press: a pop for each bulb, volleys on the bursts, the crowd close, thumps where
  the camera is shoved. Out of the crowd: the crowd behind and duller, the plain street back, her heels, and her four
  notes on a piano, left unfinished, as she shrugs and goes down the stairs into the subway's rumble.
Levels: hits are cut to a -1.3 dBFS peak, the engine adds +6.2 dB, so a hit's peak in the mix = gain + 4.9 dBFS."""
import json, sys
B = json.load(open(sys.argv[1])); ST = json.load(open(sys.argv[2])); A = B["A"]; FPS = B["fps"]
at = lambda f, off=0.0: ["A", "from", round((f - B["scenes"]["A"][0]) / FPS + off, 4)]

G = {   # one static gain per cue (dB), set by measuring the stems of the built mix (check_mix.py)
    "street": -23.0, "scrum": -21.0, "scrum_far": -30.0, "subway": -20.0,
    "music": -17.0, "accent": -17.0,
    "beep": -24.0, "steps": -21.0, "thud": -17.0, "stick": -15.0, "inhale": -22.0, "bulbs": -15.3, "gasp": -19.0,
    "marquee": -18.0, "motif": -17.0,
}
beds = [
    {"label": "A the plain street", "clip": "amb_street", "at": at(0), "until": at(A["UNTIE"] + 18), "fade": 0.3, "fade_out": 1.0, "gain": G["street"]},
    {"label": "A the crowd, close", "clip": "amb_scrum", "at": at(A["GOLD"] + 14), "until": at(A["a08"] - 6), "fade": 2.2, "fade_out": 0.6, "gain": G["scrum"]},
    {"label": "A the crowd again, after she has spoken", "clip": "amb_scrum", "at": at(A["e08"] - 2), "until": at(A["OUT"] + 14), "fade": 0.5, "fade_out": 0.7, "gain": G["scrum"]},
    {"label": "A the crowd, behind us", "clip": "amb_scrum", "at": at(A["OUT"] - 6), "until": ["A", "to", 0.0], "fade": 0.7, "fade_out": 2.5, "gain": G["scrum_far"], "lp": [1400]},
    {"label": "A the plain street again", "clip": "amb_street", "at": at(A["DRAIN0"]), "until": ["A", "to", 0.0], "fade": 1.2, "fade_out": 0.4, "gain": G["street"]},
    {"label": "A-B the subway comes up the stairs", "clip": "amb_subway", "at": ["A", "to", -2.6], "until": ["A", "to", 2.0], "fade": 2.4, "fade_out": 1.8, "gain": G["subway"]},
]
hits = [
    {"label": "REC beep", "clip": "sfx_rec_beep", "at": ["A", "from", 0.033], "gain": G["beep"]},
    {"label": "A her heels", "clip": "stem_steps", "at": at(ST["stem_steps"]["from"]), "gain": G["steps"]},
    {"label": "A the man clips her shoulder", "clip": "sfx_thud", "at": at(A["BUMP"]), "sync": 0.085, "gain": G["thud"] - 3},
    {"label": "A her breath in", "clip": "sfx_inhale", "at": at(A["BREATH"]), "gain": G["inhale"]},
    {"label": "A the band's cue: hit on the switch, full band on her card", "clip": "mus_gold", "at": at(A["GOLD"]), "sync": 0.02, "gain": G["music"], "hp": [120, 2]},
    {"label": "A the switch: the band's first hit, doubled", "clip": "mus_hit", "at": at(A["GOLD"]), "sync": 0.02, "gain": G["accent"], "hp": [120, 2]},
    {"label": "A the press's bulbs", "clip": "stem_bulbs", "at": at(ST["stem_bulbs"]["from"]), "gain": G["bulbs"]},
    {"label": "A the street gasps", "clip": "sfx_gasp", "at": at(A["GOLD"] + 8), "sync": 0.15, "gain": G["gasp"]},
    {"label": "A the title lights up", "clip": "stem_marquee", "at": at(ST["stem_marquee"]["from"]), "gain": G["marquee"]},
    {"label": "A a fan shoves past her", "clip": "sfx_thud", "at": at(A["FAN"]), "sync": 0.085, "gain": G["thud"] - 2, "rate": 1.12},
    {"label": "A her four notes, unfinished", "clip": "stem_motif", "at": at(ST["stem_motif"]["from"]), "gain": G["motif"]},
]
for i, f in enumerate(A["COUNT"]):
    hits.append({"label": f"A count-in {i + 1}", "clip": ("sfx_stick_a", "sfx_stick_b", "sfx_stick_c", "sfx_stick_a")[i], "at": at(f), "sync": 0.012, "gain": G["stick"] + (0, -1.5, -0.5, 1.0)[i]})
for i, f in enumerate(A["SHOVES"]):
    hits.append({"label": f"A the pack shoves the camera {i + 1}", "clip": "sfx_thud", "at": at(f), "sync": 0.085, "gain": G["thud"] + (0, -2, -1)[i], "rate": (0.9, 1.0, 0.84)[i]})
hits.sort(key=lambda h: h["at"][2] if h["at"][1] == "from" else 1e9)
json.dump({"note": "采访玛丽莲·梦露的一天, the opening (scene A). Written by make_cues.py from the picture's beats; do not edit by hand.",
           "cards": {"clip": "sfx_none", "gain": -60.0}, "beds": beds, "hits": hits}, open(sys.argv[3], "w"), indent=1, ensure_ascii=False)
print(f"make_cues: {len(beds)} beds, {len(hits)} hits")
