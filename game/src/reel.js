// reel.js — the fight. Hold to reel, ease off when it runs.
// Tension is the whole game: max it and the line snaps, slack it and the hook falls out.

import { WATER_Y, DOCK_X, addRipple, addSplash, recordCatch, setBanner, tensionCap } from "./state.js";
import { playHookSet, playReelClick, playLineStrain, playSnap, playSplash, playCatchChime } from "./audio.js";

export function startFight(state, quality) {
  const { species, kg } = state.hooked;
  state.hooked.quality = quality;
  state.hookedCount += 1;
  state.phase = "reeling";
  state.fight = {
    distance: 0.92,                       // 1 = at the bobber, 0 = in the net
    tension: quality === "perfect" ? 0.3 : 0.45,
    stamina: species.stamina * (0.7 + kg / Math.max(0.4, species.kg[1])),
    maxStamina: species.stamina * (0.7 + kg / Math.max(0.4, species.kg[1])),
    mode: "calm",                         // calm | run | rest — read the fish
    modeTimer: 1.1 + state.rng() * 0.9,
    slack: 0,
    overTension: 0,
    fishX: state.bobber.x,
    fishY: WATER_Y + 26,
    leap: 0,
    clickTimer: 0,
    strainTimer: 0,
  };
  playHookSet(quality);
  addSplash(state, state.bobber.x, WATER_Y, 22, 1.1);
  setBanner(state,
    quality === "perfect" ? "PERFECT HOOK!" : "Hooked!",
    "Hold to reel. Ease off when it runs — watch the tension.",
    1.8);
}

function nextMode(state) {
  const f = state.fight;
  const tired = f.stamina / f.maxStamina;
  if (f.mode === "calm") {
    f.mode = state.rng() < 0.72 ? "run" : "rest";
    f.modeTimer = f.mode === "run" ? 0.9 + state.rng() * 0.9 : 0.8 + state.rng() * 0.7;
    if (f.mode === "run") addSplash(state, f.fishX, WATER_Y, 12, 0.9);
  } else if (f.mode === "run") {
    f.mode = "rest";
    f.modeTimer = 0.7 + state.rng() * 0.8 + (1 - tired) * 0.6;
  } else {
    f.mode = "calm";
    f.modeTimer = 1.0 + state.rng() * 1.1;
  }
}

export function updateFight(state, dt) {
  const f = state.fight;
  const { species } = state.hooked;
  const cap = tensionCap(state);
  f.modeTimer -= dt;
  if (f.modeTimer <= 0) nextMode(state);

  const running = f.mode === "run";
  const resting = f.mode === "rest";
  const pull = species.strength * (running ? 1.5 : resting ? 0.35 : 0.8);

  if (state.reelHeld) {
    // Reeling gains line, but against a run it mostly makes tension.
    const gain = (running ? 0.028 : resting ? 0.16 : 0.1) * (1.15 - f.stamina / f.maxStamina * 0.4);
    f.distance -= gain * dt;
    f.tension += (0.34 + pull * 0.5) * dt;
    f.stamina -= (resting ? 0.34 : 0.2) * dt;
    f.slack = Math.max(0, f.slack - dt * 2);
    f.clickTimer -= dt;
    if (f.clickTimer <= 0) { f.clickTimer = 0.09; playReelClick(); }
  } else {
    f.tension -= 0.85 * dt;
    f.distance += pull * 0.045 * dt;
    f.slack += dt * (running ? 0.25 : 0.55);
    f.stamina += 0.05 * dt;
  }
  if (running) f.tension += 0.16 * species.strength * dt;
  f.tension = Math.max(0.04, Math.min(cap + 0.25, f.tension));
  f.distance = Math.max(0, Math.min(1.04, f.distance));
  f.stamina = Math.max(0, Math.min(f.maxStamina, f.stamina));

  if (f.tension > cap) {
    f.overTension += dt;
    f.strainTimer -= dt;
    if (f.strainTimer <= 0) { f.strainTimer = 0.16; playLineStrain(f.tension / cap); }
    if (f.overTension > 0.55) return loseFish(state, "snap");
  } else {
    f.overTension = Math.max(0, f.overTension - dt * 2);
  }
  if (f.slack > 3.2) return loseFish(state, "slack");
  if (f.distance >= 1.03) return loseFish(state, "runout");

  // Fish position: dragged toward the dock, thrashing near the surface.
  const targetX = DOCK_X + 90 + f.distance * (state.bobber.x - DOCK_X - 90);
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 5);
  f.leap = Math.max(0, f.leap - dt * 1.6);
  if (running && state.rng() < dt * 1.4) {
    f.leap = 1;
    addSplash(state, f.fishX, WATER_Y, 16, 1.1);
    playSplash(true);
  }
  const thrash = Math.sin(state.time * (running ? 13 : 7)) * (running ? 9 : 4);
  f.fishY = WATER_Y + 20 + thrash - f.leap * 46;
  if (state.rng() < dt * 6) addRipple(state, f.fishX, 0.5);

  if (f.distance <= 0.02) landCatch(state);
}

function loseFish(state, why) {
  const name = state.hooked ? state.hooked.species.name : "fish";
  state.phase = "aim";
  state.fight = null;
  state.hooked = null;
  state.lostCount += 1;
  if (why === "snap") {
    playSnap();
    setBanner(state, "LINE SNAPPED", "The " + name + " ran and you held on. Ease off during runs.", 2.8);
  } else if (why === "slack") {
    setBanner(state, "Hook fell out", "Too much slack — keep gentle tension on the " + name + ".", 2.8);
  } else {
    setBanner(state, "It ran the spool out", "Reel during rests, or bring a stronger rod.", 2.8);
  }
}

function landCatch(state) {
  const { species, kg, value, quality } = state.hooked;
  recordCatch(state, species, kg, value);
  state.phase = "caught";
  state.fight = null;
  state.hooked = null;
  addSplash(state, DOCK_X + 110, WATER_Y, 34, 1.3);
  addRipple(state, DOCK_X + 110, 1.4);
  playSplash(true);
  playCatchChime(species.rarity);
  setBanner(state,
    species.name + "  ·  " + kg.toFixed(2) + " kg",
    "+" + value + " coins in the creel" + (quality === "perfect" ? " — perfect hook bonus of pride" : ""),
    3.2);
}
