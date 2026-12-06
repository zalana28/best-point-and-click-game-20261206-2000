// Tiny synthesised sounds, made with the Web Audio API and nothing else: no audio
// files, no network. A blip for a click, a chime for picking something up, and a
// small arpeggio when the beacon lights. Created lazily on the first user gesture.
let audioCtx = null;

function ctx() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function tone(freq, dur, type, gain, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(0, ac.currentTime + when);
  g.gain.linearRampToValueAtTime(gain, ac.currentTime + when + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(g);
  g.connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur + 0.05);
}

export function playBlip() {
  tone(620, 0.07, 'sine', 0.08);
}

export function playChime() {
  tone(880, 0.12, 'sine', 0.1);
  tone(1318, 0.16, 'sine', 0.08, 0.07);
}

export function playSuccess() {
  tone(523, 0.14, 'triangle', 0.12);
  tone(659, 0.14, 'triangle', 0.12, 0.12);
  tone(784, 0.2, 'triangle', 0.12, 0.24);
  tone(1046, 0.32, 'triangle', 0.12, 0.36);
}
