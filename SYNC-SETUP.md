# Sync between phone and computer

Nothing to set up. Sync runs through your Apps Script (the same one that checks sign-ins
and M-Pesa payments). Users no longer see any Google sign-in page.

## How it works
- The user makes up a **sync code** (at least 6 letters or numbers; capitals and spaces are ignored).
- The app locks (encrypts) the records with that code **before** they leave the device.
- Your sheet gets a tab **"Sync (do not edit)"**: one row per phone number holding only the
  locked copy and a fingerprint of the code. You cannot read the records, and nobody can open
  or overwrite them without the code. After 10 wrong codes a number is locked out for an hour.
- Only numbers that are registered, not blocked and not expired can sync.
- Changes sync by themselves when online (after each change, when the app opens, and every 5 minutes).

## How users use it
- First device: Reports > **Turn on sync**, make up a code, type it twice, write it down.
- Other phone or computer: sign in with the same number, tap **Turn on sync** on Home, type the same code.
- Forgot the code: on a device where sync is on, Reports > **Show my sync code**.

## If a customer has lost the code on every device
Delete that number's row in the **Sync (do not edit)** tab. Their records stay on their devices;
they turn on sync again with a new code.
