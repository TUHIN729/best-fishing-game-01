// main.js — Glass Eel Hours: input, the game loop, and render order.
// A dawn-to-dusk estuary: pick a spot, cast into sweet water, read the bite,
// then fight the fish on tension — never on mashing.

import { createGameState, startNewDay, WATER_Y, ROD_TIP, GEAR, gearTier, setBanner } from "./state.js";
import {
  clampAim, beginCharge, updateCharge, releaseCast, updateFlight,
  updateWaiting, updateBite, scareFish, hookQuality, dayIsOver,
} from "./cast.js";
import { startFight, updateFight } from "./reel.js";
import { drawScene, updateWaterFx } from "./render-water.js";
import { drawDockAndAngler, drawBobber } from "./render-angler.js";
import { drawFish, drawFishShadow, fishDrawSize } from "./render-fish.js";
import {
  drawHud, drawSpotCards, drawAimGuide, drawFightMeters, drawBanner,
  drawCatchCard, drawLedger, drawDayEnd, drawHintBar,
  spotCardRects, ledgerShopButtons,
} from "./ui-panels.js";
import { ensureAudio, playCoin, playDenied } from "./audio.js";
import { applyShot } from "./shots.js";
import { speciesById } from "./species.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const params = new URLSearchParams(location.search);
const seed = parseInt(params.get("seed") || "20261213", 10) || 20261213;
let state = createGameState(seed);
const shot = params.get("shot");
if (shot) applyShot(state, shot);

// ------------------------------------------------------------------ actions

function pressDown(x, y) {
  ensureAudio(state);
  if (state.panel === "ledger") {
    if (x !== undefined) handleLedgerClick(x, y);
    return;
  }
  if (state.phase === "aim") beginCharge(state);
  else if (state.phase === "waiting") scareFish(state);
  else if (state.phase === "bite") startFight(state, hookQuality(state));
  else if (state.phase === "reeling") state.reelHeld = true;
  else if (state.phase === "caught") advanceAfterCatch();
  else if (state.phase === "dayend") state = startNewDay(state);
}

function pressUp() {
  if (state.phase === "charging") releaseCast(state);
  state.reelHeld = false;
}

function advanceAfterCatch() {
  state.phase = dayIsOver(state) ? "dayend" : "aim";
}

function handleLedgerClick(x, y) {
  for (const b of ledgerShopButtons(state)) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
      buyGear(b.id);
      return;
    }
  }
  if (x < 70 || x > 1210 || y < 96 || y > 652) state.panel = null;
}

function buyGear(id) {
  const track = GEAR.find((g) => g.id === id);
  const tier = gearTier(state, id);
  if (tier >= 3) { playDenied(); return; }
  const price = track.prices[tier + 1];
  if (state.coins < price) {
    playDenied();
    setBanner(state, "Not enough coins", track.tiers[tier + 1] + " costs " + price + " — the creel pays for gear.", 2.2);
    return;
  }
  state.coins -= price;
  state.gear[id] = tier + 1;
  playCoin();
  setBanner(state, track.tiers[tier + 1] + "!", track.effect, 2.2);
}

function chooseSpot(index) {
  if (!["aim", "charging"].includes(state.phase)) return;
  state.spotIndex = index;
}

// ------------------------------------------------------------------ input

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

canvas.addEventListener("pointermove", (event) => {
  const p = canvasPoint(event);
  if (state.phase === "aim" || state.phase === "charging") {
    const dx = Math.max(70, p.x - ROD_TIP.x);
    const dy = ROD_TIP.y - p.y;
    state.aimAngle = clampAim(-Math.atan2(dy, dx));
  }
});

canvas.addEventListener("pointerdown", (event) => {
  const p = canvasPoint(event);
  if (!state.panel && ["aim", "charging"].includes(state.phase)) {
    const rects = spotCardRects();
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) {
        ensureAudio(state);
        chooseSpot(i);
        return;
      }
    }
  }
  pressDown(p.x, p.y);
});
window.addEventListener("pointerup", pressUp);

window.addEventListener("keydown", (event) => {
  if (event.repeat) return;
  const key = event.key.toLowerCase();
  if (key === " ") { event.preventDefault(); pressDown(); }
  else if (key === "1" || key === "2" || key === "3") chooseSpot(Number(key) - 1);
  else if (key === "arrowleft") state.aimAngle = clampAim(state.aimAngle + 0.05);
  else if (key === "arrowright") state.aimAngle = clampAim(state.aimAngle - 0.05);
  else if (key === "arrowup") state.aimAngle = clampAim(state.aimAngle - 0.05);
  else if (key === "arrowdown") state.aimAngle = clampAim(state.aimAngle + 0.05);
  else if (key === "l" || key === "b") {
    ensureAudio(state);
    state.panel = state.panel === "ledger" ? null : "ledger";
  } else if (key === "m") {
    state.muted = !state.muted;
    setBanner(state, state.muted ? "Sound off" : "Sound on", "", 1.2);
  } else if (key === "enter" && state.phase === "dayend") {
    state = startNewDay(state);
  } else if (key === "escape") state.panel = null;
});
window.addEventListener("keyup", (event) => {
  if (event.key === " ") pressUp();
});

// ------------------------------------------------------------------ update

function update(dt) {
  if (state.frozen) return;
  state.time += dt;
  updateWaterFx(state, dt);
  if (state.panel) return;
  switch (state.phase) {
    case "charging": updateCharge(state, dt); break;
    case "flying": updateFlight(state, dt); break;
    case "waiting": updateWaiting(state, dt); break;
    case "bite": updateBite(state, dt); break;
    case "reeling": updateFight(state, dt); break;
    case "aim":
      if (dayIsOver(state)) state.phase = "dayend";
      break;
  }
}

// ------------------------------------------------------------------ render

function drawWaitingShadows() {
  if (!["waiting", "bite"].includes(state.phase)) return;
  const species = state.hooked ? state.hooked.species : speciesById("bream");
  for (const s of state.shadows) {
    const x = state.bobber.x + Math.cos(s.angle) * s.radius;
    const y = WATER_Y + 34 + Math.sin(s.angle) * 20;
    drawFishShadow(ctx, species, x, y, s.size, s.angle, state.time);
  }
}

function drawHookedFish() {
  if (state.phase !== "reeling" || !state.fight || !state.hooked) return;
  const f = state.fight;
  const size = fishDrawSize(state.hooked.kg);
  drawFish(ctx, state.hooked.species, f.fishX, f.fishY, size, {
    time: state.time, thrash: true, mouthOpen: true,
    angle: -f.leap * 0.38 + (f.mode === "run" ? 0.08 : 0),
  });
  // Reflection smear under the fish.
  ctx.fillStyle = "rgba(255,240,210,0.18)";
  ctx.beginPath();
  ctx.ellipse(f.fishX, WATER_Y + 16, size * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawFlyingLure() {
  if (state.phase !== "flying") return;
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.arc(state.lure.x, state.lure.y, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#e84a3a";
  ctx.beginPath();
  ctx.arc(state.lure.x, state.lure.y - 5, 4, 0, Math.PI * 2);
  ctx.fill();
}

function render() {
  drawScene(ctx, state);
  drawWaitingShadows();
  drawHookedFish();
  drawDockAndAngler(ctx, state);
  drawBobber(ctx, state);
  drawFlyingLure();
  drawAimGuide(ctx, state);
  drawHud(ctx, state);
  drawSpotCards(ctx, state);
  drawFightMeters(ctx, state);
  drawBanner(ctx, state);
  drawCatchCard(ctx, state);
  drawLedger(ctx, state);
  drawDayEnd(ctx, state);
  drawHintBar(ctx, state);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
