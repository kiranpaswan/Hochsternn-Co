---
name: toon-reel
description: Make a 15-30 s vertical (9:16) cartoon comedy reel entirely in code - toon animal characters drawn on canvas, camera moves, Hinglish word-highlight captions, offline Hindi (or English) TTS voices, synthesized SFX and dhol music, mixed to -14 LUFS. Use for "Sheru Bhai" style videos, desi animal comedy/revenge/flex reels, or when the user wants a cartoon version of a video-model prompt (Flow, Veo, Sora) without paying for AI video.
---

# Toon reel (canvas + Playwright + Kokoro)

Template: `projects/sheru-diamond-helicopter/` (20 s, 2 x 10 s clips). Copy it to `projects/<slug>/` and change the story; keep the pipeline.

## Steps
1. **Script.** Dialogue per character, 14-18 words per 10 s clip, first line starts by 0.2 s. Write each line twice: Devanagari for TTS (`voice.py` LINES) and Hinglish for captions (`timeline.json` lines[].text).
2. **Voices.** `sh .claude/skills/toon-reel/scripts/setup-voice.sh` then `python voice.py <dir> voice`. Kokoro Hindi voices: `hm_omega`, `hm_psi` (male), `hf_alpha`, `hf_beta` (female). Give each character its own pitch with ffmpeg `asetrate=24000*R,atempo=1/R` (owl 1.22, elephant 0.80, lion 0.90) and trim silence. Read the real durations and write them into `timeline.json`.
3. **Timeline.** `timeline.json` holds line starts/durations, SFX cues (gavel, whoosh, growl, roar, ching, gasp, stamp, sting) and `rotor_start`. Picture and sound both read it: lock it before rendering.
4. **Sound.** `python audio.py .` makes `audio/mix.wav` (voices + SFX + original dhol/pluck music ducked under voice) and `mouth.json` (per-frame lip-sync per character).
5. **Picture.** `web/chars.js` (characters: bean heads, plum ink #241726, `limb`/`arm` helpers, mouth/brows/props as parameters), `web/world.js` (set, props, particles), `web/scene.js` (`camAt` shot list, `KICKS` shakes, acting functions per character, captions, pop cards, flashes). Every hold creeps in; cuts and whip-pans get motion blur automatically.
6. **Check stills** before the full render: `node render.mjs <dir> 0.5,3,8.8,11.5,15,19.5`, tile them with ffmpeg `tile=5x2` and look. Fix captions running off-frame and cut-off cards.
7. **Render + mix.** `node render.mjs video.mp4` (~5 min for 20 s), then mux with `-af loudnorm=I=-14:TP=-1.5` to `exports/<slug>.mp4`. Check with the ffmpeg-skill `probe.py` and `ebur128`.

## Rules
- Captions at y ~1360 of 1920, fitted to 940 px wide, active word yellow; keep the bottom 350 px and right 120 px clear (Reels UI).
- Gibberish/meme lines show as big pop cards (top, y ~360) instead of captions.
- The hero's prize is on screen and in use for the last 4 s.
- Original characters and music only; no real people, brands or existing cartoon characters.
- Tell the user TTS pronunciation is not checked by ear.
