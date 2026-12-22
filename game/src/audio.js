// audio.js — every sound is synthesized with WebAudio; no audio files, no network.
let ctx = null;
let enabled = true;

function ensureContext() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setSoundEnabled(on) { enabled = on; }
export function isSoundEnabled() { return enabled; }

/** One enveloped oscillator note. */
function tone(freq, { type = 'sine', dur = 0.15, gain = 0.16, delay = 0, slideTo = null } = {}) {
  if (!enabled) return;
  const ac = ensureContext();
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.05);
}

/** Short filtered noise burst — clicks, clunks, paper. */
function noiseBurst({ dur = 0.07, gain = 0.12, delay = 0, freq = 1800 } = {}) {
  if (!enabled) return;
  const ac = ensureContext();
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource(); src.buffer = buffer;
  const filter = ac.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq; filter.Q.value = 0.9;
  const amp = ac.createGain(); amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  click() { noiseBurst({ freq: 2400, dur: 0.04, gain: 0.08 }); tone(660, { type: 'triangle', dur: 0.06, gain: 0.05 }); },
  keypadBeep() { tone(1175, { type: 'square', dur: 0.07, gain: 0.045 }); },
  dialTick() { noiseBurst({ freq: 3200, dur: 0.03, gain: 0.07 }); },
  denied() { tone(196, { type: 'sawtooth', dur: 0.22, gain: 0.09 }); tone(185, { type: 'sawtooth', dur: 0.28, gain: 0.09, delay: 0.16 }); },
  lockOpen() { // heavy clunk, then a bright latch ping
    noiseBurst({ freq: 300, dur: 0.16, gain: 0.3 });
    tone(140, { type: 'sine', dur: 0.25, gain: 0.22, slideTo: 70 });
    tone(1568, { type: 'triangle', dur: 0.3, gain: 0.1, delay: 0.12 });
    tone(2093, { type: 'triangle', dur: 0.4, gain: 0.08, delay: 0.2 });
  },
  pickup() { tone(880, { type: 'triangle', dur: 0.1, gain: 0.1 }); tone(1318, { type: 'triangle', dur: 0.16, gain: 0.1, delay: 0.07 }); },
  paper() { noiseBurst({ freq: 900, dur: 0.22, gain: 0.07 }); },
  creak() { tone(90, { type: 'sawtooth', dur: 0.7, gain: 0.035, slideTo: 150 }); noiseBurst({ freq: 500, dur: 0.5, gain: 0.03 }); },
  powerOn() { tone(523, { dur: 0.12, gain: 0.1 }); tone(784, { dur: 0.12, gain: 0.1, delay: 0.1 }); tone(1046, { dur: 0.3, gain: 0.1, delay: 0.2 }); },
  victory() {
    [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) =>
      tone(f, { type: 'triangle', dur: 0.42, gain: 0.13, delay: i * 0.16 }));
    noiseBurst({ freq: 6000, dur: 0.8, gain: 0.025, delay: 0.9 }); // dawn birdsong shimmer
  },
};
