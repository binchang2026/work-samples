---
name: check-money-papers
description: Check supplier invoices against purchase orders and goods received (three-way match), find which open invoices one customer payment covers, find web shop orders that were never paid out by Shopify, Stripe, PayPal or ECPay, test whether a table copied from a PDF or scan adds up and which cell is wrong, or check a US Form 1099-K from Stripe or Shopify: is it wrong, what should Box 1a be, why is it not the same as the sales. Use before someone pays suppliers, books a customer payment, closes a month, or relies on numbers read by OCR or a language model.
---

# Check the money papers

One file, Node 18 or newer, no network. It never pays anything and never changes a file.

| Question | Tool |
|---|---|
| Which invoice lines should we ask about before paying? You have CSV files | `check_invoice_files` |
| The same, but you have the lines in the conversation | `check_supplier_invoices` |
| Which invoices does this one payment cover? | `match_payment_to_invoices` |
| Which shop orders were never paid out? | `match_payouts_to_orders` |
| Does this table add up, and which cell is wrong? | `check_table_totals` |
| What will Box 1a on Form 1099-K be, or why does the form not match? | `check_1099k` |

Run it like this. A long JSON input can also be a file name in place of the JSON. `node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --list` shows every input:

   ```
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call check_invoice_files '{"orders_csv":"/full/path/orders.csv","receipts_csv":"/full/path/received.csv","invoices_csv":"/full/path/invoices.csv"}'
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call match_payouts_to_orders '{"orders_csv":"/full/path/orders.csv","payouts_csv":"/full/path/payouts.csv"}'
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call check_1099k '{"transactions_csv":"/full/path/transactions.csv","year":2026,"box_1a":59215.19}'
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call match_payment_to_invoices '{"payment":29970,"open_invoices":[{"id":"S-101","amount":12000},{"id":"S-102","amount":8500},{"id":"S-107","amount":9500}],"most_that_may_be_missing":30}'
   ```

## How to report it

- Repeat the amounts and reasons as they come back. Do not round them and do not fill in a missing number.
- When the answer is `several`, do not pick one. Ask the customer or look at the payment note.
- `check_invoice_files` gives two lists. Report both: `lines_with_something`, and `invoices_with_something` (freight the order did not have, a wrong total, another supplier). Say what `whole_invoice_checks.not_done` could not check.
- For files, read `columns_used` first. If `currencies_mixed` is true, split the file before using any total.
- For Form 1099-K do not add up the sales yourself by the day of the sale. Stripe counts the day the money became available, Shopify the day in UTC. Leave `box_1a` out while the form is not there yet. Never ask for the tax number.
- It finds what the papers show. A person decides whether to pay.
