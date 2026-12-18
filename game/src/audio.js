// KITEFALL — tiny WebAudio synth: string plucks, wind, cut snap, fanfare.
// No audio files, no network. Starts on first user gesture; M mutes.
// Pitch rises with card height, so a tall kite literally sounds taller.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'triangle', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(dur, gain = 0.08, when = 0, freq = 900) {
  if (muted) return;
  const ac = ensure();
  if (!ac) return;
  const t = ac.currentTime + when;
  const buffer = ac.createBuffer(1, Math.ceil(ac.sampleRate * dur), ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const g = ac.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(g).connect(ac.destination);
  src.start(t);
}

export const sfx = {
  select() { tone(660, 0.08, 'triangle', 0.06); },
  play(height) { tone(300 + height * 45, 0.22, 'triangle', 0.12, 0, 500 + height * 60); noise(0.18, 0.03, 0, 1400); },
  rivalPlay(height) { tone(240 + height * 38, 0.2, 'sine', 0.1, 0, 380 + height * 45); },
  cut() { noise(0.12, 0.22, 0, 2600); tone(1200, 0.35, 'sawtooth', 0.07, 0.02, 180); tone(880, 0.18, 'triangle', 0.12, 0.1); tone(1320, 0.24, 'triangle', 0.12, 0.2); },
  cutAgainst() { noise(0.12, 0.2, 0, 2200); tone(700, 0.4, 'sawtooth', 0.06, 0.02, 140); },
  ladder() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.12, i * 0.09)); },
  score() { tone(784, 0.14, 'triangle', 0.1); tone(1046, 0.2, 'triangle', 0.1, 0.1); },
  wind() { noise(0.7, 0.05, 0, 600); },
  win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.14, i * 0.13)); noise(0.8, 0.04, 0.2, 1800); },
  lose() { [440, 349, 293, 220].forEach((f, i) => tone(f, 0.4, 'sine', 0.12, i * 0.16)); },
  draft() { tone(587, 0.16, 'triangle', 0.1); tone(880, 0.24, 'triangle', 0.1, 0.09); },
};
