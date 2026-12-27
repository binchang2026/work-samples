---
name: where-did-the-chip-build-spend-its-time
description: Read the logs of an open-source chip build (Yosys, OpenROAD, OpenROAD-flow-scripts, LibreLane or OpenLane 2) and say which step took longest, which work was repeated or changed nothing, how each detailed-routing pass did, and whether hold buffers filled the chip. Use when someone says synthesis or detailed routing is slow, routing will not converge or stops with GRT-0118 (congestion too high), or asks how to make an RTL-to-GDS run faster and has the logs folder.
---

# Where did the chip build spend its time?

One file, Node 18 or newer, no network. It only reads.

1. Find the run. OpenROAD-flow-scripts: `logs/<platform>/<design>/base`. LibreLane: `runs/<tag>`. One log also works.
2. Read it:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/chip-check.js" --call check_chip_run '{"path":"/full/path/to/the/run"}'
   ```
3. Synthesis without a clock on every line? Ask for one more run with `yosys -t`. Without it there is only a summary.

## How to report it

- Start with `total_seconds` and the top three of `steps`. Then `look_at_first`, in its order.
- `wiring.passes`: seconds and rules still broken after each pass. Report the seconds after nine tenths were fixed when they are a large part.
- `hold_buffers_added` in the hundreds: open the constraint file (.sdc) and look for `set_input_delay 0` or no input delay at all, before touching utilization. The right number comes from the block that drives these inputs. Ask the user, do not invent it.
- Change one thing, run again into a second folder, then:
  ```
  node "${CLAUDE_PLUGIN_ROOT}/chip-check.js" --call compare_chip_runs '{"before":"/path/run1","after":"/path/run2"}'
  ```
  Read `read_with_care` before the seconds. A run that stopped early is not faster. Do not promise a speed-up before this.
- It cannot tell whether the chip is correct. A faster run still has to pass the same checks.
