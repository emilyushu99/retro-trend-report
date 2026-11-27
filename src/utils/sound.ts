// Synthesized tactile retro sounds using Web Audio API (zero external audio files)

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    audioCtx = new AudioCtx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playDialClick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1250, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.016);

  gain.gain.setValueAtTime(0.085, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.019);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.021);
}

/** Tiny retro system tick played as each loading block appears (if sound is ON) */
export function playBootTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(920, now);
  osc.frequency.exponentialRampToValueAtTime(420, now + 0.011);

  gain.gain.setValueAtTime(0.042, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.014);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.016);
}

export function playRotaryWhirr(enabled: boolean, steps = 5): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const count = Math.max(3, Math.min(10, steps));
  for (let i = 0; i < count; i++) {
    const t = now + i * 0.048;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(760 + (i % 2) * 140, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.02);

    gain.gain.setValueAtTime(0.045, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.024);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.026);
  }
}

export function playLeverAdvance(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Ratchet ticks followed by spring snap back
  for (let i = 0; i < 4; i++) {
    const t = now + i * 0.036;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920 + i * 95, t);
    osc.frequency.exponentialRampToValueAtTime(320, t + 0.018);

    gain.gain.setValueAtTime(0.06, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.022);
  }

  // Spring snap return
  const snapT = now + 0.17;
  const snapOsc = ctx.createOscillator();
  const snapGain = ctx.createGain();
  snapOsc.type = 'sine';
  snapOsc.frequency.setValueAtTime(480, snapT);
  snapOsc.frequency.exponentialRampToValueAtTime(140, snapT + 0.04);
  snapGain.gain.setValueAtTime(0.08, snapT);
  snapGain.gain.exponentialRampToValueAtTime(0.001, snapT + 0.045);
  snapOsc.connect(snapGain);
  snapGain.connect(ctx.destination);
  snapOsc.start(snapT);
  snapOsc.stop(snapT + 0.05);
}

export function playShutter(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const triggerClick = (offset: number, freq: number, amp: number) => {
    const bufferSize = Math.floor(ctx.sampleRate * 0.026);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.24));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now + offset);
    filter.Q.setValueAtTime(1.5, now + offset);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(amp, now + offset);
    gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.028);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now + offset);
  };

  triggerClick(0, 1950, 0.14);
  triggerClick(0.052, 1300, 0.1);
}

export function playRadioStatic(enabled: boolean, duration = 0.16): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.7;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(0.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playRadioLock(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(880, now);
  osc.frequency.exponentialRampToValueAtTime(1174, now + 0.07);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

export function playBootBeep(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Classic retro workstation chord chime
  const freqs = [523.25, 659.25, 783.99];
  freqs.forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = idx === 0 ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(f, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045 / (idx + 1), now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.54);
  });
}

export function playBlip8Bit(enabled: boolean, pitch = 660): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.setValueAtTime(pitch * 1.25, now + 0.032);

  gain.gain.setValueAtTime(0.04, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.08);
}

export function playTapeWhirr(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Fast spinning motor + wobbling flutter
  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(140, now);
  osc.frequency.linearRampToValueAtTime(340, now + 0.25);
  osc.frequency.linearRampToValueAtTime(310, now + 0.72);
  osc.frequency.exponentialRampToValueAtTime(120, now + 0.95);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(14, now);
  lfoGain.gain.setValueAtTime(22, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(680, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.042, now + 0.08);
  gain.gain.setValueAtTime(0.038, now + 0.74);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.98);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + 1.0);
  lfo.stop(now + 1.0);
}

export function playDrawerSlide(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const duration = 0.28;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.55;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(480, now);
  filter.frequency.linearRampToValueAtTime(720, now + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playPageFlip(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const duration = 0.085;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.55;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1100, now);
  filter.frequency.linearRampToValueAtTime(2500, now + duration);
  filter.Q.setValueAtTime(0.95, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.075, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playStampThunk(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(58, now + 0.08);

  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.095);
}

export function playWindowOpen(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playDropBounce(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(280, now);
  osc.frequency.exponentialRampToValueAtTime(92, now + 0.055);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

export function playSnap(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.03);

  gain.gain.setValueAtTime(0.09, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.04);
}

export function playPowerOn(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(160, now);
  osc.frequency.exponentialRampToValueAtTime(1320, now + 0.14);
  osc.frequency.exponentialRampToValueAtTime(62, now + 0.42);

  gain.gain.setValueAtTime(0.065, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.45);
}

export function playSwitch(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(980, now);
  osc.frequency.exponentialRampToValueAtTime(320, now + 0.022);

  gain.gain.setValueAtTime(0.065, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.028);
}

export function playMotorEject(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(115, now);
  osc.frequency.linearRampToValueAtTime(165, now + 0.2);
  osc.frequency.setValueAtTime(158, now + 1.15);
  osc.frequency.exponentialRampToValueAtTime(78, now + 1.42);

  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(22, now);
  lfoGain.gain.setValueAtTime(14, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(520, now);
  filter.Q.setValueAtTime(1.2, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.048, now + 0.08);
  gain.gain.setValueAtTime(0.042, now + 1.15);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 1.45);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  lfo.start(now);
  osc.stop(now + 1.48);
  lfo.stop(now + 1.48);
}

export function playVinylCrackle(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const duration = 0.65;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const pop = Math.random() > 0.996 ? (Math.random() * 2 - 1) * 0.9 : 0;
    data[i] = (Math.random() * 2 - 1) * 0.06 + pop;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(1800, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.07, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Warm lo-fi chord bloom
  [261.63, 329.63, 392.0].forEach((f, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(f, now + 0.08);
    g.gain.setValueAtTime(0.001, now + 0.08);
    g.gain.linearRampToValueAtTime(0.032 / (idx + 1), now + 0.16);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + 0.08);
    osc.stop(now + 0.88);
  });
}

export function playBreakerClunk(enabled: boolean, isDown: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(isDown ? 190 : 280, now);
  osc.frequency.exponentialRampToValueAtTime(isDown ? 52 : 110, now + 0.075);

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(620, now);

  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.09);
}

export function playPrinterFeed(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  for (let i = 0; i < 8; i++) {
    const t = now + i * 0.14;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(420 + (i % 3) * 55, t);
    osc.frequency.exponentialRampToValueAtTime(240, t + 0.06);

    gain.gain.setValueAtTime(0.035, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.075);
  }
}

export function playThermalStep(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft ASMR stepper motor hum + crisp paper advance micro-tick
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.linearRampToValueAtTime(290, now + 0.08);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(950, now);
  filter.Q.setValueAtTime(1.4, now);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playPaperTear(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const duration = 0.34;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const t = i / bufferSize;
    // Crisp ripping texture with rapid serrated bursts
    const serration = 0.55 + 0.45 * Math.sin(t * Math.PI * 38);
    const env = Math.sin(t * Math.PI) * (1 - t * 0.25);
    data[i] = (Math.random() * 2 - 1) * env * serration;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1600, now);
  filter.frequency.exponentialRampToValueAtTime(3400, now + duration);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);
}

export function playRatchetTick(enabled: boolean, pitchOffset = 0): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(840 + pitchOffset, now);
  osc.frequency.exponentialRampToValueAtTime(240, now + 0.018);

  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.024);
}


export function playThermalTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Soft ASMR micro-stepper & thermal head hiss
  const duration = 0.045;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env * 0.25;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(2200, now);
  filter.Q.setValueAtTime(1.4, now);

  const nGain = ctx.createGain();
  nGain.gain.setValueAtTime(0.038, now);
  nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noise.connect(filter);
  filter.connect(nGain);
  nGain.connect(ctx.destination);
  noise.start(now);

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(340, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.032);
  gain.gain.setValueAtTime(0.025, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.038);
}

/** Continuous soft ASMR thermal stepper hum + gentle paper hiss; returns { setPaused, stop } */
export function startThermalMotor(enabled: boolean): {
  setPaused: (paused: boolean) => void;
  stop: () => void;
} {
  if (!enabled) {
    return { setPaused: () => {}, stop: () => {} };
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return { setPaused: () => {}, stop: () => {} };
  }

  const now = ctx.currentTime;

  // Looping filtered white noise (paper friction hiss)
  const bufLen = Math.floor(ctx.sampleRate * 1.2);
  const buffer = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.25;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;

  const noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'bandpass';
  noiseFilter.frequency.setValueAtTime(1900, now);
  noiseFilter.Q.setValueAtTime(1.2, now);

  // Soft low stepper whine
  const osc = ctx.createOscillator();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(245, now);

  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.setValueAtTime(16, now);
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(12, now);
  lfo.connect(lfoGain);
  lfoGain.connect(osc.frequency);

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, now);
  master.gain.linearRampToValueAtTime(0.022, now + 0.14);

  const oscGain = ctx.createGain();
  oscGain.gain.setValueAtTime(0.55, now);

  noise.connect(noiseFilter);
  noiseFilter.connect(master);
  osc.connect(oscGain);
  oscGain.connect(master);
  master.connect(ctx.destination);

  noise.start(now);
  osc.start(now);
  lfo.start(now);

  let stopped = false;

  return {
    setPaused(paused: boolean) {
      if (stopped) return;
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setTargetAtTime(paused ? 0.002 : 0.022, t, 0.025);
    },
    stop() {
      if (stopped) return;
      stopped = true;
      const t = ctx.currentTime;
      try {
        master.gain.cancelScheduledValues(t);
        master.gain.setTargetAtTime(0.0001, t, 0.03);
        window.setTimeout(() => {
          try {
            noise.stop();
            osc.stop();
            lfo.stop();
            master.disconnect();
          } catch {
            // ignore
          }
        }, 140);
      } catch {
        // ignore
      }
    },
  };
}

/** Mechanical slide-switch clack sound */
export function playSwitchClack(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.032);
  gain.gain.setValueAtTime(0.11, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.038);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.042);

  const click = ctx.createOscillator();
  const cGain = ctx.createGain();
  click.type = 'square';
  click.frequency.setValueAtTime(1650, now + 0.012);
  click.frequency.exponentialRampToValueAtTime(420, now + 0.028);
  cGain.gain.setValueAtTime(0.055, now + 0.012);
  cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);
  click.connect(cGain);
  cGain.connect(ctx.destination);
  click.start(now + 0.012);
  click.stop(now + 0.035);
}

/** Vinyl tonearm stylus drop "tuk" onto the record groove */
export function playNeedleTuk(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(210, now);
  osc.frequency.exponentialRampToValueAtTime(58, now + 0.055);
  gain.gain.setValueAtTime(0.16, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.07);
}

/**
 * Interactive Web Audio Turntable Engine:
 *  - Soft continuous vinyl crackle
 *  - Warm Lo-Fi electric-piano melody loop
 *  - Dynamic 33 / 45 RPM speed & pitch ratio (45/33.33 = 1.35x)
 *  - Smooth pitch-drop "wow" sound on lift/stop
 */
export interface TurntableAudioController {
  setRpm: (rpm: 33 | 45) => void;
  stopWithWow: () => void;
  stopImmediate: () => void;
}

export function startTurntableAudio(
  enabled: boolean,
  initialRpm: 33 | 45 = 33
): TurntableAudioController {
  if (!enabled) {
    return {
      setRpm: () => {},
      stopWithWow: () => {},
      stopImmediate: () => {},
    };
  }
  const ctx = getAudioContext();
  if (!ctx) {
    return {
      setRpm: () => {},
      stopWithWow: () => {},
      stopImmediate: () => {},
    };
  }

  let currentRpm: 33 | 45 = initialRpm;
  let stopped = false;

  const master = ctx.createGain();
  master.gain.setValueAtTime(0.001, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.35);

  const warmthFilter = ctx.createBiquadFilter();
  warmthFilter.type = 'lowpass';
  warmthFilter.frequency.setValueAtTime(2150, ctx.currentTime);
  warmthFilter.connect(master);
  master.connect(ctx.destination);

  // Soft vinyl surface noise & sporadic warm pops
  const crackleLen = Math.floor(ctx.sampleRate * 2.0);
  const crackleBuf = ctx.createBuffer(1, crackleLen, ctx.sampleRate);
  const ch = crackleBuf.getChannelData(0);
  for (let i = 0; i < crackleLen; i++) {
    const hiss = (Math.random() * 2 - 1) * 0.032;
    const pop = Math.random() < 0.00055 ? (Math.random() * 2 - 1) * 0.48 : 0;
    ch[i] = hiss + pop;
  }
  const crackleSrc = ctx.createBufferSource();
  crackleSrc.buffer = crackleBuf;
  crackleSrc.loop = true;
  const crackleFilter = ctx.createBiquadFilter();
  crackleFilter.type = 'bandpass';
  crackleFilter.frequency.setValueAtTime(2400, ctx.currentTime);
  crackleFilter.Q.setValueAtTime(0.7, ctx.currentTime);
  const crackleGain = ctx.createGain();
  crackleGain.gain.setValueAtTime(0.32, ctx.currentTime);
  crackleSrc.connect(crackleFilter);
  crackleFilter.connect(crackleGain);
  crackleGain.connect(master);
  crackleSrc.start(ctx.currentTime);

  // Warm nostalgic 8-note melody sequence (Fmaj7 -> Em7 -> Dm7 -> Cmaj7)
  const melodyHz = [349.23, 440.0, 523.25, 659.25, 587.33, 493.88, 440.0, 392.0];
  let stepIdx = 0;
  let activeOsc: OscillatorNode | null = null;
  let activeGain: GainNode | null = null;
  let timerId: number | null = null;

  const scheduleNextNote = () => {
    if (stopped) return;
    const ratio = currentRpm === 45 ? 45 / 33.33 : 1;
    const freq = melodyHz[stepIdx % melodyHz.length] * ratio;
    stepIdx += 1;

    const now = ctx.currentTime;
    const dur = 0.56 / ratio;

    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const noteGain = ctx.createGain();

    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc2.frequency.setValueAtTime(freq * 0.5, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(0.26, now + 0.035);
    noteGain.gain.exponentialRampToValueAtTime(0.002, now + dur * 0.96);

    osc.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(warmthFilter);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + dur);
    osc2.stop(now + dur);

    activeOsc = osc;
    activeGain = noteGain;

    timerId = window.setTimeout(scheduleNextNote, Math.round(dur * 1000));
  };

  // Start melody gently after 280ms of warm crackle intro
  timerId = window.setTimeout(scheduleNextNote, 280);

  const cleanupNodes = (delayMs: number) => {
    window.setTimeout(() => {
      try {
        crackleSrc.stop();
        master.disconnect();
      } catch {
        // ignore
      }
    }, delayMs);
  };

  return {
    setRpm(rpm: 33 | 45) {
      currentRpm = rpm;
    },
    stopWithWow() {
      if (stopped) return;
      stopped = true;
      if (timerId !== null) window.clearTimeout(timerId);
      const now = ctx.currentTime;
      try {
        // Play brief vinyl pitch-drop "wow" glide
        const wowOsc = ctx.createOscillator();
        const wowGain = ctx.createGain();
        wowOsc.type = 'triangle';
        const baseFreq = activeOsc ? activeOsc.frequency.value : 392;
        wowOsc.frequency.setValueAtTime(baseFreq, now);
        wowOsc.frequency.exponentialRampToValueAtTime(Math.max(65, baseFreq * 0.34), now + 0.42);
        wowGain.gain.setValueAtTime(0.14, now);
        wowGain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        wowOsc.connect(wowGain);
        wowGain.connect(warmthFilter);
        wowOsc.start(now);
        wowOsc.stop(now + 0.47);

        if (activeGain) {
          activeGain.gain.cancelScheduledValues(now);
          activeGain.gain.setTargetAtTime(0.001, now, 0.04);
        }
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(0.0001, now + 0.32, 0.06);
      } catch {
        // ignore
      }
      cleanupNodes(540);
    },
    stopImmediate() {
      if (stopped) return;
      stopped = true;
      if (timerId !== null) window.clearTimeout(timerId);
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.02);
      } catch {
        // ignore
      }
      cleanupNodes(120);
    },
  };
}

/**
 * Soft multi-leaf cardstock fan spread ("fwip") sound for the Palette Lab fan deck.
 */
export function playPaperFwip(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const duration = 0.22;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < sampleCount; i++) {
    const t = i / sampleCount;
    const flutter = 0.65 + 0.35 * Math.sin(t * Math.PI * 10);
    const env = Math.sin(Math.PI * Math.pow(t, 0.72)) * flutter;
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1050, now);
  filter.frequency.exponentialRampToValueAtTime(2450, now + 0.14);
  filter.frequency.exponentialRampToValueAtTime(1400, now + duration);
  filter.Q.setValueAtTime(1.1, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.linearRampToValueAtTime(0.11, now + 0.035);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  src.start(now);
  src.stop(now + duration + 0.02);
}



