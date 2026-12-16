#!/usr/bin/env bash
# Vendor the Insta VE "studio team" skills into insta-ve/.claude/skills/.
# Usage: scripts/sync-skills.sh            # pinned commits from skills.lock
#        scripts/sync-skills.sh --latest   # latest default branch, rewrites skills.lock
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
DEST="$ROOT/.claude/skills"
LOCK="$ROOT/skills.lock"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
LATEST=false
[ "${1:-}" = "--latest" ] && LATEST=true

# Remotion skills carry no licence file, so they are downloaded here but git-ignored (see ../.gitignore).
# name | repo | skill folders (space separated, relative to repo root; "ROOT" = repo-root skill)
SOURCES=(
  "hyperframes|heygen-com/hyperframes|skills/hyperframes skills/hyperframes-cli skills/hyperframes-registry skills/media-use skills/reverse-any-video skills/remotion-to-hyperframes skills/slideshow skills/style-sampling skills/figma"
  "humanizer|blader/humanizer|skills/humanizer"
  "lemo-opuscar|lemomo-ai/lemo-opuscar|plugin/skills/lemo-opuscar"
  "autoclip|zhouxiaoka/autoclip|skills/autoclip skills/template-cloner skills/product-board"
  "ffmpeg-skill|kajisho5/ffmpeg-skill|ROOT"
  "remotion|remotion-dev/skills|skills/remotion-best-practices skills/remotion-captions skills/remotion-create skills/remotion-docs skills/remotion-elements skills/remotion-interactivity skills/remotion-maps skills/remotion-markup skills/remotion-multimedia skills/remotion-render skills/remotion-studio skills/remotion-upgrade skills/remotion-license"
  "instagram-agent|Jakeschincariol/instagram-agent-skill|skills/ig-audit skills/ig-caption skills/ig-carousel skills/ig-comment skills/ig-dm skills/ig-human skills/ig-plan skills/ig-profile skills/ig-reel skills/ig-reply skills/ig-repurpose skills/ig-story skills/ig-viral"
)

pinned_sha() { [ -f "$LOCK" ] && awk -v n="$1" '$1==n {print $3}' "$LOCK" || true; }

mkdir -p "$DEST"
NEW_LOCK=""
for entry in "${SOURCES[@]}"; do
  IFS='|' read -r name repo folders <<<"$entry"
  src="$WORK/$name"
  git clone --quiet --filter=blob:none --no-checkout "https://github.com/$repo.git" "$src"
  sha="$(pinned_sha "$name")"
  if $LATEST || [ -z "$sha" ]; then sha="$(git -C "$src" rev-parse origin/HEAD)"; fi
  git -C "$src" checkout --quiet "$sha"

  for f in $folders; do
    if [ "$f" = ROOT ]; then
      target="$DEST/$name"
      rm -rf "$target" && mkdir -p "$target"
      cp "$src/SKILL.md" "$target/"
      cp -R "$src/scripts" "$src/references" "$target/"
    else
      target="$DEST/$(basename "$f")"
      rm -rf "$target"
      cp -R "$src/$f" "$target"
    fi
    cp "$src/LICENSE" "$target/LICENSE.upstream" 2>/dev/null || true
    find "$target" -name '__pycache__' -prune -exec rm -rf {} +
    echo "  ✓ $(basename "$target")  ($repo@${sha:0:7})"
  done
  NEW_LOCK+="$name $repo $sha"$'\n'
done

printf '# name repo commit — managed by scripts/sync-skills.sh\n%s' "$NEW_LOCK" >"$LOCK"
echo "Done: $(find "$DEST" -maxdepth 2 -name SKILL.md | wc -l) skills in $DEST"
