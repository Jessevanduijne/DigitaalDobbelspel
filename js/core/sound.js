// Alle geluidseffecten, gemaakt met Web Audio (geen bestanden, geen rechten).
let ctx = null, master = null, noiseBuf = null;
let enabled = true, volume = 0.8, ducked = false;
let lastTick = 0;

export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.connect(ctx.destination);
      applyGain();
      noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.5), ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  } catch (e) { console.warn('Geluid niet beschikbaar', e); ctx = null; }
  return ctx;
}

function applyGain() {
  if (!master) return;
  const g = enabled ? volume * (ducked ? 0.35 : 1) : 0;
  try { master.gain.setTargetAtTime(g, ctx.currentTime, 0.05); } catch { master.gain.value = g; }
}

const listeners = new Set();
export function onEnabledChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }
export function setEnabled(on) {
  const was = enabled;
  enabled = !!on; applyGain();
  if (was !== enabled) listeners.forEach(fn => { try { fn(enabled); } catch (e) { console.error(e); } });
}
export function isEnabled() { return enabled; }
export function setVolume(v) { volume = Math.max(0, Math.min(1, Number(v) || 0)); applyGain(); }
export function getVolume() { return volume; }
export function duck(on) { ducked = !!on; applyGain(); }
export function getContext() { return ctx; }

const ready = () => enabled && ctx && master && ctx.state !== 'closed';

function noise(t, dur, freq, q, gain, type = 'bandpass') {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(master); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
}
function tone(t, freq, dur, gain, type = 'sine', toFreq) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (toFreq) o.frequency.exponentialRampToValueAtTime(toFreq, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function softNote(t, f, dur, g) {
  [[1, 1, 'sine'], [2, 0.18, 'sine'], [3, 0.05, 'triangle']].forEach(([m, a, type]) => {
    const o = ctx.createOscillator(), gn = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f * m, t);
    gn.gain.setValueAtTime(0.0001, t);
    gn.gain.linearRampToValueAtTime(g * a, t + 0.025);
    gn.gain.exponentialRampToValueAtTime(0.0001, t + dur / m);
    o.connect(gn).connect(master); o.start(t); o.stop(t + dur + 0.05);
  });
}
function bell(t, f, g = 0.18) {
  [[1, 1], [2.76, .35], [5.4, .15], [8.9, .06]].forEach(([m, a]) => tone(t, f * m, 1.4 / Math.sqrt(m), g * a));
}
const safe = fn => (...args) => { if (!ready()) return; try { fn(...args); } catch (e) { /* geluid mag nooit het spel breken */ } };

export const sfx = {
  tick: safe((vol = 1) => {
    const t = ctx.currentTime;
    if (t - lastTick < 0.028) return; lastTick = t;
    noise(t, 0.03, 2600 + Math.random() * 900, 4, 0.22 * vol);
    tone(t, 1900 + Math.random() * 300, 0.018, 0.05 * vol, 'square');
  }),
  thunk: safe(() => {
    const t = ctx.currentTime;
    tone(t, 150, 0.16, 0.5, 'sine', 55);
    noise(t, 0.08, 900, 1, 0.35, 'lowpass');
    noise(t + 0.01, 0.05, 3200, 6, 0.15);
  }),
  ratchet: safe(() => { const t = ctx.currentTime; noise(t, 0.025, 1800, 5, 0.25); tone(t, 900, 0.02, 0.06, 'square'); }),
  spring: safe(() => { const t = ctx.currentTime; tone(t, 420, 0.25, 0.08, 'triangle', 180); noise(t, 0.12, 5000, 2, 0.06); }),
  // zachte "ding-dong", als de deurbel op pakjesavond (laag, warm, kort)
  win: safe(() => {
    const t = ctx.currentTime + 0.03;
    softNote(t, 659.3, 1.1, 0.13);
    softNote(t + 0.42, 523.3, 1.4, 0.13);
  }),
  shuffle: safe(() => {
    const t = ctx.currentTime;
    for (let i = 0; i < 8; i++) noise(t + i * 0.05 + Math.random() * 0.01, 0.045, 3500 + Math.random() * 1500, 1.2, 0.18);
  }),
  flip: safe(() => { const t = ctx.currentTime; noise(t, 0.09, 2400, 0.8, 0.22); tone(t + 0.07, 2600, 0.03, 0.05, 'triangle'); }),
  chime: safe(() => { const t = ctx.currentTime + 0.05; [784, 659.3, 523.3].forEach((f, i) => softNote(t + i * 0.38, f, 1.3, 0.13)); }),
  warn: safe(() => { const t = ctx.currentTime + 0.03; softNote(t, 587.3, 0.7, 0.11); softNote(t + 0.25, 587.3, 0.9, 0.11); }),
};
