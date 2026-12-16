"""Build the 20 s soundtrack + per-frame mouth data.

Usage: python audio.py <project_dir>
Reads voice/v_*.wav and timeline.json, writes audio/mix.wav and mouth.json.
All SFX and music are synthesized here (no samples).
"""
import json
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
FPS = 30
DUR = 20.0
N = int(SR * DUR)
rng = np.random.default_rng(7)


def read_wav(path):
    with wave.open(str(path)) as w:
        raw = w.readframes(w.getnframes())
        data = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768
        if w.getnchannels() == 2:
            data = data.reshape(-1, 2).mean(axis=1)
        return data


def write_wav(path, stereo):
    pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
    with wave.open(str(path), "w") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def place(track, sig, t, gain=1.0):
    i = int(t * SR)
    end = min(N, i + len(sig))
    if end > i:
        track[i:end] += sig[: end - i] * gain


def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)


def lowpass(x, cutoff):
    alpha = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc = (1 - alpha) * v + alpha * acc
        y[i] = acc
    return y


def bandpass(x, lo, hi):
    return lowpass(x, hi) - lowpass(x, lo)


# ---------------- SFX ----------------
def gavel():
    n = int(0.45 * SR)
    t = np.arange(n) / SR
    knock = np.sin(2 * np.pi * 190 * t) * env(n, 0.001, 0.06)
    knock += 0.6 * np.sin(2 * np.pi * 420 * t) * env(n, 0.001, 0.03)
    click = rng.standard_normal(n) * env(n, 0.0005, 0.008)
    room = lowpass(rng.standard_normal(n), 900) * env(n, 0.01, 0.18) * 0.4
    return (knock + click * 0.8 + room) * 0.9


def whoosh(length=0.35, rising=True):
    n = int(length * SR)
    noise = rng.standard_normal(n)
    shape = np.sin(np.linspace(0, np.pi, n)) ** 2
    lo = lowpass(noise, 2500 if rising else 1200)
    hi = lowpass(noise, 300)
    mix = np.where(np.linspace(0, 1, n) < 0.5, lo, lo - hi * 0.5)
    return mix * shape * 0.7


def growl(length=1.6):
    n = int(length * SR)
    t = np.arange(n) / SR
    wob = 1 + 0.5 * np.sin(2 * np.pi * 23 * t)
    body = lowpass(rng.standard_normal(n), 220) * wob * 3
    shape = np.minimum(1, t / 0.4) * np.minimum(1, (length - t) / 0.3)
    return body * shape * 0.8


def roar(length=1.3):
    n = int(length * SR)
    t = np.arange(n) / SR
    f = 95 - 25 * t
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    rough = bandpass(rng.standard_normal(n), 200, 2600) * 2.5
    shape = np.minimum(1, t / 0.05) * np.exp(-t / 0.7)
    return lowpass(saw * 0.7 + rough, 3000) * shape * 0.9


def ching():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    tone = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(2637, 1), (3951, 0.6), (5274, 0.35)])
    return tone * env(n, 0.001, 0.12) * 0.25


def gasp(length=0.9):
    n = int(length * SR)
    t = np.arange(n) / SR
    breath = bandpass(rng.standard_normal(n), 500, 3500) * 1.8
    shape = np.minimum(1, t / 0.06) * np.exp(-t / 0.35)
    return breath * shape * 0.5


def stamp():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    boom = np.sin(2 * np.pi * (70 - 30 * t) * t) * env(n, 0.002, 0.2)
    return (boom + lowpass(rng.standard_normal(n), 600) * env(n, 0.001, 0.05)) * 0.9


def rotor(length):
    n = int(length * SR)
    t = np.arange(n) / SR
    rate = 4 + np.minimum(t, 1.5) / 1.5 * 9  # spin-up 4 -> 13 chops/s
    phase = np.cumsum(rate) / SR
    chop = (0.5 + 0.5 * np.cos(2 * np.pi * phase)) ** 6
    body = lowpass(rng.standard_normal(n), 400) * 3 * chop
    whine = np.sin(2 * np.pi * (300 + 200 * np.minimum(t, 1.5) / 1.5) * t) * 0.04
    fade = np.minimum(1, t / 0.4)
    return (body + whine) * fade * 0.5


def sting():
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    chord = sum(np.sign(np.sin(2 * np.pi * f * t)) * 0.12 for f in (261.6, 329.6, 392.0, 523.3))
    return lowpass(chord, 3000) * env(n, 0.01, 0.6) * 0.5


# ---------------- music ----------------
def pluck(freq, length=0.5):
    n = int(length * SR)
    period = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, period)
    out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % period]
        buf[i % period] = 0.497 * (buf[i % period] + buf[(i + 1) % period])
    return out * 0.5


def dhol(low=True):
    n = int(0.35 * SR)
    t = np.arange(n) / SR
    f = (90 if low else 220) * (1 + 0.6 * np.exp(-t / 0.02))
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.12 if low else 0.06)
    slap = rng.standard_normal(n) * env(n, 0.0005, 0.01) * (0.2 if low else 0.5)
    return tone + slap


def music():
    track = np.zeros(N)
    bpm = 124
    beat = 60 / bpm
    # C phrygian-dominant flavour (Bhairav-ish): C Db E F G Ab Bb
    scale = [261.6, 277.2, 329.6, 349.2, 392.0, 415.3, 466.2, 523.3]
    phrase_a = [0, 2, 3, 4, 3, 2, 1, 0]
    phrase_b = [4, 5, 7, 5, 4, 3, 4, 7]
    t, k = 0.0, 0
    while t < DUR:
        b = k % 8
        if b in (0, 3, 6):
            place(track, dhol(True), t, 0.55)
        if b in (2, 5, 7):
            place(track, dhol(False), t, 0.35)
        if k % 2 == 0:
            place(track, dhol(False), t + beat / 2, 0.15)
        phrase = phrase_a if t < 10 else phrase_b
        if k % 2 == 0 or t >= 10:
            place(track, pluck(scale[phrase[(k // (1 if t >= 10 else 2)) % 8]] * (1 if t < 10 else 2), 0.6), t, 0.25)
        t += beat / 2 if t >= 10 else beat
        k += 1
    drone = np.sin(2 * np.pi * 130.8 * np.arange(N) / SR) * 0.05 + np.sin(2 * np.pi * 196 * np.arange(N) / SR) * 0.03
    return track + drone


# ---------------- build ----------------
def main(project):
    project = Path(project)
    tl = json.loads((project / "timeline.json").read_text())
    voices = {name: np.zeros(N) for name in ("owl", "hathi", "sheru")}
    for line in tl["lines"]:
        sig = read_wav(project / "voice" / line["file"])
        place(voices[line["who"]], sig, line["start"])
    voice = sum(voices.values())

    sfx = np.zeros(N)
    cues = {
        "gavel": gavel, "whoosh": whoosh, "growl": growl, "roar": roar, "ching": ching,
        "gasp": gasp, "stamp": stamp, "sting": sting,
    }
    for cue in tl["sfx"]:
        place(sfx, cues[cue["name"]](), cue["t"], cue.get("gain", 1.0))
    place(sfx, rotor(DUR - tl["rotor_start"]), tl["rotor_start"], 0.8)

    mus = music()
    # duck music under voice
    v_env = np.convolve(np.abs(voice), np.ones(2400) / 2400, mode="same")
    duck = 1 - 0.65 * np.clip(v_env / 0.04, 0, 1)
    mus *= lowpass(duck, 8)
    mus *= np.minimum(1, np.arange(N) / (0.3 * SR))

    mix = voice * 1.0 + sfx * 0.55 + mus * 0.55
    fade = np.minimum(1, (N - np.arange(N)) / (0.4 * SR))
    mix *= fade
    mix /= max(1e-6, np.abs(mix).max()) / 0.9
    out = project / "audio"
    out.mkdir(exist_ok=True)
    write_wav(out / "mix.wav", np.stack([mix, mix], axis=1))

    # mouth openness per frame per character (0..1)
    frames = int(DUR * FPS)
    hop = SR // FPS
    mouth = {}
    for who, sig in voices.items():
        rms = np.array([np.sqrt(np.mean(sig[i * hop:(i + 1) * hop] ** 2)) for i in range(frames)])
        peak = max(1e-6, np.percentile(rms[rms > 0.005], 90) if (rms > 0.005).any() else 1)
        mouth[who] = [round(float(min(1, v / peak)), 3) for v in rms]
    (project / "mouth.json").write_text(json.dumps(mouth))
    print("wrote", out / "mix.wav", "and mouth.json")


if __name__ == "__main__":
    main(sys.argv[1])
