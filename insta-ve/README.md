# Insta VE

Claude Code project for editing Instagram video. Open this folder in Claude Code and the six "studio team" skill packs in `.claude/skills/` load automatically. See `CLAUDE.md` for the team, folders and the default Reel pipeline.

```bash
cd insta-ve
claude                         # skills + autoclip MCP load from this folder
./scripts/sync-skills.sh --latest   # upgrade vendored skills
```

Each vendored skill keeps its upstream license as `LICENSE.upstream`.
