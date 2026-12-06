#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the cue sheet for the kit's sound engine (scripts/kit/day/sound/build.py), written from the
picture's own beats so every sound lands on the frame it belongs to.
  make_cues.py <beats.json (beats.ts)> <stems.json (make_stems.py)> <out cues.json>

THE RULE OF THE FILM'S SOUND: her own state has NO music: only the place and what she touches. "Marilyn" has the band.
Nothing is ducked or ridden: every cue has one static gain (the owner's rule), and the band falls away by itself.

A · THE OPENING: the street's air, her heels, the man who clips her. Her hand goes to the knot and the street falls
  silent; drumsticks count her in (four clicks at 120, the last a beat before the switch) over her breath in. On the
  switch the band's first hit lands (doubled) with the big flashbulb, and the street gasps. The crowd hushes for her
  "Well... hello there" and comes back after it. The cue's next three hits fall on the end of the woman's scream, on
  the title's last character and between "Well..." and "hello there"; the full band comes in on her intro card and
  falls away BY ITSELF as the gold drains. The press: a pop for each bulb, volleys on the bursts, the crowd close,
  thumps where the camera is shoved. Out of the crowd: the crowd behind and duller, the plain street back, her heels,
  and her four notes on a piano, left unfinished, as she shrugs and goes down the stairs into the subway's rumble.
B · THE TRAIN: the doors slam behind us; the car's rattle the whole way; the man snaps his paper open; his elbow in our
  ribs; the brakes squeal into her stop, cut by the whip to the street.
C · THE STAIRS: one breath of West 44th Street, then the church door booms shut behind us and the street is gone: a
  stairwell's air, chairs and voices through the ceiling, her heels on the wooden steps. The chairs scrape again when
  the class is about to start. No music: this is her.
D · THE ROOM: a packed hall holding its breath (the room dips under our whisper). Her feet on the boards, the case
  drops. "Gi—": a chair creaks, somebody breathes out through their nose. Her breath in, and the sticks count her in:
  one, two. She stops it: nothing. Then her own low voice. The glass goes down on the table; under the scene she plays
  (we do not hear the words) her four notes come back, and the fourth, the one that does not come home, lands as she
  stops. One clap. Another. Then the whole room, to black.
E · THE STEPS: the night's air and her voice, nothing else. Far bulbs flicker; the pack is heard round the corner,
  running, nearer; her breath, the sticks: one, two; and on the switch the band's hit (doubled), the big bulb, the pack
  all round us. The cue's hits fall before and after "Eugene O'Neill."; the full band comes in as she walks on through
  them. OUR flash fires once: the band and the crowd stop dead on it (the photograph is silent), the print lands on
  the next beat. Under the closing slip her four notes, one as each line comes on, and with the pencil the note they
  were waiting for all film. The camera switches off (the series' own sound).
Levels: hits are cut to a -1.3 dBFS peak, the engine adds +6.2 dB, so a hit's peak in the mix = gain + 4.9 dBFS.
The house rule (the delivery gate, scripts/studio/gate): every line 14 to 22 dB over what plays under it, never under 10.
So the quiet rooms (the stairwell, the hall, the night street) sit about 22 dB under the voice, not lower; the band sits
where the lines spoken over it keep about 10 dB (the press's shouts and her answers carry a pinned gain in the lines file);
and the band's cue is high-passed at 120 Hz (four poles) (its walking bass was 43% of its energy under 120 Hz: a thump on a phone)."""
import json, sys
B = json.load(open(sys.argv[1])); ST = json.load(open(sys.argv[2])); FPS = B["fps"]
A, Bb, Cb, Db, Eb = B["A"], B["B"], B["C"], B["D"], B["E"]
SC = B["scenes"]

def at(f, off=0.0):
    """a frame of the film as an anchor on its own scene: [scene, "from", seconds]"""
    s = next(k for k, (a, b) in SC.items() if a <= f <= b)
    return [s, "from", round((f - SC[s][0]) / FPS + off, 4)]
secs = lambda a: SC[a[0]][0] / FPS + a[2] if a[1] == "from" else (SC[a[0]][1] + 1) / FPS + a[2]

G = {   # one static gain per cue (dB), set by measuring the stems of the built mix (check_mix.py)
    "street": -23.0, "scrum": -22.5, "scrum_far": -30.0, "subway": -20.0,
    "music": -18.5, "accent": -18.5,
    "beep": -24.0, "steps": -21.0, "thud": -17.0, "stick": -15.0, "inhale": -25.0, "bulbs": -15.3, "gasp": -19.0,
    "marquee": -18.0, "motif": -18.0,
    # B
    "train": -24.0, "doors": -14.0, "paper": -15.0, "brake": -19.0,
    # C
    "door": -13.0, "stairwell": -32.0, "upstairs": -19.0, "room_up": -19.0, "whisper": -12.0,   # (room_up, whisper: the murmur and the whisper takes are 13 dB quieter than the beds)
    # D
    "hall": -32.0, "creak": -21.0, "nose": -30.0, "glass": -24.0, "clap": -12.0, "applause": -9.0,
    # E
    "night": -32.0, "flicks": -28.0, "run": -15.0, "music_e": -20.0, "scrum_e": -25.0, "ourflash": -11.0, "off": -16.0,
}
beds = [
    {"label": "A the plain street", "clip": "amb_street", "at": at(0), "until": at(A["UNTIE"] + 18), "fade": 0.3, "fade_out": 1.0, "gain": G["street"]},
    {"label": "A the crowd, close", "clip": "amb_scrum", "at": at(A["GOLD"] + 14), "until": at(A["a08"] - 6), "fade": 2.2, "fade_out": 0.6, "gain": G["scrum"]},
    {"label": "A the crowd again, after she has spoken", "clip": "amb_scrum", "at": at(A["e08"] - 2), "until": at(A["OUT"] + 14), "fade": 0.5, "fade_out": 0.7, "gain": G["scrum"]},
    {"label": "A the crowd, behind us", "clip": "amb_scrum", "at": at(A["OUT"] - 6), "until": ["A", "to", 0.0], "fade": 0.7, "fade_out": 2.5, "gain": G["scrum_far"], "lp": [1400]},
    {"label": "A the plain street again", "clip": "amb_street", "at": at(A["DRAIN0"]), "until": ["A", "to", 0.0], "fade": 1.2, "fade_out": 0.4, "gain": G["street"]},
    {"label": "A-B the subway comes up the stairs", "clip": "amb_subway", "at": ["A", "to", -2.6], "until": ["A", "to", 2.0], "fade": 2.4, "fade_out": 1.8, "gain": G["subway"]},
    # B
    {"label": "B the car rattles", "clip": "amb_train", "at": ["B", "from", 0.0], "until": ["B", "to", 0.0], "fade": 0.3, "fade_out": 0.06, "gain": G["train"]},
    # (round 1 note 8) her lines, whispered over and over at the strap: from the doors until she sees us; and again,
    # softly, while we ask who she is going to see (she has turned back to the window); never over her own lines
    {"label": "B her lines, whispered over and over (round 1 note 8)", "clip": "vo_whisper", "group": "sfx", "loop": True, "at": at(Bb["DOORS"] + 6), "until": at(Bb["SEES"] + 2), "fade": 0.3, "fade_out": 0.2, "gain": G["whisper"]},
    {"label": "B ...and softly again under our question", "clip": "vo_whisper", "group": "sfx", "loop": True, "in": 3.0, "at": at(Bb["e01"] + 6), "until": at(Bb["e02"] + 8), "fade": 0.4, "fade_out": 0.3, "gain": G["whisper"] - 9},
    # C
    {"label": "C West 44th Street, one breath of it", "clip": "amb_street", "at": ["C", "from", 0.0], "until": at(Cb["INSIDE"], 0.1), "fade": 0.05, "fade_out": 0.15, "gain": G["street"]},
    {"label": "C the stairwell's air", "clip": "amb_hall", "at": at(Cb["INSIDE"]), "until": ["C", "to", 0.0], "fade": 0.5, "fade_out": 0.3, "gain": G["stairwell"], "lp": [1500]},
    # (round 1 note 14) the door upstairs opens on the room: its noise comes down the stairs while the name is called;
    # the door swings to and stays ajar (the room thin behind it); at the end she goes up into it
    {"label": "C the room upstairs, through the open door", "clip": "amb_murmur", "loop": True, "at": at(Cb["DOOR"]), "until": at(Cb["c07b"] - 2), "fade": 0.45, "fade_out": 0.12, "gain": G["room_up"] + 12, "lp": [1800]},
    {"label": "C ...it quietens for the name", "clip": "amb_murmur", "loop": True, "in": 1.2, "at": at(Cb["c07b"] - 3), "until": at(Cb["SHUT"] + 3), "fade": 0.12, "fade_out": 0.25, "gain": G["room_up"] - 4, "lp": [1800]},
    {"label": "C the room upstairs, the door ajar", "clip": "amb_murmur", "loop": True, "in": 1.7, "at": at(Cb["SHUT"]), "until": at(Cb["GOUP"]), "fade": 0.15, "fade_out": 0.5, "gain": G["room_up"] - 9, "lp": [900]},
    {"label": "C the room upstairs: she goes up into it", "clip": "amb_murmur", "loop": True, "in": 0.6, "at": at(Cb["GOUP"]), "until": ["C", "to", 0.0], "fade": 0.6, "fade_out": 0.1, "gain": G["room_up"] + 5, "lp": [2600]},
    # D
    {"label": "D a packed hall, holding its breath", "clip": "amb_hall", "at": ["D", "from", 0.0], "until": ["D", "to", 0.0], "fade": 0.4, "fade_out": 0.25, "gain": G["hall"]},
    # E
    {"label": "E the night street", "clip": "amb_night", "at": ["E", "from", 0.0], "until": at(Eb["GOLD"], 0.3), "fade": 0.6, "fade_out": 0.4, "gain": G["night"]},
    {"label": "E the pack, round the corner", "clip": "amb_scrum", "at": at(Eb["COMES"]), "until": at(Eb["GOLD"], 0.2), "fade": 3.0, "fade_out": 0.3, "gain": G["scrum_far"], "lp": [1400]},
    {"label": "E the pack, coming up the street", "clip": "amb_scrum", "at": at(Eb["TURNBACK"]), "until": at(Eb["GOLD"], 0.2), "fade": round((Eb["HERE"] - Eb["TURNBACK"]) / FPS, 3), "fade_out": 0.3, "gain": G["scrum_e"] - 1},
    {"label": "E the pack, all round us", "clip": "amb_scrum", "at": at(Eb["GOLD"], -0.1), "until": at(Eb["PASS"] + 12), "fade": 0.35, "fade_out": 0.9, "gain": G["scrum_e"]},
    {"label": "E the pack, behind us: it has gone on with her", "clip": "amb_scrum", "at": at(Eb["PASS"] - 10), "until": at(Eb["FLASH"]), "fade": 0.9, "fade_out": 0.03, "gain": G["scrum_far"], "lp": [1400]},
]
hits = [
    {"label": "REC beep", "clip": "sfx_rec_beep", "at": ["A", "from", 0.033], "gain": G["beep"]},
    {"label": "A her heels", "clip": "stem_steps", "at": at(ST["stem_steps"]["from"]), "gain": G["steps"]},
    {"label": "A the man clips her shoulder", "clip": "sfx_thud", "at": at(A["BUMP"]), "sync": 0.085, "gain": G["thud"] - 3},
    {"label": "A her breath in", "clip": "sfx_inhale", "at": at(A["BREATH"]), "gain": G["inhale"]},
    {"label": "A the band's cue: hit on the switch, full band on her card", "clip": "mus_gold", "at": at(A["GOLD"]), "sync": 0.02, "gain": G["music"], "hp": [120, 4]},
    {"label": "A the switch: the band's first hit, doubled", "clip": "mus_hit", "at": at(A["GOLD"]), "sync": 0.02, "gain": G["accent"], "hp": [120, 4]},
    {"label": "A the press's bulbs", "clip": "stem_bulbs", "at": at(ST["stem_bulbs"]["from"]), "gain": G["bulbs"]},
    {"label": "A the street gasps", "clip": "sfx_gasp", "at": at(A["GOLD"] + 8), "sync": 0.15, "gain": G["gasp"]},
    {"label": "A the title lights up", "clip": "stem_marquee", "at": at(ST["stem_marquee"]["from"]), "gain": G["marquee"]},
    {"label": "A a fan shoves past her", "clip": "sfx_thud", "at": at(A["FAN"]), "sync": 0.085, "gain": G["thud"] - 2, "rate": 1.12},
    {"label": "A her four notes, unfinished", "clip": "stem_motif", "at": at(ST["stem_motif"]["from"]), "gain": G["motif"] - 4},   # (-4: since round 1 they play under our "借过！借过一下！")
    # ------------------------------------------------------------------------------------------------ B · the train
    {"label": "B the doors slam behind us", "clip": "sfx_traindoors", "at": at(Bb["DOORS"]), "sync": 0.57, "gain": G["doors"]},
    {"label": "B he snaps his paper open", "clip": "sfx_paper", "at": at(Bb["SNAP"]), "sync": 0.087, "gain": G["paper"]},
    {"label": "B his elbow in our ribs", "clip": "sfx_thud", "at": at(Bb["NUDGE"]), "sync": 0.085, "gain": G["thud"] - 5, "rate": 1.2},
    {"label": "B the brakes: her stop", "clip": "sfx_trainstop", "at": at(Bb["BRAKE"]), "len": round((SC["B"][1] + 1 - Bb["BRAKE"]) / FPS, 3), "fade_out": 0.06, "gain": G["brake"]},
    # ------------------------------------------------------------------------------------------------ C · the stairs
    {"label": "C the church door booms shut behind us", "clip": "sfx_door", "at": at(Cb["INSIDE"]), "sync": 0.26, "gain": G["door"]},
    {"label": "C chairs and voices through the ceiling", "clip": "sfx_chairs", "at": at(Cb["INSIDE"] + 44), "sync": 0.15, "gain": G["upstairs"] - 6},
    {"label": "C her heels on the stairs", "clip": "stem_steps_c", "at": at(ST["stem_steps_c"]["from"]), "gain": G["steps"]},
    {"label": "C the chairs scrape upstairs: it is about to start", "clip": "sfx_chairs", "at": at(Cb["SCRAPE"]), "sync": 0.15, "gain": G["upstairs"]},
    {"label": "C the door upstairs opens", "clip": "sfx_creak", "at": at(Cb["DOOR"] - 3), "gain": G["creak"] - 2, "lp": [2400], "rate": 0.86},
    {"label": "C the door upstairs swings to", "clip": "sfx_door", "at": at(Cb["SHUT"]), "sync": 0.26, "gain": G["door"] - 15, "lp": [900], "rate": 1.25},
    # ------------------------------------------------------------------------------------------------ D · the room
    {"label": "D her feet on the boards", "clip": "stem_steps_d", "at": at(ST["stem_steps_d"]["from"]), "gain": G["steps"] - 1},
    {"label": "D the case drops", "clip": "sfx_thud", "at": at(Db["THUD"]), "sync": 0.085, "gain": G["thud"] + 2, "rate": 0.72},
    {"label": "D a chair creaks", "clip": "sfx_creak", "at": at(Db["CREAK"]), "gain": G["creak"]},
    {"label": "D somebody breathes out through their nose", "clip": "sfx_exhale", "at": at(Db["NOSE"]), "gain": G["nose"]},
    {"label": "D her breath in", "clip": "sfx_inhale", "at": at(Db["BEGIN"]), "gain": G["inhale"]},
    {"label": "D count-in 1", "clip": "sfx_stick_a", "at": at(Db["ONE"]), "sync": 0.012, "gain": G["stick"] - 1.0},
    {"label": "D count-in 2", "clip": "sfx_stick_b", "at": at(Db["TWO"]), "sync": 0.012, "gain": G["stick"] - 0.5},
    {"label": "D the chair takes her weight", "clip": "sfx_creak", "at": at(Db["SITS"] + 5), "gain": G["creak"] - 5, "rate": 1.18},
    {"label": "D the glass goes down", "clip": "sfx_tick", "at": at(Db["DOWN"]), "sync": 0.029, "gain": G["glass"], "rate": 0.62},
    {"label": "D her four notes, under the scene she plays", "clip": "stem_motif_d", "at": at(ST["stem_motif_d"]["from"]), "gain": G["motif"] - 3},
    {"label": "D one clap", "clip": "sfx_clap_a", "at": at(Db["CLAP1"]), "sync": 0.031, "gain": G["clap"]},
    {"label": "D another", "clip": "sfx_clap_b", "at": at(Db["CLAP2"]), "sync": 0.026, "gain": G["clap"] + 1},
    {"label": "D then the whole room", "clip": "sfx_applause", "at": at(Db["ROOM"]), "len": round((Db["BLACK"] - Db["ROOM"]) / FPS + 0.2, 3), "fade_out": 0.45, "gain": G["applause"]},
    # ------------------------------------------------------------------------------------------------ E · the steps
    {"label": "E white light at the end of the street", "clip": "stem_flicks", "at": at(ST["stem_flicks"]["from"]), "gain": G["flicks"]},
    {"label": "E the pack's bulbs", "clip": "stem_bulbs_e", "at": at(ST["stem_bulbs_e"]["from"]), "gain": G["bulbs"]},
    {"label": "E the pack runs up the street", "clip": "stem_run", "at": at(ST["stem_run"]["from"]), "gain": G["run"]},
    {"label": "E her breath in", "clip": "sfx_inhale", "at": at(Eb["BREATH"]), "gain": G["inhale"]},
    {"label": "E count-in 1", "clip": "sfx_stick_a", "at": at(Eb["ONE"]), "sync": 0.012, "gain": G["stick"]},
    {"label": "E count-in 2", "clip": "sfx_stick_b", "at": at(Eb["TWO"]), "sync": 0.012, "gain": G["stick"] + 1.0},
    {"label": "E the band's cue, the whole of it until our flash", "clip": "mus_gold", "at": at(Eb["GOLD"]), "sync": 0.02, "len": round((Eb["FLASH"] - Eb["GOLD"]) / FPS + 0.02, 3), "fade_out": 0.03, "gain": G["music_e"], "hp": [120, 4]},
    {"label": "E the switch: the band's first hit, doubled", "clip": "mus_hit", "at": at(Eb["GOLD"]), "sync": 0.02, "gain": G["music_e"], "hp": [120, 4]},
    {"label": "E OUR flash: the bulb", "clip": "sfx_pop", "at": at(Eb["FLASH"]), "sync": 0.036, "gain": G["ourflash"], "rate": 0.72},
    {"label": "E OUR flash: its crack", "clip": "sfx_pop", "at": at(Eb["FLASH"]), "sync": 0.036, "gain": G["ourflash"] - 5},
    {"label": "E the print lands", "clip": "sfx_paper", "at": at(Eb["PRINT"]), "sync": 0.087, "gain": G["paper"] - 9, "rate": 1.25},
    {"label": "E her four notes, and the one they were waiting for", "clip": "stem_motif_e", "at": at(ST["stem_motif_e"]["from"]), "gain": G["motif"]},
    {"label": "E the camera switches off", "clip": "sfx_poweroff", "at": at(Eb["OFF"]), "len": round((SC["E"][1] + 1 - Eb["OFF"]) / FPS - 0.02, 3), "fade_out": 0.1, "gain": G["off"]},
]
for i, f in enumerate(A["COUNT"]):
    hits.append({"label": f"A count-in {i + 1}", "clip": ("sfx_stick_a", "sfx_stick_b", "sfx_stick_c", "sfx_stick_a")[i], "at": at(f), "sync": 0.012, "gain": G["stick"] + (0, -1.5, -0.5, 1.0)[i]})
for i, f in enumerate([f for f in A["SHOVES"] if f not in A["JOSTLE"]]):
    hits.append({"label": f"A the pack shoves the camera {i + 1}", "clip": "sfx_thud", "at": at(f), "sync": 0.085, "gain": G["thud"] - 3 + (0, -2, -1)[i % 3], "rate": (0.9, 1.0, 0.84)[i % 3]})   # (-3: A09 is spoken over them; the house rule, never under 10 dB)
# (round 1 note 5) we push through the crowd after her: four shoulders in our way
for i, f in enumerate(A["JOSTLE"]):
    hits.append({"label": f"A the crowd, in our way {i + 1}", "clip": "sfx_thud", "at": at(f), "sync": 0.085, "gain": G["thud"] - 8 + (0, -1.5, -0.5, -2)[i % 4], "rate": (1.05, 0.95, 1.12, 0.9)[i % 4], "lp": [2600]})
hits.sort(key=lambda h: secs(h["at"]))
json.dump({"note": "采访玛丽莲·梦露的一天, the whole film. Written by make_cues.py from the picture's beats; do not edit by hand.",
           "whisper_dip": {"db": -6, "ramp": 0.2},
           "cards": {"clip": "sfx_none", "gain": -60.0}, "beds": beds, "hits": hits}, open(sys.argv[3], "w"), indent=1, ensure_ascii=False)
print(f"make_cues: {len(beds)} beds, {len(hits)} hits")
