// Web Audio synthesizer for gentle candle blow, party popper SFX, and calm Scene 3 instrumental

class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private instrumentalTimer: number | null = null;
  private isInstrumentalRunning = false;
  private isMuted = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext})
        .webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isMuted ? 0 : 1;
      this.masterGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Ignore resume rejection if not triggered by gesture
      });
    }
    return this.ctx;
  }

  public setMuted(muted: boolean) {
    this.isMuted = muted;
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 1, now, 0.08);
    }
  }

  public playBlowCandles() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const duration = 0.75;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.5;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, ctx.currentTime);
    filter.frequency.exponentialRampToValueAtTime(260, ctx.currentTime + duration);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(now);
    noise.stop(now + duration);
  }

  public playPartyPopper() {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;

    // 1. Crisp popper burst
    const popDuration = 0.22;
    const bufferSize = Math.floor(ctx.sampleRate * popDuration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.exp(-i / (ctx.sampleRate * 0.03));
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const popSrc = ctx.createBufferSource();
    popSrc.buffer = buffer;

    const popFilter = ctx.createBiquadFilter();
    popFilter.type = 'highpass';
    popFilter.frequency.setValueAtTime(320, now);

    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.42, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + popDuration);

    popSrc.connect(popFilter);
    popFilter.connect(popGain);
    popGain.connect(this.masterGain);
    popSrc.start(now);
    popSrc.stop(now + popDuration);

    // 2. Cheerful sparkling chime arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51]; // C5 E5 G5 C6 E6
    notes.forEach((freq, idx) => {
      const start = now + 0.04 + idx * 0.065;
      const osc = ctx.createOscillator();
      const noteGain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);

      noteGain.gain.setValueAtTime(0.001, start);
      noteGain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      noteGain.gain.exponentialRampToValueAtTime(0.0008, start + 0.75);

      osc.connect(noteGain);
      noteGain.connect(this.masterGain!);
      osc.start(start);
      osc.stop(start + 0.8);
    });
  }

  public startCalmInstrumental() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (this.isInstrumentalRunning) return;

    this.isInstrumentalRunning = true;

    // Gentle felt-piano / warm pad progression: Cmaj9 -> Am9 -> Fmaj7 -> G6
    const progression: Array<{chord: number[]; melody: number[]}> = [
      {
        chord: [261.63, 329.63, 392.0, 493.88], // Cmaj7
        melody: [587.33, 659.25, 783.99],
      },
      {
        chord: [220.0, 261.63, 329.63, 392.0], // Am7
        melody: [523.25, 659.25, 587.33],
      },
      {
        chord: [174.61, 220.0, 261.63, 329.63], // Fmaj7
        melody: [523.25, 440.0, 523.25],
      },
      {
        chord: [196.0, 246.94, 293.66, 329.63], // G6
        melody: [587.33, 493.88, 392.0],
      },
    ];

    let step = 0;

    const scheduleBar = () => {
      if (!this.isInstrumentalRunning || !this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      const bar = progression[step % progression.length];
      step += 1;

      // Soft warm pad chord
      bar.chord.forEach((freq) => {
        if (!this.ctx || !this.masterGain) return;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, now);

        gain.gain.setValueAtTime(0.0001, now);
        gain.gain.linearRampToValueAtTime(0.032, now + 1.1);
        gain.gain.setValueAtTime(0.032, now + 2.6);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.1);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(now);
        osc.stop(now + 4.2);
      });

      // Delicate, sparse felt-piano melody notes
      bar.melody.forEach((freq, idx) => {
        if (!this.ctx || !this.masterGain) return;
        const noteStart = now + 0.45 + idx * 1.15;
        const osc = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, noteStart);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1100, noteStart);

        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.linearRampToValueAtTime(0.038, noteStart + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteStart + 2.3);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.masterGain);

        osc.start(noteStart);
        osc.stop(noteStart + 2.4);
      });
    };

    scheduleBar();
    this.instrumentalTimer = window.setInterval(scheduleBar, 4000);
  }

  public stopCalmInstrumental() {
    this.isInstrumentalRunning = false;
    if (this.instrumentalTimer !== null) {
      window.clearInterval(this.instrumentalTimer);
      this.instrumentalTimer = null;
    }
  }
}

export const celebrationAudio = new CelebrationAudioEngine();
