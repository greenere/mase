// Music for every space, composed as it plays. Each hall has a small generative score in the
// spirit of what it shows: a clockwork music box for the card age, phosphor arpeggios for the
// terminals, a canon for version control, marimba on Fibonacci beats for estimation. It is
// synthesised with WebAudio like the rest of the sound (no recordings), crossfaded as the
// visitor walks from one space to the next, and kept well under everything else.

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const pick = (a) => a[(Math.random() * a.length) | 0];
const chance = (p) => Math.random() < p;
const spread = (w) => (Math.random() * 2 - 1) * w;

// partial recipes for struck sounds: [ratio, amplitude]
const CELESTA = [[1, 1], [2, 0.3], [3, 0.1], [4.2, 0.05]];
const BOX = [[1, 1], [2, 0.22], [4.01, 0.06]];
const GLASS = [[1, 1], [2.76, 0.22], [5.4, 0.07]];

export function createMusic(ctx, out) {
  const LEVEL = 0.55;
  const live = new Map();
  let enabled = true, zone = null, timer = null;

  // ---- the bus: gently compressed, with a long, dark hall reverb under it --------------
  const bus = ctx.createGain();
  bus.gain.value = 0;
  const hp = filt('highpass', 70), lp = filt('lowpass', 7500);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -26; comp.knee.value = 12; comp.ratio.value = 3; comp.attack.value = 0.02; comp.release.value = 0.4;
  bus.connect(hp).connect(lp).connect(comp);
  const dry = ctx.createGain(); dry.gain.value = 0.8;
  const verb = ctx.createConvolver(); verb.buffer = impulse(3.4, 2.8);
  const wet = ctx.createGain(); wet.gain.value = 0.45;
  comp.connect(dry).connect(out);
  // only the middle goes into the reverb: a bass in a long room turns to mud
  comp.connect(filt('highpass', 220)).connect(filt('lowpass', 3200)).connect(verb).connect(wet).connect(out);

  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  { const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }

  function impulse(seconds, decay) {
    const len = Math.floor(ctx.sampleRate * seconds), b = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return b;
  }
  function filt(type, f, q = 0.7) {
    const b = ctx.createBiquadFilter();
    b.type = type; b.frequency.value = f; b.Q.value = q;
    return b;
  }
  function amp(dest, pan = 0) {
    const g = ctx.createGain();
    g.gain.value = 0;
    if (pan) {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      g.connect(p).connect(dest);
    } else g.connect(dest);
    return g;
  }
  function osc(type, f, t, end, dest, detune = 0) {
    const o = ctx.createOscillator();
    o.type = type; o.frequency.value = f; o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end);
    return o;
  }
  // percussive: up in `a`, then falling away over about `d`
  function strike(p, t, a, v, d) {
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + a);
    p.setTargetAtTime(0, t + a, d / 4);
  }
  // sustained: rise over `a`, hold until `len`, release over about `r`
  function swell(p, t, a, v, len, r) {
    const h = t + Math.max(a, len);
    p.setValueAtTime(0, t);
    p.linearRampToValueAtTime(v, t + a);
    p.setValueAtTime(v, h);
    p.setTargetAtTime(0, h, r / 4);
  }

  // ---- instruments --------------------------------------------------------------------
  const V = {
    // struck metal: celesta, music box, glass. Higher partials die sooner.
    bell(d, t, n, v, { decay = 2.4, pan = 0, partials = CELESTA } = {}) {
      const f = mtof(n);
      for (const [r, a] of partials) {
        if (f * r > 11000) continue;
        const g = amp(d, pan), dec = decay / Math.pow(r, 0.7);
        strike(g.gain, t, 0.003, v * a, dec);
        osc('sine', f * r, t, t + dec * 1.6 + 0.02, g);
      }
    },
    // a string plucked: bright, closing quickly to its fundamental
    pluck(d, t, n, v, { dur = 1.2, bright = 6, pan = 0, type = 'sawtooth' } = {}) {
      const f = mtof(n), g = amp(d, pan), lo = filt('lowpass', Math.min(10000, f * bright), 0.5);
      lo.frequency.setTargetAtTime(f * 1.5, t + 0.004, dur / 5);
      lo.connect(g);
      strike(g.gain, t, 0.003, v, dur);
      osc(type, f, t, t + dur * 1.6 + 0.02, lo);
    },
    // two-operator FM at 1:1 whose brightness decays: a soft electric piano
    keys(d, t, n, v, { dur = 2.4, pan = 0, index = 1.5 } = {}) {
      const f = mtof(n), g = amp(d, pan), end = t + dur * 1.6 + 0.05;
      strike(g.gain, t, 0.005, v, dur);
      const car = osc('sine', f, t, end, g);
      const mg = ctx.createGain();
      mg.gain.setValueAtTime(f * index, t);
      mg.gain.setTargetAtTime(f * index * 0.12, t, dur / 6);
      osc('sine', f, t, end, mg);
      mg.connect(car.frequency);
    },
    marimba(d, t, n, v, { pan = 0, dur = 0.8 } = {}) {
      const f = mtof(n);
      const g = amp(d, pan); strike(g.gain, t, 0.002, v, dur); osc('sine', f, t, t + dur * 1.6, g);
      const h = amp(d, pan); strike(h.gain, t, 0.001, v * 0.25, 0.08); osc('sine', f * 3.9, t, t + 0.15, h);
    },
    flute(d, t, n, v, { dur = 1.2, pan = 0 } = {}) {
      const f = mtof(n), g = amp(d, pan), end = t + dur + 1.0;
      swell(g.gain, t, 0.09, v, dur, 0.5);
      const o = osc('sine', f, t, end, g);
      const h = amp(d, pan); swell(h.gain, t, 0.12, v * 0.12, dur, 0.4); osc('triangle', f * 2, t, end, h);
      const vib = ctx.createOscillator(), vg = ctx.createGain();
      vib.frequency.value = 5;
      vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * 0.005, t + 0.45);
      vib.connect(vg).connect(o.frequency); vib.start(t); vib.stop(end);
    },
    pulse(d, t, n, v, { dur = 0.2, cutoff = 1500, pan = 0, type = 'square' } = {}) {
      const f = mtof(n), g = amp(d, pan), lo = filt('lowpass', cutoff, 0.8);
      lo.connect(g);
      strike(g.gain, t, 0.004, v, dur);
      osc(type, f, t, t + dur * 1.6 + 0.02, lo);
    },
    bass(d, t, n, v, { dur = 1.5, pan = 0 } = {}) {
      const f = mtof(n);
      const g = amp(d, pan); swell(g.gain, t, 0.015, v * 0.7, dur * 0.5, dur * 0.6); osc('sine', f, t, t + dur * 1.5, g);
      const h = amp(d, pan); strike(h.gain, t, 0.01, v * 0.3, dur * 0.6); osc('triangle', f * 2, t, t + dur, h);
    },
    // a held chord: detuned pairs through a soft low-pass, or through vowel formants (a choir)
    pad(d, t, notes, v, { len = 6, att = 2, rel = 3, type = 'sawtooth', cutoff = 900, detune = 7, pan = 0, lfo = 0, formants = null } = {}) {
      const g = amp(d, pan), end = t + Math.max(att, len) + rel * 1.6;
      swell(g.gain, t, att, v / Math.sqrt(notes.length * 2), len, rel);
      let into;
      if (formants) {
        into = ctx.createGain();
        for (const [ff, q, a] of formants) {
          const ga = ctx.createGain(); ga.gain.value = a;
          into.connect(filt('bandpass', ff, q)).connect(ga).connect(g);
        }
      } else {
        into = filt('lowpass', cutoff, 0.4);
        into.connect(g);
        if (lfo) {
          const l = ctx.createOscillator(), lg = ctx.createGain();
          l.frequency.value = lfo; lg.gain.value = cutoff * 0.35;
          l.connect(lg).connect(into.frequency); l.start(t); l.stop(end);
        }
      }
      for (const n of notes) for (const dt of [-detune, detune]) osc(type, mtof(n), t, end, into, dt);
    },
    ping(d, t, n, v, { pan = 0, dur = 1.6 } = {}) {
      const f = mtof(n), g = amp(d, pan);
      strike(g.gain, t, 0.003, v, dur);
      osc('sine', f, t, t + dur * 1.6, g).frequency.setTargetAtTime(f * 0.99, t + 0.05, 0.5);
    },
    noise(d, t, v, { type = 'bandpass', freq = 3000, q = 5, dur = 0.03, pan = 0 } = {}) {
      const g = amp(d, pan), b = filt(type, freq, q);
      b.connect(g);
      strike(g.gain, t, 0.001, v, dur);
      const s = ctx.createBufferSource();
      s.buffer = noise; s.connect(b); s.start(t, Math.random() * 0.8, dur * 1.6 + 0.02);
    },
    thump(d, t, v) {
      const g = amp(d);
      strike(g.gain, t, 0.004, v, 0.32);
      osc('sine', 64, t, t + 0.6, g).frequency.setTargetAtTime(42, t, 0.06);
    },
  };

  // ---- the scores ---------------------------------------------------------------------
  // step(c) is called on every step: c.s is the step within the bar, c.bar counts bars,
  // c.t is when it sounds, c.out the theme's channel and c.fx the same with its echo.
  // Chords are MIDI notes; each theme keeps its own small memory in c.mem. `level` evens out
  // loudness: every hall sits near -30 LUFS (K-weighted, measured offline), the Ring at -33.
  const THEMES = {
    // A handshake across an empty line. Every fourth call goes unanswered.
    web: {
      level: .28, bpm: 66, div: 2, delay: { beats: .5, fb: .28, mix: .35 },
      step({bar,s,t,out,fx,barDur}) {
        const root = [50,55,47,45][(bar >> 1) % 4];
        if (!(bar % 2)) {
          if (!s) V.pad(out,t,[root,root+7,root+16],.075,{len:barDur*1.6,cutoff:480});
          if ([1,2,4].includes(s)) V.pulse(fx,t,root+(s===2?26:19),.035,{type:'sine',dur:.18,pan:-.38});
        } else if (bar%8 !== 7 && (s===1 || s===4)) {
          V.bell(fx,t,root+(s===1?24:16),.04,{decay:2.9,pan:.34});
        }
      },
    },
    // Shuttle, paper, a second pair of hands. Rest at the end of the roll.
    workers: {
      level: .31, bpm: 76, div: 4,
      step({bar,s,t,out}) {
        const note = [53,60,62,57,53,60,65,55][bar%8];
        if (bar%8===7 && s>4) return;
        if (s===0 || s===8) V.keys(out,t,note+(s?7:0),.053,{dur:2.3});
        if ([0,3,6,10,12].includes(s)) V.marimba(out,t,note+(s%3?12:0),.038,{dur:.26,pan:s<8?-.32:.32});
        if (s===7 || s===14) V.noise(out,t,.027,{freq:1450,q:1,dur:s===7?.055:.19,pan:.2});
      },
    },
    // The Atrium: a wide, warm welcome. D major with a lydian lift, a celesta answering the pad.
    lobby: {
      level: 0.34, bpm: 60, div: 2,
      step(c) {
        const P = [[38, [50, 57, 61, 64, 66]], [47, [50, 54, 57, 64]], [43, [50, 54, 57, 61]], [45, [52, 57, 59, 62]]];
        const [b, ch] = P[(c.bar >> 1) % 4];
        if (c.s === 0 && c.bar % 2 === 0) {
          V.pad(c.out, c.t, ch, 0.16, { len: c.barDur * 2, att: 3, rel: 4, cutoff: 1100, lfo: 0.07 });
          V.bass(c.out, c.t, b, 0.07, { dur: c.barDur * 2 });
        }
        if (c.s % 2 === 0 && chance(0.2)) V.bell(c.out, c.t, pick([74, 76, 78, 81, 83, 86]), 0.045, { decay: 3.2, pan: spread(0.4) });
      },
    },

    // Hall XI. A short figure repeats with a different final note on each pass.
    ai: {
      level: .29, bpm: 64, div: 2, delay: { beats: .75, fb: .22, mix: .28 },
      step(c) {
        const root = [45, 41, 48, 43][(c.bar >> 1) % 4];
        if (c.s === 0 && !(c.bar % 2)) V.pad(c.out, c.t, [root, root + 7, root + 14, root + 19], .14, { len: c.barDur * 2, att: 2, rel: 4, cutoff: 920 });
        if ([0, 3, 5].includes(c.s)) V.bell(c.fx, c.t, c.s === 0 ? 76 : c.s === 3 ? 71 : [72, 79, 83, 74][c.bar % 4], .033, { decay: 2.5, pan: spread(.55) });
      },
    },

    // The Ring: the quiet between halls. Chords that barely move; glass struck somewhere far off.
    corridor: {
      level: 0.26, bpm: 50, div: 1,
      step(c) {
        const P = [[57, 64, 67, 71], [53, 60, 64, 71], [55, 60, 64, 71], [52, 59, 62, 67]];
        if (c.s === 0 && c.bar % 4 === 0) {
          V.pad(c.out, c.t, P[(c.bar >> 2) % 4], 0.14, { len: c.barDur * 4, att: 5, rel: 6, type: 'triangle', cutoff: 1400, detune: 5 });
        }
        if (chance(0.09)) V.bell(c.out, c.t, pick([76, 79, 81, 84, 86, 88]), 0.03, { decay: 4.5, pan: spread(0.6), partials: GLASS });
      },
    },

    // Hall I, cards and iron: clockwork. A music-box ostinato over a harpsichord bass with a relay
    // ticking under it; every eight bars one 'hole' in the pattern is punched again.
    cards: {
      level: 1.48, bpm: 84, div: 2,
      step(c) {
        const P = [[69, 0, 45], [65, 1, 41], [72, 1, 48], [67, 1, 43], [69, 0, 45], [74, 0, 50], [64, 1, 40], [69, 0, 45]];
        const [r, major, b] = P[c.bar % 8];
        const lad = [r, r + (major ? 4 : 3), r + 7, r + 12, r + (major ? 16 : 15)];
        const m = c.mem;
        if (!m.pat) m.pat = [0, 2, 4, 2, 3, 2, 4, 1];
        if (c.i > 0 && c.bar % 8 === 0 && c.s === 0) m.pat[(Math.random() * 8) | 0] = (Math.random() * 5) | 0;
        if (c.s % 4 === 0 || chance(0.88)) V.bell(c.out, c.t, lad[m.pat[c.s]], c.s % 4 === 0 ? 0.05 : 0.035, { decay: 1.6, pan: 0.15, partials: BOX });
        if (c.s === 0 || c.s === 4) V.pluck(c.out, c.t, b, 0.045, { dur: 1.4, bright: 5, pan: -0.15 });
        if (c.s % 2 === 0) V.noise(c.out, c.t, 0.016, { freq: 3400, q: 9, dur: 0.02, pan: -0.3 });
        if (c.s === 7) V.noise(c.out, c.t, 0.01, { freq: 1700, q: 7, dur: 0.03, pan: 0.3 });
      },
    },

    // Hall II, the glowing glass: a filtered pulse-wave arpeggio whose echoes trail like phosphor,
    // a cursor blinking now and then.
    glass: {
      level: 0.32, bpm: 92, div: 4, delay: { beats: 0.75, fb: 0.38, mix: 0.5 },
      step(c) {
        const P = [
          [36, [51, 55, 58, 62], [60, 63, 67, 70, 74]],
          [44, [51, 55, 56, 60], [60, 63, 67, 68, 72]],
          [39, [50, 55, 58, 62], [63, 67, 70, 74, 75]],
          [46, [50, 53, 55, 60], [62, 65, 67, 70, 72]],
        ];
        const [b, ch, arp] = P[(c.bar >> 1) % 4];
        if (c.s === 0 && c.bar % 2 === 0) {
          V.pad(c.out, c.t, ch, 0.09, { len: c.barDur * 2, att: 1.5, rel: 2.5, type: 'square', cutoff: 650, detune: 6 });
          V.bass(c.out, c.t, b, 0.08, { dur: c.barDur * 2 });
        }
        const ORDER = [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 2, 1, 3, 4, 3];
        if (c.s === 0 || !c.mem.mask) c.mem.mask = ORDER.map((_, k) => k % 4 === 0 || chance(0.5));
        if (c.mem.mask[c.s]) {
          V.pulse(c.fx, c.t, arp[ORDER[c.s]], c.s % 4 === 0 ? 0.04 : 0.026, { dur: 0.16, cutoff: 1300 + 500 * Math.sin(c.bar * 0.7), pan: ((c.s % 4) - 1.5) * 0.15 });
        }
        if (c.s === 8 && c.bar % 2 === 1) V.pulse(c.out, c.t, 84, 0.012, { dur: 0.05, cutoff: 3000, type: 'sine' });
      },
    },

    // Hall III, the tongues: two voices trade a phrase, the second always answering in its own
    // idiom (another instrument, a third lower). F lydian.
    tongues: {
      level: 0.43, bpm: 80, div: 2,
      step(c) {
        const LYD = [0, 2, 4, 6, 7, 9, 11];
        const deg = (k) => 65 + LYD[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
        const P = [[41, [52, 57, 60, 64]], [41, [50, 55, 59, 62]], [45, [52, 55, 60, 64]], [48, [52, 55, 59, 64]]];
        const [b, ch] = P[(c.bar >> 1) % 4];
        const m = c.mem;
        if (c.s === 0 && c.bar % 2 === 0) {
          V.pad(c.out, c.t, ch, 0.08, { len: c.barDur * 2, att: 2, rel: 3, type: 'triangle', cutoff: 1200, detune: 5 });
          V.bass(c.out, c.t, b, 0.06, { dur: c.barDur * 2 });
          const rhythm = pick([[0, 2, 3, 6], [0, 1, 2, 4, 6], [1, 2, 4], [0, 3, 4, 6]]);
          let k = 2 + ((Math.random() * 5) | 0);
          m.phrase = rhythm.map((s) => { const at = [s, k]; k += pick([-1, 1, 1, 2, -2]); return at; });
        }
        for (const [s, k] of m.phrase || []) {
          if (s !== c.s) continue;
          if (c.bar % 2 === 0) V.flute(c.out, c.t, deg(k), 0.06, { dur: c.sd * 1.6, pan: -0.35 });
          else V.pluck(c.out, c.t, deg(k - 2), 0.07, { dur: 1.1, bright: 4, type: 'triangle', pan: 0.35 });
        }
      },
    },

    // Hall IV, the hunt: night work. A slow heartbeat, a pad that will not resolve, sonar pings
    // searching the dark, and a bass that climbs toward the answer.
    hunt: {
      level: 0.4, bpm: 64, div: 2, delay: { beats: 0.75, fb: 0.45, mix: 0.55 },
      step(c) {
        const P = [[38, [50, 53, 57, 64]], [46, [50, 53, 57, 64]], [43, [50, 53, 57, 58]], [45, [49, 55, 58, 64]]];
        const [b, ch] = P[(c.bar >> 1) % 4];
        if (c.s === 0 && c.bar % 2 === 0) {
          V.pad(c.out, c.t, ch, 0.12, { len: c.barDur * 2, att: 2.5, rel: 3, cutoff: 520, lfo: 0.05 });
          V.bass(c.out, c.t, b, 0.07, { dur: c.barDur * 2 });
        }
        if (c.s === 0) { V.thump(c.out, c.t, 0.09); V.thump(c.out, c.t + 0.26, 0.055); }
        if (c.s === 4 && c.bar % 2 === 1 && chance(0.7)) V.ping(c.fx, c.t, pick([74, 81, 86]), 0.085, { pan: spread(0.6) });
        if (c.s % 2 === 0) V.noise(c.out, c.t, 0.007, { freq: 2600, q: 10, dur: 0.02, pan: 0.4 });
        if (c.bar % 8 === 7 && c.s >= 5) {
          if (c.s === 5) c.mem.climb = chance(0.7);
          if (c.mem.climb) V.pluck(c.out, c.t, [45, 46, 49][c.s - 5], 0.06, { dur: 0.6, bright: 3, type: 'triangle' });
        }
      },
    },

    // Hall V, the branching ages: a canon on Pachelbel's ground. The melody branches into
    // thirds, runs alongside itself, then merges back into one line.
    branching: {
      level: 0.55, bpm: 76, div: 2,
      step(c) {
        const GROUND = [55, 50, 52, 47, 48, 43, 48, 50];
        const CH = [[67, 71, 74], [62, 66, 69], [64, 67, 71], [59, 62, 66], [60, 64, 67], [67, 71, 74], [60, 64, 67], [62, 66, 69]];
        const k = c.bar % 8, m = c.mem;
        if (!m.scale) {
          m.scale = [];
          for (let n = 55; n < 100; n++) if ([0, 2, 4, 5, 7, 9, 11].includes((n - 7) % 12)) m.scale.push(n);
          m.prev = 79;
        }
        if (c.s === 0) {
          V.bass(c.out, c.t, GROUND[k], 0.055, { dur: c.barDur });
          V.pad(c.out, c.t, CH[k].map((n) => n - 12), 0.06, { len: c.barDur, att: 0.6, rel: 1.5, type: 'triangle', cutoff: 900 });
        }
        if (c.s % 2 && !chance(0.25)) return; // quarter notes, now and then an eighth
        const pool = c.s % 2 ? m.scale : CH[k].flatMap((n) => [n, n + 12, n + 24]);
        const cand = pool.filter((n) => n >= 71 && n <= 88);
        const target = m.prev + pick([-3, -2, -1, 1, 2, 4]);
        const n = cand.reduce((a, x) => (Math.abs(x - target) < Math.abs(a - target) ? x : a));
        m.prev = n;
        V.keys(c.out, c.t, n, 0.06, { dur: 1.6, pan: -0.25 });
        const p = c.bar % 4;
        if (p === 3 && c.s === 6) V.bell(c.out, c.t, n, 0.035, { decay: 2.6, pan: 0.3 }); // merged
        else if (p === 1 || p === 2 || (p === 3 && c.s < 6)) V.bell(c.out, c.t, m.scale[m.scale.indexOf(n) + 2], 0.028, { decay: 1.8, pan: 0.3 });
      },
    },

    // Hall VI, the trials: the suite runs. A metronome, a rising line of tiny passing tests, a
    // green chord when the run completes (and, rarely, a note that flakes and costs it).
    trials: {
      level: 0.63, bpm: 108, div: 4,
      step(c) {
        const P = [[40, [52, 56, 59, 63]], [49, [52, 56, 59, 61]], [45, [52, 56, 57, 61]], [47, [52, 54, 59, 61]]];
        const k = c.bar % 4, [b, ch] = P[k], m = c.mem;
        if (c.s === 0) {
          V.pad(c.out, c.t, ch, 0.07, { len: c.barDur, att: 0.4, rel: 1.2, type: 'triangle', cutoff: 1000 });
          V.pluck(c.out, c.t, b, 0.06, { dur: 1.0, bright: 3, type: 'triangle' });
          if (k === 0) {
            if (c.i > 0 && !m.failed) for (const n of [64, 68, 71, 76]) V.bell(c.out, c.t, n, 0.022, { decay: 2.4 });
            m.failed = false;
          }
        }
        if (c.s === 8) V.pluck(c.out, c.t, b + 7, 0.04, { dur: 0.8, bright: 3, type: 'triangle' });
        if (c.s % 4 === 0) V.noise(c.out, c.t, 0.012, { freq: 4200, q: 12, dur: 0.015 });
        if (k < 3 && chance(0.5)) {
          const L = [64, 66, 68, 71, 73, 76, 78, 80];
          let n = L[Math.min(7, Math.floor(((k * 16 + c.s) / 48) * 8))];
          if (chance(0.006)) { n -= 1; m.failed = true; }
          V.pulse(c.out, c.t, n + 12, 0.022, { dur: 0.06, cutoff: 4000, type: 'triangle', pan: spread(0.3) });
        }
      },
    },

    // Hall VII, ceremonies: the sprint. Marimba on the Fibonacci steps of every bar (story
    // points), a ten-bar cycle, a two-note chime at the top of each one for the stand-up.
    ceremonies: {
      level: 0.72, bpm: 96, div: 4,
      step(c) {
        const P = [
          [46, [70, 74, 77, 82]], [43, [67, 70, 74, 79]], [51, [67, 70, 75, 79]], [41, [65, 69, 72, 77]],
          [46, [70, 74, 77, 82]], [43, [67, 70, 74, 79]], [51, [67, 70, 75, 79]], [41, [65, 69, 72, 77]],
          [48, [67, 70, 72, 75]], [41, [65, 70, 72, 75]],
        ];
        const k = c.bar % 10, [b, tones] = P[k];
        const FIB = [0, 1, 2, 4, 7, 12], j = FIB.indexOf(c.s);
        if (j >= 0) V.marimba(c.out, c.t, tones[[0, 1, 2, 3, 2, 1][j]], j === 0 ? 0.075 : 0.05, { pan: j % 2 ? 0.25 : -0.25 });
        if (c.s === 0) {
          V.marimba(c.out, c.t, b, 0.07, { dur: 1.2 });
          V.pad(c.out, c.t, tones.map((n) => n - 12), 0.05, { len: c.barDur, att: 0.5, rel: 1.2, type: 'triangle', cutoff: 800 });
          if (k === 0) { V.bell(c.out, c.t, 82, 0.03, { decay: 2 }); V.bell(c.out, c.t + c.sd * 3, 77, 0.03, { decay: 2.4 }); }
        }
        if (c.s === 8) V.marimba(c.out, c.t, b + 7, 0.045, { dur: 1 });
      },
    },

    // Hall VIII, the oracles: the library. A choir humming from the shelves; a flute asks a
    // question (rising) and a bell answers it (falling). D dorian.
    oracles: {
      level: 0.36, bpm: 56, div: 2,
      step(c) {
        const DOR = [0, 2, 3, 5, 7, 9, 10];
        const deg = (k) => 74 + DOR[((k % 7) + 7) % 7] + 12 * Math.floor(k / 7);
        const P = [[38, [50, 57, 60, 64]], [38, [50, 55, 59, 62]], [41, [52, 57, 60, 64]], [40, [52, 55, 59, 62]]];
        const [b, ch] = P[(c.bar >> 1) % 4], m = c.mem;
        if (c.s === 0 && c.bar % 2 === 0) {
          V.pad(c.out, c.t, ch, 0.5, { len: c.barDur * 2, att: 3, rel: 4, detune: 9, formants: [[650, 5, 1], [1080, 6, 0.6], [2650, 8, 0.15]] });
          V.bass(c.out, c.t, b, 0.06, { dur: c.barDur * 2 });
        }
        if (c.s === 2 && c.bar % 2 === 0) m.q = chance(0.65) ? (Math.random() * 3) | 0 : null;
        if (m.q == null) return;
        const ask = [2, 3, 5].indexOf(c.s), answer = [2, 3, 4].indexOf(c.s);
        if (c.bar % 2 === 0 && ask >= 0) V.flute(c.out, c.t, deg(m.q + [0, 1, 3][ask]), 0.05, { dur: ask === 2 ? c.sd * 2.5 : c.sd * 0.9, pan: -0.3 });
        if (c.bar % 2 === 1 && answer >= 0) V.bell(c.out, c.t, deg(m.q + [4, 2, 0][answer]), 0.04, { decay: 2.8, pan: 0.3 });
      },
    },

    // Hall IX, On Call: a hum under everything, a pulsing bass like a status
    // light, LEDs blinking in the dark.
    machines: {
      level: 0.54, bpm: 100, div: 4, delay: { beats: 0.75, fb: 0.32, mix: 0.4 },
      drone(out, t) {
        const hum = ctx.createGain(); hum.gain.value = 0.02; hum.connect(out);
        const fan = amp(out); fan.gain.value = 0.012;
        const s = ctx.createBufferSource(); s.buffer = noise; s.loop = true;
        s.connect(filt('lowpass', 900, 0.5)).connect(fan); s.start(t);
        return [osc('triangle', 55, t, t + 3600, hum), osc('sine', 110, t, t + 3600, hum, 4), s];
      },
      step(c) {
        const P = [[45, [57, 60, 64, 67]], [41, [53, 57, 60, 64]], [38, [50, 53, 57, 60]], [40, [52, 55, 59, 62]]];
        const [b, ch] = P[(c.bar >> 1) % 4];
        if (c.s === 0 && c.bar % 2 === 0) V.pad(c.out, c.t, ch, 0.09, { len: c.barDur * 2, att: 1.5, rel: 2.5, cutoff: 600, lfo: 0.11 });
        if (c.s % 2 === 0) {
          const off = [0, 0, 12, 0, 0, 12, 0, 7][c.s >> 1];
          V.pluck(c.out, c.t, b + off, c.s % 8 === 0 ? 0.07 : 0.045, { dur: 0.35, bright: 4 });
        }
        if (chance(0.1)) V.pulse(c.fx, c.t, pick([81, 84, 88, 91, 93]), 0.016, { dur: 0.05, cutoff: 5000, type: 'sine', pan: spread(0.7) });
      },
    },

    // Hall X, the habitat: the office after hours. A lo-fi electric piano on ii–V–I–vi, brushed
    // time with a swing, a bass walking between roots.
    habitat: {
      level: 0.98, bpm: 72, div: 2, swing: 1 / 3,
      step(c) {
        const P = [[43, [53, 57, 58, 62]], [48, [52, 57, 58, 62]], [41, [52, 55, 57, 60]], [50, [53, 57, 60, 64]]];
        const k = c.bar % 4, [b, ch] = P[k], next = P[(k + 1) % 4][0];
        if (c.s === 0) {
          for (const n of ch) V.keys(c.out, c.t + Math.random() * 0.02, n, 0.045, { dur: 2.2, index: 1.2 });
          V.bass(c.out, c.t, b, 0.065, { dur: 0.9 });
        }
        if (c.s === 3 && chance(0.45)) for (const n of ch) V.keys(c.out, c.t, n, 0.025, { dur: 0.7, index: 1 });
        if (c.s === 4) V.bass(c.out, c.t, b + 7, 0.06, { dur: 0.7 });
        if (c.s === 6 && chance(0.5)) V.bass(c.out, c.t, next + (next > b ? -1 : 1), 0.05, { dur: 0.5 });
        if (c.s === 2 || c.s === 6) V.noise(c.out, c.t, 0.018, { type: 'highpass', freq: 5500, q: 0.7, dur: 0.14 });
        else if (c.s % 2) V.noise(c.out, c.t, 0.006, { type: 'highpass', freq: 7000, q: 0.7, dur: 0.06 });
        if (k === 3 && c.s > 0 && chance(0.25)) V.keys(c.out, c.t, pick([72, 74, 77, 79, 81]), 0.03, { dur: 1.4, index: 1.8 });
      },
    },

    // The Core, the last line: slow strings and a few notes of piano, the progression turning
    // to a major chord at the end of each pass before it begins again.
    finale: {
      level: 0.4, bpm: 52, div: 2,
      step(c) {
        const P = [
          [40, [52, 59, 64, 67]], [36, [52, 55, 59, 64]], [43, [50, 55, 59, 62]], [42, [50, 54, 57, 62]],
          [40, [52, 59, 64, 67]], [45, [52, 55, 60, 64]], [36, [52, 55, 59, 64]], [47, [54, 59, 63, 66]],
        ];
        const [b, ch] = P[c.bar % 8], m = c.mem;
        if (c.s === 0) {
          V.pad(c.out, c.t, ch, 0.15, { len: c.barDur, att: 1.6, rel: 2.6, cutoff: 1300, detune: 9, lfo: 0.09 });
          V.bass(c.out, c.t, b, 0.07, { dur: c.barDur });
        }
        if ((c.s === 0 || c.s === 4 || (c.s === 6 && chance(0.3))) && chance(0.8)) {
          const cand = ch.flatMap((n) => [n + 12, n + 24]).filter((n) => n >= 67 && n <= 84);
          const target = (m.prev || 79) + pick([-4, -3, -2, -1, 1, 2]);
          const n = cand.reduce((a, x) => (Math.abs(x - target) < Math.abs(a - target) ? x : a));
          m.prev = n;
          V.keys(c.out, c.t, n, 0.05, { dur: 3, index: 0.7 });
        }
      },
    },
  };

  // ---- playing ------------------------------------------------------------------------
  function begin(id) {
    const def = THEMES[id];
    if (!def) return;
    const now = ctx.currentTime, lvl = def.level ?? 1;
    let th = live.get(id);
    if (th) { // walked back in while it was fading: bring it up again where it is
      th.gain.gain.cancelScheduledValues(now);
      th.gain.gain.setTargetAtTime(lvl, now, 1.2);
      th.until = Infinity;
      return;
    }
    th = { def, i: 0, next: now + 0.2, sd: 60 / def.bpm / def.div, per: def.div * 4, mem: {}, until: Infinity, stops: [] };
    th.gain = ctx.createGain();
    th.gain.gain.value = 0;
    th.gain.gain.setTargetAtTime(lvl, now, 1.4);
    th.gain.connect(bus);
    th.fx = th.gain;
    if (def.delay) {
      th.fx = ctx.createGain();
      th.fx.connect(th.gain);
      const dl = ctx.createDelay(2), fb = ctx.createGain(), mix = ctx.createGain(), tone = filt('lowpass', 2400);
      dl.delayTime.value = (60 / def.bpm) * def.delay.beats;
      fb.gain.value = def.delay.fb; mix.gain.value = def.delay.mix;
      th.fx.connect(dl).connect(tone).connect(fb).connect(dl);
      tone.connect(mix).connect(th.gain);
    }
    if (def.drone) th.stops = def.drone(th.gain, now);
    live.set(id, th);
  }

  function end(th) {
    const now = ctx.currentTime;
    th.gain.gain.cancelScheduledValues(now);
    th.gain.gain.setTargetAtTime(0, now, 1.1);
    th.until = now + 6;
  }

  // Schedule every theme that is sounding up to `ahead` seconds from now.
  function pump(ahead = 0.4) {
    const now = ctx.currentTime;
    for (const [id, th] of live) {
      if (now > th.until) {
        for (const s of th.stops) { try { s.stop(); } catch { /* already stopped */ } }
        th.gain.disconnect();
        live.delete(id);
        continue;
      }
      if (th.next < now - 1) th.next = now + 0.05; // the tab slept: pick up again, don't catch up
      while (th.next < now + ahead) {
        const i = th.i, s = i % th.per;
        const t = th.next + (th.def.swing && s % 2 ? th.sd * th.def.swing : 0);
        th.def.step({ i, s, bar: Math.floor(i / th.per), t, sd: th.sd, barDur: th.sd * th.per, out: th.gain, fx: th.fx, mem: th.mem });
        th.i++;
        th.next += th.sd;
      }
    }
  }

  function fadeBus(to, tc) {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(bus.gain.value, now);
    bus.gain.setTargetAtTime(to, now, tc);
  }

  return {
    zones: Object.keys(THEMES),
    // realtime: schedule on a timer. Offline renders call pump() themselves.
    start({ realtime = true } = {}) {
      if (enabled) fadeBus(LEVEL, 1.2);
      if (zone && enabled) begin(zone);
      if (realtime && !timer) timer = setInterval(() => pump(), 100);
    },
    setZone(id) {
      if (id === zone) return;
      zone = id;
      for (const [k, th] of live) if (k !== id && th.until === Infinity) end(th);
      if (enabled && id) begin(id);
    },
    setEnabled(on) {
      if (on === enabled) return;
      enabled = on;
      if (on) { fadeBus(LEVEL, 0.8); if (zone) begin(zone); } else { fadeBus(0, 0.4); for (const th of live.values()) end(th); }
    },
    // dip under an exhibit's own sound, then come back
    duck(seconds = 2.5) {
      if (!enabled) return;
      fadeBus(LEVEL * 0.3, 0.12);
      bus.gain.setTargetAtTime(LEVEL, ctx.currentTime + seconds, 1.2);
    },
    pump,
    // themes sounding now (not the ones fading out)
    playing: () => [...live].filter(([, th]) => th.until === Infinity).map(([id]) => id),
  };
}
