// Emberwick Lantern — every sound is synthesised with WebAudio; no audio files.
// A tiny synth: short blips for clicks, a chime for pickups, a low sweep for the
// heavy door, an arpeggio for the win, and a quiet wind bed that loops.
export function createAudio() {
  let context = null;
  let muted = false;
  let windNodes = null;

  function ensureContext() {
    if (context !== null) return context;
    const AudioContext = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
    return context;
  }

  function tone(freq, seconds, type, volume, when = 0, slideTo = null) {
    if (muted) return;
    const ctx = ensureContext();
    if (ctx === null) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }

  /** Start the quiet wind bed after the first user gesture. */
  function startWind() {
    const ctx = ensureContext();
    if (ctx === null || windNodes !== null) return;
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.05;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
    windNodes = { source, gain };
  }

  function unlock() {
    const ctx = ensureContext();
    if (ctx !== null && ctx.state === 'suspended') void ctx.resume();
    startWind();
  }

  return {
    unlock,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (windNodes !== null) windNodes.gain.gain.value = muted ? 0 : 0.05;
      return muted;
    },
    click() { tone(660, 0.07, 'triangle', 0.12); },
    pickup() {
      tone(523.25, 0.12, 'sine', 0.16);
      tone(659.25, 0.12, 'sine', 0.16, 0.09);
      tone(783.99, 0.2, 'sine', 0.16, 0.18);
    },
    denied() { tone(180, 0.18, 'square', 0.08, 0, 120); },
    door() {
      tone(90, 0.7, 'sawtooth', 0.07, 0, 55);
      tone(140, 0.5, 'triangle', 0.06, 0.1, 90);
    },
    talk() { tone(440, 0.08, 'sine', 0.1); tone(554.37, 0.08, 'sine', 0.08, 0.07); },
    match() {
      tone(1200, 0.05, 'square', 0.05);
      tone(880, 0.3, 'sawtooth', 0.05, 0.05, 440);
    },
    win() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => tone(freq, 0.4, 'sine', 0.16, i * 0.14));
      tone(261.63, 1.2, 'triangle', 0.1, 0.1);
    },
    lose() {
      const notes = [392, 329.63, 261.63, 196];
      notes.forEach((freq, i) => tone(freq, 0.45, 'triangle', 0.12, i * 0.22));
    },
  };
}
