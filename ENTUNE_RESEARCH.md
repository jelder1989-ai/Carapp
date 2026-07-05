# Toyota Entune Research — 2018 Tacoma

Research notes behind **Entune Revive**, explaining what Entune was, why the app
disappeared, what is technically recoverable, and what is not.

## What Entune was on the 2018 Tacoma

The 2018 Tacoma shipped with **Entune Audio / Audio Plus / Premium Audio**
head units. The "Apps" button on the radio was powered by the **Entune App
Suite**: you installed the Entune companion app on your phone, paired over
Bluetooth, and the head unit used your phone's data connection to reach
Toyota's cloud services. The suite included:

- **Scout GPS Link** (Telenav) — phone-powered turn-by-turn maps *drawn on the
  head-unit screen* (the Tacoma's substitute for built-in navigation)
- **Destination Search** — POI search from the radio
- Streaming audio integrations: **Pandora, iHeartRadio, Slacker/LiveXLive, NPR One**
- Info panels: **Fuel prices, Sports, Stocks, Traffic, Weather**
- **Yelp, OpenTable, MovieTickets.com**

## Why the app is gone

- Toyota replaced the Entune brand with the **Toyota app** around December 2020
  and removed the Entune app from the App Store / Play Store.
- On **October 30, 2023**, Toyota permanently shut down the App Suite backend:
  Scout GPS Link, Destination Search, iHeartRadio, NPR One, LiveXLive, and the
  Fuel/Sports/Stocks/Traffic/Weather panels all stopped working
  ([Toyota's official retirement notice](https://support.toyota.com/s/article/Toyota-App-Suite-Retirement?language=en_US)).
- The replacement Toyota app does **not** support the 2018 App Suite head units.

## Why a 1:1 recreation is impossible

The Entune phone app was mostly a **relay**: the head unit sent requests over a
proprietary Bluetooth data channel, the phone forwarded them to Toyota/Telenav
cloud servers, and the responses were rendered by firmware on the head unit.
That means:

1. **The servers are gone.** Even a perfect clone of the phone app would relay
   requests to endpoints that no longer exist. Scout GPS Link's provider
   (Telenav) shut the service down too.
2. **The protocol is proprietary and unpublished.** Unlike Toyota's later
   Entune 3.0 "App Suite Connect" (built on the open-source SmartDeviceLink),
   the 2018-generation App Suite protocol was never opened or publicly
   reverse-engineered.
3. **The head unit's "Apps" screen is firmware-locked** to that protocol; there
   is no supported way for a third-party app to draw on it.

## What still works — and what this project uses

Toyota's shutdown did **not** touch the standard Bluetooth profiles in the
head unit:

| Capability | Profile | Status |
|---|---|---|
| Hands-free calling | HFP | ✅ works |
| Audio streaming from any phone app | A2DP | ✅ works |
| Song/station name on the radio display | AVRCP metadata | ✅ works |
| Steering-wheel & radio play/pause/track buttons | AVRCP | ✅ works |
| Siri Eyes Free / Google Assistant via talk button | HFP | ✅ works |
| USB iPod/MP3 playback | — | ✅ works |
| "Apps" screen (Scout GPS Link, Destination Search…) | proprietary | ❌ gone forever |

**Entune Revive** recreates the App Suite's *functionality* on the phone and
routes it through those working channels: internet radio with metadata pushed
to the head unit via the Media Session API (→ AVRCP), weather from Open-Meteo,
navigation via the phone's maps app with voice guidance through the truck
speakers, and one-tap launchers for the old App Suite services that still
exist as their own apps.

It ships as a **PWA** (installable web app) specifically because the original
complaint — "the app is no longer available in the App Store" — can't happen
to it: it installs straight from a URL via *Add to Home Screen*.

## Hardware alternatives (if you want the head-unit screen back)

Not part of this project, but for completeness:

- **Aftermarket head unit** with wireless CarPlay/Android Auto (Pioneer,
  Alpine, Kenwood; ~$400–900 installed) — the most common fix on Tacoma forums.
- **OEM-style upgrade**: swap in a 2020+ Tacoma head unit with
  CarPlay/Android Auto (used OEM units run ~$300–600, plus harness work).

## Sources

- [Toyota App Suite Retirement (official)](https://support.toyota.com/s/article/Toyota-App-Suite-Retirement?language=en_US)
- [Toyota Entune — Wikipedia](https://en.wikipedia.org/wiki/Toyota_Entune)
- [Tacoma World: App Suite discontinued?](https://www.tacomaworld.com/threads/app-suite-discontinued.815891/)
- [Tacoma World: Entune Discontinued? Now Toyota App](https://www.tacomaworld.com/threads/entune-discontinued-now-toyota-app.688235/)
- [ToyotaNation: All Entune apps sunset Oct 30, 2023](https://www.toyotanation.com/threads/all-entune-apps-sunset-oct-30-2023.1771316/)
- [Toyota Owners: Scout GPS connected services](https://www.toyota.com/entune/support/eap/scout-gps/)
- [Entune Audio quick reference guide (PDF)](https://www.toyota.com/content/dam/toyotaowners/pdfs/Legacy_QRG_Toyota_Entune.pdf)
