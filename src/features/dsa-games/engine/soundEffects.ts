let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedCtx) {
    try {
      sharedCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak: number,
  delaySec = 0,
): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Audio playback stays best-effort only.
  }
}

export const gameSfx = {
  correct(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.14, 'triangle', 0.08, 0);
    playTone(659.25, 0.18, 'triangle', 0.08, 0.06);
  },
  trap(muted: boolean) {
    if (muted) return;
    playTone(210, 0.16, 'sawtooth', 0.05, 0);
    playTone(170, 0.22, 'sawtooth', 0.045, 0.07);
  },
  stageClear(muted: boolean) {
    if (muted) return;
    playTone(440, 0.12, 'triangle', 0.08, 0);
    playTone(554.37, 0.12, 'triangle', 0.08, 0.07);
    playTone(659.25, 0.24, 'triangle', 0.09, 0.14);
  },
  victory(muted: boolean) {
    if (muted) return;
    playTone(523.25, 0.14, 'triangle', 0.09, 0);
    playTone(659.25, 0.14, 'triangle', 0.09, 0.08);
    playTone(783.99, 0.16, 'triangle', 0.09, 0.16);
    playTone(1046.5, 0.36, 'triangle', 0.1, 0.25);
  },
  badge(muted: boolean) {
    if (muted) return;
    playTone(698.46, 0.12, 'sine', 0.07, 0);
    playTone(880, 0.12, 'sine', 0.07, 0.08);
    playTone(1174.66, 0.28, 'sine', 0.08, 0.16);
  },
};
