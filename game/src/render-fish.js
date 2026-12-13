// render-fish.js — each species drawn from its shape: eel, pike, catfish and friends.
// Fish face left (toward the dock) unless flip is set. size = body length in px.

// How big a hooked fish draws, from its weight. Shared so the line meets its mouth.
export function fishDrawSize(kg) {
  return 88 + Math.min(124, kg * 24);
}

export function drawFish(ctx, species, x, y, size, opts) {
  const o = opts || {};
  const wiggle = Math.sin((o.time || 0) * 9 + (o.phase || 0)) * (o.thrash ? 0.16 : 0.07);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((o.angle || 0) + wiggle * 0.4);
  if (o.flip) ctx.scale(-1, 1);
  if (o.silhouette) {
    ctx.fillStyle = "rgba(10,34,44,0.55)";
  }
  const paint = (color) => (o.silhouette ? "rgba(10,34,44,0.55)" : color);
  const L = size, H = size * bodyDepth(species.shape);
  const tailWag = Math.sin((o.time || 0) * 11 + (o.phase || 0)) * L * 0.06;

  drawTail(ctx, species, L, H, tailWag, paint);
  drawBody(ctx, species, L, H, paint);
  drawMarkings(ctx, species, L, H, paint, o);
  drawFins(ctx, species, L, H, paint);
  drawHead(ctx, species, L, H, paint, o);
  ctx.restore();
}

function bodyDepth(shape) {
  return { small: 0.34, round: 0.62, sleek: 0.36, striped: 0.48, eel: 0.2,
    pike: 0.3, catfish: 0.42, sturgeon: 0.34 }[shape] || 0.4;
}

function bodyPath(ctx, shape, L, H) {
  ctx.beginPath();
  if (shape === "eel") {
    // Long ribbon: head at -L/2, tapering to a point at +L/2.
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(-L * 0.1, -H * 0.9, L * 0.3, -H * 0.35);
    ctx.quadraticCurveTo(L * 0.48, -H * 0.1, L / 2, 0);
    ctx.quadraticCurveTo(L * 0.3, H * 0.4, -L * 0.1, H * 0.85);
    ctx.quadraticCurveTo(-L * 0.42, H * 0.6, -L / 2, 0);
  } else if (shape === "pike") {
    ctx.moveTo(-L / 2, H * 0.08);
    ctx.quadraticCurveTo(-L * 0.38, -H * 0.55, -L * 0.05, -H * 0.62);
    ctx.quadraticCurveTo(L * 0.32, -H * 0.5, L * 0.44, -H * 0.12);
    ctx.lineTo(L * 0.44, H * 0.12);
    ctx.quadraticCurveTo(L * 0.2, H * 0.55, -L * 0.15, H * 0.58);
    ctx.quadraticCurveTo(-L * 0.42, H * 0.5, -L / 2, H * 0.08);
  } else {
    ctx.moveTo(-L / 2, 0);
    ctx.quadraticCurveTo(-L * 0.28, -H * 0.72, L * 0.08, -H * 0.66);
    ctx.quadraticCurveTo(L * 0.36, -H * 0.5, L * 0.46, 0);
    ctx.quadraticCurveTo(L * 0.36, H * 0.52, L * 0.05, H * 0.68);
    ctx.quadraticCurveTo(-L * 0.3, H * 0.7, -L / 2, 0);
  }
  ctx.closePath();
}

function drawBody(ctx, species, L, H, paint) {
  bodyPath(ctx, species.shape, L, H);
  const grad = ctx.createLinearGradient(0, -H / 2, 0, H / 2);
  grad.addColorStop(0, paint(species.body));
  grad.addColorStop(0.55, paint(species.body));
  grad.addColorStop(1, paint(species.belly));
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = "rgba(8,30,38,0.35)";
  ctx.lineWidth = Math.max(1, L * 0.012);
  ctx.stroke();
  // Wet sheen along the back.
  ctx.save();
  bodyPath(ctx, species.shape, L, H);
  ctx.clip();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  ctx.beginPath();
  ctx.ellipse(-L * 0.05, -H * 0.34, L * 0.34, H * 0.16, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawTail(ctx, species, L, H, wag, paint) {
  ctx.fillStyle = paint(species.fin);
  ctx.beginPath();
  if (species.shape === "eel") {
    ctx.moveTo(L * 0.34, -H * 0.3);
    ctx.quadraticCurveTo(L * 0.62, wag - H * 0.5, L * 0.66, wag);
    ctx.quadraticCurveTo(L * 0.62, wag + H * 0.5, L * 0.34, H * 0.34);
  } else if (species.shape === "sturgeon") {
    ctx.moveTo(L * 0.42, 0);
    ctx.lineTo(L * 0.68, -H * 0.85 + wag);
    ctx.lineTo(L * 0.6, wag * 0.4);
    ctx.lineTo(L * 0.64, H * 0.55 + wag);
  } else {
    ctx.moveTo(L * 0.42, 0);
    ctx.lineTo(L * 0.66, -H * 0.62 + wag);
    ctx.quadraticCurveTo(L * 0.56, wag, L * 0.66, H * 0.62 + wag);
  }
  ctx.closePath();
  ctx.fill();
}

function drawFins(ctx, species, L, H, paint) {
  ctx.fillStyle = paint(species.fin);
  // Dorsal fin.
  ctx.beginPath();
  if (species.shape === "eel") {
    ctx.moveTo(-L * 0.2, -H * 0.55);
    ctx.quadraticCurveTo(L * 0.15, -H * 1.15, L * 0.42, -H * 0.2);
    ctx.quadraticCurveTo(L * 0.1, -H * 0.5, -L * 0.2, -H * 0.55);
  } else {
    ctx.moveTo(-L * 0.08, -H * 0.6);
    ctx.quadraticCurveTo(L * 0.08, -H * 1.05, L * 0.3, -H * 0.48);
    ctx.quadraticCurveTo(L * 0.1, -H * 0.62, -L * 0.08, -H * 0.6);
  }
  ctx.fill();
  // Pectoral fin, angled like it's rowing.
  ctx.save();
  ctx.translate(-L * 0.26, H * 0.22);
  ctx.rotate(0.7);
  ctx.beginPath();
  ctx.ellipse(0, L * 0.07, L * 0.045, L * 0.11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawMarkings(ctx, species, L, H, paint, o) {
  ctx.save();
  bodyPath(ctx, species.shape, L, H);
  ctx.clip();
  ctx.fillStyle = paint(species.mark);
  ctx.strokeStyle = paint(species.mark);
  if (species.shape === "striped") {
    for (let i = 0; i < 5; i++) {
      const x = -L * 0.32 + i * L * 0.17;
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.7);
      ctx.quadraticCurveTo(x + L * 0.05, 0, x, H * 0.7);
      ctx.lineTo(x + L * 0.07, H * 0.7);
      ctx.quadraticCurveTo(x + L * 0.11, 0, x + L * 0.07, -H * 0.7);
      ctx.fill();
    }
  } else if (species.shape === "pike") {
    for (let i = 0; i < 14; i++) {
      const x = -L * 0.34 + (i % 7) * L * 0.12;
      const y = (i < 7 ? -1 : 1) * H * 0.26;
      ctx.beginPath();
      ctx.ellipse(x, y, L * 0.035, H * 0.11, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (species.shape === "sturgeon") {
    for (let i = 0; i < 6; i++) {
      const x = -L * 0.3 + i * L * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -H * 0.42);
      ctx.lineTo(x + L * 0.05, -H * 0.14);
      ctx.lineTo(x - L * 0.01, -H * 0.14);
      ctx.fill();
    }
  } else if (species.shape === "eel") {
    ctx.globalAlpha = o.silhouette ? 1 : 0.75;
    ctx.lineWidth = Math.max(1.4, H * 0.14);
    ctx.beginPath();
    ctx.moveTo(-L * 0.44, 0);
    ctx.quadraticCurveTo(0, -H * 0.2, L * 0.46, 0);
    ctx.stroke();
    ctx.globalAlpha = 1;
    if (species.rarity === 4 && !o.silhouette) {
      ctx.fillStyle = "rgba(255,215,106,0.85)";
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.arc(-L * 0.36 + i * L * 0.13, Math.sin(i * 1.7) * H * 0.3, L * 0.018 + 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (species.shape === "round" || species.shape === "sleek") {
    ctx.globalAlpha = 0.4;
    ctx.lineWidth = Math.max(1, L * 0.014);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(-L * 0.2 + i * L * 0.16, 0, H * 0.52, -1.1, 1.1);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawHead(ctx, species, L, H, paint, o) {
  // Gill curve.
  ctx.strokeStyle = "rgba(8,30,38,0.4)";
  ctx.lineWidth = Math.max(1, L * 0.014);
  ctx.beginPath();
  ctx.arc(-L * 0.3, 0, H * 0.52, -1.15, 1.15);
  ctx.stroke();
  // Eye.
  const eyeX = species.shape === "pike" ? -L * 0.38 : -L * 0.4;
  const eyeY = -H * 0.14;
  ctx.fillStyle = o.silhouette ? "rgba(10,34,44,0.55)" : "#10222b";
  ctx.beginPath();
  ctx.arc(eyeX, eyeY, Math.max(2, L * 0.028), 0, Math.PI * 2);
  ctx.fill();
  if (!o.silhouette) {
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(eyeX - L * 0.01, eyeY - L * 0.012, Math.max(1, L * 0.011), 0, Math.PI * 2);
    ctx.fill();
  }
  // Mouth, open when hooked.
  ctx.strokeStyle = "rgba(8,30,38,0.65)";
  ctx.lineWidth = Math.max(1.2, L * 0.016);
  ctx.beginPath();
  if (o.mouthOpen) {
    ctx.ellipse(-L * 0.485, H * 0.1, L * 0.035, H * 0.17, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.moveTo(-L * 0.5, H * 0.06);
    ctx.quadraticCurveTo(-L * 0.44, H * 0.14, -L * 0.39, H * 0.1);
    ctx.stroke();
  }
  if (species.shape === "catfish") {
    ctx.strokeStyle = paint(species.mark);
    ctx.lineWidth = Math.max(1.1, L * 0.009);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-L * 0.48, H * 0.1);
      ctx.quadraticCurveTo(-L * 0.62, H * (0.1 + 0.24 * s), -L * 0.72, H * (0.02 + 0.4 * s));
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-L * 0.47, H * 0.16);
      ctx.quadraticCurveTo(-L * 0.58, H * (0.16 + 0.3 * s), -L * 0.64, H * (0.3 + 0.34 * s));
      ctx.stroke();
    }
  }
  if (species.shape === "sturgeon") {
    ctx.fillStyle = paint(species.mark);
    ctx.beginPath();
    ctx.ellipse(-L * 0.52, H * 0.02, L * 0.05, H * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// A dark shape circling under the bobber while you wait.
export function drawFishShadow(ctx, species, x, y, size, angle, time) {
  drawFish(ctx, species, x, y, size, {
    silhouette: true, time, angle: Math.sin(angle) * 0.12, flip: Math.cos(angle) > 0,
  });
}
