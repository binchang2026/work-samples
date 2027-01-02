# Payout reconciliation, supplier invoice check, AWS bill audit

Free pages that check the money before it moves, and finished samples of the paid work. The files stay on your device.

| Question | Drop in | Free page |
|---|---|---|
| Which Shopify or Stripe orders were never paid out? How do sales become the payout? | Orders, payout file | [Orders vs payouts](https://binchang2026.github.io/work-samples/payout-match.html) |
| Did a supplier bill too much, twice, or for goods that never came? (three-way match) | Purchase orders, goods received, invoices | [Supplier invoice check](https://binchang2026.github.io/work-samples/invoice-check.html) |
| What is in this old .dbf, .mdb, .accdb or Paradox file? | The file | [Open Old Files](https://binchang2026.github.io/open-old-files/) |

So far these pages have only been tested with made-up files, so try a month that you have already checked. If a page cannot read your file, leave a message with 20 rows and I will make it read them, free. Made with an AI tool, Bin Chang is responsible.

Chinese versions, and four more checks for shops in Taiwan, are [further down](#中文免費的對帳網頁).

## Guides

- [My 1099-K does not match my Shopify or Stripe deposits](guides/1099-k-does-not-match-shopify-stripe-deposits.md): from the form to the bank, line by line. Which day each company counts, and how to get the list behind the form.
- [How much did Amazon owe me on December 31?](guides/amazon-deferred-transactions-december-31.md) Deferred transactions (DD+7) at a month or year end, also when you forgot to download the report that day. Which report still has it, and the formula.
- [Why does my Shopify or Stripe payout not match my sales?](guides/shopify-stripe-payout-does-not-match-sales.md) How to find the one order nobody paid you for. With a part on doing a whole year at once, without an app.
- [AWS Extended Support fees that start on 1 February and 1 March 2027](guides/aws-extended-support-fees-february-march-2027.md): ElastiCache Redis 6, PostgreSQL 14, EKS 1.35. What each adds per month, and one script that finds them in every region.
- Odoo, in the other repository: [state WA becomes Western Australia on import](https://github.com/binchang2026/open-old-files/blob/main/guides/odoo-import-found-multiple-matches-state.md), [one sales order per line](https://github.com/binchang2026/open-old-files/blob/main/guides/odoo-import-creates-one-sales-order-per-line.md), [unit prices with too many decimals](https://github.com/binchang2026/open-old-files/blob/main/guides/odoo-unit-price-too-many-decimals.md).

All guides as a feed: [feed.xml](https://binchang2026.github.io/work-samples/feed.xml).

## Finished samples

Look at finished work before you order. The companies are made up or public samples, every check is real. **[Open the samples](https://binchang2026.github.io/work-samples/)**

- **Payouts matched to the bank:** one month of Stripe and Shopify payouts against the bank and the order list. 16 payouts, 1 short, 1 never arrived, every other cent explained. [Open the Excel file](https://binchang2026.github.io/work-samples/payout-check-sample.xlsx)
- **AWS bill audit:** $1,416 a month proven as waste on a $10,066 bill, each item with the line that proves it, and the AWS fees that start in March 2027. [Open the Excel file](https://binchang2026.github.io/work-samples/aws-bill-audit-sample.xlsx)
- **Old database conversion:** old dBase and Access files, 434,205 cells compared with the originals, 0 differences.
- **Old data into Odoo:** an old Access file loaded into Odoo 18, 19 and 20. 45 rejected rows down to 0, 2,557 cells read back, 0 differences. [Download the import files](https://binchang2026.github.io/work-samples/odoo-import-sample.zip)

Not sure it fits? **[Leave me a message](https://binchang2026.github.io/work-samples/?s=gh)**, asking is free.

## 中文：免費的對帳網頁

把 Excel 或 CSV 放進網頁，紅的就是要先問的。檔案不離開你的電腦，不用註冊。

| 你想知道的 | 要放的檔 | 網頁 |
|---|---|---|
| **三單比對**：供應商有沒有多收、貨沒到就請款、同一筆請兩次 | 採購單、進貨單、發票 | [發票核對](https://binchang2026.github.io/work-samples/zh-invoice-check.html) |
| **應收帳款沖帳**：客戶匯來的錢，付的是哪幾張單，誰過期、誰少付 | 應收明細、銀行明細（有支票、通路付款通知也可以） | [客戶匯款對帳](https://binchang2026.github.io/work-samples/zh-receivable-match.html) |
| **金流撥款對帳**：綠界、藍新、Shopify、Stripe 哪幾張訂單沒撥款 | 訂單、撥款明細 | [撥款對帳](https://binchang2026.github.io/work-samples/zh-payout-match.html) |
| **電子發票對帳**：網店哪幾張單沒開發票、開兩張、退貨沒作廢 | 訂單、發票（收款、銀行也可以） | [網店發票](https://binchang2026.github.io/work-samples/zh-einvoice-match.html) |
| **門市對帳**：哪家店、哪一天少了錢，刷卡、外送、百貨都算 | POS、收款公司、銀行 | [門市對帳](https://binchang2026.github.io/work-samples/zh-store-match.html) |
| **打卡和班表健檢**：哪個人、哪一天超過勞基法的時數 | 打卡檔或下個月的班表 | [打卡健檢](https://binchang2026.github.io/work-samples/zh-punch-check.html) |

目前只用編的資料考過，真的公司檔還沒看過，所以第一次請拿上個月已經對好的帳來比。讀不懂你的檔，在網頁上留話，給我 20 列，我免費調到讀得懂。用 AI 工具做的，由 Bin Chang 負責。

## Claude Code plugins

```
/plugin install run-check --marketplace binchang2026/work-samples
/plugin install flow-check --marketplace binchang2026/work-samples
/plugin install call-check --marketplace binchang2026/work-samples
/plugin install chip-check --marketplace binchang2026/work-samples
/plugin install pay-days --marketplace binchang2026/work-samples
/plugin install old-files --marketplace binchang2026/work-samples
/plugin install money-check --marketplace binchang2026/work-samples
```

`run-check` says why a session or a GitHub Actions run was slow. `flow-check` reads a CSV export and says between which steps orders, claims or tickets wait. `call-check` reads a webrtc-internals dump and says why a call in the browser dropped. `chip-check` reads Yosys, OpenROAD and LibreLane logs and says where a chip build spent its time. `pay-days` says how long suppliers wait for their money and why. `old-files` opens DBF, Paradox and Access files. `money-check` checks invoices, payments and payouts. All seven run on your computer and send nothing anywhere.

Tried with a real agent on 27 December 2026, when there were five of them: Claude Haiku, seven questions in plain words, two of them in Chinese, no tool named ("Our customers say shipping takes forever. Where do the orders wait?"). It picked the right plugin seven times out of seven and answered each one correctly, for less than one US cent a question. The files were samples of ours, not a company's.

Would it manage without them? Mostly, yes. The same day we gave it twelve questions with no plugin, only permission to write its own code. It got eleven right; the twelfth file is too damaged for anyone. With the plugins the same twelve questions cost less than half (0.5 US cents each against 1.2) and took 15 seconds each against 42. That is what these plugins are for: the same answer, sooner, and checked the same way every time. One run per question, small clean files, our own questions. Then we tried a dirty export: 37,757 rows, a title above the headings, repeated rows, one step under two names. Without the plugin the answer was right. With ours it was wrong. That is fixed in flow-check 1.1.0, and dirty files are now part of its tests.

## For AI agents: invoice and payout checks over MCP

[`agent/money-check.js`](agent/) answers four questions before money moves, from CSV files or from rows in the conversation: which supplier invoice lines to ask about, which invoices one payment covers, which shop orders were never paid out, and whether a table copied from a PDF adds up. One Node file, no packages, no network. MCP server or command line:

```
curl -O https://binchang2026.github.io/work-samples/agent/money-check.js
node money-check.js --call match_payment_to_invoices '{"payment":29970,"open_invoices":[{"id":"S-101","amount":12000},{"id":"S-102","amount":8500},{"id":"S-107","amount":9500}],"most_that_may_be_missing":30}'
```

How to connect it and how it was tested: [agent/README.md](agent/README.md)

## For AI agents: where do orders, claims and tickets wait?

[`agent/flow-check/`](agent/flow-check/) reads the CSV that an ERP, ticket, repair or claims system exports. It says how long a case takes, between which two steps the days go, how many were done again, which were slowest, and whether a change helped. It does not guess what nobody can know from a log.

## For AI agents: why did this call drop?

[`agent/call-check/`](agent/call-check/) reads the dump Chrome saves from `chrome://webrtc-internals`. We cut a real call for 7.0 seconds: Chrome's log says 0.4, this says 7.1.

## For AI agents: where did this chip build spend its time?

[`agent/chip-check/`](agent/chip-check/) reads the logs of Yosys, OpenROAD and LibreLane. On our own SHA-256 run it named the one line in the constraint file that stopped the routing.

## For AI agents: how long do suppliers wait for their money?

[`agent/pay-days/`](agent/pay-days/) reads an invoice list and says why payments were late, what another payment run would change, and the UK payment practices figures. Tested on made-up companies and five published reports.

## For AI agents: where did this run lose time?

[`agent/run-check/`](agent/run-check/) reads the log of a Claude Code session, an OpenTelemetry trace or a GitHub Actions run and says which step took the time, what failed, which call was asked twice, and what to fix first. Then it compares before and after. One Node file, no packages, no network; what was said in the session never comes back.

Questions, or a job like this? [b2blinktw@gmail.com](mailto:b2blinktw@gmail.com), in English or Chinese. Asking is free, and you get the price before any work starts.

Bin Chang
