"use client";

/**
 * Adaptive Web Audio API Soundscape for SEASON® — "A Film You Can Walk Through"
 * Strictly muted until explicit user gesture ("Tune In" or HUD Sound toggle).
 */

type AudioListener = (enabled: boolean) => void;

// Scene harmonic chords (Hz) evoking Morning -> Afternoon -> Dusk -> Lake -> Coast -> Climax -> Overlook -> Clouds
const SCENE_CHORDS: Record<number, { freqs: number[]; windFreq: number; gain: number }> = {
  1: { freqs: [261.63, 329.63, 392.0, 587.33], windFreq: 680, gain: 0.045 }, // Cmaj9 Morning Air
  2: { freqs: [293.66, 369.99, 440.0, 659.25], windFreq: 760, gain: 0.05 }, // Dmaj9 Open Horizon
  3: { freqs: [220.0, 261.63, 329.63, 493.88], windFreq: 520, gain: 0.048 }, // Am9 Dusk Radio
  4: { freqs: [196.0, 246.94, 293.66, 440.0], windFreq: 440, gain: 0.046 }, // Gmaj9 Emerald Lake
  5: { freqs: [261.63, 329.63, 440.0, 523.25], windFreq: 840, gain: 0.052 }, // C6 Sunlit Coast
  6: { freqs: [174.61, 220.0, 261.63, 392.0], windFreq: 420, gain: 0.056 }, // Fmaj9 Twilight Climax
  7: { freqs: [246.94, 293.66, 369.99, 493.88], windFreq: 620, gain: 0.045 }, // Bm7add11 Overlook
  8: { freqs: [261.63, 392.0, 493.88, 587.33], windFreq: 500, gain: 0.048 }, // Cloud Sanctuary
};

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padGains: GainNode[] = [];
  private padFilter: BiquadFilterNode | null = null;
  private enabled = false;
  private currentScene = 1;
  private listeners = new Set<AudioListener>();

  public isEnabled(): boolean {
    return this.enabled;
  }

  public subscribe(listener: AudioListener): () => void {
    this.listeners.add(listener);
    listener(this.enabled);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    this.listeners.forEach((fn) => fn(this.enabled));
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) return this.ctx;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0.0001;
    master.connect(ctx.destination);
    this.masterGain = master;

    // 1. Soft sunlit breeze noise layer (filtered brown/pink noise)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.02 * white) / 1.02;
      data[i] = lastOut * 2.6;
    }

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noiseBuffer;
    noiseSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "bandpass";
    windFilter.frequency.value = 620;
    windFilter.Q.value = 0.65;
    this.windFilter = windFilter;

    // Slow LFO gently swelling the breeze
    const windLfo = ctx.createOscillator();
    windLfo.type = "sine";
    windLfo.frequency.value = 0.11;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 180;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);
    windLfo.start();

    const windGain = ctx.createGain();
    windGain.gain.value = 0.11;
    this.windGain = windGain;

    noiseSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);
    noiseSrc.start();

    // 2. Warm Ghibli-like breathing harmonic pad (4 gentle sine/triangle voices)
    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 880;
    padFilter.Q.value = 0.7;
    padFilter.connect(master);
    this.padFilter = padFilter;

    const chord = SCENE_CHORDS[this.currentScene] ?? SCENE_CHORDS[1];
    chord.freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? "sine" : "triangle";
      osc.frequency.value = freq;
      osc.detune.value = (idx - 1.5) * 4.5;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = idx === 0 ? 0.032 : idx === 3 ? 0.014 : 0.02;

      osc.connect(voiceGain);
      voiceGain.connect(padFilter);
      osc.start();

      this.padOscs.push(osc);
      this.padGains.push(voiceGain);
    });

    return ctx;
  }

  public async setEnabled(next: boolean): Promise<boolean> {
    if (next) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) return false;
      if (ctx.state === "suspended") {
        try {
          await ctx.resume();
        } catch {
          return false;
        }
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.85, now, 0.55);
      this.enabled = true;
      this.setScene(this.currentScene);
      this.emit();
      return true;
    } else {
      this.enabled = false;
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      }
      this.emit();
      return false;
    }
  }

  public async toggle(): Promise<boolean> {
    return this.setEnabled(!this.enabled);
  }

  public setScene(sceneIndex: number) {
    this.currentScene = sceneIndex;
    if (!this.ctx || !this.enabled) return;

    const chord = SCENE_CHORDS[sceneIndex] ?? SCENE_CHORDS[2];
    const now = this.ctx.currentTime;

    this.padOscs.forEach((osc, i) => {
      const targetFreq = chord.freqs[i] ?? chord.freqs[0];
      osc.frequency.setTargetAtTime(targetFreq, now, 0.9);
    });

    if (this.windFilter) {
      this.windFilter.frequency.setTargetAtTime(chord.windFreq, now, 1.1);
    }

    if (this.padFilter) {
      this.padFilter.frequency.setTargetAtTime(
        sceneIndex === 6 ? 640 : sceneIndex === 4 ? 760 : 940,
        now,
        0.9
      );
    }
  }

  public playLensChime() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + idx * 0.085;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.06, start + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.35);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 1.4);
    });
  }

  public playRadioClick(isDarkChannel: boolean) {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Brief analog FM static crackle
    const len = Math.floor(ctx.sampleRate * 0.14);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.sin((i / len) * Math.PI);
      d[i] = (Math.random() * 2 - 1) * env * 0.28;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = isDarkChannel ? 1400 : 2100;
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);

    // Subtle mechanical detent click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = "triangle";
    clickOsc.frequency.setValueAtTime(isDarkChannel ? 240 : 340, now + 0.04);
    clickOsc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
    clickGain.gain.setValueAtTime(0.09, now + 0.04);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    clickOsc.connect(clickGain);
    clickGain.connect(this.masterGain);
    clickOsc.start(now + 0.04);
    clickOsc.stop(now + 0.13);
  }

  public playPostcardStamp() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Warm tactile rubber stamp thump
    const thump = ctx.createOscillator();
    const thumpGain = ctx.createGain();
    thump.type = "sine";
    thump.frequency.setValueAtTime(175, now);
    thump.frequency.exponentialRampToValueAtTime(58, now + 0.09);
    thumpGain.gain.setValueAtTime(0.16, now);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    thump.connect(thumpGain);
    thumpGain.connect(this.masterGain);
    thump.start(now);
    thump.stop(now + 0.12);

    // Gentle confirmation bell
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = "sine";
    bell.frequency.value = 880;
    bellGain.gain.setValueAtTime(0.0001, now + 0.08);
    bellGain.gain.exponentialRampToValueAtTime(0.05, now + 0.11);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85);
    bell.connect(bellGain);
    bellGain.connect(this.masterGain);
    bell.start(now + 0.08);
    bell.stop(now + 0.9);
  }

  public playDialTick() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.035);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playUnlockChord() {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    [392.0, 493.88, 587.33, 783.99, 987.77].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      const start = now + i * 0.09;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.055, start + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.8);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 1.85);
    });
  }
}

export const ambientAudio = new AmbientAudioEngine();
