let ctx;

function tone(freq, start, duration, type = 'triangle', volume = 0.12) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + duration);
}

const TUNES = {
  start: [392, 523, 659],
  tip: [523, 659, 784, 1047],
  win: [523, 659, 784, 1047, 784, 1047, 1319],
  lost: [330, 262, 196],
  hot: [440, 554],
  warm: [330, 370],
  cold: [180, 150],
};

export function play(name) {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    ctx.resume();
    TUNES[name]?.forEach((f, i) => tone(f, i * 0.11, 0.25));
  } catch {
    // no audio available
  }
}

export function speak(text) {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}
