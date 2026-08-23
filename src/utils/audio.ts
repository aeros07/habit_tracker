// Web Audio API Ambient Sound Generator, Custom Cached Audio Engine, and Notification Chimes
import { getTrackBlobFromCache } from './audioCache';

export interface AudioPlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  currentSound: string;
  currentTime: number;
  duration: number;
  volume: number;
}

class SoundManager {
  private ctx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private activeNodes: (AudioNode | number)[] = [];
  private currentAmbient: string = 'none';
  private customAudioEl: HTMLAudioElement | null = null;
  private customAudioUrl: string | null = null;
  private isPausedState: boolean = false;
  private currentVolume: number = 0.5;
  private listeners: Set<(state: AudioPlaybackState) => void> = new Set();
  private progressInterval: NodeJS.Timeout | null = null;

  private initContext() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  public subscribe(listener: (state: AudioPlaybackState) => void) {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): AudioPlaybackState {
    return {
      isPlaying: this.currentAmbient !== 'none' && !this.isPausedState,
      isPaused: this.isPausedState,
      currentSound: this.currentAmbient,
      currentTime: this.customAudioEl ? this.customAudioEl.currentTime : 0,
      duration: this.customAudioEl && !isNaN(this.customAudioEl.duration) ? this.customAudioEl.duration : 0,
      volume: this.currentVolume
    };
  }

  private notify() {
    const state = this.getState();
    this.listeners.forEach((listener) => listener(state));
  }

  private startProgressTracker() {
    if (this.progressInterval) clearInterval(this.progressInterval);
    this.progressInterval = setInterval(() => {
      if (this.customAudioEl && !this.isPausedState && this.currentAmbient !== 'none') {
        this.notify();
      }
    }, 400);
  }

  private stopProgressTracker() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
      this.progressInterval = null;
    }
  }

  public playChime(type: 'success' | 'complete' | 'levelUp' | 'click' | 'pop' = 'success') {
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      if (type === 'levelUp') {
        const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
        notes.forEach((freq, index) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + index * 0.1);
          
          gain.gain.setValueAtTime(0, now + index * 0.1);
          gain.gain.linearRampToValueAtTime(0.2, now + index * 0.1 + 0.02);
          gain.gain.exponentialRampToValueAtTime(0.001, now + index * 0.1 + 0.6);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start(now + index * 0.1);
          osc.stop(now + index * 0.1 + 0.7);
        });
      } else if (type === 'complete') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(587.33, now); // D5
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.15); // A5

        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.45);
      } else if (type === 'click' || type === 'pop') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.04);

        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.06);
      } else {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(659.25, now); // E5
        osc.frequency.exponentialRampToValueAtTime(987.77, now + 0.1);

        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now);
        osc.stop(now + 0.2);
      }
    } catch {
      // Audio playback fails silently if permissions are restricted
    }
  }

  public async setAmbient(type: string, volume: number = 0.5) {
    this.currentVolume = volume;

    // If unpausing same track
    if (this.currentAmbient === type && this.isPausedState) {
      this.resume();
      return;
    }

    // If same sound and currently playing, just update volume
    if (this.currentAmbient === type && !this.isPausedState) {
      this.setAmbientVolume(volume);
      return;
    }

    this.stopAmbient();
    if (type === 'none' || volume === 0) {
      this.currentAmbient = 'none';
      this.isPausedState = false;
      this.notify();
      return;
    }

    this.currentAmbient = type;
    this.isPausedState = false;

    // Check if it's a custom cached music track (starts with custom-)
    if (type.startsWith('custom-')) {
      try {
        const blob = await getTrackBlobFromCache(type);
        if (!blob) {
          console.warn('Custom track not found in cache:', type);
          this.currentAmbient = 'none';
          this.notify();
          return;
        }

        const url = URL.createObjectURL(blob);
        this.customAudioUrl = url;
        const audio = new Audio(url);
        audio.loop = true;
        audio.volume = Math.max(0, Math.min(1, volume));
        this.customAudioEl = audio;

        audio.onended = () => {
          this.notify();
        };
        audio.onloadedmetadata = () => {
          this.notify();
        };

        await audio.play();
        this.startProgressTracker();
        this.notify();
      } catch (err) {
        console.error('Failed to play custom cached audio:', err);
        this.notify();
      }
      return;
    }

    // Built-in synthesized soundscapes
    try {
      const ctx = this.initContext();

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume * 0.4)), ctx.currentTime);
      masterGain.connect(ctx.destination);
      this.ambientGain = masterGain;

      if (type === 'rain') {
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
          b6 = white * 0.115926;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1000, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(masterGain);
        whiteNoise.start(0);

        this.activeNodes.push(whiteNoise, filter);
      } else if (type === 'alpha') {
        const oscLeft = ctx.createOscillator();
        const oscRight = ctx.createOscillator();
        const merger = ctx.createChannelMerger(2);

        oscLeft.type = 'sine';
        oscLeft.frequency.setValueAtTime(200, ctx.currentTime);

        oscRight.type = 'sine';
        oscRight.frequency.setValueAtTime(210, ctx.currentTime);

        oscLeft.connect(merger, 0, 0);
        oscRight.connect(merger, 0, 1);
        merger.connect(masterGain);

        oscLeft.start();
        oscRight.start();
        this.activeNodes.push(oscLeft, oscRight, merger);
      } else if (type === 'whitenoise' || type === 'forest' || type === 'waves') {
        const bufferSize = 2 * ctx.sampleRate;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          output[i] = Math.random() * 2 - 1;
        }

        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = type === 'waves' ? 'bandpass' : 'lowpass';
        filter.frequency.setValueAtTime(type === 'waves' ? 400 : 700, ctx.currentTime);

        noise.connect(filter);
        filter.connect(masterGain);
        noise.start(0);

        this.activeNodes.push(noise, filter);
      }
      this.notify();
    } catch {
      this.notify();
    }
  }

  /**
   * Pause current playback preserving the audio timeline position.
   */
  public pause() {
    if (this.currentAmbient === 'none') return;

    this.isPausedState = true;
    if (this.customAudioEl) {
      this.customAudioEl.pause();
    }
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    }
    this.stopProgressTracker();
    this.notify();
  }

  /**
   * Resume playback from the paused position.
   */
  public async resume() {
    if (this.currentAmbient === 'none') return;

    this.isPausedState = false;
    if (this.customAudioEl) {
      try {
        await this.customAudioEl.play();
        this.startProgressTracker();
      } catch (err) {
        console.error('Failed to resume audio:', err);
      }
    }
    if (this.ambientGain && this.ctx) {
      this.ambientGain.gain.setValueAtTime(Math.max(0, Math.min(1, this.currentVolume * 0.4)), this.ctx.currentTime);
    }
    this.notify();
  }

  /**
   * Seek to a specific timestamp in seconds (for cached audio tracks).
   */
  public seek(seconds: number) {
    if (this.customAudioEl && !isNaN(this.customAudioEl.duration)) {
      const targetTime = Math.max(0, Math.min(this.customAudioEl.duration, seconds));
      this.customAudioEl.currentTime = targetTime;
      this.notify();
    }
  }

  public setAmbientVolume(volume: number) {
    this.currentVolume = volume;
    if (this.customAudioEl) {
      this.customAudioEl.volume = Math.max(0, Math.min(1, volume));
    }
    if (this.ambientGain && this.ctx && !this.isPausedState) {
      this.ambientGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume * 0.4)), this.ctx.currentTime);
    }
    this.notify();
  }

  /**
   * Stop playback completely and reset timeline to 0 (so next play starts from scratch).
   */
  public stopAmbient() {
    this.stopProgressTracker();
    this.isPausedState = false;

    // Reset and stop custom HTML5 audio element
    if (this.customAudioEl) {
      try {
        this.customAudioEl.pause();
        this.customAudioEl.currentTime = 0; // Rewind to start
        this.customAudioEl.src = '';
      } catch {
        // ignore
      }
      this.customAudioEl = null;
    }

    if (this.customAudioUrl) {
      URL.revokeObjectURL(this.customAudioUrl);
      this.customAudioUrl = null;
    }

    // Stop synthesized Web Audio nodes
    this.activeNodes.forEach((node) => {
      if (typeof node === 'object' && 'stop' in node) {
        try {
          (node as AudioScheduledSourceNode).stop();
        } catch {
          // ignore
        }
      }
    });
    this.activeNodes = [];
    this.ambientGain = null;
    this.currentAmbient = 'none';
    this.notify();
  }
}

export const soundManager = new SoundManager();
