# Insta VE

Instagram video-editing studio. Long footage in, ready-to-post Reels, carousels and captions out.

## Studio team (skills in `.claude/skills/`)

| Role | Upstream | Skills |
|---|---|---|
| Animator | heygen-com/hyperframes | `hyperframes`, `hyperframes-cli`, `hyperframes-registry`, `media-use`, `reverse-any-video`, `remotion-to-hyperframes`, `slideshow`, `style-sampling`, `figma` |
| Proofreader | blader/humanizer | `humanizer` |
| Director | lemomo-ai/lemo-opuscar | `lemo-opuscar` (fetches the 99-style library to `~/lemo-opuscar` on first use) |
| Clipper | zhouxiaoka/autoclip | `autoclip`, `template-cloner`, `product-board` (+ `autoclip` MCP server in `.mcp.json`) |
| Video tech | kajisho5/ffmpeg-skill | `ffmpeg-skill` (41 local FFmpeg tools in `scripts/`) |
| Remotion | remotion-dev/skills (downloaded by sync script, not committed) | `remotion-best-practices`, `remotion-create`, `remotion-render`, `remotion-captions`, `remotion-elements`, … (13) |
| Cartoon reels | this repo | `toon-reel` (canvas toon reel + Hindi TTS, template in `projects/sheru-diamond-helicopter/`) |
| Social lead | Jakeschincariol/instagram-agent-skill | `ig-reel`, `ig-caption`, `ig-carousel`, `ig-story`, `ig-viral`, `ig-plan`, `ig-profile`, `ig-audit`, `ig-comment`, `ig-reply`, `ig-dm`, `ig-repurpose`, `ig-human` |

## Folders

- `footage/` raw source video (git-ignored)
- `clips/` cut segments (git-ignored)
- `exports/` final 9:16 deliverables (git-ignored)
- `captions/` caption and subtitle text (tracked)

## Default Reel pipeline

1. `ig-viral` / `ig-reel` — pick the hook and beat sheet.
2. `autoclip` — cut long footage in `footage/` into candidate clips.
3. `ffmpeg-skill` — reframe to 1080x1920, captions inside Reels safe zones, loudness to -14 LUFS.
4. `hyperframes` or `lemo-opuscar` — motion graphics, intros, styled segments.
5. `ig-caption` then `humanizer` — write and de-AI the caption.
6. Export to `exports/`, verify with `ffmpeg-skill` check before posting.

## Requirements

FFmpeg 6.1+, Python 3.10+, Node 22+ (HyperFrames, Lemo-Opuscar), `uv` (AutoClip MCP).

## Updating skills

Skills are vendored at the commits in `skills.lock`. Do not edit them in place.
`scripts/sync-skills.sh` restores the pinned versions; `scripts/sync-skills.sh --latest` upgrades and rewrites the lock.
