let ctx;
let muted = false;

export function isMuted() { return muted; }
export function setMuted(val) { muted = !!val; return muted; }
export function toggleMute() { muted = !muted; return muted; }

function tone(freq, duration, type = 'sine', gain = 0.045, delay = 0) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    ctx ||= new AudioCtx();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    const start = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    amp.gain.setValueAtTime(gain, start);
    amp.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(amp).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  } catch {
    // Optional WebAudio feedback; safely ignored when blocked.
  }
}

export function playSfx(kind) {
  if (kind === 'click') tone(520, 0.055, 'triangle', 0.028);
  else if (kind === 'step') tone(210, 0.035, 'sine', 0.014);
  else if (kind === 'alert') { tone(880, 0.1, 'square', 0.035); tone(660, 0.14, 'square', 0.03, 0.12); }
  else if (kind === 'warn') { tone(240, 0.14, 'sawtooth', 0.028); tone(180, 0.18, 'sawtooth', 0.028, 0.11); }
  else if (kind === 'success') { tone(523, 0.09, 'triangle', 0.042); tone(659, 0.11, 'triangle', 0.042, 0.09); tone(784, 0.16, 'triangle', 0.048, 0.18); }
  else if (kind === 'badge') { tone(659, 0.08, 'triangle', 0.045); tone(880, 0.09, 'triangle', 0.045, 0.08); tone(1318, 0.18, 'triangle', 0.05, 0.16); }
  else if (kind === 'levelup') { tone(523, 0.1, 'triangle', 0.05); tone(659, 0.1, 'triangle', 0.05, 0.09); tone(784, 0.12, 'triangle', 0.05, 0.18); tone(1046, 0.28, 'triangle', 0.055, 0.28); }
}
