# Rana Connect — demo (Progressive Web App)

*Connect People. Create Opportunities. Grow Together.*

**Live demo:** https://initiator-2002.github.io/rana-connect/ (GitHub Pages — every push to `main` redeploys)

A working demonstration of the proposed Rana Samaj community platform. It's plain HTML/CSS/JS with no backend and no build step. All data is fictional and is saved only in the visitor's browser (localStorage).

## Run locally
```bash
cd "Rana connect"
python3 -m http.server 8765
# open http://localhost:8765
```
The page also opens from `index.html` directly, but the offline and install features need `http://localhost` or `https://`.

## Install on a phone
A PWA can only be installed from an **HTTPS** address. To get one, host the folder for free:
- **Netlify Drop**: drag the whole folder onto https://app.netlify.com/drop
- **GitHub Pages / Vercel / Cloudflare Pages**: also work. No build step is needed.

Then on the phone:
- **Android (Chrome)**: tap **Install app** in the header.
- **iPhone (Safari)**: tap Share, then **Add to Home Screen**. The in-app **Install app** button shows these steps.

After the first visit, the app works offline.

## Before presenting
- Open **Admin → Reset demo data** so the sample posts show fresh timestamps.
- After changing any file, bump `VERSION` in `sw.js` so installed phones get the update.

## Access: members only
- A visitor sees only the welcome page and can **request to join**. The form asks for name, mobile, father's or guardian's name, native place (vatan) and an optional Samaj reference.
- Until approved, the applicant sees only the **"request under review"** status page. Every other page redirects there.
- The **single Samaj admin** logs in at `#/login`, opens **Admin → Join requests**, reviews each request against a checklist, and approves it or rejects it with a reason.
- Once approved, the member gets the full app, the digital card and a directory listing. The Admin link is only visible while the admin is logged in.

> **Sharing across devices (Google Sheet):** connect a Google Sheet and join requests and approvals work across all phones and browsers. A request made on one phone can be approved by the admin on another. Setup takes about 5 minutes; see [google-apps-script/SETUP.md](google-apps-script/SETUP.md). With the sheet connected, the admin password is checked inside Google, not in the public code.
>
> **Without the sheet** (`sheetUrl: ''` in `js/config.js`), everything stays on one device and the demo login is used.

## What's included
| Module | Route |
|---|---|
| Welcome page (guests) / request status (applicants) / home (members) | `#/` |
| Request to join, digital membership card (scannable QR, print to PDF) | `#/register`, `#/card` |
| Admin login and dashboard: join requests, verifications, KPIs, revenue model | `#/login`, `#/admin` |
| People directory + profiles, Global Connect | `#/directory`, `#/member/:id`, `#/global` |
| Community feed (Ask Rana Connect) | `#/feed` |
| Rana Bazaar marketplace | `#/bazaar` |
| Industry Connect: requirements, quotations and vendors | `#/industry` |
| Career & jobs | `#/careers` |
| Education: scholarships, study abroad, guidance | `#/education` |
| Book a mentor (15 or 30 minutes) | `#/mentors` |
| Rana Talent (achievements) | `#/talent` |
| Samaj events + RSVP | `#/events` |
| Helping Hands + blood donor finder | `#/help` |
| **Rana Matrimony**: voluntary, verified, first name and initial only, no public photos, legal minimum ages enforced | `#/matrimony` |
| **Health Connect**: community doctors, health camps, emergency 112/108 | `#/health` |
| **Startup Connect**: ideas, stages, co-founder/mentor/investor needs | `#/startup` |
| **Rana News**: notices, committee updates, announcements | `#/news` |
| AI assistant (rule-based demo, English and Gujarati) | `#/assistant` |

Every module page has a **Home** button. The header buttons switch between English and Gujarati (ગુ / EN) and between light and dark themes.

## Files
```
index.html            app shell
manifest.webmanifest  PWA manifest (name, icons, shortcuts)
sw.js                 service worker (offline cache)
css/styles.css        styles
js/app.js             router, views, actions
js/data.js            fictional sample data
js/icons.js           inline SVG icons
js/vendor/qrcode.min.js  QR code library (qrcodejs 1.0.0, MIT)
icons/                app icons
```

## Path to production (after committee approval)
React (web) + React Native or this PWA (mobile) → Java 21 / Spring Boot REST APIs (Spring Security, JWT, OTP) → PostgreSQL + cloud file storage. Start as a modular monolith.
