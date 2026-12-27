---
name: how-long-do-we-take-to-pay-suppliers
description: Work out UK payment practices figures from a list of supplier invoices, say why each payment was late and what a different payment run would change, or check whether a published payment practices report contradicts itself. Use when someone has to file or check a UK payment practices report, asks why suppliers are paid late, or wants to compare payment run days.
---

# How long do we take to pay suppliers?

One file, Node 18 or newer, no network. It never pays anything.

1. The user has a CSV of supplier invoices? One call does it all, and it finds the columns itself:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/pay-days.js" --call late_payments_from_csv '{"path":"/full/path/invoices.csv"}'
   ```
   If it asks for something (day/month order, agreed days, a column), ask the user and send it. Check `read.columns_used` against the headings.
2. A published report to check: `check_payment_report`. Inputs of every tool: `node "${CLAUDE_PLUGIN_ROOT}/pay-days.js" --list`

## How to report it

- First `why_late`, largest first. "Missed the run" is about the payment calendar, "approved too late" is about sign-off. They need different fixes.
- `what_if_ranked` answers "what should we change first?". Always give the extra cash with it, and say when a cheaper change comes close.
- `received_is_the_invoice_date` true: the file has no arrival date, so days are counted from the invoice date. Say so.
- The replays pay the same invoices earlier. Always give the extra cash next to the invoices saved.
- `look_at_these` lists rows the tool was unsure about. Show them.
- The figures follow GOV.UK guidance as the author read it. It is not legal advice; a director signs the real report.
