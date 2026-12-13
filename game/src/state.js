// state.js — one day's state: clock, creel, coins, gear, and the current cast.

import { SPECIES } from "./species.js";
import { DAY_START_HOUR } from "./spots.js";

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WATER_Y = 452;          // the surface line
export const DOCK_X = 268;           // where the angler stands
export const ROD_TIP = { x: 512, y: 252 };

// Gear tracks: each tier changes the cast or the fight, never just a number.
export const GEAR = [
  { id: "rod", name: "Rod", tiers: ["Bamboo Pole", "Cane Rod", "Carbon Rod", "Glass-Eel Rod"],
    prices: [0, 40, 110, 240], effect: "longer casts, softer hook-set" },
  { id: "line", name: "Line", tiers: ["Cotton Line", "Braided Line", "Silk Line", "Spider Line"],
    prices: [0, 35, 95, 210], effect: "holds more tension before snapping" },
  { id: "lure", name: "Lure", tiers: ["Bread Crumb", "Brass Spoon", "Moon Moth", "Aurora Fly"],
    prices: [0, 45, 120, 260], effect: "rare fish notice you sooner" },
  { id: "bait", name: "Bait", tiers: ["Plain Worm", "Honey Worm", "Glow Grub", "Dusk Paste"],
    prices: [0, 30, 85, 190], effect: "faster, surer bites" },
];

export function gearTier(state, id) {
  return state.gear[id] || 0;
}
export function castReach(state) { return 0.72 + 0.14 * gearTier(state, "rod"); }
export function tensionCap(state) { return 1 + 0.22 * gearTier(state, "line"); }
export function biteSpeed(state) { return 1 + 0.3 * gearTier(state, "bait"); }

// Small seeded RNG so ?seed= screenshots and replays are deterministic.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createGameState(seed) {
  const log = {};
  for (const s of SPECIES) log[s.id] = { count: 0, bestKg: 0 };
  return {
    rng: makeRng(seed),
    seed,
    time: 0,                       // seconds since load, for animation
    hour: DAY_START_HOUR + 0.4,
    day: 1,
    phase: "aim",                  // aim|charging|flying|waiting|bite|reeling|caught|dayend
    panel: null,                   // null | "ledger" (log + shop)
    spotIndex: 1,
    aimAngle: -0.72,               // radians from horizontal, up is negative
    power: 0, powerDir: 1,
    lure: { x: ROD_TIP.x, y: ROD_TIP.y, vx: 0, vy: 0 },
    bobber: { x: 820, y: WATER_Y, dip: 0 },
    castX: 820,
    waitTimer: 0, nibbleAt: 0, biteAt: 0, biteTimer: 0, nibbling: 0,
    shadows: [],                   // fish silhouettes circling the bobber
    hooked: null,                  // {species, kg, value, quality}
    fight: null,                   // {distance, tension, stamina, mode, modeTimer, slack, runDir}
    creel: [],                     // [{speciesId, kg, value}]
    coins: 30,
    dayWorth: 0,                   // total value of everything caught today
    casts: 0, hookedCount: 0, lostCount: 0,
    gear: { rod: 0, line: 0, lure: 0, bait: 0 },
    log,
    banner: null,                  // {text, sub, until}
    toast: null,
    lastCatch: null,
    ripples: [], splashes: [], floaters: [],
    reelHeld: false,
    frozen: false,                 // screenshot mode: hold one composed frame
    muted: false,
  };
}

export function setBanner(state, text, sub, seconds) {
  state.banner = { text, sub: sub || "", until: state.time + (seconds || 2.4) };
}

export function addRipple(state, x, strength) {
  state.ripples.push({ x, r: 4, alpha: 0.75 * (strength || 1), speed: 34 + 30 * (strength || 1) });
  if (state.ripples.length > 40) state.ripples.shift();
}

export function addSplash(state, x, y, count, power) {
  for (let i = 0; i < count; i++) {
    const a = -Math.PI / 2 + (state.rng() - 0.5) * 1.7;
    const sp = (60 + state.rng() * 150) * (power || 1);
    state.splashes.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      life: 0.45 + state.rng() * 0.4, r: 1.6 + state.rng() * 2.6,
    });
  }
  if (state.splashes.length > 220) state.splashes.splice(0, state.splashes.length - 220);
}

export function recordCatch(state, species, kg, value) {
  state.creel.push({ speciesId: species.id, kg, value });
  state.coins += value;
  state.dayWorth += value;
  const entry = state.log[species.id];
  entry.count += 1;
  if (kg > entry.bestKg) entry.bestKg = kg;
  state.lastCatch = { species, kg, value, at: state.time };
}

export function speciesSeenCount(state) {
  return SPECIES.filter((s) => state.log[s.id].count > 0).length;
}

export function startNewDay(state) {
  const fresh = createGameState(state.seed + state.day * 7919);
  fresh.day = state.day + 1;
  fresh.coins = state.coins;
  fresh.gear = state.gear;
  fresh.log = state.log;
  fresh.muted = state.muted;
  return fresh;
}
