// Synthesized forge sounds. One job: short WebAudio blips, created on first gesture.

export function createAudio() {
  const state = { context: null, master: null, muted: false, failures: 0 };
  const ensure = () => {
    if (state.muted) return null;
    if (state.failures > 0) return null;
    try {
      if (!state.context) {
        const Context = window.AudioContext ?? window.webkitAudioContext;
        if (!Context) {
          state.failures += 1;
          return null;
        }
        state.context = new Context();
        state.master = state.context.createGain();
        state.master.gain.value = 0.16;
        state.master.connect(state.context.destination);
      }
      if (state.context.state === 'suspended') state.context.resume().catch(() => {});
      return state.context;
    } catch {
      state.failures += 1;
      return null;
    }
  };
  const tone = (frequency, duration, type, volume, slide = 0) => {
    const context = ensure();
    if (!context) return;
    try {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, context.currentTime);
      if (slide) oscillator.frequency.exponentialRampToValueAtTime(Math.max(30, frequency + slide), context.currentTime + duration);
      gain.gain.setValueAtTime(volume, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(state.master);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch {
      state.failures += 1;
    }
  };
  const noise = (duration, volume, cutoff) => {
    const context = ensure();
    if (!context) return;
    try {
      const length = Math.floor(context.sampleRate * duration);
      const buffer = context.createBuffer(1, length, context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const source = context.createBufferSource();
      source.buffer = buffer;
      const filter = context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = context.createGain();
      gain.gain.value = volume;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(state.master);
      source.start();
    } catch {
      state.failures += 1;
    }
  };
  return {
    state,
    toggle() {
      state.muted = !state.muted;
      return state.muted;
    },
    bump() { tone(190, 0.09, 'square', 0.5, -70); },
    target() { tone(520, 0.07, 'triangle', 0.42, 120); },
    ramp() { tone(320, 0.16, 'sawtooth', 0.32, 460); },
    sling() { tone(250, 0.06, 'square', 0.32, -90); },
    anvil() { tone(110, 0.18, 'square', 0.55, -55); noise(0.09, 0.25, 1700); },
    forge() { tone(330, 0.4, 'sine', 0.4, 300); tone(495, 0.4, 'sine', 0.3, 300); },
    heat() { [262, 330, 392, 523].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.3), i * 85)); },
    quench() { noise(0.5, 0.5, 2600); tone(720, 0.35, 'sine', 0.22, -460); },
    smith() { [98, 123, 147, 196].forEach((f, i) => setTimeout(() => tone(f, 0.5, 'square', 0.28), i * 110)); },
    wizard() { [262, 392, 523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, 0.45, 'triangle', 0.26), i * 100)); },
    drain() { tone(150, 0.35, 'sawtooth', 0.3, -90); },
    launch() { tone(90, 0.22, 'sawtooth', 0.3, 500); },
    buy() { tone(660, 0.12, 'square', 0.25, 220); },
  };
}
