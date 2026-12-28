# IWM workspace

This folder contains the IWM Phase 1 product prototype and a separate requirements map.

The workspace uses a blue visual theme, responsive layouts, entrance and hover motion, a scrollable left navigation, a city aerial hero photo, and individual service photos for the creative marketplace. The greeting uses the saved profile username; edit it under **Settings → Username**. Photos and web fonts load from Unsplash and Google Fonts, so they need an internet connection. The layout keeps gradient fallbacks if images do not load.

The home workspace now opens with a cinematic blue-to-black aerial hero of Lagos and a working property search, following the master brief's opening-experience direction. Ambient image drift, a light sweep, and gentle card motion run by default; use **Motion** in the top bar to switch them off.

## Run it

Open `index.html` in a browser, or serve this folder with any static file server. There are no package installs or build steps. `requirements-map.html` is the searchable supplementary requirements map.

## Working flows

- Browse, search, filter, save, compare, inspect, and create property listings.
- Create local draft listings that enter a verification queue.
- Send property inquiries into a conversation, send messages, and view notifications.
- Request creative bookings and create project briefs; review and approve project delivery.
- Schedule appointments and create rental and maintenance records.
- Add dated inspection notes, browse connected property history, and create a local passport view.
- Submit non-binding offer records and update their demo negotiation state.
- Add interaction reviews (they are not marked verified in this prototype), support requests, and inspect integration readiness.
- View transparent sample property matching and location context; no AI or map provider is connected.
- Review verification requests, update local review states, and export workspace JSON.
- Edit local profile and regional display preferences.

The seed includes residential, commercial, land, rental, and short-let examples. Search and comparison details include property type, location, price, size, rooms, amenities, condition, and verification state.

## Data and production boundary

The current app is a browser-only working prototype. It stores demo workspace records in `localStorage` on the current browser and device. Use the reset key `iwm-phase1-demo-v1` in browser storage to clear the demo. It does not have server-side authentication, role enforcement, shared multi-user storage, secure uploads, background processing, audit-grade admin logs, or a payment/escrow provider. The finance screen intentionally does not initiate payments or claim that demo records are real transactions.

Those services are required by the master brief before handling real people, documents, credentials, listings, or funds. Credentials and provider integrations must be configured on a backend, never in browser JavaScript. Verification labels in this demo do not represent independent verification.

## Files

- `index.html` — IWM app shell.
- `styles.css` — responsive visual system and layouts.
- `home.css` — cinematic landing hero.
- `motion.css` — ambient movement and the motion toggle.
- `aerial-city.svg` — offline top-down Lagos fallback image if the aerial photo cannot load.
- `app.js` — screens, interactions, sample data, and local persistence.
- `requirements-map.html` — searchable implementation map built from the supplementary brief.

## Roadmap alignment

This app implements the master brief's Phase 1 user experience as a connected prototype. Phase 2 and Phase 3 require additional services and verified business rules, particularly maps/geocoding, document and media storage, identity checks, payment and escrow, AI providers, analytics, monitoring, recovery, and enterprise APIs. The original master brief remains the complete acceptance source.
