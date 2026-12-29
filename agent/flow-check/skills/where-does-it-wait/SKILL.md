---
name: where-does-it-wait
description: Find where orders, invoices, expense claims, repair jobs, work orders, tickets or applications wait, from a CSV export of an ERP, MES, ticket, claims or workflow system (or an XES event log). Use when someone asks why orders or approvals take so long, what the bottleneck is, how many days pass between ordering and shipping or between invoicing and payment, how often work is sent back or done again, which cases were slowest, or whether a change to the process helped.
---

# Where does it wait?

One file, Node 18 or newer, no network. It only reads the export.

1. Look first. This returns the columns, the steps, and a suggestion:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/flow-check.js" --call look_at_log '{"path":"/full/path/export.csv"}'
   ```
   Check the suggested columns with the user in one short question. If `date_order` is `unknown`, ask whether the day or the month comes first.
2. Measure, with the columns you agreed on:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/flow-check.js" --call find_waiting '{"path":"/full/path/export.csv","case":"Order No","step":"Status","time":"Changed at"}'
   ```
   One row per order with several dates: use `"date_columns":["Order date","Shipped","Invoiced","Paid"]` in place of `step` and `time`.
   The tool leaves out due dates, planned dates and the clock of the file, and lists them in `dates_left_out`. Tell the user which. If one of them did happen, name all the dates yourself in `date_columns`.
   A planned date nobody waits for, such as the day of a trip: put it in `leave_out`.
   If the answer has `maybe_one_step`, those names look like one step written in different ways. Until they are joined, the times and the repeats are wrong. Call again with them, and tell the user which names you joined:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/flow-check.js" --call find_waiting '{"path":"/full/path/export.csv","same_steps":[["Inspect","Inspect (QC)"]]}'
   ```
3. After a change:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/flow-check.js" --call compare_periods '{"path":"/full/path/export.csv","split_at":"2027-03-01"}'
   ```

## How to report it

- In days, in this order: how long the middle case takes, the pair of steps that holds most of the time, how many cases were done again and what that costs, the slowest cases by number.
- Say how many rows were not read, and why.
- When `clock` is `one time per step`, do not call a gap "waiting" or "idle". Say how long passed, and suggest asking the people at that step what happens there.
- Never blame a person or a team from a gap in a log.
- If `enough_to_judge` is false, say that the difference can be luck.
