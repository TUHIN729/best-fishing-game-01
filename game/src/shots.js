// shots.js — deterministic composed states for screenshots (?shot=cover|bite|reel|log).
// These set up real game state; the normal renderer draws every pixel.

import { WATER_Y, addRipple, addSplash, recordCatch } from "./state.js";
import { speciesById, catchValue } from "./species.js";

function silentCatch(state, id, kg) {
  const species = speciesById(id);
  recordCatch(state, species, kg, catchValue(species, kg));
}

function fillCreel(state, catches) {
  state.coins = 30;
  state.dayWorth = 0;
  for (const [id, kg] of catches) silentCatch(state, id, kg);
}

// Frozen frames need splashes mid-air, not all at the surface point.
function scatterSplashes(state) {
  for (const p of state.splashes) {
    p.x += (state.rng() - 0.5) * 90;
    p.y -= state.rng() * 54;
  }
  for (const r of state.ripples) r.r = 22 + state.rng() * 46;
}

function hookFish(state, id, kg, fight) {
  const species = speciesById(id);
  state.hooked = { species, kg, value: catchValue(species, kg), quality: "perfect" };
  state.phase = "reeling";
  state.bobber = { x: 900, y: WATER_Y, dip: 0 };
  state.fight = Object.assign({
    distance: 0.45, tension: 0.68, stamina: 1.1, maxStamina: 1.9,
    mode: "run", modeTimer: 1, slack: 0, overTension: 0,
    fishX: 690, fishY: WATER_Y - 8, leap: 0.75,
    clickTimer: 0, strainTimer: 0,
  }, fight || {});
}

export function applyShot(state, shot) {
  state.frozen = true;
  state.time = 14.35;
  if (shot === "cover") {
    state.hour = 18.15;
    state.spotIndex = 1;
    state.gear = { rod: 2, line: 1, lure: 2, bait: 1 };
    fillCreel(state, [["minnow", 0.22], ["bream", 1.3], ["mullet", 1.7], ["perch", 1.4],
      ["eel", 0.8], ["bream", 1.65], ["pike", 2.6]]);
    state.casts = 11; state.hookedCount = 8; state.lostCount = 1;
    hookFish(state, "pike", 3.42, { distance: 0.42, tension: 0.72, fishX: 672, leap: 0.85 });
    addSplash(state, 672, WATER_Y, 26, 1.2);
    addRipple(state, 672, 1.3);
    addRipple(state, 640, 0.8);
    scatterSplashes(state);
  } else if (shot === "bite") {
    state.hour = 7.25;
    state.spotIndex = 0;
    state.gear = { rod: 1, line: 0, lure: 1, bait: 1 };
    fillCreel(state, [["minnow", 0.18], ["bream", 0.9], ["minnow", 0.26]]);
    state.casts = 5; state.hookedCount = 3;
    state.phase = "bite";
    state.biteTimer = 0.18;
    state.bobber = { x: 648, y: WATER_Y, dip: 17 };
    state.hooked = { species: speciesById("eel"), kg: 0.74, value: 47, quality: null };
    state.shadows = [
      { angle: 0.6, radius: 74, speed: 0.4, size: 74 },
      { angle: 2.7, radius: 112, speed: -0.3, size: 52 },
      { angle: 4.4, radius: 58, speed: 0.5, size: 40 },
    ];
    addRipple(state, 648, 1.25);
    addRipple(state, 648, 0.7);
    addSplash(state, 648, WATER_Y, 12, 0.8);
    scatterSplashes(state);
  } else if (shot === "reel") {
    state.hour = 17.4;
    state.spotIndex = 2;
    state.gear = { rod: 1, line: 0, lure: 1, bait: 2 };
    fillCreel(state, [["perch", 1.1], ["bream", 1.45], ["perch", 1.8], ["mullet", 1.2], ["eel", 0.62]]);
    state.casts = 9; state.hookedCount = 6; state.lostCount = 1;
    hookFish(state, "catfish", 5.86, {
      distance: 0.6, tension: 0.93, stamina: 0.85, maxStamina: 2.3,
      fishX: 786, fishY: WATER_Y + 2, leap: 0.55,
    });
    state.bobber = { x: 1010, y: WATER_Y, dip: 0 };
    addSplash(state, 786, WATER_Y, 30, 1.25);
    addRipple(state, 786, 1.4);
    addRipple(state, 748, 0.8);
    scatterSplashes(state);
  } else if (shot === "log") {
    state.hour = 18.65;
    state.spotIndex = 1;
    state.gear = { rod: 2, line: 1, lure: 2, bait: 1 };
    fillCreel(state, [["minnow", 0.24], ["bream", 1.52], ["mullet", 1.9], ["perch", 1.66],
      ["eel", 0.91], ["pike", 3.1], ["bream", 1.2], ["catfish", 4.4], ["eel", 0.7]]);
    state.coins = 164;
    state.casts = 14; state.hookedCount = 10; state.lostCount = 1;
    state.phase = "aim";
    state.panel = "ledger";
  }
  return state;
}
