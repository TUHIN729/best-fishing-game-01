// spots.js — the three places you can fish, and what the clock does to them.

export const SPOTS = [
  { id: "reeds", name: "Reed Shallows", key: "1",
    blurb: "Minnow, bream, glass eels at dusk. Gentle water.",
    castBand: [470, 760], depth: 0.35 },
  { id: "channel", name: "Deep Channel", key: "2",
    blurb: "Pike, sturgeon, mullet. Long casts, hard fights.",
    castBand: [700, 1120], depth: 0.8 },
  { id: "pier", name: "Old Pier", key: "3",
    blurb: "Perch and the pier catfish. Snags if you slack.",
    castBand: [560, 940], depth: 0.55 },
];

export const DAY_START_HOUR = 6;   // 06:00, first light
export const DAY_END_HOUR = 20;    // 20:00, last light
export const HOURS_PER_CAST = 0.65;

export function hourLabel(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return String(h).padStart(2, "0") + ":" + String(m).padStart(2, "0");
}

export function timeBandName(hour) {
  if (hour < 8) return "dawn";
  if (hour < 11) return "morning";
  if (hour < 15) return "midday";
  if (hour < 17.5) return "afternoon";
  if (hour < 19) return "golden hour";
  return "dusk";
}

// Sky/water palette keyframes across the day; render-water lerps between them.
export const SKY_KEYS = [
  { hour: 6,  top: "#2e4a6b", mid: "#e8907c", low: "#ffd9a0", water: "#2c5a66", deep: "#173a44", sun: "#ffb37c" },
  { hour: 9,  top: "#4a90c4", mid: "#a8d4e8", low: "#eaf4e0", water: "#2e7d8c", deep: "#1a4a58", sun: "#fff2c0" },
  { hour: 13, top: "#3d84c8", mid: "#9fd0ea", low: "#e8f2dc", water: "#2a7f92", deep: "#174a5c", sun: "#ffffff" },
  { hour: 17, top: "#4a6fa5", mid: "#e8b47c", low: "#ffd9a0", water: "#2c6a74", deep: "#183e4a", sun: "#ffcf8a" },
  { hour: 20, top: "#1e2a4a", mid: "#8a5a7c", low: "#f29a6a", water: "#24455c", deep: "#12262f", sun: "#ff9a5c" },
];

function hexRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}

export function mixColor(a, b, t) {
  const ca = hexRgb(a), cb = hexRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
}

export function paletteAt(hour) {
  const keys = SKY_KEYS;
  if (hour <= keys[0].hour) return keys[0];
  for (let i = 1; i < keys.length; i++) {
    if (hour <= keys[i].hour) {
      const t = (hour - keys[i - 1].hour) / (keys[i].hour - keys[i - 1].hour);
      const out = { hour };
      for (const k of ["top", "mid", "low", "water", "deep", "sun"]) {
        out[k] = mixColor(keys[i - 1][k], keys[i][k], t);
      }
      return out;
    }
  }
  return keys[keys.length - 1];
}

// Sun travels an arc: x across the sky, y up then down.
export function sunPosition(hour) {
  const t = (hour - DAY_START_HOUR) / (DAY_END_HOUR - DAY_START_HOUR);
  return { x: 180 + t * 920, y: 400 - Math.sin(t * Math.PI) * 300, t };
}
