---
name: slow-session
description: Find where a Claude Code session, an OpenTelemetry trace of an AI agent, or a GitHub Actions run lost its time, and what to fix first. Use when someone asks why a session, agent or pipeline was slow, what took so long, which step failed or ran twice, whether GitHub Actions minutes are being wasted, or whether a change made things faster.
---

# Where did this run lose time?

One file, Node 18 or newer, no network. It returns names, times and sizes, never what was said or read.

1. Find the log.
   - **This or an earlier Claude Code session:** `~/.claude/projects/`, in the folder named after the project path with every `/` turned into `-`. One `.jsonl` file is one session, the newest is the current one. The folder itself works too and covers all sessions of that project.
   - **GitHub Actions:** save the jobs first: `gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs > run.json`
   - **OpenTelemetry:** a trace exported as OTLP JSON.
2. Run it:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/run-check.js" --call check_run '{"path":"/full/path/to/log"}'
   ```
3. Did a change help? Compare two logs or two folders:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/run-check.js" --call compare_runs '{"before":"/path/before","after":"/path/after"}'
   ```

## How to report it

- Start with the one thing to fix first and the minutes it holds. Then the share of the model against the tools, the slowest step, failures, and calls asked twice with exactly the same input.
- Time between tools is counted as the model. Say so when that share is large.
- It sees time, not quality. Do not say a step was unnecessary only because it was slow.
- An estimate shows where to look. It is not a promise.
- If the log turns out to be orders, claims or tickets and not a run of an agent or a pipeline, this tool cannot read it. The plugin `flow-check` in the same marketplace can.
