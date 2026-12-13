// audio.js — every sound is synthesized with WebAudio. No files, no network.

let ctx = null;
let master = null;

export function ensureAudio(state) {
  if (ctx || state.muted) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startWaterLoop();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo, delay) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  g.gain.setValueAtTime(gain || 0.15, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain, delay) {
  if (!ctx) return;
  const t0 = ctx.currentTime + (delay || 0);
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = filterFreq;
  filter.Q.value = 0.8;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

// A soft looping wash of water under everything.
function startWaterLoop() {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    last = last * 0.96 + (Math.random() * 2 - 1) * 0.04;
    data[i] = last * 2.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  const g = ctx.createGain();
  g.gain.value = 0.16;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.13;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.06;
  lfo.connect(lfoGain).connect(g.gain);
  src.connect(filter).connect(g).connect(master);
  src.start();
  lfo.start();
}

export function playCastWhoosh() { noiseBurst(0.35, 900, 0.22); }
export function playSplash(big) {
  noiseBurst(big ? 0.5 : 0.28, big ? 650 : 1100, big ? 0.4 : 0.22);
  tone(big ? 220 : 340, 0.18, "sine", 0.08, 90);
}
export function playNibble() { tone(880, 0.07, "sine", 0.06, 660); }
export function playBite() {
  tone(1180, 0.1, "triangle", 0.16, 1560);
  tone(1560, 0.14, "triangle", 0.14, 1180, 0.09);
}
export function playHookSet(quality) {
  noiseBurst(0.18, 1600, 0.25);
  if (quality === "perfect") tone(1320, 0.22, "triangle", 0.14, 1980, 0.02);
}
export function playReelClick() { noiseBurst(0.03, 2600, 0.07); }
export function playLineStrain(level) { tone(160 + level * 320, 0.12, "sawtooth", 0.03 + level * 0.04); }
export function playSnap() {
  noiseBurst(0.12, 3200, 0.3);
  tone(720, 0.3, "triangle", 0.12, 140, 0.03);
}
export function playCatchChime(rarity) {
  const base = 523 + rarity * 90;
  tone(base, 0.28, "triangle", 0.15);
  tone(base * 1.25, 0.32, "triangle", 0.15, null, 0.1);
  tone(base * 1.5, 0.5, "triangle", 0.16, null, 0.2);
  if (rarity >= 3) tone(base * 2, 0.7, "sine", 0.14, null, 0.32);
}
export function playCoin() { tone(1568, 0.09, "square", 0.05); tone(2093, 0.16, "square", 0.05, null, 0.07); }
export function playDenied() { tone(196, 0.18, "triangle", 0.12, 147); }
