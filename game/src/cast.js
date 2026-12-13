// cast.js — aiming, the power meter, lure flight, and reading the bite.
// The catch needs reading, not mashing: nibbles are lies, the real bite dips deep.

import { ROD_TIP, WATER_Y, addRipple, addSplash, castReach, biteSpeed, gearTier, setBanner } from "./state.js";
import { SPOTS, HOURS_PER_CAST, DAY_END_HOUR } from "./spots.js";
import { pickSpecies, rollWeight, catchValue } from "./species.js";
import { playCastWhoosh, playSplash, playNibble, playBite } from "./audio.js";

export const AIM_MIN = -1.25;
export const AIM_MAX = -0.28;

export function clampAim(angle) {
  return Math.max(AIM_MIN, Math.min(AIM_MAX, angle));
}

// Where a cast of this angle+power lands, before the spot band judges it.
export function castLandingX(state, angle, power) {
  const reach = 110 + power * 560 * castReach(state);
  const lift = Math.sin(-angle) * 260;
  return ROD_TIP.x + reach * Math.cos(angle + 0.55) + lift * 0.35;
}

// "sweet" inside the spot's band, "short"/"long" outside it. Sweet water bites faster.
export function landingQuality(state, x) {
  const band = SPOTS[state.spotIndex].castBand;
  if (x < band[0]) return "short";
  if (x > band[1]) return "long";
  return "sweet";
}

export function beginCharge(state) {
  if (state.phase !== "aim") return;
  state.phase = "charging";
  state.power = 0;
  state.powerDir = 1;
}

export function updateCharge(state, dt) {
  state.power += state.powerDir * dt * 0.85;
  if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
  if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
}

export function releaseCast(state) {
  const targetX = Math.max(400, Math.min(1210, castLandingX(state, state.aimAngle, state.power)));
  state.castX = targetX;
  state.casts += 1;
  state.hour = Math.min(DAY_END_HOUR, state.hour + HOURS_PER_CAST);
  state.lure = { x: ROD_TIP.x, y: ROD_TIP.y, vx: 0, vy: 0, t: 0, fromX: ROD_TIP.x, fromY: ROD_TIP.y };
  state.phase = "flying";
  playCastWhoosh();
}

export function updateFlight(state, dt) {
  const lure = state.lure;
  lure.t += dt / 0.85;
  const t = Math.min(1, lure.t);
  lure.x = lure.fromX + (state.castX - lure.fromX) * t;
  const arc = Math.sin(t * Math.PI) * (150 + state.power * 130);
  lure.y = lure.fromY + (WATER_Y - lure.fromY) * t - arc;
  if (t >= 1) landLure(state);
}

function landLure(state) {
  state.bobber = { x: state.castX, y: WATER_Y, dip: 0 };
  state.phase = "waiting";
  state.waitTimer = 0;
  const quality = landingQuality(state, state.castX);
  const speed = biteSpeed(state) * (quality === "sweet" ? 1.45 : 0.8);
  state.biteAt = (2.6 + state.rng() * 4.2) / speed;
  state.nibbleAt = state.biteAt * (0.35 + state.rng() * 0.3);
  state.nibbling = 0;
  state.shadows = [];
  const n = 2 + Math.floor(state.rng() * 3);
  for (let i = 0; i < n; i++) {
    state.shadows.push({
      angle: state.rng() * Math.PI * 2,
      radius: 55 + state.rng() * 85,
      speed: (0.25 + state.rng() * 0.4) * (state.rng() < 0.5 ? -1 : 1),
      size: 26 + state.rng() * 30,
    });
  }
  addRipple(state, state.castX, 1);
  addRipple(state, state.castX, 0.6);
  addSplash(state, state.castX, WATER_Y, 14, 0.8);
  playSplash(false);
  if (quality === "sweet") setBanner(state, "Sweet water", SPOTS[state.spotIndex].name + " is feeding", 1.4);
  else setBanner(state, quality === "short" ? "Short of the band" : "Past the band",
    "Aim for the glowing water — bites come faster there", 1.8);
}

export function updateWaiting(state, dt) {
  state.waitTimer += dt;
  for (const s of state.shadows) {
    s.angle += s.speed * dt;
    s.radius += Math.sin(state.time * 0.7 + s.angle * 2) * 6 * dt;
  }
  if (state.nibbling > 0) {
    state.nibbling -= dt;
    state.bobber.dip = Math.max(0, Math.sin((0.5 - state.nibbling) * Math.PI * 2)) * 5;
  } else if (state.waitTimer >= state.nibbleAt && state.waitTimer < state.biteAt) {
    state.nibbling = 0.5;
    state.nibbleAt = state.waitTimer + 0.9 + state.rng() * 1.4;
    addRipple(state, state.bobber.x, 0.35);
    playNibble();
  } else {
    state.bobber.dip = Math.max(0, state.bobber.dip - dt * 30);
  }
  if (state.waitTimer >= state.biteAt) startBite(state);
}

function startBite(state) {
  const species = pickSpecies(state.rng, state.spotIndex, state.hour,
    gearTier(state, "lure"), gearTier(state, "bait"));
  const kg = rollWeight(state.rng, species);
  state.hooked = { species, kg, value: catchValue(species, kg), quality: null };
  state.phase = "bite";
  state.biteTimer = 0;
  state.bobber.dip = 16;
  addRipple(state, state.bobber.x, 1.2);
  addSplash(state, state.bobber.x, WATER_Y, 10, 0.7);
  playBite();
}

// The hook window: early is a scare, late is a miss, the middle is yours.
export function hookQuality(state) {
  const t = state.biteTimer;
  if (t < 0.32) return "perfect";
  if (t < 0.75) return "good";
  return "late";
}

export function updateBite(state, dt) {
  state.biteTimer += dt;
  state.bobber.dip = 14 + Math.sin(state.time * 26) * 4;
  if (state.biteTimer > 1.05) {
    state.phase = "aim";
    state.hooked = null;
    state.lostCount += 1;
    setBanner(state, "Too slow", "It tasted the hook and left. Watch for the deep dip.", 2.2);
  }
}

// Clicking during a mere nibble scares everything off.
export function scareFish(state) {
  state.phase = "aim";
  state.shadows = [];
  state.lostCount += 1;
  addSplash(state, state.bobber.x, WATER_Y, 16, 1);
  setBanner(state, "That was only a nibble", "Wait for the bobber to plunge and the ring to burst.", 2.4);
}

export function dayIsOver(state) {
  return state.hour >= DAY_END_HOUR - 0.01;
}
