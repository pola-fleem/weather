# Weather (React + Vite + Tailwind + GSAP)

Rename the app in src/config.js (APP_NAME).

APIs (all listed in https://github.com/public-apis/public-apis, no key needed):
- Open-Meteo: forecast + city search fallback
- Nominatim (OpenStreetMap): reverse geocoding (your area) + city search
- GeoJS / ipapi.co: approximate location when GPS is unavailable
- BigDataCloud client endpoint: reverse-geocoding fallback (not in the list)

## Option A — no tools needed
Open `weather.html` (double-click).

## Option B — development
    npm install
    npm run dev

## Install on a phone
This project can be installed as a Progressive Web App (PWA). Build it with `npm run build`, then host the contents of `dist/` on an HTTPS website. Open that website on the phone and install it from the browser menu (Chrome on Android: **Install app**; Safari on iPhone: **Share → Add to Home Screen**). The location feature requires a secure site such as HTTPS or localhost.

## Build one single HTML file
    npm run build      # result: dist/index.html

## Deploy to Vercel

Deploy the project root: the folder containing `package.json`, `vercel.json`, and `src/`. Use the Vite framework preset, `npm run build` as the build command, and `dist` as the output directory. Build tools are regular dependencies so Vercel can find Vite during production builds.

The app uses browser-accessible weather and geocoding APIs directly. The Vercel config supports the single-page app fallback and keeps the PWA service worker from being stuck behind a long-lived browser cache.

Vercel uses Node.js `20.19.0` or newer for the current Vite build.
