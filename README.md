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

## What's included
| Module | Route |
|---|---|
| Home, global search, roadmap | `#/` |
| Member registration + digital membership card (scannable QR, print to PDF) | `#/register`, `#/card` |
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
| AI assistant (rule-based demo, English and Gujarati) | `#/assistant` |
| Admin: KPIs, verification queue, revenue model | `#/admin` |

The header buttons switch between English and Gujarati (ગુ / EN) and between light and dark themes.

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
