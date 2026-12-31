// Procedural sound: everything is synthesised with WebAudio, no audio files.
import { createMusic } from './music.js';

// Two switches, both remembered: mute (N) silences the whole site, music (B) only the score.
const stored = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private browsing */ } };
let muted = stored('mase.muted') === '1', musicOn = stored('mase.music') !== '0';
let ctx = null, master = null, music = null, zone = null, ambientStarted = false;

export function initAudio() {
  if (ctx) { if (!muted) ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ctx.destination);
  startAmbient();
  music = createMusic(ctx, master);
  music.setEnabled(musicOn);
  music.setZone(zone);
  music.start();
  if (muted) ctx.suspend();
}

// Which space the visitor is in (a hall's id): each has its own music.
export function setZone(id) {
  zone = id;
  music?.setZone(id);
}

export function setMuted(m) {
  muted = m;
  store('mase.muted', m ? '1' : '0');
  if (!ctx) return;
  if (m) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    // once it has faded, stop the audio engine altogether: nothing plays, nothing is computed
    setTimeout(() => { if (muted) ctx.suspend(); }, 250);
  } else {
    ctx.resume();
    master.gain.setTargetAtTime(0.8, ctx.currentTime, 0.1);
  }
}
export function toggleMute() { setMuted(!muted); return muted; }
export function toggleMusic() {
  musicOn = !musicOn;
  store('mase.music', musicOn ? '1' : '0');
  music?.setEnabled(musicOn);
  return musicOn;
}
export const isMuted = () => muted;
export const status = () => ({ engine: ctx?.state ?? 'not started', zone, music: music?.playing() ?? [] });
export const musicEnabled = () => musicOn;

function noiseBuffer(seconds = 2, brown = false) {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return buf;
}
let whiteBuf, brownBuf;

function startAmbient() {
  if (ambientStarted) return;
  ambientStarted = true;
  brownBuf = noiseBuffer(4, true);
  whiteBuf = noiseBuffer(2, false);
  // room tone
  const n = ctx.createBufferSource();
  n.buffer = brownBuf; n.loop = true;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380;
  const ng = ctx.createGain(); ng.gain.value = 0.05;
  n.connect(lp).connect(ng).connect(master);
  n.start();
}

function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}

function burst(t, dur, freq, q, peak, type = 'bandpass', buf = whiteBuf) {
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = ctx.createGain();
  s.connect(f).connect(g).connect(master);
  env(g, t, 0.003, peak, dur);
  s.start(t, Math.random() * 1.5, dur + 0.05);
}

function tone(t, freq, dur, type = 'sine', peak = 0.2, a = 0.005) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq;
  const g = ctx.createGain();
  o.connect(g).connect(master);
  env(g, t, a, peak, dur);
  o.start(t); o.stop(t + a + dur + 0.05);
  return o;
}

export function footstep(speed = 2) {
  if (!ctx || muted) return;
  const t = ctx.currentTime;
  burst(t, 0.07, 700 + Math.random() * 300, 1.2, 0.09 * Math.min(1.4, speed / 2), 'bandpass', brownBuf);
  burst(t + 0.01, 0.03, 3200, 2, 0.015);
}

const SOUNDS = {
  radio() {
    // Two weather stations, a pause, then the reply in overlapping voices.
    const t = ctx.currentTime, notes = [];
    for (const [at, melody] of [[0,[330,494,440]],[1.16,[330,494,523]],[2.56,[523,494,392]],[2.71,[784,740,587]],[3.52,[392,523]]]) {
      melody.forEach((hz,i) => notes.push(tone(t+at+i*.16,hz,.26,'sine',.046,.018)));
    }
    return () => { for (const note of notes) note.disconnect(); };
  },
  chime() {
    const t = ctx.currentTime;
    for (const [f, p] of [[523.25, 0.06], [784, 0.035], [1046.5, 0.02]]) tone(t, f, 2.2, 'sine', p, 0.01);
  },
  typing() {
    const t = ctx.currentTime;
    let x = 0;
    for (let i = 0; i < 26; i++) {
      x += 0.06 + Math.random() * 0.1 + (Math.random() < 0.12 ? 0.25 : 0);
      burst(t + x, 0.025, 2500 + Math.random() * 1500, 3, 0.18);
      burst(t + x + 0.012, 0.04, 400, 2, 0.12, 'bandpass', brownBuf);
    }
  },
  click() {
    const t = ctx.currentTime;
    burst(t, 0.03, 3000, 3, 0.2);
    burst(t + 0.015, 0.05, 420, 2, 0.15, 'bandpass', brownBuf);
  },
  pager() {
    const t = ctx.currentTime;
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) tone(t + r * 0.7 + i * 0.12, 2900, 0.07, 'square', 0.05, 0.002);
  },
  quack() {
    const t = ctx.currentTime;
    for (const off of [0, 0.32]) {
      const o = ctx.createOscillator(); o.type = 'sawtooth';
      o.frequency.setValueAtTime(520, t + off);
      o.frequency.exponentialRampToValueAtTime(260, t + off + 0.2);
      const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1100; f.Q.value = 3;
      const g = ctx.createGain();
      o.connect(f).connect(g).connect(master);
      env(g, t + off, 0.01, 0.25, 0.2);
      o.start(t + off); o.stop(t + off + 0.3);
    }
  },
  floppy() {
    const t = ctx.currentTime;
    for (let i = 0; i < 40; i++) {
      const at = t + i * 0.045 + (i > 20 ? 0.3 : 0);
      tone(at, 90 + (i % 7) * 25, 0.03, 'square', 0.05, 0.002);
      burst(at, 0.02, 1800, 4, 0.04);
    }
  },
  fans() {
    const t = ctx.currentTime;
    const s = ctx.createBufferSource(); s.buffer = whiteBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    const g = ctx.createGain();
    s.connect(f).connect(g).connect(master);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.12, t + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    s.start(t); s.stop(t + 4.2);
    const o = tone(t, 120, 3.6, 'triangle', 0.02, 0.6);
    o.detune.value = 5;
  },
  // A rough sketch of a dial-up modem handshake.
  modem() {
    const t = ctx.currentTime;
    const dtmf = { 5: [770, 1336], 5.1: [770, 1336], 1: [697, 1209], 2: [697, 1336], 9: [852, 1477], 0: [941, 1336], 8: [852, 1336] };
    tone(t, 350, 0.9, 'sine', 0.05); tone(t, 440, 0.9, 'sine', 0.05);
    let x = 1.0;
    for (const d of [5, 5, 5, 1, 2, 9, 0, 8]) { for (const f of dtmf[d]) tone(t + x, f, 0.09, 'sine', 0.06, 0.003); x += 0.14; }
    x += 0.5;
    tone(t + x, 2100, 1.4, 'sine', 0.07, 0.02); x += 1.5;
    for (let i = 0; i < 6; i++) { tone(t + x + i * 0.12, i % 2 ? 980 : 1180, 0.1, 'sine', 0.05); }
    x += 0.8;
    const o = ctx.createOscillator(); o.type = 'sawtooth';
    o.frequency.setValueAtTime(1800, t + x);
    o.frequency.linearRampToValueAtTime(600, t + x + 0.6);
    const g = ctx.createGain(); o.connect(g).connect(master); env(g, t + x, 0.02, 0.03, 0.6); o.start(t + x); o.stop(t + x + 0.7);
    x += 0.7;
    for (let i = 0; i < 18; i++) burst(t + x + i * 0.08, 0.09, 1200 + Math.random() * 1800, 0.8, 0.06);
  },
  buzzer() {
    const t = ctx.currentTime;
    tone(t, 110, 0.5, 'square', 0.06, 0.01);
    tone(t, 116, 0.5, 'square', 0.05, 0.01);
  },
  success() {
    const t = ctx.currentTime;
    [659.25, 783.99, 1046.5].forEach((f, i) => tone(t + i * 0.09, f, 0.5, 'triangle', 0.06));
  },
  // the tabulator: the press pulled down, then the bell that confirmed a card was counted
  bell() {
    const t = ctx.currentTime;
    burst(t, 0.06, 520, 1.5, 0.12, 'bandpass', brownBuf);
    burst(t + 0.05, 0.03, 2600, 3, 0.05);
    for (const [r, a] of [[1, 0.08], [2.32, 0.035], [4.25, 0.018], [6.63, 0.008]]) tone(t + 0.14, 1250 * r, 1.8 / Math.sqrt(r), 'sine', a, 0.002);
  },
};
// how long the music steps aside for each sound
const LENGTH = { radio: 4.2, typing: 3.5, modem: 7, floppy: 3, fans: 4.5, pager: 2.5, bell: 2.5, chime: 0, click: 0 };

export function play(name) {
  if (!ctx || muted || !SOUNDS[name]) return;
  if (!whiteBuf) { whiteBuf = noiseBuffer(2); brownBuf = noiseBuffer(4, true); }
  const stop = SOUNDS[name]();
  const hold = LENGTH[name] ?? 1.5;
  if (hold) music?.duck(hold);
  return stop;
}
