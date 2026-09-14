# Hochsternn-Co

This project has the [Everything Claude Code](https://github.com/WorldFlowAI/everything-claude-code)
toolkit installed under `.claude/` (agents, commands, skills, rules, and hooks).
Claude Code picks these up automatically for this project — no plugin
installation step required.

## Available agents

architect, build-error-resolver, code-reviewer, doc-updater, e2e-runner,
planner, refactor-cleaner, security-reviewer, tdd-guide

## Available commands

/build-fix, /checkpoint, /code-review, /e2e, /eval, /learn, /orchestrate,
/plan, /refactor-clean, /setup-pm, /tdd, /test-coverage, /update-codemaps,
/update-docs, /verify

## Rules

Always-follow guidelines live in `.claude/rules/`: agents, coding-style,
git-workflow, hooks, patterns, performance, security, testing.

## Hooks

`.claude/settings.json` wires up session-lifecycle hooks (session start/end,
pre-compact) plus PreToolUse/PostToolUse checks (tmux reminders, console.log
warnings, Prettier/tsc checks). Review them before relying on this in a real
workflow — some are intentionally strict (e.g. blocking dev servers started
outside tmux, blocking stray `.md`/`.txt` file creation).

## Source

The original plugin source (usable as a Claude Code plugin marketplace via
`/plugin marketplace add`) is kept at the repo root in `agents/`, `commands/`,
`skills/`, `rules/`, `hooks/`, and `scripts/` — see `README.md`.
