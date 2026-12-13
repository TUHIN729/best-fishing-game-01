// ui-panels.js — everything that is not water: HUD, meters, log, shop, cards.
// The interface stays out of the water: top bar, bottom cards, side meters.

import { VIEW_W, VIEW_H, WATER_Y, ROD_TIP, GEAR, gearTier, speciesSeenCount, tensionCap } from "./state.js";
import { SPOTS, hourLabel, timeBandName } from "./spots.js";
import { SPECIES, RARITY_LABEL, RARITY_COLOR } from "./species.js";
import { drawFish } from "./render-fish.js";
import { castLandingX, landingQuality } from "./cast.js";

const INK = "#f3e9d2";
const GOLD = "#ffd76a";
const PANEL = "rgba(10,34,44,0.88)";

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h, alpha) {
  ctx.fillStyle = alpha || PANEL;
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,215,106,0.4)";
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

export function drawHud(ctx, state) {
  panel(ctx, 16, 14, VIEW_W - 32, 62);
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 30px Georgia, serif";
  ctx.fillText("Glass Eel Hours", 34, 55);
  ctx.fillStyle = INK;
  ctx.font = "19px Georgia, serif";
  ctx.fillText("Day " + state.day + " · " + hourLabel(state.hour) + " " + timeBandName(state.hour), 318, 54);

  const stats = [
    ["Creel", state.creel.length + " fish"],
    ["Day's worth", state.dayWorth + " coins"],
    ["Purse", state.coins + " coins"],
    ["Species", speciesSeenCount(state) + " / " + SPECIES.length],
  ];
  let x = 640;
  for (const [label, value] of stats) {
    ctx.fillStyle = "rgba(243,233,210,0.65)";
    ctx.font = "15px Georgia, serif";
    ctx.fillText(label.toUpperCase(), x, 38);
    ctx.fillStyle = label === "Day's worth" ? GOLD : INK;
    ctx.font = "bold 23px Georgia, serif";
    ctx.fillText(value, x, 64);
    x += label === "Day's worth" ? 172 : 138;
  }
  // Day clock bar: dawn to dusk.
  const t = (state.hour - 6) / 14;
  ctx.fillStyle = "rgba(243,233,210,0.25)";
  roundRect(ctx, 318, 62, 250, 6, 3);
  ctx.fill();
  ctx.fillStyle = GOLD;
  roundRect(ctx, 318, 62, Math.max(6, 250 * t), 6, 3);
  ctx.fill();
}

export function spotCardRects() {
  return SPOTS.map((_, i) => ({ x: 372 + i * 296, y: 600, w: 284, h: 88 }));
}

export function drawSpotCards(ctx, state) {
  if (!["aim", "charging"].includes(state.phase) || state.panel) return;
  const rects = spotCardRects();
  SPOTS.forEach((spot, i) => {
    const r = rects[i];
    const active = i === state.spotIndex;
    panel(ctx, r.x, r.y, r.w, r.h, active ? "rgba(24,64,66,0.94)" : "rgba(10,34,44,0.78)");
    if (active) {
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = 2.6;
      roundRect(ctx, r.x, r.y, r.w, r.h, 14);
      ctx.stroke();
    }
    ctx.textAlign = "left";
    ctx.fillStyle = active ? GOLD : INK;
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillText(spot.key + "  " + spot.name, r.x + 16, r.y + 32);
    ctx.fillStyle = "rgba(243,233,210,0.88)";
    ctx.font = "16.5px Georgia, serif";
    wrapText(ctx, spot.blurb, r.x + 16, r.y + 56, r.w - 30, 20, 2);
  });
}

function wrapText(ctx, text, x, y, maxW, lineH, maxLines) {
  const words = text.split(" ");
  let line = "", lines = 0;
  for (const word of words) {
    const test = line ? line + " " + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, y + lines * lineH);
      lines++;
      if (lines >= maxLines) return;
      line = word;
    } else line = test;
  }
  if (line && lines < maxLines) ctx.fillText(line, x, y + lines * lineH);
}

// Dotted arc preview + landing marker while aiming; power bar while charging.
export function drawAimGuide(ctx, state) {
  if (!["aim", "charging"].includes(state.phase) || state.panel) return;
  const power = state.phase === "charging" ? state.power : 0.62;
  const landX = castLandingX(state, state.aimAngle, power);
  const quality = landingQuality(state, landX);
  ctx.fillStyle = quality === "sweet" ? "rgba(255,215,106,0.95)" : "rgba(243,233,210,0.6)";
  for (let i = 1; i <= 14; i++) {
    const t = i / 14;
    const x = ROD_TIP.x + (landX - ROD_TIP.x) * t;
    const y = ROD_TIP.y + (WATER_Y - ROD_TIP.y) * t - Math.sin(t * Math.PI) * (150 + power * 130);
    ctx.beginPath();
    ctx.arc(x, y, 3.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = quality === "sweet" ? GOLD : "rgba(243,233,210,0.7)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(landX, WATER_Y + 4, 26, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (state.phase === "charging") {
    panel(ctx, 452, 512, 420, 58);
    ctx.fillStyle = INK;
    ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("CAST POWER", 472, 538);
    ctx.fillStyle = "rgba(243,233,210,0.25)";
    roundRect(ctx, 472, 546, 380, 14, 7);
    ctx.fill();
    const grad = ctx.createLinearGradient(472, 0, 852, 0);
    grad.addColorStop(0, "#8fd0a8");
    grad.addColorStop(0.65, GOLD);
    grad.addColorStop(1, "#e86a4a");
    ctx.fillStyle = grad;
    roundRect(ctx, 472, 546, Math.max(10, 380 * state.power), 14, 7);
    ctx.fill();
  }
}

// The fight readout: tension with its snap zone, fish stamina, line distance.
export function drawFightMeters(ctx, state) {
  if (state.phase !== "reeling" || !state.fight) return;
  const f = state.fight;
  const cap = tensionCap(state);
  const x = 372, y = 92, w = 560;
  panel(ctx, x, y, w, 128);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "bold 21px Georgia, serif";
  const name = state.hooked ? state.hooked.species.name : "Fish";
  ctx.fillText(name + " on the line!", x + 20, y + 32);
  ctx.textAlign = "right";
  ctx.font = "bold 23px Georgia, serif";
  if (f.mode === "run") { ctx.fillStyle = "#ff8a6a"; ctx.fillText("IT RUNS — EASE OFF!", x + w - 20, y + 32); }
  else if (f.mode === "rest") { ctx.fillStyle = "#8fd0a8"; ctx.fillText("IT RESTS — REEL!", x + w - 20, y + 32); }
  else { ctx.fillStyle = GOLD; ctx.fillText("STEADY…", x + w - 20, y + 32); }

  // Tension bar with snap zone past the cap.
  const bx = x + 20, bw = w - 40, by = y + 58;
  const grad = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  grad.addColorStop(0, "#5ec8a8");
  grad.addColorStop(0.55, "#ffd76a");
  grad.addColorStop(0.82, "#e86a4a");
  grad.addColorStop(1, "#c83a2e");
  ctx.fillStyle = "rgba(243,233,210,0.2)";
  roundRect(ctx, bx, by, bw, 20, 9);
  ctx.fill();
  ctx.fillStyle = grad;
  roundRect(ctx, bx, by, Math.max(8, bw * Math.min(1, f.tension / (cap + 0.25))), 20, 9);
  ctx.fill();
  const capX = bx + bw * (cap / (cap + 0.25));
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(capX - 2, by - 5, 4, 30);
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("SNAP →", capX - 8, by - 8);
  ctx.textAlign = "left";
  ctx.fillStyle = INK;
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("LINE TENSION", bx, by - 8);

  // Stamina + distance.
  ctx.font = "15px Georgia, serif";
  ctx.fillStyle = "rgba(243,233,210,0.8)";
  ctx.fillText("Fish stamina", bx, by + 44);
  ctx.fillText("Line out", bx + 280, by + 44);
  ctx.fillStyle = "rgba(243,233,210,0.2)";
  roundRect(ctx, bx, by + 50, 240, 11, 5);
  ctx.fill();
  roundRect(ctx, bx + 280, by + 50, 240, 11, 5);
  ctx.fill();
  ctx.fillStyle = "#6fc3e7";
  roundRect(ctx, bx, by + 50, Math.max(4, 240 * (f.stamina / f.maxStamina)), 11, 5);
  ctx.fill();
  ctx.fillStyle = GOLD;
  roundRect(ctx, bx + 280, by + 50, Math.max(4, 240 * f.distance), 11, 5);
  ctx.fill();
  if (f.slack > 1.4) {
    ctx.fillStyle = "#ff8a6a";
    ctx.font = "bold 19px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("TOO MUCH SLACK — REEL GENTLY!", x + w / 2, y + 142);
  }
}

export function drawBanner(ctx, state) {
  if (!state.banner || state.time > state.banner.until) return;
  const fade = Math.min(1, (state.banner.until - state.time) / 0.4);
  ctx.save();
  ctx.globalAlpha = fade;
  ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia, serif";
  const w = Math.max(ctx.measureText(state.banner.text).width, 420) + 70;
  panel(ctx, VIEW_W / 2 - w / 2, 228, w, state.banner.sub ? 104 : 76, "rgba(10,34,44,0.82)");
  ctx.fillStyle = GOLD;
  ctx.fillText(state.banner.text, VIEW_W / 2, 280);
  if (state.banner.sub) {
    ctx.fillStyle = INK;
    ctx.font = "20px Georgia, serif";
    ctx.fillText(state.banner.sub, VIEW_W / 2, 312);
  }
  ctx.restore();
}

export function drawCatchCard(ctx, state) {
  if (state.phase !== "caught" || !state.lastCatch) return;
  const { species, kg, value } = state.lastCatch;
  const x = 372, y = 150, w = 536, h = 330;
  panel(ctx, x, y, w, h, "rgba(12,42,52,0.96)");
  ctx.textAlign = "center";
  ctx.fillStyle = RARITY_COLOR[species.rarity];
  ctx.font = "bold 19px Georgia, serif";
  ctx.fillText("★ " + RARITY_LABEL[species.rarity].toUpperCase() + " CATCH ★", x + w / 2, y + 42);
  drawFish(ctx, species, x + w / 2, y + 132, 300, { time: state.time, mouthOpen: true, thrash: true });
  ctx.fillStyle = INK;
  ctx.font = "bold 38px Georgia, serif";
  ctx.fillText(species.name, x + w / 2, y + 232);
  ctx.font = "23px Georgia, serif";
  ctx.fillText(kg.toFixed(2) + " kg  ·  worth " + value + " coins", x + w / 2, y + 268);
  ctx.fillStyle = "rgba(243,233,210,0.85)";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText(species.note, x + w / 2, y + 298);
  ctx.fillStyle = GOLD;
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Creel: " + state.creel.length + " fish · day's worth " + state.dayWorth +
    " coins — click or press SPACE", x + w / 2, y + h - 14 + 34);
}

// Shop buttons inside the ledger, shared by drawing and click handling.
export function ledgerShopButtons(state) {
  return GEAR.map((track, i) => ({
    id: track.id,
    x: 1012, y: 208 + i * 104, w: 150, h: 52,
    tier: gearTier(state, track.id),
    price: gearTier(state, track.id) < 3 ? track.prices[gearTier(state, track.id) + 1] : null,
  }));
}

export function drawLedger(ctx, state) {
  if (state.panel !== "ledger") return;
  ctx.fillStyle = "rgba(6,22,30,0.55)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 70, y = 96, w = VIEW_W - 140, h = 556;
  panel(ctx, x, y, w, h, "rgba(11,38,48,0.97)");
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 34px Georgia, serif";
  ctx.fillText("Creel Log & Tackle Shop", x + 30, y + 52);
  ctx.textAlign = "right";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillStyle = INK;
  ctx.fillText("Day's worth " + state.dayWorth + " coins · purse " + state.coins, x + w - 30, y + 52);
  ctx.strokeStyle = "rgba(255,215,106,0.35)";
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 70);
  ctx.lineTo(x + w - 30, y + 70);
  ctx.stroke();

  drawLogColumn(ctx, state, x + 30, y + 92);
  drawShopColumn(ctx, state, x + 620, y + 92);

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(243,233,210,0.8)";
  ctx.font = "19px Georgia, serif";
  ctx.fillText("Press L or B, or click outside, to return to the water", VIEW_W / 2, y + h - 20);
}

function drawLogColumn(ctx, state, x, y) {
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Species log — " + speciesSeenCount(state) + " of " + SPECIES.length + " found", x, y + 8);
  SPECIES.forEach((s, i) => {
    const rowY = y + 34 + i * 47;
    const entry = state.log[s.id];
    const found = entry.count > 0;
    if (i % 2 === 0) {
      ctx.fillStyle = "rgba(243,233,210,0.06)";
      roundRect(ctx, x - 8, rowY - 20, 548, 44, 8);
      ctx.fill();
    }
    drawFish(ctx, s, x + 52, rowY + 2, 84, { time: 1.2, silhouette: !found });
    ctx.fillStyle = found ? INK : "rgba(243,233,210,0.45)";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(found ? s.name : "???", x + 112, rowY + 9);
    ctx.fillStyle = RARITY_COLOR[s.rarity];
    ctx.font = "15px Georgia, serif";
    ctx.fillText(RARITY_LABEL[s.rarity], x + 112, rowY + 29);
    ctx.textAlign = "right";
    ctx.fillStyle = found ? GOLD : "rgba(243,233,210,0.45)";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(found ? "×" + entry.count + "  ·  best " + entry.bestKg.toFixed(2) + " kg" : "not yet", x + 532, rowY + 9);
    ctx.textAlign = "left";
  });
}

function drawShopColumn(ctx, state, x, y) {
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Tackle shop — gear changes the cast", x, y + 8);
  const buttons = ledgerShopButtons(state);
  GEAR.forEach((track, i) => {
    const rowY = y + 34 + i * 104;
    const tier = gearTier(state, track.id);
    ctx.fillStyle = "rgba(243,233,210,0.06)";
    roundRect(ctx, x - 8, rowY - 22, 500, 96, 10);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = "bold 22px Georgia, serif";
    ctx.fillText(track.name + ": " + track.tiers[tier], x + 8, rowY + 6);
    ctx.fillStyle = "rgba(243,233,210,0.8)";
    ctx.font = "17px Georgia, serif";
    ctx.fillText(track.effect, x + 8, rowY + 32);
    // Tier pips.
    for (let p = 0; p < 4; p++) {
      ctx.fillStyle = p <= tier ? GOLD : "rgba(243,233,210,0.25)";
      ctx.beginPath();
      ctx.arc(x + 18 + p * 30, rowY + 56, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    const b = buttons[i];
    const afford = b.price !== null && state.coins >= b.price;
    ctx.fillStyle = b.price === null ? "rgba(143,208,168,0.35)" : afford ? "#2e7d5b" : "rgba(120,90,60,0.6)";
    roundRect(ctx, b.x, b.y, b.w, b.h, 10);
    ctx.fill();
    ctx.strokeStyle = afford ? GOLD : "rgba(243,233,210,0.3)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.textAlign = "center";
    ctx.fillStyle = INK;
    ctx.font = "bold 19px Georgia, serif";
    if (b.price === null) ctx.fillText("BEST ✓", b.x + b.w / 2, b.y + 33);
    else {
      ctx.fillText(track.tiers[tier + 1], b.x + b.w / 2, b.y + 24);
      ctx.fillStyle = afford ? GOLD : "#e8a08a";
      ctx.font = "bold 18px Georgia, serif";
      ctx.fillText(b.price + " coins", b.x + b.w / 2, b.y + 46);
    }
    ctx.textAlign = "left";
  });
}

export function drawDayEnd(ctx, state) {
  if (state.phase !== "dayend") return;
  ctx.fillStyle = "rgba(6,22,30,0.5)";
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 322, y = 130, w = 636, h = 440;
  panel(ctx, x, y, w, h, "rgba(11,38,48,0.97)");
  ctx.textAlign = "center";
  ctx.fillStyle = GOLD;
  ctx.font = "bold 42px Georgia, serif";
  ctx.fillText("Dusk. The river closes.", VIEW_W / 2, y + 64);
  ctx.fillStyle = INK;
  ctx.font = "24px Georgia, serif";
  const lines = [
    "Fish in the creel:  " + state.creel.length,
    "Day's worth:  " + state.dayWorth + " coins",
    "Casts " + state.casts + " · hooked " + state.hookedCount + " · lost " + state.lostCount,
    "Species found:  " + speciesSeenCount(state) + " of " + SPECIES.length,
    "Purse for tomorrow:  " + state.coins + " coins",
  ];
  lines.forEach((line, i) => ctx.fillText(line, VIEW_W / 2, y + 128 + i * 42));
  // The day's catch, drawn in a row.
  state.creel.slice(0, 8).forEach((c, i) => {
    const s = SPECIES.find((sp) => sp.id === c.speciesId);
    if (s) drawFish(ctx, s, x + 86 + i * 66, y + 356, 58, { time: state.time, phase: i });
  });
  ctx.fillStyle = GOLD;
  ctx.font = "bold 23px Georgia, serif";
  ctx.fillText("Press ENTER for tomorrow — gear and log carry over", VIEW_W / 2, y + h - 26);
}

export function drawHintBar(ctx, state) {
  if (state.panel) return;
  const hints = {
    aim: "Mouse aims · HOLD click / SPACE to charge, release to cast · 1/2/3 spots · L log & shop",
    charging: "Release to cast — land in the glowing sweet water!",
    flying: "…",
    waiting: "Watch the bobber. Nibbles lie — wait for the deep plunge, then click / SPACE to hook!",
    bite: "NOW! Click or press SPACE to set the hook!",
    reeling: "HOLD to reel · release while it runs · L = creel log & tackle shop",
    caught: "Counted in the creel. Click / SPACE to cast again · L for log & shop",
    dayend: "ENTER for a new day",
  };
  const text = hints[state.phase] || "";
  ctx.font = "bold 19px Georgia, serif";
  const w = ctx.measureText(text).width + 44;
  panel(ctx, VIEW_W / 2 - w / 2, VIEW_H - 44, w, 34, "rgba(10,34,44,0.8)");
  ctx.textAlign = "center";
  ctx.fillStyle = INK;
  ctx.fillText(text, VIEW_W / 2, VIEW_H - 21);
}
