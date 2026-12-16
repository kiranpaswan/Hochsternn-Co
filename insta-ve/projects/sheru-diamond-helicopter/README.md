# Sheru Bhai: Diamond Helicopter Ki Boli

20 s vertical (1080x1920, 30 fps) Hindi comedy short, made entirely in code.

▶️ **[Watch the video](sheru-diamond-helicopter.mp4)**

Sheru the lion outbids Hathi Bhai for a diamond helicopter at a palace auction, then flexes from the cockpit.

## How it is made

| Part | File |
|---|---|
| Dialogue, timings, sound cues | `timeline.json` |
| Hindi voices (Kokoro TTS, offline) | `voice.py` → `voice/` |
| SFX, dhol music, mix, lip-sync data | `audio.py` → `audio/mix.wav`, `mouth.json` |
| Characters / palace + helicopter / camera + captions | `web/chars.js`, `web/world.js`, `web/scene.js` |
| Frame-by-frame render (Playwright → FFmpeg) | `render.mjs` |

## Rebuild

```bash
python voice.py <kokoro_model_dir> voice     # optional: regenerate voices
python audio.py .
node render.mjs video.mp4                    # ~5 min
ffmpeg -i video.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af loudnorm=I=-14:TP=-1.5 -c:a aac -b:a 192k sheru-diamond-helicopter.mp4
```
