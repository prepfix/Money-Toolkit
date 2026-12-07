# Pay with M-Pesa (STK push) – status and remaining steps

Buyers type their number, tap **Pay KSh … with M-Pesa**, enter their PIN, and the app opens by itself.
Renewals: **Reports → My subscription → Renew with M-Pesa**. Money goes through Paystack into your Equity account.
M-Pesa is the only way to pay in the app. People without M-Pesa or outside Kenya are told to call or WhatsApp 0720 872 582.

## Already done (7 Dec 2026)
- Apps Script project (bound to the sheet **PREPFIX Money Users**) updated and deployed on the **same web app link**.
  Exact copy in `apps-script/Code.gs` and `apps-script/appsscript.json`; your old script is in `apps-script/Code_before_payments.gs`.
- Permission to reach outside websites granted. Live check: price today **KSh 1,570** ($12 × 130.16).
- Sign-in unchanged (Blocked / Expiry rules as before) and now also tells the app the days left.

## Still to do
1. **Paystack account** (paystack.com, Kenya): ID, proof of address, Equity account; turn on **M-PESA** in Settings → Preferences.
2. **Add the key** – Apps Script → ⚙ Project Settings → Script properties → Add:
   `PAYSTACK_SECRET` = your test key `sk_test_…` (later replace with `sk_live_…`). No new deployment needed.
3. **Webhook** – Paystack → Settings → API Keys & Webhooks → Webhook URL =
   `https://script.google.com/macros/s/AKfycbxHkfxElLBk59dyv0iP9oZkZQ0XaZMamFa_5CofjqE04JCudO-vg5SOdf-YW6nLbjj6/exec`
4. **Upload the app files** (this folder, except `apps-script/`) to GitHub as before.
5. Test one payment; check the new **Payments** tab and the buyer's row in **Users**.

## How the sheet is used
- New buyer → new row in **Users**: Phone `07…`, Name "Paid via M-Pesa", Status empty, Expiry today + 365 days.
- Renewal → Expiry moves forward 365 days (from the old expiry if it has not passed, otherwise from today).
- A number with no Expiry never expires and is left as it is. A **Blocked** number cannot pay.
- Every attempt is listed in **Payments** (date, phone, reference, amount, status, activated until, M-Pesa receipt).
- Change the price or days in Script properties: `PRICE_USD` (12), `DAYS_PER_PAYMENT` (365).
