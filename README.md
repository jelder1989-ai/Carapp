# Entune Revive

An unofficial replacement for the discontinued **Toyota Entune** app, built for
a 2018 Tacoma (works with any Bluetooth head unit). Toyota shut down Entune's
servers on Oct 30, 2023 and pulled the app from the stores — this project
recreates the usable feature set as an installable web app (PWA), so it can
never be "removed from the App Store" again.

**Why not a perfect clone?** The radio's built-in "Apps" screen depended on
Toyota's now-dead cloud servers and a proprietary protocol — no phone app can
bring that screen back. Everything else can be recreated over the truck's
still-working Bluetooth. See [ENTUNE_RESEARCH.md](ENTUNE_RESEARCH.md) for the
full story.

## Features

- **Audio** — search 30,000+ internet radio stations (NPR, iHeart streams,
  local FM simulcasts…), save presets, and stream to the truck over Bluetooth.
  Station names show on the radio display; steering-wheel play/pause works and
  the track buttons cycle your presets (Media Session → AVRCP).
- **Nav** — destination search that hands off to Apple Maps / Google Maps /
  Waze with voice guidance through the truck speakers, plus one-tap
  Fuel / Coffee / Food / Parking / Toyota Service searches (replaces
  Destination Search & Scout GPS Link as closely as possible).
- **Weather** — current conditions + 5-day forecast from Open-Meteo (no
  account or API key), by GPS or city name.
- **App Suite** — one-tap launchers for the old suite's surviving services:
  Fuel prices, Pandora, iHeartRadio, NPR, Sports, Stocks, Yelp, OpenTable.
- **Setup** — pairing walkthrough for the Tacoma head unit and PWA install
  steps.

No build step, no dependencies, no API keys — plain HTML/CSS/JS.

## Install / use

1. **Host it** (any static host works). Easiest: enable **GitHub Pages** on
   this repo — Settings → Pages → Deploy from branch → select the branch,
   root folder. You'll get a URL like `https://<user>.github.io/Carapp/`.
   (Or run locally: `python3 -m http.server` and open `http://localhost:8000`.)
2. **On your phone**, open that URL:
   - iPhone: Safari → Share → **Add to Home Screen**
   - Android: Chrome → menu → **Add to Home screen**
3. **In the truck**: pair your phone (Setup → Bluetooth → Add New Device),
   press **AUDIO** and choose the **Bluetooth** source. Done — the Setup tab
   in the app has the detailed walkthrough.

## Files

| File | Purpose |
|---|---|
| `index.html` | App UI (Audio / Nav / Weather / Apps / Setup tabs) |
| `app.js` | Radio player + Media Session, weather, nav deep links |
| `styles.css` | Dark automotive theme |
| `sw.js` | Service worker — offline app shell |
| `manifest.webmanifest` | PWA install metadata |
| `ENTUNE_RESEARCH.md` | What happened to Entune and what's recoverable |

*Not affiliated with or endorsed by Toyota. "Entune" is a Toyota trademark;
this is a personal-use replacement.*
