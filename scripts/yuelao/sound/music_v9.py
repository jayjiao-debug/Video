#!/usr/bin/env python3
"""采访月老的一天 v9: the music request for the voice farm (run yuelao-music-v9; usage: music_v9.py <id> <public key.pem>... > request.json) (the owner on v8: "the music feels too linear. Use new, fitting
music per set and scene"): five compositions, one per set, each in sections cut to its scenes' frames (music_v2_5 keeps
every chunk's length exactly). Sealed for the Mac studio and the cloud workspace."""
import json, sys
FPS = 30
NEG = ["vocals", "lyrics", "singing", "choir", "humming", "spoken words", "whistling"]
def ms(f0, f1): return int(round((f1 - f0) * 1000 / FPS))
def ch(label, f0, f1, pos, neg=()):
    return {"text": f"[{label}]", "duration_ms": ms(f0, f1), "positive_styles": ["instrumental"] + pos, "negative_styles": NEG + list(neg), "context_adherence": "high"}
HEAVEN = ["traditional Chinese instruments", "guzheng", "dizi bamboo flute", "pipa", "light woodblock"]
PIECES = {
  # A + B: the Marriage Bureau in heaven, review day (from 0.6 s before his first line to the whip into C)
  "mus_ab": [
    ch("Tangled up", 21, 280, HEAVEN + ["mischievous tiptoeing pizzicato strings", "comic suspense", "a god caught in a tangle of red threads", "staccato", "playful", "104 BPM", "D major pentatonic"], ["heavy drums", "dark", "epic"]),
    ch("Title theme", 280, 637, HEAVEN + ["bright catchy main theme on dizi", "bouncy", "fawning and eager comedy", "Chinese variety show title music", "light hand drums", "104 BPM", "D major pentatonic", "lands on a confident accent at the end"], ["heavy drums", "rock", "EDM", "dark"]),
    ch("Busy bureau", 637, 1110, HEAVEN + ["busy office groove", "abacus-like clicking percussion", "the theme played fast and frantic", "overworked", "comic", "112 BPM", "D major pentatonic"], ["heavy drums", "rock", "EDM", "dark"]),
    ch("Deadline", 1110, 1523, HEAVEN + ["worried comic tension", "a ticking woodblock clock", "low pizzicato", "B minor", "the deadline is midnight", "nervous", "112 BPM", "ends abruptly"], ["heavy drums", "horror", "epic orchestra"]),
  ],
  # C + D: his famous old cases (the legends) and the morning running away, then the order from his temple
  "mus_cd": [
    ch("Storybook of legends", 1523, 2380, HEAVEN + ["proud storybook showcase", "flowing dizi melody over guzheng arpeggios", "small chimes", "whimsical and grand in a comic way", "like turning the pages of old legends", "92 BPM", "G major pentatonic"], ["heavy drums", "rock", "EDM", "dark"]),
    ch("Deflated", 2380, 2654, ["guzheng", "erhu", "deflated and sheepish", "slow sighing erhu phrase", "sparse", "a clock ticking as the morning drifts away", "72 BPM", "E minor"], ["drums", "epic", "horror"]),
    ch("A mother's prayer", 2654, 2990, ["erhu", "soft guzheng", "temple bell at the start", "incense smoke", "tender and earnest", "a mother praying for her daughter", "warm and a little sad", "76 BPM", "A minor"], ["drums", "epic", "horror", "dark"]),
    ch("Off we go", 2990, 3182, HEAVEN + ["determined", "the theme returns quick and resolute", "rising run", "building momentum", "120 BPM", "D major pentatonic", "ends on a sudden rising swoosh"], ["heavy drums", "rock", "EDM"]),
  ],
  # E + F: the mortal world by day: her office, the left swipes, the afternoon flying by, the noodle shop blind date
  "mus_ef": [
    ch("Invisible in the office", 3182, 3590, ["modern city office", "soft lo-fi beat", "plucky synth", "a guzheng motif sneaking in", "tiptoeing invisible gods", "curious", "96 BPM", "F major"], ["vocals", "heavy bass", "aggressive", "dark"]),
    ch("Left swipes", 3590, 3922, ["lo-fi beat", "plucky synth", "guzheng", "comic disaster", "sharp staccato snaps", "the beat stumbles", "panicky", "then a sheepish deflated ending", "96 BPM"], ["heavy bass", "aggressive", "dark", "horror"]),
    ch("Blind date at the noodle shop", 3922, 4380, ["awkward light bossa nova", "pipa and nylon guitar", "brushed drums", "polite and stiff", "comic awkward pauses", "opens with a quick run as the afternoon flies by", "100 BPM", "C major"], ["heavy drums", "rock", "romantic strings", "dark"]),
    ch("Not fated yet", 4380, 4496, ["erhu", "pipa", "deflating comic descending phrase", "sparse", "sad trombone feeling on Chinese instruments", "70 BPM"], ["drums", "epic", "horror"]),
  ],
  # G: 22:00 on the pavement under her tower: the lost thread, the delivery behind his back, 完了, the moon
  "mus_g": [
    ch("Where is my thread", 4496, 4680, ["night", "quiet plucked strings", "guzheng harmonics", "nervous tiptoe", "frantic but hushed", "84 BPM", "D minor"], ["drums", "epic", "horror", "loud"]),
    ch("You again", 4680, 4815, ["night", "a gentle celesta music box motif", "soft guzheng", "a small warm hint of romance", "light", "84 BPM", "D major"], ["drums", "epic", "loud"]),
    ch("Done for", 4815, 4955, ["night", "solo guzheng", "slow sinking phrase", "lonely", "the moon", "a last held low note that fades to silence", "60 BPM", "D minor"], ["drums", "strings swell", "epic", "loud"]),
  ],
  # I + J: the old thread found and turned gold, the two of them, 成了, 缘分已到, her own thread, the camera switching off
  "mus_ij": [
    ch("The old thread", 5598, 5940, ["hushed wonder", "soft celesta", "guzheng harmonics", "gentle strings entering", "tender and magical", "starts very quietly from silence", "70 BPM", "D major"], ["drums", "loud", "epic", "dark"]),
    ch("Love theme", 5940, 6160, ["warm gentle love theme", "dizi melody", "guzheng", "soft strings", "hopeful", "an extra egg in the noodles", "84 BPM", "D major"], ["heavy drums", "epic", "dark"]),
    ch("It worked", 6160, 6340, HEAVEN + ["joyful burst", "the main theme triumphant and comic", "full ensemble", "festive drums and cymbals", "celebration", "104 BPM", "D major pentatonic"], ["rock", "EDM", "dark"]),
    ch("Ahem", 6340, 6507, HEAVEN + ["light and wry", "playful", "a sheepish little coda", "pizzicato", "104 BPM", "D major pentatonic"], ["heavy drums", "dark"]),
    ch("Your thread", 6507, 6894, ["warm tender final statement of the theme", "guzheng and dizi", "soft strings", "gentle", "heartfelt", "resolving to a final held chord over the last three seconds", "80 BPM", "D major"], ["heavy drums", "epic", "dark"]),
  ],
}
keys = [open(p).read() for p in sys.argv[2:]]
req = {"id": sys.argv[1], "own_branch": True, "seal_rsa": keys, "tag": True, "settle": 300,
       "items": [{"type": "music", "name": n, "model": "music_v2_5", "format": "mp3_48000_192", "plan": {"chunks": c}} for n, c in PIECES.items()]}
json.dump(req, sys.stdout, ensure_ascii=False, indent=1)
tot = sum(c["duration_ms"] for v in PIECES.values() for c in v) / 1000
print(f"\n# total {tot:.1f} s, about {tot / 60 * 820:.0f} credits", file=sys.stderr)
for n, c in PIECES.items(): print(n, [x["duration_ms"] for x in c], file=sys.stderr)
