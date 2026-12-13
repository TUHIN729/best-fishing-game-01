// render-angler.js — the dock, the angler, the bending rod, and the line.
// The line's sag and colour tell the tension story before any meter does.

import { WATER_Y, DOCK_X, ROD_TIP } from "./state.js";
import { fishDrawSize } from "./render-fish.js";

export function rodTipFor(state) {
  // The rod bends toward the fish as tension climbs; it lifts while charging.
  let bend = 0;
  if (state.phase === "reeling" && state.fight) bend = state.fight.tension * 44;
  if (state.phase === "charging") bend = -state.power * 26;
  if (state.phase === "bite") bend = 18;
  return { x: ROD_TIP.x + bend, y: ROD_TIP.y + bend * 0.55 };
}

export function drawDockAndAngler(ctx, state) {
  drawDock(ctx, state);
  drawAngler(ctx, state);
  drawRodAndLine(ctx, state);
}

function drawDock(ctx, state) {
  // Planks.
  ctx.fillStyle = "#6e5136";
  ctx.fillRect(28, WATER_Y - 8, 330, 16);
  ctx.fillStyle = "#82643f";
  for (let i = 0; i < 8; i++) ctx.fillRect(34 + i * 41, WATER_Y - 8, 35, 6);
  ctx.fillStyle = "#4c3823";
  for (const x of [56, 168, 316]) ctx.fillRect(x, WATER_Y + 4, 18, 120);
  ctx.fillStyle = "rgba(28,58,56,0.75)";
  for (const x of [56, 168, 316]) ctx.fillRect(x, WATER_Y + 10, 18, 18);
  // Creel basket beside the angler — it fills as the day pays.
  const bx = 128, by = WATER_Y - 52;
  ctx.fillStyle = "#a8793f";
  ctx.beginPath();
  ctx.moveTo(bx, by);
  ctx.lineTo(bx + 74, by);
  ctx.lineTo(bx + 64, by + 44);
  ctx.lineTo(bx + 10, by + 44);
  ctx.fill();
  ctx.strokeStyle = "#7c5a2c";
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(bx + 4, by + 10 + i * 10);
    ctx.lineTo(bx + 70, by + 10 + i * 10);
    ctx.stroke();
  }
  ctx.strokeStyle = "#8a6535";
  ctx.beginPath();
  ctx.arc(bx + 37, by, 30, Math.PI, 0);
  ctx.stroke();
  if (state.creel.length > 0) {
    ctx.fillStyle = "#ffd76a";
    ctx.font = "bold 21px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("×" + state.creel.length, bx + 37, by + 30);
  }
  // Lantern on a post at the dock end.
  const lit = state.hour > 16.5 || state.hour < 7.5;
  ctx.fillStyle = "#3a2d1e";
  ctx.fillRect(330, WATER_Y - 96, 7, 88);
  ctx.fillStyle = lit ? "#ffd76a" : "#d8c69a";
  ctx.fillRect(322, WATER_Y - 118, 23, 24);
  ctx.strokeStyle = "#3a2d1e";
  ctx.lineWidth = 3;
  ctx.strokeRect(322, WATER_Y - 118, 23, 24);
  if (lit) {
    const glow = ctx.createRadialGradient(333, WATER_Y - 106, 4, 333, WATER_Y - 106, 90);
    glow.addColorStop(0, "rgba(255,205,110,0.5)");
    glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(243, WATER_Y - 196, 180, 180);
  }
}

function drawAngler(ctx, state) {
  const x = DOCK_X;
  const feetY = WATER_Y - 8;
  const lean = state.phase === "reeling" ? -7 : state.phase === "charging" ? 5 : 0;
  const bob = Math.sin(state.time * 1.6) * 1.6;
  ctx.save();
  ctx.translate(x + lean, feetY + bob * 0.3);
  // Boots and legs.
  ctx.fillStyle = "#33414e";
  ctx.fillRect(-13, -58, 11, 52);
  ctx.fillRect(4, -58, 11, 52);
  ctx.fillStyle = "#22303c";
  ctx.fillRect(-16, -8, 17, 8);
  ctx.fillRect(3, -8, 17, 8);
  // Oilskin coat.
  const coat = ctx.createLinearGradient(0, -128, 0, -48);
  coat.addColorStop(0, "#d8a03c");
  coat.addColorStop(1, "#b57e28");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-19, -52);
  ctx.quadraticCurveTo(-23, -104, -13, -124);
  ctx.lineTo(15, -124);
  ctx.quadraticCurveTo(24, -100, 20, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(90,58,18,0.55)";
  ctx.fillRect(-2, -124, 4, 72);
  // Head and sou'wester hat.
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath();
  ctx.arc(3, -140, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#8a5a2e";
  ctx.beginPath();
  ctx.ellipse(3, -150, 27, 7, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(1, -158, 16, 11, 0, Math.PI, 0);
  ctx.fill();
  // Arms reaching to the rod grip.
  ctx.strokeStyle = "#c08a30";
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  const gripX = 42, gripY = -96;
  ctx.beginPath();
  ctx.moveTo(10, -116);
  ctx.quadraticCurveTo(30, -108, gripX, gripY);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(8, -104);
  ctx.quadraticCurveTo(24, -92, gripX - 12, gripY + 9);
  ctx.stroke();
  ctx.fillStyle = "#e8b48c";
  ctx.beginPath();
  ctx.arc(gripX, gripY, 6, 0, Math.PI * 2);
  ctx.arc(gripX - 12, gripY + 9, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRodAndLine(ctx, state) {
  const grip = { x: DOCK_X + 42, y: WATER_Y - 104 };
  const tip = rodTipFor(state);
  // Rod: a tapered curve from grip through a control point to the bent tip.
  ctx.strokeStyle = "#4a3520";
  ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) {
    ctx.lineWidth = 5.5 - i * 1.6;
    ctx.beginPath();
    const t0 = i / 3, t1 = (i + 1) / 3;
    const p = (t) => quadPoint(grip, { x: grip.x + 128, y: grip.y - 74 }, tip, t);
    const a = p(t0), b = p(t1);
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  // Reel.
  ctx.fillStyle = "#8a8f96";
  ctx.beginPath();
  ctx.arc(grip.x + 8, grip.y + 14, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#565b62";
  ctx.beginPath();
  ctx.arc(grip.x + 8, grip.y + 14, 4.5, 0, Math.PI * 2);
  ctx.fill();

  const end = lineEndPoint(state);
  if (!end) return;
  const tension = state.phase === "reeling" && state.fight ? state.fight.tension : 0.12;
  const sag = Math.max(2, 64 * (1 - Math.min(1, tension)));
  const midX = (tip.x + end.x) / 2;
  const midY = (tip.y + end.y) / 2 + sag;
  ctx.strokeStyle = tension > 0.92 ? "rgba(255,110,90,0.95)" : "rgba(245,248,240,0.85)";
  ctx.lineWidth = tension > 0.92 ? 2.6 : 1.8;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(midX, midY, end.x, end.y);
  ctx.stroke();
}

function quadPoint(a, c, b, t) {
  const u = 1 - t;
  return {
    x: u * u * a.x + 2 * u * t * c.x + t * t * b.x,
    y: u * u * a.y + 2 * u * t * c.y + t * t * b.y,
  };
}

// Where the line currently ends: lure, bobber, or the fish's mouth.
export function lineEndPoint(state) {
  if (state.phase === "flying") return { x: state.lure.x, y: state.lure.y };
  if (state.phase === "waiting" || state.phase === "bite") {
    return { x: state.bobber.x, y: WATER_Y - 8 + state.bobber.dip };
  }
  if (state.phase === "reeling" && state.fight && state.hooked) {
    const size = fishDrawSize(state.hooked.kg);
    return { x: state.fight.fishX - size * 0.47, y: state.fight.fishY - 2 };
  }
  if (state.phase === "aim" || state.phase === "charging") {
    const tip = rodTipFor(state);
    return { x: tip.x + 6, y: tip.y + 44 + Math.sin(state.time * 2) * 3 };
  }
  return null;
}

export function drawBobber(ctx, state) {
  if (!["waiting", "bite"].includes(state.phase)) return;
  const x = state.bobber.x;
  const y = WATER_Y - 4 + state.bobber.dip + Math.sin(state.time * 2.4) * 2;
  ctx.fillStyle = "#e84a3a";
  ctx.beginPath();
  ctx.arc(x, y, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = "#f7f2e2";
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI);
  ctx.fill();
  ctx.strokeStyle = "rgba(20,40,48,0.6)";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#33414e";
  ctx.fillRect(x - 1.6, y - 20, 3.2, 12);
  if (state.phase === "bite") {
    // The bite reads at a glance: bursting ring, plunge, big mark.
    const pulse = 26 + Math.sin(state.time * 18) * 7;
    ctx.strokeStyle = "rgba(255,215,106,0.95)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(x, WATER_Y + 3, pulse + 16, (pulse + 16) * 0.3, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "#ffd76a";
    ctx.strokeStyle = "rgba(90,50,10,0.9)";
    ctx.lineWidth = 5;
    ctx.font = "bold 64px Georgia, serif";
    ctx.textAlign = "center";
    ctx.strokeText("!", x, y - 44);
    ctx.fillText("!", x, y - 44);
  }
}
