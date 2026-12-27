---
name: check-money-papers
description: Check supplier invoices against purchase orders and goods received (three-way match), find which open invoices one customer payment covers, find web shop orders that were never paid out by Shopify, Stripe, PayPal or ECPay, or test whether a table copied from a PDF or scan adds up and which cell is wrong. Use before someone pays suppliers, books a customer payment, closes a month, or relies on numbers read by OCR or a language model.
---

# Check the money papers

One file, Node 18 or newer, no network. It never pays anything and never changes a file.

| Question | Tool |
|---|---|
| Which invoice lines should we ask about before paying? | `check_supplier_invoices` |
| Which invoices does this one payment cover? | `match_payment_to_invoices` |
| Which shop orders were never paid out? | `match_payouts_to_orders` |
| Does this table add up, and which cell is wrong? | `check_table_totals` |

1. See the exact inputs once: `node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --list`
2. Run one tool. Long input goes through a file:
   ```
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call match_payment_to_invoices '{"payment":29970,"open_invoices":[{"id":"S-101","amount":12000},{"id":"S-102","amount":8500},{"id":"S-107","amount":9500}],"most_that_may_be_missing":30}'
   node "${CLAUDE_PLUGIN_ROOT}/money-check.js" --call check_supplier_invoices - < input.json
   ```

## How to report it

- Repeat the amounts and reasons as they come back. Do not round them and do not fill in a missing number.
- When the answer is `several`, do not pick one. Ask the customer or look at the payment note.
- For payouts, read `columns_used` first. If `currencies_mixed` is true, split the file before using any total.
- It finds what the papers show. A person decides whether to pay.
