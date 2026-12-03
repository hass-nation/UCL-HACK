# UCL-HACK

## GetSetGo

AI morning commute advisor widget for Londoners. No build step, no dependencies.

## Run with the Python backend (recommended)
    python3 server.py        # http://localhost:8000, Python 3.8+, no packages to install
    python3 tests/test_server.py

The server fetches Open-Meteo and the TfL Unified API, caches results for 5 minutes (`CACHE_TTL`), serves stale data if
an upstream call fails, and exposes `/api/context` and `/api/health`. The status line in the app says
"LIVE · OPEN-METEO + TFL · VIA SERVER" only when both upstream calls succeeded. The server needs outbound internet.

## Run without a backend
Open `index.html` directly, or serve the folder:

    python3 -m http.server 8000

Live data (Open-Meteo, TfL) needs network access; otherwise fallback values are used.

## Install as an app (PWA)
Serve over https or localhost (service workers do not run on `file://`), open on your phone, then
Share > Add to Home Screen (iOS Safari) or Install app (Android Chrome).
The app shell is cached for offline use; live weather and TfL data still need a connection and fall back to defaults.
Bump `VERSION` in `sw.js` whenever you change any file.

## Structure
- `index.html` markup and script loading order
- `css/style.css` styles
- `js/config.js` constants, prior weights, presets, demo scenarios
- `js/geo.js` place coordinates and distance
- `js/data.js` Open-Meteo and TfL fetching
- `js/bandit.js` softmax policy, online updates, localStorage persistence
- `js/advisor.js` duration estimates and reason text
- `js/app.js` state, rendering, events
- `js/lastmile.js` destination-matched walking and cycling group demo
- `js/pwa.js` service worker registration
- `sw.js` offline cache for the app shell
- `manifest.webmanifest` app name, icons, standalone display
- `icons/` app icons

Scripts are classic (non-module) so the app works from `file://`; load order matters.
 

---

**Upstream source:** [hus1643/GetSetGo](https://github.com/hus1643/GetSetGo). Copied into this repository with the original author's permission.
