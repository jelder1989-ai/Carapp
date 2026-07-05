/* Entune Revive — app logic
 *
 * Audio: streams internet radio through the phone's Bluetooth link to the
 * truck (A2DP). Media Session metadata puts station/track names on the
 * head-unit display and makes the steering-wheel controls work (AVRCP).
 * Weather: Open-Meteo (no API key). Nav: deep links into the user's maps app.
 */
"use strict";

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

/* ================= tabs ================= */
$$(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    $$(".tab").forEach((t) => t.classList.toggle("active", t === tab));
    $$(".panel").forEach((p) =>
      p.classList.toggle("active", p.id === "panel-" + tab.dataset.panel)
    );
  });
});

/* ================= radio ================= */
// Public community mirrors of the radio-browser.info directory.
const RB_SERVERS = [
  "https://de1.api.radio-browser.info",
  "https://fi1.api.radio-browser.info",
  "https://at1.api.radio-browser.info",
];

async function radioApi(path) {
  let lastErr;
  for (const base of RB_SERVERS) {
    try {
      const res = await fetch(base + path, {
        headers: { "User-Agent": "EntuneRevive/1.0" },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      return await res.json();
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr;
}

const player = $("#player");
const state = { current: null, playing: false };

function loadPresets() {
  try {
    return JSON.parse(localStorage.getItem("presets") || "[]");
  } catch {
    return [];
  }
}
function savePresets(list) {
  localStorage.setItem("presets", JSON.stringify(list));
}
function isPreset(st) {
  return loadPresets().some((p) => p.stationuuid === st.stationuuid);
}

function stationLi(st) {
  const li = document.createElement("li");
  li.className = "station";
  if (state.current && state.current.stationuuid === st.stationuuid) {
    li.classList.add("playing");
  }

  const icon = document.createElement("div");
  icon.className = "st-icon";
  if (st.favicon) {
    const img = document.createElement("img");
    img.src = st.favicon;
    img.alt = "";
    img.onerror = () => { icon.textContent = "\u{1F4FB}"; };
    icon.appendChild(img);
  } else {
    icon.textContent = "\u{1F4FB}";
  }

  const meta = document.createElement("div");
  meta.className = "st-meta";
  const name = document.createElement("div");
  name.className = "st-name";
  name.textContent = st.name;
  const tags = document.createElement("div");
  tags.className = "st-tags";
  tags.textContent = [st.tags, st.state || st.country]
    .filter(Boolean)
    .join(" · ");
  meta.append(name, tags);

  const fav = document.createElement("button");
  fav.className = "st-fav" + (isPreset(st) ? " on" : "");
  fav.textContent = "★";
  fav.setAttribute("aria-label", "Save preset");
  fav.addEventListener("click", (e) => {
    e.stopPropagation();
    let presets = loadPresets();
    if (isPreset(st)) {
      presets = presets.filter((p) => p.stationuuid !== st.stationuuid);
    } else {
      presets.push(st);
    }
    savePresets(presets);
    renderPresets();
    fav.classList.toggle("on", isPreset(st));
  });

  li.append(icon, meta, fav);
  li.addEventListener("click", () => play(st));
  return li;
}

function renderStations(listEl, stations, emptyMsg) {
  listEl.innerHTML = "";
  if (!stations.length) {
    const li = document.createElement("li");
    li.className = "empty-state";
    li.textContent = emptyMsg;
    listEl.appendChild(li);
    return;
  }
  stations.forEach((st) => listEl.appendChild(stationLi(st)));
}

function renderPresets() {
  renderStations(
    $("#preset-list"),
    loadPresets(),
    "Tap the ★ on any station to save it here."
  );
}

async function loadPopular() {
  try {
    const stations = await radioApi(
      "/json/stations/search?countrycode=US&order=clickcount&reverse=true&hidebroken=true&limit=15"
    );
    renderStations($("#station-list"), stations, "No stations found.");
  } catch {
    renderStations(
      $("#station-list"),
      [],
      "Couldn't reach the station directory. Check your connection and try a search."
    );
  }
}

async function searchStations(q) {
  $("#stations-title").textContent = `Results for “${q}”`;
  renderStations($("#station-list"), [], "Searching…");
  try {
    const stations = await radioApi(
      "/json/stations/search?name=" +
        encodeURIComponent(q) +
        "&order=clickcount&reverse=true&hidebroken=true&limit=25"
    );
    renderStations($("#station-list"), stations, "No stations matched.");
  } catch {
    renderStations($("#station-list"), [], "Search failed — check your connection.");
  }
}

function play(st) {
  state.current = st;
  player.src = st.url_resolved || st.url;
  player.play().catch(() => setNowPlaying(st, false));
  setNowPlaying(st, true);
  // refresh "playing" highlight
  $$("#station-list .station, #preset-list .station").forEach((li) =>
    li.classList.remove("playing")
  );
}

function setNowPlaying(st, playing) {
  state.playing = playing;
  const box = $("#now-playing");
  box.hidden = false;
  $("#np-title").textContent = st ? st.name : "Nothing playing";
  $("#np-sub").textContent = st
    ? playing
      ? "Streaming to your Tacoma"
      : "Paused"
    : "Pick a station below";
  $("#np-toggle").innerHTML = playing ? "&#10074;&#10074;" : "&#9654;";

  const art = $("#np-art");
  art.innerHTML = "";
  if (st && st.favicon) {
    const img = document.createElement("img");
    img.src = st.favicon;
    img.alt = "";
    img.onerror = () => { art.textContent = "♫"; };
    art.appendChild(img);
  } else {
    art.textContent = "♫";
  }

  // Media Session: this is what shows on the head-unit display and lets
  // steering-wheel / radio buttons control playback over AVRCP.
  if ("mediaSession" in navigator && st) {
    navigator.mediaSession.metadata = new MediaMetadata({
      title: st.name,
      artist: "Entune Revive",
      album: st.tags || "Internet Radio",
      artwork: st.favicon ? [{ src: st.favicon }] : [],
    });
    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }
}

$("#np-toggle").addEventListener("click", togglePlayback);
function togglePlayback() {
  if (!state.current) return;
  if (player.paused) {
    player.play().catch(() => {});
    setNowPlaying(state.current, true);
  } else {
    player.pause();
    setNowPlaying(state.current, false);
  }
}

player.addEventListener("playing", () => state.current && setNowPlaying(state.current, true));
player.addEventListener("pause", () => state.current && setNowPlaying(state.current, false));
player.addEventListener("error", () => {
  if (state.current) {
    $("#np-sub").textContent = "Stream unavailable — try another station";
  }
});

if ("mediaSession" in navigator) {
  navigator.mediaSession.setActionHandler("play", togglePlayback);
  navigator.mediaSession.setActionHandler("pause", togglePlayback);
  // Steering-wheel track buttons cycle through presets.
  const step = (dir) => {
    const presets = loadPresets();
    if (!presets.length || !state.current) return;
    const i = presets.findIndex((p) => p.stationuuid === state.current.stationuuid);
    const next = presets[(i + dir + presets.length) % presets.length];
    play(next);
  };
  navigator.mediaSession.setActionHandler("nexttrack", () => step(1));
  navigator.mediaSession.setActionHandler("previoustrack", () => step(-1));
}

$("#station-search-btn").addEventListener("click", () => {
  const q = $("#station-search").value.trim();
  if (q) searchStations(q);
});
$("#station-search").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("#station-search-btn").click();
});

/* ================= navigation ================= */
function openNav(app, query) {
  const q = encodeURIComponent(query);
  const urls = {
    apple: `https://maps.apple.com/?daddr=${q}&dirflg=d`,
    google: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    waze: `https://waze.com/ul?q=${q}&navigate=yes`,
  };
  window.open(urls[app], "_blank");
}

$$("[data-navapp]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const dest = $("#dest-input").value.trim();
    if (!dest) {
      $("#dest-input").focus();
      $("#dest-input").placeholder = "Type a destination first…";
      return;
    }
    openNav(btn.dataset.navapp, dest);
  });
});

$$("[data-poi]").forEach((tile) => {
  tile.addEventListener("click", () => {
    // "near me" category search; iOS hands maps.apple.com to Apple Maps,
    // Android hands google.com/maps to Google Maps.
    const q = encodeURIComponent(tile.dataset.poi);
    const isApple = /iPhone|iPad|Macintosh/.test(navigator.userAgent);
    window.open(
      isApple
        ? `https://maps.apple.com/?q=${q}`
        : `https://www.google.com/maps/search/?api=1&query=${q}`,
      "_blank"
    );
  });
});

/* ================= weather ================= */
const WMO = {
  0: ["Clear", "☀️"], 1: ["Mostly clear", "\u{1F324}️"],
  2: ["Partly cloudy", "⛅"], 3: ["Overcast", "☁️"],
  45: ["Fog", "\u{1F32B}️"], 48: ["Icy fog", "\u{1F32B}️"],
  51: ["Light drizzle", "\u{1F326}️"], 53: ["Drizzle", "\u{1F326}️"],
  55: ["Heavy drizzle", "\u{1F327}️"], 61: ["Light rain", "\u{1F326}️"],
  63: ["Rain", "\u{1F327}️"], 65: ["Heavy rain", "\u{1F327}️"],
  66: ["Freezing rain", "\u{1F327}️"], 67: ["Freezing rain", "\u{1F327}️"],
  71: ["Light snow", "\u{1F328}️"], 73: ["Snow", "\u{1F328}️"],
  75: ["Heavy snow", "❄️"], 77: ["Snow grains", "\u{1F328}️"],
  80: ["Showers", "\u{1F326}️"], 81: ["Showers", "\u{1F327}️"],
  82: ["Heavy showers", "\u{1F327}️"], 85: ["Snow showers", "\u{1F328}️"],
  86: ["Snow showers", "\u{1F328}️"], 95: ["Thunderstorm", "⛈️"],
  96: ["Thunderstorm w/ hail", "⛈️"], 99: ["Thunderstorm w/ hail", "⛈️"],
};
const wmo = (code) => WMO[code] || ["—", "\u{1F321}️"];

async function fetchWeather(lat, lon, placeName) {
  $("#weather-card").innerHTML = '<div class="empty-state">Loading forecast…</div>';
  try {
    const url =
      "https://api.open-meteo.com/v1/forecast" +
      `?latitude=${lat}&longitude=${lon}` +
      "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m" +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min" +
      "&temperature_unit=fahrenheit&wind_speed_unit=mph&timezone=auto&forecast_days=5";
    const res = await fetch(url);
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();

    const c = data.current;
    const [desc, icon] = wmo(c.weather_code);
    $("#weather-card").innerHTML = `
      <div class="wx-now">
        <div class="wx-icon">${icon}</div>
        <div>
          <div class="wx-temp">${Math.round(c.temperature_2m)}°F</div>
          <div class="wx-desc">${desc} · feels like ${Math.round(c.apparent_temperature)}°
            · wind ${Math.round(c.wind_speed_10m)} mph</div>
        </div>
      </div>
      <div class="wx-place">${placeName || "Your location"}</div>`;

    const days = $("#weather-daily");
    days.innerHTML = "";
    data.daily.time.forEach((iso, i) => {
      const [dDesc, dIcon] = wmo(data.daily.weather_code[i]);
      const day =
        i === 0
          ? "Today"
          : new Date(iso + "T12:00").toLocaleDateString(undefined, { weekday: "short" });
      const li = document.createElement("li");
      li.innerHTML = `
        <span class="d-day">${day}</span>
        <span>${dIcon} ${dDesc}</span>
        <span><span class="d-hi">${Math.round(data.daily.temperature_2m_max[i])}°</span>
          <span class="d-lo">${Math.round(data.daily.temperature_2m_min[i])}°</span></span>`;
      days.appendChild(li);
    });
  } catch {
    $("#weather-card").innerHTML =
      '<div class="empty-state">Couldn’t load the forecast — check your connection.</div>';
  }
}

$("#weather-refresh").addEventListener("click", () => {
  if (!navigator.geolocation) return;
  $("#weather-card").innerHTML = '<div class="empty-state">Finding you…</div>';
  navigator.geolocation.getCurrentPosition(
    (pos) => fetchWeather(pos.coords.latitude, pos.coords.longitude),
    () => {
      $("#weather-card").innerHTML =
        '<div class="empty-state">Location denied — type a city below instead.</div>';
    },
    { timeout: 10000 }
  );
});

$("#weather-city-btn").addEventListener("click", async () => {
  const city = $("#weather-city").value.trim();
  if (!city) return;
  try {
    const res = await fetch(
      "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" +
        encodeURIComponent(city)
    );
    const data = await res.json();
    const hit = data.results && data.results[0];
    if (!hit) {
      $("#weather-card").innerHTML =
        '<div class="empty-state">City not found — try again.</div>';
      return;
    }
    fetchWeather(hit.latitude, hit.longitude, `${hit.name}, ${hit.admin1 || hit.country}`);
  } catch {
    $("#weather-card").innerHTML =
      '<div class="empty-state">Lookup failed — check your connection.</div>';
  }
});
$("#weather-city").addEventListener("keydown", (e) => {
  if (e.key === "Enter") $("#weather-city-btn").click();
});

/* ================= boot ================= */
renderPresets();
loadPopular();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  });
}
