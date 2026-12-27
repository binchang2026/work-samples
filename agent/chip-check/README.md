# chip-check: where did this chip build spend its time? (reads Yosys, OpenROAD and LibreLane logs)

An open-source chip build runs for minutes or for a night, and leaves a folder of logs. This tool reads them and says which step took longest, which work was repeated or changed nothing, how each wiring pass did, and what to look at first. Then it compares two runs and says whether your change helped. One file, Node 18 or newer, no packages, no network.

## One line in the constraint file stopped the run

We built an open SHA-256 core with the free 45 nm teaching library. The run died: `GRT-0118 Routing congestion too high`. That sounds like a chip that is too small. It was not.

Our constraint file said `set_input_delay 0`: the data arrives at the same instant as the clock. The tool answered with 2,872 extra buffers to slow the inputs down, and then the wires did not fit.

| | input delay 0 | input delay 0.4 ns |
|---|---|---|
| buffers added to slow signals | 2,872 | 0 |
| timing repair | 13.2 s | 7.2 s |
| global routing | stopped after 21.8 s | passed in 1.5 s |

Same source, same size, same settings, one run each on a busy two-core machine. The mistake was ours. The tool now says it in the second line of its answer. The right delay comes from the block that drives the inputs, not from us.

What it did not fix: the SHA-256 core then got through global routing, but detailed routing still had 173 broken rules after ten passes when we stopped it. We do not know why yet. On an AES core the same change removed 1,654 buffers and cut timing repair from 15.5 to 3.0 seconds; the first wiring pass took the same processor time as before.

## Use it

**Claude Code:** one line, then ask "why does this chip build fail?" or "why is routing so slow?" and name the folder:

```
/plugin install chip-check --marketplace binchang2026/work-samples
```

**Command line:**

```
curl -O https://binchang2026.github.io/work-samples/agent/chip-check/chip-check.js
node chip-check.js --call check_chip_run '{"path":"/flow/logs/nangate45/aes/base"}'
node chip-check.js --call compare_chip_runs '{"before":"/runs/monday","after":"/runs/tuesday"}'
```

**MCP server**, limited to the folders you name:

```json
{"mcpServers":{"chip-check":{"command":"node","args":["/path/to/chip-check.js","/path/to/runs"]}}}
```

Input, output and limits: `https://binchang2026.github.io/work-samples/agent/chip-check/tools.json`

## What it reads

- **Yosys:** any log. With `yosys -t` every line has a clock, and you see each pass and how much time went to passes that changed nothing.
- **OpenROAD:** the log of detailed routing: seconds and broken rules after each pass, and how long the last tenth took.
- **OpenROAD-flow-scripts:** the folder `logs/<platform>/<design>/base`.
- **LibreLane / OpenLane 2:** the folder `runs/<tag>`.

## How it was checked

Real logs we made with Yosys 0.33 and OpenROAD: a small RISC-V processor (93% of its 357 seconds was detailed routing), SHA-256 and AES. A few lines another user posted in the OpenROAD forum. Synthesis times were computed a second time by a separate program: no difference on four logs. 390 made-up runs with a known answer: no wrong answer. 840 damaged logs: the first 210 found one crash, now fixed; the other 630 gave an answer or a clear refusal. A small Claude model, given only the failing folder and "what is wrong?", used the tool and named the input delay.

Not checked yet: a full folder from someone else's OpenROAD-flow-scripts or LibreLane run. The formats come from their source code. If it reads yours wrong, [say so](https://binchang2026.github.io/work-samples/?s=agent), that is free.

## Limits

Commercial tools (Synopsys, Cadence, Siemens) are not read. Routing passes are in whole seconds, because OpenROAD prints them so. It says nothing about whether the chip is correct.

中文：晶片設計流程跑很久、或接線塞死停掉，把紀錄資料夾交給它，會說時間花在哪一站、哪些做了等於沒做、先查哪裡；改完再跑一次，比得出有沒有變好。

Free to use. © Bin Chang, industrial engineer.
