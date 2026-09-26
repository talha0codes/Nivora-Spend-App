/**
 * NIVORA SPEND - Sound Effects System
 * Pure Web Audio API Synthesizer: Zero external audio files, zero network overhead.
 * Subtle, low-volume, premium fintech UI sounds.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export type SoundType =
  | 'click'
  | 'navigate'
  | 'add_expense'
  | 'delete_expense'
  | 'toggle'
  | 'modal_open'
  | 'modal_close'
  | 'sync_success'
  | 'warning';

const VOLUME_MAP = {
  low: 0.08,
  medium: 0.16,
  high: 0.28,
};

export function playSound(
  type: SoundType,
  enabled: boolean = false,
  volumeLevel: 'low' | 'medium' | 'high' = 'medium'
): void {
  // If sound is turned off by user, strictly never play
  if (!enabled) return;

  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const baseVol = VOLUME_MAP[volumeLevel] || 0.16;
    const now = ctx.currentTime;

    switch (type) {
      case 'click': {
        // Ultra-subtle crisp UI tap (30ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1400, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.03);

        gain.gain.setValueAtTime(baseVol * 0.45, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.035);
        break;
      }

      case 'navigate': {
        // Warm dual-tone transition chime (80ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(680, now + 0.08);

        gain.gain.setValueAtTime(baseVol * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.095);
        break;
      }

      case 'add_expense': {
        // Ascending harmonic major triad (C5 -> E5 -> G5) (160ms)
        const freqs = [523.25, 659.25, 783.99];
        freqs.forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.045;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(baseVol * 0.55, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.09);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.1);
        });
        break;
      }

      case 'delete_expense': {
        // Soft muted downward pop (60ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.06);

        gain.gain.setValueAtTime(baseVol * 0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
        break;
      }

      case 'toggle': {
        // Clean high blip (40ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(950, now + 0.04);

        gain.gain.setValueAtTime(baseVol * 0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }

      case 'modal_open': {
        // Soft uplifting harmonic ping (110ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(587, now + 0.1);

        gain.gain.setValueAtTime(baseVol * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.12);
        break;
      }

      case 'modal_close': {
        // Gentle dismiss tap (70ms)
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.07);

        gain.gain.setValueAtTime(baseVol * 0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.08);
        break;
      }

      case 'sync_success': {
        // Subtle celestial dual chime (A5 -> D6) (200ms)
        [880, 1174.66].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.07;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(baseVol * 0.5, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.14);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.15);
        });
        break;
      }

      case 'warning': {
        // Gentle muted double pulse (100ms)
        [320, 280].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          const startTime = now + idx * 0.06;
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, startTime);

          gain.gain.setValueAtTime(baseVol * 0.4, startTime);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.05);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(startTime);
          osc.stop(startTime + 0.055);
        });
        break;
      }
    }
  } catch {
    // Graceful no-op on audio restriction or failure
  }
}
