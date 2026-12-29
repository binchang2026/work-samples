# pay-days: how long suppliers wait for their money, and why (MCP server)

One file, Node 18 or newer, no packages, no network. It never pays anything.

| Tool | Question it answers |
|---|---|
| `late_payments_from_csv` | Here is our invoice list as a CSV. Why do we pay late, and which change would help most? |
| `payment_practices_report` | What are our UK payment practices figures, why was each late payment late, and how many would be on time if we chose the payment run differently? |
| `check_payment_report` | Can the figures in this published report all be true at once? |

It splits late payments into: approved too late, approved in time but left out of the run, no run before the due date, disputed, arrived after it was due, not approved yet. Then it replays the same invoices and shows how many stop being late and how much more cash is out on an average day.

**Claude Code:** one line, then ask "why do we pay suppliers late?" and name the CSV:

```
/plugin install pay-days --marketplace binchang2026/work-samples
```

```json
{"mcpServers":{"pay-days":{"command":"node","args":["/path/to/pay-days.js","/path/to/invoices"]}}}
```

```
node pay-days.js --list
node pay-days.js --call late_payments_from_csv '{"path":"/invoices.csv"}'
node pay-days.js --call check_payment_report '{"average_days":40,"percent_within_30":60,"percent_31_to_60":30,"percent_61_or_more":10,"percent_not_paid_within_terms":20,"value_not_paid_within_terms":0}'
```

## How it was checked

The invoice tools have only seen made-up data. A second program that walks the calendar day by day recounted every figure for 6,400 made-up companies and got the same answers. The CSV reader gave the same answers as direct input for 150 files with different headings, separators, date styles and encodings. Since 0.2.4 the values have to fit the name: net, tax, paid or open amounts beside the total, and a cash discount date beside the due date, no longer mislead it (240 made-up column layouts, all the same as the plain file). Rows marked void, cancelled, deleted, draft, rejected or reversed are left out and counted in the answer; versions before 0.2.2 counted a voided invoice as late and unpaid. That was checked on 180 files with nine kinds of status column. The report checker never called 1,500 consistent reports certainly wrong. On five real reports published in the UK it raised no question about three. In one, 27% of payments were late but their value was 0. In another, everything paid after 30 days was counted as late although the terms ran to 45 days. It has not been run on a real company's invoices.

The figures follow the GOV.UK guidance of 2 September 2025 as we read it. This is not legal advice. Free to use. © Bin Chang
