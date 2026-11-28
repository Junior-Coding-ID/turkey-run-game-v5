// audio.js — synthesizer Web Audio API 100% offline, tanpa file eksternal.
// Kokok, kepak, deru api, desing pisau, terpeleset komik, petik jagung, fanfare, mute (M).
export function createAudio() {
  let ctx = null, muted = false;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(vol || 0.15, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur);
  }
  function noise(dur, vol, filterFreq) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const len = Math.floor(c.sampleRate * dur);
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = filterFreq || 1200;
    const g = c.createGain(); g.gain.value = vol || 0.2;
    src.connect(f); f.connect(g); g.connect(c.destination); src.start();
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    unlock() { ac(); },
    flap() { noise(0.18, 0.18, 900); tone(300, 0.12, 'triangle', 0.08, 520); },
    whoosh() { noise(0.15, 0.12, 1600); },
    hurt() { tone(220, 0.25, 'sawtooth', 0.14, 90); noise(0.2, 0.15, 700); },
    corn() { tone(880, 0.09, 'sine', 0.16); setTimeout(() => tone(1320, 0.12, 'sine', 0.16), 70); },
    spill() { noise(0.5, 0.2, 500); tone(180, 0.4, 'sine', 0.12, 60); },
    slip() { tone(900, 0.5, 'sine', 0.16, 180); setTimeout(() => noise(0.25, 0.25, 400), 450); },
    hide() { tone(500, 0.15, 'triangle', 0.08, 700); },
    gobble() { tone(400, 0.1, 'square', 0.1, 300); setTimeout(() => tone(350, 0.12, 'square', 0.1, 250), 110); },
    knife() { noise(0.3, 0.14, 3200); tone(1400, 0.25, 'sine', 0.05, 2400); },
    fire() { noise(0.4, 0.1, 300); },
    fanfare() {
      if (muted) return;
      [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.18), i * 140));
      setTimeout(() => tone(1319, 0.6, 'triangle', 0.18), 600);
    },
    click() { tone(700, 0.06, 'sine', 0.12); },
  };
}
