# Connect Rana Connect to a Google Sheet (about 5 minutes)

> **Already set up? Update to the latest script (version 3)**
> 1. Open your sheet → **Extensions → Apps Script**.
> 2. Copy the line `const ADMIN_PASSWORD = '…';` somewhere safe, because you'll lose it in the next step.
> 3. Select everything in `Code.gs`, delete it, paste in the new [`Code.gs`](Code.gs), and put your password back in.
> 4. **Save**, then run **setup** once. This adds the **Records** tab.
> 5. **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy.** The link stays the same.
>
> Check: opening the link should show `"version":3`.

After this setup, join requests and admin approvals are shared across all phones and browsers. You don't need a database. Every request becomes a row in your Google Sheet.

## 1. Create the sheet and paste the script
1. Go to https://sheets.new to create a new Google Sheet. Name it **Rana Connect – Join requests**.
2. In the menu, open **Extensions → Apps Script**.
3. Delete everything in `Code.gs`, then paste in the whole of [`Code.gs`](Code.gs) from this folder.
4. Near the top, change
   ```js
   const ADMIN_PASSWORD = 'CHANGE_ME';
   ```
   to your own admin password. This password stays inside your Google account and never appears in the public app.
5. Click **Save** (💾).

## 2. Run setup once
1. In the toolbar's function dropdown, choose **setup**, then click **Run**.
2. Google asks for permission. Click **Review permissions**, pick your account, then **Advanced → Go to (project) → Allow**.
   *Google shows this warning for every new script you write yourself.*
3. Go back to the sheet. A tab called **Join requests** now has the column headings.

## 3. Publish it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear ⚙ next to "Select type" and choose **Web app**.
3. Set:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy** and copy the **Web app URL**. It looks like
   `https://script.google.com/macros/s/AKfy…/exec`

## 4. Connect the app
Put the link in `js/config.js`:
```js
window.RC_CONFIG = {
  sheetUrl: 'https://script.google.com/macros/s/AKfy…/exec'
};
```
Then commit and push. Phones pick up the link on their next visit.

## Two tabs in your sheet
- **Join requests:** one row per person who asks to join, with their status (pending, approved or rejected) and a scrambled PIN.
- **Records:** everything members do in the app, one row each: feed posts (with photos), likes, RSVPs, mentor bookings, jobs, applications, business listings, matrimony profiles and interests, messages, news and events.

Don't edit or re-order the columns by hand. Deleting a row in **Records** removes that item for everyone.

## Logging in
- **Members:** mobile number + the 4–6 digit PIN they chose when joining, on any phone or computer.
- **Forgot PIN:** the admin opens **Admin → Members & PIN reset → Reset PIN** and tells the member the temporary PIN privately.
- **Admin:** use the separate address **`…/rana-connect/admin/`** with username `admin` and the password set in the script.

## How it works
| Who | What happens |
|---|---|
| Applicant (any device) | **Request to join** adds a row with status `pending`. Their screen checks every 6 seconds and opens the app as soon as the status changes. |
| Admin (any device) | Logs in with the password from step 1, then sees pending requests under **Admin → Join requests**. **Approve** or **Reject (with a reason)** updates the row. |
| Approved members | Their directory also shows the other approved members from the sheet (without phone numbers). |
| Committee | Can open the sheet at any time to see every request and decision. |

## Good to know
- **Editing the script later:** go to **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The link stays the same.
- **Admin login:** lasts 6 hours, then the admin logs in again.
- **Privacy:** the sheet contains applicants' names and phone numbers. Share it only with committee members who need it.
- **What's synced:** everything members do. The built-in sample content (sample posts, businesses, profiles and so on) is the same on every phone, and real activity is added on top.
- **Photos:** compressed to about 30–45 KB each so they fit in one sheet cell. That's fine for hundreds of posts, but it's not a photo library.
- **Disconnecting:** set `sheetUrl` back to `''` to return to the single-device demo, where the demo login is admin / Rana@2026.
