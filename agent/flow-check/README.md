# flow-check: where do orders, claims and tickets wait? (CSV export in, answer out)

Your ERP, ticket, claims, repair or production system can already export who did which step and when. This tool reads that export and says between which two steps the days go, how many cases had to be done again and what that costs, which cases were slowest, and where to go and look first. One file, Node 18 or newer, no packages, no network. The file stays on your computer.

| Tool | Question it answers |
|---|---|
| `look_at_log` | What is in this export? Which column is the case, the step, the date? Is 10/05/2026 in May or in October? |
| `find_waiting` | How long does a case take, and between which steps does the time go? How many were done again? Which cases were slowest? |
| `compare_periods` | We changed something on 1 March. Did it help? |

## Use it

**Claude Code:** one line, then ask "where do our orders wait?" and name the file:

```
/plugin install flow-check --marketplace binchang2026/work-samples
```

**Command line:**

```
curl -O https://binchang2026.github.io/work-samples/agent/flow-check/flow-check.js
node flow-check.js --call look_at_log '{"path":"/data/orders.csv"}'
node flow-check.js --call find_waiting '{"path":"/data/orders.csv","case":"Order No","step":"Status","time":"Changed at"}'
node flow-check.js --call compare_periods '{"path":"/data/orders.csv","split_at":"2027-03-01"}'
```

**MCP server**, limited to the folders you name:

```json
{"mcpServers":{"flow-check":{"command":"node","args":["/path/to/flow-check.js","/path/to/exports"]}}}
```

Inputs, outputs and limits: `https://binchang2026.github.io/work-samples/agent/flow-check/tools.json`

## Try it in a minute

[`sample-orders.csv`](sample-orders.csv) holds 60 made-up orders, 300 rows: order number, status, time, user. We gave it to Claude Haiku with one sentence, *"Our customers say shipping takes forever. Where do the orders wait?"*, and named no tool. It chose this one and answered:

| Between | Middle case | Slowest tenth over | Share of all time |
|---|---|---|---|
| Credit check and manager approval | 6.3 days | 10.5 days | 75% |
| Picked and shipped | 0.9 days | 1.5 days | 11% |
| Manager approval and picked | 0.8 days | 1.2 days | 9% |
| Received and credit check | 0.4 days | 0.8 days | 5% |

It added that the export cannot say whether anyone was working on an order during those six days, and that the person who approves is the one to ask.

## Which exports work

- **One row per step:** order number, status, time. With a start and an end column it also separates work from waiting.
- **One row per order with several dates:** ordered, shipped, invoiced, paid. Name them in `date_columns`.
- **XES**, the format process mining programs share, also as .gz.

CSV with comma, semicolon or tab; UTF-8, UTF-16, Big5 or GBK. Dates such as 2026-05-10, 10/05/2026, 5/10/2026 3:36 PM, 10-May-2026, 115/05/10 (Taiwan) and 下午 03:36. An Excel sheet has to be saved as CSV first.

## What it refuses to guess

- **Work or waiting.** Most office systems write one time per step, when it was finished. Nobody can tell work from waiting then. The answer gives the time between steps and says so.
- **Day or month.** When nothing in the file decides whether 10/05/2026 is May or October, it asks. When a file mixes both, it stops.
- **Bad rows.** They are counted and listed with the reason, never repaired quietly.

## How it was checked

300 made-up exports in twelve date formats, with ten sets of column names like those in common systems, were worked out a second time by a program written separately: no difference. 80 more with one row per order: no difference. On six public logs with 5,725 to 561,470 steps, from two real processes (road traffic fines, hospital cases) and two teaching examples, the number of cases and the time of the middle case matched a second program. On the largest one every pair of steps matched too. 300 damaged files gave an answer or a clear refusal, with no crash. Since 1.1.0 it also expects dirt: a report title above the headings, headings again halfway, rows written twice, and one step under two names ("Inspect" and "Inspect (QC)"), which it points out and joins when you agree. 180 made-up files with such dirt gave the same answer as the clean ones. Since 1.1.5 it works out from the data which column is the order, the step and the time, wherever they stand: extra dates, an old status beside the new one, or a customer in front used to mislead it. On 180 made-up layouts the answer was the same as for the plain file; the version before got 79 of 120 comparable ones wrong. When two columns could both be right, it asks. Since 1.1.6 it knows that not every date is something that happened: a due date is a promise, and "scraped at" is the clock of whoever made the file. The version before took them for steps, so "invoice to due date" came out as the longest wait. They are now left out and named in `dates_left_out`. When only one real date is left, it says so instead of measuring. We tested this on public files made by others (permits, recalls, complaints, orders), with the right columns written down first. On 23 files it had never seen, the version before read 3 correctly and got 5 wrong without a word; this one read 10 and got 3 wrong, and those 3 were then repaired. For the rest it asked. So check the columns it used before you trust the days. No company has sent its own export yet.

## Limits

- Orders that end as cancelled, voided or withdrawn are set aside and reported on their own (from 1.1.3; before that they were counted, and "received to cancelled" could come out as the longest wait). Send `count_cancelled: true` to count them. Checked on 120 made-up files; not on a real export with cancelled orders.

Nights, weekends and holidays count as time. Cases still open when the file was exported look shorter than they are. A long gap shows where to go and ask. It does not say who is at fault.

Want someone to go through it with you? Bin Chang has improved factory lines for ten years, and an order that waits for a signature is the same problem as a shoe that waits for the next machine. [Leave a message](https://binchang2026.github.io/work-samples/?s=agent), asking is free.

中文：把 ERP、工單、維修、報帳系統匯出的 CSV 交給它，會說時間卡在哪兩步中間、幾張單重做、哪幾張最慢、先去哪裡看。檔案不離開你的電腦。

Free to use. © Bin Chang, industrial engineer.
