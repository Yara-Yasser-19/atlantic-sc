# Atlantic S.C. — club app (v2)

Mobile-first Arabic (RTL) web app for Atlantic S.C. / Atlantic Sports Investment: parent side (kids, sports, schedules, booking) and staff side (dashboard, members, renewals, payments, attendance, announcements, backup). One self-contained HTML file at runtime, no network calls, state in `localStorage` (`atlantic_sc_v2`).

## Files
- `index.html` — app shell and screens. **Deliberately not in this repo** (see "Why index.html is missing"); it is in the delivery zip.
- `styles.css` — all styling (deep navy / cyan, crest assets inlined at build time).
- `app.js` — all logic: routing, state, members, renewals, payments, attendance, announcements, backup/restore.
- `assets/crest.png`, `assets/crest_small.png` — crest and favicon. (In this GitHub copy the two PNGs sit at the repo root: the web uploader cannot create folders. The delivery zip keeps them under `assets/`, which is what `build.mjs` expects.)
- `manifest.webmanifest` — PWA metadata.
- `build.mjs` — inlines CSS, JS and both crests into `dist/index.html` (single file, ~178 KB).
- `test.mjs` — parent-side click-through (puppeteer-core + /usr/bin/google-chrome).
- `test2.mjs` — staff-side click-through: every tile, member CRUD, payment, renewal badge + WhatsApp link, attendance, announcements, backup export/restore, 320px overflow.
- `deploy-surge.mjs` — deploys `dist/` to surge.sh (see below).

## Build and test
```
node build.mjs                       # writes dist/index.html
python3 -m http.server 8097 --directory dist &
BASE=http://127.0.0.1:8097/index.html node test.mjs
BASE=http://127.0.0.1:8097/index.html node test2.mjs
```
Both suites print `ERRORS: none` when clean. Screenshots land in `shots/`.

## Deploy (surge.sh)
Live at **https://atlantic-sc.surge.sh/** on Yara's existing surge account (credentials live in the Instinct vault as the login item "Surge.sh exam site"; the username and password are two subfields of that one item).

`deploy-surge.mjs` does it end to end:
1. reads the vault-written files `/home/sandbox/.vault/surge-sh-exam-site-*/username` and `.../password` (create them with the vault `write-file` action, then delete them after deploying),
2. exchanges them for a token: `POST https://surge.surge.sh/token` with HTTP Basic auth (`base64(email:password)`) and body `{}` — a JSON body with the credentials instead of Basic auth returns 401,
3. copies `dist/` into `public-surge/` (plus `200.html` so client routes never 404),
4. runs `npx --yes surge@0.24.6 public-surge atlantic-sc.surge.sh` with `SURGE_LOGIN` / `SURGE_TOKEN` in the environment.

Equivalent by hand, once a token exists:
```
SURGE_LOGIN=<account email> SURGE_TOKEN=<token> npx --yes surge@0.24.6 public-surge atlantic-sc.surge.sh
```

## Why index.html is missing from this repo
GitHub Pages for this repo publishes from `main` / root. Committing `index.html` would bring the site back up at `yara-yasser-19.github.io/atlantic-sc/`, which exposes the GitHub username in a link — the thing that had to go. The app shell is in the delivery zip instead; drop it back next to `styles.css` and `app.js` to rebuild.

## Demo data
Login: phone `01000000000` (any 11-digit number starting `01`), staff code `1234`. Data is per-device.
