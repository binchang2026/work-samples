# run-check: where did this AI agent run lose time? (Claude Code sessions, OpenTelemetry traces, GitHub Actions)

An agent run or a CI pipeline already writes down every step it takes. This tool reads that log and says where the time went and what to fix first. One file, Node 18 or newer, no packages, no network. Only names, times and sizes come back, never what was said or read.

| Tool | Question it answers |
|---|---|
| `check_run` | Where did the time go: the model, or which tool? Which step was slowest, what failed, which call was asked twice word for word? What should I fix first? |
| `compare_runs` | I changed something. Did it help? |

It reads:

- **Claude Code** session files (`~/.claude/projects/<project>/*.jsonl`)
- **OpenTelemetry** traces in OTLP JSON, with the `gen_ai` names for model calls and tools
- **GitHub Actions** jobs JSON (`gh api repos/OWNER/REPO/actions/runs/RUN_ID/jobs > run.json`)

## Use it

**Claude Code:** one line, then ask "why was this session slow?":

```
/plugin install run-check --marketplace binchang2026/work-samples
```

**Claude Desktop:** download `run-check.mcpb` from the [releases page](https://github.com/binchang2026/work-samples/releases), open it and choose your folders. In the official MCP Registry it is `io.github.binchang2026/run-check`.

**Any other client, or the command line:**

```
curl -O https://binchang2026.github.io/work-samples/agent/run-check/run-check.js
node run-check.js --call check_run '{"path":"/home/me/.claude/projects/my-project"}'
node run-check.js --call compare_runs '{"before":"/logs/last-week","after":"/logs/this-week"}'
```

As an MCP server, limited to the folders you name:

```json
{"mcpServers":{"run-check":{"command":"node","args":["/path/to/run-check.js","/path/to/logs"]}}}
```

Inputs, outputs and limits: `https://binchang2026.github.io/work-samples/agent/run-check/tools.json`

## Two things most counts get wrong

- **Tools that run side by side.** Three tools running for the same minute are one minute, not three. The minute is shared between them, so the shares never add up to more than 100%.
- **The same tool twice is not a repeat.** Only a call with exactly the same input, in the same task, counts as asked again.

## First real use

The last 52 publishes of our own two small websites, 26 each. The log said: a third of the time the jobs were waiting for a machine, and 30% went into building with Jekyll, a program that turns Markdown into web pages. Our pages are finished HTML, so that build did nothing for us. We added one empty file named `.nojekyll`. Both Jekyll steps, about 14 seconds a time, are gone. `compare_runs` on the eight publishes after the change: the middle one went from 45 to 36 seconds. The wait for a machine did not get shorter, and it is now half of the time.

The second log was the Claude Code session that wrote this tool: the slowest step was a page test left running in the foreground until it hit the two-minute limit. It runs in the background now.

## Five seconds can cost a minute

GitHub counts every job up to the next whole minute ([pricing page](https://docs.github.com/en/billing/reference/actions-runner-pricing), read 27 December 2026). Our 52 publishes ran 156 small jobs: 29.65 minutes of work, counted as 156. Public repositories and GitHub Pages are free, so it cost us nothing. In a private repository the same pattern is paid five times over. `check_run` shows both numbers.

## Why it looks at long calls first

Researchers at the University of Washington measured about 4,300 real coding-agent sessions ([TraceLab, June 2026](https://syfi.cs.washington.edu/blog/2026-06-25-tracelab/)). About 4% of tool calls ran longer than a minute, and they took about 85% of all tool time. Calls under a second were 61% of the calls and 1% of the time. So a hundred quick calls rarely matter; the few slow ones do.

## Not an agent, but orders, claims or tickets?

The same question for any process that leaves a log: [`flow-check`](https://github.com/binchang2026/work-samples/tree/main/agent/flow-check) reads the CSV your ERP or ticket system exports and says between which steps the days go. For a program that would rather call an address than run a file, the [Kaizen Engine](https://github.com/binchang2026/work-samples/tree/main/agent/kaizen) does the arithmetic online.

## How it was checked

A second program, written separately, counted time tick by tick on 1,500 random logs with 77,651 steps in all three formats: no difference. A trace written by the real OpenTelemetry SDK was read correctly. 150 damaged logs gave an answer or a clear refusal. With a marker hidden in every text of a session, the marker never came back. Real logs so far: one Claude Code session and 52 GitHub Actions runs, all ours.

## Limits

It sees time, not quality: whether the answer was right, or whether a step was needed at all, is not in the log. In Claude Code logs the time between tools is counted as the model. An estimate shows where to look; it is not a promise.

Want someone to go through your agent's runs and cut the waste with you? [Leave a message](https://binchang2026.github.io/work-samples/?s=agent). A log it cannot read yet? Say which one, that is free.

Free to use. © Bin Chang, industrial engineer.
