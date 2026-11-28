# Connect Rana Connect to a Google Sheet (about 5 minutes)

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
- **What's synced:** only join requests and approvals. The other modules (posts, jobs and so on) still use the sample data on each phone.
- **Disconnecting:** set `sheetUrl` back to `''` to return to the single-device demo, where the demo login is admin / Rana@2026.
