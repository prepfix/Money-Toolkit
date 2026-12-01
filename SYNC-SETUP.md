# Sync between phone and computer (setup, about 10 minutes, once)

Records are saved as one small file in the user's own Google Drive **hidden app folder**
(`drive.appdata`). Only this app can open it; it does not show in the user's Drive and
the developer cannot read it. The file is named after the phone number, so one Google
account can keep several numbers apart.

## 1. Google Client ID (free)
1. Go to https://console.cloud.google.com and create a project (e.g. `prepfix-money`).
2. **APIs & Services > Library**: search **Google Drive API**, click **Enable**.
3. **APIs & Services > OAuth consent screen**: choose **External**, fill the app name
   (PREPFIX My Money Toolkit), your support email, save. Then **Publish app** (move
   from "Testing" to "In production"). The `drive.appdata` scope is non-sensitive, so
   Google does not require verification.
4. **Credentials > Create credentials > OAuth client ID > Web application.**
   Under **Authorized JavaScript origins** add exactly: `https://prepfix.github.io`
   (no path, no trailing slash). Leave redirect URIs empty. Create.
5. Copy the Client ID (ends in `.apps.googleusercontent.com`).
6. In `index.html` find `const GCID='PASTE_GOOGLE_CLIENT_ID';` and paste it between
   the quotes. Upload the files to GitHub as before.

## 2. Allow the same number on more than one device (REQUIRED)
The sign-in check in your Apps Script currently answers `device` ("This number is
already used on another phone"), so a second phone or a computer is refused before the
app opens. Change the script so a number may have several devices, for example up to 3,
and keep your existing blocked/expired/unregistered checks. (Share the script and I will
make the exact change.)

## How users use it
- First device: Reports > **Connect Google account**, pick the Google account.
- New phone/computer: sign in with the same number, tap **Connect Google** on Home,
  choose the same Google account. Records appear. After that it syncs by itself.
- If the device has its own records AND Google has a copy, the app asks: Merge both,
  or use the Google copy (a backup file is saved first).

## Good to know
- Works offline; changes upload when internet returns.
- Google sign-in tokens last 1 hour. When one expires the app may need a single tap on
  **Sync now** (or any tap) to reconnect; no data is lost meanwhile.
- Deleting a record on one device deletes it on all. Restoring an old backup FILE while
  sync is on replaces records on all devices (the app warns).
- Manual backup/restore and CSV export still work.
