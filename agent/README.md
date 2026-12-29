# money-check: three-way invoice match and payout checks for AI agents (MCP server)

Invoice and payout checks an AI agent can call. One file, Node 18 or newer, no packages, no network. The figures stay on the computer. It never pays anything and never changes a file.

| Tool | Question it answers |
|---|---|
| `check_invoice_files` | Three CSV files in: which supplier invoice lines should we ask about before paying? Three-way match: order, goods received, invoice. Also the whole invoice: freight the order did not have, a total that is not its parts, another supplier than the one you ordered from |
| `check_supplier_invoices` | The same, when the lines are already in the conversation |
| `check_table_totals` | Does this table, copied from a PDF or a scan, add up? If not, which cell is wrong and what should it say? |
| `match_payment_to_invoices` | The customer paid one amount. Which invoices does it cover, and is that the only answer? |
| `check_1099k` | What should US Form 1099-K from Stripe or Shopify say, month by month, and why does it not match the books? |
| `match_payouts_to_orders` | Which web shop orders were never paid out, charged twice, or cost too much in fees? |

## Use it

**Claude Code:** one line, then ask in plain words:

```
/plugin install money-check --marketplace binchang2026/work-samples
```

**Claude Desktop:** download `money-check.mcpb` from the [releases page](https://github.com/binchang2026/work-samples/releases), open it and choose your folders. In the official MCP Registry it is `io.github.binchang2026/money-check`.

**Any other client:** get the file: `https://binchang2026.github.io/work-samples/agent/money-check.js`

As an MCP server (stdio; protocol 2026-07-28, and 2025-11-25 and older). Name the folders with your CSV files; it cannot read others:

```json
{"mcpServers":{"money-check":{"command":"node","args":["/path/to/money-check.js","/path/to/folder"]}}}
```

Without MCP, one call at a time (this way there is no folder limit):

```
node money-check.js --list
node money-check.js --call match_payment_to_invoices '{"payment":29970,"open_invoices":[{"id":"S-101","amount":12000},{"id":"S-102","amount":8500},{"id":"S-107","amount":9500}],"most_that_may_be_missing":30}'
```

Inputs, outputs, limits and examples: `https://binchang2026.github.io/work-samples/agent/tools.json`

## How it was checked

With made-up data where every mistake was planted on purpose. 7,288 invoice lines, 766 payments and 10,125 shop orders: each planted mistake was found, with the right amount, and nothing else was reported. Payments were compared with trying every combination. `check_invoice_files` was given 80 made-up months, 2,003 invoice lines, as CSV files with five sets of English and Chinese headings: the same answer as the tool that takes the rows.

`check_invoice_files`, somebody else's cases and answers: 500 three-way matching cases with 13 kinds of problems, [made up by DevLCodes](https://huggingface.co/datasets/DevLCodes/three-way-matching-dataset) (MIT licence). We used the figures, not the scanned papers. Version 1.1.15 got 432 right and let 68 pass without a word: added freight, a wrong invoice total, an invoice from another supplier. That is why 1.1.16 also checks the whole invoice. It was repaired on one half and then run once on the other: 250 of 250, before the repair 209. The two halves come from the same generator, so expect less from real papers. The same cases in 16 export layouts, headings in English and Chinese: nothing missed without saying so.

`check_1099k`: 260 made-up shops, half Stripe, half Shopify, with sales on the evening of 31 December, forms counted by the wrong day, orders missing from the export, typing mistakes and reports that end too early. All months and all differences right, and the same as a second program written separately. The rules come from the help pages of Stripe and Shopify, read on 30 December 2026. No real form has been seen yet. Where it helps and where it does not: asked for Box 1a before the form was there, a small language model without the tool was wrong 6 times out of 6, because it added up the sales by the day of the sale. With the tool it was right 6 times out of 6. When the form was already there to compare with, it found the reason 5 times out of 6 without the tool, and 5 out of 6 with it installed: once it did not use it.

`check_table_totals`, made-up tables: 2,400 clean ones raised no false alarm. In 2,400 with one changed number, 2,298 were called wrong and 22 passed without a word; the rest were listed under totals it does not understand. When it named one cell it was the changed one in 1,699 of 1,700 cases.

`check_table_totals`, real tables taken out of public PDFs by a program: on the first try, 17 of 34 raised no alarm. Some alarms were our fault and are fixed; now 24 of 34 raise none. Most of the other ten were broken by the extraction or start on an earlier page, so the alarm is fair. In one of them, arrests in the United States, the printed PDF itself does not add up in four rows: liquor laws says 48.2, men plus women is 458.2.

`check_table_totals`, 51 public CSV files made by others: 1.1.15 raised an alarm on three, two of them wrong (it expected an unpaid invoice to show the paid amount). 1.1.16 raises one, and that table really does not add up in 22 of 1,500 rows.

It has not been run on a real company's books yet, so compare the first month with one you already closed.

## When you want a person to do it

A month of payouts matched to the bank and the order list, by Bin Chang: from 95 US dollars, asking is free. The tool also says where to write when it cannot find the columns in your export. [Ask here](https://binchang2026.github.io/work-samples/?s=agent).

For people, without an agent: https://binchang2026.github.io/work-samples/

Free to use. © Bin Chang

