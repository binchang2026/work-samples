# My 1099-K does not match my Shopify or Stripe deposits

It is not supposed to. The form shows what your customers paid. Your bank shows what was left after refunds, disputes and fees. And both companies count some sales in a different month, or a different year, than your order list does.

What you can do is walk from one number to the other, line by line, until nothing is left over. This is a made-up shop, for 2026:

| From the form to the bank | |
|---|---:|
| Gross on the 1099-K (Box 1a) | 38,106.25 |
| One order that is on the form and not in the transaction file | -741.25 |
| Refunds | -1,355.18 |
| Disputes | -485.43 |
| Fees | -1,208.95 |
| Adjustments | -70.40 |
| Sales of late December, paid out in January 2027 | -409.02 |
| Sales of late December 2025, paid out in January 2026 | +147.49 |
| **Payouts that reached the bank in 2026** | **33,983.51** |

[The same table as an Excel file](https://binchang2026.github.io/work-samples/1099-k-to-bank-sample.xlsx), with the twelve months next to the form.

If your own list ends at the same number as your bank statement, the form is explained. If it does not, the rest is what you need to look for.

## The part most people miss: which day counts

| | The form counts a sale on | So this happens |
|---|---|---|
| **Stripe** | the day the money became available in your Stripe balance (`available_on`), since tax year 2023 | A card charged on 30 December can be on next year's form |
| **Shopify Payments** | the day the transaction posted, in UTC | A sale at 8 pm in New York on 31 December is already 1 January |

Your order report uses the day of the order, in your own time zone. That is why single months can be off by a few sales although nothing is wrong.

Make a list of the sales that change year and give it to your tax preparer. It is short, and it matters: in 2023 [a Stripe seller](https://ttlc.intuit.com/community/get-your-taxes-done-using-turbotax-6/stripe-payments-order-on-vs-available-on-dates-amend-vs-schedule-c-25105) asked about amending a fifth return in a row because of these dates.

Sources: [Stripe](https://support.stripe.com/questions/1099-k-forms-issued-by-stripe-reconciliation-report), [Shopify](https://help.shopify.com/en/manual/payments/shopify-payments/supported-countries/united-states/tax-reporting).

## Shopify: check the form in ten minutes

1. Finance > Payouts > View transactions > Export. Choose **1099-K Transactions** and the whole year.
2. Add up the amounts and compare with Box 1a. Then compare each month with Boxes 5a to 5l.

No such choice in the export window, or the total is off? Export all transactions instead, from a few days before the year to a few days after it. Keep only the rows where Type is `charge`. Refunds and disputes stay out, because the form does not subtract them.

The date in that file looks like `2026-12-31 20:15:00 -0500`. The last part is your time zone. This turns it into UTC in Excel or Google Sheets, with the date in A2:

```
=DATEVALUE(LEFT(A2,10))+TIMEVALUE(MID(A2,12,8))-VALUE(MID(A2,21,3))/24
```

Put it in a free column, say Z. With Type in B and Amount in J, January is (look where the two are in your file, the letters can differ):

```
=SUMIFS(J:J,B:B,"charge",Z:Z,">="&DATE(2026,1,1),Z:Z,"<"&DATE(2026,2,1))
```

Use Transaction Date, not Available On. In the Shopify forum [one seller](https://community.shopify.com/t/1099-k-form-the-monthly-gross-revenue-does-not-equal-what-shopify-is-reporting/193768) reported in 2024 that the numbers only agreed after sorting by Transaction Date. The answer from support had been Available On.

## Stripe: get the list behind the form

1. In the Dashboard open Documents, find the 1099-K and click Download next to it. Choose **Export transaction log**. Only an administrator of the account can do this.
2. Add up the column **Total Gross Volume**. It is the form, one payment per row. Stripe says rounding can make a cent of difference per payment.
3. To see which payments are not in your books, look up each `payment_id` in your own list.

Before the form is there, you can work out what it will say. Take Reports > Payout reconciliation > Itemized, keep the rows where `reporting_category` is `charge`, and add up `gross` by the month of `available_on_utc`. Run the report until the middle of January. The sales of the last days of December are paid out in January, and a report that ends on 31 December does not have them.

## If you let an AI do it

Tell it which day counts. Before the form had arrived, I asked a small language model six times what Box 1a would be, from a Stripe or Shopify export. It was wrong six times: it added up the sales by the day of the sale. With the form next to the export it did much better and found the reason five times out of six. There is a [free check for AI assistants](https://github.com/binchang2026/work-samples/tree/main/agent) that uses the right day. It runs on your computer and sends nothing. Never give an AI the tax number on the form. It is not needed.

## Still off?

- **The difference is exactly one order.** Look at Shop Pay Installments first. [One shop owner](https://community.shopify.com/t/1099-k-numbers-not-matching-up/393835) found that a single order of $1,520, paid in installments, was on the form and missing from Shopify's own 1099-K report. It was the whole difference.
- **The form is lower than your sales report.** Gift cards, cash, PayPal and bank transfers are in your sales, but not on this form. PayPal sends its own.
- **You had two shops with the same tax number.** Shopify adds them up to decide who gets a form. Each shop still gets a form for its own sales.
- **The form is lower by exactly your refunds, or a sale is on it twice.** That is worth a message to the company that sent it.

If the form is wrong, the IRS [says](https://www.irs.gov/newsroom/form-1099-k-faqs-what-to-do-if-you-receive-a-form-1099-k) to ask the company named on it for a correction, not the IRS. Their page also says what to do if the correction does not come in time.

## Then look at the bank

A form that agrees with Shopify only proves that Shopify agrees with Shopify. It does not show whether every payout arrived. For that you match each payout with one deposit in the bank statement. [How to do that for a whole year, without an app](shopify-stripe-payout-does-not-match-sales.md#a-whole-year-at-once-for-the-tax-return).

**You sell on Amazon too?** There the gap at the end of the year is money that is held until seven days after delivery: [How much did Amazon owe me on December 31?](amazon-deferred-transactions-december-31.md)

## What this is not

This is arithmetic, not tax advice. Gross on the form is not your income. What goes on the return is a question for your tax preparer, and a table like the one at the top is what they will want to see.

A form is due above $20,000 and more than 200 payments, both together ([IRS instructions, December 2026](https://www.irs.gov/pub/irs-pdf/i1099k.pdf)). Some states have a lower limit. Without a form you still report your sales.

The pages above were read on 30 December 2026.

---

No time for it, or a difference that will not go away? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)** and say which payment companies you use. I send back this table for your shop, down to the bank, with every open item listed. Bookkeepers can send several shops at once. Please cover the tax number before you send a form to anyone. I only need the year, Box 1a, Box 3 and the twelve months.

Written by Bin Chang with the help of AI. The shop in the table is made up.
