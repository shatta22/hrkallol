/**
 * Web Audio API Sound Effects Synthesizer
 * Generates subtle, authentic Mac OS X / iOS 4 UI sounds with zero external audio files.
 */

const SOUND_STORAGE_KEY = "hrk_leopard_sound_v1";

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = this.#loadPref();
  }

  #loadPref() {
    try {
      const val = localStorage.getItem(SOUND_STORAGE_KEY);
      return val === null ? true : val === "1";
    } catch {
      return true;
    }
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    try {
      localStorage.setItem(SOUND_STORAGE_KEY, this.enabled ? "1" : "0");
    } catch {
      // Ignore
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  #ensureCtx() {
    if (!this.enabled) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  #tone({ freq = 660, endFreq = null, duration = 0.08, type = "sine", gain = 0.08, delay = 0 }) {
    const ctx = this.#ensureCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    amp.gain.setValueAtTime(0.0001, now);
    amp.gain.linearRampToValueAtTime(gain, now + 0.008);
    amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(amp);
    amp.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  click() {
    this.#tone({ freq: 920, endFreq: 520, duration: 0.038, type: "triangle", gain: 0.05 });
  }

  open() {
    this.#tone({ freq: 440, endFreq: 740, duration: 0.09, type: "sine", gain: 0.06 });
  }

  unlock() {
    this.#tone({ freq: 880, duration: 0.075, type: "sine", gain: 0.08, delay: 0 });
    this.#tone({ freq: 1318.5, duration: 0.14, type: "sine", gain: 0.09, delay: 0.065 });
  }

  lock() {
    this.#tone({ freq: 620, endFreq: 310, duration: 0.075, type: "triangle", gain: 0.07 });
  }

  trash() {
    this.#tone({ freq: 380, endFreq: 140, duration: 0.13, type: "sawtooth", gain: 0.045 });
  }

  chime() {
    this.#tone({ freq: 349.23, duration: 0.55, type: "sine", gain: 0.06, delay: 0 });
    this.#tone({ freq: 440.0, duration: 0.55, type: "sine", gain: 0.05, delay: 0.02 });
    this.#tone({ freq: 523.25, duration: 0.65, type: "sine", gain: 0.05, delay: 0.04 });
  }
}

export const soundFX = new SoundEngine();
