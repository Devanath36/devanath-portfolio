type ClickVariant = 'soft' | 'accent';

interface AmbientNodes {
  master: GainNode;
  filter: BiquadFilterNode;
  lfo: OscillatorNode;
  lfoGain: GainNode;
  oscillators: OscillatorNode[];
  gains: GainNode[];
}

const GLASS_BREAK_AUDIO_URL = '/assets/aistudio/dragon-studio-glass-breaking-504033_b5af69b5.mp3';
// Measured waveform of dragon-studio-glass-breaking-504033.mp3:
// 0.00-0.082s is dead silence; peak impact lands sharply at ~0.088s;
// main shattering burst + cascading shard tail completes cleanly by ~1.082s.
const GLASS_BREAK_OFFSET_SEC = 0.082;
const GLASS_BREAK_DURATION_SEC = 1.0;

class PortfolioAudioEngine {
  private ctx: AudioContext | null = null;
  private ambient: AmbientNodes | null = null;
  private enabled = false;
  private fadeTimer: number | null = null;
  private lastClickAt = 0;
  private glassBreakBuffer: AudioBuffer | null = null;
  private glassBreakLoading: Promise<AudioBuffer | null> | null = null;
  private activeGlassSource: AudioBufferSourceNode | null = null;
  private activeGlassHtmlAudio: HTMLAudioElement | null = null;
  private activeGlassStopTimer: number | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {
        // Browser may still reject resume if called outside a direct gesture.
      });
    }
    return this.ctx;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    if (next === this.enabled) return this.enabled;
    this.enabled = next;

    if (next) {
      const ctx = this.ensureContext();
      if (!ctx) {
        this.enabled = false;
        return false;
      }
      this.playToggleChime(true);
      this.startAmbient(ctx);
    } else {
      this.playToggleChime(false);
      this.stopAmbient();
    }

    return this.enabled;
  }

  public preloadGlassBreak(): Promise<AudioBuffer | null> {
    if (typeof window === 'undefined') return Promise.resolve(null);
    if (this.glassBreakBuffer) return Promise.resolve(this.glassBreakBuffer);
    if (this.glassBreakLoading) return this.glassBreakLoading;

    this.glassBreakLoading = fetch(GLASS_BREAK_AUDIO_URL)
      .then((res) => (res.ok ? res.arrayBuffer() : null))
      .then(async (arrayBuf) => {
        if (!arrayBuf) return null;
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
        if (!AudioCtx) return null;
        if (!this.ctx) {
          this.ctx = new AudioCtx();
        }
        const decoded = await this.ctx.decodeAudioData(arrayBuf.slice(0));
        this.glassBreakBuffer = decoded;
        return decoded;
      })
      .catch(() => null)
      .finally(() => {
        this.glassBreakLoading = null;
      });

    return this.glassBreakLoading;
  }

  public playGlassBreak(delaySec = 0.12, volume = 0.65): void {
    if (typeof window === 'undefined') return;
    const clampedVolume = Math.max(0, Math.min(1, volume));

    // Prevent overlapping or repeated playback
    this.stopGlassBreak();

    // Sample-accurate Web Audio buffer playback trimmed to the sharp 1.0s main impact
    if (this.glassBreakBuffer) {
      const wasSuspended = !this.ctx || this.ctx.state !== 'running';
      const ctx = this.ensureContext();
      if (ctx) {
        try {
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          // Compensate when audio hardware is waking from suspended state so impact stays locked
          const effectiveDelay = wasSuspended
            ? Math.max(0, delaySec - 0.045)
            : Math.max(0, delaySec);
          const startAt = ctx.currentTime + effectiveDelay;
          const safeOffset = Math.min(
            GLASS_BREAK_OFFSET_SEC,
            Math.max(0, this.glassBreakBuffer.duration - 0.1)
          );
          const safeDuration = Math.min(
            GLASS_BREAK_DURATION_SEC,
            Math.max(0.1, this.glassBreakBuffer.duration - safeOffset)
          );
          const fadeStart = startAt + Math.max(0, safeDuration - 0.14);

          source.buffer = this.glassBreakBuffer;
          source.loop = false;
          // Preserve instant razor-sharp transient while preventing digital DC click
          gain.gain.setValueAtTime(0.0001, startAt);
          gain.gain.linearRampToValueAtTime(clampedVolume, startAt + 0.002);
          gain.gain.setValueAtTime(clampedVolume, fadeStart);
          gain.gain.exponentialRampToValueAtTime(0.0001, startAt + safeDuration);

          source.connect(gain);
          gain.connect(ctx.destination);
          source.onended = () => {
            if (this.activeGlassSource === source) {
              this.activeGlassSource = null;
            }
            try {
              gain.disconnect();
            } catch {
              // Ignore disconnect errors.
            }
          };

          source.start(startAt, safeOffset, safeDuration);
          this.activeGlassSource = source;
          return;
        } catch {
          // Fall through to HTMLAudioElement fallback
        }
      }
    }

    // Immediate fallback if clicked before Web Audio decoding completes
    try {
      const audio = new Audio(GLASS_BREAK_AUDIO_URL);
      audio.volume = clampedVolume;
      audio.loop = false;
      audio.preload = 'auto';
      const applyOffset = () => {
        try {
          if (audio.currentTime < GLASS_BREAK_OFFSET_SEC - 0.01) {
            audio.currentTime = GLASS_BREAK_OFFSET_SEC;
          }
        } catch {
          // Ignore seek errors on locked streams
        }
      };
      if (audio.readyState >= 1) {
        applyOffset();
      } else {
        audio.addEventListener('loadedmetadata', applyOffset, {once: true});
      }
      this.activeGlassHtmlAudio = audio;
      audio.onended = () => {
        if (this.activeGlassHtmlAudio === audio) {
          this.stopGlassBreak();
        }
      };
      this.activeGlassStopTimer = window.setTimeout(() => {
        if (this.activeGlassHtmlAudio === audio) {
          this.stopGlassBreak();
        }
      }, Math.round(GLASS_BREAK_DURATION_SEC * 1000) + 40);
      void audio.play().catch(() => {
        this.stopGlassBreak();
      });
    } catch {
      // Ignore audio creation errors
    }
  }

  public stopGlassBreak(): void {
    if (this.activeGlassStopTimer !== null) {
      window.clearTimeout(this.activeGlassStopTimer);
      this.activeGlassStopTimer = null;
    }
    if (this.activeGlassSource) {
      try {
        this.activeGlassSource.stop();
        this.activeGlassSource.disconnect();
      } catch {
        // Ignore already-stopped source
      }
      this.activeGlassSource = null;
    }
    if (this.activeGlassHtmlAudio) {
      try {
        this.activeGlassHtmlAudio.pause();
        this.activeGlassHtmlAudio.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      this.activeGlassHtmlAudio = null;
    }
  }

  private startAmbient(ctx: AudioContext): void {
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (this.ambient) {
      const now = ctx.currentTime;
      this.ambient.master.gain.cancelScheduledValues(now);
      this.ambient.master.gain.setValueAtTime(this.ambient.master.gain.value, now);
      this.ambient.master.gain.linearRampToValueAtTime(0.042, now + 1.15);
      return;
    }

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, ctx.currentTime);
    filter.Q.setValueAtTime(0.85, ctx.currentTime);

    // Slow breathing filter sweep for a subtle atmospheric shimmer
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(0.075, ctx.currentTime);
    lfoGain.gain.setValueAtTime(110, ctx.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    // Warm velvety triad-fifth pad (F2, C3, G3, very soft detune)
    const voices: Array<{freq: number; type: OscillatorType; gain: number; detune: number}> = [
      {freq: 87.31, type: 'sine', gain: 0.48, detune: -3},
      {freq: 130.81, type: 'triangle', gain: 0.24, detune: 4},
      {freq: 196.0, type: 'sine', gain: 0.16, detune: 2},
      {freq: 261.63, type: 'sine', gain: 0.06, detune: -5},
    ];

    const oscillators: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    for (const voice of voices) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = voice.type;
      osc.frequency.setValueAtTime(voice.freq, ctx.currentTime);
      osc.detune.setValueAtTime(voice.detune, ctx.currentTime);
      gain.gain.setValueAtTime(voice.gain, ctx.currentTime);
      osc.connect(gain);
      gain.connect(filter);
      osc.start();
      oscillators.push(osc);
      gains.push(gain);
    }

    filter.connect(master);
    master.connect(ctx.destination);
    lfo.start();

    const now = ctx.currentTime;
    master.gain.linearRampToValueAtTime(0.042, now + 1.35);

    this.ambient = {master, filter, lfo, lfoGain, oscillators, gains};
  }

  private stopAmbient(): void {
    const ctx = this.ctx;
    const nodes = this.ambient;
    if (!ctx || !nodes) return;

    const now = ctx.currentTime;
    nodes.master.gain.cancelScheduledValues(now);
    nodes.master.gain.setValueAtTime(Math.max(nodes.master.gain.value, 0.0001), now);
    nodes.master.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
    }

    this.fadeTimer = window.setTimeout(() => {
      if (this.enabled || !this.ambient) return;
      this.teardownAmbient();
    }, 620);
  }

  private teardownAmbient(): void {
    const nodes = this.ambient;
    if (!nodes) return;
    this.ambient = null;

    for (const osc of nodes.oscillators) {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already-stopped oscillators.
      }
    }
    for (const gain of nodes.gains) {
      try {
        gain.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }
    try {
      nodes.lfo.stop();
      nodes.lfo.disconnect();
      nodes.lfoGain.disconnect();
      nodes.filter.disconnect();
      nodes.master.disconnect();
    } catch {
      // Ignore cleanup errors.
    }
  }

  private playToggleChime(turningOn: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = turningOn ? [523.25, 783.99] : [587.33, 392.0];

    notes.forEach((freq, idx) => {
      const start = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      osc.frequency.exponentialRampToValueAtTime(
        turningOn ? freq * 1.015 : freq * 0.985,
        start + 0.22
      );

      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(turningOn ? 0.042 : 0.028, start + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.26);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.28);
    });
  }

  public playUiClick(variant: ClickVariant = 'soft'): void {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    // Throttle rapid double events so overlapping clicks stay crisp
    const nowMs = performance.now();
    if (nowMs - this.lastClickAt < 45) return;
    this.lastClickAt = nowMs;

    const now = ctx.currentTime;

    // Primary crystalline futuristic tick
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    const startFreq = variant === 'accent' ? 980 : 760;
    const endFreq = variant === 'accent' ? 1480 : 1120;
    const duration = variant === 'accent' ? 0.075 : 0.055;

    osc.type = variant === 'accent' ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(variant === 'accent' ? 1400 : 1150, now);
    filter.Q.setValueAtTime(1.4, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(variant === 'accent' ? 0.045 : 0.032, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);

    // Subtle soft harmonic glint on accent controls (tabs, nav links, CTAs)
    if (variant === 'accent') {
      const glint = ctx.createOscillator();
      const glintGain = ctx.createGain();
      glint.type = 'sine';
      glint.frequency.setValueAtTime(1960, now + 0.01);
      glint.frequency.exponentialRampToValueAtTime(2280, now + 0.09);

      glintGain.gain.setValueAtTime(0.0001, now + 0.01);
      glintGain.gain.linearRampToValueAtTime(0.012, now + 0.02);
      glintGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);

      glint.connect(glintGain);
      glintGain.connect(ctx.destination);
      glint.start(now + 0.01);
      glint.stop(now + 0.13);
    }
  }

  public dispose(): void {
    this.enabled = false;
    this.stopGlassBreak();
    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }
    this.teardownAmbient();
    if (this.ctx) {
      this.ctx.close().catch(() => {
        // Ignore close errors.
      });
      this.ctx = null;
    }
  }
}

export const portfolioAudio = new PortfolioAudioEngine();
