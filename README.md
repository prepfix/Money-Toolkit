# MY MONEY TOOLKIT – Income, Expenses, Budget and Debts

A one-page app that works offline. All records stay on your own phone/computer (in the browser).

## What it does
- **Identities**: keep records as one identity (Personal) or many (Business, Church, Family...). Filter any screen by identity.
- **Income**: record multiple named sources (Salary, Business A, Business B, etc.), group totals by source, track received and pending amounts, and convert expected income into received income when paid.
- **Expenses**: total cost, what was paid, and what was taken on credit. Pay off credit later.
- **Budget**: plan an item for a month or mark it **every month**. Recurring items show on Home with Done / amount due. Tap *Record spent* to log it.
- **Debts**: what you owe and what others owe you, with part payments.
- **More**: add identities, change currency, download backup, restore, export CSV for Excel.
- **Clickable dashboard**: tap key totals to open the relevant detailed records.
- **Foldable records**: expand/collapse months and days to manage large volumes of daily entries.
- **PREPFIX branding**: supplied logo is used in the header and as the install/app icon.

## Put it online (one time, about 5 minutes)
1. Sign in at github.com, click **New repository**, name it `my-money`, choose **Public**, **Create repository**.
2. Click **uploading an existing file**, drag in everything from this folder (`index.html`, `sw.js`, `manifest.webmanifest`, `README.md`, `icons` folder), then **Commit changes**.
3. **Settings → Pages**: Branch `main`, `/ (root)`, **Save**.
4. After a minute open `https://YOUR-USERNAME.github.io/my-money/` on your phone while online once, then **Add to Home Screen**.

## Notes
- Do not put real records in the repository, only the app files.
- Download a backup regularly (More → Download backup). Clearing browser data erases records on that device.


Logo display fix (v7): the header now loads ./logo-256.png from the same folder as index.html. Root-level PWA icons are included and the service-worker cache was versioned to refresh stale files. Upload the contents of this folder (including all PNG files and manifest.webmanifest) to the GitHub Pages publishing root.


Version 10 (simple): same features and same saved records, with plainer wording (Money In / Money Out / Plan / Debts / Reports), only the essential boxes shown when adding, optional details tucked under "More details", a welcome guide, a built-in How-to-use section and a backup reminder.


Version 11: every fold now shows its total on the closed bar; opening it shows where the total comes from, with Edit/Delete on each record. Money In and Money Out can be grouped By date or By source/category.
