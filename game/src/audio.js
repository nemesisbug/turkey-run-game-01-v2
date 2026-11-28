// GOBBLE'S GREAT ESCAPE — audio: every sound synthesized with WebAudio.
// One file, one job: no audio files, no network — just oscillators and
// filtered noise. Safe to call before any user gesture: it stays silent
// until the first gesture unlocks the AudioContext.

let ctx = null;
let muted = false;
let unlocked = false;

function ensureCtx() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    ctx = null;
  }
  return ctx;
}

export function unlockAudio() {
  const c = ensureCtx();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
  unlocked = true;
}

export function setMuted(m) {
  muted = m;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, vol, slideTo) {
  if (muted || !unlocked) return;
  const c = ensureCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain).connect(c.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  } catch {
    // Audio is decoration: never let it break the game.
  }
}

function noiseBurst(dur, vol, filterFreq) {
  if (muted || !unlocked) return;
  const c = ensureCtx();
  if (!c) return;
  try {
    const t0 = c.currentTime;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq;
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    src.connect(filter).connect(gain).connect(c.destination);
    src.start(t0);
  } catch {
    // Audio is decoration: never let it break the game.
  }
}

// The turkey's gobble: two quick descending clucks.
export function sfxGobble() {
  tone(620, 0.09, 'square', 0.12, 420);
  setTimeout(() => tone(520, 0.12, 'square', 0.12, 320), 90);
}

export function sfxPickup() {
  tone(880, 0.09, 'sine', 0.14, 1320);
}

export function sfxGolden() {
  tone(660, 0.1, 'sine', 0.14, 990);
  setTimeout(() => tone(990, 0.14, 'sine', 0.14, 1480), 90);
}

export function sfxDash() {
  noiseBurst(0.18, 0.16, 1800);
}

export function sfxSpotted() {
  tone(220, 0.16, 'sawtooth', 0.14, 180);
  tone(233, 0.16, 'sawtooth', 0.12, 190);
}

export function sfxBark() {
  tone(300, 0.07, 'square', 0.16, 180);
  setTimeout(() => tone(320, 0.07, 'square', 0.16, 190), 90);
}

export function sfxCaught() {
  tone(160, 0.35, 'sawtooth', 0.2, 55);
  noiseBurst(0.2, 0.2, 500);
}

export function sfxWin() {
  [523, 659, 784, 1047].forEach((f, i) =>
    setTimeout(() => tone(f, 0.18, 'triangle', 0.16), i * 110),
  );
}

export function sfxClick() {
  tone(700, 0.05, 'sine', 0.1, 900);
}

export function sfxKnife() {
  noiseBurst(0.3, 0.12, 3200);
}

// A soft rustle when the turkey ducks into a haystack or laundry pile.
export function sfxHide() {
  noiseBurst(0.12, 0.08, 900);
}
