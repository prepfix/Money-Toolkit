# Money Toolkit 1.0

**Track it. Plan it. Keep it.** A money app by PREPFIX, developed by Cyrus Ireri (0720 872 582).

Web address: https://money.prepfix.co.ke

## What it does
- **Accounts and assets**: M-Pesa, bank, SACCO, savings, cash, with live balances; Move money; Correct balance; assets and net worth.
- **Money In / Money Out**: each record names its account; part payments, credit, expected income, Add several, Quick record (+).
- **Bills**: monthly bills with their paying account and due day; unpaid amounts carried forward as arrears.
- **Goals & Plan**: savings goals with progress; plan items carried forward until done.
- **Debts**: money owed and owing, part payments, WhatsApp reminders.
- **Home**: five questions in foldable sections with totals, Money Assistant, money health check, savings goals, money principle of the day.
- **Reports**: full monthly report, PDF report, Excel export, comparisons.
- **Reminders**: on opening the app, phone notifications, and Add to calendar.
- **Backup to email**: records back up by themselves; restore on any phone with a code sent to the user's email.
- **Backup / restore**, **app lock**, **currency**, full in-app **guide** (? button).
- Works offline; installs as **Money Toolkit** on Android phones and iPhones. It is made for phones only: on a computer it shows a page asking people to open it on their phone.

## Subscription
$12 per year, paid in KSh at the day's rate with M-Pesa (Paystack). See `PAYMENTS-SETUP.md` and `BACKUP-SETUP.md`.

## Publishing
Upload everything in this folder to the GitHub repository **except the `apps-script` folder** (that code lives in Google Apps Script). The `CNAME` file keeps the address money.prepfix.co.ke.

Updates reach everyone automatically: phones load the newest version the next time the app opens online. When you change any file later, also change the cache name in `sw.js` (for example `money-toolkit-1.0.1`) and the `sw.js?v=` number in `index.html`, so phones pick up the update.
