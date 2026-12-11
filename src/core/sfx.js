/* Subtle WebAudio synthesizer — zero audio files, respects mute preference. */
let ctx = null;
let muted = false;

export function setMuted(val) { muted = !!val; }
export function isMuted() { return muted; }

function ensureCtx() {
  if (!ctx && typeof window !== 'undefined') {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) ctx = new AudioCtx();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

function tone(freq, offset, dur, type = 'triangle', vol = 0.03) {
  if (muted) return;
  const a = ensureCtx();
  if (!a) return;
  try {
    const osc = a.createOscillator();
    const gain = a.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    const t = a.currentTime + offset;
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  } catch { /* ignore blocked audio */ }
}

export function unlockAudio() { ensureCtx(); }
export function sClick() { tone(540, 0, 0.045, 'triangle', 0.024); }
export function sGood() { tone(523, 0, 0.08, 'triangle', 0.035); tone(659, 0.08, 0.11, 'triangle', 0.035); }
export function sBad() { tone(230, 0, 0.11, 'sine', 0.032); tone(185, 0.09, 0.13, 'sine', 0.028); }
export function sAlert() { tone(740, 0, 0.09, 'triangle', 0.04); tone(620, 0.14, 0.12, 'triangle', 0.038); }
export function sStep() { tone(145 + Math.random() * 28, 0, 0.025, 'sine', 0.01); }
export function sBadge() { tone(587, 0, 0.07, 'triangle', 0.035); tone(784, 0.07, 0.08, 'triangle', 0.035); tone(1046, 0.15, 0.14, 'triangle', 0.038); }
