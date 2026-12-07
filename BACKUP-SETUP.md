# Backup to email

Runs through your Apps Script (the same one that checks sign-ins and M-Pesa payments).

## How it works
- The user types their email in the app. The script emails them a 6-digit code (valid 10 minutes).
- After the code, the phone gets a private pass; your sheet keeps only a fingerprint of it.
- Records back up by themselves when the phone is online (after changes, when the app opens, every 5 minutes).
- On a new phone: sign in with the number, tap **Restore from email**, type the email and the code.
- Only registered numbers that are not blocked or expired can back up or restore.

## Your sheet
A tab **Backups (do not edit)** holds one row per email: email, phone, pass fingerprints, version, last update and the packed records.

## Help a customer
- **Can no longer open their old email:** change the **Email** cell of their row to their new email (lower case). They then use Restore from email with the new email.
- **Wants their copy deleted:** delete their row.

## One-time setup
Sending the code email needs permission to send email as you. After updating the script, run any function once (for example `testPayments`) and click **Allow**, then Deploy → Manage deployments → New version.
Google lets a personal account send about 100 emails a day, which is plenty: emails are sent only when someone sets up backup or restores.

# Reviews
Paid users can write a review (1–5 stars and a comment) in Reports → Reviews. Reviews also show on the payment screen, so new visitors can read them.
Your sheet has a tab **Reviews**, with one row per phone number:
- **Hide a review:** type `Hidden` in its Status cell (type `Shown` to bring it back).
- **Answer a review:** type in its Reply cell. It shows under the review as "Reply from PREPFIX".
Changes show in the app within about 5 minutes.
