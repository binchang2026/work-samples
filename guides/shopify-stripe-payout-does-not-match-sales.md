# Why does my Shopify or Stripe payout not match my sales?

Because it almost never does. Fees and refunds come out first, and one payout mixes orders from several days. The question that matters is a different one: **is there an order nobody paid you for?**

**[Drop in the orders and the payout file, see which orders have no money](https://binchang2026.github.io/work-samples/payout-match.html)**. Both files stay on your device.

## Get the two files

1. **Orders.** In Shopify, export the orders.
2. **Payouts.** In Shopify, open Finance, then Payouts, then View transactions, and export those. A Stripe payments export works too.

Take the same month for both, plus a few days of payouts after it. The last orders of a month are paid out in the next one.

## Compare order by order, not total by total

| Order | Order total | In the payout file | |
|---|---:|---:|---|
| #1001 | 113.49 | 113.49 | paid |
| #1002 | 157.46 | 157.46 | paid |
| #1003 | 88.20 | nothing | **ask about this one** |
| #1004 | 42.00 | 42.00 | paid |
| #1005 | 219.99 | 219.99 | paid |

In Excel this is a lookup of the order number in the payout file. A total that is 88.20 short does not tell you which order it was.

## When the lookup finds nothing at all

The payment company often gets your number with something added: 1001 becomes SHOPA-1001. Take the extra part off before you compare. Two stores that both started at #1001 must be kept apart by date.

## Before you say money is missing

- Is the order cancelled, or waiting for payment?
- Did the card fail? A failed payment is in some export files too, but no money came.
- Was it refunded?
- Is the payout still on its way? Check the days after the end of the month.
- Was it paid another way, such as cash on delivery or a bank transfer?

## Then check the bank

A payout that Shopify calls paid still has to arrive. Match each payout to one bank deposit. That is a separate check, and it finds a different kind of mistake.

First, make sure the file is from the bank. The list you get from Payouts > Export in Stripe has a date and an amount on every row, so it looks like a bank statement. So does an account exported from QuickBooks or Xero. Match your payouts against one of those and everything agrees, because you are comparing Stripe with Stripe. Money that never arrived stays hidden.

Look at how your bank writes its export before you match anything. These four go wrong quietly:

| In the bank file | What happens |
|---|---|
| Amounts have no minus sign. A second column says in or out: `Af Bij` in the Netherlands, `S` and `H` in Germany, `Debit` and `Credit` at some US banks | A payment you made looks like a payout that arrived |
| Two columns, such as Payments and Receipts, or Paid out and Paid in | You need only the money coming in |
| The date is 03/11/2026 | 3 November in London, March 11 in New York. Check one row you remember |
| The sender is in its own column, not in the description | You search for "Stripe" and find nothing |

If the file has a running balance, use it as the test: the balance before, plus the amount, must give the balance after, row by row. When it does, you have the right column and the right signs.

### If you use Stripe

The file to match is Reports > Payout reconciliation > Itemized. [Stripe's own page](https://docs.stripe.com/reports/payout-reconciliation) explains three things about it that look like missing money:

- **Instant and manual payouts are not in it.** It covers automatic payouts only. If a Stripe deposit in your bank has no payout in the file, get the full list from Payouts > Export and look there.
- **A failed payout is in a section of its own**, Failed payouts. The column `retried_payout_id` names the payout that sent the money again. Your bank may show the first one coming in and going back out.
- **The date is not the day it reached the bank.** `automatic_payout_effective_at` is the day the money left your Stripe balance. The deposit can be a few days later, after a weekend or a holiday.

## A whole year at once, for the tax return

No app is needed for a one-time clean-up. You need three files:

1. **The transactions.** Finance > Payouts > View transactions > Export > Items by date. Start a week before the first day of the year.
2. **The list of payouts.** Finance > Payouts > Export > All payouts by date. One row is one payout. Large exports arrive as a .zip.
3. **The bank statement as CSV**, up to at least a week after the last day of the year.

If your bank offers CSV for the last few months only, use its PDF statements for the rest. Whatever turns them into rows, test each statement before you use it: the beginning balance, plus every row, must give the ending balance to the cent. If it does not, a row is missing or read wrong. Also check that each statement begins with the amount the one before it ended with. That is how you notice a missing month.

First add up the Net column of each payout. It must equal the Total in the list. If it does not, rows are missing in file 1. Then look for each Total in the bank.

A year brings cases that one month mostly does not. Each of them looks like a mistake, and usually is not:

| What you see | What it is |
|---|---|
| A payout of 30 December is not in the bank file | Look in January first. On 31 December it is money on its way |
| A deposit in the first days of January fits no payout | Most likely a payout from the year before |
| The first payout in the file is smaller than its deposit | The export starts in the middle of it. Export a week earlier |
| A payout is negative | Refunds were bigger than sales. Where Shopify debits negative balances, the payout says Withdrawn: look for the same amount going out of the bank |
| A payout says Failed and never arrived | The bank did not take it. Look for the retried amount in a later payout |
| Every payout adds up to zero | The file has a row of the type `payout`, with a minus. Leave those rows out |
| Sales look too low | A bill paid from the balance, a reserve or an adjustment is mixed in. Sales are the rows of the type `charge` |

**PayPal is different.** Money stays in your PayPal balance until you, or an automatic sweep, move it. A withdrawal does not belong to certain orders, so ask only one thing: did each withdrawal reach the bank? In the activity download, filter the Type column for General Withdrawal or Transfer to Bank, leave out the pending ones, and look for each amount in the bank file. If the same amount comes back as a plus a few days later, the bank sent it back.

**You have a 1099-K and it shows more than your deposits?** That has reasons of its own, and the form counts some sales in another month: [My 1099-K does not match my Shopify or Stripe deposits](1099-k-does-not-match-shopify-stripe-deposits.md).

Payouts are not your revenue. Shopify writes the same about its own [activity report](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/payouts-activity-report), which gives you the starting and the ending balance for the last 12 months or for dates you choose. Give that PDF to your accountant together with your list.

The menu names are from [Shopify's help page on payouts](https://help.shopify.com/en/manual/payments/shopify-payments/payouts/view-details), read on 29 December 2026.

I also do this as a job, from $95: orders, payouts and bank in, one Excel file out. [Open a finished one](https://binchang2026.github.io/work-samples/payout-check-sample.xlsx) (made-up shop).

![Sixteen payouts next to their bank lines. Fourteen arrived in full, one is 15.00 short, one never arrived](payouts-next-to-bank-report.png)

Orders and payouts will not match, or no time for it? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)** and say which payment companies you use. Bookkeepers can send several shops at once, one folder for each.
