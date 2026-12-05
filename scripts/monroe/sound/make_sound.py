#!/usr/bin/env python3
"""采访玛丽莲·梦露的一天: the three clips made in code. Everything else you hear is recorded (ElevenLabs: el.json, make_el.py).
  make_sound.py <clips dir>
  sfx_rec_beep  the camera's own REC beep, the series' sound (1320 Hz, 0.12 s, as in every 采访XX的一天 film)
  sfx_none      0.1 s of silence: the kit's build.py lays a clip where each card appears; this film's cards get their
                sound by hand (make_cues.py: the band comes in on her intro card, her notes come on with the closing slip)
  sfx_poweroff  the camera switches off, the series' sound (the kit's make_poweroff.py, as in Newton: the tube's collapse
                starts a frame after the click, the last dot is gone 16 frames after it: hud/ending.tsx PowerOff)"""
import os, subprocess, sys
import numpy as np
SR = 48000

def save_mp3(y, f):
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "libmp3lame", "-b:a", "256k", f],
                   input=np.clip(y, -1, 1).astype(np.float32).tobytes(), check=True)

def beep():
    n = int(0.12 * SR); t = np.arange(n) / SR
    return 0.89 * np.sin(2 * np.pi * 1320 * t) * np.minimum(1, np.minimum(t, 0.12 - t) / 0.01)

if __name__ == "__main__":
    d = sys.argv[1]; os.makedirs(d, exist_ok=True)
    save_mp3(beep(), os.path.join(d, "sfx_rec_beep.mp3")); save_mp3(np.zeros(int(0.1 * SR)), os.path.join(d, "sfx_none.mp3"))
    subprocess.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../kit/day/sound/make_poweroff.py"), "0.033", "0.533", os.path.join(d, "sfx_poweroff.mp3")], check=True)
    print("make_sound: sfx_rec_beep, sfx_none, sfx_poweroff in", d)
