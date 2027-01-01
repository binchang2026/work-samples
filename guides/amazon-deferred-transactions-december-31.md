# How much did Amazon owe me on December 31? (deferred transactions, DD+7)

Forgot to download the Deferred transactions report on the last day of the year? You can still get the number. Do not use that report, and do not use the settlement report. Use the **Transaction** report, with the two columns Amazon added in spring 2026.

Amazon holds the money of an order until seven days after delivery. Without valid tracking it counts from the [latest estimated delivery date](https://ngunza.com/blog/amazon-dd7-reserve), so the wait is longer. Business orders on invoice stay held until the buyer pays, [often 30 to 45 days](https://docs.sellerlegend.com/knowledgebase/amazon-deferred-transactions-and-the-7-day-rolling-window/) after the order. At the end of a month, part of your sales is already yours and not yet paid.

## Which report has the answer

| Report | What it can tell you in January about December 31 |
|---|---|
| **Deferred transactions** | Nothing. Amazon calls it [a point-in-time report](https://developer-docs.amazon.com/sp-api/docs/report-type-values-payment): it lists what is held at the moment you ask. An order that has been released since then is not on it |
| **Settlement report** | Not enough. It only has money that was released. A seller in the [European forum](https://sellercentral-europe.amazon.com/seller-forums/discussions/t/2cb80096-e1d9-4e3d-8c8c-538240730bf9) found that `posted-date` had moved to the day after the hold, so November sales looked like December sales |
| **Transaction**, unified version | Everything you need. The date is the day the sale was posted, one new column says deferred or released, and another one says **when** it was released. It is empty while the money is still held |

Amazon announced the new columns for the [US, Canada, Mexico and Brazil](https://sellercentral.amazon.com/seller-forums/discussions/t/0046a66f-915a-4aa1-b343-d8f47ffcc4aa) by April 30, 2026, and for the [UK, nine EU countries, Türkiye, India, Egypt, Saudi Arabia and the UAE](https://sellercentral-europe.amazon.com/seller-forums/discussions/t/8fe604f7-ecb8-4930-902e-a700f731ee66) by May 31, 2026.

## Get the report

1. Payments > Reports repository.
2. Account type: **All (unified reports)**. Report type: **Transaction**.
3. Start on January 1, 2025 or later. Older periods come in the old format, without the two columns. For a December 31 figure, October 1 to today is a good range.
4. Request, wait, download.

The announcement says to pick "All". One seller wrote under it that the choice was greyed out for him. If yours is too, request Standard Orders and look for a column named Transaction Release Date before you go on. Invoiced (B2B) orders can be held much longer and may need a file of their own.

## The number, in Excel or Google Sheets

An amount was held on December 31 if it was **posted on or before that day and released after it, or not yet released**.

The file starts with a few lines of text above the column names. Say the names are in row 8, `date/time` is in A, `type` in C, `total` in AC, the deferred or released status in AD and `Transaction Release Date` in AE. Yours can be in other columns, so look first. The dates are text (`Dec 3, 2026 10:15:22 AM PST`), so turn them into real dates in two free columns.

In AG9, the day it was posted:

```
=DATEVALUE(TRIM(LEFT(A9,FIND(":",A9)-3)))
```

In AH9, the day it was released. A row that is still deferred gets the year 2999. A row with no release date that is not marked deferred, a monthly fee for example, counts as not held:

```
=IF(AE9="",IF(ISNUMBER(SEARCH("deferred",AD9)),DATE(2999,1,1),DATE(1999,1,1)),DATEVALUE(TRIM(LEFT(AE9,FIND(":",AE9)-3))))
```

Copy both down to the last row. Then, in any free cell outside these columns:

```
=SUMIFS(AC:AC,AG:AG,"<="&DATE(2026,12,31),AH:AH,">"&DATE(2026,12,31),C:C,"<>Transfer")
```

That is what Amazon was holding, after its fees. For the sales in it, before fees, use the `product sales` column in place of AC. For another month end, change the two dates.

If the two new columns show an error instead of a date, your file writes dates in another way. Fix that first, because SUMIFS skips those rows and does not tell you.

## What this number leaves out

- **Released, but not yet sent to your bank.** That is a second pile. Look at the statement that was open on December 31.
- **Ordered, but not yet shipped.** Amazon posts a sale [around the time it ships](https://www.sellerlabs.com/blog/amazon-sale-two-dates-now-three/). An order from December 30 that shipped on January 2 is a January row.
- **An account level reserve.** Amazon can hold that on top. It is not tied to single orders.

Whether the held money belongs in the old year's books depends on how you keep them, cash or accrual. Ask your tax preparer. This page is arithmetic, not tax advice.

## If you let an AI do it

Give it the right file. I gave a small language model a made-up settlement report and asked what Amazon had not paid out by December 31. Three times out of three it said $0.00. The right answer was $1,071.78 on hold. It did mention that the last two days of the month were missing, but not that the file has no held money in it. With the Transaction report of the same shop it was right three times out of three.

## Every month?

Then a formula is the wrong tool. A2X and Link My Books post this entry for you and reverse it the next month. Link My Books [lists it](https://linkmybooks.com/amazon-deferred-payments) as an add-on for £15 a month per Amazon account. It starts from the day you switch it on, so the months before that are still a job for the report above. A2X [describes the same report](https://support.a2xaccounting.com/en/articles/13951654-manual-accounting-for-amazon-deferred-transactions) for past periods.

## What I tested, and what I did not

I made up 40 shops with the dates in the US format, 26 of them with money still on hold on the day of the download, and the formulas gave the right amount for all 40. I ran them in LibreOffice, not in Excel. I have not seen a real file with the new columns, so the exact column names and their order can differ from this page. The pages linked here were read on December 30, 2026 and January 1, 2027.

---

Would you rather have it done once, for one date? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)** and say which country you sell in and which day you need. If your file looks different from this page, tell me the column names and I will correct it. Please do not send customer names or addresses.

Written by Bin Chang with the help of AI. The shops are made up.
