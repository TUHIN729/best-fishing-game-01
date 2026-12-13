// render-water.js — sky, sun, hills, reeds and the estuary itself.
// The palette follows the day clock, so dawn and dusk feel like different rivers.

import { VIEW_W, VIEW_H, WATER_Y } from "./state.js";
import { paletteAt, sunPosition, SPOTS } from "./spots.js";

export function drawScene(ctx, state) {
  const pal = paletteAt(state.hour);
  drawSky(ctx, state, pal);
  drawSunAndClouds(ctx, state, pal);
  drawHills(ctx, state, pal);
  drawWater(ctx, state, pal);
  drawSpotScenery(ctx, state, pal);
  drawRipplesAndSplashes(ctx, state);
  drawForegroundReeds(ctx, state);
}

function drawSky(ctx, state, pal) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, pal.top);
  grad.addColorStop(0.55, pal.mid);
  grad.addColorStop(1, pal.low);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW_W, WATER_Y + 2);
  // Early stars at dawn, late stars at dusk.
  const starAlpha = Math.max(0, 1 - Math.abs(state.hour - 13) / 6.4) * 0 + (state.hour > 18.6 ? (state.hour - 18.6) * 0.5 : state.hour < 6.8 ? (6.8 - state.hour) * 0.5 : 0);
  if (starAlpha > 0.03) {
    ctx.fillStyle = "rgba(255,250,230," + Math.min(0.85, starAlpha) + ")";
    for (let i = 0; i < 70; i++) {
      const x = (i * 173) % VIEW_W;
      const y = (i * 97) % 240;
      ctx.fillRect(x, y, i % 5 === 0 ? 2.4 : 1.4, i % 5 === 0 ? 2.4 : 1.4);
    }
  }
}

function drawSunAndClouds(ctx, state, pal) {
  const sun = sunPosition(state.hour);
  const glow = ctx.createRadialGradient(sun.x, sun.y, 8, sun.x, sun.y, 190);
  glow.addColorStop(0, "rgba(255,220,160,0.85)");
  glow.addColorStop(0.35, "rgba(255,190,120,0.32)");
  glow.addColorStop(1, "rgba(255,190,120,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(sun.x - 200, sun.y - 200, 400, 400);
  ctx.fillStyle = pal.sun;
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(sun.x, sun.y, 26, 0, Math.PI * 2);
  ctx.fill();

  // Slow clouds, tinted by the hour.
  for (let i = 0; i < 6; i++) {
    const speed = 4 + i * 1.7;
    const x = ((i * 263 + state.time * speed) % (VIEW_W + 360)) - 180;
    const y = 52 + (i % 3) * 54 + Math.sin(i * 2.1) * 12;
    const s = 0.75 + (i % 3) * 0.3;
    ctx.fillStyle = "rgba(255,242,226,0.42)";
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [12, -14, 26]]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y + dy * s, r * s * 1.5, r * s * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Distant birds, two strokes each.
  ctx.strokeStyle = "rgba(30,44,58,0.65)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const x = ((i * 311 + state.time * (14 + i * 3)) % (VIEW_W + 120)) - 60;
    const y = 96 + i * 26 + Math.sin(state.time * 1.3 + i) * 6;
    const flap = Math.sin(state.time * 7 + i * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap);
    ctx.quadraticCurveTo(x - 4, y - 4, x, y);
    ctx.quadraticCurveTo(x + 4, y - 4, x + 11, y + flap);
    ctx.stroke();
  }
}

function hillPath(ctx, baseY, amp, seed) {
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= VIEW_W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.004 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * amp * 0.28;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(VIEW_W, WATER_Y);
  ctx.closePath();
}

function drawHills(ctx, state, pal) {
  ctx.fillStyle = "rgba(64,96,96,0.55)";
  hillPath(ctx, WATER_Y - 66, 92, 1.7);
  ctx.fill();
  ctx.fillStyle = "rgba(42,78,72,0.8)";
  hillPath(ctx, WATER_Y - 34, 58, 4.2);
  ctx.fill();
  // A far treeline of simple pines on the near hill.
  ctx.fillStyle = "rgba(26,56,50,0.9)";
  for (let i = 0; i < 34; i++) {
    const x = 24 + i * 38 + ((i * 53) % 17);
    const base = WATER_Y - 30 - Math.abs(Math.sin(x * 0.004 + 4.2)) * 44;
    const h = 26 + ((i * 37) % 22);
    ctx.beginPath();
    ctx.moveTo(x, base - h);
    ctx.lineTo(x + 9, base);
    ctx.lineTo(x - 9, base);
    ctx.fill();
  }
  // Mist band where hills meet water.
  const mist = ctx.createLinearGradient(0, WATER_Y - 56, 0, WATER_Y);
  mist.addColorStop(0, "rgba(255,244,220,0)");
  mist.addColorStop(1, "rgba(255,244,220,0.34)");
  ctx.fillStyle = mist;
  ctx.fillRect(0, WATER_Y - 56, VIEW_W, 56);
}

function drawWater(ctx, state, pal) {
  const grad = ctx.createLinearGradient(0, WATER_Y, 0, VIEW_H);
  grad.addColorStop(0, pal.water);
  grad.addColorStop(0.35, pal.deep);
  grad.addColorStop(1, "#0c2530");
  ctx.fillStyle = grad;
  ctx.fillRect(0, WATER_Y, VIEW_W, VIEW_H - WATER_Y);

  // Sun glitter column.
  const sun = sunPosition(state.hour);
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 5.6;
    const spread = 26 + i * 3.4;
    const wobble = Math.sin(state.time * 2.2 + i * 1.9) * spread * 0.5;
    const w = 14 + ((i * 29) % 40) * (1 + i * 0.02);
    ctx.fillStyle = "rgba(255,214,150," + Math.max(0.04, 0.4 - i * 0.008) + ")";
    ctx.fillRect(sun.x + wobble - w / 2, y, w, 2.6);
  }
  // Drifting current lines.
  ctx.strokeStyle = "rgba(220,245,240,0.16)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = WATER_Y + 18 + i * 10;
    const x = ((i * 197 + state.time * (10 + (i % 5) * 4)) % (VIEW_W + 160)) - 80;
    const len = 42 + (i % 4) * 26;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len / 2, y + Math.sin(state.time * 2 + i) * 2.4, x + len, y);
    ctx.stroke();
  }
  // Surface highlight.
  ctx.fillStyle = "rgba(255,240,210,0.5)";
  ctx.fillRect(0, WATER_Y - 1.5, VIEW_W, 3);
  drawUnderwaterLife(ctx, state);
}

// Weed beds and slow ambient fish, so the deep half of the frame lives too.
// (called from drawWater above)
function drawUnderwaterLife(ctx, state) {
  for (let i = 0; i < 26; i++) {
    const x = 40 + ((i * 149) % 1210);
    const h = 46 + ((i * 61) % 90);
    const sway = Math.sin(state.time * 0.9 + i * 1.3) * 9;
    ctx.strokeStyle = "rgba(46,110,92,0.4)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, VIEW_H);
    ctx.quadraticCurveTo(x + sway * 0.4, VIEW_H - h * 0.6, x + sway, VIEW_H - h);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(16,52,64,0.55)";
  for (let i = 0; i < 6; i++) {
    const dir = i % 2 ? 1 : -1;
    const speed = 12 + i * 3;
    const span = VIEW_W + 240;
    let x = ((i * 337 + state.time * speed * dir) % span + span) % span - 120;
    const y = WATER_Y + 96 + (i % 3) * 58 + Math.sin(state.time * 0.8 + i * 2) * 8;
    const s = 34 + (i % 3) * 13;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    ctx.beginPath();
    ctx.moveTo(-s / 2, 0);
    ctx.quadraticCurveTo(0, -s * 0.3, s / 2, 0);
    ctx.quadraticCurveTo(0, s * 0.3, -s / 2, 0);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(s / 2, 0);
    ctx.lineTo(s / 2 + s * 0.34, -s * 0.26);
    ctx.lineTo(s / 2 + s * 0.34, s * 0.26);
    ctx.fill();
    ctx.restore();
  }
  // Lily pads near the reed beds.
  for (let i = 0; i < 7; i++) {
    const x = 452 + i * 54 + ((i * 31) % 20);
    const y = WATER_Y + 20 + (i % 3) * 15;
    ctx.fillStyle = "rgba(62,128,84,0.75)";
    ctx.beginPath();
    ctx.ellipse(x, y, 21, 6.5, 0, 0.35, Math.PI * 2 - 0.35);
    ctx.fill();
    if (i % 3 === 0) {
      ctx.fillStyle = "#f2a8c0";
      ctx.beginPath();
      ctx.arc(x + 6, y - 4, 4.6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Each spot dresses the water differently, and its sweet band glows while aiming.
function drawSpotScenery(ctx, state, pal) {
  const spot = SPOTS[state.spotIndex];
  if (state.phase === "aim" || state.phase === "charging") {
    const [a, b] = spot.castBand;
    const grad = ctx.createLinearGradient(a, 0, b, 0);
    grad.addColorStop(0, "rgba(255,215,106,0)");
    grad.addColorStop(0.5, "rgba(255,215,106,0.3)");
    grad.addColorStop(1, "rgba(255,215,106,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(a, WATER_Y - 4, b - a, 54);
    ctx.fillStyle = "rgba(255,231,170,0.95)";
    ctx.font = "bold 17px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("sweet water — " + spot.name, (a + b) / 2, WATER_Y + 34);
  }
  if (spot.id === "reeds") drawReedBed(ctx, state, 430, 800, 46);
  if (spot.id === "channel") drawChannelBuoy(ctx, state);
  if (spot.id === "pier") drawOldPier(ctx, state);
  drawReedBed(ctx, state, 1140, 1290, 22);
}

function drawReedBed(ctx, state, fromX, toX, count) {
  for (let i = 0; i < count; i++) {
    const x = fromX + ((i * 67) % Math.max(1, toX - fromX));
    const h = 64 + ((i * 41) % 72);
    const sway = Math.sin(state.time * 1.4 + i * 0.9) * 5;
    ctx.strokeStyle = i % 3 ? "rgba(62,110,74,0.9)" : "rgba(92,140,84,0.9)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, WATER_Y + 26);
    ctx.quadraticCurveTo(x + sway * 0.4, WATER_Y - h * 0.6, x + sway, WATER_Y - h);
    ctx.stroke();
    if (i % 4 === 0) {
      ctx.fillStyle = "#7a5230";
      ctx.beginPath();
      ctx.ellipse(x + sway, WATER_Y - h - 8, 4.5, 13, sway * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawChannelBuoy(ctx, state) {
  const x = 1064;
  const bob = Math.sin(state.time * 1.8) * 4;
  ctx.fillStyle = "#c84a3a";
  ctx.beginPath();
  ctx.moveTo(x - 17, WATER_Y + bob);
  ctx.lineTo(x + 17, WATER_Y + bob);
  ctx.lineTo(x + 9, WATER_Y - 30 + bob);
  ctx.lineTo(x - 9, WATER_Y - 30 + bob);
  ctx.fill();
  ctx.fillStyle = "#f3e9d2";
  ctx.fillRect(x - 13, WATER_Y - 14 + bob, 26, 7);
  ctx.fillStyle = "#ffd76a";
  ctx.beginPath();
  ctx.arc(x, WATER_Y - 38 + bob, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(255,215,106,0.35)";
  ctx.beginPath();
  ctx.arc(x, WATER_Y - 38 + bob, 13 + Math.sin(state.time * 3) * 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawOldPier(ctx, state) {
  ctx.fillStyle = "#5a4632";
  ctx.fillRect(1006, WATER_Y - 58, 274, 13);
  ctx.fillStyle = "#6e573e";
  for (let i = 0; i < 7; i++) ctx.fillRect(1012 + i * 39, WATER_Y - 58, 32, 5);
  ctx.fillStyle = "#463625";
  for (const x of [1024, 1108, 1192, 1258]) {
    ctx.fillRect(x, WATER_Y - 58, 15, 128);
    ctx.fillStyle = "rgba(30,60,58,0.7)";
    ctx.fillRect(x, WATER_Y + 8, 15, 16);
    ctx.fillStyle = "#463625";
  }
  // A lantern on the pier end, lit as the light fails.
  const lit = state.hour > 16.5 || state.hour < 7.5;
  ctx.fillStyle = "#3a2d1e";
  ctx.fillRect(1034, WATER_Y - 104, 6, 46);
  ctx.fillStyle = lit ? "#ffd76a" : "#cbb98e";
  ctx.fillRect(1027, WATER_Y - 122, 20, 20);
  if (lit) {
    const glow = ctx.createRadialGradient(1037, WATER_Y - 112, 4, 1037, WATER_Y - 112, 74);
    glow.addColorStop(0, "rgba(255,205,110,0.55)");
    glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(963, WATER_Y - 186, 148, 148);
  }
}

function drawRipplesAndSplashes(ctx, state) {
  for (const r of state.ripples) {
    ctx.strokeStyle = "rgba(235,250,246," + Math.max(0, r.alpha) + ")";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 4, r.r, r.r * 0.26, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(240,252,250,0.9)";
  for (const p of state.splashes) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawForegroundReeds(ctx, state) {
  drawReedBed(ctx, state, -10, 120, 20);
  ctx.fillStyle = "rgba(10,32,38,0.35)";
  ctx.fillRect(0, VIEW_H - 26, VIEW_W, 26);
}

export function updateWaterFx(state, dt) {
  for (const r of state.ripples) {
    r.r += r.speed * dt;
    r.alpha -= dt * 0.55;
  }
  state.ripples = state.ripples.filter((r) => r.alpha > 0.02);
  for (const p of state.splashes) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 520 * dt;
  }
  state.splashes = state.splashes.filter((p) => p.life > 0 && p.y < WATER_Y + 30);
}
