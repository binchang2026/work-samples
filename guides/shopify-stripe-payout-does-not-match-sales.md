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

Look at how your bank writes its export before you match anything. These four go wrong quietly:

| In the bank file | What happens |
|---|---|
| Amounts have no minus sign. A second column says in or out: `Af Bij` in the Netherlands, `S` and `H` in Germany, `Debit` and `Credit` at some US banks | A payment you made looks like a payout that arrived |
| Two columns, such as Payments and Receipts, or Paid out and Paid in | You need only the money coming in |
| The date is 03/11/2026 | 3 November in London, March 11 in New York. Check one row you remember |
| The sender is in its own column, not in the description | You search for "Stripe" and find nothing |

If the file has a running balance, use it as the test: the balance before, plus the amount, must give the balance after, row by row. When it does, you have the right column and the right signs.

Orders and payouts will not match, or no time for it? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)** and say which payment companies you use.
