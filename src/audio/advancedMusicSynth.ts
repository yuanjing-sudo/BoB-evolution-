/**
 * Blob Evolution - Advanced Multi-Channel Polyphonic Music Synthesizer
 * 16-step sequencer with synthesized 808 kick, snare, hi-hats, bass synth,
 * lead arpeggiator, and dedicated compositions for Worlds 1-6, Menu, and Boss Battles.
 */

export type SongTheme =
  | 'menu'
  | 'meadows'
  | 'frozen'
  | 'factory'
  | 'volcanic'
  | 'magnetic'
  | 'sky'
  | 'boss'
  | 'endless';

interface StepPattern {
  kick: boolean[];
  snare: boolean[];
  hihat: boolean[];
  bassNotes: number[]; // Frequencies in Hz (0 = rest)
  leadNotes: number[]; // Frequencies in Hz
}

export class AdvancedMusicSynth {
  private ctx: AudioContext | null = null;
  public isEnabled: boolean = true;
  private isPlaying: boolean = false;
  private intervalId: number | null = null;
  private currentStep: number = 0;
  private bpm: number = 124;
  private currentTheme: SongTheme = 'menu';

  // Gain nodes
  private masterGain: GainNode | null = null;
  private drumGain: GainNode | null = null;
  private synthGain: GainNode | null = null;

  // Patterns
  private patterns: Record<SongTheme, StepPattern> = {
    menu: {
      kick:  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      bassNotes: [130.81, 0, 130.81, 0, 164.81, 0, 196.0, 0, 146.83, 0, 146.83, 0, 174.61, 0, 196.0, 0],
      leadNotes: [523.25, 659.25, 783.99, 659.25, 523.25, 659.25, 880.0, 783.99, 587.33, 698.46, 880.0, 698.46, 783.99, 659.25, 587.33, 523.25],
    },
    meadows: {
      kick:  [true, false, false, false, false, false, true, false, true, false, false, false, false, false, true, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
      bassNotes: [130.81, 0, 0, 130.81, 164.81, 0, 0, 164.81, 174.61, 0, 0, 174.61, 196.0, 0, 0, 196.0],
      leadNotes: [261.63, 329.63, 392.0, 523.25, 329.63, 392.0, 523.25, 659.25, 349.23, 440.0, 523.25, 698.46, 392.0, 493.88, 587.33, 783.99],
    },
    frozen: {
      kick:  [true, false, false, false, false, false, false, false, true, false, false, false, false, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [false, true, false, true, false, true, false, true, false, true, false, true, false, true, false, true],
      bassNotes: [110.0, 0, 0, 110.0, 123.47, 0, 0, 123.47, 130.81, 0, 0, 130.81, 146.83, 0, 0, 146.83],
      leadNotes: [440.0, 523.25, 659.25, 880.0, 493.88, 587.33, 740.0, 987.77, 523.25, 659.25, 880.0, 1046.5, 587.33, 740.0, 880.0, 1174.66],
    },
    factory: {
      kick:  [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      bassNotes: [98.0, 98.0, 0, 98.0, 110.0, 110.0, 0, 110.0, 123.47, 123.47, 0, 123.47, 130.81, 130.81, 0, 146.83],
      leadNotes: [196.0, 220.0, 246.94, 293.66, 220.0, 246.94, 293.66, 349.23, 246.94, 293.66, 349.23, 392.0, 293.66, 349.23, 392.0, 440.0],
    },
    volcanic: {
      kick:  [true, false, false, true, true, false, false, true, true, false, false, true, true, false, false, true],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      bassNotes: [87.31, 0, 87.31, 0, 103.83, 0, 103.83, 0, 116.54, 0, 116.54, 0, 130.81, 0, 130.81, 0],
      leadNotes: [349.23, 415.3, 466.16, 523.25, 415.3, 466.16, 523.25, 622.25, 466.16, 523.25, 622.25, 698.46, 523.25, 622.25, 698.46, 830.61],
    },
    magnetic: {
      kick:  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, false, true, true, false, true, true, false, true, false, true, true, false, true, true, false],
      bassNotes: [123.47, 0, 123.47, 0, 138.59, 0, 138.59, 0, 164.81, 0, 164.81, 0, 185.0, 0, 185.0, 0],
      leadNotes: [493.88, 554.37, 659.25, 740.0, 554.37, 659.25, 740.0, 830.61, 659.25, 740.0, 830.61, 987.77, 740.0, 830.61, 987.77, 1108.73],
    },
    sky: {
      kick:  [true, false, false, false, false, false, true, false, false, false, true, false, false, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, false, true, false, true, false, true, false, true, false, true, false, true, false, true, false],
      bassNotes: [164.81, 0, 164.81, 0, 185.0, 0, 185.0, 0, 207.65, 0, 207.65, 0, 220.0, 0, 220.0, 0],
      leadNotes: [659.25, 740.0, 830.61, 987.77, 740.0, 830.61, 987.77, 1108.73, 830.61, 987.77, 1108.73, 1318.51, 987.77, 1108.73, 1318.51, 1479.98],
    },
    boss: {
      kick:  [true, false, true, true, false, true, true, false, true, true, false, true, true, false, true, true],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      bassNotes: [82.41, 82.41, 0, 82.41, 98.0, 98.0, 0, 98.0, 110.0, 110.0, 0, 110.0, 123.47, 123.47, 0, 130.81],
      leadNotes: [329.63, 392.0, 440.0, 493.88, 392.0, 440.0, 493.88, 587.33, 440.0, 493.88, 587.33, 659.25, 493.88, 587.33, 659.25, 783.99],
    },
    endless: {
      kick:  [true, false, false, false, true, false, false, false, true, false, false, false, true, false, false, false],
      snare: [false, false, false, false, true, false, false, false, false, false, false, false, true, false, false, false],
      hihat: [true, true, true, true, true, true, true, true, true, true, true, true, true, true, true, true],
      bassNotes: [110.0, 0, 110.0, 0, 130.81, 0, 130.81, 0, 146.83, 0, 146.83, 0, 164.81, 0, 164.81, 0],
      leadNotes: [440.0, 523.25, 587.33, 659.25, 523.25, 587.33, 659.25, 783.99, 587.33, 659.25, 783.99, 880.0, 659.25, 783.99, 880.0, 987.77],
    },
  };

  private initAudio() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.18;
      this.masterGain.connect(this.ctx.destination);

      this.drumGain = this.ctx.createGain();
      this.drumGain.gain.value = 0.7;
      this.drumGain.connect(this.masterGain);

      this.synthGain = this.ctx.createGain();
      this.synthGain.gain.value = 0.6;
      this.synthGain.connect(this.masterGain);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public playSong(theme: SongTheme) {
    this.currentTheme = theme;
    if (!this.isEnabled) return;
    this.initAudio();

    if (this.isPlaying) {
      this.stop();
    }
    this.isPlaying = true;

    const stepDurationMs = (60 / (this.bpm * 4)) * 1000;
    this.intervalId = window.setInterval(() => {
      this.step();
    }, stepDurationMs);
  }

  private step() {
    if (!this.ctx || !this.isPlaying || !this.isEnabled) return;
    const t = this.ctx.currentTime;
    const pat = this.patterns[this.currentTheme];

    // 1. Kick Drum (Synthesized 808 pitch drop)
    if (pat.kick[this.currentStep] && this.drumGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(150, t);
      osc.frequency.exponentialRampToValueAtTime(35, t + 0.12);
      gain.gain.setValueAtTime(0.5, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    // 2. Snare Drum (Triangle body + white noise burst)
    if (pat.snare[this.currentStep] && this.drumGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(240, t);
      osc.frequency.exponentialRampToValueAtTime(80, t + 0.08);
      gain.gain.setValueAtTime(0.4, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(t);
      osc.stop(t + 0.14);
    }

    // 3. Hi-Hat (Filtered noise transient)
    if (pat.hihat[this.currentStep] && this.drumGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(8000, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.04);
      osc.connect(gain);
      gain.connect(this.drumGain);
      osc.start(t);
      osc.stop(t + 0.05);
    }

    // 4. Bassline Synth
    const bassFreq = pat.bassNotes[this.currentStep];
    if (bassFreq > 0 && this.synthGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(bassFreq, t);
      gain.gain.setValueAtTime(0.18, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      osc.connect(gain);
      gain.connect(this.synthGain);
      osc.start(t);
      osc.stop(t + 0.24);
    }

    // 5. Lead Arpeggiator Melody
    const leadFreq = pat.leadNotes[this.currentStep];
    if (leadFreq > 0 && this.synthGain) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(leadFreq, t);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      osc.connect(gain);
      gain.connect(this.synthGain);
      osc.start(t);
      osc.stop(t + 0.2);
    }

    this.currentStep = (this.currentStep + 1) % 16;
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (this.masterGain) {
      this.masterGain.gain.value = enabled ? 0.18 : 0;
    }
  }

  public stop() {
    this.isPlaying = false;
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const advancedMusicSynth = new AdvancedMusicSynth();
