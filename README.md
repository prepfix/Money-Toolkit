# MY MONEY TOOLKIT – Income, Expenses, Budget and Debts

A one-page app that works offline. All records stay on your own phone/computer (in the browser).

## What it does
- **Accounts**: M-Pesa, bank, SACCO/chama, savings, cash, each with its opening amount and what is left now. **Move money** between accounts. Records not linked to an account are flagged.
- **Assets**: land, car, livestock, shares and so on, with their value. Shows **what I am worth** (accounts + assets + owed to me − I owe).
- **Money In**: income by source, with the account it went into.
- **Money Out**: spending by category, with the account that paid. Warns when an account would go below zero.
- **Bills**: monthly bills, each with the account that pays it. Whatever is unpaid is carried forward to the next months as **arrears**.
- **Home** answers five questions at a glance: how much money do I have, how much have I spent this month (compared with the same date last month), how much do I still owe (debts + credit + bill arrears), what payments are coming up in the next 30 days (overdue and due-soon marked), and am I getting better or worse than last month.
- **PDF report** (Reports): one tap opens the print screen; choose *Save as PDF*. Works offline. Includes money health, accounts, assets, money in and out, bills, plan, goals, coming payments, month comparison and Assistant notes.
- **Correct balance** (Accounts): type what is really in M-Pesa, bank or cash; the app records a correction that is not counted as income or spending.
- Default currency is KSh.
- **Quick record (+ button)**: record money in or out in seconds — amount, tap a usual name, pick the account, Save.
- **Money Assistant**: short messages worked out only from the user's own records (overdue and due-soon payments, spending changes by kind compared with the same date last month, savings, goals on track, debt payments, arrears, accounts that cannot cover their bills, how long the money lasts, days without records). It never suggests borrowing or investing.
- **Money health check**: five measures, each rated Good / Fair / Needs attention with the reason and what to do — spending compared with income, saving regularly, what I owe, bills and plan, ready for coming payments.
- **Savings goals** (Goals & Plan tab): target, account where the money is kept, target date, progress, and how much to save each month. Use **+ Save money** / **Take out**.
- **Plan**: one-time things you need money for at a set time. Unfinished items are carried forward until they are done or dropped.
- **Debts**: who owes me and who I owe; payments can be taken from or put into an account.
- **Reports**: what I have, money in by source, money out by category and account, bills and arrears, plan, and what is left after bills and plan. Excel download with Summary, Income, Money Out, Plan, Debts, Bills, Accounts, Assets and Money moved sheets.
- Plan items that used to repeat every month are moved to Bills automatically.

## Pay with M-Pesa (STK push)
Buyers tap **Pay KSh … with M-Pesa**, enter their PIN, and the app opens by itself; renewals from Reports → My subscription.
Runs through Paystack into your Equity account. Setup: see `PAYMENTS-SETUP.md` and the two files in `apps-script/`
(they go into your Google Apps Script project, not onto GitHub).

## Works on every device
One app, one link. It works in the browser and can be installed like an app.

| Device | Browser | Install it |
|---|---|---|
| Android phone or tablet | Chrome, Samsung Internet, Edge | Open the link → menu ⋮ → **Install app** / **Add to Home screen** |
| iPhone / iPad (iOS 14.5 or newer) | Safari | Open the link in **Safari** → Share □↑ → **Add to Home Screen** |
| Windows laptop/PC | Edge or Chrome | Open the link → install icon in the address bar (or menu → **Apps → Install**) |
| MacBook / iMac | Chrome, Edge or Safari | Chrome/Edge: install icon in the address bar. Safari (macOS 14+): File → **Add to Dock** |
| Linux | Chrome, Chromium, Edge, Firefox | Chrome/Chromium/Edge: install icon in the address bar. Firefox: use it as a normal page (bookmark it) |
| Windows tablet | Edge | Same as Windows PC |

- Phones: bottom menu with short names. Tablets: bottom menu with full names, cards side by side. Computers: side menu, cards in 2–4 columns using the whole screen.
- Month picker, forms, reports, Excel and PDF work the same in every browser (no browser-only date boxes).
- Computers: **Enter** saves a form, **Esc** closes it.
- PDF on iPhone: tap **PDF report** → **Print / Save as PDF**; in the print screen pinch out the preview, then Share → Save to Files. If printing does not open from the installed app, open the link in Safari and do it there.

## Put it online (one time, about 5 minutes)
1. Sign in at github.com, click **New repository**, name it `my-money`, choose **Public**, **Create repository**.
2. Click **uploading an existing file**, drag in everything from this folder (`index.html`, `sw.js`, `manifest.webmanifest`, `README.md`, `icons` folder), then **Commit changes**.
3. **Settings → Pages**: Branch `main`, `/ (root)`, **Save**.
4. After a minute open `https://YOUR-USERNAME.github.io/my-money/` on your phone while online once, then **Add to Home Screen**.

## Notes
- Do not put real records in the repository, only the app files.
- Download a backup regularly (More → Download backup). Clearing browser data erases records on that device.


Logo display fix (v7): the header now loads ./logo-256.png from the same folder as index.html. Root-level PWA icons are included and the service-worker cache was versioned to refresh stale files. Upload the contents of this folder (including all PNG files and manifest.webmanifest) to the GitHub Pages publishing root.

Version 1: simple, neutral money app. Money In, Money Out, Plan, Debts and Reports; foldable totals with editable records; plan shortfall warning; plain-language reports; backup and restore; launch logo fully visible.
